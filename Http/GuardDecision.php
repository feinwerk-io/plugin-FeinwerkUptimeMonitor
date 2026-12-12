<?php

/**
 * Matomo - free/libre analytics platform
 *
 * @link    https://matomo.org
 * @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later
 */

namespace Piwik\Plugins\FeinwerkUptimeMonitor\Http;

/**
 * The guard's answer for one URL: allowed with the addresses to connect to, or refused with `reason`
 * (Outcome::BLOCKED, Outcome::DNS, or Outcome::PHP_DISABLED when the PHP functions to decide are disabled). `host` is
 * normalised (lower case, ASCII); `lookupMs` is the time this decision waited for the lookup (0 when the guard had the
 * answer from before), `answerMs` the time that lookup took when it was made (the same unless the answer was kept).
 */
final class GuardDecision
{
    public readonly int $answerMs;

    /**
     * @param string[] $ips every approved address of the host (the prober pins the connection to them)
     * @param int|null $answerMs the lookup's time when it was made; default $lookupMs
     */
    public function __construct(
        public readonly bool $allowed,
        public readonly ?string $ip,
        public readonly ?string $reason,
        public readonly string $host,
        public readonly int $port,
        public readonly string $scheme,
        public readonly array $ips = [],
        public readonly int $lookupMs = 0,
        ?int $answerMs = null
    ) {
        $this->answerMs = $answerMs ?? $lookupMs;
    }

    /**
     * The address a tunnel through Matomo's [proxy] goes to: the first approved IPv4 address (proxies reach IPv4 more
     * often than IPv6), else the first approved address. Null when there is none: then nothing is sent.
     */
    public function tunnelIp(): ?string
    {
        if (!$this->allowed) {
            return null;
        }
        $ips = array_values(array_filter($this->ips, static fn($ip): bool => is_string($ip) && filter_var($ip, FILTER_VALIDATE_IP) !== false));
        foreach ($ips as $ip) {
            if (filter_var($ip, FILTER_VALIDATE_IP, FILTER_FLAG_IPV4)) {
                return $ip;
            }
        }

        return $ips[0] ?? null;
    }

    /**
     * The decisions for another try after $failed, one of its addresses, did not work, in the order to try them: the
     * approved addresses of the other family, then the remaining ones of its own (each only when there are any).
     *
     * @param bool $last with $failed itself as the last try, if it is one of the addresses
     * @return list<self>
     */
    public function without(string $failed, bool $last = false): array
    {
        if (!$this->allowed) {
            return [];
        }
        $rest = array_values(array_filter($this->ips, static fn($ip): bool => is_string($ip)
            && filter_var($ip, FILTER_VALIDATE_IP) !== false && !self::same($ip, $failed)));
        $family = self::isIpv6($failed);
        $groups = [
            array_values(array_filter($rest, static fn(string $ip): bool => self::isIpv6($ip) !== $family)),
            array_values(array_filter($rest, static fn(string $ip): bool => self::isIpv6($ip) === $family)),
            $last ? array_values(array_filter($this->ips, static fn($ip): bool => is_string($ip) && self::same($ip, $failed))) : [],
        ];

        return array_map(
            fn(array $ips): self => new self(true, $ips[0], null, $this->host, $this->port, $this->scheme, $ips, 0, $this->answerMs),
            array_values(array_filter($groups, static fn(array $ips): bool => $ips !== []))
        );
    }

    /** Whether the address is one of the approved ones. */
    public function has(string $ip): bool
    {
        return array_filter($this->ips, static fn($one): bool => is_string($one) && self::same($one, $ip)) !== [];
    }

    /** Whether two texts are one address: DNS answers and curl may write an IPv6 address differently. */
    private static function same(string $a, string $b): bool
    {
        if (strcasecmp($a, $b) === 0 || !function_exists('inet_pton')) {
            return strcasecmp($a, $b) === 0;
        }

        return filter_var($a, FILTER_VALIDATE_IP) !== false && filter_var($b, FILTER_VALIDATE_IP) !== false
            && inet_pton($a) === inet_pton($b);
    }

    public static function isIpv6(string $ip): bool
    {
        return filter_var($ip, FILTER_VALIDATE_IP, FILTER_FLAG_IPV6) !== false;
    }
}
