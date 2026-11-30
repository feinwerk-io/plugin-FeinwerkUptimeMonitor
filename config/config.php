<?php

/**
 * Matomo - free/libre analytics platform
 *
 * @link    https://matomo.org
 * @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later
 */

return [
    // Administration > Diagnostic > System Check: the missing system cron for the checks (Matomo 5.0.0 to 6: plugins
    // add their diagnostics to this list, as CustomJsTracker and MobileMessaging do)
    'diagnostics.optional' => Piwik\DI::add([
        Piwik\DI::get(\Piwik\Plugins\FeinwerkUptimeMonitor\Diagnostic\CronCheck::class),
    ]),
];
