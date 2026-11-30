<?php

/**
 * Matomo - free/libre analytics platform
 *
 * @link    https://matomo.org
 * @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later
 */

namespace Piwik\Plugins\FeinwerkUptimeMonitor\tests\Integration;

use Piwik\Common;
use Piwik\Container\StaticContainer;
use Piwik\Db;
use Piwik\Option;
use Piwik\Plugins\FeinwerkUptimeMonitor\FeinwerkUptimeMonitor;
use Piwik\Plugins\FeinwerkUptimeMonitor\Runner\CheckRunner;
use Piwik\Plugins\FeinwerkUptimeMonitor\Store\RollupStore;
use Piwik\Plugins\FeinwerkUptimeMonitor\Store\Schema;
use Piwik\Plugins\FeinwerkUptimeMonitor\Store\StateStore;
use Piwik\Plugins\FeinwerkUptimeMonitor\Store\TargetStore;
use Piwik\Plugins\FeinwerkUptimeMonitor\tests\Fixtures\OfflineRunner;
use Piwik\Plugins\FeinwerkUptimeMonitor\Updates_5_6_0;
use Piwik\Tests\Framework\Fixture;
use Piwik\Tests\Framework\TestCase\IntegrationTestCase;
use Piwik\Updater;
use Piwik\Updater\Migration\Factory as MigrationFactory;

require_once dirname(__DIR__, 2) . '/Updates/5.6.0.php';

/**
 * The update 5.6.0 at a fixed time (the class itself reads the clock): the processing time's days stored before it are
 * computed once anew from their hour rows, weighted by the hours' requests.
 *
 * @group FeinwerkUptimeMonitor
 */
class Update560Test extends IntegrationTestCase
{
    private const NOW = '2099-03-15 12:30:00';
    /** what an older version stored for hours(): the median of 20, 20, 21, 21 and 400, the highest 95 % value */
    private const OLD = [556, 21, 900, 900];
    private const NEW = [556, 400, 450, 900];

    private int $processing = 0;

    public function setUp(): void
    {
        parent::setUp();
        (new FeinwerkUptimeMonitor())->install();
        OfflineRunner::clearTables();
        Fixture::createWebsite('2026-01-01 00:00:00', 0, 'Shop', 'https://shop.example/');
        $this->processing = (new TargetStore())->processingTargetId();
    }

    public function tearDown(): void
    {
        (new FeinwerkUptimeMonitor())->install();
        parent::tearDown();
    }

    private static function update(string $now = self::NOW): Updates_5_6_0
    {
        $at = (int) strtotime($now . ' UTC');

        return new class(StaticContainer::get(MigrationFactory::class), $at) extends Updates_5_6_0 {
            public function __construct(MigrationFactory $factory, private int $at)
            {
                parent::__construct($factory);
            }

            protected function now(): int
            {
                return $this->at;
            }
        };
    }

    /** @return string[] the statements of the update */
    private static function statements(string $now = self::NOW): array
    {
        return array_map('strval', self::update($now)->getMigrations(new Updater()));
    }

    /** runs the update as Matomo does */
    private static function migrate(string $now = self::NOW): void
    {
        self::update($now)->doUpdate(new Updater());
    }

    /** hour rows of a day: 556 requests, 500 of them in one hour at 400 ms, its 95 % value 450 */
    private function hours(string $day, ?int $idTarget = null, string $source = 'local'): void
    {
        foreach ([[2, 2, 20, 900], [3, 1, 20, 22], [9, 500, 400, 450], [10, 50, 21, 23], [11, 3, 21, 24]] as [$hour, $samples, $p50, $p95]) {
            Db::query('INSERT INTO ' . Schema::table(Schema::HOUR) . ' (idtarget, hour, source, samples, bulk_samples, ms_p50, ms_p95, ms_max)'
                . ' VALUES (?, ?, ?, ?, 4, ?, ?, ?)', [$idTarget ?? $this->processing, sprintf('%s %02d:00:00', $day, $hour), $source, $samples, $p50, $p95, $p95]);
        }
    }

    /** a stored day row, by default as an older version stored it */
    private function day(string $day, array $values = self::OLD, ?int $idTarget = null, string $source = 'local', int $bulk = 20): void
    {
        Db::query('INSERT INTO ' . Schema::table(Schema::DAY) . ' (idtarget, day, source, samples, bulk_samples, ms_p50, ms_p95, ms_max)'
            . ' VALUES (?, ?, ?, ?, ?, ?, ?, ?)', [$idTarget ?? $this->processing, $day, $source, $values[0], $bulk, $values[1], $values[2], $values[3]]);
    }

    private function dayWithHours(string $day): void
    {
        $this->hours($day);
        $this->day($day);
    }

    private static function table(): array
    {
        return Db::fetchAll('SELECT * FROM ' . Schema::table(Schema::DAY) . ' ORDER BY idtarget, day, source');
    }

    /** the days before the update: the week and a half before it, whole */
    private function history(int $days = 11): void
    {
        for ($i = $days; $i >= 1; $i--) {
            $this->dayWithHours(gmdate('Y-m-d', strtotime('2099-03-15 UTC') - $i * 86400));
        }
    }

    public function test_storedDays_areWeightedByTheHoursRequests(): void
    {
        $this->history();
        $before = self::table();
        self::migrate();
        $this->assertSame(array_fill(0, 11, self::NEW), array_values(OfflineRunner::days()));
        // nothing but the two values
        $strip = static fn(array $rows): array => array_map(static fn(array $r): array => array_diff_key($r, ['ms_p50' => 1, 'ms_p95' => 1]), $rows);
        $this->assertSame($strip($before), $strip(self::table()));
        $this->assertFalse(Option::get(RollupStore::OPTION_TRUE_DAYS), 'no true value');
    }

    /** The same numbers the roll-up would store from the hours alone, for any day. */
    public function test_storedDays_asTheRollupWouldStoreThem(): void
    {
        mt_srand(5600);
        $days = [];
        for ($i = 20; $i >= 1; $i--) {
            $day = gmdate('Y-m-d', strtotime('2099-03-15 UTC') - $i * 86400);
            $sum = 0;
            for ($hour = 0; $hour < 24; $hour += mt_rand(1, 6)) {
                $n = mt_rand(0, 3) === 0 ? mt_rand(1, 900) : mt_rand(1, 9);
                $p50 = mt_rand(5, 400);
                Db::query('INSERT INTO ' . Schema::table(Schema::HOUR) . ' (idtarget, hour, source, samples, ms_p50, ms_p95, ms_max)'
                    . " VALUES (?, ?, 'local', ?, ?, ?, 5000)", [$this->processing, sprintf('%s %02d:00:00', $day, $hour), $n, $p50, $p50 + mt_rand(0, 900)]);
                $sum += $n;
            }
            $this->day($day, [$sum, 1, 1, 5000], null, 'local', 0);
            $days[] = $day;
        }
        self::migrate();
        $migrated = OfflineRunner::days();
        Db::query('DELETE FROM ' . Schema::table(Schema::DAY));
        (new RollupStore())->rollProcessingDays($days[0], '2099-03-15', $this->processing);
        $this->assertSame(OfflineRunner::days(), $migrated);
        $this->assertCount(20, $migrated);
    }

    public function test_again_changesNothing(): void
    {
        $this->history();
        self::migrate();
        $after = self::table();
        $this->assertSame([], self::statements());
        self::migrate();
        $this->assertSame($after, self::table());
        // also later, when the first of the hours are gone
        Db::query('DELETE FROM ' . Schema::table(Schema::HOUR) . " WHERE hour < '2099-03-08 10:30:00'");
        $this->assertSame([], self::statements('2099-06-06 10:30:00'));
    }

    /** @return array<string, array{string, int}> the version before, statements */
    public static function versionsBefore(): array
    {
        return ['5.0.0' => ['5.0.0', 1], '5.1.5' => ['5.1.5', 1], '5.5.0' => ['5.5.0', 1], 'already 5.6.0' => ['5.6.0', 0]];
    }

    /**
     * Matomo finds the file, builds the class and shows its statement, from any older version (the class reads the clock
     * here: the day lies 30 days back).
     *
     * @dataProvider versionsBefore
     */
    public function test_matomoFindsTheUpdate(string $before, int $statements): void
    {
        $this->dayWithHours(gmdate('Y-m-d', time() - 30 * 86400));
        $updater = new Updater();
        $updater->markComponentSuccessfullyUpdated('FeinwerkUptimeMonitor', $before);
        $updater->getComponentsWithUpdateFile(['FeinwerkUptimeMonitor' => '5.6.0']);
        $queries = array_map('strval', $updater->getSqlQueriesToExecute());
        $this->assertCount($statements, $queries);
        $this->assertFalse($updater->hasMajorDbUpdate());
        foreach ($queries as $sql) {
            Db::exec($sql);
        }
        $this->assertSame([$statements ? self::NEW : self::OLD], array_values(OfflineRunner::days()));
    }

    public function test_tablesEmpty_nothingToDo(): void
    {
        $this->assertSame([], self::statements());
        $this->hours('2099-03-14');
        $this->assertSame([], self::statements(), 'hours without a stored day');
    }

    /** Before the first run there is no target of the processing time, and the update adds none. */
    public function test_noProcessingTarget_nothingToDo_andNoneIsAdded(): void
    {
        $this->history(2);
        Db::query('DELETE FROM ' . Schema::table(Schema::TARGET));
        $this->assertSame([], self::statements());
        $this->assertSame('0', (string) Db::fetchOne('SELECT COUNT(*) FROM ' . Schema::table(Schema::TARGET)));
    }

    /** @return array<string, array{string[]}> */
    public static function missingTables(): array
    {
        return ['all' => [Schema::tables()], 'the targets' => [[Schema::TARGET]], 'the hours' => [[Schema::HOUR]], 'the days' => [[Schema::DAY]]];
    }

    /** @dataProvider missingTables */
    public function test_tablesMissing_nothingToDo(array $tables): void
    {
        $this->history(2);
        foreach ($tables as $table) {
            Db::exec('DROP TABLE ' . Schema::table($table));
        }
        $this->assertSame([], self::statements());
        self::migrate();
    }

    /** @return array<string, array{string}> what is missing of the hours of 14 March */
    public static function missingHours(): array
    {
        return [
            'all of them' => ["hour >= '2099-03-14 00:00:00'"],
            'one' => ["hour = '2099-03-14 03:00:00'"],
            'the busy one' => ["hour = '2099-03-14 09:00:00'"],
        ];
    }

    /** @dataProvider missingHours */
    public function test_hoursMissing_theRowStays(string $where): void
    {
        $this->history(3);
        Db::query('DELETE FROM ' . Schema::table(Schema::HOUR) . ' WHERE ' . $where);
        self::migrate();
        $this->assertSame(['03-12' => self::NEW, '03-13' => self::NEW, '03-14' => self::OLD], OfflineRunner::days());
        $this->assertSame([], self::statements());
    }

    /** One of the two values may be right by chance. */
    public function test_oneOfTheTwoValuesRight_theOtherIsComputed(): void
    {
        $this->hours('2099-03-13');
        $this->day('2099-03-13', [556, 400, 900, 900]);
        $this->hours('2099-03-14');
        $this->day('2099-03-14', [556, 21, 450, 900]);
        self::migrate();
        $this->assertSame(['03-13' => self::NEW, '03-14' => self::NEW], OfflineRunner::days());
    }

    /** Hours without a value (a damaged row) give none to the day. */
    public function test_hoursWithoutAValue_theRowStays(): void
    {
        $this->history(1);
        Db::query('UPDATE ' . Schema::table(Schema::HOUR) . ' SET ms_p50 = NULL, ms_p95 = NULL');
        $this->assertSame([], self::statements());
    }

    /** The hour of bulk requests only is part of the day too: without it the row is not from these hours. */
    public function test_bulkRequestsMissing_theRowStays(): void
    {
        $this->hours('2099-03-14');
        $this->day('2099-03-14', self::OLD, null, 'local', 21);
        $this->assertSame([], self::statements());
    }

    /** The same for the requests alone: the row counted one that no hour has any more. */
    public function test_requestsMissing_theRowStays(): void
    {
        $this->hours('2099-03-14');
        $this->day('2099-03-14', [557] + self::OLD);
        $this->assertSame([], self::statements());
    }

    /** A request that came after the row was stored (counted by the next run only) does no harm. */
    public function test_moreRequestsInTheHours_theRowIsComputed(): void
    {
        $this->hours('2099-03-14');
        $this->day('2099-03-14', [555] + self::OLD, null, 'local', 19);
        self::migrate();
        $this->assertSame(['03-14' => [555] + self::NEW], OfflineRunner::days());
    }

    /**
     * Hours are kept 90 days: the day whose first hours may be gone is left out whether they are or not, so it makes no
     * difference whether a run deleted them before.
     */
    public function test_onlyDaysWhoseHoursAreAllKept(): void
    {
        foreach (['2098-12-14', '2098-12-15', '2098-12-16', '2099-03-14'] as $day) {
            $this->dayWithHours($day);
        }
        self::migrate();
        // 90 days before 15 March 12:30 is 15 December 12:30
        $this->assertSame(['12-14' => self::OLD, '12-15' => self::OLD, '12-16' => self::NEW, '03-14' => self::NEW], OfflineRunner::days());
        self::migrate('2099-03-15 00:00:00');
        $this->assertSame(self::NEW, OfflineRunner::days()['12-15']);
    }

    /** One statement for up to 31 days, complete on its own. */
    public function test_chunks(): void
    {
        $this->history(80);
        $statements = self::statements();
        $this->assertCount(3, $statements);
        foreach ($statements as $sql) {
            $this->assertStringStartsWith('UPDATE `' . Schema::table(Schema::DAY) . '` SET', $sql);
            // reserved in MySQL (not in MariaDB), and a Matomo may have no table prefix
            $this->assertStringContainsString('FROM `' . Common::prefixTable('option') . '` WHERE', $sql);
            $this->assertStringEndsWith(';', $sql);
            $this->assertLessThanOrEqual(31, substr_count($sql, 'THEN') / 2);
            Db::exec($sql); // copied and run by hand
        }
        $this->assertSame(array_fill(0, 80, self::NEW), array_values(OfflineRunner::days()));
        $this->assertFalse(Updates_5_6_0::isMajorUpdate());
    }

    /** Checks and results from outside of every target stay, byte for byte. */
    public function test_otherRows_stay(): void
    {
        $this->history(2);
        foreach ([$this->processing + 1, $this->processing + 2] as $id) {
            foreach ([StateStore::LOCAL, StateStore::EXTERNAL] as $source) {
                foreach (['2099-03-13', '2099-03-14'] as $day) {
                    $this->hours($day, $id, $source);
                    $this->day($day, self::OLD, $id, $source);
                }
            }
        }
        $this->day('2099-03-13', self::OLD, $this->processing, StateStore::EXTERNAL);
        $others = fn(): array => array_values(array_filter(self::table(), fn(array $r): bool => (int) $r['idtarget'] !== $this->processing
            || $r['source'] !== StateStore::LOCAL));
        $before = $others();
        self::migrate();
        $this->assertSame($before, $others());
        $this->assertSame(['03-13' => self::NEW, '03-14' => self::NEW], OfflineRunner::days());
    }

    /** From the earliest true day on nothing is touched, whatever the hours say. */
    public function test_trueValues_stay(): void
    {
        $this->history(4);
        Option::set(RollupStore::OPTION_TRUE_DAYS, '2099-03-13');
        self::migrate();
        $expected = ['03-11' => self::NEW, '03-12' => self::NEW, '03-13' => self::OLD, '03-14' => self::OLD];
        $this->assertSame($expected, OfflineRunner::days());
        $this->assertSame([], self::statements());
    }

    /** An option that holds no date names no true day (NIT 1 of the L8 review of 5.6.0, part 2). */
    public function test_aBrokenMark_countsAsNone(): void
    {
        $this->history(4);
        $all = self::statements();
        $this->assertCount(1, $all);
        foreach (['garbage', '2099-02-30', "2099-03-13'", '2099-03-13 00:00:00', '0'] as $mark) {
            Option::set(RollupStore::OPTION_TRUE_DAYS, $mark);
            $this->assertSame($all, self::statements(), $mark);
        }
    }

    /** A statement copied before and run after the first true value was stored leaves that value alone too. */
    public function test_aStatementRunLater_leavesTrueValuesAndChangedRowsAlone(): void
    {
        $this->history(5);
        $statements = self::statements();
        Option::set(RollupStore::OPTION_TRUE_DAYS, '2099-03-14');
        // rolled up again since: other requests than the statement was made for
        Db::query('UPDATE ' . Schema::table(Schema::DAY) . " SET samples = 557 WHERE day = '2099-03-12'");
        Db::query('UPDATE ' . Schema::table(Schema::DAY) . " SET bulk_samples = 21 WHERE day = '2099-03-11'");
        foreach ($statements as $sql) {
            Db::exec($sql);
        }
        $this->assertSame(['03-10' => self::NEW, '03-11' => self::OLD, '03-12' => [557] + self::OLD, '03-13' => self::NEW, '03-14' => self::OLD],
            OfflineRunner::days());
    }

    /** @return array<string, array{bool, bool}> whether the older version's runs were rare (hours missing); whether it ran on this day */
    public static function histories(): array
    {
        return [
            'a run every minute, the day not yet rolled up' => [false, false],
            'a run every minute, the day rolled up by the older version' => [false, true],
            'rare runs, the day not yet rolled up' => [true, false],
            'rare runs, the day rolled up by the older version' => [true, true],
        ];
    }

    /** what an older version left behind, with the tracking samples of the last days */
    private function olderVersion(bool $rare, bool $ranToday): void
    {
        $this->history(12);
        $hour = Schema::table(Schema::HOUR);
        $day = Schema::table(Schema::DAY);
        foreach (['2099-03-12', '2099-03-13', '2099-03-14', '2099-03-15'] as $date) {
            // each day other samples than the hours above, whose rows go
            Db::query("DELETE FROM $hour WHERE idtarget = ? AND hour >= ? AND hour < ? + INTERVAL 1 DAY", [$this->processing, $date, $date]);
            OfflineRunner::samples("$date 02:00:00", 3, 20);
            OfflineRunner::samples("$date 09:00:00", 39, 10);
            OfflineRunner::samples("$date 09:00:00", 41, 400);
            OfflineRunner::samples("$date 10:00:00", 40, 90);
            OfflineRunner::samples("$date 11:00:00", 2, 21);
            (new RollupStore())->rollProcessingHours("$date 00:00:00", "$date 12:00:00", $this->processing);
            if ($rare) {
                Db::query("DELETE FROM $hour WHERE hour >= ? AND hour < ?", ["$date 02:00:00", "$date 03:00:00"]);
                Db::query("UPDATE $hour SET samples = 7, ms_p50 = 90, ms_p95 = 90, ms_max = 90 WHERE hour = ?", ["$date 10:00:00"]);
            }
            $stored = $rare ? [39 + 41 + 7 + 2, 90, 400, 400] : [125, 21, 400, 400];
            Db::query("UPDATE $day SET samples = ?, bulk_samples = 0, ms_p50 = ?, ms_p95 = ?, ms_max = ? WHERE day = ?", array_merge($stored, [$date]));
        }
        if (!$ranToday) {
            Db::query("DELETE FROM $day WHERE day = '2099-03-14'");
        }
        Option::set(CheckRunner::OPTION_ROLLED_DAY, $ranToday ? '2099-03-14' : '2099-03-13');
        Option::set(CheckRunner::OPTION_DAILY, $ranToday ? '2099-03-15' : '2099-03-14');
        // what the daily deletion of the older version left of the samples
        Db::query('DELETE FROM ' . Schema::table(Schema::SAMPLE) . ' WHERE sampled_at < ?', [$ranToday ? '2099-03-13 00:00:20' : '2099-03-12 00:00:20']);
    }

    /**
     * The first run after the update reads the hours of two days again and stores what it finds; whether it comes before the
     * update's migration (a cron every minute) or after it, the stored days are the same, and stay so.
     *
     * @dataProvider histories
     */
    public function test_theOrderOfTheFirstRunAndTheUpdate_makesNoDifference(bool $rare, bool $ranToday): void
    {
        $results = [];
        foreach (['the update first', 'the run first', 'two runs first', 'the update between the runs, twice'] as $order) {
            OfflineRunner::clearTables();
            $this->processing = (new TargetStore())->processingTargetId();
            $this->olderVersion($rare, $ranToday);
            if ($order === 'the update first') {
                self::migrate();
                OfflineRunner::run(self::NOW);
                OfflineRunner::run('2099-03-15 12:31:00');
            } elseif ($order === 'the run first') {
                OfflineRunner::run(self::NOW);
                self::migrate();
                OfflineRunner::run('2099-03-15 12:31:00');
            } elseif ($order === 'two runs first') {
                OfflineRunner::run(self::NOW);
                OfflineRunner::run('2099-03-15 12:31:00');
                self::migrate('2099-03-15 12:32:00');
            } else {
                OfflineRunner::run(self::NOW, 1);
                self::migrate();
                OfflineRunner::run('2099-03-15 12:31:00');
                self::migrate('2099-03-15 12:32:00');
            }
            $results[$order] = [OfflineRunner::days(), Option::get(RollupStore::OPTION_TRUE_DAYS)];
            $this->assertSame([], self::statements('2099-03-15 12:33:00'), $order);
        }
        $days = $results['the update first'][0];
        // 125 requests: 39 of 10 ms, 3 of 20, 2 of 21, 40 of 90, 41 of 400; weighted by the hours 90 and 400 ms
        $this->assertSame([125, 90, 400, 400], $days['03-14'], 'yesterday: all its requests');
        $this->assertSame(self::NEW, $days['03-04'], 'long before: its hours');
        // the day before is true too where the samples of its first hours are still kept and its hours counted them all
        $this->assertSame($rare ? '2099-03-14' : '2099-03-13', $results['the update first'][1]);
        foreach ($results as $order => $result) {
            $this->assertSame($results['the update first'], $result, $order);
        }
    }
}
