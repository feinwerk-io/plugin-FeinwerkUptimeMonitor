<?php

/**
 * Matomo - free/libre analytics platform
 *
 * @link    https://matomo.org
 * @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later
 */

namespace Piwik\Plugins\FeinwerkUptimeMonitor\tests\Unit\Http;

use PHPUnit\Framework\TestCase;
use Piwik\Plugins\FeinwerkUptimeMonitor\Check\CheckResult;
use Piwik\Plugins\FeinwerkUptimeMonitor\Check\Kind;
use Piwik\Plugins\FeinwerkUptimeMonitor\Check\Outcome;
use Piwik\Plugins\FeinwerkUptimeMonitor\Check\ProbeResponse;
use Piwik\Plugins\FeinwerkUptimeMonitor\Check\ResponseClassifier;
use Piwik\Plugins\FeinwerkUptimeMonitor\Check\Target;
use Piwik\Plugins\FeinwerkUptimeMonitor\Http\AddressGuard;
use Piwik\Plugins\FeinwerkUptimeMonitor\Http\Capabilities;
use Piwik\Plugins\FeinwerkUptimeMonitor\Http\GuardDecision;
use Piwik\Plugins\FeinwerkUptimeMonitor\Http\Prober;
use Piwik\Plugins\FeinwerkUptimeMonitor\Http\UrlGuard;
use Piwik\Plugins\FeinwerkUptimeMonitor\tests\Fixtures\DisabledFunctions;
use Piwik\Plugins\FeinwerkUptimeMonitor\tests\Fixtures\RawHttpFixtureServer;
use Piwik\Plugins\FeinwerkUptimeMonitor\tests\Fixtures\TlsFixtureServer;

/**
 * A website with several addresses of which one is broken (the wrong certificate, a connection that breaks off): the
 * check tries the others once more and is up with a note that names the broken address's family; it is down only when
 * they fail too. On the three ways out: curl_multi, curl_exec and PHP's streams.
 *
 * @group FeinwerkUptimeMonitor
 */
class BrokenAddressTest extends TestCase
{
    private static ?string $skip = null;

    public static function setUpBeforeClass(): void
    {
        self::$skip = TlsFixtureServer::start();
    }

    public static function tearDownAfterClass(): void
    {
        TlsFixtureServer::stop();
        RawHttpFixtureServer::stop();
    }

    protected function setUp(): void
    {
        if (self::$skip !== null) {
            $this->markTestSkipped(self::$skip);
        }
        TlsFixtureServer::delay('pair', 0);
        // the fixture serves one connection at a time: wait until it is done with what an earlier test left behind
        self::probe(['127.0.0.2'], new Capabilities(), TlsFixtureServer::url('pair'));
    }

    /** @return array<string, array{Capabilities}> */
    public static function transports(): array
    {
        return [
            'curl_multi' => [new Capabilities()],
            'curl_exec' => [new Capabilities(DisabledFunctions::except(['curl_multi_exec']))],
            'streams' => [new Capabilities(DisabledFunctions::except(DisabledFunctions::CURL))],
        ];
    }

    /** @param string[] $ips the addresses of localhost */
    private static function probe(array $ips, Capabilities $capabilities, string $url, int $totalMs = 5000, array $proxy = []): ProbeResponse
    {
        $guard = new AddressGuard(true, static fn(string $host): array => $host === 'localhost' ? $ips : [], true);
        $prober = new Prober($guard, $proxy, 'FeinwerkUptimeMonitor-Test', 2000, $totalMs, 8, TlsFixtureServer::internalCa(), $capabilities);

        return $prober->probeAll([self::target($url)], microtime(true) + 30)[1];
    }

    private static function target(string $url): Target
    {
        return new Target(1, 1, 'web1', Kind::WEB, $url, 'default');
    }

    private static function classify(string $url, ProbeResponse $response): CheckResult
    {
        return (new ResponseClassifier())->classify(self::target($url), $response, '2026-01-01 00:00:00');
    }

    /** @dataProvider transports */
    public function test_oneAddressWithTheWrongCertificate_theOtherAnswers_upWithTheNote(Capabilities $capabilities): void
    {
        $url = TlsFixtureServer::url('pair');
        $before = [TlsFixtureServer::accepts('pair'), TlsFixtureServer::accepts('pair2')];
        $r = self::probe(['127.0.0.1', '127.0.0.2'], $capabilities, $url);

        $this->assertSame([200, null, 'ok', Outcome::IPV4_TLS], [$r->status, $r->error, $r->body, $r->brokenAddress]);
        $this->assertSame([1, 1], [TlsFixtureServer::accepts('pair') - $before[0], TlsFixtureServer::accepts('pair2') - $before[1]], 'one try each');
        $result = self::classify($url, $r);
        $this->assertSame([Outcome::UP, null, Outcome::IPV4_TLS], [$result->outcome, $result->error, $result->note]);
        $this->assertNotNull($result->certNotAfter, 'the date of the certificate that works');
    }

    /** @dataProvider transports */
    public function test_theWorkingAddressFirst_nothingToNote(Capabilities $capabilities): void
    {
        $r = self::probe(['127.0.0.2'], $capabilities, TlsFixtureServer::url('pair'));
        $this->assertSame([200, null, null], [$r->status, $r->error, $r->brokenAddress]);
    }

    /** @dataProvider transports */
    public function test_everyAddressFails_downWithTheFirstFailure_triedTwiceAtMost(Capabilities $capabilities): void
    {
        $url = TlsFixtureServer::url('wrongname');
        $r = self::probe(['127.0.0.1', '127.0.0.2', '127.0.0.3'], $capabilities, $url);

        $this->assertSame([null, Outcome::TLS, null], [$r->status, $r->error, $r->brokenAddress], 'nothing listens on the others');
    }

    /** @dataProvider transports */
    public function test_aSingleAddress_isNotTriedAgain(Capabilities $capabilities): void
    {
        $before = TlsFixtureServer::accepts('pair');
        $r = self::probe(['127.0.0.1'], $capabilities, TlsFixtureServer::url('pair'));
        $this->assertSame([Outcome::TLS, 1], [$r->error, TlsFixtureServer::accepts('pair') - $before]);
    }

    /** @dataProvider transports */
    public function test_theOtherFamilyAnswers(Capabilities $capabilities): void
    {
        if (!TlsFixtureServer::hasIpv6()) {
            $this->markTestSkipped('this machine has no ::1');
        }
        $before = TlsFixtureServer::accepts('pair');
        $r = self::probe(['127.0.0.1', '::1'], $capabilities, TlsFixtureServer::url('pair'));

        $this->assertSame([200, null], [$r->status, $r->error]);
        // which family comes first is curl's choice: the note is there exactly when the broken address was met
        $this->assertSame(TlsFixtureServer::accepts('pair') > $before ? Outcome::IPV4_TLS : null, $r->brokenAddress);
    }

    /** @dataProvider transports */
    public function test_aRedirectToTheSameHost_keepsTheNote(Capabilities $capabilities): void
    {
        $r = self::probe(['127.0.0.1', '127.0.0.2'], $capabilities, TlsFixtureServer::url('pair', '/hop'));
        $this->assertSame([200, null, 1, Outcome::IPV4_TLS], [$r->status, $r->error, $r->redirects, $r->brokenAddress]);
    }

    /**
     * A handshake that never ends (an IPv6 path that drops large packets looks so): the connect time ends it and the
     * rest of the check's time goes to the other address.
     *
     * @dataProvider transports
     */
    public function test_aHandshakeThatNeverEnds_leavesTimeForTheOtherAddress(Capabilities $capabilities): void
    {
        TlsFixtureServer::delay('pair', 2600);
        $r = self::probe(['127.0.0.1', '127.0.0.2'], $capabilities, TlsFixtureServer::url('pair'), 9000);
        $this->assertSame([200, null, Outcome::IPV4_CONNECT], [$r->status, $r->error, $r->brokenAddress]);
    }

    /**
     * ... also when the answer is a redirect: the next hop does not start with the address that just failed, which would
     * use up the rest of the time.
     *
     * @dataProvider transports
     */
    public function test_aRedirectAfterTheOtherAddressAnswered_doesNotAskTheBrokenOneAgain(Capabilities $capabilities): void
    {
        TlsFixtureServer::delay('pair', 2600);
        $before = TlsFixtureServer::accepts('pair');
        $r = self::probe(['127.0.0.1', '127.0.0.2'], $capabilities, TlsFixtureServer::url('pair', '/hop'), 5500);
        $this->assertSame([200, null, 1, Outcome::IPV4_CONNECT], [$r->status, $r->error, $r->redirects, $r->brokenAddress]);
        $this->assertSame(1, TlsFixtureServer::accepts('pair') - $before);
    }

    /**
     * The address that failed on one port may work on another: here the redirect leads to a port where only that address
     * listens.
     *
     * @dataProvider transports
     */
    public function test_anAddressThatFailedOnOnePort_isStillAskedOnAnother(Capabilities $capabilities): void
    {
        $guard = new AddressGuard(true, static fn(string $host): array => ['127.0.0.1', '127.0.0.2'], true);
        $prober = new Prober($guard, [], 'FeinwerkUptimeMonitor-Test', 2000, 8000, 8, TlsFixtureServer::internalCa(), $capabilities);
        $r = $prober->probeAll([self::target(TlsFixtureServer::url('pair', '/hop-to-internal'))], microtime(true) + 30)[1];
        $this->assertSame([200, null, 1, Outcome::IPV4_TLS], [$r->status, $r->error, $r->redirects, $r->brokenAddress]);
    }

    /** @dataProvider transports */
    public function test_withoutTimeLeft_theFirstFailureStands(Capabilities $capabilities): void
    {
        TlsFixtureServer::delay('pair', 2600);
        $before = TlsFixtureServer::accepts('pair2');
        $r = self::probe(['127.0.0.1', '127.0.0.2'], $capabilities, TlsFixtureServer::url('pair'), 2400);
        $this->assertSame([Outcome::TIMEOUT, null, 0], [$r->error, $r->brokenAddress, TlsFixtureServer::accepts('pair2') - $before]);
    }

    /** Through Matomo's proxy the tunnel goes to one approved address: no second one. */
    public function test_throughTheProxy_oneAddressOnly(): void
    {
        RawHttpFixtureServer::start();
        $guard = new AddressGuard(true, static fn(string $host): array => $host === 'pair.test' ? ['127.0.0.1', '127.0.0.2'] : [], true);
        $prober = new Prober($guard, RawHttpFixtureServer::asProxy(), 'FeinwerkUptimeMonitor-Test', 2000, 5000, 8, TlsFixtureServer::internalCa());
        $url = str_replace('localhost', 'pair.test', TlsFixtureServer::url('pair'));
        $before = TlsFixtureServer::accepts('pair') + TlsFixtureServer::accepts('pair2');
        $r = $prober->probeAll([self::target($url)], microtime(true) + 30)[1];

        $this->assertSame([Outcome::TLS, null, 1], [$r->error, $r->brokenAddress, TlsFixtureServer::accepts('pair') + TlsFixtureServer::accepts('pair2') - $before]);
    }

    /**
     * The broken address shows a certificate nobody trusts (a server's default one), the working one a certificate only
     * Matomo's CA file knows: the second try with the server's trust store belongs to the broken address alone.
     *
     * @dataProvider transports
     */
    public function test_theOtherAddress_startsWithMatomosCaFileAgain(Capabilities $capabilities): void
    {
        $guard = new AddressGuard(true, static fn(string $host): array => $host === 'localhost' ? ['127.0.0.1', '127.0.0.2'] : [], true);
        $prober = new Prober($guard, [], 'FeinwerkUptimeMonitor-Test', 2000, 8000, 8, TlsFixtureServer::internalCa(), $capabilities, true);
        $targets = [self::target(TlsFixtureServer::url('default')), new Target(2, 1, 'web2', Kind::WEB, TlsFixtureServer::url('default', '/hop'), 'default')];
        foreach ($targets as $target) {
            $r = $prober->probeAll([$target], microtime(true) + 30)[$target->id];
            $this->assertSame([200, null, Outcome::IPV4_TLS], [$r->status, $r->error, $r->brokenAddress]);
        }
    }

    /**
     * The other family cannot be reached from this server at all (no IPv6 here, a closed port there): then the remaining
     * addresses of the first family get their turn, since one of them may work.
     *
     * @dataProvider transports
     */
    public function test_theOtherFamilyUnreachable_theRestOfTheFirstFamilyIsTried(Capabilities $capabilities): void
    {
        $guard = new class implements UrlGuard {
            public function check(string $url, bool $instanceTarget = false): GuardDecision
            {
                // 2001:db8::/32 is never routed
                return new GuardDecision(true, '127.0.0.1', null, 'localhost', (int) parse_url($url, PHP_URL_PORT), 'https',
                    ['127.0.0.1', '127.0.0.2', '2001:db8::1']);
            }
        };
        $prober = new Prober($guard, [], 'FeinwerkUptimeMonitor-Test', 1500, 8000, 8, TlsFixtureServer::internalCa(), $capabilities);
        $r = $prober->probeAll([self::target(TlsFixtureServer::url('pair'))], microtime(true) + 30)[1];
        $this->assertSame([200, null, Outcome::IPV4_TLS], [$r->status, $r->error, $r->brokenAddress]);
    }

    /**
     * The note is about the host of the address that is checked: a redirect to another host whose address is broken says
     * nothing about it.
     *
     * @dataProvider transports
     */
    public function test_aBrokenAddressBehindARedirectToAnotherHost_isNotNoted(Capabilities $capabilities): void
    {
        RawHttpFixtureServer::start();
        $guard = new class implements UrlGuard {
            public function check(string $url, bool $instanceTarget = false): GuardDecision
            {
                $https = parse_url($url, PHP_URL_SCHEME) === 'https';
                $port = $https ? (int) parse_url(TlsFixtureServer::url('pair'), PHP_URL_PORT) : RawHttpFixtureServer::port();
                return new GuardDecision(true, '127.0.0.1', null, (string) parse_url($url, PHP_URL_HOST), $port, $https ? 'https' : 'http',
                    $https ? ['127.0.0.1', '127.0.0.2'] : ['127.0.0.1']);
            }
        };
        $prober = new Prober($guard, [], 'FeinwerkUptimeMonitor-Test', 2000, 8000, 8, TlsFixtureServer::internalCa(), $capabilities);
        $before = TlsFixtureServer::accepts('pair');
        $r = $prober->probeAll([self::target('http://start.test:' . RawHttpFixtureServer::port() . '/to-localhost-https?' . parse_url(TlsFixtureServer::url('pair'), PHP_URL_PORT))], microtime(true) + 30)[1];
        $this->assertSame([200, 1, null], [$r->status, $r->redirects, $r->brokenAddress]);
        $this->assertSame(1, TlsFixtureServer::accepts('pair') - $before, 'the broken address was met');
    }

    /** @dataProvider transports */
    public function test_aConnectionThatBreaksOff_isNotedAsNoUsableAnswer(Capabilities $capabilities): void
    {
        $r = self::probe(['127.0.0.1', '127.0.0.2'], $capabilities, TlsFixtureServer::url('good', '/break'));
        $this->assertSame([200, null, Outcome::IPV4_CONNECT], [$r->status, $r->error, $r->brokenAddress]);
    }

    public function test_guardDecisionWithout_theOtherFamilyFirst_thenTheRest(): void
    {
        $decision = static fn(array $ips): GuardDecision => new GuardDecision(true, $ips[0], null, 'a.test', 443, 'https', $ips, 7);
        $all = $decision(['192.0.2.1', '192.0.2.2', '2001:db8::1', '2001:db8::2']);
        $lists = static fn(GuardDecision $d, string $failed): array => array_map(static fn(GuardDecision $one): array => $one->ips, $d->without($failed));

        $this->assertSame([['2001:db8::1', '2001:db8::2'], ['192.0.2.2']], $lists($all, '192.0.2.1'));
        $this->assertSame([['192.0.2.1', '192.0.2.2'], ['2001:db8::2']], $lists($all, '2001:DB8:0:0::1'), 'the same address written otherwise');
        $this->assertSame([['192.0.2.2']], $lists($decision(['192.0.2.1', '192.0.2.2']), '192.0.2.1'));
        $this->assertSame([], $lists($decision(['192.0.2.1']), '192.0.2.1'));
        $one = $all->without('192.0.2.1')[0];
        $this->assertSame(['a.test', 443, 'https', '2001:db8::1', 0], [$one->host, $one->port, $one->scheme, $one->ip, $one->lookupMs]);
        $this->assertSame([], (new GuardDecision(false, null, Outcome::BLOCKED, 'a.test', 443, 'https', ['192.0.2.1', '192.0.2.2']))->without('192.0.2.1'), 'a refusal stays one');
    }
}
