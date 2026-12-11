<?php

/**
 * Matomo - free/libre analytics platform
 *
 * @link    https://matomo.org
 * @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later
 */

namespace Piwik\Plugins\FeinwerkUptimeMonitor\tests\Unit\Http;

use PHPUnit\Framework\TestCase;
use Piwik\Plugins\FeinwerkUptimeMonitor\Check\Outcome;
use Piwik\Plugins\FeinwerkUptimeMonitor\Http\AddressGuard;
use Piwik\Plugins\FeinwerkUptimeMonitor\Http\Capabilities;
use Piwik\Plugins\FeinwerkUptimeMonitor\Http\UrlGuard;
use Piwik\Plugins\FeinwerkUptimeMonitor\tests\Fixtures\DisabledFunctions;

/**
 * @group FeinwerkUptimeMonitor
 */
class AddressGuardTest extends TestCase
{
    private static function guard(bool $allowPrivate, array $dns = []): AddressGuard
    {
        return new AddressGuard($allowPrivate, static fn(string $host): array => $dns[$host] ?? []);
    }

    public function test_privateRanges_areBlocked(): void
    {
        $ips = ['10.1.2.3', '172.16.0.1', '192.168.1.1', '127.0.0.1', '169.254.1.1', '100.64.0.1', '0.0.0.0',
            '::1', 'fc00::1', 'fe80::1', '::ffff:10.0.0.1', '64:ff9b::a00:1'];
        foreach ($ips as $ip) {
            $decision = self::guard(false)->check('https://' . (str_contains($ip, ':') ? "[$ip]" : $ip) . '/');
            $this->assertFalse($decision->allowed, $ip);
            $this->assertSame(Outcome::BLOCKED, $decision->reason, $ip);
        }
    }

    public function test_publicHost_isAllowedWithIp(): void
    {
        $decision = self::guard(false, ['www.example.com' => ['93.184.215.14']])->check('https://www.example.com/path?q=1');
        $this->assertTrue($decision->allowed);
        $this->assertSame('93.184.215.14', $decision->ip);
        $this->assertSame('www.example.com', $decision->host);
        $this->assertSame(443, $decision->port);
        $this->assertNull($decision->reason);
    }

    public function test_httpWithPort_isAllowed(): void
    {
        $decision = self::guard(false, ['m.example.com' => ['93.184.215.14']])->check('http://m.example.com:8080/');
        $this->assertTrue($decision->allowed);
        $this->assertSame(8080, $decision->port);
    }

    public function test_oneOfSeveralAddressesPrivate_isBlocked(): void
    {
        $decision = self::guard(false, ['mixed.example.com' => ['93.184.215.14', '10.0.0.5']])->check('https://mixed.example.com/');
        $this->assertFalse($decision->allowed);
        $this->assertSame(Outcome::BLOCKED, $decision->reason);
    }

    public function test_allowPrivate_letsPrivateThrough(): void
    {
        $guard = self::guard(true, ['matomo.intranet' => ['10.0.0.5']]);
        $this->assertTrue($guard->check('https://matomo.intranet/')->allowed);
        $this->assertSame('10.0.0.5', $guard->check('https://matomo.intranet/')->ip);
        $this->assertTrue($guard->check('http://127.0.0.1:8080/', true)->allowed, 'Matomo itself on the same server');
        $this->assertFalse($guard->check('http://127.0.0.1:8080/')->allowed, 'never for a website address set by a site admin');
        $this->assertFalse($guard->check('http://[::1]/')->allowed);
        $this->assertTrue((new AddressGuard(true, null, true))->check('http://127.0.0.1/')->allowed, 'config switch for websites on this server');
    }

    /** B11 part 2: what the guard refuses without a name lookup reads "not checkable" before the first check. */
    public function test_refusesWithoutLookup_onlyWhatNeedsNoLookup(): void
    {
        $lookups = 0;
        $guard = new AddressGuard(false, static function (string $host) use (&$lookups): array {
            $lookups++;
            return ['10.0.0.5'];
        });
        foreach (['http://127.0.0.1/', 'https://10.0.0.3:18001/', 'http://[::1]/', 'http://localhost/', 'http://intranet/',
            'http://shop.localhost/', 'ftp://www.example.org/'] as $url) {
            $this->assertTrue($guard->refusesWithoutLookup($url), $url);
        }
        $this->assertFalse($guard->refusesWithoutLookup('https://intranet.example.org/'), 'a name: only its lookup tells');
        $this->assertFalse($guard->refusesWithoutLookup('https://93.184.215.14/'));
        $this->assertSame(0, $lookups, 'never a lookup');

        $allowing = new AddressGuard(true, static fn(string $host): array => []);
        $this->assertFalse($allowing->refusesWithoutLookup('https://10.0.0.3/'), 'private addresses allowed');
        $this->assertFalse($allowing->refusesWithoutLookup('http://localhost/', true));
        $this->assertTrue($allowing->refusesWithoutLookup('http://127.0.0.1/'), 'a website address never on the loopback');
        $this->assertFalse($allowing->refusesWithoutLookup('http://127.0.0.1:8080/', true), "Matomo's own may be");
        $this->assertTrue($allowing->refusesWithoutLookup('http://169.254.169.254/', true), 'link-local never');
    }

    public function test_onlyHttpAndHttps(): void
    {
        $guard = self::guard(true, ['a.example.com' => ['93.184.215.14']]);
        foreach (['ftp://a.example.com/', 'file:///etc/passwd', 'gopher://a.example.com/', 'a.example.com', ''] as $url) {
            $decision = $guard->check($url);
            $this->assertFalse($decision->allowed, $url);
            $this->assertSame(Outcome::BLOCKED, $decision->reason, $url);
        }
    }

    public function test_credentialsInUrl_areBlocked(): void
    {
        $this->assertFalse(self::guard(true, ['a.example.com' => ['93.184.215.14']])->check('https://u:p@a.example.com/')->allowed);
    }

    public function test_localhostNames_blockedUnlessPrivateAllowed(): void
    {
        $this->assertFalse(self::guard(false, ['localhost' => ['127.0.0.1']])->check('http://localhost/')->allowed);
        $this->assertFalse(self::guard(false, ['intranet' => ['93.184.215.14']])->check('http://intranet/')->allowed);
    }

    public function test_specialPurposeRanges_blockedOnEveryPhpVersion(): void
    {
        // PHP 8.1 has no FILTER_FLAG_GLOBAL_RANGE: these must be blocked by the guard's own list
        foreach (['198.18.0.1', '192.0.0.8', '192.0.2.1', '198.51.100.1', '203.0.113.1', '240.0.0.1', '100::1', '2001:db8::1'] as $ip) {
            $this->assertFalse(AddressGuard::isPublicIp($ip), $ip);
        }
        $this->assertTrue(AddressGuard::isPublicIp('93.184.215.14'));
        $this->assertTrue(AddressGuard::isPublicIp('2606:2800:21f:cb07:6820:80da:af6b:8b2c'));
    }

    public function test_numericHostForms_areBlocked(): void
    {
        $guard = self::guard(false, ['0x7f.1' => ['93.184.215.14'], '2130706433' => ['93.184.215.14'], '127.1' => ['93.184.215.14']]);
        foreach (['http://0x7f.1/', 'http://0x7f.0.0.1/', 'http://2130706433/', 'http://127.1/', 'http://0177.0.0.1/'] as $url) {
            $this->assertFalse($guard->check($url)->allowed, $url);
        }
    }

    public function test_internationalisedHost_isCheckedInPunycode(): void
    {
        $seen = [];
        $guard = new AddressGuard(false, static function (string $host) use (&$seen): array {
            $seen[] = $host;
            return ['93.184.215.14'];
        });
        $decision = $guard->check('https://bücher.example/');
        $this->assertTrue($decision->allowed);
        $this->assertSame('xn--bcher-kva.example', $decision->host);
        $this->assertSame(['xn--bcher-kva.example'], $seen, 'the resolver sees the name curl will use');
    }

    /**
     * Audit D3: PHP without intl (no idn_to_ascii), a website address with umlauts as entered in Matomo: checked in
     * punycode like with intl, never "address blocked by the settings" with the hint to allow private addresses.
     */
    public function test_internationalisedHost_withoutIntl_isCheckedInPunycodeToo(): void
    {
        $noIntl = new Capabilities(DisabledFunctions::except(['idn_to_ascii']));
        $seen = [];
        $guard = new AddressGuard(false, static function (string $host) use (&$seen): array {
            $seen[] = $host;
            return ['93.184.215.14'];
        }, false, $noIntl);
        $decision = $guard->check('https://Bücher.Example/');
        $this->assertSame([true, 'xn--bcher-kva.example'], [$decision->allowed, $decision->host]);
        $this->assertSame(['xn--bcher-kva.example'], $seen);
        $this->assertFalse($guard->refusesWithoutLookup('https://müller.de/'), 'not "never checked from this server"');
        $this->assertSame([true, 'xn--strae-oqa.de'], [$guard->check('https://straße.de/')->allowed, $guard->check('https://straße.de/')->host],
            'as browsers and libcurl map it (nontransitional), never the other domain strasse.de');
    }

    /**
     * Security review of D3: without intl only plain lower-case letters with common diacritics are converted; whatever
     * NFKC or UTS46 would map (full-width letters, the dot variants U+3002, U+FF0E, U+FF61, the long s), and other
     * scripts, are not checkable with the note needs_intl, never looked up, never sent.
     */
    public function test_withoutIntl_onlyPlainLettersWithDiacritics_theRestNeedsIntl(): void
    {
        $noIntl = new Capabilities(DisabledFunctions::except(['idn_to_ascii']));
        $lookups = [];
        $guard = new AddressGuard(false, static function (string $host) use (&$lookups): array {
            $lookups[] = $host;
            return ['93.184.215.14'];
        }, false, $noIntl);
        foreach (["ex\u{FF0E}ample.de", "ex\u{3002}ample.de", "ex\u{FF61}ample.de", "\u{FF4D}üller.de", "\u{FF2D}\u{FF35}.de", "ma\u{017F}e.de",
            'привет.рф', '日本語.jp', 'ς.gr', "a\u{200D}b.de", "i\u{0307}.de", "\u{0130}stanbul.tr"] as $host) {
            $url = 'https://' . $host . '/';
            $this->assertSame([false, Outcome::NEEDS_INTL], [$guard->check($url)->allowed, $guard->check($url)->reason], bin2hex($host));
            $this->assertFalse($guard->refusesWithoutLookup($url), 'the check says why');
        }
        $this->assertSame([], $lookups, 'nothing looked up');
        foreach (['müller.de' => 'xn--mller-kva.de', 'MÜLLER.de' => 'xn--mller-kva.de', 'straße.de' => 'xn--strae-oqa.de', 'mañana.es' => 'xn--maana-pta.es',
            "cafe\u{0301}.fr" => 'xn--caf-dma.fr', 'łódź.pl' => 'xn--d-uga0v4h.pl'] as $host => $ascii) {
            $this->assertSame([true, $ascii], [$guard->check('https://' . $host . '/')->allowed, $guard->check('https://' . $host . '/')->host], $host);
        }
        $this->assertSame(Outcome::BLOCKED, (new AddressGuard(false, null, false, $noIntl))->check('https://bad_host.example/')->reason, 'a broken name stays blocked');
    }

    /**
     * L8 review of 5.4.0, SHOULD 4 and 5: the name is mapped as browsers do (ß stays ß), with intl and without, and what
     * UTS46 refuses is blocked without intl too, never "needs intl" (intl would refuse it as well).
     */
    public function test_idn_nontransitional_andInvalidNamesBlocked_withAndWithoutIntl(): void
    {
        $ways = ['without intl' => new Capabilities(DisabledFunctions::except(['idn_to_ascii']))];
        if (function_exists('idn_to_ascii')) {
            $ways['intl'] = new Capabilities();
        }
        foreach ($ways as $way => $capabilities) {
            $lookups = [];
            $guard = new AddressGuard(false, static function (string $host) use (&$lookups): array {
                $lookups[] = $host;
                return ['93.184.215.14'];
            }, false, $capabilities);
            $this->assertSame([true, 'xn--strae-oqa.de'], [$guard->check('https://straße.de/')->allowed, $guard->check('https://straße.de/')->host], $way);
            $this->assertSame('xn--strae-oqa.de', AddressGuard::normalizeHost('STRAßE.DE', $capabilities), $way);
            foreach (['-müller.de', 'müller-.de', 'ab--ü.de', 'xn--a.müller.de', str_repeat('a', 70) . 'ü.de', 'bad_müller.de'] as $host) {
                $url = 'https://' . $host . '/';
                $this->assertSame([false, Outcome::BLOCKED], [$guard->check($url)->allowed, $guard->check($url)->reason], "$way: $host");
            }
            $this->assertSame(['xn--strae-oqa.de'], array_values(array_unique($lookups)), "$way: nothing else looked up");
        }
    }

    public function test_hostGrammar(): void
    {
        $guard = self::guard(true, ['a.example.com' => ['93.184.215.14']]);
        $this->assertTrue($guard->check('https://A.Example.COM./')->allowed, 'case and one trailing dot');
        $this->assertSame('a.example.com', $guard->check('https://A.Example.COM./')->host);
        foreach (['https://a_b.example.com/', 'https://a.example.com%2f@b/', "https://a.example.com\t/", 'https://a.example.com:99999/'] as $url) {
            $this->assertFalse($guard->check($url)->allowed, $url);
        }
    }

    public function test_allowPrivate_neverAllowsLinkLocalOrMetadata(): void
    {
        $guard = self::guard(true, ['meta.example' => ['169.254.169.254'], 'v6meta.example' => ['fd00:ec2::254']]);
        foreach (['http://169.254.169.254/', 'http://[fe80::1]/', 'http://meta.example/', 'http://v6meta.example/', 'http://0.0.0.0/', 'http://[::ffff:169.254.169.254]/'] as $url) {
            $this->assertFalse($guard->check($url)->allowed, $url);
        }
    }

    public function test_allAddressesAreReturned(): void
    {
        $decision = self::guard(false, ['two.example' => ['93.184.215.14', '2606:2800:21f:cb07:6820:80da:af6b:8b2c']])->check('https://two.example/');
        $this->assertSame(['93.184.215.14', '2606:2800:21f:cb07:6820:80da:af6b:8b2c'], $decision->ips);
    }

    public function test_unresolvable_isBlockedWithReasonDns(): void
    {
        $decision = self::guard(false)->check('https://nowhere.example.com/');
        $this->assertFalse($decision->allowed);
        $this->assertSame(Outcome::DNS, $decision->reason);
    }

    private static function without(array $disabled): Capabilities
    {
        return new Capabilities(DisabledFunctions::except($disabled));
    }

    /**
     * The default lookup with stand-ins for gethostbynamel and dns_get_record that log their calls and answer like a
     * server whose search list ends in a domain with a wildcard record (glibc): a name asked as written gets its own
     * records of a type, else the wildcard's; a name without a dot is completed by the search list first; an absolute
     * name (trailing dot) gets only its own records; gethostbynamel reads the hosts file first, but never for an
     * absolute name.
     *
     * @param array<string, string[]> $own a name's own records per "A name" and "AAAA name"
     * @param array{A?: string[], AAAA?: string[]} $wildcard what the wildcard answers
     * @param array<string, string[]> $hosts the hosts file
     * @param string[] $failing questions that fail ("A name", "AAAA name", "byName name", also with a trailing dot)
     * @param array<string, string[]> $completed what the search list completes a name to, for questions as written
     * @return array{0: \Closure, 1: \ArrayObject}
     */
    private static function dns(
        array $own,
        array $wildcard = [],
        array $hosts = [],
        ?Capabilities $capabilities = null,
        array $failing = [],
        array $completed = [],
        array $failFirst = []
    ): array {
        [$byName, $records, $calls] = self::stubs($own, $wildcard, $hosts, $failing, $completed, [], $failFirst);

        return [AddressGuard::resolver($capabilities ?? self::without([]), $byName, $records), $calls];
    }

    /**
     * The stand-ins of dns(): gethostbynamel, dns_get_record and their call log. A question in $delays waits that many
     * seconds first (a slow or timing-out server); one in $failFirst fails only the first time it is asked.
     *
     * @param array<string, float> $delays seconds per question ("A name", "byName name", ...)
     * @param string[] $failFirst questions that fail once, then answer
     * @return array{0: \Closure, 1: \Closure, 2: \ArrayObject}
     */
    private static function stubs(
        array $own,
        array $wildcard = [],
        array $hosts = [],
        array $failing = [],
        array $completed = [],
        array $delays = [],
        array $failFirst = []
    ): array {
        $calls = new \ArrayObject();
        $fails = static function (string $key) use ($calls, $failing, $delays, $failFirst): bool {
            $calls[] = $key;
            usleep((int) (($delays[$key] ?? 0.0) * 1e6));

            return in_array($key, $failing, true)
                || (in_array($key, $failFirst, true) && count(array_keys($calls->getArrayCopy(), $key)) === 1);
        };
        $answer = static function (string $name, string $type) use ($own, $wildcard, $completed): array {
            $bare = rtrim($name, '.');
            if ($bare !== $name) {
                return $own["$type $bare"] ?? [];
            }
            if (isset($completed["$type $name"])) {
                return $completed["$type $name"];
            }
            if (strpos($name, '.') === false && !empty($wildcard[$type])) {
                return $wildcard[$type];
            }

            return $own["$type $name"] ?? ($wildcard[$type] ?? []);
        };
        $byName = static function (string $host) use ($fails, $answer, $hosts) {
            if ($fails("byName $host")) {
                return false;
            }
            return $hosts[$host] ?? ($answer($host, 'A') ?: false);
        };
        $records = static function (string $host, int $type) use ($fails, $answer) {
            if ($fails(($type === DNS_A ? 'A' : 'AAAA') . " $host")) {
                return false;
            }
            $field = $type === DNS_A ? 'ip' : 'ipv6';
            return array_map(static fn(string $ip): array => [$field => $ip], $answer($host, $type === DNS_A ? 'A' : 'AAAA'));
        };

        return [$byName, $records, $calls];
    }

    private const WILDCARD = ['A' => ['198.51.100.80'], 'AAAA' => ['2001:db8::80']];
    private const SITE = ['A www.example.org' => ['93.184.215.14'], 'AAAA www.example.org' => ['2606:2800:21f:cb07:6820:80da:af6b:8b2c']];

    public function test_lookup_everythingThere_ipv4ByNameAndIpv6FromTheRecords(): void
    {
        [$resolver, $calls] = self::dns(self::SITE);
        $this->assertSame(['93.184.215.14', '2606:2800:21f:cb07:6820:80da:af6b:8b2c'], $resolver('www.example.org'));
        $this->assertSame([
            'byName www.example.org', 'AAAA www.example.org',
            'A ' . AddressGuard::NO_SUCH_NAME, 'byName ' . AddressGuard::NO_SUCH_NAME, 'AAAA ' . AddressGuard::NO_SUCH_NAME,
        ], $calls->getArrayCopy(), 'no absolute question while no wildcard answers');
    }

    /** dns_get_record asks the DNS server only: a name only in the hosts file is not found this way. */
    public function test_lookup_withoutGethostbynamel_takesTheARecords(): void
    {
        [$resolver, $calls] = self::dns(self::SITE, [], ['www.example.org' => ['10.20.30.40']], self::without(['gethostbynamel']));
        $this->assertSame(['93.184.215.14', '2606:2800:21f:cb07:6820:80da:af6b:8b2c'], $resolver('www.example.org'));
        $this->assertSame([], preg_grep('/^byName /', $calls->getArrayCopy()), 'gethostbynamel is never called');
    }

    public function test_lookup_withoutDnsGetRecord_ipv4Only(): void
    {
        [$resolver, $calls] = self::dns(self::SITE, [], [], self::without(['dns_get_record']));
        $this->assertSame(['93.184.215.14'], $resolver('www.example.org'));
        $this->assertSame(['byName www.example.org', 'byName ' . AddressGuard::NO_SUCH_NAME], $calls->getArrayCopy());
    }

    /** A website without IPv6 gets no IPv6 address from the search list's wildcard: a missing AAAA means no IPv6. */
    public function test_lookup_websiteWithoutAaaa_noIpv6FromTheWildcard(): void
    {
        [$resolver, $calls] = self::dns(['A www.example.org' => ['93.184.215.14']], self::WILDCARD);

        $this->assertSame(['93.184.215.14'], $resolver('www.example.org'));
        $this->assertContains('AAAA www.example.org.', $calls->getArrayCopy(), 'asked again as an absolute name');
        $this->assertNotContains('byName www.example.org.', $calls->getArrayCopy(), 'the A answer had no wildcard address');
    }

    /** A vanished domain gets no address from the wildcard either: it stays a DNS failure. */
    public function test_lookup_vanishedName_noAddressFromTheWildcard(): void
    {
        [$resolver] = self::dns([], self::WILDCARD);
        $this->assertSame([], $resolver('www.example.org'));

        [$resolver] = self::dns([], self::WILDCARD, [], self::without(['gethostbynamel']));
        $this->assertSame([], $resolver('www.example.org'), 'the A records alike');

        [$resolver] = self::dns([], self::WILDCARD, [], self::without(['dns_get_record']));
        $this->assertSame([], $resolver('www.example.org'), 'gethostbynamel alone alike');
    }

    /** An IPv6-only website keeps its IPv6 and gets no IPv4 from the wildcard. */
    public function test_lookup_ipv6OnlyWebsite_keepsItsIpv6Only(): void
    {
        [$resolver] = self::dns(['AAAA www.example.org' => ['2606:2800:21f:cb07:6820:80da:af6b:8b2c']], self::WILDCARD);
        $this->assertSame(['2606:2800:21f:cb07:6820:80da:af6b:8b2c'], $resolver('www.example.org'));
    }

    /** A website whose own records are the wildcard's addresses (the same server) keeps them. */
    public function test_lookup_websiteOnTheWildcardsAddresses_keepsThem(): void
    {
        [$resolver] = self::dns(['A www.example.org' => ['198.51.100.80'], 'AAAA www.example.org' => ['2001:db8::80']], self::WILDCARD);
        $this->assertSame(['198.51.100.80', '2001:db8::80'], $resolver('www.example.org'));
    }

    /** A name the search list completes to its own records (a cluster service, an intranet name) keeps them. */
    public function test_lookup_nameCompletedByTheSearchList_keepsItsAddress(): void
    {
        foreach ([[], ['gethostbynamel']] as $disabled) {
            [$resolver, $calls] = self::dns([], self::WILDCARD, [], self::without($disabled), [], ['A matomo.analytics' => ['10.96.0.12']]);
            $this->assertSame(['10.96.0.12'], $resolver('matomo.analytics'), implode(',', $disabled));
            $this->assertSame([], preg_grep('/^(A|byName) matomo\.analytics\.$/', $calls->getArrayCopy()), 'its A answer is not asked again');
        }
    }

    /** A failing absolute question costs nothing while the answer has no wildcard address: it is not asked. */
    public function test_lookup_absoluteQuestionFails_cleanAnswerKept(): void
    {
        [$resolver] = self::dns(self::SITE, self::WILDCARD, [], self::without(['gethostbynamel']), ['A www.example.org.', 'AAAA www.example.org.']);
        $this->assertSame(['93.184.215.14', '2606:2800:21f:cb07:6820:80da:af6b:8b2c'], $resolver('www.example.org'));
    }

    /**
     * A website on the wildcard's own addresses whose absolute questions fail reads as not found for this question:
     * its addresses cannot be told from the wildcard's. Nothing is kept, so the run's retry asks again.
     */
    public function test_lookup_websiteOnTheWildcardsAddresses_absoluteFails_notFound(): void
    {
        [$resolver] = self::dns(
            ['A www.example.org' => ['198.51.100.80'], 'AAAA www.example.org' => ['2001:db8::80']],
            self::WILDCARD,
            [],
            null,
            ['byName www.example.org.', 'AAAA www.example.org.']
        );
        $this->assertSame([], $resolver('www.example.org'));
    }

    /**
     * A quickly failed question for the wildcard is asked once more with the next name, never kept as "no wildcard"
     * at once; after the second failure it is not asked again and the answers count as they come.
     */
    public function test_lookup_failedWildcardQuestion_askedOnceMore(): void
    {
        $sites = self::SITE + ['A www.example.net' => ['93.184.215.15'], 'A www.example.com' => ['93.184.215.16']];
        [$resolver, $calls] = self::dns($sites, [], [], null, ['AAAA ' . AddressGuard::NO_SUCH_NAME]);
        $this->assertSame(['93.184.215.14', '2606:2800:21f:cb07:6820:80da:af6b:8b2c'], $resolver('www.example.org'));
        $this->assertSame(['93.184.215.15'], $resolver('www.example.net'));
        $this->assertSame(['93.184.215.16'], $resolver('www.example.com'));
        $this->assertCount(2, array_keys($calls->getArrayCopy(), 'AAAA ' . AddressGuard::NO_SUCH_NAME));
    }

    /**
     * A DNS server that times out on the wildcard question: its time is no website's lookup time (which a rule reads
     * as a DNS failure when slow), and after a slow failure it is not asked again.
     */
    public function test_check_slowFailingWildcardQuestion_notInTheLookupTime_notAskedAgain(): void
    {
        $sites = self::SITE + ['A www.example.net' => ['93.184.215.15'], 'A www.example.com' => ['93.184.215.16']];
        $probeA = 'A ' . AddressGuard::NO_SUCH_NAME;
        $probeAaaa = 'AAAA ' . AddressGuard::NO_SUCH_NAME;
        $slowProbe = [$probeA => 0.3, $probeAaaa => 0.3, 'byName www.example.com' => 0.3];
        [$byName, $records, $calls] = self::stubs($sites, [], [], [$probeA, $probeAaaa], [], $slowProbe);
        $guard = AddressGuard::withLookups(false, self::without([]), $byName, $records);

        foreach (['www.example.org', 'www.example.net'] as $host) {
            $decision = $guard->check("https://$host/");
            $this->assertTrue($decision->allowed, $host);
            $this->assertLessThan(200, $decision->lookupMs, "$host: the wildcard question's time is not its own");
        }
        $this->assertGreaterThanOrEqual(250, $guard->check('https://www.example.com/')->lookupMs, 'a slow own lookup still counts');
        $this->assertCount(2, array_keys($calls->getArrayCopy(), $probeAaaa), 'asked twice, not per name');

        [$byName, $records, $calls] = self::stubs($sites, [], [], [$probeA, $probeAaaa], [], [$probeA => 0.55, $probeAaaa => 0.55]);
        $guard = AddressGuard::withLookups(false, self::without([]), $byName, $records);
        $guard->check('https://www.example.org/');
        $guard->check('https://www.example.net/');
        $this->assertCount(1, array_keys($calls->getArrayCopy(), $probeAaaa), 'a slow failure is not asked again');

        [$byName, $records, $calls] = self::stubs($sites, [], [], [$probeA], [], [$probeA => 1.05]);
        AddressGuard::withLookups(false, self::without([]), $byName, $records)->check('https://www.example.org/');
        $this->assertNotContains($probeAaaa, $calls->getArrayCopy(), 'after a slow failure of the IPv4 half, no IPv6 half');
    }

    /** A slow IPv4 half that answers keeps the IPv6 half: only a slow failure skips it. */
    public function test_lookup_slowAnsweringWildcardQuestion_bothHalvesAsked(): void
    {
        $probeA = 'A ' . AddressGuard::NO_SUCH_NAME;
        [$byName, $records, $calls] = self::stubs(['A www.example.org' => ['93.184.215.14']], self::WILDCARD, [], [], [], [$probeA => 1.05]);
        $resolver = AddressGuard::resolver(self::without([]), $byName, $records);

        $this->assertSame(['93.184.215.14'], $resolver('www.example.org'));
        $this->assertContains('AAAA ' . AddressGuard::NO_SUCH_NAME, $calls->getArrayCopy());
    }

    /** A wildcard question that fails once is asked again with the next name, and its answer filters from then on. */
    public function test_lookup_wildcardQuestionFailsOnce_thenFilters(): void
    {
        $sites = ['A www.example.org' => ['93.184.215.14'], 'A www.example.net' => ['93.184.215.15']];
        [$resolver] = self::dns($sites, self::WILDCARD, [], null, [], [], ['AAAA ' . AddressGuard::NO_SUCH_NAME]);
        $this->assertSame(['93.184.215.14', '2001:db8::80'], $resolver('www.example.org'), 'unknown for this name: as answered');
        $this->assertSame(['93.184.215.15'], $resolver('www.example.net'), 'known from now on');
    }

    /**
     * gethostbynamel may apply the search list where dns_get_record does not (other C libraries, more dots asked
     * for): the wildcard's IPv4 it answers counts too.
     */
    public function test_lookup_wildcardSeenOnlyByGethostbynamel_stillLeftOut(): void
    {
        [$resolver] = self::dns(
            ['A www.example.org' => ['93.184.215.14']],
            [],
            ['www.example.org' => ['198.51.100.80'], AddressGuard::NO_SUCH_NAME => ['198.51.100.80']]
        );
        $this->assertSame(['93.184.215.14'], $resolver('www.example.org'));
    }

    /** A name with a dot only in the hosts file keeps its address; the wildcard's IPv6 is left out. */
    public function test_lookup_nameInTheHostsFile_keepsItsAddress(): void
    {
        [$resolver] = self::dns([], self::WILDCARD, ['matomo.internal' => ['10.20.30.40']]);
        $this->assertSame(['10.20.30.40'], $resolver('matomo.internal'));
    }

    /** Where the search list comes first (more dots asked for than the name has), the name's own A record counts. */
    public function test_lookup_searchListFirst_theOwnRecordReplacesTheWildcard(): void
    {
        [$resolver] = self::dns(['A www.example.org' => ['93.184.215.14']], self::WILDCARD, ['www.example.org' => ['198.51.100.80']]);
        $this->assertSame(['93.184.215.14'], $resolver('www.example.org'));
    }

    /** A failing absolute question never leaves a wildcard address in the answer. */
    public function test_lookup_absoluteQuestionFails_noWildcardAddress(): void
    {
        [$resolver] = self::dns(['A www.example.org' => ['93.184.215.14']], self::WILDCARD, [], null, ['AAAA www.example.org.']);
        $this->assertSame(['93.184.215.14'], $resolver('www.example.org'));
    }

    /**
     * A name without a dot is taken as the search list answers it, except a family of nothing but the wildcard's
     * addresses beside one of its own; localhost is asked as an absolute name, its own ::1 counts.
     */
    public function test_lookup_singleLabel_asAnswered_localhostOwnAddresses(): void
    {
        [$resolver, $calls] = self::dns([], self::WILDCARD, ['matomo' => ['10.20.30.40']]);
        $this->assertSame(['10.20.30.40'], $resolver('matomo'));
        $this->assertSame([], preg_grep('/\.$/', $calls->getArrayCopy()), 'no absolute question for a name without a dot');

        [$resolver] = self::dns([], self::WILDCARD, [], null, [], ['A matomo' => ['10.20.30.40'], 'AAAA matomo' => ['fd00::40']]);
        $this->assertSame(['10.20.30.40', 'fd00::40'], $resolver('matomo'), 'completed to its own records: kept');

        [$resolver] = self::dns([], self::WILDCARD);
        $this->assertSame(['198.51.100.80', '2001:db8::80'], $resolver('matomo'), 'both families only the wildcard\'s: as answered');

        [$resolver] = self::dns([], self::WILDCARD, [], null, [], ['AAAA matomo' => ['fd00::40']]);
        $this->assertSame(['fd00::40'], $resolver('matomo'), 'IPv4 only the wildcard\'s beside an own IPv6: IPv4 goes');

        [$resolver] = self::dns(['AAAA localhost' => ['::1']], self::WILDCARD, ['localhost' => ['127.0.0.1']]);
        $this->assertSame(['127.0.0.1', '::1'], $resolver('localhost'));
    }

    /** The wildcard is asked once per resolver, not per name. */
    public function test_lookup_wildcardAskedOncePerResolver(): void
    {
        [$resolver, $calls] = self::dns(self::SITE + ['A www.example.net' => ['93.184.215.15']], self::WILDCARD);
        $resolver('www.example.org');
        $resolver('www.example.net');
        $this->assertCount(1, array_keys($calls->getArrayCopy(), 'AAAA ' . AddressGuard::NO_SUCH_NAME));
    }

    /** Through check(): the decision keeps the name and gets only the website's own address. */
    public function test_check_websiteWithoutAaaa_decisionWithItsOwnAddressOnly(): void
    {
        [$resolver] = self::dns(['A www.example.org' => ['93.184.215.14']], self::WILDCARD);
        $decision = (new AddressGuard(false, $resolver))->check('https://www.example.org/');

        $this->assertTrue($decision->allowed);
        $this->assertSame('www.example.org', $decision->host);
        $this->assertSame(['93.184.215.14'], $decision->ips);
        $this->assertSame('93.184.215.14', $decision->tunnelIp());
    }

    public function test_withoutBothLookups_aNameIsNotCheckable_anAddressStillIs(): void
    {
        $guard = new AddressGuard(false, null, false, self::without(['gethostbynamel', 'dns_get_record']));
        $decision = $guard->check('https://www.example.org/');
        $this->assertSame([false, Outcome::PHP_DISABLED, 0], [$decision->allowed, $decision->reason, $decision->lookupMs]);
        $this->assertTrue($guard->check('https://93.184.215.14/')->allowed, 'an address needs no lookup');
        $this->assertSame(Outcome::BLOCKED, $guard->check('http://10.0.0.3/')->reason, 'the address rules still hold');
        $this->assertSame(['gethostbynamel', 'dns_get_record'], $guard->missingFunctions());
        $this->assertSame([], (new AddressGuard(false, static fn(string $h): array => [], false, self::without(['gethostbynamel', 'dns_get_record'])))->missingFunctions(),
            'a resolver of its own needs neither');
    }

    /**
     * One way to decide, also for checks through Matomo's [proxy]: every name is looked up here, and the prober connects
     * (or has the proxy connect) only to the addresses returned. Without the lookups a name is not checkable, with
     * private addresses allowed too; nothing is left to the proxy's own lookup.
     */
    public function test_oneWayToDecide_alsoThroughTheProxy(): void
    {
        $methods = array_map(static fn(\ReflectionMethod $m): string => $m->getName(), (new \ReflectionClass(UrlGuard::class))->getMethods());
        $this->assertSame(['check'], $methods);
        $this->assertFalse(method_exists(AddressGuard::class, 'checkWithoutResolving'));
        $noLookups = self::without(['gethostbynamel', 'dns_get_record']);
        foreach ([false, true] as $allowPrivate) {
            $decision = (new AddressGuard($allowPrivate, null, false, $noLookups))->check('https://intranet.shop.example/');
            $this->assertSame([false, Outcome::PHP_DISABLED, []], [$decision->allowed, $decision->reason, $decision->ips], 'fail closed');
            $this->assertSame([false, Outcome::DNS], [
                (new AddressGuard($allowPrivate, static fn(string $h): array => [], false))->check('https://intranet.shop.example/')->allowed,
                (new AddressGuard($allowPrivate, static fn(string $h): array => [], false))->check('https://intranet.shop.example/')->reason,
            ], 'no answer here: not allowed');
        }
    }

    public function test_withoutInetFunctions_nothingIsCheckable_neverAnError(): void
    {
        foreach (['inet_pton', 'inet_ntop'] as $function) {
            $guard = new AddressGuard(true, static fn(string $h): array => ['93.184.215.14'], false, self::without([$function]));
            foreach (['https://www.example.org/', 'https://93.184.215.14/', 'https://[2606:2800:21f:cb07:6820:80da:af6b:8b2c]/'] as $url) {
                $this->assertSame([false, Outcome::PHP_DISABLED], [$guard->check($url)->allowed, $guard->check($url)->reason], "$function $url");
                $this->assertFalse($guard->refusesWithoutLookup($url), 'the check says why, not "never checked"');
            }
            $this->assertSame([$function], $guard->missingFunctions());
            $this->assertSame(Outcome::BLOCKED, $guard->check('ftp://www.example.org/')->reason, 'what is no http(s) address stays refused');
        }
    }

    public function test_everythingThere_nothingMissing(): void
    {
        $this->assertSame([], (new AddressGuard(false))->missingFunctions());
        $this->assertSame([], (new AddressGuard(false, null, false, self::without(DisabledFunctions::SHARED_HOST)))->missingFunctions());
    }
}
