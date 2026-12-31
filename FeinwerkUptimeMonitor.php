<?php

/**
 * Matomo - free/libre analytics platform
 *
 * @link    https://matomo.org
 * @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later
 */

namespace Piwik\Plugins\FeinwerkUptimeMonitor;

use Piwik\Common;
use Piwik\Config;
use Piwik\Container\StaticContainer;
use Piwik\Option;
use Piwik\Piwik;
use Piwik\Plugins\FeinwerkUptimeMonitor\Http\Capabilities;
use Piwik\Plugins\FeinwerkUptimeMonitor\Store\Schema;
use Piwik\Plugins\FeinwerkUptimeMonitor\Tracker\QueueState;
use Piwik\Plugins\FeinwerkUptimeMonitor\Tracker\TimingSampler;
use Piwik\Tracker;

class FeinwerkUptimeMonitor extends \Piwik\Plugin
{
    public const OPTION_PREFIX = 'fw_uptimemonitor_';

    public function registerEvents()
    {
        // some of Matomo's tasks load every plugin whose folder is there, also one that is left out because PHP is too old for
        // it, and then tell it what happens: an older PHP cannot read the files that would be needed then
        return version_compare(PHP_VERSION, '8.1.0', '<') ? [] : [
            'Db.getTablesInstalled' => 'getTablesInstalled',
            'AssetManager.getStylesheetFiles' => 'getStylesheetFiles',
            'AssetManager.getJavaScriptFiles' => 'getJavaScriptFiles',
            'Template.jsGlobalVariables' => 'nameVueBundle',
            'UsersManager.deleteUser' => 'deleteUserFeedback',
            'SitesManager.deleteSite.end' => 'onSiteDeleted',
            'Translate.getClientSideTranslationKeys' => 'getClientSideTranslationKeys',
            // also makes Matomo load the plugin in tracker mode (Plugin\Manager::isTrackerPlugin, prefix "Tracker.")
            'Tracker.end' => 'onTrackerEnd',
            // Feinwerk Sentinel's add-on checks and hints (shared interface; nothing happens without Sentinel)
            'FeinwerkSentinel.registerChecks' => 'registerSentinelChecks',
            'FeinwerkSentinel.incidentOpened' => 'onSentinelIncidentOpened',
        ];
    }

    public function install()
    {
        Schema::create();
    }

    public function uninstall()
    {
        Schema::drop();
        Option::deleteLike(self::OPTION_PREFIX . '%');
        Option::deleteLike(Feedback\PluginFeedback::THROTTLE_OPTION_PREFIX . '%');
    }

    /**
     * Samples the processing time of real tracking requests. Cheap on a miss: a config lookup in memory, the sampler
     * built and one random number drawn (only the config lookup with the measurement switched off). Never throws: Matomo posts Tracker.end outside its own try, so an error here would break the
     * tracking response.
     */
    public function onTrackerEnd(): void
    {
        try {
            $this->sampleTrackerEnd();
        } catch (\Throwable $e) {
            // never break a tracking request
        }
    }

    private function sampleTrackerEnd(): void
    {
        $section = Config::getInstance()->FeinwerkUptimeMonitor;
        $rate = is_array($section) && isset($section['tracker_timing_sample']) ? (int) $section['tracker_timing_sample'] : 100;
        if ($rate <= 0) {
            return; // switched off: nothing else is built
        }

        // as Matomo reads a request value: the URL first, then the body
        $flag = $_GET['queuedtracking'] ?? $_POST['queuedtracking'] ?? null;
        (new TimingSampler($rate, static function (string $at, int $ms, bool $isBulk) use ($flag): void {
            // while QueuedTracking queues the requests they are processed later: what this request takes is no
            // processing time, so nothing is measured (the page says so)
            if (QueueState::inThisMatomo($flag)) {
                return;
            }
            $db = self::connectedTrackerDb();
            if ($db === null) {
                return; // no database in this request (e.g. a queue in front of it): no sample rather than a connection
            }
            // Matomo ran its scheduled tasks inside this tracking request (browser-triggered archiving): its time is
            // no tracking time
            $started = (float) ($_SERVER['REQUEST_TIME_FLOAT'] ?? 0);
            if (self::lastTasksStart() >= (int) floor($started)) {
                return;
            }
            $db->query(
                'INSERT INTO ' . Common::prefixTable(Schema::SAMPLE) . ' (sampled_at, ms, is_bulk) VALUES (?, ?, ?)',
                [$at, $ms, $isBulk ? 1 : 0]
            );
        }, null, StaticContainer::get(Capabilities::class)))
            ->onTrackerEnd(
                $_SERVER,
                $_GET,
                $_POST,
                static function (): string {
                    return (string) file_get_contents('php://input');
                },
                // the status Matomo set for this request: a refused or failed one (unknown website, bad token, a database
                // error) is not measured
                static function (): int {
                    return TimingSampler::statusOf(
                        function_exists('headers_list') ? headers_list() : [],
                        function_exists('http_response_code') ? (int) http_response_code() : 200
                    );
                }
            );
    }

    /**
     * When Matomo last started its scheduled tasks from a tracking request. Read from the tracker cache that every
     * tracking request already holds, where Matomo notes the start before it runs them (ScheduledTasksRunner), so a
     * sampled request costs no query; the option only when the cache cannot be read.
     */
    private static function lastTasksStart(): int
    {
        try {
            $general = \Piwik\Tracker\Cache::getCacheGeneral();
            if (is_array($general) && array_key_exists('lastTrackerCronRun', $general)) {
                return (int) $general['lastTrackerCronRun'];
            }
        } catch (\Throwable $e) {
            // the option below
        }

        return (int) Option::get('lastTrackerCronRun');
    }

    /**
     * The tracker's database connection if this request already opened one, else null (Matomo 5 and 6 keep it in the
     * private static Tracker::$db; Tracker::isDatabaseConnected() needs a Tracker instance).
     */
    private static function connectedTrackerDb()
    {
        try {
            // readable without setAccessible() since PHP 8.1 (deprecated in 8.5)
            $db = (new \ReflectionProperty(Tracker::class, 'db'))->getValue();
        } catch (\Throwable $e) {
            return null;
        }

        return is_object($db) ? $db : null;
    }

    /**
     * Alerts through Feinwerk Sentinel when it is installed: U01 to U05.
     */
    public function registerSentinelChecks(&$checks): void
    {
        // the checks implement Sentinel 5.0.0's interface: an older Sentinel (0.x) would fail on them
        if (!interface_exists('Piwik\\Plugins\\FeinwerkSentinel\\Check\\Check')
            || !Sentinel\SentinelVersion::supports(Sentinel\SentinelVersion::loaded())) {
            return;
        }
        $checks[] = new Sentinel\MatomoUnreachable();
        $checks[] = new Sentinel\SiteUnreachable();
        $checks[] = new Sentinel\CertificateExpiry();
        $checks[] = new Sentinel\SlowTracker();
        $checks[] = new Sentinel\BrokenAddress();
    }

    public function onSentinelIncidentOpened($incident): void
    {
        if (is_array($incident)) {
            (new Sentinel\Hints())->addTo($incident);
        }
    }

    public function getStylesheetFiles(&$files): void
    {
        $files[] = 'plugins/FeinwerkUptimeMonitor/stylesheets/uptime.less';
        $files[] = 'plugins/FeinwerkUptimeMonitor/stylesheets/feedback.less';
        $files[] = 'plugins/FeinwerkUptimeMonitor/stylesheets/admin.less';
        $files[] = 'plugins/FeinwerkUptimeMonitor/stylesheets/panel.less';
        $files[] = 'plugins/FeinwerkUptimeMonitor/stylesheets/button.css';
        // the Feinwerk promotion kit: tip line, its logo and the connector installer page (the same files in several
        // Feinwerk plugins)
        $files[] = 'plugins/FeinwerkUptimeMonitor/stylesheets/promo.css';
        $files[] = 'plugins/FeinwerkUptimeMonitor/stylesheets/promocard.css';
        $files[] = 'plugins/FeinwerkUptimeMonitor/stylesheets/feinwerklogo.css';
        $files[] = 'plugins/FeinwerkUptimeMonitor/stylesheets/connectorinstaller.css';
    }

    /**
     * The Vue bundle comes with Matomo's own scripts, and every page also names it for Matomo's loader of single plugins. That
     * loader takes the bundle that is there and asks for nothing; it fetches the bundle only when Matomo's scripts came
     * without it. They can: when the version before said "on demand", Matomo goes on with its scripts of that time while it
     * does not know the new version yet, and a page opened during the update can make Matomo write them once more without the
     * bundle, for good. Without the name here every screen of the plugin would stay empty then.
     *
     * The statement leaves the name in the list once, also when Matomo has put it there itself.
     */
    public function nameVueBundle(&$out): void
    {
        $out .= "\n    piwik.pluginsToLoadOnDemand = (piwik.pluginsToLoadOnDemand || [])"
            . ".filter(function (name) { return name !== 'FeinwerkUptimeMonitor'; }).concat('FeinwerkUptimeMonitor');\n";
    }

    /** The kit's scripts: the tip line's hiding and one-per-page rule, the installer button's busy state. */
    public function getJavaScriptFiles(&$files): void
    {
        $files[] = 'plugins/FeinwerkUptimeMonitor/javascripts/promo.js';
        $files[] = 'plugins/FeinwerkUptimeMonitor/javascripts/promocard.js';
        $files[] = 'plugins/FeinwerkUptimeMonitor/javascripts/connectorinstaller.js';
    }

    /** A deleted website's check targets go with it (no more requests to its addresses). */
    public function onSiteDeleted($idSite): void
    {
        try {
            (new Store\TargetStore())->deleteSite((int) $idSite);
            Runner\DetectionJob::forgetSite((int) $idSite);
            Option::delete(API::OPTION_NOW_PREFIX . (int) $idSite);
        } catch (\Throwable $e) {
            // never block Matomo's own deletion; due() skips targets of websites that no longer exist, and the
            // screens offer no suggestion of a website that is gone
        }
    }

    /** A deleted user's feedback throttles go with them. */
    public function deleteUserFeedback($login): void
    {
        Option::deleteLike(Feedback\PluginFeedback::userOptionPattern((string) $login));
    }

    /**
     * The texts of the Vue screens, only on pages that can show the uptime page, a widget or the administration page
     * (Matomo writes them into every page it renders): Ui\ClientTexts.
     */
    public function getClientSideTranslationKeys(&$keys): void
    {
        foreach (Ui\ClientTexts::keys(Piwik::getModule()) as $key) {
            $keys[] = $key;
        }
    }

    public function getTablesInstalled(&$allTablesInstalled): void
    {
        foreach (Schema::tables() as $table) {
            $allTablesInstalled[] = Schema::table($table);
        }
    }
}
