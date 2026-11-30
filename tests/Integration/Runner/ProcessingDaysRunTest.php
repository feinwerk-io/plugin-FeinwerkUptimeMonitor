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
use Piwik\Plugins\FeinwerkUptimeMonitor\Check\Outcome;
use Piwik\Plugins\FeinwerkUptimeMonitor\FeinwerkUptimeMonitor;
use Piwik\Plugins\FeinwerkUptimeMonitor\Report\UptimeReport;
use Piwik\Plugins\FeinwerkUptimeMonitor\Runner\CheckRunner;
use Piwik\Plugins\FeinwerkUptimeMonitor\Store\CheckStore;
use Piwik\Plugins\FeinwerkUptimeMonitor\Store\Schema;
use Piwik\Plugins\FeinwerkUptimeMonitor\Store\TargetStore;
use Piwik\Plugins\FeinwerkUptimeMonitor\tests\Fixtures\OfflineRunner;
use Piwik\Tests\Framework\Fixture;
use Piwik\Tests\Framework\TestCase\IntegrationTestCase;

/**
 * When the runs store the processing time's day values (Peter, 2026-11-29, 1b): once, after the day has ended, from all its
 * samples; after the update also those of the days whose hours the first run rolls up anew.
 *
 * @group FeinwerkUptimeMonitor
 */
class ProcessingDaysRunTest extends IntegrationTestCase
{
    /** ahead of the real time, as CheckRunnerTest: the prober's deadline never passes */
    private const DAY = '2099-03-14';

    public function setUp(): void
    {
        parent::setUp();
        (new FeinwerkUptimeMonitor())->install();
        OfflineRunner::clearTables();
        Fixture::createWebsite('2026-01-01 00:00:00', 0, 'Shop', 'https://shop.example/');
    }

    /**
     * 140 requests whose median is 90 ms: the median of the hours' medians is 20 (ten quiet hours, two busy ones), weighted by
     * the requests 400 (the median of the busiest hour).
     */
    private static function busyDay(string $day): void
    {
        foreach (range(0, 9) as $hour) {
            OfflineRunner::samples(sprintf('%s %02d:00:00', $day, $hour), 2, 20);
        }
        OfflineRunner::samples("$day 12:00:00", 39, 10);
        OfflineRunner::samples("$day 12:00:00", 41, 400);
        OfflineRunner::samples("$day 13:00:00", 40, 90);
    }

    private const TRUE = [140, 90, 400, 400];

    private static function mark(): string
    {
        return (string) Option::get('fw_uptimemonitor_true_days');
    }

    private static function override(string $set, string $day = self::DAY): void
    {
        Db::query('UPDATE ' . Schema::table(Schema::DAY) . " SET $set WHERE idtarget = ? AND day = ?", [(new TargetStore())->processingTargetId(), $day]);
    }

    /** the running day as a week shows it: median of its point */
    private static function shown(string $now, string $day = self::DAY): array
    {
        $at = (int) strtotime($now . ' UTC');
        $report = new UptimeReport(static fn(): int => $at);
        $points = $report->responseTimes((new TargetStore())->get(0, 'processing'), $report->range(0, 'week', $day, 0, false), 'all', 'day', 'week');

        return array_column(array_map(static fn(array $p): array => ['day' => substr($p['time'], 5, 5), 'v' => [$p['samples'], $p['p50Ms'], $p['p95Ms'], $p['maxMs']]], $points), 'v', 'day');
    }

    public function test_acrossMidnight_theDayIsStoredAsItsLastRunShowedIt(): void
    {
        self::busyDay(self::DAY);
        OfflineRunner::run(self::DAY . ' 11:30:00');
        $this->assertSame(['03-14' => [20, 20, 20, 20]], self::shown(self::DAY . ' 11:31:00'));
        OfflineRunner::run(self::DAY . ' 23:59:00');
        $this->assertSame([], OfflineRunner::days());
        $this->assertSame(['03-14' => self::TRUE], self::shown(self::DAY . ' 23:59:30'));

        // requests around midnight: two before, one after it
        OfflineRunner::samples(self::DAY . ' 23:59:30', 2, 700, 20);
        OfflineRunner::samples('2099-03-15 00:00:01', 1, 9000);
        $this->assertSame(['03-14' => self::TRUE], self::shown('2099-03-15 00:00:02'), 'before the first run after midnight');
        OfflineRunner::run('2099-03-15 00:00:03');
        $true = [142, 90, 400, 700];
        $this->assertSame(['03-14' => $true], OfflineRunner::days());
        $this->assertSame(self::DAY, self::mark());
        $this->assertSame(['03-14' => $true, '03-15' => [1, 9000, 9000, 9000]], self::shown('2099-03-15 00:00:04', '2099-03-14') + self::shown('2099-03-15 00:00:04', '2099-03-15'));
    }

    /** A run every minute: the day's samples are read once, not by every run. */
    public function test_theDayIsRolledOnce_notEveryMinute(): void
    {
        self::busyDay(self::DAY);
        OfflineRunner::run(self::DAY . ' 23:59:00');
        OfflineRunner::run('2099-03-15 00:00:03');
        $this->assertSame(['03-14' => self::TRUE], OfflineRunner::days());
        self::override('ms_p50 = 1');
        (new CheckStore())->insertMany([new CheckResult(77, Outcome::UP, null, null, 200, ['total' => 50], null, '2099-02-01 12:00:00')]);
        $old = 'SELECT COUNT(*) FROM ' . Schema::table(Schema::CHECK) . ' WHERE idtarget = 77';
        foreach (['00:01:03', '00:02:03', '01:00:03', '13:00:00'] as $time) {
            OfflineRunner::run("2099-03-15 $time");
            $this->assertSame(1, OfflineRunner::days()['03-14'][1], $time);
            $this->assertSame('1', (string) Db::fetchOne($old), 'the rest of the daily work is done once too');
        }
        OfflineRunner::run('2099-03-16 00:00:03');
        $this->assertSame('0', (string) Db::fetchOne($old));
    }

    /** Nor while the deletion of old rows fails, which the same daily work does after it and tries again every run. */
    public function test_theDayIsRolledOnce_alsoWhileTheDeletionFails(): void
    {
        (new CheckStore())->insertMany([new CheckResult(77, Outcome::UP, null, null, 200, ['total' => 50], null, '2099-02-01 12:00:00')]);
        self::busyDay(self::DAY);
        OfflineRunner::run(self::DAY . ' 00:00:01'); // the first run ever; deletes the old check
        (new CheckStore())->insertMany([new CheckResult(77, Outcome::UP, null, null, 200, ['total' => 50], null, '2099-02-01 12:00:00')]);
        $check = Schema::table(Schema::CHECK);
        Db::exec("CREATE TRIGGER fwum_test_keep BEFORE DELETE ON $check FOR EACH ROW SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'kept'");
        try {
            foreach (['2099-03-15 00:00:03' => self::TRUE[1], '2099-03-15 00:01:03' => 1, '2099-03-15 00:02:03' => 1] as $at => $median) {
                try {
                    OfflineRunner::run($at);
                    $this->fail('the deletion did not fail');
                } catch (\PHPUnit\Framework\AssertionFailedError $e) {
                    throw $e;
                } catch (\Throwable $e) {
                    $this->assertStringContainsString('kept', $e->getMessage());
                }
                $this->assertSame($median, OfflineRunner::days()['03-14'][1], $at);
                self::override('ms_p50 = 1');
            }
        } finally {
            Db::exec('DROP TRIGGER fwum_test_keep');
        }
        OfflineRunner::run('2099-03-15 00:03:03');
        $this->assertSame(1, OfflineRunner::days()['03-14'][1]);
        $this->assertSame('2099-03-15', Option::get(CheckRunner::OPTION_DAILY));
        // the next day is stored as ever
        self::busyDay('2099-03-15');
        OfflineRunner::run('2099-03-15 23:59:00');
        OfflineRunner::run('2099-03-16 00:00:03');
        $this->assertSame(self::TRUE, OfflineRunner::days()['03-15']);
    }

    /** A clock that went back must not stop the days: the last day rolled up lies ahead then. The day before, not two. */
    public function test_aRolledDayAhead_theDayBeforeIsStored(): void
    {
        self::busyDay('2099-03-13');
        self::busyDay(self::DAY);
        OfflineRunner::run('2099-03-13 23:59:00');
        OfflineRunner::run(self::DAY . ' 00:00:03');
        OfflineRunner::run(self::DAY . ' 23:59:00');
        $this->assertSame(['03-13' => self::TRUE], OfflineRunner::days());
        self::override('ms_p50 = 1', '2099-03-13');
        Option::set(CheckRunner::OPTION_ROLLED_DAY, '2099-03-20');
        OfflineRunner::run('2099-03-15 00:00:03');
        $this->assertSame(['03-13' => [140, 1, 400, 400], '03-14' => self::TRUE], OfflineRunner::days());
        $this->assertSame(self::DAY, Option::get(CheckRunner::OPTION_ROLLED_DAY));
    }

    /**
     * Samples expire from their start while later ones of the day are still there; a day rolled again (the mark of the last
     * rolled day is lost) keeps its value.
     */
    public function test_aDayRolledAgainWithoutItsFirstSamples_keepsItsValue(): void
    {
        self::busyDay(self::DAY);
        OfflineRunner::run(self::DAY . ' 23:59:00');
        OfflineRunner::run('2099-03-15 00:00:03');
        $this->assertSame(['03-14' => self::TRUE], OfflineRunner::days());

        foreach (['2099-03-16 07:30:00', '2099-03-16 12:30:00', '2099-03-16 23:00:00'] as $at) {
            Db::query('DELETE FROM ' . Schema::table(Schema::SAMPLE) . ' WHERE sampled_at < ?', [gmdate('Y-m-d H:i:s', strtotime("$at UTC") - 2 * 86400)]);
            Option::delete(CheckRunner::OPTION_ROLLED_DAY);
            Option::delete(CheckRunner::OPTION_DAILY);
            Option::delete(CheckRunner::OPTION_PROCESSING_HOUR);
            OfflineRunner::run($at);
            $this->assertSame(self::TRUE, OfflineRunner::days()['03-14'], $at);
        }
    }

    /**
     * L8 review of 5.6.0, part 2, SHOULD 1: more than two days without a run. All the samples since the last run are still
     * there (only a run's daily work deletes them), so each day has the values of all its requests.
     */
    public function test_afterDaysWithoutARun_everyDayIsTrue(): void
    {
        self::busyDay('2099-03-12');
        Db::query('DELETE FROM ' . Schema::table(Schema::SAMPLE) . " WHERE sampled_at >= '2099-03-12 12:30:00'");
        OfflineRunner::run('2099-03-12 12:30:00');
        OfflineRunner::samples('2099-03-12 12:30:00', 50, 7000, 1800);
        OfflineRunner::samples('2099-03-12 13:00:00', 50, 7000);
        self::busyDay('2099-03-13');
        self::busyDay(self::DAY);
        OfflineRunner::run('2099-03-15 12:30:00');
        $this->assertSame([
            // 61 requests up to that run (20 of 10 ms, 20 of 20 and 21 of 400), 100 of 7000 ms after it
            '03-12' => [161, 7000, 7000, 7000],
            '03-13' => self::TRUE,
            '03-14' => self::TRUE,
        ], OfflineRunner::days());
        $this->assertSame('2099-03-12', self::mark());
        $left = (string) Db::fetchOne('SELECT MIN(sampled_at) FROM ' . Schema::table(Schema::SAMPLE));
        $this->assertGreaterThanOrEqual('2099-03-13 12:30:00', $left, 'counted, then deleted');
    }

    /** The review's weekend: a run on Friday at 00:01, the next one on Monday at 09:00, tracking went on. */
    public function test_afterAWeekendWithoutARun_everyDayIsTrue(): void
    {
        foreach (['2099-03-12', '2099-03-13', self::DAY] as $day) {
            self::busyDay($day);
        }
        Db::query('DELETE FROM ' . Schema::table(Schema::SAMPLE) . " WHERE sampled_at >= '2099-03-12 00:01:00'");
        OfflineRunner::run('2099-03-12 00:01:00');
        Db::query('TRUNCATE TABLE ' . Schema::table(Schema::SAMPLE));
        foreach (['2099-03-12', '2099-03-13', self::DAY] as $day) {
            self::busyDay($day);
        }
        OfflineRunner::run('2099-03-15 09:00:00');
        $this->assertSame(['03-12' => self::TRUE, '03-13' => self::TRUE, '03-14' => self::TRUE], OfflineRunner::days());
        $this->assertSame('2099-03-12', self::mark());
    }

    /** The first run ever, more than two days after the first requests: the two days, the first of them from its hours. */
    public function test_theFirstRunEver_whatTheHoursCounted(): void
    {
        foreach (['2099-03-12', '2099-03-13', self::DAY] as $day) {
            self::busyDay($day);
        }
        OfflineRunner::run('2099-03-15 12:30:00');
        // only its hours from 13:00 on lie inside the two days: 40 of 140, and the samples before them were never counted
        $this->assertSame(['03-13' => [40, 90, 90, 90], '03-14' => self::TRUE], OfflineRunner::days());
        $this->assertSame(self::DAY, self::mark());
    }

    /** What an older version left behind: the day's row from the hours it knew, the median of their medians. */
    private static function beforeTheUpdate(): void
    {
        $id = (new TargetStore())->processingTargetId();
        foreach (['2099-03-13', self::DAY, '2099-03-15'] as $day) {
            self::busyDay($day);
            if ($day !== '2099-03-15') {
                // runs at 08:05 and 13:05: the hours 08 (whole), 12 (whole) and the first minutes of 08 and 13
                Db::query('INSERT INTO ' . Schema::table(Schema::HOUR) . ' (idtarget, hour, source, samples, ms_p50, ms_p95, ms_max) VALUES'
                    . " (?, '$day 07:00:00', 'local', 2, 20, 20, 20), (?, '$day 08:00:00', 'local', 1, 20, 20, 20),"
                    . " (?, '$day 12:00:00', 'local', 80, 400, 400, 400), (?, '$day 13:00:00', 'local', 5, 90, 90, 90)", array_fill(0, 4, $id));
                Db::query('INSERT INTO ' . Schema::table(Schema::DAY) . " (idtarget, day, source, samples, ms_p50, ms_p95, ms_max)"
                    . " VALUES (?, '$day', 'local', 88, 20, 400, 400)", [$id]);
            }
        }
        Option::set(CheckRunner::OPTION_ROLLED_DAY, self::DAY);
        Option::set(CheckRunner::OPTION_DAILY, '2099-03-15');
    }

    /** @return array<string, array{?int}> */
    public static function firstRuns(): array
    {
        return ['a whole run' => [null], 'check now of one website' => [1]];
    }

    /**
     * The first run after the update rolls up the hours of two days that the older version missed; the rows of the finished
     * days among them are made anew: yesterday's from all its samples, the day before from its hours (its first samples may
     * be gone, and its hours before the two days stay as they were).
     *
     * @dataProvider firstRuns
     */
    public function test_theFirstRunAfterTheUpdate_bringsTheDaysWhoseHoursItRollsUp(?int $onlyIdSite): void
    {
        self::beforeTheUpdate();
        OfflineRunner::run('2099-03-15 12:30:00', $onlyIdSite);
        $expected = [
            // 13 March: 07, 08 and 12 as they were (2, 1, 80), 13:00 whole (40)
            '03-13' => [123, 400, 400, 400],
            '03-14' => self::TRUE,
        ];
        $this->assertSame($expected, OfflineRunner::days());
        $this->assertSame(self::DAY, self::mark());
        // once: later runs find nothing missing
        self::override('ms_p50 = 1');
        OfflineRunner::run('2099-03-15 12:31:00');
        OfflineRunner::run('2099-03-15 18:30:00');
        $this->assertSame(1, OfflineRunner::days()['03-14'][1]);
    }

    /** That first run dies on the way: nothing is marked yet, so the next one makes all the days anew, not only the rest. */
    public function test_theFirstRunAfterTheUpdateDies_theNextOneBringsTheDays(): void
    {
        self::beforeTheUpdate();
        Db::exec('CREATE TRIGGER fwum_test_dies BEFORE INSERT ON ' . Schema::table(Schema::HOUR) . " FOR EACH ROW BEGIN IF NEW.hour = '2099-03-14 05:00:00' THEN"
            . " SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'dies'; END IF; END");
        $error = '';
        try {
            OfflineRunner::run('2099-03-15 12:30:00');
        } catch (\Throwable $e) {
            $error = $e->getMessage();
        } finally {
            Db::exec('DROP TRIGGER fwum_test_dies');
        }
        $this->assertStringContainsString('dies', $error);
        OfflineRunner::run('2099-03-15 12:31:00');
        $this->assertSame(['03-13' => [123, 400, 400, 400], '03-14' => self::TRUE], OfflineRunner::days());
    }

    /** A run that comes hours after the last one finds hours of the running day, and stores no row for it. */
    public function test_missedHoursOfTheRunningDay_storeNoDayRow(): void
    {
        self::busyDay(self::DAY);
        OfflineRunner::run(self::DAY . ' 05:30:00');
        self::assertSame([], OfflineRunner::days());
        Option::set(CheckRunner::OPTION_ROLLED_DAY, '2099-03-20');
        OfflineRunner::run(self::DAY . ' 13:59:59');
        $this->assertSame([], OfflineRunner::days());
    }

    /** The page asks for the running day with every view: yesterday's samples are not read again once its row is stored. */
    public function test_theReport_readsOnlyTheSamplesOfDaysWithoutARow(): void
    {
        self::busyDay(self::DAY);
        self::busyDay('2099-03-15');
        OfflineRunner::run(self::DAY . ' 23:59:00');
        OfflineRunner::run('2099-03-15 13:59:59');
        $questions = static fn(): int => (int) Db::fetchRow("SHOW SESSION STATUS LIKE 'Questions'")['Value'];
        $queries = static function () use ($questions): int {
            self::shown('2099-03-15 23:30:00', '2099-03-15'); // what the report reads once
            $before = $questions();
            $shown = self::shown('2099-03-15 23:30:00', '2099-03-15');
            self::assertSame(self::TRUE, $shown['03-15']);

            return $questions() - $before;
        };
        $stored = $queries();
        // without its row the day before is read too: two queries a day, its last hour and its samples
        Db::query('DELETE FROM ' . Schema::table(Schema::DAY));
        $this->assertSame($stored + 2, $queries());
    }
}
