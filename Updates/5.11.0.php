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
use Piwik\Plugins\FeinwerkUptimeMonitor\Store\Schema;
use Piwik\Plugins\FeinwerkUptimeMonitor\Store\TargetStore;
use Piwik\Updater;
use Piwik\Updater\Migration\Factory as MigrationFactory;
use Piwik\Updates as PiwikUpdates;

/**
 * 5.11.0: addresses set by hand through the API were stored as Matomo escapes its input ("&" as "&amp;"), so the check
 * asked for another address than the one typed ("?step=2&amp;lang=en" sends the parameter "amp;lang"). Those addresses
 * are stored as typed, once. A website's main address, which Matomo stores escaped too, is read as typed since this
 * version and follows with the next sync of the default targets; addresses from the detection were always decoded. Only
 * the plugin's own target table (no log table, so no major update); nothing to do when no such address exists.
 */
class Updates_5_11_0 extends PiwikUpdates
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
        foreach ($this->escaped() as $idTarget => $url) {
            // the id in the statement itself: Matomo prints a bound statement by filling each "?" in turn, and the
            // address's own "?" would take the id in the update's details
            $migrations[] = $this->migration->db->boundSql(
                'UPDATE `' . Schema::table(Schema::TARGET) . '` SET url = ? WHERE idtarget = ' . (int) $idTarget,
                [$url]
            );
        }

        return $migrations;
    }

    public function doUpdate(Updater $updater)
    {
        $updater->executeMigrations(__FILE__, $this->getMigrations($updater));
    }

    /** @return array<int, string> the address as typed, by idtarget, for every address set by hand that holds an escape */
    private function escaped(): array
    {
        if (!DbHelper::tableExists(Schema::table(Schema::TARGET))) {
            return [];
        }
        $rows = Db::fetchAll(
            'SELECT idtarget, url FROM `' . Schema::table(Schema::TARGET) . '` WHERE url_source = ? AND url LIKE ?',
            [TargetStore::SOURCE_MANUAL, '%&%;%']
        );
        $typed = [];
        foreach ($rows as $row) {
            $url = Common::unsanitizeInputValue((string) $row['url']);
            if ($url !== $row['url']) {
                $typed[(int) $row['idtarget']] = $url;
            }
        }

        return $typed;
    }
}
