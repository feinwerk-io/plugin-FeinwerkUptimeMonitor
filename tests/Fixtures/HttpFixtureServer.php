<?php

/**
 * Matomo - free/libre analytics platform
 *
 * @link    https://matomo.org
 * @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later
 */

namespace Piwik\Plugins\FeinwerkUptimeMonitor\tests\Fixtures;

/**
 * A local HTTP server (PHP's built-in server with http-router.php) for tests that need real HTTP without the network.
 * Several workers so that parallel requests to /slow really run in parallel.
 */
final class HttpFixtureServer
{
    /** @var resource|null */
    private static $process;
    private static int $port = 0;

    public static function start(): string
    {
        if (self::$process !== null) {
            return self::baseUrl();
        }
        $socket = stream_socket_server('tcp://127.0.0.1:0', $errno, $errstr);
        if ($socket === false) {
            throw new \RuntimeException("no free port: $errstr");
        }
        $name = (string) stream_socket_get_name($socket, false);
        fclose($socket);
        self::$port = (int) substr($name, strrpos($name, ':') + 1);

        $cmd = [PHP_BINARY, '-S', '127.0.0.1:' . self::$port, __DIR__ . '/http-router.php'];
        $env = ['PHP_CLI_SERVER_WORKERS' => '24'];
        $process = proc_open($cmd, [0 => ['pipe', 'r'], 1 => ['file', '/dev/null', 'w'], 2 => ['file', '/dev/null', 'w']], $pipes, null, $env);
        if (!is_resource($process)) {
            throw new \RuntimeException('could not start the fixture server');
        }
        self::$process = $process;

        $deadline = microtime(true) + 5;
        while (microtime(true) < $deadline) {
            $probe = @fsockopen('127.0.0.1', self::$port, $errno, $errstr, 0.2);
            if ($probe !== false) {
                fclose($probe);
                return self::baseUrl();
            }
            usleep(50000);
        }
        self::stop();
        throw new \RuntimeException('fixture server did not start');
    }

    /**
     * Ends the server and every worker it forked, and returns once none of them runs any more.
     *
     * The built-in server forks its workers after it listens, so start() can return while it still forks: a worker
     * forked after its siblings were signalled outlived the server (53 workers after 300 starts stopped at once on a
     * busy host), kept the port and every file the test run had open, and hung a loop of runs. So the server is frozen
     * first (it forks no more), then it and every process it forked are killed. Only these PIDs, never a name match:
     * other plugins' tests run fixture servers of the same file names.
     */
    public static function stop(): void
    {
        if (self::$process === null) {
            return;
        }
        $process = self::$process;
        self::$process = null;
        $status = proc_get_status($process);
        $pid = (int) ($status['pid'] ?? 0);
        $workers = [];
        if ($status['running'] && $pid > 0) {
            self::signal('STOP', [$pid]);
            self::waitUntil(static fn(): bool => in_array(self::stat($pid)['state'] ?? 'X', ['T', 't', 'Z', 'X'], true), 2.0);
            $workers = self::descendants($pid);
            if ($workers === [] && !is_readable('/proc/self/stat')) {
                exec('pkill -KILL -P ' . $pid . ' 2>/dev/null'); // no /proc to list them: the server's children by pkill
            }
            self::signal('KILL', array_merge([$pid], array_keys($workers)));
        }
        proc_close($process);

        // gone, or a zombie: without the server its workers belong to PID 1, which in a CI job container need not reap
        $running = static fn(): array => array_keys(array_filter($workers, static function (string $start, int $worker): bool {
            $stat = self::stat($worker);
            return $stat !== null && $stat['start'] === $start && !in_array($stat['state'], ['Z', 'X'], true);
        }, ARRAY_FILTER_USE_BOTH));
        if (!self::waitUntil(static fn(): bool => $running() === [], 10.0)) {
            throw new \RuntimeException('fixture server workers still running after stop(): ' . implode(' ', $running()));
        }
    }

    /** @param int[] $pids */
    private static function signal(string $name, array $pids): void
    {
        exec('kill -s ' . $name . ' ' . implode(' ', array_map('intval', $pids)) . ' 2>/dev/null');
    }

    private static function waitUntil(callable $done, float $seconds): bool
    {
        $deadline = microtime(true) + $seconds;
        while (!$done()) {
            if (microtime(true) >= $deadline) {
                return false;
            }
            usleep(10000);
        }

        return true;
    }

    /**
     * Every process below $pid (its workers), with its start time: a PID the system reuses is no worker of ours.
     *
     * @return array<int, string> start time by PID
     */
    private static function descendants(int $pid): array
    {
        $children = [];
        foreach (glob('/proc/[0-9]*', GLOB_ONLYDIR) ?: [] as $dir) {
            $process = (int) basename($dir);
            $stat = self::stat($process);
            if ($stat !== null) {
                $children[$stat['ppid']][$process] = $stat['start'];
            }
        }
        $found = [];
        $parents = [$pid];
        while ($parents !== []) {
            $parent = array_shift($parents);
            foreach ($children[$parent] ?? [] as $child => $start) {
                if (!isset($found[$child]) && $child !== $pid) {
                    $found[$child] = $start;
                    $parents[] = $child;
                }
            }
        }

        return $found;
    }

    /**
     * A process's state, parent and start time from /proc (the name in parentheses may hold spaces and parentheses).
     *
     * @return array{state: string, ppid: int, start: string}|null null when it is gone
     */
    private static function stat(int $pid): ?array
    {
        $line = @file_get_contents('/proc/' . $pid . '/stat');
        $close = is_string($line) ? strrpos($line, ')') : false;
        if ($close === false) {
            return null;
        }
        $fields = explode(' ', substr($line, $close + 2));
        if (count($fields) < 20) {
            return null;
        }

        return ['state' => $fields[0], 'ppid' => (int) $fields[1], 'start' => $fields[19]];
    }

    /**
     * Whether the server answers requests side by side (PHP_CLI_SERVER_WORKERS needs fork support; some CI
     * containers serve one request at a time). Two 1 s requests at once: parallel when both finish in under 1.8 s.
     */
    public static function isParallel(): bool
    {
        static $parallel = null;
        if ($parallel !== null) {
            return $parallel;
        }
        $multi = curl_multi_init();
        $handles = [];
        for ($i = 0; $i < 2; $i++) {
            $handle = curl_init(self::baseUrl() . '/slow?s=1&probe=' . $i);
            curl_setopt($handle, CURLOPT_RETURNTRANSFER, true);
            curl_setopt($handle, CURLOPT_TIMEOUT, 5);
            curl_multi_add_handle($multi, $handle);
            $handles[] = $handle;
        }
        $start = microtime(true);
        do {
            curl_multi_exec($multi, $running);
            curl_multi_select($multi, 0.1);
        } while ($running > 0);
        foreach ($handles as $handle) {
            curl_multi_remove_handle($multi, $handle);
        }
        curl_multi_close($multi);
        $parallel = microtime(true) - $start < 1.8;

        return $parallel;
    }

    public static function baseUrl(): string
    {
        return 'http://127.0.0.1:' . self::$port;
    }

    public static function port(): int
    {
        return self::$port;
    }
}
