<?php

/**
 * Matomo - free/libre analytics platform
 *
 * @link    https://matomo.org
 * @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later
 */

namespace Piwik\Plugins\FeinwerkUptimeMonitor\Diagnostic;

use Piwik\Piwik;
use Piwik\Plugins\Diagnostics\Diagnostic\Diagnostic;
use Piwik\Plugins\Diagnostics\Diagnostic\DiagnosticResult;
use Piwik\Plugins\FeinwerkUptimeMonitor\External\ExternalResults;
use Piwik\Plugins\FeinwerkUptimeMonitor\Runner\CronLine;
use Piwik\Plugins\FeinwerkUptimeMonitor\Runner\InternetAccess;
use Piwik\Plugins\FeinwerkUptimeMonitor\Runner\IntervalTracker;

/**
 * Administration > Diagnostic > System Check: while no system cron runs the checks more often than hourly, one
 * informational row in the optional diagnostics with the cron line, never a warning or an error; it never says that
 * there is no cron (a cron of an hour reads the same, IntervalTracker::cronActive()). The System Check's summary, its
 * dashboard widget and diagnostics:run stay as they were. Nothing while a cron runs them, and nothing while Matomo's
 * internet features are off without the opt-in: then no check is sent, so a cron would change nothing. It promises no
 * alerts: who sends them, and how late they can come, is on the administration page. Cheap: one option, the config and
 * whether results from outside arrive, no request, no query in a loop. Registered in config/config.php.
 */
class CronCheck implements Diagnostic
{
    /**
     * @return DiagnosticResult[]
     */
    public function execute()
    {
        try {
            if ((new IntervalTracker())->cronActive(time()) || !InternetAccess::checksAllowed()) {
                return [];
            }

            return [DiagnosticResult::singleResult(
                Piwik::translate('FeinwerkUptimeMonitor_DiagnosticNoCron'),
                DiagnosticResult::STATUS_INFORMATIONAL,
                self::comment(Piwik::translate(self::helpKey()), CronLine::line())
            )];
        } catch (\Throwable $e) {
            // never break Matomo's System Check
            return [];
        }
    }

    /** While results from outside arrive, the row speaks of the checks from the Matomo server only, as the admin page does. */
    private static function helpKey(): string
    {
        // a source that fails is none (ExternalResults::sources())
        return 'FeinwerkUptimeMonitor_'
            . (ExternalResults::activeSource(time()) !== null ? 'DiagnosticCronHelpOutside' : 'UiCronHelpNoAlerts');
    }

    /**
     * The row's text: the admin page's help sentence, then the cron line as code. The System Check shows it as
     * sanitized HTML and diagnostics:run without tags (a line break for the <br>), so only the line is escaped.
     */
    public static function comment(string $help, string $line): string
    {
        return $help . '<br><code>' . htmlspecialchars($line, ENT_NOQUOTES | ENT_SUBSTITUTE, 'UTF-8') . '</code>';
    }
}
