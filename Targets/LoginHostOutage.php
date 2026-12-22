<?php

/**
 * Matomo - free/libre analytics platform
 *
 * @link    https://matomo.org
 * @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later
 */

namespace Piwik\Plugins\FeinwerkUptimeMonitor\Targets;

use Piwik\Option;
use Piwik\Plugins\FeinwerkUptimeMonitor\Check\CheckResult;
use Piwik\Plugins\FeinwerkUptimeMonitor\Check\Kind;
use Piwik\Plugins\FeinwerkUptimeMonitor\Check\Outcome;
use Piwik\Plugins\FeinwerkUptimeMonitor\External\ExternalResults;
use Piwik\Plugins\FeinwerkUptimeMonitor\Store\CheckStore;
use Piwik\Plugins\FeinwerkUptimeMonitor\Store\IncidentStore;
use Piwik\Plugins\FeinwerkUptimeMonitor\Store\RollupStore;
use Piwik\Plugins\FeinwerkUptimeMonitor\Store\StateStore;
use Piwik\Plugins\FeinwerkUptimeMonitor\Store\TargetStore;

/**
 * The outage of Matomo's interface that was none: its sign-in page is on another host, which the settings did not name yet.
 * API.setLoginHost names it once the interface is up through that host (offer()), and one click counts it as reachable
 * (clear()). Only this outage, only for an hour and only while the settings name that host: every other one stays what the
 * checks found.
 */
final class LoginHostOutage
{
    /** the outage named last, until when it may be cleared and the host that explains it: {"id": int, "until": unix time, "host": string} */
    public const OPTION = 'fw_uptimemonitor_login_host_outage';
    public const OFFERED_SECONDS = 3600;
    /** the cause of a cleared outage (getIncidents, the list of outages) */
    public const CAUSE = 'login_host';

    /**
     * The interface's open outage as the Matomo server sees it, when it began with unexpected content; read before the
     * host is saved, so before any check that may end it, and only when the latest check ended on that host.
     *
     * @return array<string, mixed>|null its row
     */
    public static function open(): ?array
    {
        $target = (new TargetStore())->get(0, Kind::UI);
        if ($target === null) {
            return null;
        }
        $row = (new IncidentStore())->openFor([$target->id], StateStore::LOCAL)[$target->id][StateStore::LOCAL] ?? null;

        return $row !== null && $row['cause'] === Outcome::CONTENT ? $row : null;
    }

    /**
     * The outage that the missing login host explains, remembered for clear(). Not when it does not explain all of it: the
     * check of this call did not find the interface up through that host (another run was going, still down, up without it),
     * or one of the outage's checks still kept failed for another reason. Which run ended it does not matter: this call may
     * have waited for one that knew the host already.
     *
     * Without such an outage the one named within the last hour is named again, not longer, as long as it can still be
     * cleared: the question was answered twice, or the first answer got lost. Null without either, when the check of this
     * call did not run, and while results from outside are active: their uptime and outages are not this plugin's to change.
     *
     * @param array<string, mixed>|null $open open() before the check
     * @param CheckResult[] $results what the check of this call found, [] when it did not run
     * @return array{idIncident: int, start: string, end: string}|null start and end in UTC, "Y-m-d\TH:i:s\Z"
     */
    public static function offer(?array $open, array $results, int $now): ?array
    {
        if ($results === [] || ExternalResults::activeSource($now) !== null) {
            return null;
        }
        $incidents = new IncidentStore();
        $row = $open !== null ? $incidents->get((int) $open['idincident']) : null;
        $host = LoginHostSuggestion::inUse();
        if ($row !== null && $host !== null && self::explains($row, $results)) {
            Option::set(self::OPTION, (string) json_encode(['id' => (int) $row['idincident'], 'until' => $now + self::OFFERED_SECONDS, 'host' => $host]));
        } else {
            $id = self::offered($now);
            $row = $id !== null ? $incidents->get($id) : null;
        }
        if ($row === null || $row['ended_at'] === null || self::isCleared($row)) {
            return null;
        }

        return ['idIncident' => (int) $row['idincident'], 'start' => str_replace(' ', 'T', $row['started_at']) . 'Z',
            'end' => str_replace(' ', 'T', $row['ended_at']) . 'Z'];
    }

    /**
     * @param array<string, mixed> $row an outage of the interface that was open before the host was saved
     * @param CheckResult[] $results
     */
    private static function explains(array $row, array $results): bool
    {
        $up = array_filter($results, static fn(CheckResult $r): bool => $r->idTarget === (int) $row['idtarget'] && $r->outcome === Outcome::UP) !== [];

        return $up && $row['ended_at'] !== null
            && !(new CheckStore())->failedOtherwise((int) $row['idtarget'], $row['started_at'], $row['ended_at'], Outcome::CONTENT);
    }

    /** The outage named within the last hour while the settings still name the host that explains it, else null. */
    private static function offered(int $now): ?int
    {
        $offer = json_decode((string) Option::get(self::OPTION), true);

        return is_array($offer) && $now <= (int) ($offer['until'] ?? 0) && ($offer['host'] ?? '') !== ''
            && $offer['host'] === LoginHostSuggestion::setting() ? (int) ($offer['id'] ?? 0) : null;
    }

    /** Whether clear() may change this outage: offer() named it and it still stands, or it is cleared already. */
    public static function isOffered(int $idIncident, int $now): bool
    {
        return self::offered($now) === $idIncident || self::isCleared((new IncidentStore())->get($idIncident));
    }

    /**
     * Counts an outage that offer() named as reachable (the caller asked isOffered() and holds the run's lock, so no run
     * writes the same rows): the checks still kept, the hours and the days, and last the outage itself, which stays in the
     * list with its times as cleared. Broken off on the way, the same call does the rest; a cleared outage is not touched
     * again.
     */
    public static function clear(int $idIncident, int $now): void
    {
        $incidents = new IncidentStore();
        $row = $incidents->get($idIncident);
        if ($row === null || $row['ended_at'] === null || self::isCleared($row)) {
            return;
        }
        $idTarget = (int) $row['idtarget'];
        (new CheckStore())->countFailuresAsUp($idTarget, $row['started_at'], $row['ended_at'], Outcome::CONTENT);
        (new RollupStore())->countOutageAsUp($idTarget, $idIncident, $row['started_at'], $row['ended_at'], gmdate('Y-m-d H:i:s', $now));
        $incidents->markCleared($idIncident, self::CAUSE);
        Option::delete(self::OPTION);
    }

    private static function isCleared(?array $row): bool
    {
        return $row !== null && $row['kind'] === IncidentStore::CLEARED;
    }
}
