<?php

/**
 * Matomo - free/libre analytics platform
 *
 * @link    https://matomo.org
 * @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later
 */

namespace Piwik\Plugins\FeinwerkUptimeMonitor\tests\Integration\Store;

use Piwik\Db;
use Piwik\Option;
use Piwik\Plugins\FeinwerkUptimeMonitor\FeinwerkUptimeMonitor;
use Piwik\Plugins\FeinwerkUptimeMonitor\Math\UptimeMath;
use Piwik\Plugins\FeinwerkUptimeMonitor\Store\RollupStore;
use Piwik\Plugins\FeinwerkUptimeMonitor\Store\Schema;
use Piwik\Plugins\FeinwerkUptimeMonitor\Store\Sql;
use Piwik\Plugins\FeinwerkUptimeMonitor\Store\StateStore;
use Piwik\Plugins\FeinwerkUptimeMonitor\Store\TargetStore;
use Piwik\Tests\Framework\TestCase\IntegrationTestCase;

/**
 * The day values of the processing time (Peter, 2026-11-29, 1b): the median and the 95 % value of all measured requests of
 * the UTC day while its samples are all still there, else of the hours' values weighted by their requests; a true value
 * is never replaced by an approximation. Fixed days, no dependence on today.
 *
 * @group FeinwerkUptimeMonitor
 */
class ProcessingDaysTest extends IntegrationTestCase
{
    private const DAY = '2026-03-14';
    private const NEXT = '2026-03-15';

    private int $processing = 0;
    private RollupStore $rollup;

    public function setUp(): void
    {
        parent::setUp();
        (new FeinwerkUptimeMonitor())->install();
        foreach (Schema::tables() as $table) {
            Db::query('TRUNCATE TABLE ' . Schema::table($table));
        }
        Option::deleteLike('fw_uptimemonitor_%');
        $this->processing = (new TargetStore())->processingTargetId();
        $this->rollup = new RollupStore();
    }

    /**
     * Samples spread over an hour of the day, in the order of their time.
     *
     * @param int[] $values
     */
    private static function samples(int $hour, array $values, string $day = self::DAY, int $bulk = 0): void
    {
        $rows = [];
        foreach (array_values($values) as $i => $ms) {
            $rows[] = [gmdate('Y-m-d H:i:s', strtotime("$day 00:00:00 UTC") + $hour * 3600 + intdiv($i * 3600, count($values))), $ms, 0];
        }
        for ($i = 0; $i < $bulk; $i++) {
            $rows[] = [sprintf('%s %02d:59:59', $day, $hour), 9000, 1];
        }
        Sql::insertRows(Schema::table(Schema::SAMPLE), ['sampled_at', 'ms', 'is_bulk'], $rows);
    }

    /** one hour row of the processing time, as a run wrote it */
    private function hour(int $hour, int $samples, ?int $p50, ?int $p95 = null, int $bulk = 0, string $day = self::DAY): void
    {
        Db::query('INSERT INTO ' . Schema::table(Schema::HOUR) . ' (idtarget, hour, source, samples, bulk_samples, ms_p50, ms_p95, ms_max)'
            . " VALUES (?, ?, 'local', ?, ?, ?, ?, ?)",
            [$this->processing, sprintf('%s %02d:00:00', $day, $hour), $samples, $bulk, $p50, $p95 ?? $p50, $p95 ?? $p50]);
    }

    private function rollHours(string $day = self::DAY): void
    {
        $this->rollup->rollProcessingHours("$day 00:00:00", gmdate('Y-m-d H:i:s', strtotime("$day 00:00:00 UTC") + 86400), $this->processing);
    }

    private function rollDay(string $day = self::DAY): void
    {
        $this->rollup->rollDays($day, gmdate('Y-m-d', strtotime("$day UTC") + 86400), 60, $this->processing);
    }

    /** @return array{0: int, 1: int, 2: ?int, 3: ?int, 4: ?int}|null samples, bulk, p50, p95, maximum */
    private static function values(?array $row): ?array
    {
        $int = static fn($v): ?int => $v === null ? null : (int) $v;

        return $row === null ? null : [(int) $row['samples'], (int) $row['bulk_samples'], $int($row['ms_p50']), $int($row['ms_p95']), $int($row['ms_max'])];
    }

    private function stored(string $day = self::DAY): ?array
    {
        return self::values($this->rollup->days([$this->processing], $day, gmdate('Y-m-d', strtotime("$day UTC") + 86400))[0] ?? null);
    }

    private function running(string $day = self::DAY): ?array
    {
        return self::values($this->rollup->unstoredDays($this->processing, true, $day, gmdate('Y-m-d', strtotime("$day UTC") + 86400))[0] ?? null);
    }

    private static function mark(): string
    {
        return (string) Option::get('fw_uptimemonitor_true_days');
    }

    /** the values are those of exactly these requests */
    private static function valuesOf(array $ms, int $bulk = 0): array
    {
        return [count($ms), $bulk, UptimeMath::percentile($ms, 50), UptimeMath::percentile($ms, 95), $ms === [] ? null : max($ms)];
    }

    /** @return array<string, array{array<int, array{int, int}>, array{int, int, int}}> hour => [requests, ms]; requests of the day, median, 95 % value */
    public static function reviewInputs(): array
    {
        $quiet = array_fill(0, 24, [2, 20]);

        return [
            'one busy hour, 23 quiet ones' => [[10 => [500, 400]] + $quiet, [546, 400, 400]],
            'two busy hours, 22 quiet ones' => [[10 => [500, 400], 11 => [500, 400]] + $quiet, [1044, 400, 400]],
            'office hours: 10 hours of 100, 14 of 5' => [array_fill(8, 10, [100, 200]) + array_fill(0, 24, [5, 20]), [1070, 200, 200]],
        ];
    }

    /**
     * L8 review of 5.6.0, BLOCKER 1: these days read 20 ms (and 20 or 400 ms for 95 %).
     *
     * @dataProvider reviewInputs
     */
    public function test_reviewInputs_fromTheSamples(array $hours, array $expected): void
    {
        foreach ($hours as $hour => [$requests, $ms]) {
            self::samples($hour, array_fill(0, $requests, $ms));
        }
        $this->rollHours();
        $this->assertSame($expected, array_slice(array_merge(array_slice($this->running(), 0, 1), array_slice($this->running(), 2, 2)), 0, 3));
        $this->rollDay();
        $this->assertSame([$expected[0], 0, $expected[1], $expected[2], max(array_column($hours, 1))], $this->stored());
    }

    /** @dataProvider reviewInputs */
    public function test_reviewInputs_fromTheHoursWhenTheSamplesAreGone(array $hours, array $expected): void
    {
        foreach ($hours as $hour => [$requests, $ms]) {
            $this->hour($hour, $requests, $ms);
        }
        $this->assertSame([$expected[0], 0, $expected[1], $expected[2], max(array_column($hours, 1))], $this->running());
        $this->rollDay();
        $this->assertSame([$expected[0], 0, $expected[1], $expected[2], max(array_column($hours, 1))], $this->stored());
    }

    /** @return array<string, array{list<array>, ?int, ?int}> hours (requests, p50, p95, bulk requests), the day's p50 and p95 */
    public static function weighted(): array
    {
        return [
            'one hour' => [[[30, 40, 90]], 40, 90],
            'one request' => [[[1, 40, 40]], 40, 40],
            'the heavier hour wins' => [[[30, 40, 90], [10, 60, 120], [4, 70, 70]], 40, 120],
            'half the weight is enough (nearest rank)' => [[[10, 40, 50], [10, 60, 70]], 40, 70],
            'one request more than half' => [[[10, 40, 50], [11, 60, 70]], 60, 70],
            'ties: hours with the same value add up' => [[[6, 60, 80], [5, 40, 80], [4, 60, 80]], 60, 80],
            'ties below the rest' => [[[3, 20, 30], [10, 50, 60], [4, 20, 30], [4, 20, 30]], 20, 60],
            'in the order of the values, not of the hours' => [[[5, 90, 100], [5, 10, 300], [5, 50, 200]], 50, 300],
            'p95: the top 5 % lie in one light hour' => [[[95, 10, 20], [5, 10, 900]], 10, 20],
            'p95: a little more than 5 %' => [[[94, 10, 20], [6, 10, 900]], 10, 900],
            'p95 of two hours' => [[[1, 10, 20], [1, 10, 30]], 10, 30],
            'p95 of 20 requests is the 19th' => [[[19, 10, 20], [1, 10, 30]], 10, 20],
            'p95 and p50 are sorted on their own' => [[[60, 10, 900], [40, 80, 100]], 10, 900],
            'bulk requests weigh nothing: the values are not made of them' => [[[10, 40, 50, 500], [11, 60, 70]], 60, 70],
            'weight 0 counts nothing' => [[[0, 5, 5], [3, 40, 90], [0, 900, 900]], 40, 90],
            'only weight 0: no value' => [[[0, 5, 5]], null, null],
            'bulk requests only: no value' => [[[0, null, null]], null, null],
            'an hour of bulk requests beside another' => [[[0, null, null], [2, 40, 90]], 40, 90],
        ];
    }

    /** @dataProvider weighted */
    public function test_approximation_weighsTheHoursByTheirRequests(array $hours, ?int $p50, ?int $p95): void
    {
        foreach ($hours as $i => $hour) {
            [$requests, $hourP50, $hourP95] = $hour;
            $this->hour(3 * $i, $requests, $hourP50, $hourP95, $hour[3] ?? ($hourP50 === null ? 5 : 0));
        }
        $this->assertSame([$p50, $p95], array_slice($this->running(), 2, 2));
        $this->rollDay();
        $this->assertSame([$p50, $p95], array_slice($this->stored(), 2, 2));
        $this->assertSame('', self::mark(), 'no true value stored');
    }

    /** Any day: the stored values are those of its requests written out, and those of the running day before it. */
    public function test_trueValues_equalThePercentilesOfTheRawSamples(): void
    {
        mt_srand(5601);
        for ($round = 0; $round < 8; $round++) {
            $day = gmdate('Y-m-d', strtotime('2026-03-01 UTC') + $round * 86400);
            $all = [];
            $bulk = 0;
            foreach (range(0, 23) as $hour) {
                if (mt_rand(0, 3) === 0) {
                    continue;
                }
                $ms = [];
                for ($i = mt_rand(1, $round === 0 ? 3 : 60); $i > 0; $i--) {
                    $ms[] = mt_rand(0, mt_rand(0, 9) === 0 ? 30000 : 120);
                }
                $b = mt_rand(0, 2);
                self::samples($hour, $ms, $day, $b);
                array_push($all, ...$ms);
                $bulk += $b;
            }
            // the neighbours' samples are no part of it
            self::samples(-1, [55555], $day);
            self::samples(24, [66666], $day);
            $this->rollHours($day);
            $this->assertSame(self::valuesOf($all, $bulk), $this->running($day));
            $this->rollDay($day);
            $this->assertSame(self::valuesOf($all, $bulk), $this->stored($day), $day);
            Db::query('TRUNCATE TABLE ' . Schema::table(Schema::SAMPLE));
        }
    }

    /**
     * Two hours whose true values differ from the weighted ones (40 / 20 requests): 22 ms and 400 ms against 20 and 400.
     */
    private function twoHours(): array
    {
        $nine = array_merge(array_fill(0, 21, 20), array_fill(0, 19, 400));
        $ten = array_merge(array_fill(0, 9, 22), array_fill(0, 11, 30));
        self::samples(9, $nine, self::DAY, 2);
        self::samples(10, $ten, self::DAY, 1);
        $this->rollHours();

        return [self::valuesOf(array_merge($nine, $ten), 3), [60, 3, 20, 400, 400]];
    }

    /** @return array<string, array{string}> what changes the samples after the hours were rolled up */
    public static function incomplete(): array
    {
        $delete = 'DELETE FROM %s WHERE ';

        return [
            'all gone' => [$delete . '1 = 1'],
            'the first half of the day gone' => [$delete . "sampled_at < '2026-03-14 10:00:00'"],
            'one request of the first hour gone' => [$delete . "sampled_at >= '2026-03-14 09:00:00' ORDER BY sampled_at LIMIT 1"],
            'one request of the last hour gone' => [$delete . "sampled_at >= '2026-03-14 10:00:00' AND is_bulk = 0 LIMIT 1"],
            'one bulk request gone' => [$delete . "sampled_at < '2026-03-14 10:00:00' AND is_bulk = 1 LIMIT 1"],
            'one more in an hour that is over' => ["INSERT INTO %s (sampled_at, ms) VALUES ('2026-03-14 09:30:00', 1)"],
            'one more bulk request there' => ["INSERT INTO %s (sampled_at, ms, is_bulk) VALUES ('2026-03-14 09:30:00', 1, 1)"],
            'a request before the first hour with a row' => ["INSERT INTO %s (sampled_at, ms) VALUES ('2026-03-14 00:00:00', 1)"],
            'as many as before, but not in the same hours' => ["UPDATE %s SET sampled_at = '2026-03-14 09:30:00' WHERE is_bulk = 0 AND sampled_at >= '2026-03-14 10:00:00' LIMIT 1"],
            'as many as before in each hour, another median' => ['UPDATE %s SET ms = 400 WHERE ms = 20 LIMIT 2'],
            'as many as before in each hour, another 95 % value' => ['UPDATE %s SET ms = 30 WHERE ms = 400 LIMIT 17'],
            'as many as before in each hour, another maximum' => ['UPDATE %s SET ms = 500 WHERE ms = 400 LIMIT 1'],
            'as many as before in each hour, another kind' => ["UPDATE %s SET is_bulk = 1 WHERE is_bulk = 0 AND sampled_at < '2026-03-14 10:00:00' LIMIT 1"],
        ];
    }

    /** @dataProvider incomplete */
    public function test_samplesNotAsTheHoursCountedThem_theHoursDecide(string $change): void
    {
        [$true, $weighted] = $this->twoHours();
        $this->assertNotSame($true, $weighted);
        Db::query(sprintf($change, Schema::table(Schema::SAMPLE)));
        $this->assertSame($weighted, $this->running());
        $this->rollDay();
        $this->assertSame($weighted, $this->stored());
        $this->assertSame('', self::mark());
    }

    /** The last hour lost its first samples, and as many came after its row was written: the number alone would lie. */
    public function test_theLastHoursFirstSamplesGone_andOthersCame(): void
    {
        [, $weighted] = $this->twoHours();
        $sample = Schema::table(Schema::SAMPLE);
        Db::query("DELETE FROM $sample WHERE sampled_at >= '2026-03-14 10:00:00' AND is_bulk = 0 ORDER BY sampled_at LIMIT 6");
        Sql::insertRows($sample, ['sampled_at', 'ms', 'is_bulk'], array_fill(0, 9, ['2026-03-14 10:59:59', 7000, 0]));
        $this->assertSame($weighted, $this->running());
    }

    public function test_samplesAsTheHoursCountedThem_theSamplesDecide(): void
    {
        [$true] = $this->twoHours();
        $this->assertSame($true, $this->running());
        $this->assertSame('', self::mark(), 'reading marks nothing');
        $this->rollDay();
        $this->assertSame($true, $this->stored());
        $this->assertSame(self::DAY, self::mark());
    }

    /** An hour row without any request has nothing to compare. */
    public function test_anHourRowWithoutRequests_takesNothingAway(): void
    {
        [$true] = $this->twoHours();
        $this->hour(8, 0, null);
        $this->hour(11, 0, null);
        $this->assertSame($true, $this->running());
    }

    /** The other way round: a row that counted none is right only while there are none. */
    public function test_anHourRowWithoutRequests_whoseHourHasSome(): void
    {
        [, $weighted] = $this->twoHours();
        $this->hour(8, 0, null);
        self::samples(8, [1]);
        $this->assertSame($weighted, $this->running());
    }

    public function test_bulkRequestsOnly_noValue(): void
    {
        self::samples(9, [], self::DAY, 4);
        $this->rollHours();
        $this->assertSame([0, 4, null, null, null], $this->running());
        $this->rollDay();
        $this->assertSame([0, 4, null, null, null], $this->stored());
        $this->assertSame('', self::mark());
    }

    /**
     * Requests go on while the day runs: what came after the last run's count is not in the row's numbers, and not in its
     * values (a median above the row's maximum would be the first thing to see).
     */
    public function test_theRunningDay_endsWithTheLastRunsCount(): void
    {
        self::samples(8, [10, 10, 10]);
        Sql::insertRows(Schema::table(Schema::SAMPLE), ['sampled_at', 'ms', 'is_bulk'],
            [['2026-03-14 09:01:00', 30, 0], ['2026-03-14 09:05:07', 9, 1], ['2026-03-14 09:05:07', 50, 0]]);
        $this->rollHours();
        $counted = [5, 1, 10, 50, 50];
        $this->assertSame($counted, $this->running());
        // the same second, later in this hour, from a server whose clock is behind, the hours after it (no row yet)
        Sql::insertRows(Schema::table(Schema::SAMPLE), ['sampled_at', 'ms', 'is_bulk'], [['2026-03-14 09:05:07', 7000, 0], ['2026-03-14 09:05:08', 7000, 0],
            ['2026-03-14 09:05:08', 7000, 1], ['2026-03-14 09:59:59', 7000, 0], ['2026-03-14 09:00:10', 7000, 0], ['2026-03-14 10:00:00', 7000, 0],
            ['2026-03-14 13:30:00', 7000, 0]]);
        $this->assertSame($counted, $this->running());
        // stored by the same rule
        $this->rollDay();
        $this->assertSame($counted, $this->stored());
        $this->assertSame(self::DAY, self::mark());
        // and the next run counts them
        $this->rollHours();
        $this->assertSame([11, 2, 7000, 7000, 7000], $this->running());
    }

    /** A sample from a server whose clock is ahead lies in an hour that no run has rolled up yet, with an early id. */
    public function test_theRunningDay_aSampleOfTheNextHourStoredEarly(): void
    {
        Sql::insertRows(Schema::table(Schema::SAMPLE), ['sampled_at', 'ms', 'is_bulk'],
            [['2026-03-14 10:00:20', 7000, 0], ['2026-03-14 09:01:00', 30, 0], ['2026-03-14 09:02:00', 50, 0], ['2026-03-14 09:03:00', 70, 0]]);
        $this->rollup->rollProcessingHours('2026-03-14 08:00:00', '2026-03-14 10:00:00', $this->processing);
        $this->hour(8, 2, 900);
        $this->assertSame([5, 0, 50, 900, 900], $this->running(), 'the hour before has no samples: weighted');
        self::samples(8, [900, 900]);
        $this->rollup->rollProcessingHours('2026-03-14 08:00:00', '2026-03-14 10:00:00', $this->processing);
        $this->assertSame([5, 0, 70, 900, 900], $this->running());
        $this->assertNotSame(70, (new RollupStore())->approximatedProcessingDays($this->processing, self::DAY, self::NEXT)[0]['ms_p50']);
    }

    /** The value that was the 95 % one of all requests is not lost when their samples are. */
    public function test_aTrueValue_isNeverReplacedByAnApproximation(): void
    {
        [$true] = $this->twoHours();
        $this->rollDay();
        $this->assertSame($true, $this->stored());
        // the samples expire between two runs, from their start
        foreach (["sampled_at < '2026-03-14 09:20:00'", "sampled_at < '2026-03-14 10:00:00'", '1 = 1'] as $expired) {
            Db::query('DELETE FROM ' . Schema::table(Schema::SAMPLE) . ' WHERE ' . $expired);
            $this->rollDay();
            $this->assertSame($true, $this->stored(), $expired);
        }
        // the counts are the hours' ones as before, the values stay
        $this->hour(12, 5, 700, 900);
        $this->rollDay();
        $this->assertSame([65, 3, $true[2], $true[3], 900], $this->stored());
    }

    public function test_aTrueValue_isReplacedByATrueOne(): void
    {
        $this->twoHours();
        $this->rollDay();
        self::samples(12, array_fill(0, 200, 700));
        $this->rollHours();
        $this->rollDay();
        $this->assertSame([260, 3, 700, 700, 700], $this->stored());
    }

    /** A row of before the update holds the median of the hours' medians: it gives way. So does one without a value. */
    public function test_aRowFromBefore_givesWay(): void
    {
        $old = 'INSERT INTO ' . Schema::table(Schema::DAY) . " (idtarget, day, source, samples, ms_p50, ms_p95, ms_max) VALUES (?, ?, 'local', 1, 1, 1, 1)";
        Db::query($old, [$this->processing, self::DAY]);
        Db::query($old, [$this->processing, '2026-03-12']);
        $this->hour(9, 10, 40, 80);
        $this->hour(9, 10, 40, 80, 0, '2026-03-12');
        // while no true value is stored, and before the first one
        $this->rollDay();
        $this->assertSame([10, 0, 40, 80, 80], $this->stored());
        Option::set('fw_uptimemonitor_true_days', self::DAY);
        $this->rollDay('2026-03-12');
        $this->assertSame([10, 0, 40, 80, 80], $this->stored('2026-03-12'));
        // from it on a value stays, and only a value
        Db::query('UPDATE ' . Schema::table(Schema::DAY) . ' SET ms_p50 = 5, ms_p95 = 6 WHERE day = ?', [self::DAY]);
        $this->rollDay();
        $this->assertSame([10, 0, 5, 6, 80], $this->stored());
        Db::query('UPDATE ' . Schema::table(Schema::DAY) . ' SET ms_p50 = NULL, ms_p95 = NULL WHERE day = ?', [self::DAY]);
        $this->rollDay();
        $this->assertSame([10, 0, 40, 80, 80], $this->stored());
        // a day after it without a row (the runs stopped for days)
        $this->hour(9, 10, 70, 90, 0, self::NEXT);
        $this->rollDay(self::NEXT);
        $this->assertSame([10, 0, 70, 90, 90], $this->stored(self::NEXT));
    }

    /** The mark is the earliest day with a true value; a later one never moves it. */
    public function test_theMark_isTheEarliestTrueDay(): void
    {
        foreach (['2026-03-16', self::DAY, self::NEXT] as $day) {
            self::samples(9, [10, 20, 30], $day);
            $this->rollHours($day);
        }
        $this->rollDay('2026-03-16');
        $this->assertSame('2026-03-16', self::mark());
        $this->rollup->rollDays(self::DAY, '2026-03-16', 60, $this->processing);
        $this->assertSame(self::DAY, self::mark(), 'the earliest of the days rolled');
        $this->rollDay('2026-03-16');
        $this->assertSame(self::DAY, self::mark());
    }

    /** Several days at once: each by its own samples, and an approximation before the first true day is none of the true ones. */
    public function test_severalDays_eachByItsOwnSamples(): void
    {
        $old = 'INSERT INTO ' . Schema::table(Schema::DAY) . " (idtarget, day, source, samples, ms_p50, ms_p95, ms_max) VALUES (?, ?, 'local', 1, 1, 1, 1)";
        foreach (['2026-03-13', self::DAY, self::NEXT] as $day) {
            Db::query($old, [$this->processing, $day]);
        }
        $this->hour(9, 10, 40, 80, 0, '2026-03-13');
        self::samples(9, [10, 20, 30]);
        $this->rollHours();
        // the day after the true one: no samples, and stored before the mark was set
        $this->hour(9, 10, 70, 90, 0, self::NEXT);
        $this->rollup->rollDays('2026-03-13', '2026-03-16', 60, $this->processing);
        $this->assertSame([[10, 0, 40, 80, 80], [3, 0, 20, 30, 30], [10, 0, 70, 90, 90]],
            [$this->stored('2026-03-13'), $this->stored(), $this->stored(self::NEXT)]);
        $this->assertSame(self::DAY, self::mark());
    }

    /** A run that dies between the two must never leave a true value that the mark does not protect. */
    public function test_theMark_isSetBeforeTheValueIsStored(): void
    {
        $this->twoHours();
        $day = Schema::table(Schema::DAY);
        Db::exec("CREATE TRIGGER fwum_test_refuse BEFORE INSERT ON $day FOR EACH ROW SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'refused'");
        try {
            $this->rollDay();
            $this->fail('the row was written');
        } catch (\PHPUnit\Framework\AssertionFailedError $e) {
            throw $e;
        } catch (\Throwable $e) {
            $this->assertStringContainsString('refused', $e->getMessage());
        } finally {
            Db::exec('DROP TRIGGER fwum_test_refuse');
        }
        $this->assertSame(self::DAY, self::mark());
        $this->assertNull($this->stored());
    }

    /** @return array<string, array{string}> */
    public static function brokenMarks(): array
    {
        return array_map(static fn(string $mark): array => [$mark], ['garbage' => 'garbage', 'empty' => '', 'zero' => '0', 'no such day' => '2026-02-30',
            'no month' => '2026-13-01', 'the zero date' => '0000-00-00', 'with a time' => '2026-03-14 00:00:00', 'one digit' => '2026-3-14',
            'a line break after it' => "2026-03-14\n", 'a quote' => "2026-03-14'", 'a number' => '20260314']);
    }

    /**
     * NIT 1 of the L8 review of 5.6.0, part 2: an option that holds no date counts as none and heals. MySQL 8.0.16 and newer
     * refuse to compare a DATE with such a text (error 1525), MariaDB and MySQL 5.7 only warn: so the reader is tested, and
     * that the day is right.
     *
     * @dataProvider brokenMarks
     */
    public function test_aBrokenMark_countsAsNone(string $mark): void
    {
        Option::set('fw_uptimemonitor_true_days', $mark);
        $this->assertSame('', RollupStore::firstTrueDay());
        [$true] = $this->twoHours();
        $this->rollDay();
        $this->assertSame($true, $this->stored());
        $this->assertSame(self::DAY, self::mark());
        $this->assertSame(self::DAY, RollupStore::firstTrueDay());
    }

    /**
     * NIT 4 of the L8 review of 5.6.0, part 2: another run (the lock was lost) noted an earlier day after this one read the
     * mark, behind this process's cache of the options: the mark only ever moves back.
     */
    public function test_theMark_anotherRunMovedItBack_stays(): void
    {
        $this->twoHours();
        $option = \Piwik\Common::prefixTable('option');
        $this->assertSame('', self::mark(), 'read, and cached');
        $write = "REPLACE INTO `$option` (option_name, option_value, autoload) VALUES ('fw_uptimemonitor_true_days', '2026-03-01', 0)";
        Db::query($write);
        $this->rollDay();
        Option::clearCachedOption('fw_uptimemonitor_true_days');
        $this->assertSame('2026-03-01', self::mark());
    }

    /** Bulk requests count as well: an hour some of whose bulk requests are gone keeps its row. */
    public function test_anHourWhoseBulkRequestsAreGoneInPart_keepsItsRow(): void
    {
        $this->hour(9, 3, 21, 29, 5);
        self::samples(9, [10, 20, 30], self::DAY, 1);
        $this->rollHours();
        $row = $this->rollup->hours([$this->processing], self::DAY . ' 09:00:00', self::DAY . ' 10:00:00')[0];
        $this->assertSame([3, 5, 21, 29, 29], self::values($row));
    }

    /** An hour's row is written anew when it counted as many requests as there are: its values are those of the samples. */
    public function test_anHourRowWithAsManyRequests_isWrittenAnew(): void
    {
        $this->hour(9, 3, 1, 2);
        self::samples(9, [10, 20, 30]);
        $this->rollHours();
        $row = $this->rollup->hours([$this->processing], self::DAY . ' 09:00:00', self::DAY . ' 10:00:00')[0];
        $this->assertSame([3, 0, 20, 30, 30], self::values($row));
    }

    /** Results from outside weigh every hour the same, as before, whatever the number of their checks. */
    public function test_resultsFromOutside_areNotWeighted(): void
    {
        $row = static fn(string $hour, int $checks, int $p50, int $p95): array => ['idtarget' => 9, 'hour' => self::DAY . " $hour:00:00",
            'source' => StateStore::EXTERNAL, 'samples' => $checks, 'up_samples' => $checks, 'measured_seconds' => 3600, 'up_seconds' => 3600,
            'ms_p50' => $p50, 'ms_p95' => $p95, 'ms_max' => $p95, 'cert_not_after' => null];
        $this->rollup->upsertHours([$row('09', 600, 400, 500), $row('10', 2, 20, 30), $row('11', 2, 21, 31)]);
        $this->assertSame([[604, 0, 21, 500, 500]], array_map([self::class, 'values'], $this->rollup->unstoredDays(9, false, self::DAY, self::NEXT)));
        $this->rollDay();
        $this->assertSame([604, 0, 21, 500, 500], self::values($this->rollup->days([9], self::DAY, self::NEXT)[0]));
        $this->rollup->rollExternalDaysFor([self::DAY]);
        $this->assertSame([604, 0, 21, 500, 500], self::values($this->rollup->days([9], self::DAY, self::NEXT)[0]));
        $this->assertSame('', self::mark());
    }
}
