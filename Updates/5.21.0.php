<?php

/**
 * Matomo - free/libre analytics platform
 *
 * @link    https://matomo.org
 * @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later
 */

namespace Piwik\Plugins\FeinwerkUptimeMonitor;

use Piwik\DbHelper;
use Piwik\Plugins\FeinwerkUptimeMonitor\Store\Schema;
use Piwik\Updater;
use Piwik\Updater\Migration\Factory as MigrationFactory;
use Piwik\Updates as PiwikUpdates;

/**
 * 5.21.0: an outage from outside that was still open when the checks from there ended is marked as such, since nobody
 * saw its end. One column in the plugin's own table of outages, 0 for those stored before. No log table, so no major
 * update. Nothing to do when the column is there.
 */
class Updates_5_21_0 extends PiwikUpdates
{
    /** @var MigrationFactory */
    private $migration;

    public function __construct(MigrationFactory $factory)
    {
        $this->migration = $factory;
    }

    public function getMigrations(Updater $updater)
    {
        if (!DbHelper::tableExists(Schema::table(Schema::INCIDENT)) || Schema::hasOpenAtEnd(true)) {
            return [];
        }

        return [$this->migration->db->addColumn(Schema::INCIDENT, 'open_at_end', 'TINYINT(1) NOT NULL DEFAULT 0')];
    }

    public function doUpdate(Updater $updater)
    {
        $updater->executeMigrations(__FILE__, $this->getMigrations($updater));
        if (DbHelper::tableExists(Schema::table(Schema::INCIDENT))) {
            // this request writes the column from now on
            Schema::hasOpenAtEnd(true);
        }
    }
}
