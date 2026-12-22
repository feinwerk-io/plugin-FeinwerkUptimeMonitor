<?php

/**
 * Matomo - free/libre analytics platform
 *
 * @link    https://matomo.org
 * @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later
 */

namespace Piwik\Plugins\FeinwerkUptimeMonitor\Store;

use Piwik\Db;
use Piwik\Plugins\FeinwerkUptimeMonitor\Check\Outcome;
use Piwik\Plugins\FeinwerkUptimeMonitor\Check\CheckResult;

/**
 * Raw local checks (kept 14 days), written once per run in one statement.
 */
final class CheckStore
{
    /**
     * @param CheckResult[] $results
     * @param int|null $runInterval the interval of the run that made them (IntervalTracker::interval()): each check counts
     *        with it in the rollups
     */
    public function insertMany(array $results, ?int $runInterval = null): void
    {
        $rows = [];
        foreach ($results as $r) {
            $t = $r->timings;
            $rows[] = [$r->idTarget, $r->checkedAt, $r->outcome, $r->error, $r->note, $r->status,
                (int) ($t['dns'] ?? 0), (int) ($t['connect'] ?? 0), (int) ($t['tls'] ?? 0), (int) ($t['ttfb'] ?? 0),
                (int) ($t['total'] ?? 0), $r->certNotAfter, $runInterval];
        }
        $columns = ['idtarget', 'checked_at', 'outcome', 'error', 'note', 'status', 'ms_dns', 'ms_connect', 'ms_tls', 'ms_ttfb', 'ms_total', 'cert_not_after', 'run_interval'];
        // until the update added the column, the checks are stored without their interval, as before
        if (!Schema::hasRunInterval()) {
            array_pop($columns);
            $rows = array_map(static fn(array $row): array => array_slice($row, 0, -1), $rows);
        }
        Sql::insertRows(Schema::table(Schema::CHECK), $columns, $rows);
    }

    /** Whether one of the target's checks of [$from, $to) (UTC) that are still kept failed with another error than this one. */
    public function failedOtherwise(int $idTarget, string $from, string $to, string $error): bool
    {
        return (bool) Db::fetchOne('SELECT 1 FROM ' . Schema::table(Schema::CHECK) . ' WHERE idtarget = ? AND checked_at >= ? AND checked_at < ?'
            . ' AND outcome = ? AND (error IS NULL OR error <> ?) LIMIT 1', [$idTarget, $from, $to, Outcome::DOWN, $error]);
    }

    /**
     * The target's checks of [$from, $to) (UTC) that failed with this error count as up from now on, also whenever a run
     * rolls their hour or day again. They keep the error: only a check changed here is up with one.
     */
    public function countFailuresAsUp(int $idTarget, string $from, string $to, string $error): void
    {
        Db::query('UPDATE ' . Schema::table(Schema::CHECK) . ' SET outcome = ? WHERE idtarget = ? AND checked_at >= ? AND checked_at < ?'
            . ' AND outcome = ? AND error = ?', [Outcome::UP, $idTarget, $from, $to, Outcome::DOWN, $error]);
    }

    /**
     * The checks of [$from, $to) (UTC) of these targets, one target at a time, oldest first: streamed, so a day of
     * per-minute checks of many targets is never in memory at once.
     *
     * @param int[] $idTargets
     * @return \Generator<int, list<array{checked_at: string, outcome: string, ms_total: int, cert_not_after: ?string, run_interval: ?int}>>
     */
    public function eachTarget(string $from, string $to, array $idTargets): \Generator
    {
        if ($idTargets === []) {
            return;
        }
        $statement = Db::query(
            'SELECT idtarget, checked_at, outcome, ms_total, cert_not_after, ' . self::runInterval() . ' FROM ' . Schema::table(Schema::CHECK)
            . ' WHERE checked_at >= ? AND checked_at < ? AND idtarget IN (' . Sql::placeholders($idTargets) . ') ORDER BY idtarget, checked_at',
            array_merge([$from, $to], array_values($idTargets))
        );
        $current = null;
        $checks = [];
        while ($row = $statement->fetch()) {
            $idTarget = (int) $row['idtarget'];
            if ($idTarget !== $current) {
                if ($current !== null) {
                    yield $current => $checks;
                }
                [$current, $checks] = [$idTarget, []];
            }
            $checks[] = self::row($row);
        }
        if ($current !== null) {
            yield $current => $checks;
        }
    }

    /**
     * The newest checks of each target before $before, oldest first: a rollup needs the checks just before its window
     * to know how far they reach into it and how often their target was checked. One statement, each part on the
     * target_time index.
     *
     * @param int[] $idTargets
     * @param int $count at most this many checks per target
     * @param int $reachSeconds none older than this before $before (a check reaches at most two hours)
     * @return array<int, list<array{checked_at: string, outcome: string, ms_total: int, cert_not_after: ?string, run_interval: ?int}>>
     *         by target
     */
    public function lastBefore(array $idTargets, string $before, int $count = 3, int $reachSeconds = 7200): array
    {
        if ($idTargets === []) {
            return [];
        }
        $table = Schema::table(Schema::CHECK);
        $parts = [];
        $bind = [];
        foreach ($idTargets as $idTarget) {
            $parts[] = '(SELECT idtarget, checked_at, outcome, ms_total, cert_not_after, ' . self::runInterval() . " FROM $table WHERE idtarget = ?"
                . ' AND checked_at < ? AND checked_at >= DATE_SUB(?, INTERVAL ? SECOND) ORDER BY checked_at DESC LIMIT ' . max(1, $count) . ')';
            array_push($bind, (int) $idTarget, $before, $before, $reachSeconds);
        }
        $byTarget = [];
        foreach (Db::fetchAll(implode(' UNION ALL ', $parts), $bind) as $row) {
            $byTarget[(int) $row['idtarget']][] = self::row($row);
        }
        foreach ($byTarget as &$rows) {
            usort($rows, static fn(array $a, array $b): int => strcmp($a['checked_at'], $b['checked_at']));
        }
        unset($rows);

        return $byTarget;
    }

    /** when the first check of these targets in [$from, $to) (UTC) measured one of them; null without any */
    public function firstMeasuring(array $idTargets, string $from, string $to): ?string
    {
        if ($idTargets === []) {
            return null;
        }
        $first = Db::fetchOne('SELECT MIN(checked_at) FROM ' . Schema::table(Schema::CHECK) . ' WHERE idtarget IN ('
            . Sql::placeholders($idTargets) . ') AND checked_at >= ? AND checked_at < ? AND outcome <> ?',
            array_merge(array_values($idTargets), [$from, $to, Outcome::NOT_CHECKABLE]));

        return $first ? (string) $first : null;
    }

    /** the run interval column, or none until the update added it */
    private static function runInterval(): string
    {
        return Schema::hasRunInterval() ? 'run_interval' : 'NULL AS run_interval';
    }

    /** @return array{checked_at: string, outcome: string, ms_total: int, cert_not_after: ?string, run_interval: ?int} */
    private static function row(array $row): array
    {
        return [
            'checked_at' => (string) $row['checked_at'],
            'outcome' => (string) $row['outcome'],
            'ms_total' => (int) $row['ms_total'],
            'cert_not_after' => $row['cert_not_after'] !== null ? (string) $row['cert_not_after'] : null,
            'run_interval' => isset($row['run_interval']) && (int) $row['run_interval'] > 0 ? (int) $row['run_interval'] : null,
        ];
    }

    /**
     * @param int[]|null $only these targets only (null: all), through the key of a target's checks
     * @return int[] ids of the targets with checks between $from and $to, one query
     */
    public function targetsBetween(string $from, string $to, ?array $only = null): array
    {
        $ids = $only === null ? [] : array_values(array_unique(array_map('intval', $only)));
        if ($only !== null && $ids === []) {
            return [];
        }
        $rows = Db::fetchAll(
            'SELECT DISTINCT idtarget FROM ' . Schema::table(Schema::CHECK) . ' WHERE checked_at >= ? AND checked_at < ?'
            . ($only === null ? '' : ' AND idtarget IN (' . implode(',', array_fill(0, count($ids), '?')) . ')'),
            array_merge([$from, $to], $ids)
        );

        return array_map('intval', array_column($rows, 'idtarget'));
    }

    /**
     * The note of each target's newest stored check (null without one); targets without a check are left out. Ask before
     * the results of a run are stored, and only for the few targets that need it: one look at the key per target.
     *
     * @param int[] $idTargets
     * @return array<int, ?string> by idtarget
     */
    public function latestNotes(array $idTargets): array
    {
        $notes = [];
        foreach ($idTargets === [] ? [] : array_chunk($idTargets, 500) as $ids) {
            $table = Schema::table(Schema::CHECK);
            $rows = Db::fetchAll('SELECT c.idtarget, c.note FROM ' . $table . ' c JOIN (SELECT idtarget, MAX(checked_at) AS latest FROM ' . $table
                . ' WHERE idtarget IN (' . Sql::placeholders($ids) . ') GROUP BY idtarget) n ON n.idtarget = c.idtarget AND n.latest = c.checked_at'
                . ' ORDER BY c.idcheck', $ids);
            foreach ($rows as $row) {
                $notes[(int) $row['idtarget']] = $row['note'] !== null ? (string) $row['note'] : null;
            }
        }

        return $notes;
    }

    /**
     * Time of the newest check of any target, or null.
     */
    public function lastCheckAt(): ?string
    {
        $value = Db::fetchOne('SELECT MAX(checked_at) FROM ' . Schema::table(Schema::CHECK));

        return $value ? (string) $value : null;
    }

    /**
     * The interval (seconds) of the run that made the checks of $at (lastCheckAt()), or null when none is stored with them.
     */
    public function runIntervalAt(string $at): ?int
    {
        if (!Schema::hasRunInterval()) {
            return null;
        }
        $value = (int) Db::fetchOne('SELECT MAX(run_interval) FROM ' . Schema::table(Schema::CHECK) . ' WHERE checked_at = ?', [$at]);

        return $value > 0 ? $value : null;
    }
}
