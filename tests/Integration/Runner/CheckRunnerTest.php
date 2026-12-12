<?php

/**
 * Matomo - free/libre analytics platform
 *
 * @link    https://matomo.org
 * @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later
 */

namespace Piwik\Plugins\FeinwerkUptimeMonitor\tests\Integration\Runner;

use Piwik\Db;
use Piwik\Option;
use Piwik\Plugins\FeinwerkUptimeMonitor\Check\CheckResult;
use Piwik\Plugins\FeinwerkUptimeMonitor\Check\Kind;
use Piwik\Plugins\FeinwerkUptimeMonitor\Check\Outcome;
use Piwik\Plugins\FeinwerkUptimeMonitor\Check\ResponseClassifier;
use Piwik\Plugins\FeinwerkUptimeMonitor\Check\Target;
use Piwik\Plugins\FeinwerkUptimeMonitor\FeinwerkUptimeMonitor;
use Piwik\Plugins\FeinwerkUptimeMonitor\Http\AddressGuard;
use Piwik\Plugins\FeinwerkUptimeMonitor\Http\Capabilities;
use Piwik\Plugins\FeinwerkUptimeMonitor\Http\Prober;
use Piwik\Plugins\FeinwerkUptimeMonitor\Runner\CheckRunner;
use Piwik\Plugins\FeinwerkUptimeMonitor\Runner\DetectionJob;
use Piwik\Plugins\FeinwerkUptimeMonitor\Runner\IntervalTracker;
use Piwik\Plugins\FeinwerkUptimeMonitor\Runner\RunLock;
use Piwik\Plugins\FeinwerkUptimeMonitor\Runner\RunReport;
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
use Piwik\Plugins\FeinwerkUptimeMonitor\Tasks;
use Piwik\Plugins\FeinwerkUptimeMonitor\tests\Fixtures\DisabledFunctions;
use Piwik\Plugins\FeinwerkUptimeMonitor\tests\Fixtures\HttpFixtureServer;
use Piwik\Plugins\FeinwerkUptimeMonitor\tests\Fixtures\RawHttpFixtureServer;
use Piwik\Plugins\FeinwerkUptimeMonitor\tests\Fixtures\TlsFixtureServer;
use Piwik\SettingsPiwik;
use Piwik\Tests\Framework\Fixture;
use Piwik\Tests\Framework\TestCase\IntegrationTestCase;

/**
 * Whole runs against the local HTTP fixture server.
 *
 * @group FeinwerkUptimeMonitor
 */
class CheckRunnerTest extends IntegrationTestCase
{
    private static string $base;
    private array $slept = [];

    public static function setUpBeforeClass(): void
    {
        parent::setUpBeforeClass();
        self::$base = HttpFixtureServer::start();
    }

    public static function tearDownAfterClass(): void
    {
        HttpFixtureServer::stop();
        parent::tearDownAfterClass();
    }

    public function setUp(): void
    {
        parent::setUp();
        (new FeinwerkUptimeMonitor())->install();
        foreach (Schema::tables() as $table) {
            Db::query('TRUNCATE TABLE ' . Schema::table($table));
        }
        Option::deleteLike('fw_uptimemonitor_%');
        $this->slept = [];
    }

    /**
     * @param \Closure|null $clock the run's clock, default microtime(true)
     * @param Capabilities|null $capabilities the prober's PHP functions, default all of this PHP's
     * @param DefaultTargets|null $defaults default: Matomo at the fixture server's root, no settings
     * @param AddressGuard|null $guard default: private and loopback addresses allowed, real name lookups
     */
    private function runner(array $sitePaths, int $budget = 60, int $parallel = 8, ?RunLock $lock = null, int $retryDelay = CheckRunner::RETRY_DELAY,
        ?ContainerSource $containers = null, ?\Closure $clock = null, ?Capabilities $capabilities = null, ?DefaultTargets $defaults = null,
        ?AddressGuard $guard = null, array $proxy = [], ?string $caFile = null): CheckRunner
    {
        foreach ($sitePaths as $i => $path) {
            Fixture::createWebsite('2026-01-01 00:00:00', 0, 'Site ' . $i, self::$base . $path);
        }
        $guard ??= new AddressGuard(true, null, true); // the fixture websites live on 127.0.0.1
        $targets = new TargetStore();

        return new CheckRunner(
            $targets,
            new CheckStore(),
            new StateStore(),
            new IncidentStore(),
            new RollupStore(),
            new Prober($guard, $proxy, 'FeinwerkUptimeBot/test', 1000, 3000, $parallel, $caFile, $capabilities),
            new ResponseClassifier(),
            $defaults ?? new DefaultTargets('', '', $containers ?? new ContainerSource(static fn(): bool => false), static fn(): string => self::$base . '/'),
            new DetectionJob($targets),
            new Retention(),
            new IntervalTracker(),
            $lock,
            $clock ?? static fn(): float => microtime(true),
            function (int $seconds): void {
                $this->slept[] = $seconds;
            },
            $budget,
            $guard,
            $retryDelay
        );
    }

    private static function rows(string $table): int
    {
        return (int) Db::fetchOne('SELECT COUNT(*) FROM ' . Schema::table($table));
    }

    public function test_run_checksAllAndStoresResults(): void
    {
        $report = $this->runner(['/ok'])->run('task');

        $this->assertFalse($report->locked);
        $this->assertSame(4, $report->checked, 'interface, tracker, matomo.js and the website');
        $this->assertSame(0, $report->notMeasured);
        foreach ($report->results as $result) {
            $this->assertSame(Outcome::UP, $result->outcome, (string) $result->idTarget . ' ' . $result->error);
        }
        $this->assertSame(4, self::rows(Schema::CHECK));
        $this->assertSame(4, self::rows(Schema::STATE));
        $this->assertGreaterThan(0, self::rows(Schema::HOUR));
        $this->assertSame([], $this->slept, 'nothing to retry');
    }

    public function test_budget_cutsAndRotates(): void
    {
        $runner = $this->runner(['/slow?s=2', '/slow?s=2&b', '/slow?s=2&c'], 1, 1);

        // one request at a time, one second: the three fast Matomo targets and the first slow website fit
        $first = $runner->run('task');
        $this->assertSame(6, $first->checked + $first->notMeasured);
        $this->assertGreaterThan(0, $first->notMeasured, 'the budget stopped the run');
        $checkedFirst = array_map(static fn(CheckResult $r): int => $r->idTarget, $first->results);

        $second = $runner->run('task');
        $this->assertNotContains($second->results[0]->idTarget, $checkedFirst, 'the next run starts with the targets left out');
    }

    public function test_failedCheck_isRetriedOnce(): void
    {
        $report = $this->runner(['/db-down'])->run('task');

        $this->assertSame([CheckRunner::RETRY_DELAY], $this->slept);
        $down = array_values(array_filter($report->results, static fn(CheckResult $r): bool => $r->outcome === Outcome::DOWN));
        $this->assertCount(1, $down);
        $this->assertSame(Outcome::HTTP_STATUS, $down[0]->error);
        $this->assertSame(1, self::rows(Schema::INCIDENT));
    }

    /**
     * Review L8 #2, #3: a publish in Tag Manager changes the container file at once. The revision is read on every run,
     * for containers of every source; a detected container that is no longer published is retired.
     */
    public function test_containers_followTheLiveRevisionOnEveryRun(): void
    {
        $live = [['idsite' => 1, 'idcontainer' => 'AbC123', 'revision' => 3]];
        $containers = new ContainerSource(static fn(): bool => true, static function () use (&$live): array {
            return $live;
        });
        $runner = $this->runner(['/ok'], 60, 8, null, CheckRunner::RETRY_DELAY, $containers);
        $targets = new TargetStore();
        $runner->run('task'); // the first run syncs the defaults
        // the container as found on the website, with the revision it had when it was adopted
        $targets->setUrl(1, 'ctr:AbC123', Kind::CONTAINER, self::$base . '/container', TargetStore::SOURCE_DETECTED,
            ['idContainer' => 'AbC123', 'revision' => 2, 'matomoHost' => '127.0.0.1']);
        $targets->setUrl(1, 'ctr:Manual1', Kind::CONTAINER, self::$base . '/container', TargetStore::SOURCE_MANUAL,
            ['idContainer' => 'AbC123', 'revision' => 1, 'matomoHost' => '127.0.0.1']);

        $runner->run('task');
        $outcome = static function (string $key) use ($targets): ?string {
            $id = $targets->get(1, $key)->id;
            return (new StateStore())->forTargets([$id])[$id][StateStore::LOCAL]['outcome'] ?? null;
        };
        $this->assertSame(Outcome::UP, $outcome('ctr:AbC123'), 'live revision 3 is what the file says');
        $this->assertSame(Outcome::UP, $outcome('ctr:Manual1'));

        $live = []; // unpublished in Tag Manager
        $runner->run('task');
        $keys = array_map(static fn($t) => $t->key, $targets->forSite(1));
        $this->assertNotContains('ctr:AbC123', $keys, 'a detected container no longer published is retired');
        $this->assertContains('ctr:Manual1', $keys, 'one set by hand stays');
        $this->assertSame(Outcome::UP, $outcome('ctr:Manual1'), 'checked by its id only');
    }

    public function test_quickRun_stillRetriesAfterAShortPause(): void
    {
        $this->runner(['/db-down'], 15, 8, null, CheckRunner::QUICK_RETRY_DELAY)->run('task');
        $this->assertSame([CheckRunner::QUICK_RETRY_DELAY], $this->slept);
    }

    /**
     * Days without any run get their day rows later, as far back as the checks are kept (13 days): one clock for the test and
     * the run, so a run across midnight changes nothing.
     */
    public function test_missedDays_areRolledUpLater(): void
    {
        $at = self::DAY . ' 12:00:00';
        $results = [];
        foreach (['2099-02-27', '2099-02-28', '2099-03-01', '2099-03-11', '2099-03-13', self::DAY] as $day) {
            $results[] = new CheckResult(77, Outcome::UP, null, null, 200, ['total' => 50], null, "$day 08:00:00");
        }
        (new CheckStore())->insertMany($results);
        Option::set(CheckRunner::OPTION_ROLLED_DAY, '2099-02-20');

        $this->runnerAt($at)->run('task');

        $days = array_column(array_filter((new RollupStore())->days([77], '2099-02-01', '2099-04-01'), static fn(array $d): bool => (int) $d['samples'] > 0), 'day');
        $this->assertSame(['2099-03-01', '2099-03-11', '2099-03-13'], $days, 'a day without any run still gets its day row');
        $this->assertSame('2099-03-13', Option::get(CheckRunner::OPTION_ROLLED_DAY));
    }

    /** the day of the runs below: ahead of the real time, so that the prober's deadline (microtime) never passes */
    private const DAY = '2099-03-14';

    /** one tracking sample every 10 minutes, also at $from, up to $to (UTC) */
    private static function samples(string $from, string $to, int $ms = 40): void
    {
        $rows = [];
        for ($t = strtotime($from . ' UTC'); $t <= strtotime($to . ' UTC'); $t += 600) {
            $rows[] = [gmdate('Y-m-d H:i:s', $t), $ms, 0];
        }
        Sql::insertRows(Schema::table(Schema::SAMPLE), ['sampled_at', 'ms', 'is_bulk'], $rows);
    }

    /** a runner whose clock stands at $at (moved by the test) */
    private function runnerAt(?string &$at, array $sitePaths = ['/ok']): CheckRunner
    {
        return $this->runner($sitePaths, 60, 8, null, CheckRunner::RETRY_DELAY, null, static function () use (&$at): float {
            return (float) strtotime($at . ' UTC');
        });
    }

    /** @return array<string, int> measured tracking requests by hour ("03-14 08") of the processing time's hour rows */
    private static function processingHours(): array
    {
        $id = (new TargetStore())->processingTargetId();
        $rows = Db::fetchAll('SELECT hour, samples FROM ' . Schema::table(Schema::HOUR) . ' WHERE idtarget = ? ORDER BY hour', [$id]);

        return array_combine(array_map(static fn(array $r): string => substr($r['hour'], 5, 8), $rows), array_map('intval', array_column($rows, 'samples')));
    }

    /** @return array<string, array{string, array<string, int>}> the second run, the hours after it */
    public static function laterRuns(): array
    {
        return [
            'an hour later' => ['10:05', ['03-14 08' => 6, '03-14 09' => 6, '03-14 10' => 1]],
            'two hours later' => ['11:05', ['03-14 08' => 6, '03-14 09' => 6, '03-14 10' => 6, '03-14 11' => 1]],
            'four hours later' => ['13:05', ['03-14 08' => 6, '03-14 09' => 6, '03-14 10' => 6, '03-14 11' => 6, '03-14 12' => 6, '03-14 13' => 1]],
        ];
    }

    /**
     * L8 review of 5.6.0, SHOULD 1: a run rolled up only the previous and the current hour. With two or more hours between
     * two runs the hours between were lost ("no request measured") and the earlier run's own hour kept the value of its
     * first minutes, for good once the samples are deleted. The samples come in as time passes.
     *
     * @dataProvider laterRuns
     */
    public function test_processing_everyHourSinceTheLastRun_isComplete(string $second, array $hours): void
    {
        $runner = $this->runnerAt($at);
        self::samples(self::DAY . ' 08:00:00', self::DAY . ' 09:05:00');
        $at = self::DAY . ' 09:05:00';
        $runner->run('task');
        $this->assertSame($at, (new CheckStore())->lastCheckAt(), 'the run checked and stored');
        $this->assertSame(['03-14 08' => 6, '03-14 09' => 1], self::processingHours());

        self::samples(self::DAY . ' 09:10:00', self::DAY . " $second:00");
        $at = self::DAY . " $second:00";
        $runner->run('task');
        $this->assertSame($hours, self::processingHours());
        $day = (new RollupStore())->unstoredDays((new TargetStore())->processingTargetId(), true, self::DAY, '2099-03-15');
        $this->assertSame([array_sum($hours)], array_column($day, 'samples'), 'the running day counts them all');

        // the next day's first run stores the day
        $at = '2099-03-15 00:05:00';
        $runner->run('task');
        $day = (new RollupStore())->days([(new TargetStore())->processingTargetId()], self::DAY, '2099-03-15');
        $this->assertSame([(string) array_sum($hours)], array_map('strval', array_column($day, 'samples')), 'and so does its stored row');
    }

    /** "Check now" of one website rolls the hours up too, and a full run after it finds nothing missing. */
    public function test_processing_aRunOfOneWebsite_bringsTheHoursToo(): void
    {
        $runner = $this->runnerAt($at);
        self::samples(self::DAY . ' 08:00:00', self::DAY . ' 09:05:00');
        $at = self::DAY . ' 09:05:00';
        $runner->run('task');
        self::samples(self::DAY . ' 09:10:00', self::DAY . ' 11:05:00');
        $at = self::DAY . ' 11:05:00';
        $this->assertSame(1, $runner->run('now', 1)->checked);
        $this->assertSame(['03-14 08' => 6, '03-14 09' => 6, '03-14 10' => 6, '03-14 11' => 1], self::processingHours());

        // and the other way round: the run before was one of one website
        self::samples(self::DAY . ' 11:10:00', self::DAY . ' 14:05:00');
        $at = self::DAY . ' 14:05:00';
        $runner->run('task');
        $this->assertSame(['03-14 08' => 6, '03-14 09' => 6, '03-14 10' => 6, '03-14 11' => 6, '03-14 12' => 6, '03-14 13' => 6, '03-14 14' => 1],
            self::processingHours());
    }

    /**
     * The first run ever comes after the first tracking requests (a Matomo whose tasks run once a day). What it finds is
     * rolled up, the days before too; never an hour that is not whole inside the 2 days the samples are kept.
     */
    public function test_processing_theFirstRunEver_bringsTheTwoDaysOfSamples(): void
    {
        self::samples('2099-03-12 08:00:00', self::DAY . ' 13:05:00');
        $at = self::DAY . ' 13:05:00';
        $this->runnerAt($at)->run('task');

        $hours = self::processingHours();
        $this->assertSame(['03-12 14', '03-14 13'], [array_key_first($hours), array_key_last($hours)]);
        $this->assertSame([6], array_values(array_unique(array_slice($hours, 0, -1))), 'every hour whole');
        $this->assertCount(10 + 24 + 14, $hours);
        $days = (new RollupStore())->days([(new TargetStore())->processingTargetId()], '2099-03-10', '2099-03-16');
        $this->assertSame([['2099-03-12', 60], ['2099-03-13', 144]],
            array_map(static fn(array $d): array => [substr($d['day'], 0, 10), (int) $d['samples']], $days), 'the two finished days');
    }

    /** On the hour itself the hour 2 days before is whole inside them. */
    public function test_processing_theFirstRunEver_onTheHour(): void
    {
        self::samples('2099-03-12 08:00:00', self::DAY . ' 13:00:00');
        $at = self::DAY . ' 13:00:00';
        $this->runnerAt($at)->run('task');
        $this->assertSame('03-12 13', array_key_first(self::processingHours()));
        $this->assertSame(6, self::processingHours()['03-12 13']);
    }

    /**
     * The mark of the hour comes after the hours: a run that dies while it rolls them up leaves the one before, so the next
     * run brings them whole, whenever it comes.
     */
    public function test_processing_aRunThatDiesBeforeItsHours_leavesTheMark(): void
    {
        $runner = $this->runnerAt($at);
        self::samples(self::DAY . ' 08:00:00', self::DAY . ' 09:05:00');
        $at = self::DAY . ' 09:05:00';
        $runner->run('task');
        $mark = Option::get(CheckRunner::OPTION_PROCESSING_HOUR);
        self::samples(self::DAY . ' 09:10:00', self::DAY . ' 10:05:00');
        $at = self::DAY . ' 10:05:00';
        $this->assertDies(static fn() => $runner->run('task'), "NEW.hour = '" . self::DAY . " 10:00:00'");
        $this->assertSame($mark, Option::get(CheckRunner::OPTION_PROCESSING_HOUR));
        $this->assertSame(['03-14 08' => 6, '03-14 09' => 1], self::processingHours());

        self::samples(self::DAY . ' 10:10:00', self::DAY . ' 13:05:00');
        $at = self::DAY . ' 13:05:00';
        $runner->run('task');
        $this->assertSame(['03-14 08' => 6, '03-14 09' => 6, '03-14 10' => 6, '03-14 11' => 6, '03-14 12' => 6, '03-14 13' => 1], self::processingHours());
    }

    /** the run fails when it writes an hour row for which the condition (SQL, NEW.hour ...) holds */
    private function assertDies(\Closure $run, string $condition): void
    {
        Db::exec('CREATE TRIGGER fwum_test_dies BEFORE INSERT ON ' . Schema::table(Schema::HOUR) . " FOR EACH ROW BEGIN IF $condition THEN"
            . " SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'dies'; END IF; END");
        $error = '';
        try {
            $run();
        } catch (\Throwable $e) {
            $error = $e->getMessage();
        } finally {
            Db::exec('DROP TRIGGER fwum_test_dies');
        }
        $this->assertStringContainsString('dies', $error);
    }

    /**
     * L8 review of 5.6.0, part 2, SHOULD 1: more than 2 days without a run. The limit of 2 days is for the first run ever
     * only: samples are deleted by the daily work of a run, so all of them since the last run are still there when the next
     * one comes. Before, the last run's hour kept the value of its first minutes and the hours up to the 2 days were lost.
     */
    public function test_processing_afterMoreThanTwoDays_everyHourSinceTheLastRun(): void
    {
        $runner = $this->runnerAt($at);
        self::samples('2099-03-11 08:00:00', '2099-03-11 09:05:00');
        $at = '2099-03-11 09:05:00';
        $runner->run('task');
        self::samples('2099-03-11 09:10:00', self::DAY . ' 09:30:00');
        $at = self::DAY . ' 09:30:00';
        $runner->run('task');

        $hours = self::processingHours();
        $this->assertSame(['03-11 08', '03-14 09'], [array_key_first($hours), array_key_last($hours)]);
        $this->assertSame([6], array_values(array_unique(array_slice($hours, 0, -1))), 'every hour whole');
        $this->assertCount(16 + 24 + 24 + 10, $hours);
        $days = (new RollupStore())->days([(new TargetStore())->processingTargetId()], '2099-03-10', '2099-03-16');
        $this->assertSame([['2099-03-11', 16 * 6], ['2099-03-12', 144], ['2099-03-13', 144]],
            array_map(static fn(array $d): array => [$d['day'], (int) $d['samples']], $days));
    }

    /** @return array<string, array{string, string}> the first run, the next one */
    public static function nearlyTwoDays(): array
    {
        return [
            '47 hours and 10 minutes' => ['2099-03-12 09:55:00', '2099-03-14 09:05:00'],
            '47 hours and 56 minutes' => ['2099-03-12 09:05:00', '2099-03-14 09:01:00'],
            '47 hours and 55 minutes, on the hour' => ['2099-03-12 09:05:00', '2099-03-14 09:00:00'],
            'two days, to the second' => ['2099-03-12 09:05:00', '2099-03-14 09:05:00'],
        ];
    }

    /**
     * The limit also cut gaps of 47 to 48 hours: now - 2 days, rounded up to the hour, came after the last run's hour, which
     * then kept the value of its first minutes.
     *
     * @dataProvider nearlyTwoDays
     */
    public function test_processing_afterNearlyTwoDays_theLastRunsHourIsWhole(string $first, string $second): void
    {
        $runner = $this->runnerAt($at);
        self::samples('2099-03-12 08:00:00', $first);
        $at = $first;
        $runner->run('task');
        self::samples(gmdate('Y-m-d H:i:s', (intdiv((int) strtotime("$first UTC"), 600) + 1) * 600), $second);
        $at = $second;
        $runner->run('task');
        $hours = self::processingHours();
        $this->assertSame(['03-12 08' => 6, '03-12 09' => 6, '03-12 10' => 6], array_slice($hours, 0, 3));
        $this->assertSame([6], array_values(array_unique(array_slice($hours, 0, -1))), 'every hour whole');
    }

    /** @return array<string, array{string, array<string, int>, int}> the first run, the first hours after the second one, how many */
    public static function longestGaps(): array
    {
        return [
            'on the 13th day before' => ['2099-03-01', ['03-01 08' => 6, '03-01 09' => 6, '03-01 10' => 6], 16 + 12 * 24 + 14],
            'a day more' => ['2099-02-28', ['02-28 08' => 6, '02-28 09' => 1, '03-01 00' => 6], 2 + 13 * 24 + 14],
        ];
    }

    /**
     * The longest gap: as far back as missed days are stored (13 days, whole UTC days). What lies before is not counted, and
     * the last run's hour there keeps what that run counted.
     *
     * @dataProvider longestGaps
     */
    public function test_processing_afterTheLongestGap_thirteenDays(string $first, array $expected, int $count): void
    {
        $runner = $this->runnerAt($at);
        self::samples("$first 08:00:00", "$first 09:05:00");
        $at = "$first 09:05:00";
        $runner->run('task');
        self::samples("$first 09:10:00", self::DAY . ' 13:05:00');
        $at = self::DAY . ' 13:05:00';
        $runner->run('task');
        $hours = self::processingHours();
        $this->assertSame($expected, array_slice($hours, 0, 3));
        $this->assertSame('03-14 13', array_key_last($hours));
        $this->assertCount($count, $hours);
    }

    /**
     * A catch-up that dies on the way (a time limit of the host, a large instance) goes on where it stopped: each UTC day is
     * marked when its hours are stored, as the daily work does. The mark never comes before the hours.
     */
    public function test_processing_aCatchUpThatDies_goesOnWhereItStopped(): void
    {
        $runner = $this->runnerAt($at);
        self::samples('2099-03-10 08:00:00', '2099-03-10 09:05:00');
        $at = '2099-03-10 09:05:00';
        $runner->run('task');
        $mark = static fn(): int => (int) Option::get(CheckRunner::OPTION_PROCESSING_HOUR) - (int) strtotime('2099-03-10 00:00:00 UTC');
        $this->assertSame(9 * 3600, $mark());
        self::samples('2099-03-10 09:10:00', self::DAY . ' 09:30:00');
        $hour = Schema::table(Schema::HOUR);
        $at = self::DAY . ' 09:30:00';
        $this->assertDies(static fn() => $runner->run('task'), "NEW.hour = '2099-03-12 05:00:00'");
        $this->assertSame(2 * 86400, $mark(), 'the 10th and the 11th are done');
        $this->assertSame(16 + 24 + 2, count(self::processingHours()), 'and the hours of the run itself, which come first');
        Db::query("UPDATE $hour SET ms_p50 = 1 WHERE idtarget = ?", [(new TargetStore())->processingTargetId()]);

        $at = self::DAY . ' 09:31:00';
        $runner->run('task');
        $this->assertSame(4 * 86400 + 9 * 3600, $mark());
        $this->assertCount(16 + 24 + 24 + 24 + 10, self::processingHours());
        $this->assertSame(40, (int) Db::fetchOne("SELECT COUNT(*) FROM $hour WHERE ms_p50 = 1 AND idtarget = ?", [(new TargetStore())->processingTargetId()]),
            'the two days that were done are not read again');
    }

    /** @return array<string, array{string}> */
    public static function failingCatchUps(): array
    {
        return ['dies on the way' => ['row'], 'the samples cannot be read' => ['table']];
    }

    /**
     * L8 review of 5.6.0, part 3, SHOULD 1: the catch-up of the processing time came before the hour rows of the checks. While
     * it failed, run after run, the checks were stored but not their hours, and a run only looks back one hour: with two or
     * more failing runs the hours between were "not measured" in the strips for good.
     *
     * @dataProvider failingCatchUps
     */
    public function test_processing_aFailingCatchUp_costsTheStripsNoHour(string $failure): void
    {
        $runner = $this->runnerAt($at);
        self::samples('2099-03-10 08:00:00', '2099-03-10 09:05:00');
        $at = '2099-03-10 09:05:00';
        $runner->run('task');
        self::samples('2099-03-10 09:10:00', self::DAY . ' 10:30:00');
        $checked = array_map(static fn($t): int => $t->id, (new TargetStore())->due());
        $this->assertCount(4, $checked);
        $strip = static function () use ($checked): array {
            $hours = [];
            foreach ((new RollupStore())->hours($checked, self::DAY . ' 00:00:00', '2099-03-15 00:00:00', StateStore::LOCAL) as $row) {
                $hours[(int) $row['idtarget']][substr($row['hour'], 11, 2)] = [(int) $row['samples'], (int) $row['up_samples'], (int) $row['measured_seconds'],
                    (int) $row['up_seconds']];
            }

            return $hours;
        };

        foreach (['06', '07', '08', '09'] as $hour) {
            $at = self::DAY . " $hour:30:00";
            if ($failure === 'row') {
                $this->assertDies(static fn() => $runner->run('task'), "NEW.hour = '2099-03-12 05:00:00'");
            } else {
                $this->assertSamplesUnreadable(static fn() => $runner->run('task'));
            }
            $this->assertSame($at, (new CheckStore())->lastCheckAt(), 'the checks themselves are stored');
        }
        $at = self::DAY . ' 10:30:00';
        $runner->run('task');

        $stored = $strip();
        foreach ($checked as $id) {
            $this->assertSame(['06', '07', '08', '09', '10'], array_map(static fn($h): string => sprintf('%02d', $h), array_keys($stored[$id] ?? [])));
        }
        // each hour as the checks give it when all of them are rolled up at once
        (new RollupStore())->rollHours(self::DAY . ' 06:00:00', self::DAY . ' 11:00:00', IntervalTracker::HOURLY, (new TargetStore())->processingTargetId());
        $this->assertSame($strip(), $stored);
        foreach ($stored as $hours) {
            $this->assertSame([[1, 1]], array_values(array_unique(array_map(static fn(array $h): array => [$h[0], $h[1]], $hours), SORT_REGULAR)), 'one check each');
        }
        $processing = self::processingHours();
        $this->assertCount(16 + 24 + 24 + 24 + 11, $processing, 'and the catch-up is made up for');
        $this->assertSame([6], array_values(array_unique(array_slice($processing, 0, -1))), 'every hour whole');
    }

    /** the run fails because the table of the tracking samples cannot be read (a crashed table, a limit of the host) */
    private function assertSamplesUnreadable(\Closure $run): void
    {
        $table = Schema::table(Schema::SAMPLE);
        Db::exec("RENAME TABLE $table TO {$table}_gone");
        $error = '';
        try {
            $run();
        } catch (\Throwable $e) {
            $error = $e->getMessage();
        } finally {
            Db::exec("RENAME TABLE {$table}_gone TO $table");
        }
        $this->assertStringContainsString($table, $error);
    }

    /**
     * Each day of a catch-up keeps the run's lock, its hours and then the daily work's day rows, and so the deletion after
     * them has the whole lock time: with the checks' time budget gone it would expire during a long one.
     */
    public function test_processing_aCatchUp_keepsTheLock(): void
    {
        $lock = new class extends RunLock {
            public int $refreshed = 0;

            public function refresh(int $ttlSeconds): void
            {
                $this->refreshed++;
                parent::refresh($ttlSeconds);
            }
        };
        $runner = $this->runner(['/ok'], 60, 8, $lock, CheckRunner::RETRY_DELAY, null, static function () use (&$at): float {
            return (float) strtotime($at . ' UTC');
        });
        self::samples('2099-03-10 08:00:00', '2099-03-10 09:05:00');
        $at = '2099-03-10 09:05:00';
        $runner->run('task');
        $lock->refreshed = 0;
        $at = self::DAY . ' 09:30:00';
        $runner->run('task');
        $this->assertSame(5 + 4, $lock->refreshed, 'the hours of five days, the day rows of the four finished ones');
        $at = self::DAY . ' 09:31:00';
        $runner->run('task');
        $this->assertSame(5 + 4, $lock->refreshed, 'nothing to catch up');
    }

    /**
     * An hour's row never loses requests: a mark from before the samples were deleted (an older version ran in between, two
     * runs at once) must not bring an hour at the edge of the samples with a part of them.
     */
    public function test_processing_anHourWhoseSamplesAreGoneInPart_keepsItsRow(): void
    {
        $runner = $this->runnerAt($at);
        self::samples('2099-03-12 08:00:00', self::DAY . ' 09:05:00');
        foreach (['2099-03-12 09:05:00', '2099-03-12 23:55:00', '2099-03-13 23:55:00', self::DAY . ' 09:05:00'] as $at) {
            $runner->run('task');
        }
        $before = self::processingHours();
        $this->assertSame([6], array_values(array_unique(array_slice($before, 0, -1))));
        Db::query('DELETE FROM ' . Schema::table(Schema::SAMPLE) . " WHERE sampled_at < '2099-03-13 10:30:00'");
        Option::set(CheckRunner::OPTION_PROCESSING_HOUR, (string) strtotime('2099-03-12 09:00:00 UTC'));
        $at = self::DAY . ' 09:06:00';
        $runner->run('task');
        $this->assertSame($before, self::processingHours());
    }

    /** A mark ahead of the clock (a clock that went back) or broken: the two hours of every run, and the mark heals. */
    public function test_processing_aMarkThatCannotBe_heals(): void
    {
        $runner = $this->runnerAt($at);
        self::samples('2099-03-13 08:00:00', self::DAY . ' 09:05:00');
        $hour = (int) strtotime(self::DAY . ' 09:00:00 UTC');
        foreach ([(string) ($hour + 5 * 86400), (string) ($hour + 3600), '0', '-5', 'garbage', (string) ($hour - 3 * 3600 + 1234)] as $mark) {
            Option::set(CheckRunner::OPTION_PROCESSING_HOUR, $mark);
            $at = self::DAY . ' 09:05:00';
            $runner->run('task');
            $this->assertSame((string) $hour, (string) Option::get(CheckRunner::OPTION_PROCESSING_HOUR), $mark);
            $hours = self::processingHours();
            $this->assertSame(['03-14 08' => 6, '03-14 09' => 1], array_slice($hours, -2), $mark);
            $this->assertSame([6], array_values(array_unique(array_slice($hours, 0, -1))), $mark);
            Db::query('DELETE FROM ' . Schema::table(Schema::HOUR));
        }
    }

    /**
     * Cheap and harmless while the checks run: nothing further back than the last run's hour is read again, also in a
     * night without tracking and while no address is switched on (no check row then, so no run before to go by).
     */
    public function test_processing_hoursRolledUpBefore_areLeftAlone(): void
    {
        $runner = $this->runnerAt($at);
        self::samples(self::DAY . ' 08:00:00', self::DAY . ' 13:05:00');
        $at = self::DAY . ' 13:05:00';
        $runner->run('task');
        foreach ((new TargetStore())->due() as $target) {
            (new TargetStore())->setEnabled($target->idSite, $target->key, false);
        }
        $this->assertSame(['03-14 08', '03-14 13'], [array_key_first(self::processingHours()), array_key_last(self::processingHours())]);
        $mark = 'UPDATE ' . Schema::table(Schema::HOUR) . ' SET samples = 3 WHERE idtarget = ? AND hour < ?';
        Db::query($mark, [(new TargetStore())->processingTargetId(), self::DAY . ' 12:00:00']);

        foreach (['13:06', '14:01', '15:30', '16:40', '17:05'] as $time) {
            $at = self::DAY . " $time:00";
            $this->assertSame(0, $runner->run('task')->checked);
        }
        $this->assertSame(['03-14 08' => 3, '03-14 09' => 3, '03-14 10' => 3, '03-14 11' => 3, '03-14 12' => 6, '03-14 13' => 1], self::processingHours());
    }

    /** The older hours of the checks are not rolled again: with today's spacing their coverage would change. */
    public function test_processing_theHoursBetween_changeNoCoverageOfTheChecks(): void
    {
        $runner = $this->runnerAt($at);
        self::samples(self::DAY . ' 08:00:00', self::DAY . ' 09:05:00');
        $at = self::DAY . ' 09:05:00';
        $runner->run('task');
        $web = array_values(array_filter((new TargetStore())->forSite(1), static fn($t): bool => $t->kind === Kind::WEB))[0]->id;
        $nine = static fn(): array => (new RollupStore())->hours([$web], self::DAY . ' 09:00:00', self::DAY . ' 10:00:00');
        $before = $nine();
        $this->assertSame([3300], array_map('intval', array_column($before, 'measured_seconds')), 'one check in an hour covers the rest of it');

        $cron = new IntervalTracker();
        foreach (['13:02', '13:03', '13:04'] as $time) {
            $cron->recordCommandRun((int) strtotime(self::DAY . " $time:00 UTC"));
        }
        self::samples(self::DAY . ' 09:10:00', self::DAY . ' 13:05:00');
        $at = self::DAY . ' 13:05:00';
        $this->assertSame(60, (new IntervalTracker())->interval((int) strtotime("$at UTC")));
        $runner = $this->runnerAt($at, []);
        $runner->run('command');
        $this->assertSame($before, $nine());
        $this->assertSame(6, self::processingHours()['03-14 09']);
    }

    public function test_lockHeld_secondRunReturnsLocked(): void
    {
        $held = new RunLock();
        $this->assertTrue($held->acquire(60));
        try {
            $report = $this->runner(['/ok'], 60, 8, new RunLock())->run('task');
            $this->assertTrue($report->locked);
            $this->assertSame(0, $report->checked);
            $this->assertSame(0, self::rows(Schema::CHECK));
        } finally {
            $held->release();
        }
    }

    /**
     * Review 5.3.1 #3: the run keeps its lock alive before each batch, and on the sequential way a batch is one address:
     * the lock's UPDATE ran before every address. It now runs at most every LOCK_REFRESH_EVERY seconds of the run's clock,
     * always with the run's whole lock time.
     */
    public function test_lockRefresh_atMostEveryTenSeconds_notBeforeEveryAddress(): void
    {
        $lock = new class extends RunLock {
            /** @var int[] */
            public array $refreshes = [];

            public function refresh(int $ttlSeconds): void
            {
                $this->refreshes[] = $ttlSeconds;
                parent::refresh($ttlSeconds);
            }
        };
        // the run's clock moves 4 seconds on each reading, from now on (the prober's deadline compares with real time):
        // the start, then one reading before each of the six addresses (8, 12 and 24 seconds after the last refresh)
        $readings = 0;
        $now = microtime(true);
        $clock = static function () use (&$readings, $now): float {
            return $now + 4 * $readings++;
        };
        $sequential = new Capabilities(DisabledFunctions::except(['curl_multi_exec']));
        Option::set(CheckRunner::OPTION_DAILY, gmdate('Y-m-d', (int) $now)); // the daily work refreshes it too, for each day
        $report = $this->runner(['/ok', '/ok?b', '/ok?c'], 60, 8, $lock, CheckRunner::RETRY_DELAY, null, $clock, $sequential)->run('task');

        $this->assertSame(6, $report->checked, 'three Matomo addresses and three websites, one after the other');
        $this->assertSame([60 + CheckRunner::LOCK_MARGIN, 60 + CheckRunner::LOCK_MARGIN], $lock->refreshes,
            'after 12 and 24 seconds, not before each of the six');
    }

    public function test_firstRunAfterLongPause_recordsGap(): void
    {
        $fiveHoursAgo = gmdate('Y-m-d H:i:s', time() - 5 * 3600);
        (new CheckStore())->insertMany([new CheckResult(999, Outcome::UP, null, null, 200, [], null, $fiveHoursAgo)]);

        $this->runner(['/ok'])->run('task');

        $gap = Db::fetchRow('SELECT * FROM ' . Schema::table(Schema::INCIDENT) . ' WHERE kind = ?', [IncidentStore::GAP]);
        $this->assertNotEmpty($gap);
        $this->assertSame(gmdate('Y-m-d H:i:s', strtotime($fiveHoursAgo . ' UTC') + 7200), $gap['started_at']);
        $this->assertNotNull($gap['ended_at']);
    }

    public function test_noGap_afterAnHour(): void
    {
        (new CheckStore())->insertMany([new CheckResult(999, Outcome::UP, null, null, 200, [], null, gmdate('Y-m-d H:i:s', time() - 3600))]);
        $this->runner(['/ok'])->run('task');
        $this->assertSame(0, (int) Db::fetchOne('SELECT COUNT(*) FROM ' . Schema::table(Schema::INCIDENT) . ' WHERE kind = ?', [IncidentStore::GAP]));
    }

    public function test_checkNowForOneSite_checksOnlyItsTargets(): void
    {
        $report = $this->runner(['/ok', '/ok?second'])->run('now', 2);
        $this->assertSame(1, $report->checked);
        $this->assertNull(Option::get(CheckRunner::OPTION_DAILY) ?: null, 'no daily work for "check now"');
    }

    public function test_taskSkips_whenTheCronRunsTheCommand(): void
    {
        $interval = new IntervalTracker();
        $now = time(); // read once: a second that passes in the loop would change the spacing
        foreach ([180, 120, 60] as $ago) {
            $interval->recordCommandRun($now - $ago);
        }
        $this->assertTrue((new IntervalTracker())->cronActive(time()));
        $this->assertSame(60, (new IntervalTracker())->interval(time()));
        (new Tasks())->runChecks();
        $this->assertSame(0, self::rows(Schema::CHECK));
    }

    public function test_twoRunsByHand_areNoCron(): void
    {
        $interval = new IntervalTracker();
        $interval->recordCommandRun(time() - 30);
        $interval->recordCommandRun(time());
        $fresh = new IntervalTracker();
        $this->assertFalse($fresh->cronActive(time()));
        $this->assertSame(IntervalTracker::HOURLY, $fresh->interval(time()), 'a test run by hand changes nothing');
    }

    /**
     * Matomo whose login page forwards to single sign-on (fixture /sso/index.php to http://sso.test/idp; the guard here
     * resolves every name to the fixture server), with the setting "Login host for single sign-on" as given. The clock
     * stands at $at (a Unix time near now: the prober starts checks only before the run's deadline in real time).
     *
     * @param string $matomo Matomo's address as the run sees it, default the fixture's /sso/
     */
    private function ssoRunner(?int &$at, string $loginHost, string $matomo = ''): CheckRunner
    {
        $matomo = $matomo !== '' ? $matomo : self::$base . '/sso/';
        $defaults = new DefaultTargets('', $loginHost, new ContainerSource(static fn(): bool => false), static fn(): string => $matomo, null,
            static fn(): string => 'Login');
        $guard = new AddressGuard(true, static fn(string $host): array => ['127.0.0.1'], true);

        return $this->runner([], 60, 8, null, CheckRunner::RETRY_DELAY, null, static function () use (&$at): float {
            return (float) $at;
        }, null, $defaults, $guard);
    }

    private static function interfaceResult(RunReport $report): CheckResult
    {
        $id = (new TargetStore())->get(0, Kind::UI)->id;
        foreach ($report->results as $result) {
            if ($result->idTarget === $id) {
                return $result;
            }
        }
        self::fail('the interface was not checked');
    }

    /** A login host saved in the settings counts from the next run on, not only after the hourly sync of the defaults. */
    public function test_ssoLoginHost_countsFromTheNextRun(): void
    {
        $at = time();
        $before = self::interfaceResult($this->ssoRunner($at, '')->run('task'));
        $this->assertSame([Outcome::DOWN, Outcome::CONTENT], [$before->outcome, $before->error], 'without the setting the sign-in page is no Matomo');

        $at += 60;
        $after = self::interfaceResult($this->ssoRunner($at, 'SSO.test ')->run('task'));

        $this->assertSame(Outcome::UP, $after->outcome, (string) $after->error);
        $this->assertSame('sso.test', (new TargetStore())->get(0, Kind::UI)->extra['loginHost'] ?? null);
    }

    /** The interface's data comes from Matomo's settings only, so an address set by hand gets the login host too. */
    public function test_ssoLoginHost_reachesAnInterfaceAddressSetByHand(): void
    {
        $at = time() - 7200;
        $this->ssoRunner($at, '')->run('task');
        $targets = new TargetStore();
        // as API.updateTarget does it: the address by hand, the data as it was
        $targets->setUrl(0, Kind::UI, Kind::UI, self::$base . '/sso/index.php', TargetStore::SOURCE_MANUAL, $targets->get(0, Kind::UI)->extra);

        $at += 7200; // the hourly sync is due as well
        $after = self::interfaceResult($this->ssoRunner($at, 'sso.test')->run('task'));

        $this->assertSame(Outcome::UP, $after->outcome, (string) $after->error);
        $ui = $targets->get(0, Kind::UI);
        $this->assertSame([TargetStore::SOURCE_MANUAL, self::$base . '/sso/index.php'], [$ui->urlSource, $ui->url], 'the address stays');
        $this->assertSame(['matomoHost' => '127.0.0.1', 'loginHost' => 'sso.test'], $ui->extra);
    }

    /**
     * In a web request ("check now") Matomo's address is that request's own (a tunnel to localhost, another trusted
     * host): it waits for the hourly sync and never moves Matomo's targets at once.
     */
    public function test_matomoAddressOfOneRequest_waitsForTheHourlySync(): void
    {
        $at = time();
        $this->ssoRunner($at, 'sso.test')->run('task');

        $at += 60;
        $this->ssoRunner($at, 'sso.test', 'http://localhost:8080/')->run('command');

        $this->assertSame(self::$base . '/sso/index.php?module=Login', (new TargetStore())->get(0, Kind::UI)->url);
    }

    /**
     * Matomo's hourly task runs after archiving, earlier or later within its hour: the first run of the next clock hour
     * syncs a new website, also when it comes well within 60 minutes; a second run in the same hour does not.
     */
    public function test_hourlySync_inTheFirstRunOfEachClockHour(): void
    {
        $hour = intdiv(time(), 3600) * 3600;
        $at = $hour - 3600 + 480; // eight minutes past, after long archiving
        $clock = static function () use (&$at): float {
            return (float) $at;
        };
        $this->runner(['/ok'], 60, 8, null, CheckRunner::RETRY_DELAY, null, $clock)->run('task');
        $idSite = Fixture::createWebsite('2026-01-01 00:00:00', 0, 'New', self::$base . '/ok?new');

        $at = $hour - 1;
        $this->runner([], 60, 8, null, CheckRunner::RETRY_DELAY, null, $clock)->run('task');
        $this->assertCount(0, (new TargetStore())->forSite($idSite), 'the same hour');

        $at = $hour + 60;
        $this->runner([], 60, 8, null, CheckRunner::RETRY_DELAY, null, $clock)->run('task');
        $this->assertCount(1, (new TargetStore())->forSite($idSite), '53 minutes after the last sync');
    }

    /**
     * Through Matomo's proxy an address without an answer of the server's own DNS is not sent: its open outage ends at the
     * last failed check instead of growing with checks that say nothing.
     */
    public function test_outage_endsWhenNothingIsSentThroughTheProxyAnyMore(): void
    {
        RawHttpFixtureServer::start();
        try {
            $port = (int) parse_url(self::$base, PHP_URL_PORT);
            $idSite = Fixture::createWebsite('2026-01-01 00:00:00', 0, 'Shop', "http://shop.test:$port/off/matomo.php");
            $at = time(); // the deadline of a run is compared with the real time
            $clock = static function () use (&$at): float {
                return (float) $at;
            };
            $run = fn(array $ips) => $this->runner([], 60, 8, null, 0, null, $clock, null, null,
                new AddressGuard(true, static fn(string $host): array => $host === 'shop.test' ? $ips : ['127.0.0.1'], true), RawHttpFixtureServer::asProxy())->run('task');
            $run(['127.0.0.1']);
            $target = array_values(array_filter((new TargetStore())->forSite($idSite), static fn(Target $t): bool => $t->kind === Kind::WEB))[0];
            $this->assertCount(1, (new IncidentStore())->openFor([$target->id]), 'down with an open outage');
            $failed = gmdate('Y-m-d H:i:s', $at);

            $at += 60;
            $run([]);
            $this->assertSame([], (new IncidentStore())->openFor([$target->id]));
            $this->assertSame($failed, Db::fetchOne('SELECT ended_at FROM ' . Schema::table(Schema::INCIDENT) . ' WHERE idtarget = ?', [$target->id]));
        } finally {
            RawHttpFixtureServer::stop();
        }
    }

    /**
     * One IP address of a website does not work: the hint counts once two checks in a row found it, and it is gone with the
     * first check that does not find it any more. The checks keep what they found.
     */
    public function test_brokenAddress_isAHintOnceTwoChecksInARowFoundIt(): void
    {
        if (($skip = TlsFixtureServer::start()) !== null) {
            $this->markTestSkipped($skip);
        }
        try {
            $idSite = Fixture::createWebsite('2026-01-01 00:00:00', 0, 'Shop', TlsFixtureServer::url('pair'));
            $at = time();
            $clock = static function () use (&$at): float {
                return (float) $at;
            };
            $run = function (array $ips) use ($clock): void {
                $guard = new AddressGuard(true, static fn(string $host): array => $host === 'localhost' ? $ips : ['127.0.0.1'], true);
                $this->runner([], 60, 8, null, 0, null, $clock, null, null, $guard, [], TlsFixtureServer::internalCa())->run('task');
            };
            $seen = static function () use ($idSite): array {
                $target = array_values(array_filter((new TargetStore())->forSite($idSite), static fn(Target $t): bool => $t->kind === Kind::WEB))[0];
                $state = (new StateStore())->all()[$target->id][StateStore::LOCAL];
                return [$state['outcome'], $state['note'], (new CheckStore())->latestNotes([$target->id])[$target->id]];
            };
            $run(['127.0.0.1', '127.0.0.2']);
            $this->assertSame([Outcome::UP, null, Outcome::IPV4_TLS], $seen(), 'once: kept with the check only');
            $at += 60;
            $run(['127.0.0.1', '127.0.0.2']);
            $this->assertSame([Outcome::UP, Outcome::IPV4_TLS, Outcome::IPV4_TLS], $seen(), 'twice in a row');
            $at += 60;
            $run(['127.0.0.2']);
            $this->assertSame([Outcome::UP, null, null], $seen(), 'repaired');
        } finally {
            TlsFixtureServer::stop();
        }
    }

    /** A default address is made from the one Matomo stored for itself, not from the address of the request that checks. */
    public function test_defaultTargets_useMatomosStoredAddress(): void
    {
        Option::set(SettingsPiwik::OPTION_PIWIK_URL, 'https://matomo.example.com/analytics');
        $specs = (new DefaultTargets('', '', new ContainerSource(static fn(): bool => false), null, static fn(): array => []))->specs();
        $this->assertContains('https://matomo.example.com/analytics/matomo.php', array_column(array_map(static fn($s): array => (array) $s, $specs), 'url'));
    }

    public function test_detection_adoptsProxyOnSiteHost_andSuggestsForeign(): void
    {
        $targets = new TargetStore();
        $html = static fn(string $u): string => "<script>var u=\"$u\";_paq.push(['setTrackerUrl', u+'matomo.php']);g.src=u+'matomo.php';</script>";
        $job = new DetectionJob($targets);
        $result = $job->run(
            [
                1 => ['url' => 'https://www.shop.example/', 'found' => $job->read($html('https://www.shop.example/'), 'https://www.shop.example/')],
                2 => ['url' => 'https://blog.example/', 'found' => $job->read($html('https://cdn.agency.example/'), 'https://blog.example/')],
            ],
            'matomo.example.com',
            [1 => ['www.shop.example'], 2 => ['blog.example']]
        );

        $proxy = $targets->get(1, Kind::PROXY);
        $this->assertNotNull($proxy);
        $this->assertSame('https://www.shop.example/matomo.php', $proxy->url);
        $this->assertSame(TargetStore::SOURCE_DETECTED, $proxy->urlSource);
        $this->assertNull($targets->get(0, Kind::TRACKER), 'the foreign tracker is not adopted');
        $this->assertSame('https://cdn.agency.example/matomo.php', $result['suggested'][2][0]['url']);
        $this->assertSame('https://cdn.agency.example/matomo.php', DetectionJob::suggestions()[2][0]['url']);
    }

    public function test_detection_neverChangesMatomosOwnTargets(): void
    {
        $targets = new TargetStore();
        $targets->syncDefaults([['idSite' => 0, 'key' => Kind::TRACKER, 'kind' => Kind::TRACKER, 'url' => 'https://matomo.example.com/matomo.php', 'extra' => []]]);
        $job = new DetectionJob($targets);
        $renamed = "<script>var u='https://matomo.example.com/';_paq.push(['setTrackerUrl', u+'nope.php']);</script>";
        $withQuery = "<script>var u='https://www.shop.example/';_paq.push(['setTrackerUrl', u+'matomo.php?idsite=9&rec=1']);</script>";
        $plan = $job->run([
            1 => ['url' => 'https://www.shop.example/', 'found' => $job->read($renamed, 'https://www.shop.example/')],
            2 => ['url' => 'https://blog.example/', 'found' => $job->read($withQuery, 'https://blog.example/')],
        ], 'matomo.example.com', [1 => ['www.shop.example'], 2 => ['blog.example', 'www.shop.example']]);

        $this->assertSame('https://matomo.example.com/matomo.php', $targets->get(0, Kind::TRACKER)->url, 'a website cannot replace it');
        $this->assertSame(0, $plan['suggested'][1][0]['idSite'], 'only a suggestion for super users');
        $this->assertSame([], $plan['adopt']);
        $this->assertArrayNotHasKey(2, $plan['suggested'], 'a tracker address with parameters is dropped');
    }

    public function test_userAgent_isABotForMatomosDeviceDetector(): void
    {
        $detector = new \DeviceDetector\DeviceDetector(CheckRunner::userAgent());
        $detector->parse();
        $this->assertTrue($detector->isBot(), CheckRunner::userAgent());
    }
}
