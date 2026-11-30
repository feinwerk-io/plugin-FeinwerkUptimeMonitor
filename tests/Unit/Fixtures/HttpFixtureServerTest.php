<?php

/**
 * Matomo - free/libre analytics platform
 *
 * @link    https://matomo.org
 * @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later
 */

namespace Piwik\Plugins\FeinwerkUptimeMonitor\tests\Unit\Fixtures;

use PHPUnit\Framework\TestCase;
use Piwik\Plugins\FeinwerkUptimeMonitor\tests\Fixtures\HttpFixtureServer;

/**
 * The fixture server of the prober and runner tests leaves no process behind. A leftover worker keeps its port and
 * every file the test run had open (the harness's test lock too): 19 were left after 20 runs, and a loop of runs hung.
 *
 * @group FeinwerkUptimeMonitor
 */
class HttpFixtureServerTest extends TestCase
{
    /**
     * Stopped right after its start: PHP's built-in server forks its workers after it listens, so start() can return
     * while it still forks, and a worker forked after the stop began outlived it. Red on the stop before (pkill of the
     * children, then the server) in three runs of three, 50 starts each.
     */
    public function test_stoppedRightAfterItsStart_leavesNoWorker(): void
    {
        HttpFixtureServer::stop();
        $left = [];
        for ($i = 0; $i < 50; $i++) {
            HttpFixtureServer::start();
            HttpFixtureServer::stop();
            // at once: the port was this server's until now, so whatever still runs on it is a worker of it
            $left = array_merge($left, self::serversOn(HttpFixtureServer::port()));
        }
        if ($left !== []) {
            exec('kill -s KILL ' . implode(' ', $left)); // ours: never left running for the next test or run
        }
        $this->assertSame([], $left, 'processes of the fixture server still running after stop()');
    }

    /**
     * The processes of this worktree's router on the port that still run (a zombie has no command line).
     *
     * @return int[] their PIDs
     */
    private static function serversOn(int $port): array
    {
        $router = (string) realpath(__DIR__ . '/../../Fixtures/http-router.php');
        $pids = [];
        foreach (glob('/proc/[0-9]*/cmdline') ?: [] as $file) {
            $argv = explode("\0", (string) @file_get_contents($file));
            $at = array_search('-S', $argv, true);
            if ($at !== false && ($argv[$at + 1] ?? '') === '127.0.0.1:' . $port && ($argv[$at + 2] ?? '') === $router) {
                $pids[] = (int) basename(dirname($file));
            }
        }

        return $pids;
    }
}
