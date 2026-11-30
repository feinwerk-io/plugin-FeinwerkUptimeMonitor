<?php

/**
 * Matomo - free/libre analytics platform
 *
 * @link    https://matomo.org
 * @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later
 */

namespace Piwik\Plugins\FeinwerkUptimeMonitor\tests\Fixtures;

use Piwik\Db;
use Piwik\Option;
use Piwik\Plugins\FeinwerkUptimeMonitor\Check\ResponseClassifier;
use Piwik\Plugins\FeinwerkUptimeMonitor\Http\AddressGuard;
use Piwik\Plugins\FeinwerkUptimeMonitor\Http\Capabilities;
use Piwik\Plugins\FeinwerkUptimeMonitor\Http\Prober;
use Piwik\Plugins\FeinwerkUptimeMonitor\Runner\CheckRunner;
use Piwik\Plugins\FeinwerkUptimeMonitor\Runner\DetectionJob;
use Piwik\Plugins\FeinwerkUptimeMonitor\Runner\IntervalTracker;
use Piwik\Plugins\FeinwerkUptimeMonitor\Store\CheckStore;
use Piwik\Plugins\FeinwerkUptimeMonitor\Store\IncidentStore;
use Piwik\Plugins\FeinwerkUptimeMonitor\Store\Retention;
use Piwik\Plugins\FeinwerkUptimeMonitor\Store\RollupStore;
use Piwik\Plugins\FeinwerkUptimeMonitor\Store\Schema;
use Piwik\Plugins\FeinwerkUptimeMonitor\Store\Sql;
use Piwik\Plugins\FeinwerkUptimeMonitor\Store\StateStore;
use Piwik\Plugins\FeinwerkUptimeMonitor\Store\TargetStore;
use Piwik\Plugins\FeinwerkUptimeMonitor\Targets\ContainerSource;
use Piwik\Plugins\FeinwerkUptimeMonitor\Targets\DefaultTargets;

/**
 * Whole check runs that send nothing (Matomo's internet features off: every address is not checkable), at any time, for
 * the tests of what a run does with the tracking samples. The tables are empty at the start.
 */
final class OfflineRunner
{
    public static function clearTables(): void
    {
        foreach (Schema::tables() as $table) {
            Db::query('TRUNCATE TABLE ' . Schema::table($table));
        }
        Option::deleteLike('fw_uptimemonitor_%');
    }

    /**
     * @param string $at UTC, "Y-m-d H:i:s"
     * @param int|null $onlyIdSite "check now" of one website
     */
    public static function run(string $at, ?int $onlyIdSite = null): void
    {
        $targets = new TargetStore();
        $capabilities = (new Capabilities())->withInternet(false);
        $guard = new AddressGuard(false);
        (new CheckRunner(
            $targets,
            new CheckStore(),
            new StateStore(),
            new IncidentStore(),
            new RollupStore(),
            new Prober($guard, [], 'FeinwerkUptimeBot/test', 1000, 3000, 8, null, $capabilities),
            new ResponseClassifier(),
            new DefaultTargets('', '', new ContainerSource(static fn(): bool => false), static fn(): string => 'https://matomo.example/'),
            new DetectionJob($targets),
            new Retention(),
            new IntervalTracker(),
            null,
            static fn(): float => (float) strtotime($at . ' UTC'),
            static function (int $seconds): void {
            },
            60,
            $guard,
            CheckRunner::RETRY_DELAY,
            $capabilities
        ))->run($onlyIdSite === null ? 'task' : 'now', $onlyIdSite);
    }

    /** $count tracking samples of $ms spread over the hour that begins at $hour (UTC, "Y-m-d H:i:s") */
    public static function samples(string $hour, int $count, int $ms, int $seconds = 3600): void
    {
        $rows = [];
        for ($i = 0; $i < $count; $i++) {
            $rows[] = [gmdate('Y-m-d H:i:s', strtotime($hour . ' UTC') + intdiv($i * $seconds, $count)), $ms, 0];
        }
        Sql::insertRows(Schema::table(Schema::SAMPLE), ['sampled_at', 'ms', 'is_bulk'], $rows);
    }

    /**
     * The processing time's stored day rows.
     *
     * @return array<string, array{0: int, 1: ?int, 2: ?int, 3: ?int}> requests, median, 95 % value, maximum by day ("m-d")
     */
    public static function days(): array
    {
        $int = static fn($v): ?int => $v === null ? null : (int) $v;
        $out = [];
        foreach ((new RollupStore())->days([(new TargetStore())->processingTargetId()], '2000-01-01', '2100-01-01', StateStore::LOCAL) as $d) {
            $out[substr($d['day'], 5)] = [(int) $d['samples'], $int($d['ms_p50']), $int($d['ms_p95']), $int($d['ms_max'])];
        }

        return $out;
    }
}
