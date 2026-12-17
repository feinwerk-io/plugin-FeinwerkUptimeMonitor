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
use Piwik\Plugins\FeinwerkUptimeMonitor\Store\Schema;
use Piwik\Plugins\FeinwerkUptimeMonitor\Targets\DefaultTargets;
use Piwik\Updater;
use Piwik\Updater\Migration\Factory as MigrationFactory;
use Piwik\Updates as PiwikUpdates;

/**
 * 5.12.0: each check stores the interval of the run it ran in, so the uptime counts every check with its own interval
 * also after the checks' interval changed (a cron that checks every minute added or removed during a day). One column
 * in the plugin's own checks table, empty for the checks stored before (they count as before). And each website's
 * main address is marked as such, also one changed by hand: when Matomo's address of the website changes, that target
 * keeps its history instead of a second one coming. The index of the tracker samples is rebuilt with the bulk flag and
 * the milliseconds (the samples are kept two days). Only the plugin's own tables, no log table, so no major update.
 * Nothing to do when the column and the index are there and every main address is marked.
 */
class Updates_5_12_0 extends PiwikUpdates
{
    /** @var MigrationFactory */
    private $migration;

    public function __construct(MigrationFactory $factory)
    {
        $this->migration = $factory;
    }

    public function getMigrations(Updater $updater)
    {
        $migrations = [];
        if (DbHelper::tableExists(Schema::table(Schema::CHECK)) && !Schema::hasRunInterval(true)) {
            $migrations[] = $this->migration->db->addColumn(Schema::CHECK, 'run_interval', 'SMALLINT UNSIGNED NULL');
        }
        // the samples are kept two days: the index is built anew in a moment
        if (DbHelper::tableExists(Schema::table(Schema::SAMPLE)) && !Schema::sampleIndexCovers()) {
            $migrations[] = $this->migration->db->sql(Schema::widenSampleIndexSql());
        }
        foreach ($this->unmarkedMains() as $idTarget => $extra) {
            // the id in the statement itself: Matomo prints a bound statement by filling each "?" in turn
            $migrations[] = $this->migration->db->boundSql(
                'UPDATE `' . Schema::table(Schema::TARGET) . '` SET extra = ? WHERE idtarget = ' . (int) $idTarget,
                [json_encode($extra)]
            );
        }

        return $migrations;
    }

    /** @return array<int, array> the data with the mark, by idtarget, of each website's main address without it */
    private function unmarkedMains(): array
    {
        if (!DbHelper::tableExists(Schema::table(Schema::TARGET))) {
            return [];
        }
        $mainKeys = [];
        foreach (Db::fetchAll('SELECT idsite, main_url FROM ' . Common::prefixTable('site')) as $site) {
            $mainKeys[(int) $site['idsite']] = DefaultTargets::webKey(trim((string) $site['main_url']));
        }
        $unmarked = [];
        $rows = Db::fetchAll(
            // the hourly sync marks those from Matomo's settings itself: only the ones set by hand here, so the update has
            // a statement for each address changed by hand, not for each website
            'SELECT idtarget, idsite, target_key, extra FROM `' . Schema::table(Schema::TARGET) . '` WHERE kind = ? AND retired_at IS NULL AND url_source <> ?',
            [Kind::WEB, \Piwik\Plugins\FeinwerkUptimeMonitor\Store\TargetStore::SOURCE_DEFAULT]
        );
        foreach ($rows as $row) {
            $extra = json_decode((string) $row['extra'], true);
            $extra = is_array($extra) ? $extra : [];
            if (($mainKeys[(int) $row['idsite']] ?? null) === $row['target_key'] && ($extra['main'] ?? false) !== true) {
                $unmarked[(int) $row['idtarget']] = $extra + ['main' => true];
            }
        }

        return $unmarked;
    }

    public function doUpdate(Updater $updater)
    {
        $updater->executeMigrations(__FILE__, $this->getMigrations($updater));
        // the checks of this request write the column from now on
        if (DbHelper::tableExists(Schema::table(Schema::CHECK))) {
            Schema::hasRunInterval(true);
        }
    }
}
