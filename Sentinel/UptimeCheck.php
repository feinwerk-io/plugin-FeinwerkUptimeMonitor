<?php

/**
 * Matomo - free/libre analytics platform
 *
 * @link    https://matomo.org
 * @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later
 */

namespace Piwik\Plugins\FeinwerkUptimeMonitor\Sentinel;

use Piwik\Piwik;
use Piwik\Plugins\FeinwerkSentinel\Check\Check;
use Piwik\Plugins\FeinwerkSentinel\Check\CheckContext;
use Piwik\Plugins\FeinwerkSentinel\Check\CheckResult;
use Piwik\Plugins\FeinwerkUptimeMonitor\Check\Outcome;
use Piwik\Plugins\FeinwerkUptimeMonitor\Check\Target;
use Piwik\Plugins\FeinwerkUptimeMonitor\External\ExternalResults;

/**
 * Base of the checks this plugin adds to Feinwerk Sentinel (shared interface `FeinwerkSentinel.registerChecks`). Uses
 * only what Sentinel 5.0.0 offers: Check, CheckResult::firing/normal/unknown and CheckContext's idSite(), isInstance(),
 * now(), param(). Reads stored results only: the HTTP checks run in this plugin's own task. Only what is still down at
 * check time goes to Sentinel; outages that are already over stay in this plugin's pages.
 */
abstract class UptimeCheck implements Check
{
    /**
     * @param \Closure(CheckContext): StateCache|null $cache the run's data; default StateCache::forRun()
     * @param \Closure(string, array): string|null $translate default Piwik::translate()
     */
    public function __construct(private ?\Closure $cache = null, private ?\Closure $translate = null)
    {
    }

    public function getCadence(): string
    {
        return self::CADENCE_HOURLY;
    }

    public function getDefaultParameters(): array
    {
        return [];
    }

    public function getNameKey(): string
    {
        return 'FeinwerkUptimeMonitor_Check' . $this->getId() . 'Name';
    }

    public function getDescriptionKey(): string
    {
        return 'FeinwerkUptimeMonitor_Check' . $this->getId() . 'Description';
    }

    /**
     * Who sends the alarms of U01 and U02 while a source from outside sends its own: that source for the addresses it
     * checks (StateCache::alertedFromOutside()), Sentinel for all others. For Feinwerk Sentinel's page of the checks: a
     * finished sentence in the user's language and the page of that source's settings, for users who may open it (admin
     * access to at least one website). null: Sentinel sends them all. Display only.
     * Asks the source itself, not the data of a check run: the sentence is true for any number of addresses.
     *
     * @return array{text: string, url: ?string, label: ?string}|null url: a page of this Matomo ("index.php?...")
     */
    protected function sentByOutside(): ?array
    {
        $source = ExternalResults::activeSource(time());
        if (!StateCache::sendsAlerts($source)) {
            return null;
        }
        $url = Piwik::isUserHasSomeAdminAccess() ? $source['settingsUrl'] : null;

        return [
            'text' => $this->translate('FeinwerkUptimeMonitor_SentinelSentBy'),
            'url' => $url,
            'label' => $url !== null ? $this->translate('FeinwerkUptimeMonitor_UiOutsideSettings') : null,
        ];
    }

    protected function cache(CheckContext $context): StateCache
    {
        return $this->cache !== null ? ($this->cache)($context) : StateCache::forRun($context->now()->format('Y-m-d H:i'));
    }

    protected function translate(string $key, array $params = []): string
    {
        return $this->translate !== null ? ($this->translate)($key, $params) : Piwik::translate($key, $params);
    }

    /**
     * Firing, normal or unknown for one target from its latest local state. Unknown when the state is older than two
     * check intervals (the checks stalled) or the target cannot be checked from this server: never the old state.
     *
     * While a source from outside alerts for the target (StateCache::alertedFromOutside()), down on either side is
     * unknown: Sentinel opens no second alarm, and one it has open (from before the source took the address over) stays
     * open until both sides reach the target again, with the all-clear. Up here alone is not enough for that: the source's
     * own outage goes on. Leaving the target out would end that alarm at once, and open and announce a new one each time
     * the source loses the address. Only a target this server can no longer check is left out once it is up from outside
     * (null): no result of this server would ever end its alarm, and Sentinel ends what is no longer reported without an
     * all-clear.
     *
     * @param array $messageParams placeholders after "since" and "cause"
     * @return CheckResult|null null: no result for this target in this run
     */
    protected function reachability(CheckContext $context, StateCache $cache, Target $target, string $messageKey, array $messageParams): ?CheckResult
    {
        $outside = $cache->alertedFromOutside($target->id, $context->now()->getTimestamp());
        $state = $cache->state($target->id);
        if ($state === null) {
            return CheckResult::unknown($target->key, 'not checked yet');
        }
        $checked = new \DateTimeImmutable($state['checked_at'], new \DateTimeZone('UTC'));
        if ($context->now()->getTimestamp() - $checked->getTimestamp() > $cache->staleAfter()) {
            return CheckResult::unknown($target->key, 'no recent check');
        }
        if ($state['outcome'] === Outcome::NOT_CHECKABLE) {
            return $outside === Outcome::UP ? null : CheckResult::unknown($target->key, 'not checkable from this server');
        }
        if ($state['outcome'] === Outcome::UP) {
            return $outside === Outcome::DOWN ? CheckResult::unknown($target->key, 'down from outside') : CheckResult::normal($target->key);
        }
        if ($outside !== null) {
            return CheckResult::unknown($target->key, 'down, the alerts come from the checks from outside');
        }

        $since = new \DateTimeImmutable($cache->openSince($target->id) ?? $state['checked_at'], new \DateTimeZone('UTC'));
        $cause = $this->translate('FeinwerkUptimeMonitor_Cause_' . ($state['error'] ?? 'unknown'));
        if ($state['status'] !== null && $state['error'] === Outcome::HTTP_STATUS) {
            $cause .= ' ' . $state['status'];
        }

        return CheckResult::firing(
            $target->key,
            null,
            null,
            $messageKey,
            array_merge($messageParams, [$since->format('Y-m-d H:i') . ' UTC', $cause]),
            $since,
            $context->now(),
            ['targetKey' => $target->key, 'kind' => $target->kind, 'error' => $state['error'], 'httpStatus' => $state['status']]
        );
    }
}
