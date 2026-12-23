<?php

/**
 * Matomo - free/libre analytics platform
 *
 * @link    https://matomo.org
 * @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later
 */

namespace Piwik\Plugins\FeinwerkUptimeMonitor\Sentinel;

use Piwik\Plugins\FeinwerkSentinel\Check\CheckContext;
use Piwik\Plugins\FeinwerkSentinel\Check\CheckResult;
use Piwik\Plugins\FeinwerkSentinel\Check\Severity;
use Piwik\Plugins\FeinwerkUptimeMonitor\Check\Outcome;

/**
 * U05: Matomo or a website can be reached, but one of its IP addresses does not work (a wrong certificate, no usable
 * answer): a hint, not an outage. A check of its own, because Sentinel keeps the severity an incident opened with and
 * shows it under the check's name. One result per host. A host that works on every address again is no longer reported,
 * which ends the hint without an all-clear.
 */
final class BrokenAddress extends UptimeCheck
{
    public function getId(): string
    {
        return 'U05';
    }

    public function getScope(): string
    {
        return self::SCOPE_BOTH;
    }

    public function getSeverity(): string
    {
        return Severity::INFO;
    }

    /**
     * The message names a host and which of its IP address families does not work, like the hints on this plugin's own
     * screens, which only users with admin access see. Feinwerk Sentinel 5.8.0 and newer read it (through method_exists)
     * and show U05 only to users with admin access to the website, for Matomo itself only to super users; older versions
     * ignore it.
     */
    public function isAdminOnly(): bool
    {
        return true;
    }

    public function evaluate(CheckContext $context): array
    {
        $cache = $this->cache($context);
        $results = [];
        foreach ($cache->targets($context->idSite()) as $target) {
            $host = strtolower((string) parse_url($target->url, PHP_URL_HOST));
            // Matomo's own address (also behind the containers) is the instance's hint, not every website's
            if (!$context->isInstance() && $host !== '' && $host === strtolower((string) ($target->extra['matomoHost'] ?? ''))) {
                continue;
            }
            $state = $cache->state($target->id);
            if ($state === null || isset($results[$host]) && $results[$host]->isFiring()) {
                continue;
            }
            $checked = new \DateTimeImmutable($state['checked_at'], new \DateTimeZone('UTC'));
            if ($state['outcome'] !== Outcome::UP || $context->now()->getTimestamp() - $checked->getTimestamp() > $cache->staleAfter()) {
                // the address is down, not checkable or no longer checked: that says nothing about this hint
                $results[$host] ??= CheckResult::unknown($target->key, 'not reachable or no recent check');
                continue;
            }
            $note = (string) ($state['note'] ?? '');
            if (!in_array($note, Outcome::BROKEN_ADDRESS, true)) {
                continue;
            }
            [$family, $cause] = explode('_', $note);
            $results[$host] = CheckResult::firing(
                $target->key,
                null,
                null,
                'FeinwerkUptimeMonitor_AlarmU05_' . $cause,
                [$host, $family === 'ipv6' ? 'IPv6' : 'IPv4'],
                $checked,
                $context->now(),
                ['targetKey' => $target->key, 'family' => $family, 'error' => $cause]
            );
        }

        return array_values($results);
    }
}
