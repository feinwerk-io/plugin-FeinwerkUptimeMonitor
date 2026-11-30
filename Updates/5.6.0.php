<?php

/**
 * Matomo - free/libre analytics platform
 *
 * @link    https://matomo.org
 * @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later
 */

namespace Piwik\Plugins\FeinwerkUptimeMonitor;

use Piwik\Common;
use Piwik\Db;
use Piwik\DbHelper;
use Piwik\Plugins\FeinwerkUptimeMonitor\Check\Kind;
use Piwik\Plugins\FeinwerkUptimeMonitor\Store\Retention;
use Piwik\Plugins\FeinwerkUptimeMonitor\Store\RollupStore;
use Piwik\Plugins\FeinwerkUptimeMonitor\Store\Schema;
use Piwik\Plugins\FeinwerkUptimeMonitor\Store\StateStore;
use Piwik\Updater;
use Piwik\Updater\Migration\Factory as MigrationFactory;
use Piwik\Updates as PiwikUpdates;

/**
 * 5.6.0: a day's median and 95 % value of the tracker's processing time are those of all its requests (Peter, 2026-11-29,
 * 1b). The rows stored before hold the median of the hours' medians, in which a night hour with two requests counts as much
 * as a busy one: they are computed once anew from their hour rows, weighted by the hours' requests (an approximation, the
 * samples are kept two days). Plain SQL, one statement for up to 31 days, only the plugin's own day table (no log table,
 * so no major update).
 *
 * - Only days whose hour rows are all there: at most 90 days old and at least as many requests in the hours as in the row.
 * - Never a true value: a run of 5.6.0 that comes before the update notes the earliest day it stored one for
 *   (RollupStore::OPTION_TRUE_DAYS); those days are left out here, and each statement asks for the option again, so one
 *   that is copied and run later is safe too. It also changes a row only while that has the requests it was computed for.
 * - No migration when nothing would change (run again, no tables, nothing measured yet).
 */
class Updates_5_6_0 extends PiwikUpdates
{
    /** days per statement */
    private const CHUNK = 31;

    /** @var MigrationFactory */
    private $migration;

    public function __construct(MigrationFactory $factory)
    {
        $this->migration = $factory;
    }

    public function getMigrations(Updater $updater)
    {
        $idTarget = $this->processingTarget();
        if ($idTarget === null) {
            return [];
        }
        $now = $this->now();
        // the first day whose hours are all still kept, up to the first true value, else up to today
        $first = gmdate('Y-m-d', $now - Retention::HOUR_DAYS * RollupStore::DAY + RollupStore::DAY - 1);
        $end = gmdate('Y-m-d', $now + RollupStore::DAY);
        $true = RollupStore::firstTrueDay();
        if ($true !== '' && $true < $end) {
            $end = $true;
        }
        $migrations = [];
        for ($from = $first; $from < $end; $from = $to) {
            $to = min($end, gmdate('Y-m-d', (int) strtotime($from . ' UTC') + self::CHUNK * RollupStore::DAY));
            $changes = $this->changes($idTarget, $from, $to);
            if ($changes !== []) {
                $migrations[] = $this->migration->db->sql($this->sql($idTarget, $changes));
            }
        }

        return $migrations;
    }

    public function doUpdate(Updater $updater)
    {
        $updater->executeMigrations(__FILE__, $this->getMigrations($updater));
    }

    protected function now(): int
    {
        return time();
    }

    /** the processing time's target; null without the plugin's tables or before the first run */
    private function processingTarget(): ?int
    {
        foreach ([Schema::TARGET, Schema::HOUR, Schema::DAY] as $table) {
            if (!DbHelper::tableExists(Schema::table($table))) {
                return null;
            }
        }
        $id = Db::fetchOne('SELECT idtarget FROM ' . Schema::table(Schema::TARGET) . ' WHERE idsite = 0 AND target_key = ?', [Kind::PROCESSING]);

        return $id ? (int) $id : null;
    }

    /**
     * @return array<string, array{0: int, 1: int, 2: int, 3: int}> by day: requests and bulk requests of the row, new median and 95 % value
     */
    private function changes(int $idTarget, string $from, string $to): array
    {
        $rollups = new RollupStore();
        $hours = [];
        foreach ($rollups->approximatedProcessingDays($idTarget, $from, $to) as $day) {
            $hours[$day['day']] = $day;
        }
        $changes = [];
        foreach ($rollups->days([$idTarget], $from, $to, StateStore::LOCAL) as $row) {
            $new = $hours[$row['day']] ?? null;
            if ($new !== null && $new['ms_p50'] !== null && $new['samples'] >= (int) $row['samples'] && $new['bulk_samples'] >= (int) $row['bulk_samples']
                && [(string) $row['ms_p50'], (string) $row['ms_p95']] !== [(string) $new['ms_p50'], (string) $new['ms_p95']]
            ) {
                $changes[(string) $row['day']] = [(int) $row['samples'], (int) $row['bulk_samples'], (int) $new['ms_p50'], (int) $new['ms_p95']];
            }
        }

        return $changes;
    }

    /** @param array<string, array{0: int, 1: int, 2: int, 3: int}> $changes changes() */
    private function sql(int $idTarget, array $changes): string
    {
        $p50 = $p95 = $rows = [];
        foreach ($changes as $day => [$samples, $bulk, $median, $high]) {
            $p50[] = "WHEN '$day' THEN $median";
            $p95[] = "WHEN '$day' THEN $high";
            $rows[] = "('$day', $samples, $bulk)";
        }

        // the names in backticks: without a table prefix "option" is a reserved word of MySQL
        return 'UPDATE `' . Schema::table(Schema::DAY) . '`'
            . ' SET ms_p50 = CASE `day` ' . implode(' ', $p50) . ' ELSE ms_p50 END, ms_p95 = CASE `day` ' . implode(' ', $p95) . ' ELSE ms_p95 END'
            . " WHERE idtarget = $idTarget AND source = '" . StateStore::LOCAL . "' AND (`day`, samples, bulk_samples) IN (" . implode(', ', $rows) . ')'
            . ' AND NOT EXISTS (SELECT 1 FROM `' . Common::prefixTable('option') . "` WHERE option_name = '" . RollupStore::OPTION_TRUE_DAYS . "'"
            . " AND option_value <= DATE_FORMAT(`day`, '%Y-%m-%d'))";
    }
}
