<?php

/**
 * Matomo - free/libre analytics platform
 *
 * @link    https://matomo.org
 * @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later
 */

// Matomo leaves the plugin out when PHP is too old for it, but not what this file names, and an older PHP cannot read these classes
return version_compare(PHP_VERSION, '8.1.0', '<') ? [] : [
    // Administration > Diagnostic > System Check: the missing system cron for the checks (Matomo 5 and 6: plugins
    // add their diagnostics to this list, as CustomJsTracker and MobileMessaging do)
    'diagnostics.optional' => Piwik\DI::add([
        Piwik\DI::get(\Piwik\Plugins\FeinwerkUptimeMonitor\Diagnostic\CronCheck::class),
    ]),
];
