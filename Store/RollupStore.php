<?php

/**
 * Matomo - free/libre analytics platform
 *
 * @link    https://matomo.org
 * @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later
 */

namespace Piwik\Plugins\FeinwerkUptimeMonitor\Store;

use Piwik\Db;
use Piwik\Option;
use Piwik\Plugins\FeinwerkUptimeMonitor\Check\Thresholds;
use Piwik\Plugins\FeinwerkUptimeMonitor\Check\Outcome;
use Piwik\Plugins\FeinwerkUptimeMonitor\Math\UptimeMath;

/**
 * Hour and day rows, the display grain for both sources: samples, coverage, response time percentiles and the
 * certificate date. Local rows come from the raw checks and the tracker samples; external rows are written by Pro
 * (hours) and summed into days here.
 */
final class RollupStore
{
    /** the newest samples the percentiles of the last hour are taken from (memory on busy trackers) */
    public const PERCENTILE_SAMPLES = 5000;

    /**
     * The earliest UTC day ("Y-m-d") whose stored median and 95 % value of the processing time are those of all its requests
     * (rollProcessingDays()), since 5.6.0. From it on a stored value is never replaced by an approximation and the update
     * 5.6.0 leaves it alone; the days before hold approximations only.
     */
    public const OPTION_TRUE_DAYS = 'fw_uptimemonitor_true_days';

    public const HOUR = 3600;
    public const DAY = 86400;

    /** the shortest interval a check counts with (a per-minute cron) */
    private const MIN_SPACING = 60;
    /**
     * checks closer than this to the one before are retries of the same run, not the target's rhythm (runs of a
     * per-minute cron start 58 to 62 s apart)
     */
    private const RETRY_SPACING = 30;
    /**
     * how far back a check can reach into a window: the newest check before it covers at most its own interval, at
     * most an hour
     */
    private const REACH = self::HOUR;
    private const TARGET_CHUNK = 50;
    /** the running days' values as views computed them, with what they depend on (processingDays()) */
    public const OPTION_DAY_MEMO = 'fw_uptimemonitor_day_memo';
    /** the columns of an hour or day row besides its hour or day */
    private const COLUMNS = ['idtarget', 'source', 'samples', 'up_samples', 'bulk_samples', 'measured_seconds', 'up_seconds', 'ms_p50',
        'ms_p95', 'ms_max', 'cert_not_after'];

    /** only the checks' hour rows of these targets ("check now" of a website) */
    public function rollCheckHours(string $fromHour, string $toHour, int $interval, array $idTargets): void
    {
        $this->rollLocal(Schema::HOUR, 'hour', self::HOUR, $fromHour, $toHour, $interval, $idTargets);
    }

    /**
     * Recomputes the local hour rows of [$fromHour, $toHour) (UTC, whole hours).
     *
     * @param int $interval seconds between expected checks, for the coverage
     */
    public function rollHours(string $fromHour, string $toHour, int $interval, int $processingTargetId): void
    {
        $this->rollLocal(Schema::HOUR, 'hour', self::HOUR, $fromHour, $toHour, $interval);
        $this->rollProcessingHours($fromHour, $toHour, $processingTargetId);
    }

    /**
     * Recomputes only the processing time's hour rows of [$fromHour, $toHour) (UTC, whole hours) from the samples, for the
     * hours between two runs: the checks' older hours must not be rolled again, today's interval would change their
     * coverage. One statement counts how often each value came and the hours come one by one (sampleCounts()), so a busy
     * tracker's samples never lie in memory together. The hours are written in the order of their time. Hours without a
     * sample keep the row they have, and so does one whose row counted more requests than there are: samples only come, and
     * Retention deletes the oldest ones, so a part of the hour is gone (an hour from before an older version's deletion, two
     * runs at once).
     */
    public function rollProcessingHours(string $fromHour, string $toHour, int $processingTargetId): void
    {
        $counted = [];
        foreach ($this->hours([$processingTargetId], $fromHour, $toHour, StateStore::LOCAL) as $row) {
            $counted[(string) $row['hour']] = (int) $row['samples'] + (int) $row['bulk_samples'];
        }
        $rows = [];
        foreach ($this->sampleCounts('sampled_at >= ? AND sampled_at < ?', [$fromHour, $toHour]) as $hour => [$counts, $bulk]) {
            [$samples, $bulk, $p50, $p95, $max] = self::hourValues($counts, $bulk);
            if ($samples + $bulk >= ($counted[$hour . ':00:00'] ?? 0)) {
                $rows[] = [$processingTargetId, $hour . ':00:00', StateStore::LOCAL, $samples, 0, $bulk, 0, 0, $p50, $p95, $max, null];
            }
        }
        $this->write(Schema::HOUR, 'hour', $rows);
    }

    /**
     * What the samples of an hour give its row.
     *
     * @param array<int, int> $counts the requests by their milliseconds, ascending
     * @return array{0: int, 1: int, 2: ?int, 3: ?int, 4: ?int} requests, bulk requests, median, 95 % value, maximum
     */
    private static function hourValues(array $counts, int $bulk): array
    {
        return [array_sum($counts), $bulk, UptimeMath::percentileOfCounts($counts, 50), UptimeMath::percentileOfCounts($counts, 95),
            array_key_last($counts)];
    }

    /**
     * How often each value was sampled, hour by hour in the order of their time.
     *
     * @param string $where condition on the samples
     * @return \Generator<string, array{0: array<int, int>, 1: int}> by hour ("Y-m-d H"): the requests by their milliseconds,
     *         ascending, and the bulk requests; only hours with a sample
     */
    private function sampleCounts(string $where, array $bind): \Generator
    {
        $statement = Db::query(
            'SELECT LEFT(sampled_at, 13) AS sampled_hour, is_bulk, IF(is_bulk = 1, 0, ms) AS sampled_ms, COUNT(*) AS requests FROM '
            . Schema::table(Schema::SAMPLE) . ' WHERE ' . $where
            . ' GROUP BY sampled_hour, is_bulk, sampled_ms ORDER BY sampled_hour, is_bulk, sampled_ms',
            $bind
        );
        $hour = null;
        $counts = [];
        $bulk = 0;
        while ($row = $statement->fetch()) {
            if ($row['sampled_hour'] !== $hour) {
                if ($hour !== null) {
                    yield $hour => [$counts, $bulk];
                }
                [$hour, $counts, $bulk] = [(string) $row['sampled_hour'], [], 0];
            }
            if ((int) $row['is_bulk']) {
                $bulk += (int) $row['requests'];
            } else {
                $counts[(int) $row['sampled_ms']] = (int) $row['requests'];
            }
        }
        if ($hour !== null) {
            yield $hour => [$counts, $bulk];
        }
    }

    /**
     * Recomputes the day rows of [$fromDay, $toDay) (UTC dates): those of the checks from the raw checks (kept 14 days),
     * external ones from Pro's hour rows, the processing time's by rollProcessingDays().
     */
    public function rollDays(string $fromDay, string $toDay, int $interval, int $processingTargetId): void
    {
        $from = $fromDay . ' 00:00:00';
        $to = $toDay . ' 00:00:00';
        $this->rollLocal(Schema::DAY, 'day', self::DAY, $from, $to, $interval);
        $this->rollExternalDays($from, $to);
        $this->rollProcessingDays($fromDay, $toDay, $processingTargetId);
    }

    /**
     * Recomputes the processing time's day rows of [$fromDay, $toDay) (UTC dates) from its hour rows and, for the median and
     * the 95 % value, from all the samples while they are still there (processingDays()). Such a true value stays when the
     * day is rolled again without them: OPTION_TRUE_DAYS names the earliest day that has one, so from that day on a stored
     * value is kept, and before it only approximations are stored, which give way. The option is set before the row is
     * written, so a true value is never stored without it, and read from the database after the samples, so two runs at
     * once (the lock was lost) only ever move it back.
     */
    public function rollProcessingDays(string $fromDay, string $toDay, int $processingTargetId): void
    {
        [$days, $true] = $this->processingDays($this->hours([$processingTargetId], $fromDay . ' 00:00:00', $toDay . ' 00:00:00', StateStore::LOCAL));
        $first = self::firstTrueDay();
        $kept = [];
        if ($first !== '') {
            foreach ($this->days([$processingTargetId], max($first, $fromDay), $toDay, StateStore::LOCAL) as $row) {
                if ($row['ms_p50'] !== null) {
                    $kept[$row['day']] = $row;
                }
            }
        }
        foreach ($days as $i => $day) {
            if (!isset($true[$day['day']]) && isset($kept[$day['day']])) {
                $days[$i]['ms_p50'] = $kept[$day['day']]['ms_p50'];
                $days[$i]['ms_p95'] = $kept[$day['day']]['ms_p95'];
            }
        }
        if ($true !== [] && ($first === '' || min($true) < $first)) {
            Option::set(self::OPTION_TRUE_DAYS, min($true));
        }
        $this->writeDays($days);
    }

    /**
     * OPTION_TRUE_DAYS as the database has it now (another run may have moved it); '' when none is noted, or the option is
     * no date (edited by hand): MySQL 8 refuses to compare a day with anything else, and the daily work would fail in
     * every run.
     */
    public static function firstTrueDay(): string
    {
        Option::clearCachedOption(self::OPTION_TRUE_DAYS);
        $day = (string) Option::get(self::OPTION_TRUE_DAYS);

        return preg_match('/^(\d{4})-(\d{2})-(\d{2})$/D', $day, $part) && checkdate((int) $part[2], (int) $part[3], (int) $part[1]) ? $day : '';
    }

    /**
     * Median and count of the processing time samples (not bulk) of the last hour, from the raw samples: the newest
     * hour row holds only the minutes since the full hour.
     *
     * @return array{samples: int, p50: ?int, p95: ?int, max: ?int}
     */
    public function processingSince(string $from): array
    {
        $table = Schema::table(Schema::SAMPLE);
        $totals = Db::fetchRow('SELECT COUNT(*) AS samples, MAX(ms) AS max_ms FROM ' . $table . ' WHERE sampled_at >= ? AND is_bulk = 0', [$from]);
        // a busy tracker samples many thousand requests an hour: the percentiles come from the newest ones
        $rows = Db::fetchAll(
            'SELECT ms FROM ' . $table . ' WHERE sampled_at >= ? AND is_bulk = 0 ORDER BY sampled_at DESC LIMIT ' . self::PERCENTILE_SAMPLES,
            [$from]
        );
        $ms = array_map('intval', array_column($rows, 'ms'));
        $count = (int) ($totals['samples'] ?? 0);

        return ['samples' => $count, 'p50' => UptimeMath::percentile($ms, 50), 'p95' => UptimeMath::percentile($ms, 95),
            'max' => $count > 0 && isset($totals['max_ms']) ? (int) $totals['max_ms'] : null];
    }

    /**
     * Median response time of one target's successful checks since $from, from the raw checks.
     */
    public function medianSince(int $idTarget, string $from): ?int
    {
        $rows = Db::fetchAll(
            'SELECT ms_total FROM ' . Schema::table(Schema::CHECK) . " WHERE idtarget = ? AND checked_at >= ? AND outcome = 'up'",
            [$idTarget, $from]
        );

        return UptimeMath::percentile(array_map('intval', array_column($rows, 'ms_total')), 50);
    }

    /**
     * Counts the time of an ended outage of the Matomo server as reachable in every stored hour and day it touches. While a
     * target is down no measured second is up, so what was measured less the target's other outages in that hour or day is
     * the time it was reachable: the checks, long deleted for most of these rows, are not needed. Never less than the row
     * has, so the call can be repeated. Of an outage that is open the time up to $now counts.
     *
     * An outage goes on while the checks pause, the measured time does not, so a pause inside another outage would be
     * taken off twice. A day therefore takes at least what its hours, corrected just before, add up to; not once they are
     * deleted. Inexact stays, and only in an hour in which another outage lies too: a pause inside that outage in the same
     * hour counts as not reachable, and up to two check intervals of an outage that ended at its last failed check
     * (because the next run could send nothing) count as reachable.
     *
     * @param string $from the outage's start (UTC)
     * @param string $to its end
     */
    public function countOutageAsUp(int $idTarget, int $idIncident, string $from, string $to, string $now): void
    {
        $first = (int) strtotime($from . ' UTC');
        $last = max($first, (int) strtotime($to . ' UTC') - 1);
        $ofItsHours = ', LEAST(CAST(r.measured_seconds AS SIGNED), COALESCE((SELECT SUM(h.up_seconds) FROM ' . Schema::table(Schema::HOUR) . ' h'
            . ' WHERE h.idtarget = r.idtarget AND h.source = r.source AND h.`hour` >= CAST(r.`day` AS DATETIME)'
            . ' AND h.`hour` < CAST(r.`day` AS DATETIME) + INTERVAL 1 DAY), 0))';
        foreach ([[Schema::HOUR, 'hour', self::HOUR, ''], [Schema::DAY, 'day', self::DAY, $ofItsHours]] as [$table, $column, $size, $atLeast]) {
            $start = "CAST(r.`$column` AS DATETIME)";
            $end = "$start + INTERVAL $size SECOND";
            $others = '(SELECT SUM(TIMESTAMPDIFF(SECOND, GREATEST(i.started_at, ' . $start . '), LEAST(COALESCE(i.ended_at, CAST(? AS DATETIME)), ' . $end . ')))'
                . ' FROM ' . Schema::table(Schema::INCIDENT) . ' i WHERE i.idtarget = r.idtarget AND i.source = r.source AND i.kind = ? AND i.idincident <> ?'
                . ' AND i.started_at < ' . $end . ' AND COALESCE(i.ended_at, CAST(? AS DATETIME)) > ' . $start . ')';
            Db::query(
                'UPDATE ' . Schema::table($table) . ' r SET r.up_seconds = GREATEST(CAST(r.up_seconds AS SIGNED),'
                . ' CAST(r.measured_seconds AS SIGNED) - COALESCE(' . $others . ', 0)' . $atLeast . ')'
                . " WHERE r.idtarget = ? AND r.source = ? AND r.`$column` >= ? AND r.`$column` <= ?",
                [$now, IncidentStore::OUTAGE, $idIncident, $now, $idTarget, StateStore::LOCAL,
                    self::grain($column, intdiv($first, $size) * $size), self::grain($column, intdiv($last, $size) * $size)]
            );
        }
    }

    /**
     * @param int[] $idTargets
     * @param string $source all|local|external
     * @return array<int, array> rows ordered by target and time
     */
    public function hours(array $idTargets, string $from, string $to, string $source = 'all'): array
    {
        return $this->read(Schema::HOUR, 'hour', $idTargets, $from, $to, $source);
    }

    /**
     * @param int[] $idTargets
     * @param string $source all|local|external
     */
    public function days(array $idTargets, string $from, string $to, string $source = 'all'): array
    {
        return $this->read(Schema::DAY, 'day', $idTargets, $from, $to, $source);
    }

    /**
     * How many hours of each UTC day count as slow for one target's processing time, by the rule of the hours shown one by
     * one (Thresholds::processingSlow()). Read from the hour rows in one query; days without a slow hour are not in it.
     *
     * @param string $fromDay the first UTC day (Y-m-d)
     * @param string $toDay the day after the last one
     * @return array<string, int> slow hours by UTC day
     */
    public function slowHoursByDay(int $idTarget, string $fromDay, string $toDay, int $limitMs): array
    {
        $rows = Db::fetchAll('SELECT DATE(`hour`) AS `day`, COUNT(*) AS `slow` FROM ' . Schema::table(Schema::HOUR)
            . ' WHERE idtarget = ? AND `hour` >= ? AND `hour` < ? AND source = ? AND samples >= ? AND ms_p50 > ? GROUP BY DATE(`hour`)',
            [$idTarget, $fromDay . ' 00:00:00', $toDay . ' 00:00:00', StateStore::LOCAL, Thresholds::SLOW_TRACKER_MIN_SAMPLES, $limitMs]);

        return array_map('intval', array_column($rows, 'slow', 'day'));
    }

    /**
     * Day rows of one target for UTC days that have no stored row yet: a day's row is written after its end (rollDays()),
     * so the running day has none, nor the day before until the first run after midnight. Made from what is measured so
     * far as rollDays() will store them: from the hour rows, those of the processing time by processingDays(), the
     * percentiles of the Matomo server's checks of an address from the raw checks, the others by daysFrom(). For the
     * processing time each day's samples are read once (500,000 in about a second): ask only for days without a row.
     *
     * @param bool $isProcessing the processing time of real tracking requests: no raw checks
     * @param string $source all|local|external
     * @return list<array<string, mixed>> rows as days() gives them
     */
    public function unstoredDays(int $idTarget, bool $isProcessing, string $fromDay, string $toDay, string $source = 'all'): array
    {
        $from = $fromDay . ' 00:00:00';
        $to = $toDay . ' 00:00:00';
        $hours = $this->hours([$idTarget], $from, $to, $source);
        if ($isProcessing) {
            return $this->processingDays($hours, true)[0];
        }
        $days = $this->daysFrom($hours);
        if (!in_array(StateStore::LOCAL, array_column($days, 'source'), true)) {
            return $days;
        }
        $ms = [];
        foreach (Db::fetchAll('SELECT checked_at, ms_total FROM ' . Schema::table(Schema::CHECK)
            . " WHERE idtarget = ? AND checked_at >= ? AND checked_at < ? AND outcome = 'up'", [$idTarget, $from, $to]) as $check) {
            $ms[substr((string) $check['checked_at'], 0, 10)][] = (int) $check['ms_total'];
        }
        foreach ($days as &$day) {
            if ($day['source'] === StateStore::LOCAL) {
                $day['ms_p50'] = UptimeMath::percentile($ms[$day['day']] ?? [], 50);
                $day['ms_p95'] = UptimeMath::percentile($ms[$day['day']] ?? [], 95);
            }
        }
        unset($day);

        return $days;
    }

    /**
     * The processing time's days of [$fromDay, $toDay) (UTC dates) from their hour rows alone, the values weighted by the
     * hours' requests: what the update 5.6.0 gives the days stored before it.
     *
     * @return list<array<string, mixed>> rows as days() gives them
     */
    public function approximatedProcessingDays(int $processingTargetId, string $fromDay, string $toDay): array
    {
        return $this->daysFrom($this->hours([$processingTargetId], $fromDay . ' 00:00:00', $toDay . ' 00:00:00', StateStore::LOCAL), true);
    }

    /**
     * The start of the first hour in which any of the targets was measured, at any time (UTC, "Y-m-d H:i:s"): from the
     * hour rows (kept 90 days), else the first UTC day of the day rows (kept 400 days) at 00:00; null when never. One
     * MIN per table over the primary key's leading columns (idtarget, then the hour or day).
     *
     * @param int[] $idTargets
     * @param string $source all|local|external
     */
    public function firstMeasured(array $idTargets, string $source = 'all'): ?string
    {
        if ($idTargets === []) {
            return null;
        }
        $first = [];
        foreach ([Schema::HOUR => 'hour', Schema::DAY => 'day'] as $table => $column) {
            $sql = "SELECT MIN(`$column`) FROM " . Schema::table($table) . ' WHERE idtarget IN (' . Sql::placeholders($idTargets) . ')'
                . ' AND measured_seconds > 0';
            $bind = $idTargets;
            if ($source !== 'all') {
                $sql .= ' AND source = ?';
                $bind[] = $source;
            }
            $value = Db::fetchOne($sql, $bind);
            $first[$column] = $value === null || $value === false ? null : (string) $value;
        }
        $hour = $first['hour'];
        $day = $first['day'] !== null ? substr($first['day'], 0, 10) : null;
        // the hour is exact; when the hours of the first day are gone (older than 90 days), the UTC day
        if ($hour !== null && ($day === null || substr($hour, 0, 10) <= $day)) {
            return $hour;
        }

        return $day !== null ? $day . ' 00:00:00' : null;
    }

    /**
     * The end of the latest hour in which any of the targets was measured (UTC, "Y-m-d H:i:s"): that hour's start and what
     * was measured of it, as IncidentStore::closeOpen() reads it; null without such an hour (they are kept 90 days). Where
     * the measuring began in that very hour, its end: measuredSince() counts back from there.
     * Where that source never measured, as on most installations for results from outside, it reads few rows: the day
     * rows name the day from which the hours are read. A day has its row once it is over and summed, so without one
     * only the hours of yesterday and today are read.
     *
     * @param int[] $idTargets
     * @param string $source local|external
     * @param int $now unix time
     */
    public function lastMeasured(array $idTargets, string $source, int $now): ?string
    {
        if ($idTargets === []) {
            return null;
        }
        $where = ' WHERE idtarget IN (' . Sql::placeholders($idTargets) . ') AND measured_seconds > 0 AND source = ? AND ';
        $bind = array_merge(array_values($idTargets), [$source]);
        $days = Db::fetchRow('SELECT MIN(`day`) AS `first`, MAX(`day`) AS `last` FROM ' . Schema::table(Schema::DAY) . $where . '`day` >= ?',
            array_merge($bind, [gmdate('Y-m-d', $now - Retention::HOUR_DAYS * self::DAY)]));
        $from = !empty($days['last']) ? substr((string) $days['last'], 0, 10) : gmdate('Y-m-d', $now - self::DAY);
        $value = Db::fetchOne('SELECT MAX(DATE_ADD(`hour`, INTERVAL LEAST(3600, measured_seconds) SECOND)) FROM ' . Schema::table(Schema::HOUR)
            . $where . '`hour` >= ?', array_merge($bind, [$from . ' 00:00:00']));
        if (!$value) {
            return null;
        }
        $hour = intdiv((int) strtotime($value . ' UTC') - 1, self::HOUR) * self::HOUR;
        $began = !empty($days['first']) && $days['first'] < gmdate('Y-m-d', $hour) ? null : $this->firstMeasured($idTargets, $source);

        return $began === gmdate('Y-m-d H:i:s', $hour) ? gmdate('Y-m-d H:i:s', min($hour + self::HOUR, $now)) : (string) $value;
    }

    /**
     * When the measuring of these targets began (unix time), from the start of their first hour or day (firstMeasured()):
     * the first check that measured one of them. Once the checks are deleted, and for results from outside, that hour (or
     * UTC day) less what was measured of it: a check stands for the time after it, so the time before the first is missing.
     *
     * @param int[] $idTargets
     * @param string $source all|local|external
     */
    public function measuredSince(array $idTargets, string $source, string $first, int $now): int
    {
        $from = (int) strtotime($first . ' UTC');
        $check = $source === StateStore::EXTERNAL ? null
            : (new CheckStore())->firstMeasuring($idTargets, $first, gmdate('Y-m-d H:i:s', $from + self::HOUR));
        if ($check !== null) {
            return (int) strtotime($check . ' UTC');
        }
        foreach ([[Schema::HOUR, 'hour', self::HOUR], [Schema::DAY, 'day', self::DAY]] as [$table, $column, $size]) {
            $sql = 'SELECT MAX(measured_seconds) FROM ' . Schema::table($table) . ' WHERE idtarget IN (' . Sql::placeholders($idTargets) . ')'
                . " AND `$column` = ?";
            $bind = array_merge(array_values($idTargets), [self::grain($column, $from)]);
            if ($source !== 'all') {
                $sql .= ' AND source = ?';
                $bind[] = $source;
            }
            $measured = (int) Db::fetchOne($sql, $bind);
            if ($measured > 0) {
                return max($from, min($from + $size, $now) - $measured);
            }
        }

        return $from;
    }

    /**
     * Writes external rows (Pro); local rows are refused by the caller.
     */
    public function upsertHours(array $rows): void
    {
        $values = [];
        foreach ($rows as $row) {
            $values[] = [$row['idtarget'], $row['hour'], $row['source'], $row['samples'], $row['up_samples'], 0,
                $row['measured_seconds'], $row['up_seconds'], $row['ms_p50'], $row['ms_p95'], $row['ms_max'], $row['cert_not_after']];
        }
        $this->write(Schema::HOUR, 'hour', $values);
    }

    /** the rows of the checks; the processing time's come from the samples (hours) and from its hour rows (days) */
    private function rollLocal(string $table, string $column, int $size, string $from, string $to, int $interval, ?array $only = null): void
    {
        $fromTs = (int) strtotime($from . ' UTC');
        $toTs = (int) strtotime($to . ' UTC');

        // in chunks of targets, each chunk's rows written at once; the checks are read one target at a time: a day of
        // per-minute checks of many targets would not fit into memory together
        $checkStore = new CheckStore();
        // a target checked hourly by a per-minute cron's rotation is found by its check before the window, also when
        // none falls into the window
        $ids = $checkStore->targetsBetween(gmdate('Y-m-d H:i:s', $fromTs - max(2 * $interval, self::REACH)), $to, $only);
        foreach (array_chunk($ids, self::TARGET_CHUNK) as $chunk) {
            // the window's checks and each target's last ones before it: they reach into the window, and their spacing
            // tells how often the target was checked
            $before = $checkStore->lastBefore($chunk, $from);
            $rows = [];
            foreach ($checkStore->eachTarget($from, $to, $chunk) as $idTarget => $checks) {
                array_push($rows, ...$this->localRows([$idTarget => array_merge($before[$idTarget] ?? [], $checks)], $column, $size,
                    $fromTs, $toTs, $interval));
                unset($before[$idTarget]);
            }
            // targets with checks only before the window, which reach into it
            foreach ($before as $idTarget => $checks) {
                array_push($rows, ...$this->localRows([$idTarget => $checks], $column, $size, $fromTs, $toTs, $interval));
            }
            $this->write($table, $column, $rows);
        }
    }

    /**
     * @param array<int, list<array>> $byTarget raw checks by target
     */
    private function localRows(array $byTarget, string $column, int $size, int $fromTs, int $toTs, int $interval): array
    {
        $rows = [];
        foreach ($byTarget as $idTarget => $checks) {
            $samples = [];
            $times = [];
            foreach ($checks as $k => $check) {
                $times[$k] = (int) strtotime($check['checked_at'] . ' UTC');
            }
            // each check counts with the interval of the run it ran in (checks stored before 5.12.0 have none: the
            // rolling run's), or with its spacing to the check before when its target was checked less often (the
            // runs rotate targets, a slower cron is noted after a while); a retry within half a minute is no
            // spacing; 60 s to an hour
            $before = -1;
            $rhythm = [];
            foreach ($checks as $k => $check) {
                while ($before + 1 < $k && $times[$before + 1] <= $times[$k] - self::RETRY_SPACING) {
                    $before++;
                }
                $spacing = $before >= 0 && $times[$before] <= $times[$k] - self::RETRY_SPACING ? $times[$k] - $times[$before] : 0;
                $own = max(self::MIN_SPACING, min(self::HOUR, max($check['run_interval'] ?? $interval, $spacing)));
                $rhythm[$k] = $own;
                // an extra check shortly after another ("Check now" after a rotated hourly one) counts at least with
                // what the check before it still had to go by its own rhythm, so the rest of that interval stays
                // measured; only its own rhythm, never a reach it inherited itself, so a reach does not pass on from
                // check to check (after a pause of the cron, the next pause would count as measured)
                if ($k > 0) {
                    $own = max($own, min(self::HOUR, $rhythm[$k - 1] - ($times[$k] - $times[$k - 1])));
                }
                if ($check['outcome'] !== Outcome::NOT_CHECKABLE) {
                    $samples[] = [$times[$k], $check['outcome'] === Outcome::UP, $own];
                }
            }
            for ($start = $fromTs; $start < $toTs; $start += $size) {
                $end = $start + $size;
                $count = 0;
                $ups = 0;
                $ms = [];
                $cert = null;
                foreach ($checks as $k => $check) {
                    if ($times[$k] < $start || $times[$k] >= $end) {
                        continue;
                    }
                    $count++;
                    if ($check['outcome'] === Outcome::UP) {
                        $ups++;
                        $ms[] = $check['ms_total'];
                    }
                    $cert = $check['cert_not_after'] ?? $cert;
                }
                $coverage = UptimeMath::coverage($samples, $interval, $start, $end);
                if ($count === 0 && $coverage['measured'] === 0) {
                    continue;
                }
                $rows[] = [$idTarget, self::grain($column, $start), StateStore::LOCAL, $count, $ups, 0,
                    $coverage['measured'], $coverage['up'], UptimeMath::percentile($ms, 50), UptimeMath::percentile($ms, 95),
                    $ms ? max($ms) : null, $cert];
            }
        }

        return $rows;
    }

    /**
     * Day rows of the processing time, the one rule of the stored days and of the running day: samples, sums and maximum
     * from the hour rows; the median and the 95 % value of all the day's requests while their samples are all still there
     * (countedSamples()), else of the hours' values weighted by their requests (daysFrom()), an approximation.
     *
     * @param array[] $hours hour rows of the processing time in the order of their time
     * @return array{0: list<array<string, mixed>>, 1: array<string, string>} the day rows; the days ("Y-m-d") with a true value
     */
    private function processingDays(array $hours, bool $remember = false): array
    {
        $byDay = [];
        foreach ($hours as $row) {
            $byDay[substr((string) $row['hour'], 0, 10)][] = $row;
        }
        $days = $this->daysFrom($hours, true);
        $true = [];
        // views: the running day's values are those of the samples the hour rows counted, which change only when a run
        // writes the hours: remembered by the rows (and the day's first sample, which goes when Retention deletes), so a
        // view reads the day's samples once after each run, not every time
        $memo = $remember ? self::dayMemo() : null;
        $changed = false;
        foreach ($days as $i => $day) {
            $hit = false;
            $values = null;
            $key = '';
            if ($memo !== null) {
                $key = self::dayKey($day['day'], $byDay[$day['day']]);
                if (isset($memo[$day['day']]['key']) && $memo[$day['day']]['key'] === $key) {
                    [$hit, $values] = [true, $memo[$day['day']]['values'] ?? null];
                }
            }
            if (!$hit) {
                $counts = $this->countedSamples($byDay[$day['day']]);
                $values = $counts !== null && $counts !== []
                    ? [UptimeMath::percentileOfCounts($counts, 50), UptimeMath::percentileOfCounts($counts, 95)] : null;
                if ($memo !== null) {
                    $memo[$day['day']] = ['key' => $key, 'values' => $values];
                    $changed = true;
                }
            }
            if (is_array($values) && count($values) === 2) {
                [$days[$i]['ms_p50'], $days[$i]['ms_p95']] = $values;
                $true[$day['day']] = $day['day'];
            }
        }
        if ($changed) {
            self::rememberDays($memo);
        }

        return [$days, $true];
    }

    /** the remembered values of the days views computed (processingDays()), by day; [] when none or unreadable */
    private static function dayMemo(): array
    {
        try {
            $memo = json_decode((string) Option::get(self::OPTION_DAY_MEMO), true);
        } catch (\Throwable $e) {
            return [];
        }

        return is_array($memo) ? $memo : [];
    }

    /** keeps the three latest days; a failed write only costs the next view a new read */
    private static function rememberDays(array $memo): void
    {
        ksort($memo, SORT_STRING);
        $memo = array_slice($memo, -3, null, true);
        try {
            Option::set(self::OPTION_DAY_MEMO, (string) json_encode($memo));
        } catch (\Throwable $e) {
            // the values are read again
        }
    }

    /** what the day's values depend on: its hour rows as the runs wrote them, and its first sample still there */
    private static function dayKey(string $day, array $hours): string
    {
        $rows = array_map(static fn(array $row): array => [(string) $row['hour'], (int) $row['samples'], (int) $row['bulk_samples'],
            $row['ms_p50'], $row['ms_p95'], $row['ms_max']], $hours);
        $first = Db::fetchOne('SELECT idsample FROM ' . Schema::table(Schema::SAMPLE) . ' WHERE sampled_at >= ? AND sampled_at < ? ORDER BY sampled_at LIMIT 1',
            [$day . ' 00:00:00', gmdate('Y-m-d H:i:s', (int) strtotime($day . ' 00:00:00 UTC') + 86400)]);

        return md5((string) json_encode([$rows, (int) $first]));
    }

    /**
     * How often each value was sampled on a day, when the samples its hour rows have counted are all still there, else null.
     * Every hour is compared with all that its row says (hourValues()): Retention deletes the oldest samples, so a sum over
     * the day could be made up by an hour that was counted only in part, and the number of an hour by requests that came
     * later. Samples go on while the day runs (and a tracker may store one late): of the last hour with a row only those
     * count that were there when its row was written, the first ones by their id, so the values are those of the requests
     * the row counts. One statement, at most a row for each hour and value: a day of 500,000 samples took about a second
     * and 1 MB, LIMIT 1 OFFSET n on the day twice as long.
     *
     * @param array[] $hours the hour rows of one UTC day in the order of their time, at least one
     * @return array<int, int>|null the requests by their milliseconds, ascending
     */
    private function countedSamples(array $hours): ?array
    {
        $last = $hours[count($hours) - 1];
        $end = gmdate('Y-m-d H:i:s', (int) strtotime($last['hour'] . ' UTC') + self::HOUR);
        $where = 'sampled_at >= ? AND sampled_at < ?';
        $bind = [substr((string) $last['hour'], 0, 10) . ' 00:00:00', $end];
        // the first sample its row has not counted; "+ 0": sort the hour's entries of the index, never walk the whole table
        // in the order of its primary key
        $next = Db::fetchOne('SELECT idsample FROM ' . Schema::table(Schema::SAMPLE) . ' WHERE sampled_at >= ? AND sampled_at < ?'
            . ' ORDER BY idsample + 0 LIMIT 1 OFFSET ' . ((int) $last['samples'] + (int) $last['bulk_samples']), [$last['hour'], $end]);
        if ($next) {
            $where .= ' AND (sampled_at < ? OR idsample < ?)';
            array_push($bind, $last['hour'], (int) $next);
        }
        $rows = [];
        foreach ($hours as $row) {
            $rows[substr((string) $row['hour'], 0, 13)] = [(int) $row['samples'], (int) $row['bulk_samples'],
                ...array_map(static fn($ms): ?int => $ms === null ? null : (int) $ms, [$row['ms_p50'], $row['ms_p95'], $row['ms_max']])];
        }
        $day = [];
        $complete = true;
        foreach ($this->sampleCounts($where, $bind) as $hour => [$counts, $bulk]) {
            $complete = $complete && ($rows[$hour] ?? null) === self::hourValues($counts, $bulk);
            unset($rows[$hour]);
            foreach ($complete ? $counts : [] as $ms => $requests) {
                $day[$ms] = ($day[$ms] ?? 0) + $requests;
            }
        }
        // the hours that have no sample any more: complete when their rows counted none
        foreach ($rows as $counted) {
            $complete = $complete && $counted[0] + $counted[1] === 0;
        }
        ksort($day);

        return $complete ? $day : null;
    }

    /**
     * Recomputes the external day rows of these UTC days from the hour rows (Pro wrote hours of days that were already
     * summed, e.g. after Matomo was down). One read for all days; contiguous days are read as one range.
     *
     * @param string[] $days UTC dates "Y-m-d"
     * @param int[] $idTargets only these targets; empty: every target
     */
    public function rollExternalDaysFor(array $days, array $idTargets = []): void
    {
        $days = array_values(array_unique(array_filter($days, static fn($d): bool => is_string($d)
            && preg_match('/^\d{4}-\d{2}-\d{2}$/', $d) === 1)));
        if ($days === []) {
            return;
        }
        sort($days, SORT_STRING);
        $ranges = [];
        foreach ($days as $day) {
            $from = (int) strtotime($day . ' 00:00:00 UTC');
            $last = count($ranges) - 1;
            if ($last >= 0 && $ranges[$last][1] === $from) {
                $ranges[$last][1] = $from + self::DAY;
            } else {
                $ranges[] = [$from, $from + self::DAY];
            }
        }
        $where = [];
        $bind = [StateStore::EXTERNAL];
        foreach ($ranges as [$from, $to]) {
            $where[] = '(hour >= ? AND hour < ?)';
            $bind[] = gmdate('Y-m-d H:i:s', $from);
            $bind[] = gmdate('Y-m-d H:i:s', $to);
        }
        $targets = '';
        if ($idTargets !== []) {
            $idTargets = array_values(array_unique(array_map('intval', $idTargets)));
            $targets = ' AND idtarget IN (' . Sql::placeholders($idTargets) . ')';
            $bind = array_merge($bind, $idTargets);
        }
        $this->sumExternalDays('source = ? AND (' . implode(' OR ', $where) . ')' . $targets, $bind);
    }

    private function rollExternalDays(string $from, string $to): void
    {
        $this->sumExternalDays('source = ? AND hour >= ? AND hour < ?', [StateStore::EXTERNAL, $from, $to]);
    }

    /**
     * Sums external hour rows into day rows (UTC days).
     *
     * @param string $where condition on the hour table, starting with the source
     */
    private function sumExternalDays(string $where, array $bind): void
    {
        $this->writeDays($this->daysFrom(Db::fetchAll('SELECT ' . implode(', ', self::COLUMNS) . ', hour FROM ' . Schema::table(Schema::HOUR)
            . ' WHERE ' . $where . ' ORDER BY idtarget, hour', $bind)));
    }

    /**
     * Day rows (UTC days) from hour rows: sums, the median of the hours' medians, the 95th percentile of the hours' ones,
     * the maximum, the last certificate. The one rule of the stored and the running days of results from outside, and what
     * the days of the processing time start from (processingDays()).
     *
     * @param array[] $rows hour rows in the order of their time
     * @param bool $weighted an hour counts as often as it has samples (the requests its values are made of), not once
     * @return list<array<string, mixed>> day rows as read() gives them
     */
    private function daysFrom(array $rows, bool $weighted = false): array
    {
        $days = [];
        $values = ['ms_p50' => [], 'ms_p95' => []];
        foreach ($rows as $row) {
            $day = substr((string) $row['hour'], 0, 10);
            $key = $row['idtarget'] . '|' . $row['source'] . '|' . $day;
            $d = $days[$key] ?? ['idtarget' => (int) $row['idtarget'], 'day' => $day, 'source' => (string) $row['source'], 'samples' => 0,
                'up_samples' => 0, 'bulk_samples' => 0, 'measured_seconds' => 0, 'up_seconds' => 0, 'ms_p50' => null, 'ms_p95' => null,
                'ms_max' => null, 'cert_not_after' => null];
            foreach (['samples', 'up_samples', 'bulk_samples', 'measured_seconds', 'up_seconds'] as $sum) {
                $d[$sum] += (int) $row[$sum];
            }
            foreach (['ms_p50', 'ms_p95'] as $column) {
                if ($row[$column] !== null) {
                    $ms = (int) $row[$column];
                    $values[$column][$key][$ms] = ($values[$column][$key][$ms] ?? 0) + ($weighted ? (int) $row['samples'] : 1);
                }
            }
            if ($row['ms_max'] !== null) {
                $d['ms_max'] = max((int) $d['ms_max'], (int) $row['ms_max']);
            }
            $d['cert_not_after'] = $row['cert_not_after'] ?? $d['cert_not_after'];
            $days[$key] = $d;
        }
        foreach (array_keys($days) as $key) {
            foreach (['ms_p50' => 50, 'ms_p95' => 95] as $column => $p) {
                $counts = $values[$column][$key] ?? [];
                ksort($counts);
                $days[$key][$column] = UptimeMath::percentileOfCounts($counts, $p);
            }
        }

        return array_values($days);
    }

    /** @param list<array<string, mixed>> $days daysFrom() */
    private function writeDays(array $days): void
    {
        $this->write(Schema::DAY, 'day', array_map(static function (array $d): array {
            return [$d['idtarget'], $d['day'], $d['source'], $d['samples'], $d['up_samples'], $d['bulk_samples'], $d['measured_seconds'],
                $d['up_seconds'], $d['ms_p50'], $d['ms_p95'], $d['ms_max'], $d['cert_not_after']];
        }, $days));
    }

    private function write(string $table, string $column, array $rows): void
    {
        Sql::insertRows(
            Schema::table($table),
            ['idtarget', $column, 'source', 'samples', 'up_samples', 'bulk_samples', 'measured_seconds', 'up_seconds', 'ms_p50', 'ms_p95', 'ms_max', 'cert_not_after'],
            $rows,
            'samples = VALUES(samples), up_samples = VALUES(up_samples), bulk_samples = VALUES(bulk_samples),'
            . ' measured_seconds = VALUES(measured_seconds), up_seconds = VALUES(up_seconds), ms_p50 = VALUES(ms_p50),'
            . ' ms_p95 = VALUES(ms_p95), ms_max = VALUES(ms_max), cert_not_after = VALUES(cert_not_after)'
        );
    }

    private function read(string $table, string $column, array $idTargets, string $from, string $to, string $source): array
    {
        if ($idTargets === []) {
            return [];
        }
        $sql = 'SELECT * FROM ' . Schema::table($table) . ' WHERE idtarget IN (' . Sql::placeholders($idTargets) . ')'
            . " AND `$column` >= ? AND `$column` < ?";
        $bind = array_merge($idTargets, [$from, $to]);
        if ($source !== 'all') {
            $sql .= ' AND source = ?';
            $bind[] = $source;
        }

        return Db::fetchAll($sql . " ORDER BY idtarget, `$column`", $bind);
    }

    private static function grain(string $column, int $start): string
    {
        return $column === 'hour' ? gmdate('Y-m-d H:i:s', $start) : gmdate('Y-m-d', $start);
    }
}
