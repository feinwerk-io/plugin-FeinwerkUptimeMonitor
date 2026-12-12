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
use Piwik\Plugins\FeinwerkUptimeMonitor\Http\Capabilities;
use Piwik\Plugins\FeinwerkUptimeMonitor\Http\GuardDecision;
use Piwik\Plugins\FeinwerkUptimeMonitor\Http\Prober;
use Piwik\Plugins\FeinwerkUptimeMonitor\Http\UrlGuard;
use Piwik\Plugins\FeinwerkUptimeMonitor\tests\Fixtures\DisabledFunctions;
use Piwik\Plugins\FeinwerkUptimeMonitor\tests\Fixtures\RawHttpFixtureServer;
use Piwik\Plugins\FeinwerkUptimeMonitor\tests\Fixtures\TlsFixtureServer;

/**
 * A website stored with http that answers there with a 4xx and serves its pages only over https: up with the note
 * https_only. The fixture servers stand for the ports 80 and 443 of site.test, behind the raw fixture as Matomo's proxy.
 *
 * @group FeinwerkUptimeMonitor
 */
class HttpsInsteadTest extends TestCase
{
    private static ?string $skip = null;

    public static function setUpBeforeClass(): void
    {
        self::$skip = TlsFixtureServer::start();
        RawHttpFixtureServer::start();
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

    /** @return array{0: CheckResult, 1: string[]} the result and the URLs the guard decided about */
    private static function check(string $url, Capabilities $capabilities, string $kind = Kind::WEB, bool $httpsAllowed = true, ?string $firstUpAt = '2026-01-01 00:00:00'): array
    {
        $guard = new class ($httpsAllowed) implements UrlGuard {
            public array $seen = [];

            public function __construct(private bool $httpsAllowed)
            {
            }

            public function check(string $url, bool $instanceTarget = false): GuardDecision
            {
                $this->seen[] = $url;
                $scheme = (string) parse_url($url, PHP_URL_SCHEME);
                $host = (string) parse_url($url, PHP_URL_HOST);
                if ($scheme === 'https' && !$this->httpsAllowed) {
                    return new GuardDecision(false, null, Outcome::BLOCKED, $host, 443, $scheme);
                }
                $port = $scheme === 'https' ? (int) parse_url(TlsFixtureServer::url('internal'), PHP_URL_PORT) : RawHttpFixtureServer::port();
                return new GuardDecision(true, '127.0.0.1', null, $host, $port, $scheme, ['127.0.0.1']);
            }
        };
        $prober = new Prober($guard, RawHttpFixtureServer::asProxy(), 'FeinwerkUptimeMonitor-Test', 2000, 5000, 8, TlsFixtureServer::internalCa(), $capabilities);
        $target = new Target(1, 1, 'web1', $kind, $url, 'default', [], $firstUpAt);
        $response = $prober->probeAll([$target], microtime(true) + 30)[1];

        return [(new ResponseClassifier())->classify($target, $response, '2026-01-02 00:00:00'), $guard->seen];
    }

    /** A result has one note: what only its owner can change in Matomo comes before the broken address. */
    public function test_onlyHttpsAndABrokenAddress_theNoteIsHttpsOnly(): void
    {
        $target = new Target(1, 1, 'web1', Kind::WEB, 'http://site.test/', 'default', [], null);
        $response = new ProbeResponse(200, 'shop', null, 'https://site.test/', ['dns' => 0, 'connect' => 1, 'tls' => 1, 'ttfb' => 2, 'total' => 2], null, 1);
        $note = static fn(?string $broken, bool $https): ?string => (new ResponseClassifier())->classify($target, $response->found($broken, $https), '2026-01-02 00:00:00')->note;
        $this->assertSame([Outcome::HTTPS_ONLY, Outcome::IPV6_TLS, null],
            [$note(Outcome::IPV6_TLS, true), $note(Outcome::IPV6_TLS, false), $note(null, false)]);
    }

    /** @dataProvider transports */
    public function test_http404_https200_upWithTheNote(Capabilities $capabilities): void
    {
        [$result, $seen] = self::check('http://site.test/404', $capabilities);
        $this->assertSame([Outcome::UP, null, Outcome::HTTPS_ONLY, 200], [$result->outcome, $result->error, $result->note, $result->status]);
        $this->assertSame(['http://site.test/404', 'https://site.test/404'], $seen, 'the https address went through the guard');
        $this->assertNotNull($result->certNotAfter, "the https address's certificate date");
    }

    /** @dataProvider transports */
    public function test_http403OfANeverReachedWebsite_https200_up(Capabilities $capabilities): void
    {
        [$result] = self::check('http://site.test:80/403', $capabilities, Kind::WEB, true, null);
        $this->assertSame([Outcome::UP, Outcome::HTTPS_ONLY], [$result->outcome, $result->note]);
    }

    /** @dataProvider transports */
    public function test_bothAnswer404_downWithTheHttpAnswer(Capabilities $capabilities): void
    {
        [$result] = self::check('http://site.test/nowhere', $capabilities);
        $this->assertSame([Outcome::DOWN, Outcome::HTTP_STATUS, null, 404, null],
            [$result->outcome, $result->error, $result->note, $result->status, $result->certNotAfter]);
    }

    /** @dataProvider transports */
    public function test_httpsRefusedByTheGuard_downWithTheHttpAnswer(Capabilities $capabilities): void
    {
        [$result] = self::check('http://site.test/404', $capabilities, Kind::WEB, false);
        $this->assertSame([Outcome::DOWN, Outcome::HTTP_STATUS, 404], [$result->outcome, $result->error, $result->status]);
    }

    public function test_a5xxIsAnOutage_httpsIsNotAsked(): void
    {
        [$result, $seen] = self::check('http://site.test/500', new Capabilities());
        $this->assertSame([Outcome::DOWN, 500, ['http://site.test/500']], [$result->outcome, $result->status, $seen]);
        [$result, $seen] = self::check('http://site.test/429', new Capabilities());
        $this->assertSame([Outcome::DOWN, 429, ['http://site.test/429']], [$result->outcome, $result->status, $seen], 'too many requests: not one more');
    }

    public function test_onlyForWebsites_andOnlyOnPort80(): void
    {
        [, $seen] = self::check('http://site.test/404', new Capabilities(), Kind::PROXY);
        $this->assertSame(['http://site.test/404'], $seen, "a tracking proxy's path: the trackers call it as it is stored");
        [, $seen] = self::check('http://site.test:8080/404', new Capabilities());
        $this->assertSame(['http://site.test:8080/404'], $seen);
    }
}
