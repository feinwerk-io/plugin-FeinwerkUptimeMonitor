<?php

/**
 * Matomo - free/libre analytics platform
 *
 * @link    https://matomo.org
 * @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later
 */

namespace Piwik\Plugins\FeinwerkUptimeMonitor\Sentinel;

use Piwik\Plugins\FeinwerkUptimeMonitor\Check\Kind;
use Piwik\Plugins\FeinwerkUptimeMonitor\Check\Outcome;
use Piwik\Plugins\FeinwerkUptimeMonitor\Check\Target;
use Piwik\Plugins\FeinwerkUptimeMonitor\External\ExternalResults;
use Piwik\Plugins\FeinwerkUptimeMonitor\Report\UptimeReport;
use Piwik\Plugins\FeinwerkUptimeMonitor\Runner\Freshness;
use Piwik\Plugins\FeinwerkUptimeMonitor\Runner\IntervalTracker;
use Piwik\Plugins\FeinwerkUptimeMonitor\Store\IncidentStore;
use Piwik\Plugins\FeinwerkUptimeMonitor\Store\RollupStore;
use Piwik\Plugins\FeinwerkUptimeMonitor\Store\StateStore;
use Piwik\Plugins\FeinwerkUptimeMonitor\Store\TargetStore;

/**
 * Everything the Sentinel checks read, loaded once per Sentinel run (Sentinel calls evaluate() per website): the
 * targets, their latest states, open outages, the check interval, thresholds, the tracker's response times of the
 * last hour and whether Pro checks from outside.
 */
final class StateCache
{
    private static ?string $runKey = null;
    private static ?self $current = null;

    /**
     * @param array{targets: array<int, Target[]>, states: array<int, array>, incidents: array<int, string>, interval: int, certWarningDays: int, slowTrackerMs: int, processing: array{samples: int, p50: ?int}, endpointMedian: ?int, proActive: bool, proAlerts: bool} $data
     */
    public function __construct(private array $data)
    {
    }

    public static function forRun(string $runKey): self
    {
        if (self::$runKey !== $runKey || self::$current === null) {
            self::$current = new self(self::load());
            self::$runKey = $runKey;
        }

        return self::$current;
    }

    /**
     * @return Target[]
     */
    public function targets(int $idSite): array
    {
        return $this->data['targets'][$idSite] ?? [];
    }

    public function state(int $idTarget, string $source = StateStore::LOCAL): ?array
    {
        return $this->data['states'][$idTarget][$source] ?? null;
    }

    /** Start (UTC, Y-m-d H:i:s) of the open local outage of a target, or null. */
    public function openSince(int $idTarget): ?string
    {
        return $this->data['incidents'][$idTarget] ?? null;
    }

    public function interval(): int
    {
        return $this->data['interval'];
    }

    /**
     * Age after which a state no longer counts (unknown for Sentinel): two check intervals, but at least one interval
     * plus a run's time budget and the lock's margin, so that a slow run never makes every target unknown.
     */
    public function staleAfter(): int
    {
        return Freshness::staleAfter($this->data['interval'], $this->data['budget'] ?? 60);
    }

    public function certWarningDays(): int
    {
        return $this->data['certWarningDays'];
    }

    public function slowTrackerMs(): int
    {
        return $this->data['slowTrackerMs'];
    }

    /**
     * @return array{samples: int, p50: ?int}
     */
    public function processing(): array
    {
        return $this->data['processing'];
    }

    public function endpointMedian(): ?int
    {
        return $this->data['endpointMedian'];
    }

    /** whether a source from outside (Pro) delivers results now: the certificate from outside counts */
    public function proActive(): bool
    {
        return $this->data['proActive'];
    }

    /**
     * Whether that source also sends alerts for outages itself (it says so in ExternalResults::sources()). For which
     * addresses, alertedFromOutside() tells.
     */
    public function proAlerts(): bool
    {
        return $this->data['proAlerts'] ?? false;
    }

    /**
     * The latest outcome from outside (up or down) of an address that source alerts for, so that U01 and U02 open no
     * alarm of their own for it; null: they alert for it, else nobody would. That source alerts for an address when it
     * sends alerts and its latest result for the address says up or down and is recent. Not for one without a result (new,
     * switched off there, beyond the number it checks), one it cannot check and one whose result is old. The one place
     * that decides it.
     * Uptime Monitor Pro asks by this method's name whether this plugin decides for each address, so the name stays.
     *
     * @param int $now Unix time of the Sentinel run
     */
    public function alertedFromOutside(int $idTarget, int $now): ?string
    {
        $outside = $this->proAlerts() ? $this->state($idTarget, StateStore::EXTERNAL) : null;
        if ($outside === null || !in_array($outside['outcome'], [Outcome::UP, Outcome::DOWN], true)) {
            return null;
        }
        // the time comes from the clock of the other side: one far ahead of Matomo's does not count as recent either
        $recent = abs($now - (int) strtotime($outside['checked_at'] . ' UTC')) <= ExternalResults::STALE_AFTER;

        return $recent ? $outside['outcome'] : null;
    }

    /**
     * @param array|null $source ExternalResults::activeSource(): the source that delivers results now, or null
     * @phpstan-assert-if-true array{settingsUrl: ?string} $source
     */
    public static function sendsAlerts(?array $source): bool
    {
        return $source !== null && ($source['alerts'] ?? false) === true;
    }

    private static function load(): array
    {
        $now = time();
        $byId = [];
        $bySite = [];
        foreach ((new TargetStore())->due() as $target) {
            $bySite[$target->idSite][] = $target;
            $byId[$target->id] = $target;
        }
        $incidents = [];
        foreach ((new IncidentStore())->openFor(array_keys($byId), StateStore::LOCAL) as $idTarget => $bySource) {
            $incidents[$idTarget] = (string) $bySource[StateStore::LOCAL]['started_at'];
        }
        $settings = UptimeReport::settings();

        // the last 60 minutes from the raw data (the newest hour row holds only the minutes since the full hour)
        $since = gmdate('Y-m-d H:i:s', $now - 3600);
        $rollups = new RollupStore();
        $last = $rollups->processingSince($since);
        $proc = ['samples' => $last['samples'], 'p50' => $last['p50']];
        $endpoint = null;
        foreach ($bySite[0] ?? [] as $target) {
            if ($target->kind === Kind::TRACKER) {
                $endpoint = $rollups->medianSince($target->id, $since);
            }
        }

        $active = ExternalResults::activeSource($now);

        return [
            'targets' => $bySite,
            'states' => (new StateStore())->all(),
            'incidents' => $incidents,
            'interval' => (new IntervalTracker())->interval($now),
            'budget' => Freshness::budget(),
            'certWarningDays' => $settings['certWarningDays'],
            'slowTrackerMs' => $settings['slowTrackerMs'],
            'processing' => $proc,
            'endpointMedian' => $endpoint,
            'proActive' => $active !== null,
            'proAlerts' => self::sendsAlerts($active),
        ];
    }
}
