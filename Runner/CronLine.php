<?php

/**
 * Matomo - free/libre analytics platform
 *
 * @link    https://matomo.org
 * @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later
 */

namespace Piwik\Plugins\FeinwerkUptimeMonitor\Runner;

/**
 * The line for the Matomo server's cron that runs the checks every minute, with this Matomo's real console path (the
 * admin page's chip and the System Check show the same line).
 */
final class CronLine
{
    public static function line(string $root = PIWIK_INCLUDE_PATH): string
    {
        // the web server's PHP binary is no CLI binary: "php" stands for the admin's command line PHP
        return '* * * * * php ' . self::quoted(rtrim($root, '/') . '/console') . ' feinwerkuptimemonitor:check';
    }

    /**
     * The path as one argument of a cron's command line. The usual one stays as it is; one with a space or a character
     * the shell reads stands in single quotes (escapeshellarg() may be disabled, and drops letters beyond ASCII in the C
     * locale). A percent sign, which ends the command in a crontab, stands outside of them behind its backslash, so that
     * a backslash of the path before it is not taken for that one.
     */
    private static function quoted(string $path): string
    {
        return preg_match('~^[A-Za-z0-9_./+:@,-]+$~D', $path) === 1
            ? $path
            : "'" . str_replace(["'", '%'], ["'\\''", "'\%'"], $path) . "'";
    }
}
