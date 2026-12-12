<?php

/**
 * Matomo - free/libre analytics platform
 *
 * @link    https://matomo.org
 * @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later
 */

namespace Piwik\Plugins\FeinwerkUptimeMonitor\tests\Unit\Http;

use PHPUnit\Framework\TestCase;
use Piwik\Plugins\FeinwerkUptimeMonitor\Check\Kind;
use Piwik\Plugins\FeinwerkUptimeMonitor\Check\Outcome;
use Piwik\Plugins\FeinwerkUptimeMonitor\Check\Target;
use Piwik\Plugins\FeinwerkUptimeMonitor\Http\AddressGuard;
use Piwik\Plugins\FeinwerkUptimeMonitor\Http\Capabilities;
use Piwik\Plugins\FeinwerkUptimeMonitor\Http\GuardDecision;
use Piwik\Plugins\FeinwerkUptimeMonitor\Http\Prober;
use Piwik\Plugins\FeinwerkUptimeMonitor\Http\UrlGuard;
use Piwik\Plugins\FeinwerkUptimeMonitor\tests\Fixtures\DisabledFunctions;
use Piwik\Plugins\FeinwerkUptimeMonitor\tests\Fixtures\HttpFixtureServer;
use Piwik\Plugins\FeinwerkUptimeMonitor\tests\Fixtures\RawHttpFixtureServer;
use Piwik\Plugins\FeinwerkUptimeMonitor\tests\Fixtures\StalledListener;

/**
 * Real HTTP against the local fixture server (tests/Fixtures/http-router.php), no network.
 *
 * @group FeinwerkUptimeMonitor
 */
class ProberTest extends TestCase
{
    /** Matomo's [proxy] on port 9 of this host, where nothing listens */
    protected const UNREACHABLE_PROXY = ['host' => '127.0.0.1', 'port' => '9'];

    protected static string $base;

    public static function setUpBeforeClass(): void
    {
        self::$base = HttpFixtureServer::start();
    }

    public static function tearDownAfterClass(): void
    {
        HttpFixtureServer::stop();
        RawHttpFixtureServer::stop();
    }

    protected function tearDown(): void
    {
        StalledListener::closeAll();
        parent::tearDown();
    }

    protected static function target(int $id, string $kind, string $path): Target
    {
        return new Target($id, 0, $kind . $id, $kind, self::$base . $path, 'default');
    }

    /**
     * The PHP functions of the way under test (here every one: curl_multi); the subclasses take the other ways away.
     * Every test that builds a prober of its own takes them from here, so that it runs on the subclass's way too.
     *
     * @param string[] $alsoDisabled functions a test takes away on top
     */
    protected static function capabilities(array $alsoDisabled = []): Capabilities
    {
        return new Capabilities(DisabledFunctions::except($alsoDisabled));
    }

    /** The reference way for the comparisons of the subclasses: curl_multi, every function there. */
    protected static function curlMultiProber(int $connectMs = 2000, int $totalMs = 5000): Prober
    {
        return new Prober(new AddressGuard(true), [], 'FeinwerkUptimeMonitor-Test', $connectMs, $totalMs, 8, null, new Capabilities());
    }

    /**
     * @param array $proxy Matomo's [proxy] settings (empty: none)
     */
    protected static function prober(?UrlGuard $guard = null, int $connectMs = 2000, int $totalMs = 5000, int $parallel = 8, array $proxy = []): Prober
    {
        return new Prober($guard ?? new AddressGuard(true), $proxy, 'FeinwerkUptimeMonitor-Test', $connectMs, $totalMs, $parallel, null, static::capabilities());
    }

    public function test_ok_hasStatusBodyAndTimings(): void
    {
        $responses = static::prober()->probeAll([self::target(1, Kind::WEB, '/ok')], microtime(true) + 30);
        $this->assertArrayHasKey(1, $responses);
        $r = $responses[1];
        $this->assertSame(200, $r->status);
        $this->assertSame('ok', $r->body);
        $this->assertNull($r->error);
        $this->assertFalse($r->capped, 'read to its end');
        $this->assertSame(0, $r->redirects);
        $this->assertSame(['dns', 'connect', 'tls', 'ttfb', 'total'], array_keys($r->timings));
        $this->assertIsInt($r->timings['total']);
        $this->assertGreaterThanOrEqual(0, $r->timings['total']);
    }

    public function test_slow_isTimeout(): void
    {
        $r = static::prober(null, 2000, 1000)->probeAll([self::target(1, Kind::WEB, '/slow')], microtime(true) + 30)[1];
        $this->assertNull($r->status);
        $this->assertSame(Outcome::TIMEOUT, $r->error);
    }

    public function test_bigBody_isCapped(): void
    {
        $r = static::prober()->probeAll([self::target(1, Kind::WEB, '/big')], microtime(true) + 30)[1];
        $this->assertSame(200, $r->status);
        $this->assertNull($r->error);
        $this->assertLessThanOrEqual(Prober::MAX_BODY, strlen($r->body));
        $this->assertGreaterThan(0, strlen($r->body));
        $this->assertTrue($r->capped, 'the body ends at the cap, not where the answer ended');
    }

    /**
     * The cap's edge (5.1.5 review, item 6): a body of exactly the cap was read to its end and is not capped, so a
     * container revision at its very end counts; one byte more is capped. For both caps.
     */
    public function test_bodyOfExactlyTheCap_isWhole_oneByteMoreIsCapped(): void
    {
        $responses = static::prober()->probeAll([
            self::target(1, Kind::WEB, '/bytes?n=' . Prober::MAX_BODY),
            self::target(2, Kind::WEB, '/bytes?n=' . (Prober::MAX_BODY + 1)),
            self::target(3, Kind::CONTAINER, '/bytes?n=' . Prober::MAX_BODY_LARGE),
            self::target(4, Kind::CONTAINER, '/bytes?n=' . (Prober::MAX_BODY_LARGE + 1)),
        ], microtime(true) + 30);
        $this->assertSame([200, null, Prober::MAX_BODY, false], [$responses[1]->status, $responses[1]->error, strlen($responses[1]->body), $responses[1]->capped]);
        $this->assertSame([200, null, Prober::MAX_BODY, true], [$responses[2]->status, $responses[2]->error, strlen($responses[2]->body), $responses[2]->capped]);
        $this->assertSame([200, null, Prober::MAX_BODY_LARGE, false], [$responses[3]->status, $responses[3]->error, strlen($responses[3]->body), $responses[3]->capped]);
        $this->assertSame([200, null, Prober::MAX_BODY_LARGE, true], [$responses[4]->status, $responses[4]->error, strlen($responses[4]->body), $responses[4]->capped]);
    }

    public function test_web_followsTwoRedirects(): void
    {
        $r = static::prober()->probeAll([self::target(1, Kind::WEB, '/r1')], microtime(true) + 30)[1];
        $this->assertSame(200, $r->status);
        $this->assertSame('ok', $r->body);
        $this->assertSame(2, $r->redirects);
        $this->assertSame(self::$base . '/ok', $r->finalUrl);
    }

    public function test_tracker_doesNotFollowRedirects(): void
    {
        $r = static::prober()->probeAll([self::target(1, Kind::TRACKER, '/r1')], microtime(true) + 30)[1];
        $this->assertSame(302, $r->status);
        $this->assertSame(0, $r->redirects);
    }

    public function test_redirectLoop_stopsAfterThree(): void
    {
        $r = static::prober()->probeAll([self::target(1, Kind::UI, '/loop')], microtime(true) + 30)[1];
        $this->assertSame(302, $r->status);
        $this->assertSame(Prober::MAX_REDIRECTS, $r->redirects);
    }

    public function test_redirectToPrivate_isBlocked(): void
    {
        $guard = new class implements UrlGuard {
            public array $seen = [];

            public function check(string $url, bool $instanceTarget = false): GuardDecision
            {
                $this->seen[] = $url;
                $host = (string) parse_url($url, PHP_URL_HOST);
                $port = (int) parse_url($url, PHP_URL_PORT) ?: 80;
                return $host === '127.0.0.1'
                    ? new GuardDecision(true, '127.0.0.1', null, $host, $port, 'http', ['127.0.0.1'])
                    : new GuardDecision(false, null, Outcome::BLOCKED, $host, $port, 'http');
            }
        };
        $r = static::prober($guard)->probeAll([self::target(1, Kind::WEB, '/to-private')], microtime(true) + 30)[1];
        $this->assertSame(Outcome::BLOCKED, $r->error);
        $this->assertSame('http://10.0.0.1/', $r->finalUrl);
        $this->assertCount(2, $guard->seen, 'every hop goes through the guard');
    }

    /**
     * The guard approves "localhost" only as 127.0.0.2, where nothing listens (the fixture server listens on 127.0.0.1
     * only): the kernel refuses at once, on every host and CI runner, without the network outside. Curl or the streams
     * resolving localhost themselves would reach the fixture server and read its 200.
     *
     * Deterministic since it failed once at the assertSame (the value was not kept): it used 10.255.255.1, whose answer
     * depends on the network (refused at once on one host, dropped on another), with a check time of 1.5 s. The one
     * route in the code to that failure on all three ways: a stall of this process of 750 ms between the guard's two
     * clock reads around the lookup (a busy or swapping host) makes the lookup take half the check time, which counts
     * as a DNS failure (a 760 ms sleep in the resolver gives exactly that). The check's real budgets leave 5 s for it.
     */
    public function test_connectionIsPinnedToTheApprovedAddress(): void
    {
        $guard = new AddressGuard(true, static fn(string $host): array => $host === 'localhost' ? ['127.0.0.2'] : []);
        $target = new Target(1, 0, 'web1', Kind::WEB, 'http://localhost:' . HttpFixtureServer::port() . '/ok', 'default');
        $r = static::prober($guard, 5000, 10000)->probeAll([$target], microtime(true) + 30)[1];
        $this->assertNull($r->status, 'no answer from the fixture server on 127.0.0.1');
        $this->assertSame(Outcome::CONNECT, $r->error);
    }

    public function test_pinFallsBackToTheSecondAddress(): void
    {
        // 127.0.0.2 refuses at once (the fixture server listens on 127.0.0.1 only), on every host and CI runner
        $guard = new AddressGuard(true, static fn(string $host): array => $host === 'twoaddr.test' ? ['127.0.0.2', '127.0.0.1'] : []);
        $target = new Target(1, 0, 'web1', Kind::WEB, 'http://twoaddr.test:' . HttpFixtureServer::port() . '/ok', 'default');
        $r = static::prober($guard, 500, 3000)->probeAll([$target], microtime(true) + 30)[1];
        $this->assertSame(200, $r->status);
    }

    /**
     * Several approved addresses and a dead first one (a firewall that drops): it gets half of the connect time, as curl
     * gives each attempt half of what is left, and the next address still answers.
     */
    public function test_aDeadFirstAddress_leavesConnectTimeForTheNext(): void
    {
        // TEST-NET-1 (RFC 5737): no host answers there, and where the network drops the packets a connect waits
        $start = microtime(true);
        $socket = @stream_socket_client('tcp://192.0.2.1:81', $errno, $errstr, 0.3);
        if ($socket === false && microtime(true) - $start < 0.2) {
            $this->markTestSkipped('this network refuses 192.0.2.1 at once: nothing to wait for');
        }
        $guard = new AddressGuard(true, static fn(string $host): array => $host === 'dead-first.test' ? ['192.0.2.1', '127.0.0.1'] : []);
        $target = new Target(1, 0, 'web1', Kind::WEB, 'http://dead-first.test:' . HttpFixtureServer::port() . '/ok', 'default');
        $r = static::prober($guard, 1000, 3000)->probeAll([$target], microtime(true) + 30)[1];
        $this->assertSame([200, null], [$r->status, $r->error]);
        $this->assertGreaterThanOrEqual(400, $r->timings['connect'], 'the wait for the dead address counts as connect time');
    }

    /**
     * Audit T2: libcurl before 7.59.0 takes one address per CURLOPT_RESOLVE entry and drops a list (the pin name then
     * goes to DNS: every name with A and AAAA records read as a DNS failure). There the pin is one address, IPv4 first, and the other one a second try.
     */
    public function test_oldLibcurl_pinsOneAddress_ipv4First(): void
    {
        $port = HttpFixtureServer::port();
        $old = new Capabilities(null, 0x073A00);
        $probe = static function (array $addresses, Capabilities $capabilities) use ($port) {
            $guard = new AddressGuard(true, static fn(string $host): array => $host === 'pin.test' ? $addresses : []);
            $prober = new Prober($guard, [], 'FeinwerkUptimeMonitor-Test', 500, 3000, 8, null, $capabilities);
            return $prober->probeAll([new Target(1, 0, 'web1', Kind::WEB, "http://pin.test:$port/ok", 'default')], microtime(true) + 30)[1];
        };
        $this->assertSame(200, $probe(['2001:db8::1', '127.0.0.1'], $old)->status, 'the IPv4 address, not the list');
        // curl itself has no second address to go on to there: the check's second try takes it
        $second = $probe(['127.0.0.2', '127.0.0.1'], $old);
        $this->assertSame([200, Outcome::IPV4_CONNECT], [$second->status, $second->brokenAddress]);
        $this->assertSame(Outcome::CONNECT, $probe(['127.0.0.2'], $old)->error);
        $this->assertSame(200, $probe(['127.0.0.2', '127.0.0.1'], new Capabilities(null, 0x073B00))->status, '7.59.0: the list');
        $this->assertGreaterThanOrEqual(0x073B00, (new Capabilities())->curlVersion(), "this host's libcurl");
    }

    public function test_lookupTakingHalfTheCheckTime_isADnsFailureNotATimeout(): void
    {
        $guard = new AddressGuard(true, static function (string $host): array {
            usleep(1100000);
            return ['127.0.0.1'];
        });
        $target = new Target(1, 0, 'web', Kind::WEB, 'http://slow-resolver.test:' . HttpFixtureServer::port() . '/ok', 'default');
        $response = static::prober($guard, 1000, 2000, 2)->probeAll([$target], microtime(true) + 30)[1];
        $this->assertSame(Outcome::DNS, $response->error, 'a slow resolver is no slow website');
    }

    /** Regression (demo): the login page of a Matomo with many plugins is larger than MAX_BODY. */
    public function test_largeLoginPage_isReadToTheEnd_forTheInterface(): void
    {
        $url = 'http://127.0.0.1:' . HttpFixtureServer::port() . '/big-login';
        $ui = new Target(1, 0, 'ui', Kind::UI, $url, 'default', ['matomoHost' => '127.0.0.1']);
        $web = new Target(2, 1, 'web:big', Kind::WEB, $url, 'default');
        $responses = static::prober(new AddressGuard(true, null, true))->probeAll([$ui, $web], microtime(true) + 30);
        $this->assertGreaterThan(Prober::MAX_BODY, strlen($responses[1]->body));
        $this->assertStringContainsString('name="form_login"', $responses[1]->body);
        $this->assertLessThanOrEqual(Prober::MAX_BODY, strlen($responses[2]->body), 'website pages stay capped');
        $this->assertSame(200, $responses[2]->status);
        $this->assertSame([false, true], [$responses[1]->capped, $responses[2]->capped]);
    }

    public function test_slowDns_doesNotEatOtherChecksTime(): void
    {
        $guard = new AddressGuard(true, static function (string $host): array {
            if ($host === 'slowdns.test') {
                sleep(2);
                return [];
            }
            return ['127.0.0.1'];
        });
        $fast = new Target(1, 0, 'web1', Kind::WEB, self::$base . '/slow?s=1', 'default');
        $slowDns = new Target(2, 0, 'web2', Kind::WEB, 'http://slowdns.test/', 'default');
        $responses = static::prober($guard, 1000, 1800, 2)->probeAll([$fast, $slowDns], microtime(true) + 30);
        $this->assertSame(200, $responses[1]->status, 'its 1.8 s were not spent waiting for the other DNS');
        $this->assertSame(Outcome::DNS, $responses[2]->error);
        $this->assertGreaterThanOrEqual(1900, $responses[2]->timings['dns']);
    }

    public function test_slowDns_afterTheDeadline_leavesTargetsUnmeasured(): void
    {
        $guard = new AddressGuard(true, static function (string $host): array {
            usleep(700000);
            return ['127.0.0.1'];
        });
        $targets = [];
        foreach (['a', 'b', 'c'] as $i => $name) {
            $targets[] = new Target($i + 1, 0, 'web' . $i, Kind::WEB, 'http://' . $name . '.test:' . HttpFixtureServer::port() . '/ok', 'default');
        }
        // one batch of all three (parallel 2 gives batches of 4): the deadline passes while the second host resolves
        $responses = static::prober($guard, 1000, 3000, 2)->probeAll($targets, microtime(true) + 1.0);
        $this->assertLessThan(3, count($responses), 'resolving stops at the deadline');
        $this->assertArrayHasKey(1, $responses);
        $this->assertGreaterThanOrEqual(700, $responses[1]->timings['total'], 'the lookup counts into the check time');
    }

    public function test_redirects_shareOneTimeout(): void
    {
        $r = static::prober(null, 1000, 1500)->probeAll([self::target(1, Kind::WEB, '/r-slow')], microtime(true) + 30)[1];
        $this->assertSame(Outcome::TIMEOUT, $r->error);
        $this->assertLessThan(2500, $r->timings['total']);
    }

    /** @return array<int, \Piwik\Plugins\FeinwerkUptimeMonitor\Check\ProbeResponse> the raw server's answers, by path */
    private static function fromRawServer(array $paths, string $kind = Kind::WEB): array
    {
        $base = RawHttpFixtureServer::start();
        $targets = [];
        foreach ($paths as $id => $path) {
            $targets[] = new Target($id, 0, $kind . $id, $kind, $base . $path, 'default');
        }
        $responses = static::prober()->probeAll($targets, microtime(true) + 30);
        ksort($responses);

        return array_combine($paths, $responses);
    }

    /**
     * A redirect URL of more than 8192 bytes is followed on no way: the redirect's own answer is the result, as without a
     * URL. The absolute URL counts, whatever the Location was written like.
     */
    public function test_redirectUrl_upTo8192BytesIsFollowed_aLongerOneNot(): void
    {
        $responses = self::fromRawServer(['/url-8192', '/url-8193', '/relative-8192', '/relative-8193', '/url-8192-padded']);
        $shown = array_map(static fn($r): array => [$r->status, $r->error, $r->redirects, $r->redirects ? strlen($r->finalUrl) : null], $responses);
        $this->assertSame([
            '/url-8192' => [200, null, 1, 8192],
            '/url-8193' => [302, null, 0, null],
            '/relative-8192' => [200, null, 1, 8192],
            '/relative-8193' => [302, null, 0, null],
            '/url-8192-padded' => [200, null, 1, 8192],
        ], $shown);
        $target = new Target(1, 0, 'web1', Kind::WEB, 'http://a.test/', 'default');
        $down = (new \Piwik\Plugins\FeinwerkUptimeMonitor\Check\ResponseClassifier())->classify($target, $responses['/url-8193'], '2026-03-14 10:00:00');
        $this->assertSame([Outcome::DOWN, Outcome::HTTP_STATUS], [$down->outcome, $down->error]);
    }

    /**
     * Security review of the limit: it measures what is followed, so no head that two parsers could read differently gets
     * around it: a line in it that starts with HTTP/, a NUL in the value, a trailer named Location. Newer curl versions
     * refuse some of these heads (protocol); none is ever followed to a longer URL, and a short one stays followed.
     */
    public function test_redirectUrl_theLimitCannotBeBypassed(): void
    {
        $long = ['/url-8193-http-line', '/url-8193-nul', '/url-8193-trailer', '/only-in-the-trailer'];
        $short = ['/url-short-http-line', '/url-short-nul', '/url-short-trailer'];
        foreach (self::fromRawServer(array_merge($long, $short)) as $path => $r) {
            $this->assertTrue($r->redirects === 0 || strlen($r->finalUrl) <= Prober::MAX_REDIRECT_URL, "$path: " . strlen($r->finalUrl));
            $shown = [$r->status, $r->redirects];
            if (in_array($path, $long, true)) {
                // a curl that ends the value at the NUL has a URL of 8500 bytes: over the limit too
                $this->assertContains($shown, [[302, 0], [null, 0]], $path);
            } elseif ($path !== '/url-short-nul') {
                $this->assertContains($shown, [[200, 1], [null, 0]], $path);
            }
        }
    }

    /** The known difference: curl resolves a longer Location before anyone can measure its URL, our resolver never does. */
    public function test_redirectUrl_aLongLocationOfDotSegments_onlyCurlResolves(): void
    {
        $start = microtime(true);
        $responses = self::fromRawServer(['/dots-9000', '/dots-100k']);
        $expected = static::prober()->transport() === Capabilities::STREAM ? [302, 0] : [200, 1];
        foreach ($responses as $path => $r) {
            $this->assertSame($expected, [$r->status, $r->redirects], $path);
        }
        $this->assertLessThan(5.0, microtime(true) - $start);
    }

    /** The one hop to the own address with https, which every kind follows, has the limit too. */
    public function test_redirectUrl_theLimitHoldsForEveryKind(): void
    {
        $prober = static::prober();
        $advance = new \ReflectionMethod($prober, 'advance');
        $target = new Target(1, 0, 'tracker', Kind::TRACKER, 'http://a.test/matomo.php', 'default');
        $decision = new GuardDecision(true, null, '127.0.0.1', 'a.test', 80, 'http');
        $state = ['target' => $target, 'url' => $target->url, 'hops' => 0, 'spent' => 0, 'used' => 0, 'dns' => 0, 'bundle' => false, 'decision' => $decision];
        $response = new \Piwik\Plugins\FeinwerkUptimeMonitor\Check\ProbeResponse(301, '', null, $target->url, ['total' => 1], null, 0);
        foreach ([8192 => true, 8193 => false] as $length => $followed) {
            $finished = 0;
            $finish = static function () use (&$finished): void {
                $finished++;
            };
            $hop = $advance->invoke($prober, $state, $response, false, str_pad('https://a.test/matomo.php#', $length, 'x'), $finish);
            $this->assertSame([$followed, $followed ? 0 : 1], [$hop !== null, $finished], (string) $length);
        }
    }

    public function test_environmentProxy_isIgnored(): void
    {
        $saved = getenv('http_proxy');
        putenv('http_proxy=http://127.0.0.1:9');
        try {
            $r = static::prober()->probeAll([self::target(1, Kind::WEB, '/ok')], microtime(true) + 30)[1];
            $this->assertSame(200, $r->status);
        } finally {
            putenv($saved === false ? 'http_proxy' : 'http_proxy=' . $saved);
        }
    }

    public function test_matomoProxy_excludesLocalAndListedHosts(): void
    {
        $prober = static::prober(null, 2000, 5000, 8, ['host' => 'proxy.example', 'port' => '3128', 'exclude' => 'intranet.example, other.example']);
        $this->assertFalse($prober->usesProxyFor('localhost'));
        $this->assertFalse($prober->usesProxyFor('intranet.example'));
        $this->assertTrue($prober->usesProxyFor('www.shop.example'));
        $this->assertFalse(static::prober()->usesProxyFor('www.shop.example'));
    }

    /**
     * Through Matomo's [proxy] a check goes only to the address this server checked: a tunnel (CONNECT) to that address
     * and port, for http too, with the proxy's credentials (Basic) on the CONNECT only. Inside the tunnel the request
     * names the host (Host header), so the website answers as usual; the proxy never gets the name to resolve.
     */
    public function test_throughMatomosProxy_httpTunnelsToTheCheckedAddress(): void
    {
        RawHttpFixtureServer::start();
        $port = RawHttpFixtureServer::port();
        $proxy = RawHttpFixtureServer::asProxy() + ['username' => 'u', 'password' => 'p'];
        $guard = new AddressGuard(true, static fn(string $host): array => $host === 'proxied.test' ? ['127.0.0.1'] : [], true);
        $before = count(RawHttpFixtureServer::requests());
        $r = static::prober($guard, 2000, 5000, 8, $proxy)
            ->probeAll([new Target(1, 1, 'web1', Kind::WEB, "http://Proxied.test:$port/echo", 'default')], microtime(true) + 30)[1];
        $this->assertSame([200, null], [$r->status, $r->error]);
        $this->assertTrue($r->proxied);
        $heads = array_slice(RawHttpFixtureServer::requests(), $before);
        $this->assertCount(2, $heads, 'the CONNECT and the request inside the tunnel');
        $connect = explode("\r\n", $heads[0]);
        $this->assertSame("CONNECT 127.0.0.1:$port HTTP/1.1", $connect[0]);
        $this->assertContains('Proxy-Authorization: Basic ' . base64_encode('u:p'), $connect);
        $this->assertStringNotContainsString('proxied.test', $heads[0], 'the proxy never gets the name');
        $inner = explode("\r\n", $heads[1]);
        $this->assertSame('GET /echo HTTP/1.1', $inner[0]);
        $this->assertContains("Host: proxied.test:$port", $inner);
        $this->assertSame([], preg_grep('/^Proxy-Authorization:/i', $inner), 'the credentials go to the proxy only');
    }

    /**
     * Through Matomo's [proxy] the tunnel goes to the address the name answered here (IPv4 first, an IPv6 address in
     * brackets), never to the name, which the proxy could resolve to another address. The test proxy refuses tunnels
     * to anything but this host, so nothing leaves it: the checks read proxy.
     */
    public function test_throughMatomosProxy_theTunnelGoesToTheCheckedAddress_neverToTheName(): void
    {
        RawHttpFixtureServer::start();
        $answers = ['www.shop.example' => ['8.8.8.8'], 'both.shop.example' => ['2001:4860:4860::8888', '8.8.4.4'],
            'v6.shop.example' => ['2001:4860:4860::8844']];
        $guard = new AddressGuard(false, static fn(string $host): array => $answers[$host] ?? []);
        $before = count(RawHttpFixtureServer::requests());
        $responses = static::prober($guard, 2000, 5000, 8, RawHttpFixtureServer::asProxy())->probeAll([
            new Target(1, 1, 'web1', Kind::WEB, 'https://www.shop.example/', 'default'),
            new Target(2, 1, 'web2', Kind::WEB, 'http://both.shop.example:8080/', 'default'),
            new Target(3, 1, 'web3', Kind::WEB, 'https://v6.shop.example/', 'default'),
        ], microtime(true) + 30);
        foreach ($responses as $id => $r) {
            $this->assertSame([null, Outcome::PROXY], [$r->status, $r->error], "target $id: the test proxy refused the tunnel");
        }
        $heads = array_slice(RawHttpFixtureServer::requests(), $before);
        $firstLines = array_map(static fn(string $head): string => (string) strtok($head, "\r\n"), $heads);
        sort($firstLines);
        $this->assertSame(['CONNECT 8.8.4.4:8080 HTTP/1.1', 'CONNECT 8.8.8.8:443 HTTP/1.1', 'CONNECT [2001:4860:4860::8844]:443 HTTP/1.1'], $firstLines);
        $this->assertSame([], preg_grep('/shop\.example/', $heads), 'no name reaches the proxy');
    }

    /**
     * Through Matomo's [proxy] a name this server cannot look up is not sent, with private addresses allowed too:
     * nothing would show where the proxy connects. Such a result is not checkable, never an outage
     * (ResponseClassifierTest), and the next run asks again.
     */
    public function test_throughMatomosProxy_aNameWithoutAnAnswerHere_isNotSent(): void
    {
        RawHttpFixtureServer::start();
        $before = count(RawHttpFixtureServer::requests());
        foreach ([false, true] as $allowPrivate) {
            $responses = static::prober(new AddressGuard($allowPrivate, static fn(string $host): array => [], true), 2000, 5000, 8, RawHttpFixtureServer::asProxy())
                ->probeAll([new Target(1, 1, 'web1', Kind::WEB, 'http://intranet.shop.example/', 'default'),
                    new Target(2, 1, 'web2', Kind::WEB, 'https://intranet.shop.example/', 'default')], microtime(true) + 30);
            foreach ($responses as $id => $r) {
                $this->assertSame([null, Outcome::DNS, true], [$r->status, $r->error, $r->proxied], "target $id");
            }
        }
        $this->assertSame([], array_slice(RawHttpFixtureServer::requests(), $before), 'nothing reached the proxy');
    }

    /**
     * Each redirect hop through Matomo's [proxy] is checked and pinned like the first: a hop to a name whose answer
     * here is refused, or that has no answer here, is never sent.
     */
    public function test_throughMatomosProxy_aRedirectHopIsCheckedLikeTheFirst(): void
    {
        RawHttpFixtureServer::start();
        $port = RawHttpFixtureServer::port();
        foreach ([[['169.254.169.254'], Outcome::BLOCKED], [['8.8.8.8', 'fd00:ec2::254'], Outcome::BLOCKED], [[], Outcome::DNS]] as [$next, $error]) {
            $answers = ['start.test' => ['127.0.0.1'], 'next.test' => $next];
            // private addresses allowed (the first hop is this host); link-local and metadata addresses stay refused
            $guard = new AddressGuard(true, static fn(string $host): array => $answers[$host] ?? [], true);
            $before = count(RawHttpFixtureServer::requests());
            $r = static::prober($guard, 2000, 5000, 8, RawHttpFixtureServer::asProxy())
                ->probeAll([new Target(1, 1, 'web1', Kind::WEB, "http://start.test:$port/to-name", 'default')], microtime(true) + 30)[1];
            $this->assertSame([null, $error, "http://next.test:$port/ok"], [$r->status, $r->error, $r->finalUrl], implode(',', $next));
            $heads = array_slice(RawHttpFixtureServer::requests(), $before);
            $this->assertCount(2, $heads, 'the first hop only: its CONNECT and its request');
            $this->assertStringStartsWith("CONNECT 127.0.0.1:$port HTTP/1.1", $heads[0]);
            $this->assertStringStartsWith('GET /to-name HTTP/1.1', $heads[1]);
        }
    }

    /** Through Matomo's [proxy] an allowed next hop is tunnelled to its own approved address, never to its name. */
    public function test_throughMatomosProxy_anAllowedRedirectHopTunnelsToItsOwnAddress(): void
    {
        RawHttpFixtureServer::start();
        $port = RawHttpFixtureServer::port();
        $answers = ['start.test' => ['127.0.0.1'], 'next.test' => ['127.0.0.1']];
        $before = count(RawHttpFixtureServer::requests());
        $r = static::prober(new AddressGuard(true, static fn(string $host): array => $answers[$host] ?? [], true), 2000, 5000, 8, RawHttpFixtureServer::asProxy())
            ->probeAll([new Target(1, 1, 'web1', Kind::WEB, "http://start.test:$port/to-name", 'default')], microtime(true) + 30)[1];
        $this->assertSame([200, 1], [$r->status, $r->redirects]);
        $heads = array_slice(RawHttpFixtureServer::requests(), $before);
        $this->assertStringStartsWith("CONNECT 127.0.0.1:$port HTTP/1.1", $heads[2]);
        $this->assertStringContainsString("Host: next.test:$port", $heads[3]);
    }

    /** An approved decision without an address to tunnel to is refused: nothing is sent, on every way out. */
    public function test_throughMatomosProxy_withoutAnApprovedAddress_nothingIsSent(): void
    {
        RawHttpFixtureServer::start();
        $guard = new class implements UrlGuard {
            public function check(string $url, bool $instanceTarget = false): GuardDecision
            {
                return new GuardDecision(true, null, null, 'empty.test', 80, 'http', []);
            }
        };
        $before = count(RawHttpFixtureServer::requests());
        $r = static::prober($guard, 2000, 5000, 8, RawHttpFixtureServer::asProxy())
            ->probeAll([new Target(1, 1, 'web1', Kind::WEB, 'http://empty.test/', 'default')], microtime(true) + 30)[1];
        $this->assertSame([null, Outcome::BLOCKED], [$r->status, $r->error]);
        $this->assertCount($before, RawHttpFixtureServer::requests());
    }

    /** A no_proxy in PHP's environment does not send a check around Matomo's proxy. */
    public function test_throughMatomosProxy_noProxyOfTheEnvironmentDoesNotCount(): void
    {
        RawHttpFixtureServer::start();
        $port = RawHttpFixtureServer::port();
        $before = count(RawHttpFixtureServer::requests());
        $saved = getenv('no_proxy');
        putenv('no_proxy=*');
        try {
            $r = static::prober(new AddressGuard(true, static fn(string $host): array => ['127.0.0.1'], true), 2000, 5000, 8, RawHttpFixtureServer::asProxy())
                ->probeAll([new Target(1, 1, 'web1', Kind::WEB, "http://site.test:$port/ok", 'default')], microtime(true) + 30)[1];
        } finally {
            putenv($saved === false ? 'no_proxy' : "no_proxy=$saved");
        }
        $this->assertSame(200, $r->status);
        $this->assertStringStartsWith('CONNECT ', array_slice(RawHttpFixtureServer::requests(), $before)[0]);
    }

    public function test_unreachableProxy_isAProxyError(): void
    {
        // the name's answer here is public; the proxy on port 9 of this host does not answer, nothing leaves the host
        $prober = static::prober(new AddressGuard(false, static fn(string $host): array => ['8.8.8.8']), 500, 1500, 8, self::UNREACHABLE_PROXY);
        $target = new Target(1, 0, 'web1', Kind::WEB, 'http://www.shop.example/', 'default');
        $this->assertSame(Outcome::PROXY, $prober->probeAll([$target], microtime(true) + 30)[1]->error);
    }

    /**
     * Review 5.3.1 #1: through Matomo's [proxy], on a PHP without gethostbynamel and dns_get_record, a name is not
     * checkable and nothing is sent (an unreachable proxy would answer "proxy"), with private addresses allowed too.
     */
    public function test_proxiedName_withoutTheLookups_isNotCheckable_andNotSent(): void
    {
        $noLookups = new Capabilities(DisabledFunctions::except(['gethostbynamel', 'dns_get_record']));
        foreach ([false, true] as $allowPrivate) {
            $prober = static::prober(new AddressGuard($allowPrivate, null, false, $noLookups), 500, 1500, 8, self::UNREACHABLE_PROXY);
            $target = new Target(1, 0, 'web1', Kind::WEB, 'https://intranet.shop.example/', 'default');
            $r = $prober->probeAll([$target], microtime(true) + 30)[1];
            $this->assertSame([null, Outcome::PHP_DISABLED, ''], [$r->status, $r->error, $r->body], $allowPrivate ? 'private allowed' : 'private refused');
            $this->assertSame(['gethostbynamel', 'dns_get_record'], $prober->missingFunctions(), 'named on the admin page');
        }
    }

    /**
     * The headers the classifier reads come with the answer (lower-case names), from the final answer only; an empty
     * matomo.php with Matomo's tracker header is up, without it unexpected content (a customer's host).
     */
    public function test_trackerHeaders_comeWithTheAnswer(): void
    {
        $responses = static::prober()->probeAll([self::target(1, Kind::TRACKER, '/empty/matomo.php'), self::target(2, Kind::TRACKER, '/empty/other.php'),
            self::target(3, Kind::WEB, '/r1')], microtime(true) + 30);
        $this->assertSame([200, '', 'true'], [$responses[1]->status, $responses[1]->body, $responses[1]->headers['access-control-allow-credentials'] ?? null]);
        $this->assertArrayNotHasKey('access-control-allow-credentials', $responses[2]->headers);
        $this->assertSame([], $responses[3]->headers, 'only the headers the classifier reads');
        $classifier = new \Piwik\Plugins\FeinwerkUptimeMonitor\Check\ResponseClassifier();
        $this->assertSame(Outcome::UP, $classifier->classify(self::target(1, Kind::TRACKER, '/empty/matomo.php'), $responses[1], '2026-03-14 10:00:00')->outcome);
        $other = $classifier->classify(self::target(2, Kind::TRACKER, '/empty/other.php'), $responses[2], '2026-03-14 10:00:00');
        $this->assertSame([Outcome::DOWN, Outcome::CONTENT], [$other->outcome, $other->error]);
    }

    /**
     * The name checked is the name fetched: curl gets the URL with the guard's ASCII host, on every hop and both ways.
     * libcurl converts internationalised names by its own rules (libidn2), which can differ from PHP's: before 5.4.0
     * intl's transitional UTS46 gave strasse for straße where libidn2 gives xn--strae-oqa (now both nontransitional), and
     * a full-width dot or letter is still mapped by one and refused by the other. Through Matomo's proxy the proxy
     * resolves the name curl sends, and on the direct way the Host header and SNI carry it.
     *
     * @param string[] $checked the names the guard looked up
     */
    private function idnGuard(array &$checked): AddressGuard
    {
        if (!function_exists('idn_to_ascii')) {
            $this->markTestSkipped('needs intl: without it the guard refuses internationalised names');
        }

        return new AddressGuard(true, static function (string $host) use (&$checked): array {
            $checked[] = $host;
            return ['127.0.0.1'];
        }, true);
    }

    private function assertOnlyAscii(array $responses): void
    {
        foreach ($responses as $r) {
            $this->assertDoesNotMatchRegularExpression('/[^\x20-\x7e]/', $r->body, 'never a name other than the checked ASCII one');
        }
    }

    public function test_theNameChecked_isTheNameFetched_throughMatomosProxy(): void
    {
        RawHttpFixtureServer::start();
        $port = RawHttpFixtureServer::port();
        $checked = [];
        $before = count(RawHttpFixtureServer::requests());
        $proxied = static::prober($this->idnGuard($checked), 2000, 5000, 8, RawHttpFixtureServer::asProxy())
            ->probeAll([new Target(1, 1, 'web1', Kind::WEB, "http://straße.test:$port/echo", 'default'),
                new Target(2, 1, 'web2', Kind::WEB, "http://Müller.test:$port/echo", 'default')], microtime(true) + 30);
        $this->assertContains("Host: xn--strae-oqa.test:$port", explode("\r\n", $proxied[1]->body), 'the request in the tunnel names the checked name');
        $this->assertContains("Host: xn--mller-kva.test:$port", explode("\r\n", $proxied[2]->body));
        $this->assertSame(['xn--strae-oqa.test', 'xn--mller-kva.test'], $checked);
        $heads = array_slice(RawHttpFixtureServer::requests(), $before);
        $this->assertCount(4, $heads);
        foreach ($heads as $head) {
            $this->assertDoesNotMatchRegularExpression('/[^\x20-\x7e\r\n]/', $head, 'never a name other than the checked ASCII one');
            if (strncmp($head, 'CONNECT ', 8) === 0) {
                $this->assertStringStartsWith("CONNECT 127.0.0.1:$port HTTP/1.1", $head);
            }
        }
    }

    public function test_theNameChecked_isTheNameFetched_direct(): void
    {
        $checked = [];
        $port = HttpFixtureServer::port();
        $direct = static::prober($this->idnGuard($checked))->probeAll([new Target(3, 1, 'web3', Kind::WEB, "http://straße.test:$port/host", 'default')], microtime(true) + 30);
        $this->assertSame("xn--strae-oqa.test:$port /host", $direct[3]->body, 'the Host header carries the checked name');
        $this->assertSame(['xn--strae-oqa.test'], $checked);
        $this->assertOnlyAscii($direct);
    }

    public function test_theNameChecked_isTheNameFetched_afterARedirect(): void
    {
        $checked = [];
        $port = HttpFixtureServer::port();
        $r = static::prober($this->idnGuard($checked))->probeAll([new Target(4, 1, 'web4', Kind::WEB, self::$base . '/to-idn', 'default')], microtime(true) + 30)[4];
        $this->assertSame([1, "xn--strae-oqa.test:$port /host"], [$r->redirects, $r->body], 'the hop to an internationalised name');
        $this->assertSame(['xn--strae-oqa.test'], $checked);
        $this->assertOnlyAscii([$r]);
    }

    /** An interface address stored in Unicode that redirects, absolute or relative: the classifier knows its host again. */
    public function test_unicodeInterface_afterARedirect_isStillItsHost(): void
    {
        $checked = [];
        $targets = [];
        foreach (['/relative-to-login', '/host-to-login', '/login'] as $id => $path) {
            $targets[] = new Target($id, 0, 'ui', Kind::UI, 'http://straße.test:' . HttpFixtureServer::port() . $path, 'default', ['matomoHost' => 'straße.test']);
        }
        $responses = static::prober($this->idnGuard($checked))->probeAll($targets, microtime(true) + 30);
        $classifier = new \Piwik\Plugins\FeinwerkUptimeMonitor\Check\ResponseClassifier();
        foreach ($targets as $id => $target) {
            $result = $classifier->classify($target, $responses[$id], '2026-03-14 10:00:00');
            $this->assertSame([Outcome::UP, null, $id < 2 ? 1 : 0], [$result->outcome, $result->error, $responses[$id]->redirects], $target->url);
        }
    }

    public function test_withHost_rebuildsTheUrlAroundTheCheckedHost(): void
    {
        $this->assertSame('http://strasse.test:8080/a/b?x=1', Prober::withHost('HTTP://straße.test:8080/a/b?x=1#top', 'strasse.test'));
        $this->assertSame('https://xn--mller-kva.test', Prober::withHost('https://Müller.test', 'xn--mller-kva.test'));
        $this->assertSame('https://[2001:db8::1]:8443/x', Prober::withHost('https://[2001:DB8::1]:8443/x', '2001:db8::1'));
        $this->assertSame('http://93.184.215.14/?q', Prober::withHost('http://93.184.215.14/?q', '93.184.215.14'));
    }

    /**
     * [General] enable_internet_features = 0: no lookup, no request, every check ends as internet_off, also where the
     * PHP functions are missing (the switch decides first).
     */
    public function test_internetOff_sendsNothing_andLooksNothingUp(): void
    {
        $lookups = 0;
        $guard = new AddressGuard(true, static function (string $host) use (&$lookups): array {
            $lookups++;
            return ['127.0.0.1'];
        }, true);
        $targets = [self::target(1, Kind::WEB, '/ok'), new Target(2, 0, 'web2', Kind::WEB, 'http://shop.test:' . HttpFixtureServer::port() . '/ok', 'default')];
        foreach ([static::capabilities(), static::capabilities(array_merge(DisabledFunctions::CURL, ['stream_socket_client']))] as $capabilities) {
            $prober = new Prober($guard, [], 'FeinwerkUptimeMonitor-Test', 2000, 5000, 8, null, $capabilities->withInternet(false));
            $responses = $prober->probeAll($targets, microtime(true) + 30);
            $this->assertSame([1, 2], array_keys($responses));
            foreach ($responses as $r) {
                $this->assertSame([null, Outcome::INTERNET_OFF, ''], [$r->status, $r->error, $r->body]);
            }
            $this->assertFalse($prober->internetAllowed());
        }
        $this->assertSame(0, $lookups, 'not even a lookup');
    }

    /**
     * Audit D1, with the tunnel: a local resolver that drops queries (a network where only the proxy reaches the
     * internet) leaves nothing to tunnel to, so through Matomo's [proxy] such names are not sent (DNS, not checkable
     * through the proxy, never an outage), and each host is waited for once per run, not per address.
     */
    public function test_proxied_aSilentResolver_sendsNothing_andIsAskedOncePerHost(): void
    {
        RawHttpFixtureServer::start();
        $before = count(RawHttpFixtureServer::requests());
        $lookups = [];
        $guard = new AddressGuard(false, static function (string $host) use (&$lookups): array {
            $lookups[] = $host;
            usleep(1100000);
            return [];
        });
        $targets = [
            new Target(1, 1, 'web1', Kind::WEB, 'http://www.shop.example/ok', 'default'),
            new Target(2, 1, 'proxy', Kind::PROXY, 'http://www.shop.example/matomo.php', 'default'),
            new Target(3, 2, 'web3', Kind::WEB, 'http://blog.example/ok', 'default'),
        ];
        $responses = static::prober($guard, 1000, 2000, 8, RawHttpFixtureServer::asProxy())->probeAll($targets, microtime(true) + 30);
        foreach ($responses as $id => $r) {
            $this->assertSame([null, Outcome::DNS, true], [$r->status, $r->error, $r->proxied], "target $id");
        }
        $this->assertSame(['www.shop.example', 'blog.example'], $lookups, 'one wait per host and run, not per address or hop');
        $this->assertSame([], array_slice(RawHttpFixtureServer::requests(), $before), 'nothing reached the proxy');
    }

    /** A proxied name whose lookup answers a private address stays refused, also when the answer was slow. */
    public function test_proxied_slowLookupOfAPrivateAddress_staysBlocked(): void
    {
        $guard = new AddressGuard(false, static function (string $host): array {
            usleep(1100000);
            return ['10.0.0.5'];
        });
        $proxy = ['host' => '127.0.0.1', 'port' => (string) HttpFixtureServer::port()];
        $r = static::prober($guard, 1000, 2000, 8, $proxy)->probeAll([new Target(1, 1, 'web1', Kind::WEB, 'http://intranet.shop.example/ok', 'default')], microtime(true) + 30)[1];
        $this->assertSame([null, Outcome::BLOCKED], [$r->status, $r->error]);
    }

    /**
     * L8 review of 5.4.0, NIT 6: a lookup this run made before still counts its time for each address of the host, as
     * when every address looked the name up itself (5.3.3): the response times do not step down with the update, and
     * the first address of a host does not look slower than its siblings.
     */
    public function test_direct_aCachedLookup_countsItsTimeForEachAddressOfTheHost(): void
    {
        $lookups = 0;
        $guard = new AddressGuard(true, static function (string $host) use (&$lookups): array {
            $lookups++;
            usleep(150000);
            return ['127.0.0.1'];
        }, true);
        $port = HttpFixtureServer::port();
        $responses = static::prober($guard)->probeAll([new Target(1, 1, 'web1', Kind::WEB, "http://shop.test:$port/ok", 'default'),
            new Target(2, 1, 'tracker', Kind::TRACKER, "http://shop.test:$port/matomo.php", 'default')], microtime(true) + 30);
        $this->assertSame(1, $lookups, 'looked up once');
        foreach ($responses as $id => $r) {
            $this->assertSame(200, $r->status, "target $id");
            $this->assertGreaterThanOrEqual(150, $r->timings['dns'], "target $id: the lookup's time");
            $this->assertGreaterThanOrEqual($r->timings['dns'], $r->timings['total'], "target $id: within the total");
        }
    }

    /**
     * NIT 6, the other side: a lookup that was slow once makes only its own check a DNS failure. The time of a kept
     * answer is reported, but neither counts towards another check's 10 seconds nor makes it a DNS failure (nobody waited
     * for it), in the same run and in its retry phase.
     */
    public function test_direct_aSlowLookupOnce_failsOnlyTheCheckThatWaited(): void
    {
        $slow = true;
        $guard = new AddressGuard(true, static function (string $host) use (&$slow): array {
            if ($slow) {
                usleep(600000);
                $slow = false;
            }
            return ['127.0.0.1'];
        }, true);
        $port = HttpFixtureServer::port();
        $prober = static::prober($guard, 1000, 1000);
        $responses = $prober->probeAll([new Target(1, 1, 'web1', Kind::WEB, "http://shop.test:$port/ok", 'default'),
            new Target(2, 1, 'tracker', Kind::TRACKER, "http://shop.test:$port/matomo.php", 'default')], microtime(true) + 30);
        $this->assertSame([Outcome::DNS, null], [$responses[1]->error, $responses[2]->error], 'only the check that waited');
        $this->assertSame(200, $responses[2]->status);
        $again = $prober->probeAll([new Target(1, 1, 'web1', Kind::WEB, "http://shop.test:$port/ok", 'default')], microtime(true) + 30)[1];
        $this->assertSame([200, null], [$again->status, $again->error], "the run's retry phase");
    }

    /** One lookup per host and run on the direct way too; a failed lookup is asked again (the retry after 5 seconds). */
    public function test_direct_aHostIsLookedUpOncePerRun_aFailedLookupAgain(): void
    {
        $lookups = [];
        $guard = new AddressGuard(true, static function (string $host) use (&$lookups): array {
            $lookups[] = $host;
            return $host === 'shop.test' ? ['127.0.0.1'] : [];
        }, true);
        $port = HttpFixtureServer::port();
        $prober = static::prober($guard);
        $responses = $prober->probeAll([new Target(1, 1, 'web1', Kind::WEB, "http://shop.test:$port/ok", 'default'),
            new Target(2, 1, 'tracker', Kind::TRACKER, "http://shop.test:$port/matomo.php", 'default'),
            new Target(3, 1, 'web3', Kind::WEB, "http://gone.test:$port/ok", 'default')], microtime(true) + 30);
        $this->assertSame([200, 200, Outcome::DNS], [$responses[1]->status, $responses[2]->status, $responses[3]->error]);
        $prober->probeAll([new Target(3, 1, 'web3', Kind::WEB, "http://gone.test:$port/ok", 'default')], microtime(true) + 30);
        $this->assertSame(['shop.test', 'gone.test', 'gone.test'], $lookups);
    }

    /**
     * Audit D2: Matomo stored as http behind a TLS proxy, the web server redirecting to https. The tracker, matomo.js and
     * containers follow no redirects, but this one hop (the same address with https) they follow, through the guard:
     * here through the raw fixture server as Matomo's proxy, which refuses the https hop's tunnel. Any other redirect
     * stays unfollowed.
     */
    public function test_theSameAddressWithHttps_isFollowedForEveryKind_otherRedirectsNot(): void
    {
        $seen = [];
        $guard = new class ($seen) implements UrlGuard {
            public function __construct(public array &$seen)
            {
            }

            public function check(string $url, bool $instanceTarget = false): GuardDecision
            {
                $this->seen[] = $url;
                $scheme = (string) parse_url($url, PHP_URL_SCHEME);
                // the http hop tunnels to the fixture's port on this host; the test proxy refuses the https hop's tunnel
                [$ip, $port] = $scheme === 'https' ? ['127.0.0.2', 443] : ['127.0.0.1', RawHttpFixtureServer::port()];
                return new GuardDecision(true, $ip, null, (string) parse_url($url, PHP_URL_HOST), $port, $scheme, [$ip]);
            }
        };
        RawHttpFixtureServer::start();
        $proxy = RawHttpFixtureServer::asProxy();
        $targets = [];
        foreach ([Kind::TRACKER, Kind::JS, Kind::CONTAINER, Kind::PROXY] as $i => $kind) {
            $targets[] = new Target($i + 1, 0, $kind, $kind, 'http://upgrade.test/upgrade/matomo.php', 'default');
        }
        $targets[] = new Target(9, 0, 'tracker9', Kind::TRACKER, 'http://upgrade.test/upgrade/elsewhere.php', 'default');
        $responses = static::prober($guard, 1000, 3000, 8, $proxy)->probeAll($targets, microtime(true) + 30);
        foreach ([1, 2, 3, 4] as $id) {
            $this->assertSame([1, 'https://upgrade.test/upgrade/matomo.php'], [$responses[$id]->redirects, $responses[$id]->finalUrl], "target $id");
        }
        $this->assertSame([301, 0], [$responses[9]->status, $responses[9]->redirects], 'another address: not followed');
        $this->assertContains('https://upgrade.test/upgrade/matomo.php', $guard->seen, 'the hop went through the guard');
    }

    /**
     * Security review of D3 (SSRF through an IDN parser differential): curl gets the URL with the guard's ASCII host, so
     * the name checked is the name fetched, on the proxied way (Host header inside the tunnel) and on the direct way (Host
     * header and SNI). libcurl's own IDN conversion can differ from PHP's (a full-width dot or letter is mapped by one
     * and refused by the other); straße is xn--strae-oqa for libidn2, for intl and for the fallback alike (L8 review of
     * 5.4.0, SHOULD 4: nontransitional, as browsers).
     */
    public function test_theNameChecked_isTheNameFetched_withAndWithoutIntl(): void
    {
        $port = HttpFixtureServer::port();
        RawHttpFixtureServer::start();
        $rawPort = RawHttpFixtureServer::port();
        $proxy = RawHttpFixtureServer::asProxy();
        foreach (['intl' => static::capabilities(), 'no intl' => static::capabilities(['idn_to_ascii'])] as $way => $capabilities) {
            $checked = [];
            $guard = new AddressGuard(true, static function (string $host) use (&$checked): array {
                $checked[] = $host;
                return ['127.0.0.1'];
            }, true, $capabilities);
            $targets = [new Target(1, 1, 'web1', Kind::WEB, "http://straße.test:$rawPort/echo", 'default'),
                new Target(2, 1, 'web2', Kind::WEB, "http://Müller.test:$rawPort/echo", 'default')];
            $proxied = (new Prober($guard, $proxy, 'FeinwerkUptimeMonitor-Test', 2000, 5000, 8, null, $capabilities))->probeAll($targets, microtime(true) + 30);
            // the raw fixture echoes the request it got inside the tunnel
            $this->assertContains("Host: xn--strae-oqa.test:$rawPort", explode("\r\n", $proxied[1]->body), "$way, proxied");
            $this->assertContains("Host: xn--mller-kva.test:$rawPort", explode("\r\n", $proxied[2]->body), "$way, proxied");
            $this->assertSame(['xn--strae-oqa.test', 'xn--mller-kva.test'], $checked, "$way: the names checked");

            $direct = (new Prober($guard, [], 'FeinwerkUptimeMonitor-Test', 2000, 5000, 8, null, $capabilities))
                ->probeAll([new Target(3, 1, 'web3', Kind::WEB, "http://straße.test:$port/host", 'default')], microtime(true) + 30);
            $this->assertSame("xn--strae-oqa.test:$port /host", $direct[3]->body, "$way, direct: the Host header");
            foreach (array_merge($proxied, $direct) as $r) {
                $this->assertDoesNotMatchRegularExpression('/[^\x20-\x7e\r\n]/', $r->body, "$way: no host other than the checked ASCII name");
            }
        }
    }

    public function test_consume_handsOverEachResultAndKeepsNothing(): void
    {
        $seen = [];
        $returned = static::prober()->probeAll([self::target(1, Kind::WEB, '/ok'), self::target(2, Kind::TRACKER, '/matomo.php')], microtime(true) + 30,
            static function (Target $t, $r) use (&$seen): void {
                $seen[$t->id] = $r->status;
            });
        $this->assertSame([], $returned);
        ksort($seen);
        $this->assertSame([1 => 200, 2 => 200], $seen);
    }

    public function test_blockedTarget_isNotRequested(): void
    {
        $r = static::prober(new AddressGuard(false))->probeAll([self::target(1, Kind::WEB, '/ok')], microtime(true) + 30)[1];
        $this->assertSame(Outcome::BLOCKED, $r->error);
        $this->assertNull($r->status);
    }

    /**
     * A connect that never completes (a firewall that drops the packets) ends at the connect time as CONNECT, long
     * before the check time. The port's queue is full (StalledListener), so the kernel drops the SYN on every host and
     * runner, without the network outside: 10.255.255.1 was refused at once on some hosts and dropped on others.
     */
    public function test_connectTimeout_isReportedAsConnect(): void
    {
        $target = new Target(1, 0, 'web1', Kind::WEB, 'http://127.0.0.1:' . StalledListener::open() . '/', 'default');
        $start = microtime(true);
        $r = static::prober(null, 500, 10000)->probeAll([$target], microtime(true) + 30)[1];
        $elapsed = microtime(true) - $start;
        $this->assertSame([null, Outcome::CONNECT], [$r->status, $r->error]);
        $this->assertGreaterThanOrEqual(0.45, $elapsed, 'the connect waited: no refusal');
        $this->assertLessThan(5.0, $elapsed, 'it ended at the connect time (0.5 s), not at the check time (10 s)');
    }

    public function test_deadlinePassed_probesNothing(): void
    {
        $this->assertSame([], static::prober()->probeAll([self::target(1, Kind::WEB, '/ok')], microtime(true) - 1));
    }

    public function test_parallel_eightAtOnce(): void
    {
        // eight connections that never complete (eight ports of StalledListener), 1 s each: one after the other they
        // would take 8 s; this depends neither on how many requests the fixture server serves at once nor on the network
        $targets = [];
        for ($i = 1; $i <= 8; $i++) {
            $targets[] = new Target($i, 0, 'web' . $i, Kind::WEB, 'http://127.0.0.1:' . StalledListener::open() . '/', 'default');
        }
        $start = microtime(true);
        $responses = static::prober(null, 1000, 1500, 8)->probeAll($targets, microtime(true) + 30);
        $elapsed = microtime(true) - $start;
        $this->assertCount(8, $responses);
        foreach ($responses as $r) {
            $this->assertSame(Outcome::CONNECT, $r->error);
        }
        $this->assertGreaterThanOrEqual(0.9, $elapsed, 'the connects waited their connect time');
        $this->assertLessThan(4.0, $elapsed, 'eight checks run side by side');
    }

    public function test_resultsAreKeyedByTargetId(): void
    {
        $responses = static::prober()->probeAll([self::target(11, Kind::TRACKER, '/matomo.php'), self::target(12, Kind::JS, '/matomo.js')], microtime(true) + 30);
        $this->assertSame([11, 12], array_keys($responses));
        $this->assertStringContainsString('This resource is part of Matomo', $responses[11]->body);
    }
}
