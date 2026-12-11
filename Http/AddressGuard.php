<?php

/**
 * Matomo - free/libre analytics platform
 *
 * @link    https://matomo.org
 * @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later
 */

namespace Piwik\Plugins\FeinwerkUptimeMonitor\Http;

use Piwik\Plugins\FeinwerkUptimeMonitor\Check\Outcome;
use Piwik\Plugins\FeinwerkUptimeMonitor\Check\Whitespace;

/**
 * Keeps the checks out of internal networks (spec 7): only http and https, no credentials in the URL, a strict host
 * grammar, and every address of the host must be public, unless a super user allowed private addresses (an intranet
 * Matomo). Link-local and cloud metadata addresses stay blocked even then. The prober connects only to the addresses
 * returned here, also through Matomo's [proxy] (a tunnel to one of them), so a name without an answer here is not sent.
 *
 * The address rules started from FeinwerkSentinel's Notify/WebhookUrl.
 *
 * Never calls a PHP function the host disabled (Capabilities): without inet_pton and inet_ntop it cannot compare
 * addresses, without gethostbynamel and dns_get_record it cannot look up names (also not for requests through Matomo's
 * proxy, with private addresses allowed too); such a decision is refused with Outcome::PHP_DISABLED (not checkable),
 * which says why.
 */
final class AddressGuard implements UrlGuard
{
    /** a name that cannot exist (RFC 6761): only a search list's wildcard answers it */
    public const NO_SUCH_NAME = 'fwum-no-such-name.invalid';

    /** Special-purpose IPv4 ranges PHP 8.1's filter flags do not all cover (RFC 6890 and successors). */
    private const BLOCKED_V4 = [
        '0.0.0.0/8', '10.0.0.0/8', '100.64.0.0/10', '127.0.0.0/8', '169.254.0.0/16', '172.16.0.0/12', '192.0.0.0/24',
        '192.0.2.0/24', '192.88.99.0/24', '192.168.0.0/16', '198.18.0.0/15', '198.51.100.0/24', '203.0.113.0/24',
        '224.0.0.0/4', '240.0.0.0/4', '255.255.255.255/32',
    ];

    /** Special-purpose IPv6 ranges. */
    private const BLOCKED_V6 = [
        '::/128', '::1/128', '64:ff9b:1::/48', '100::/64', '2001::/23', '2001:db8::/32', 'fc00::/7', 'fe80::/10',
        'ff00::/8',
    ];

    /** Blocked even when private addresses are allowed: link-local (cloud metadata) and "this host". */
    private const ALWAYS_BLOCKED = ['0.0.0.0/8', '169.254.0.0/16', 'fe80::/10', 'fd00:ec2::254/128', '::/128'];

    /** The Matomo server itself: with private addresses allowed, only for Matomo's own addresses (super users). */
    private const LOOPBACK = ['127.0.0.0/8', '::1/128'];

    /** @var \Closure(string): string[] */
    private \Closure $resolver;
    /**
     * this guard's lookups (one check run, or one API call): host => addresses. A failed lookup is not kept: the run's
     * retry asks again. A resolver that drops
     * queries is still asked once per host: skipping it for later names after one silent answer would let a slow DNS
     * name of one website switch the private-address check off for the names after it. Each answer keeps the time its
     * lookup took (L8 review of 5.4.0, NIT 6).
     *
     * @var array<string, array{0: string[], 1: int}>
     */
    private array $answers = [];
    private Capabilities $capabilities;
    /** the default lookup (needs gethostbynamel or dns_get_record), not a resolver given by the caller */
    private bool $looksUp;
    /** seconds the default lookup spent asking for a search list's wildcard: not part of any name's lookup time */
    private float $probeSeconds = 0.0;

    /**
     * @param bool $allowPrivate super user setting "Allow private addresses"
     * @param \Closure|null $resolver returns the A and AAAA addresses of an ASCII host name; default DNS (resolver())
     * @param bool $loopbackForSites lets website targets reach the server's loopback too (tests only)
     * @param Capabilities|null $capabilities the PHP functions there are; default PHP's function_exists
     */
    public function __construct(private bool $allowPrivate, ?\Closure $resolver = null, private bool $loopbackForSites = false, ?Capabilities $capabilities = null)
    {
        $this->capabilities = $capabilities ?? new Capabilities();
        $this->looksUp = $resolver === null;
        $this->resolver = $resolver ?? $this->defaultLookup(null, null);
    }

    /**
     * A guard with the default lookup over stand-ins for gethostbynamel and dns_get_record (tests).
     *
     * @internal
     */
    public static function withLookups(bool $allowPrivate, Capabilities $capabilities, \Closure $byName, \Closure $records): self
    {
        $guard = new self($allowPrivate, null, false, $capabilities);
        $guard->resolver = $guard->defaultLookup($byName, $records);

        return $guard;
    }

    /** The default lookup, its wildcard questions timed into this guard's $probeSeconds. */
    private function defaultLookup(?\Closure $byName, ?\Closure $records): \Closure
    {
        return self::resolver($this->capabilities, $byName, $records, $this->probeSeconds);
    }

    /**
     * The disabled PHP functions that keep the guard from deciding: inet_pton or inet_ntop, and gethostbynamel with
     * dns_get_record when both are missing and the guard looks names up itself. Empty while it can decide.
     *
     * @return string[]
     */
    public function missingFunctions(): array
    {
        return $this->capabilities->missingForGuard($this->looksUp);
    }

    public function check(string $url, bool $instanceTarget = false): GuardDecision
    {
        [$scheme, $host, $port, $refusal] = self::parse($url, $this->capabilities);
        if ($refusal !== null) {
            return new GuardDecision(false, null, $refusal, $host, $port, $scheme, [], 0);
        }
        if (!$this->capabilities->canCompareAddresses()) {
            return self::disabled($host, $port, $scheme);
        }

        if (filter_var($host, FILTER_VALIDATE_IP)) {
            return $this->isAllowedIp($host, $instanceTarget)
                ? new GuardDecision(true, $host, null, $host, $port, $scheme, [$host], 0)
                : self::refuse($host, $port, $scheme);
        }
        if (self::isLocalName($host) && !$this->allowPrivate) {
            return self::refuse($host, $port, $scheme);
        }
        if ($this->looksUp && !$this->capabilities->canResolve()) {
            return self::disabled($host, $port, $scheme);
        }

        [$addresses, $lookupMs, $answerMs] = $this->lookup($host);
        if ($addresses === []) {
            return new GuardDecision(false, null, Outcome::DNS, $host, $port, $scheme, [], $lookupMs);
        }
        foreach ($addresses as $address) {
            if (!$this->isAllowedIp($address, $instanceTarget)) {
                return new GuardDecision(false, null, Outcome::BLOCKED, $host, $port, $scheme, [], $lookupMs, $answerMs);
            }
        }

        return new GuardDecision(true, $addresses[0], null, $host, $port, $scheme, $addresses, $lookupMs, $answerMs);
    }

    /**
     * Whether check() refuses the address without looking up a name: an address that is no http(s) URL, an IP address
     * outside what the settings allow (a website's address on the server's loopback always), or localhost and names
     * without a dot while private addresses are not allowed. A name that leads to a private address is refused only by
     * check(), after its lookup: false here.
     */
    public function refusesWithoutLookup(string $url, bool $instanceTarget = false): bool
    {
        [, $host, , $refusal] = self::parse($url, $this->capabilities);
        if ($refusal !== null) {
            // a name that needs intl: its check says why (note needs_intl), not "never checked"
            return $refusal !== Outcome::NEEDS_INTL;
        }
        if (!$this->capabilities->canCompareAddresses()) {
            // nothing is checkable from this PHP: its checks say why (note php_disabled), not "never checked"
            return false;
        }
        if (filter_var($host, FILTER_VALIDATE_IP)) {
            return !$this->isAllowedIp($host, $instanceTarget);
        }

        return self::isLocalName($host) && !$this->allowPrivate;
    }

    /**
     * The addresses of a host, the time waited for them now (0 when this guard asked before) and the time the lookup
     * took when it was made.
     *
     * @return array{0: string[], 1: int, 2: int}
     */
    private function lookup(string $host): array
    {
        if (isset($this->answers[$host])) {
            return [$this->answers[$host][0], 0, $this->answers[$host][1]];
        }
        $started = microtime(true);
        $probeBefore = $this->probeSeconds;
        $addresses = array_values(array_filter(
            array_map('strval', ($this->resolver)($host)),
            static fn(string $ip): bool => (bool) filter_var($ip, FILTER_VALIDATE_IP)
        ));
        $lookupMs = (int) round(max(0.0, microtime(true) - $started - ($this->probeSeconds - $probeBefore)) * 1000);
        if ($addresses !== []) {
            $this->answers[$host] = [$addresses, $lookupMs];
        }

        return [$addresses, $lookupMs, $lookupMs];
    }

    /**
     * The host as curl will use it: lower case, without one trailing dot, internationalised names in ASCII (punycode).
     * Null when the host is not acceptable.
     */
    public static function normalizeHost(string $host, ?Capabilities $capabilities = null): ?string
    {
        return self::normalize($host, $capabilities ?? new Capabilities())[0];
    }

    /**
     * normalizeHost() with the reason of a refusal: Outcome::NEEDS_INTL for a name only intl converts safely on a PHP
     * without it, else Outcome::BLOCKED.
     *
     * Internationalised names as browsers (WHATWG URL) and libcurl's libidn2 map them: UTS46 nontransitional (IDNA2008,
     * ß stays ß: straße.de and strasse.de are two domains; L8 review of 5.4.0, SHOULD 4), with the joiner and bidi
     * rules. Without intl, Punycode gives the same names and refuses what UTS46 refuses (SHOULD 5).
     *
     * @return array{0: ?string, 1: ?string} the host, or null and the reason
     */
    private static function normalize(string $host, Capabilities $capabilities): array
    {
        $host = strtolower(trim($host, Whitespace::TRIM));
        if ($host !== '' && $host[0] === '[' && substr($host, -1) === ']') {
            $inner = substr($host, 1, -1);
            return filter_var($inner, FILTER_VALIDATE_IP, FILTER_FLAG_IPV6) ? [$inner, null] : [null, Outcome::BLOCKED];
        }
        if (substr($host, -1) === '.') {
            $host = substr($host, 0, -1);
        }
        if ($host === '') {
            return [null, Outcome::BLOCKED];
        }
        if (filter_var($host, FILTER_VALIDATE_IP, FILTER_FLAG_IPV4)) {
            return [$host, null];
        }
        if (preg_match('/[^\x20-\x7e]/', $host)) {
            if ($capabilities->has('idn_to_ascii')) {
                $ascii = idn_to_ascii($host, IDNA_NONTRANSITIONAL_TO_ASCII | IDNA_CHECK_CONTEXTJ | IDNA_CHECK_BIDI, INTL_IDNA_VARIANT_UTS46);
            } else {
                // without intl (shared hosting, slim images): the same punycode by Punycode (audit D3)
                [$ascii, $why] = Punycode::convert($host, $capabilities);
                if ($ascii === null) {
                    return [null, $why === Punycode::UNSUPPORTED ? Outcome::NEEDS_INTL : Outcome::BLOCKED];
                }
            }
            if (!is_string($ascii) || $ascii === '') {
                return [null, Outcome::BLOCKED];
            }
            $host = strtolower($ascii);
        }
        if (!preg_match('/^[a-z0-9]([a-z0-9-]*[a-z0-9])?(\.[a-z0-9]([a-z0-9-]*[a-z0-9])?)*$/', $host) || strlen($host) > 253) {
            return [null, Outcome::BLOCKED];
        }
        // numeric forms curl may read as an address (0x7f.1, 2130706433, 127.1): only canonical IPv4 literals pass
        $labels = explode('.', $host);
        $last = (string) end($labels);
        if (preg_match('/^(0x[0-9a-f]*|[0-9]+)$/', $last)) {
            return [null, Outcome::BLOCKED];
        }

        return [$host, null];
    }

    public static function isPublicIp(string $ip): bool
    {
        if (!filter_var($ip, FILTER_VALIDATE_IP)) {
            return false;
        }
        $embedded = self::embeddedIpv4($ip);
        if ($embedded !== null) {
            return self::isPublicIp($embedded);
        }

        return !self::inRanges($ip, filter_var($ip, FILTER_VALIDATE_IP, FILTER_FLAG_IPV4) ? self::BLOCKED_V4 : self::BLOCKED_V6);
    }

    /**
     * The default lookup: IPv4 through gethostbynamel (which reads the hosts file too), else the A records of
     * dns_get_record (the DNS server only); IPv6 from dns_get_record's AAAA records, so without dns_get_record IPv4
     * only. Calls only the functions that are there; without both it finds nothing (check() refuses first).
     *
     * Addresses of a wildcard behind the server's search list are left out. A name lacking a record of one type is
     * completed with the search list's domains, and a wildcard record there answers with an address the name never had
     * (a website without IPv6 would get the wildcard's IPv6, a vanished domain its IPv4). So, once per resolver, a name
     * that cannot exist (in the reserved top-level domain .invalid) tells what that wildcard answers; an answer with
     * one of those addresses is asked again for the absolute name (with a trailing dot, which the search list does not
     * complete) and takes the name's own records, or none of the wildcard's when it has none. Names the search list
     * completes to their own records stay as they are, so do names in the hosts file, unless the hosts file gives a name
     * the wildcard's very address. A name without a dot is meant to be completed by the search list: it loses only an
     * address family made of nothing but the wildcard's addresses while the other family has its own. Limits: a name in
     * the hosts file on the wildcard's address that also has public records is checked at those records; a name with a
     * dot that exists only through the wildcard itself reads as not found. A DNS server that fails the question for the
     * wildcard is asked once more after a quick failure, then what it answered counts (for a failed half no wildcard is
     * known; after a slow failure of the IPv4 half the IPv6 half is not asked and counts as no wildcard for this
     * resolver), and the time of these questions goes to $probeSeconds, not to the name being looked up.
     *
     * @param \Closure|null $byName (string $host): string[]|false, default gethostbynamel (tests)
     * @param \Closure|null $records (string $host, int $type): array|false, default dns_get_record (tests)
     * @param float|null $probeSeconds receives the seconds spent on the wildcard questions (added up)
     * @return \Closure(string): string[]
     */
    public static function resolver(
        Capabilities $capabilities,
        ?\Closure $byName = null,
        ?\Closure $records = null,
        ?float &$probeSeconds = null
    ): \Closure {
        $probeSeconds ??= 0.0;
        $byName ??= static fn(string $host) => gethostbynamel($host);
        $records ??= static fn(string $host, int $type) => @dns_get_record($host, $type);
        $withByName = $capabilities->has('gethostbynamel');
        $withRecords = $capabilities->has('dns_get_record');
        // null: the DNS server failed (dns_get_record's false); gethostbynamel's false is "not found"
        $ips = static function (string $name, int $type) use ($records): ?array {
            $answer = $records($name, $type);
            if ($answer === false) {
                return null;
            }
            $field = $type === DNS_A ? 'ip' : 'ipv6';
            $found = [];
            foreach ($answer ?: [] as $record) {
                if (!empty($record[$field])) {
                    $found[] = (string) $record[$field];
                }
            }

            return $found;
        };
        $ipv4 = static fn(string $name): ?array => $withByName
            ? array_map('strval', $byName($name) ?: [])
            : ($withRecords ? $ips($name, DNS_A) : []);
        $ipv6 = static fn(string $name): ?array => $withRecords ? $ips($name, DNS_AAAA) : [];
        // the wildcard's IPv4: dns_get_record tells a failure from "not found"; when it answered, gethostbynamel's answer
        // is added, which may apply the search list differently (other C libraries, more dots asked for)
        $probeV4 = static function (string $name) use ($withRecords, $withByName, $ips, $ipv4): ?array {
            if (!$withRecords) {
                return $ipv4($name);
            }
            $found = $ips($name, DNS_A);

            return $found === null || !$withByName ? $found : array_values(array_unique(array_merge($found, $ipv4($name) ?? [])));
        };
        $wildcard = null;
        $failures = 0;
        // the name's own records when it has some, else the answer without the wildcard's addresses
        $withoutWildcard = static function (array $found, array $wildcard, \Closure $absolute): array {
            if (array_intersect($found, $wildcard) === []) {
                return $found;
            }
            $own = $absolute() ?? [];

            return $own !== [] ? $own : array_values(array_diff($found, $wildcard));
        };
        $onlyWildcard = static fn(array $found, array $wildcard): bool => $wildcard !== [] && array_diff($found, $wildcard) === [];

        return static function (string $host) use (
            $ipv4,
            $ipv6,
            $probeV4,
            $withoutWildcard,
            $onlyWildcard,
            &$wildcard,
            &$failures,
            &$probeSeconds
        ): array {
            $v4 = $ipv4($host) ?? [];
            $v6 = $ipv6($host) ?? [];
            $dotted = $host === 'localhost' || strpos($host, '.') !== false;
            if (($v4 === [] && $v6 === []) || (!$dotted && ($v4 === [] || $v6 === []))) {
                return array_values(array_unique(array_merge($v4, $v6)));
            }
            $known = $wildcard;
            if ($known === null) {
                $started = microtime(true);
                $probe = [$probeV4(self::NO_SUCH_NAME), null];
                // after a slow failure of the IPv4 half the server is not asked the IPv6 half too
                if ($probe[0] !== null || microtime(true) - $started < 1.0) {
                    $probe[1] = $ipv6(self::NO_SUCH_NAME);
                }
                $spent = microtime(true) - $started;
                $probeSeconds += $spent;
                $known = [$probe[0] ?? [], $probe[1] ?? []];
                // a quickly failed question is asked once more with the next name; a slow failure (a second or more)
                // or a second failure is not asked again, so a failing server costs the names after it nothing
                if (($probe[0] !== null && $probe[1] !== null) || ++$failures >= 2 || $spent >= 1.0) {
                    $wildcard = $known;
                }
            }
            if ($dotted) {
                $absolute = rtrim($host, '.') . '.';
                $v4 = $withoutWildcard($v4, $known[0], static fn(): ?array => $ipv4($absolute));
                $v6 = $withoutWildcard($v6, $known[1], static fn(): ?array => $ipv6($absolute));
            } else {
                // a name without a dot loses only a family of nothing but the wildcard's addresses beside one of its own
                if ($onlyWildcard($v6, $known[1]) && !$onlyWildcard($v4, $known[0])) {
                    $v6 = [];
                } elseif ($onlyWildcard($v4, $known[0]) && !$onlyWildcard($v6, $known[1])) {
                    $v4 = [];
                }
            }

            return array_values(array_unique(array_merge($v4, $v6)));
        };
    }

    private function isAllowedIp(string $ip, bool $instanceTarget = false): bool
    {
        $embedded = self::embeddedIpv4($ip);
        $check = $embedded ?? $ip;
        if (self::inRanges($check, self::ALWAYS_BLOCKED)) {
            return false;
        }
        if (!$instanceTarget && !$this->loopbackForSites && self::inRanges($check, self::LOOPBACK)) {
            // a website's address set by a site admin must never probe the Matomo server itself
            return false;
        }

        return $this->allowPrivate || self::isPublicIp($ip);
    }

    /**
     * @return array{0: string, 1: string, 2: int, 3: ?string} scheme, host, port, refusal reason (null: acceptable)
     */
    private static function parse(string $url, Capabilities $capabilities): array
    {
        $parts = parse_url($url);
        if ($parts === false) {
            return ['', '', 0, Outcome::BLOCKED];
        }
        $scheme = strtolower((string) ($parts['scheme'] ?? ''));
        $port = (int) ($parts['port'] ?? ($scheme === 'http' ? 80 : 443));
        $raw = (string) ($parts['host'] ?? '');
        [$host, $why] = self::normalize($raw, $capabilities);
        if (!in_array($scheme, ['http', 'https'], true) || isset($parts['user']) || isset($parts['pass'])
            || $port < 1 || $port > 65535 || preg_match('/[\s\\\\]/', $url)
        ) {
            return [$scheme, (string) $host, $port, Outcome::BLOCKED];
        }
        if ($host === null) {
            // a name only intl converts safely, on a PHP without it: not checkable with its own note (security review
            // of D3), not "blocked by the settings"; a name UTS46 refuses is blocked with intl and without
            return [$scheme, '', $port, $why ?? Outcome::BLOCKED];
        }

        return [$scheme, $host, $port, null];
    }

    private static function refuse(string $host, int $port, string $scheme): GuardDecision
    {
        return new GuardDecision(false, null, Outcome::BLOCKED, $host, $port, $scheme, [], 0);
    }

    /** the PHP functions to decide are disabled on this server: not checkable, nothing looked up */
    private static function disabled(string $host, int $port, string $scheme): GuardDecision
    {
        return new GuardDecision(false, null, Outcome::PHP_DISABLED, $host, $port, $scheme, [], 0);
    }

    private static function isLocalName(string $host): bool
    {
        return strpos($host, '.') === false || $host === 'localhost' || substr($host, -10) === '.localhost';
    }

    /**
     * IPv6 forms that carry an IPv4 address: mapped, compatible, NAT64 (64:ff9b::/96) and 6to4 (2002::/16).
     */
    private static function embeddedIpv4(string $ip): ?string
    {
        if (!filter_var($ip, FILTER_VALIDATE_IP, FILTER_FLAG_IPV6) || !function_exists('inet_pton') || !function_exists('inet_ntop')) {
            return null;
        }
        $binary = (string) inet_pton($ip);
        $prefix = bin2hex(substr($binary, 0, 12));
        if ($prefix === '00000000000000000000ffff' || $prefix === '0064ff9b0000000000000000'
            || ($prefix === '000000000000000000000000' && bin2hex(substr($binary, 12, 4)) !== '00000000'
                && bin2hex(substr($binary, 12, 4)) !== '00000001')
        ) {
            return (string) inet_ntop(substr($binary, 12, 4));
        }
        if (bin2hex(substr($binary, 0, 2)) === '2002') {
            return (string) inet_ntop(substr($binary, 2, 4));
        }

        return null;
    }

    /**
     * @param string[] $cidrs
     */
    private static function inRanges(string $ip, array $cidrs): bool
    {
        if (!function_exists('inet_pton')) {
            return true; // cannot compare: counts as blocked (check() refuses earlier with php_disabled)
        }
        $binary = @inet_pton($ip);
        if ($binary === false) {
            return true;
        }
        foreach ($cidrs as $cidr) {
            [$network, $bits] = explode('/', $cidr);
            $net = @inet_pton($network);
            if ($net === false || strlen($net) !== strlen($binary)) {
                continue;
            }
            $bits = (int) $bits;
            $bytes = intdiv($bits, 8);
            if (substr($binary, 0, $bytes) !== substr($net, 0, $bytes)) {
                continue;
            }
            $rest = $bits % 8;
            if ($rest === 0) {
                return true;
            }
            $mask = (0xff << (8 - $rest)) & 0xff;
            if ((ord($binary[$bytes]) & $mask) === (ord($net[$bytes]) & $mask)) {
                return true;
            }
        }

        return false;
    }
}
