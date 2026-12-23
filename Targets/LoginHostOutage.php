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
use Piwik\Plugins\FeinwerkUptimeMonitor\Check\Outcome;
use Piwik\Plugins\FeinwerkUptimeMonitor\External\ExternalResults;
use Piwik\Plugins\FeinwerkUptimeMonitor\Store\CheckStore;
use Piwik\Plugins\FeinwerkUptimeMonitor\Store\IncidentStore;
use Piwik\Plugins\FeinwerkUptimeMonitor\Store\RollupStore;
use Piwik\Plugins\FeinwerkUptimeMonitor\Store\StateStore;

/**
 * The outage of Matomo's interface that was none: its sign-in page is on another host, which the settings did not name yet.
 * The check run that ends it once they do names it (endingWith(), register()), whoever named the host and wherever: the
 * question on the screens, the settings or the config file. For 24 hours from that run on, or until a second such outage
 * ends and takes its place, a super user can count it as reachable (clear()). Only this outage, and only while the settings
 * name that host and no results from outside are active: every other one stays what the checks found.
 */
final class LoginHostOutage
{
    /** the outage named last, until when it may be cleared and the host that explains it: {"id": int, "until": unix time, "host": string} */
    public const OPTION = 'fw_uptimemonitor_login_host_outage';
    /** long enough for whoever hears of the outage the next morning; stored as "until", so an offer keeps the end it was given */
    public const OFFERED_SECONDS = 86400;
    /** the cause of a cleared outage (getIncidents, the list of outages) */
    public const CAUSE = 'login_host';

    /**
     * The open outage that this result of a run ends and the missing login host explains, asked before the run remembers the
     * host and stores the result: the interface is up through the host the settings name, and every failed check of the
     * outage ended on that host, too, so the settings did not name it then. The time since when the checks end there says
     * so; a host stored without one (LoginHostSuggestion::since()) says it of the check before only, and then the outage's
     * first cause and register() have to do. No query for anything but an interface that is up through that host.
     *
     * @param CheckResult $result the interface's
     * @param string|null $host the other host than Matomo's its check ended on (ResponseClassifier::foreignHost())
     * @return array<string, mixed>|null the outage's row, for register() once the run has ended it
     */
    public static function endingWith(CheckResult $result, ?string $host): ?array
    {
        if ($result->outcome !== Outcome::UP || $host === null || LoginHostSuggestion::inUse() !== $host) {
            return null;
        }
        $row = (new IncidentStore())->openFor([$result->idTarget], StateStore::LOCAL)[$result->idTarget][StateStore::LOCAL] ?? null;

        if ($row === null || $row['cause'] !== Outcome::CONTENT) {
            return null;
        }
        $since = LoginHostSuggestion::since($host);

        // an earlier check of the outage ended elsewhere: Matomo was down for another reason then
        return $since === null || $since <= $row['started_at'] ? $row : null;
    }

    /**
     * Names the outage of endingWith() for clear(), once the run has ended it: for 24 hours from that run on. Not when one of
     * its checks still kept failed for another reason, since Matomo was really down then, and not while results from
     * outside are active: their uptime and outages are not this plugin's to change.
     *
     * @param array<string, mixed> $open what endingWith() gave
     * @param int $now the run's time
     */
    public static function register(array $open, int $now): void
    {
        $id = (int) $open['idincident'];
        $row = (new IncidentStore())->get($id);
        if ($row === null || $row['ended_at'] === null || ExternalResults::activeSource($now) !== null
            || (new CheckStore())->failedOtherwise((int) $row['idtarget'], $row['started_at'], $row['ended_at'], Outcome::CONTENT)
        ) {
            return;
        }
        Option::set(self::OPTION, (string) json_encode(['id' => $id, 'until' => $now + self::OFFERED_SECONDS, 'host' => LoginHostSuggestion::setting()]));
    }

    /**
     * The outage a run has named within the last 24 hours and that can still be cleared: the settings still name the host that
     * explains it, and no results from outside are active. The callers ask for super users only.
     */
    public static function offered(int $now): ?int
    {
        $offer = json_decode((string) Option::get(self::OPTION), true);

        return is_array($offer) && $now <= (int) ($offer['until'] ?? 0) && ($offer['host'] ?? '') !== ''
            && $offer['host'] === LoginHostSuggestion::setting() && ExternalResults::activeSource($now) === null
            ? (int) ($offer['id'] ?? 0) : null;
    }

    /**
     * That outage with its times, for the answer to the question; null without one.
     *
     * @return array{idIncident: int, start: string, end: string}|null start and end in UTC, "Y-m-d\TH:i:s\Z"
     */
    public static function named(int $now): ?array
    {
        $id = self::offered($now);
        $row = $id !== null ? (new IncidentStore())->get($id) : null;
        if ($row === null || $row['ended_at'] === null || self::isCleared($row)) {
            return null;
        }

        return ['idIncident' => $id, 'start' => str_replace(' ', 'T', $row['started_at']) . 'Z', 'end' => str_replace(' ', 'T', $row['ended_at']) . 'Z'];
    }

    /** Whether clear() may change this outage: a run named it and it still stands, or it is cleared already. */
    public static function isOffered(int $idIncident, int $now): bool
    {
        return self::offered($now) === $idIncident || self::isCleared((new IncidentStore())->get($idIncident));
    }

    /**
     * Counts an outage that a run named as reachable (the caller asked isOffered() and holds the run's lock, so no run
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
