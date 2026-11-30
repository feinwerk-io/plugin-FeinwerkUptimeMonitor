<?php

/**
 * Matomo - free/libre analytics platform
 *
 * @link    https://matomo.org
 * @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later
 */

namespace Piwik\Plugins\FeinwerkUptimeMonitor\tests\Unit\Runner;

use PHPUnit\Framework\TestCase;
use Piwik\Plugins\FeinwerkUptimeMonitor\Runner\CronLine;

/**
 * The cron line is copied as it is (admin page, System Check, getStatus): whatever the path, the cron must run Matomo's
 * console with one argument (L8 review of 5.6.0, SHOULD 3).
 *
 * @group FeinwerkUptimeMonitor
 */
class CronLineTest extends TestCase
{
    /** @return array<string, array{string, string}> Matomo's path, the console as the line names it */
    public static function paths(): array
    {
        return [
            'the usual one' => ['/var/www/html/matomo', '/var/www/html/matomo/console'],
            'every character that needs no quotes' => ['/srv/a_b-c.d/x+y@z:1,2/M9', '/srv/a_b-c.d/x+y@z:1,2/M9/console'],
            'with a slash at the end' => ['/var/www/matomo/', '/var/www/matomo/console'],
            'a space' => ['/tmp/fwum l8/mat omo', "'/tmp/fwum l8/mat omo/console'"],
            'an ampersand' => ['/tmp/fwum_l8/a&b', "'/tmp/fwum_l8/a&b/console'"],
            'a single quote' => ["/tmp/fwum_l8/it's", "'/tmp/fwum_l8/it'\\''s/console'"],
            'a variable' => ['/tmp/x$HOME', "'/tmp/x\$HOME/console'"],
            'a percent sign' => ['/tmp/100%/a', "'/tmp/100'\\%'/a/console'"],
            'a backslash before it' => ['/tmp/a\\%b', "'/tmp/a\\'\\%'b/console'"],
            'other characters of the shell' => ['/tmp/a;b|c<d>e(f)`g`"h"*?[i]~#!', "'/tmp/a;b|c<d>e(f)`g`\"h\"*?[i]~#!/console'"],
            'letters beyond ASCII' => ['/srv/müller/mätomo', "'/srv/müller/mätomo/console'"],
        ];
    }

    /** @dataProvider paths */
    public function test_line_namesTheConsoleAsOneArgument(string $root, string $console): void
    {
        $this->assertSame('* * * * * php ' . $console . ' feinwerkuptimemonitor:check', CronLine::line($root));
    }

    /** @dataProvider paths */
    public function test_line_asCronAndShellReadIt_isThePath(string $root): void
    {
        $command = substr(CronLine::line($root), strlen('* * * * * '));
        $this->assertSame(['php', rtrim($root, '/') . '/console', 'feinwerkuptimemonitor:check'], self::words(self::cron($command)));
    }

    /** crontab(5): an unescaped % ends the command (the rest is its input), a backslash before one is taken off */
    private static function cron(string $command): string
    {
        $out = '';
        for ($i = 0, $escaped = false; $i < strlen($command); $i++) {
            $char = $command[$i];
            if ($escaped) {
                $out = $char === '%' ? substr($out, 0, -1) . '%' : $out . $char;
                $escaped = false;
            } elseif ($char === '%') {
                break;
            } else {
                $out .= $char;
                $escaped = $char === '\\';
            }
        }

        return $out;
    }

    /** @return string[] the shell's words: single quotes and backslashes; nothing else the shell reads may stand there bare */
    private static function words(string $command): array
    {
        $words = [''];
        for ($i = 0; $i < strlen($command); $i++) {
            $char = $command[$i];
            if ($char === ' ') {
                $words[] = '';
            } elseif ($char === "'") {
                $end = strpos($command, "'", $i + 1);
                self::assertNotFalse($end, 'every quote is closed');
                $words[count($words) - 1] .= substr($command, $i + 1, $end - $i - 1);
                $i = $end;
            } elseif ($char === '\\') {
                $words[count($words) - 1] .= $command[++$i];
            } else {
                self::assertSame(1, preg_match('~[A-Za-z0-9_./+:@,%-]~', $char), "bare $char");
                $words[count($words) - 1] .= $char;
            }
        }

        return $words;
    }
}
