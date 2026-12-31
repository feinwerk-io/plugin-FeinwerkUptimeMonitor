<?php

/**
 * Matomo - free/libre analytics platform
 *
 * @link    https://matomo.org
 * @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later
 */

namespace Piwik\Plugins\FeinwerkUptimeMonitor\Store;

use Piwik\Common;
use Piwik\Db;
use Piwik\DbHelper;

/**
 * The plugin's own tables. Times are UTC.
 */
final class Schema
{
    public const TARGET = 'fw_uptimemonitor_target';
    public const CHECK = 'fw_uptimemonitor_check';
    public const STATE = 'fw_uptimemonitor_state';
    public const HOUR = 'fw_uptimemonitor_hour';
    public const DAY = 'fw_uptimemonitor_day';
    public const INCIDENT = 'fw_uptimemonitor_incident';
    public const SAMPLE = 'fw_uptimemonitor_tracker_sample';

    /**
     * @return string[] unprefixed table names
     */
    public static function tables(): array
    {
        return [self::TARGET, self::CHECK, self::STATE, self::HOUR, self::DAY, self::INCIDENT, self::SAMPLE];
    }

    public static function table(string $name): string
    {
        return Common::prefixTable($name);
    }

    // without types of their own: Matomo 5 also uninstalls the plugin with an older PHP, and that has to be able to read this file
    /** @var bool|null whether the checks table has the run interval column, asked once per request */
    private static $runInterval = null;
    /** @var bool|null */
    private static $openAtEnd = null;

    /**
     * Whether the checks table has the column with each check's run interval (since 5.12.0; the update adds it). Until
     * the update ran, the checks are stored and read without it, as before.
     *
     * @param bool $fresh ask the database again (after the column was added or dropped)
     */
    public static function hasRunInterval(bool $fresh = false): bool
    {
        if ($fresh || self::$runInterval === null) {
            // no placeholder: Matomo's MYSQLI adapter prepares every statement on the server, where SHOW ... LIKE ? fails
            self::$runInterval = array_key_exists('run_interval', DbHelper::getTableColumns(self::table(self::CHECK)));
        }

        return self::$runInterval;
    }

    /**
     * Whether the table of outages has the column that marks one from outside that was still open when its checks ended
     * (since 5.21.0; the update adds it). Until the update ran, outages are stored and read without it, as before.
     *
     * @param bool $fresh ask the database again (after the column was added or dropped)
     */
    public static function hasOpenAtEnd(bool $fresh = false): bool
    {
        if ($fresh || self::$openAtEnd === null) {
            self::$openAtEnd = array_key_exists('open_at_end', DbHelper::getTableColumns(self::table(self::INCIDENT)));
        }

        return self::$openAtEnd;
    }

    /**
     * Whether the samples' index holds the bulk flag and the milliseconds too: the reads of the processing time then
     * need no row of the table (older installs have the time only)
     */
    public static function sampleIndexCovers(): bool
    {
        return self::sampleIndexColumns() === ['sampled_at', 'is_bulk', 'ms'];
    }

    /**
     * The columns of the samples' index "sampled_at" in their order ([] without it). SHOW INDEX names the table as
     * Matomo does (no comparison of table names, which differ in case with lower_case_table_names), and has no
     * placeholder (Matomo's MYSQLI adapter prepares every statement on the server).
     *
     * @return string[]
     */
    private static function sampleIndexColumns(): array
    {
        $columns = [];
        foreach (Db::fetchAll('SHOW INDEX FROM `' . self::table(self::SAMPLE) . '`') as $row) {
            if (strtolower((string) ($row['Key_name'] ?? '')) === 'sampled_at') {
                $columns[(int) ($row['Seq_in_index'] ?? 0)] = (string) $row['Column_name'];
            }
        }
        ksort($columns);

        return array_values($columns);
    }

    /** the statement that widens the samples' index of an older install (adds it where it is missing) */
    public static function widenSampleIndexSql(): string
    {
        return 'ALTER TABLE `' . self::table(self::SAMPLE) . '` ' . (self::sampleIndexColumns() === [] ? '' : 'DROP INDEX `sampled_at`, ')
            . 'ADD INDEX `sampled_at` (`sampled_at`, `is_bulk`, `ms`)';
    }

    public static function create(): void
    {
        DbHelper::createTable(self::TARGET, '
            `idtarget` INT UNSIGNED NOT NULL AUTO_INCREMENT,
            `idsite` INT UNSIGNED NOT NULL,
            `target_key` VARCHAR(40) NOT NULL,
            `kind` VARCHAR(16) NOT NULL,
            `url` VARCHAR(2048) NOT NULL,
            `url_source` VARCHAR(10) NOT NULL,
            `enabled` TINYINT(1) NOT NULL DEFAULT 1,
            `extra` TEXT NULL,
            `detected_at` DATETIME NULL,
            `first_up_at` DATETIME NULL,
            `last_checked_at` DATETIME NULL,
            `retired_at` DATETIME NULL,
            `created` DATETIME NOT NULL,
            `updated` DATETIME NOT NULL,
            PRIMARY KEY (`idtarget`),
            UNIQUE KEY `site_key` (`idsite`, `target_key`)
        ');
        DbHelper::createTable(self::CHECK, '
            `idcheck` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
            `idtarget` INT UNSIGNED NOT NULL,
            `checked_at` DATETIME NOT NULL,
            `outcome` VARCHAR(16) NOT NULL,
            `error` VARCHAR(20) NULL,
            `note` VARCHAR(20) NULL,
            `status` SMALLINT UNSIGNED NULL,
            `ms_dns` INT UNSIGNED NOT NULL DEFAULT 0,
            `ms_connect` INT UNSIGNED NOT NULL DEFAULT 0,
            `ms_tls` INT UNSIGNED NOT NULL DEFAULT 0,
            `ms_ttfb` INT UNSIGNED NOT NULL DEFAULT 0,
            `ms_total` INT UNSIGNED NOT NULL DEFAULT 0,
            `cert_not_after` DATE NULL,
            `run_interval` SMALLINT UNSIGNED NULL,
            PRIMARY KEY (`idcheck`),
            KEY `target_time` (`idtarget`, `checked_at`),
            KEY `checked_at` (`checked_at`)
        ');
        // a checks table from before 5.12.0 (the plugin activated again over its old tables)
        if (!self::hasRunInterval(true)) {
            Db::exec('ALTER TABLE `' . self::table(self::CHECK) . '` ADD COLUMN `run_interval` SMALLINT UNSIGNED NULL');
            self::hasRunInterval(true);
        }
        DbHelper::createTable(self::STATE, '
            `idtarget` INT UNSIGNED NOT NULL,
            `source` VARCHAR(10) NOT NULL,
            `outcome` VARCHAR(16) NOT NULL,
            `error` VARCHAR(20) NULL,
            `note` VARCHAR(20) NULL,
            `status` SMALLINT UNSIGNED NULL,
            `ms_total` INT UNSIGNED NULL,
            `cert_not_after` DATE NULL,
            `checked_at` DATETIME NOT NULL,
            PRIMARY KEY (`idtarget`, `source`)
        ');
        foreach ([self::HOUR => '`hour` DATETIME NOT NULL', self::DAY => '`day` DATE NOT NULL'] as $table => $grain) {
            $column = $table === self::HOUR ? 'hour' : 'day';
            DbHelper::createTable($table, '
                `idtarget` INT UNSIGNED NOT NULL,
                ' . $grain . ',
                `source` VARCHAR(10) NOT NULL,
                `samples` INT UNSIGNED NOT NULL DEFAULT 0,
                `up_samples` INT UNSIGNED NOT NULL DEFAULT 0,
                `bulk_samples` INT UNSIGNED NOT NULL DEFAULT 0,
                `measured_seconds` INT UNSIGNED NOT NULL DEFAULT 0,
                `up_seconds` INT UNSIGNED NOT NULL DEFAULT 0,
                `ms_p50` INT UNSIGNED NULL,
                `ms_p95` INT UNSIGNED NULL,
                `ms_max` INT UNSIGNED NULL,
                `cert_not_after` DATE NULL,
                PRIMARY KEY (`idtarget`, `' . $column . '`, `source`),
                KEY `' . $column . '` (`' . $column . '`)
            ');
        }
        DbHelper::createTable(self::INCIDENT, '
            `idincident` INT UNSIGNED NOT NULL AUTO_INCREMENT,
            `idtarget` INT UNSIGNED NOT NULL,
            `source` VARCHAR(10) NOT NULL,
            `kind` VARCHAR(10) NOT NULL,
            `started_at` DATETIME NOT NULL,
            `ended_at` DATETIME NULL,
            `cause` VARCHAR(20) NULL,
            `detail` VARCHAR(255) NULL,
            `down_samples` INT UNSIGNED NOT NULL DEFAULT 0,
            `open_at_end` TINYINT(1) NOT NULL DEFAULT 0,
            PRIMARY KEY (`idincident`),
            UNIQUE KEY `target_start` (`idtarget`, `source`, `kind`, `started_at`),
            KEY `open` (`idtarget`, `ended_at`),
            KEY `started_at` (`started_at`)
        ');
        // a table of outages from before 5.21.0 (the plugin activated again over its old tables)
        if (!self::hasOpenAtEnd(true)) {
            Db::exec('ALTER TABLE `' . self::table(self::INCIDENT) . '` ADD COLUMN `open_at_end` TINYINT(1) NOT NULL DEFAULT 0');
            self::hasOpenAtEnd(true);
        }
        DbHelper::createTable(self::SAMPLE, '
            `idsample` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
            `sampled_at` DATETIME NOT NULL,
            `ms` INT UNSIGNED NOT NULL,
            `is_bulk` TINYINT(1) NOT NULL DEFAULT 0,
            PRIMARY KEY (`idsample`),
            KEY `sampled_at` (`sampled_at`, `is_bulk`, `ms`)
        ');
        // an install from before 5.12.0 activated again: the index as the update widens it
        if (!self::sampleIndexCovers()) {
            Db::exec(self::widenSampleIndexSql());
        }
    }

    public static function drop(): void
    {
        Db::dropTables(array_map([self::class, 'table'], self::tables()));
    }
}
