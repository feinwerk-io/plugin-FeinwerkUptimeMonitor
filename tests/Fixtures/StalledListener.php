<?php

/**
 * Matomo - free/libre analytics platform
 *
 * @link    https://matomo.org
 * @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later
 */

namespace Piwik\Plugins\FeinwerkUptimeMonitor\tests\Fixtures;

/**
 * Local ports where a connect never completes, as behind a firewall that drops the packets, without the network
 * outside: each listens with a full queue and never accepts, so the kernel drops every further SYN and the client
 * waits for its connect time. In the test's own process, open until closeAll().
 */
final class StalledListener
{
    /** @var resource[] the listeners and the connections that fill their queues */
    private static array $sockets = [];

    /**
     * @return int a port on 127.0.0.1 where a connect stalls
     * @throws \RuntimeException where this system completes or refuses the connect: a test must never pass on a refusal
     */
    public static function open(): int
    {
        $context = stream_context_create(['socket' => ['backlog' => 0]]);
        $server = stream_socket_server('tcp://127.0.0.1:0', $errno, $errstr, STREAM_SERVER_BIND | STREAM_SERVER_LISTEN, $context);
        if ($server === false) {
            throw new \RuntimeException("no listener: $errstr");
        }
        self::$sockets[] = $server;
        $name = (string) stream_socket_get_name($server, false);
        $port = (int) substr($name, strrpos($name, ':') + 1);

        // Connections until the queue is full (Linux keeps two at backlog 0): stalled once two connects in a row time
        // out, so a host that delays one handshake past the probe's time does not pass for a full queue.
        $stalled = 0;
        for ($i = 0; $i < 10 && $stalled < 2; $i++) {
            $start = microtime(true);
            $client = @stream_socket_client('tcp://127.0.0.1:' . $port, $errno, $errstr, 0.1);
            if (is_resource($client)) {
                self::$sockets[] = $client;
                $stalled = 0;
            } elseif (microtime(true) - $start >= 0.09) {
                $stalled++;
            } else {
                throw new \RuntimeException("a connect to the full queue failed at once ($errno $errstr): no stalled connect here");
            }
        }
        if ($stalled < 2) {
            throw new \RuntimeException('the queue took every connection: no stalled connect here');
        }

        return $port;
    }

    public static function closeAll(): void
    {
        foreach (self::$sockets as $socket) {
            if (is_resource($socket)) {
                fclose($socket);
            }
        }
        self::$sockets = [];
    }
}
