<?php

/**
 * Matomo - free/libre analytics platform
 *
 * @link    https://matomo.org
 * @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later
 */

namespace Piwik\Plugins\FeinwerkUptimeMonitor\tests\Integration;

use Piwik\Db;
use Piwik\NoAccessException;
use Piwik\Option;
use Piwik\Plugins\FeinwerkUptimeMonitor\API;
use Piwik\Plugins\FeinwerkUptimeMonitor\Check\CheckResult;
use Piwik\Plugins\FeinwerkUptimeMonitor\Check\Kind;
use Piwik\Plugins\FeinwerkUptimeMonitor\Check\Outcome;
use Piwik\Plugins\FeinwerkUptimeMonitor\Check\Target;
use Piwik\Plugins\FeinwerkUptimeMonitor\FeinwerkUptimeMonitor;
use Piwik\Plugins\FeinwerkUptimeMonitor\Report\UptimeReport;
use Piwik\Plugins\FeinwerkUptimeMonitor\Store\CheckStore;
use Piwik\Plugins\FeinwerkUptimeMonitor\Store\RollupStore;
use Piwik\Plugins\FeinwerkUptimeMonitor\Store\Schema;
use Piwik\Plugins\FeinwerkUptimeMonitor\Store\TargetStore;
use Piwik\Plugins\FeinwerkUptimeMonitor\SystemSettings;
use Piwik\Tests\Framework\Fixture;
use Piwik\Tests\Framework\Mock\FakeAccess;
use Piwik\Tests\Framework\TestCase\IntegrationTestCase;

/**
 * getResponseTimes with a grain (tracker processing time by the hour): the hours or UTC days whose middle lies in the
 * period, one for each cell of the strip, days from the stored day rows and the running day, which has none yet, by the
 * same rule; without a grain (auto) the answer stays as it was.
 *
 * @group FeinwerkUptimeMonitor
 */
class ResponseTimesGrainTest extends IntegrationTestCase
{
    private int $processing = 0;

    public function provideContainerConfig()
    {
        return ['Piwik\\Access' => new FakeAccess()];
    }

    public function setUp(): void
    {
        parent::setUp();
        FakeAccess::clearAccess(true);
        Fixture::loadAllTranslations();
        (new FeinwerkUptimeMonitor())->install();
        foreach (Schema::tables() as $table) {
            Db::query('TRUNCATE TABLE ' . Schema::table($table));
        }
        Option::deleteLike('fw_uptimemonitor_%');
        Fixture::createWebsite('2026-01-01 00:00:00', 0, 'Shop', 'https://shop.example/');
        $this->processing = (new TargetStore())->processingTargetId();
    }

    public function tearDown(): void
    {
        Fixture::resetTranslations();
        parent::tearDown();
    }

    /** one hour row of the processing time */
    private function hour(string $hour, ?int $p50, ?int $p95 = null, ?int $max = null, int $samples = 10, int $bulk = 0): void
    {
        Db::query('INSERT INTO ' . Schema::table(Schema::HOUR) . ' (idtarget, hour, source, samples, bulk_samples, ms_p50, ms_p95, ms_max)'
            . " VALUES (?, ?, 'local', ?, ?, ?, ?, ?)", [$this->processing, $hour, $p50 === null ? 0 : $samples, $bulk, $p50, $p95 ?? $p50, $max ?? $p50]);
    }

    /** one stored day row of the processing time */
    private function day(string $day, int $p50): void
    {
        Db::query('INSERT INTO ' . Schema::table(Schema::DAY) . ' (idtarget, day, source, samples, bulk_samples, ms_p50, ms_p95, ms_max)'
            . " VALUES (?, ?, 'local', 240, 0, ?, ?, ?)", [$this->processing, $day, $p50, 2 * $p50, 3 * $p50]);
    }

    /** every hour of [from, to), UTC, with the hour's number as its median */
    private function everyHour(string $from, string $to): void
    {
        for ($t = strtotime($from . ' UTC'); $t < strtotime($to . ' UTC'); $t += 3600) {
            $this->hour(gmdate('Y-m-d H:i:s', $t), 10 + (int) gmdate('G', $t));
        }
    }

    private static function site(string $zone): int
    {
        return Fixture::createWebsite('2026-01-01 00:00:00', 0, 'Zone ' . $zone, 'https://zone.example/', 1, null, null, $zone);
    }

    private function target(): Target
    {
        return (new TargetStore())->get(0, Kind::PROCESSING);
    }

    /** the answer of a grain at a fixed time, as the API asks for it (the whole period, not cut at now) */
    private function series(string $now, string $grain, string $period, string $date, int $idSite = 0, ?Target $target = null): array
    {
        $at = (int) strtotime($now . ' UTC');
        $report = new UptimeReport(static fn(): int => $at);
        $range = $report->range(0, $period, $date, $idSite, false);

        return $report->responseTimes($target ?? $this->target(), $range, 'all', $grain, $period);
    }

    private static function api(array $params): array
    {
        return API::getInstance()->getResponseTimes(...($params + ['idSite' => 0, 'targetKey' => 'processing']));
    }

    private function assertBadRequest(array $params, string $needle): void
    {
        try {
            self::api($params);
            $this->fail('no error');
        } catch (\Exception $e) {
            $this->assertSame(400, $e->getCode(), $e->getMessage());
            $this->assertStringContainsString($needle, $e->getMessage());
        }
    }

    public function test_day_readsTheStoredDayRows_notTheHours(): void
    {
        $this->everyHour('2026-03-09 00:00:00', '2026-03-16 00:00:00');
        foreach (range(9, 15) as $d) {
            $this->day(sprintf('2026-03-%02d', $d), 100 + $d);
        }
        $points = $this->series('2026-04-01 00:00:00', 'day', 'week', '2026-03-11');
        $this->assertSame(array_map(static fn(int $d): array => [sprintf('2026-03-%02dT00:00:00Z', $d), 100 + $d, 2 * (100 + $d), 3 * (100 + $d), 240], range(9, 15)),
            array_map(static fn(array $p): array => [$p['time'], $p['p50Ms'], $p['p95Ms'], $p['maxMs'], $p['samples']], $points));
        $this->assertSame(['time', 'source', 'samples', 'p50Ms', 'p95Ms', 'maxMs', 'uptimePercent', 'upSamples', 'slow', 'slowHours'], array_keys($points[0]),
            'the shape of every grain (slow for the processing time, slowHours for its days)');
    }

    /** Before noon UTC too: "the days that lie mostly inside the period up to now" (auto) would leave the running day out. */
    public function test_day_theRunningDayAndTheOneBefore_fromTheirHours_untilTheirRowsAreStored(): void
    {
        $this->day('2026-03-11', 111);
        $this->day('2026-03-12', 112);
        // 13 March: not rolled up yet (00:20 UTC, before the first full run), 14 March: running
        $this->hour('2026-03-12 09:00:00', 5);
        $this->hour('2026-03-13 09:00:00', 40, 90, 200, 30);
        $this->hour('2026-03-13 10:00:00', 60, 120, 400, 10);
        $this->hour('2026-03-13 11:00:00', 70, 70, 70, 4);
        $this->hour('2026-03-14 00:00:00', 33, 44, 55, 6);
        $points = $this->series('2026-03-14 00:20:00', 'day', 'week', '2026-03-14');
        $this->assertSame([
            ['2026-03-11T00:00:00Z', 111, 222, 333, 240],
            ['2026-03-12T00:00:00Z', 112, 224, 336, 240],
            ['2026-03-13T00:00:00Z', 40, 120, 400, 44],
            ['2026-03-14T00:00:00Z', 33, 44, 55, 6],
        ], array_map(static fn(array $p): array => [$p['time'], $p['p50Ms'], $p['p95Ms'], $p['maxMs'], $p['samples']], $points));
        // a stored row wins over the hours
        $this->day('2026-03-13', 500);
        $this->assertSame([111, 112, 500, 33], array_column($this->series('2026-03-14 00:20:00', 'day', 'week', '2026-03-14'), 'p50Ms'));
    }

    /** Yesterday's row of the server's checks is stored, the one from outside not yet (their hours came later): both show. */
    public function test_day_theDayBefore_eachSideByItself(): void
    {
        $targets = new TargetStore();
        $targets->syncDefaults([['idSite' => 0, 'key' => 'tracker', 'kind' => Kind::TRACKER, 'url' => 'https://matomo.example.com/matomo.php', 'extra' => []]]);
        $tracker = $targets->get(0, 'tracker');
        (new RollupStore())->upsertHours([['idtarget' => $tracker->id, 'hour' => '2026-03-13 09:00:00', 'source' => 'external', 'samples' => 60,
            'up_samples' => 60, 'measured_seconds' => 3600, 'up_seconds' => 3600, 'ms_p50' => 100, 'ms_p95' => 200, 'ms_max' => 300, 'cert_not_after' => null]]);
        Db::query('INSERT INTO ' . Schema::table(Schema::DAY) . ' (idtarget, day, source, samples, up_samples, measured_seconds, up_seconds, ms_p50, ms_p95, ms_max)'
            . " VALUES (?, '2026-03-13', 'local', 1440, 1440, 86400, 86400, 10, 20, 30)", [$tracker->id]);
        $points = $this->series('2026-03-14 00:20:00', 'day', 'week', '2026-03-13', 0, $tracker);
        $this->assertSame([['external', 100], ['local', 10]], array_map(static fn(array $p): array => [$p['source'], $p['p50Ms']], $points));
    }

    public function test_day_anOldDayWithoutARow_isNotMadeUpFromItsHours(): void
    {
        $this->everyHour('2026-03-10 00:00:00', '2026-03-11 00:00:00');
        $this->assertSame([], $this->series('2026-04-01 00:00:00', 'day', 'week', '2026-03-11'));
    }

    public function test_day_theTrackerEndpoint_theRunningDayFromItsRawChecks(): void
    {
        $targets = new TargetStore();
        $targets->syncDefaults([['idSite' => 0, 'key' => 'tracker', 'kind' => Kind::TRACKER, 'url' => 'https://matomo.example.com/matomo.php', 'extra' => []]]);
        $tracker = $targets->get(0, 'tracker');
        $results = [];
        foreach (['09:00' => 10, '09:10' => 10, '09:20' => 10, '10:00' => 100, '10:10' => 200, '10:20' => 300, '10:30' => 400] as $at => $ms) {
            $results[] = new CheckResult($tracker->id, Outcome::UP, null, null, 200, ['total' => $ms], null, "2026-03-14 $at:00");
        }
        (new CheckStore())->insertMany($results);
        (new RollupStore())->rollHours('2026-03-14 09:00:00', '2026-03-14 11:00:00', 600, $this->processing);
        $points = $this->series('2026-03-14 10:35:00', 'day', 'week', '2026-03-14', 0, $tracker);
        $this->assertSame([['2026-03-14T00:00:00Z', 'local', 7, 100, 400, 400, 100.0, 7]], array_map('array_values', $points));
    }

    /**
     * @return array<string, array{string, string, string, string, string}> zone, period, date, first and last UTC day: those whose noon lies in the
     *         period (the zones around UTC-12 to UTC+14, a day each before and after a clock change)
     */
    public static function dayZones(): array
    {
        return [
            'UTC' => ['UTC', 'month', '2026-03-15', '2026-03-01', '2026-03-31'],
            'Berlin' => ['Europe/Berlin', 'month', '2026-03-15', '2026-03-01', '2026-03-31'],
            'Los Angeles' => ['America/Los_Angeles', 'month', '2026-03-15', '2026-03-01', '2026-03-31'],
            'Kolkata' => ['Asia/Kolkata', 'month', '2026-03-15', '2026-03-01', '2026-03-31'],
            'Auckland, summer (+13)' => ['Pacific/Auckland', 'week', '2026-03-11', '2026-03-08', '2026-03-14'],
            'Auckland, winter (+12)' => ['Pacific/Auckland', 'week', '2026-06-10', '2026-06-07', '2026-06-13'],
            'Auckland, the week that ends with the change (+13 to +12)' => ['Pacific/Auckland', 'week', '2026-04-01', '2026-03-29', '2026-04-04'],
            'Kiritimati (+14)' => ['Pacific/Kiritimati', 'week', '2026-03-11', '2026-03-08', '2026-03-14'],
            'UTC-12' => ['UTC-12', 'week', '2026-03-11', '2026-03-09', '2026-03-15'],
        ];
    }

    /** @dataProvider dayZones */
    public function test_day_oneUtcDayForEachLocalDay_theOneWhoseNoonLiesInIt(string $zone, string $period, string $date, string $first, string $last): void
    {
        for ($t = strtotime('2026-02-20 UTC'); $t < strtotime('2026-06-20 UTC'); $t += 86400) {
            $this->day(gmdate('Y-m-d', $t), 10);
        }
        $idSite = self::site($zone);
        $times = array_column($this->series('2026-12-01 00:00:00', 'day', $period, $date, $idSite), 'time');
        $this->assertSame([$first . 'T00:00:00Z', $last . 'T00:00:00Z'], [$times[0], end($times)]);

        $report = new UptimeReport(static fn(): int => (int) strtotime('2026-12-01 UTC'));
        $timeline = $report->timeline(0, $report->range(0, $period, $date, $idSite, false), 'all', $zone, $period);
        $starts = array_map('strtotime', array_column($timeline['cells'], 'time'));
        $starts[] = strtotime($timeline['end']);
        $this->assertCount(count($timeline['cells']), $times, 'one for each cell of the strip');
        foreach ($times as $i => $time) {
            $noon = strtotime($time) + 43200;
            $this->assertTrue($starts[$i] <= $noon && $noon < $starts[$i + 1], "$time: its noon lies in cell $i");
        }
    }

    /** @return array<string, array{string, string, string, string, int}> zone, date, first and last UTC hour, hours */
    public static function hourZones(): array
    {
        return [
            'UTC' => ['UTC', '2026-03-14', '2026-03-14T00:00:00Z', '2026-03-14T23:00:00Z', 24],
            'Berlin, the 23 h day' => ['Europe/Berlin', '2026-03-29', '2026-03-28T23:00:00Z', '2026-03-29T21:00:00Z', 23],
            'Berlin, the 25 h day' => ['Europe/Berlin', '2026-10-25', '2026-10-24T22:00:00Z', '2026-10-25T22:00:00Z', 25],
            'New York' => ['America/New_York', '2026-03-14', '2026-03-14T04:00:00Z', '2026-03-15T03:00:00Z', 24],
            'Kolkata (+5:30)' => ['Asia/Kolkata', '2026-03-14', '2026-03-13T18:00:00Z', '2026-03-14T17:00:00Z', 24],
            'Kathmandu (+5:45)' => ['Asia/Kathmandu', '2026-03-14', '2026-03-13T18:00:00Z', '2026-03-14T17:00:00Z', 24],
        ];
    }

    /** @dataProvider hourZones */
    public function test_hour_oneUtcHourForEachCellOfTheDay_theOneWhoseMiddleLiesInIt(string $zone, string $date, string $first, string $last, int $count): void
    {
        $from = strtotime($date . ' UTC') - 2 * 86400;
        $this->everyHour(gmdate('Y-m-d H:i:s', $from), gmdate('Y-m-d H:i:s', $from + 5 * 86400));
        $idSite = self::site($zone);
        $times = array_column($this->series('2026-12-01 00:00:00', 'hour', 'day', $date, $idSite), 'time');
        $this->assertSame([$first, $last, $count], [$times[0], end($times), count($times)]);

        $report = new UptimeReport(static fn(): int => (int) strtotime('2026-12-01 UTC'));
        $timeline = $report->timeline(0, $report->range(0, 'day', $date, $idSite, false), 'all', $zone, 'day');
        $starts = array_map('strtotime', array_column($timeline['cells'], 'time'));
        $starts[] = strtotime($timeline['end']);
        $this->assertCount(count($timeline['cells']), $times);
        foreach ($times as $i => $time) {
            $middle = strtotime($time) + 1800;
            $this->assertTrue($starts[$i] <= $middle && $middle < $starts[$i + 1], "$time: its middle lies in cell $i");
        }
    }

    public function test_hour_noDaysWhenTheHoursAreGone(): void
    {
        $this->day('2026-03-14', 40);
        $this->assertSame([], $this->series('2026-12-01 00:00:00', 'hour', 'day', '2026-03-14'));
        $this->assertSame([40], array_column($this->series('2026-12-01 00:00:00', 'auto', 'day', '2026-03-14'), 'p50Ms'), 'auto takes the day');
    }

    public function test_hour_anHourWithBulkRequestsOnly_hasARowWithoutValues(): void
    {
        $this->hour('2026-03-14 10:00:00', null, null, null, 0, 7);
        $points = $this->series('2026-12-01 00:00:00', 'hour', 'day', '2026-03-14');
        $this->assertSame([[0, null, null, null]], array_map(static fn(array $p): array => [$p['samples'], $p['p50Ms'], $p['p95Ms'], $p['maxMs']], $points));
    }

    /** @return array<string, array{string, string, string, string}> zone, period, date, the grain of getTimeline's strip */
    public static function strips(): array
    {
        return [
            'a day' => ['UTC', 'day', '2026-03-14', 'hour'],
            'a day of 25 hours' => ['Europe/Berlin', 'day', '2026-10-25', 'hour'],
            'a range of two days, one of 25 hours' => ['Europe/Berlin', 'range', '2026-10-24,2026-10-25', 'hour'],
            'a range of three days' => ['UTC', 'range', '2026-03-12,2026-03-14', 'day'],
            'a week' => ['UTC', 'week', '2026-03-14', 'day'],
            'a month' => ['Europe/Berlin', 'month', '2026-10-14', 'day'],
            'a year' => ['UTC', 'year', '2026-03-14', 'day'],
        ];
    }

    /** @dataProvider strips */
    public function test_timeline_followsTheStripOfTheSamePeriod(string $zone, string $period, string $date, string $grain): void
    {
        $idSite = self::site($zone);
        $day = explode(',', $date)[0];
        $this->hour($day . ' 10:00:00', 77);
        $this->day($day, 88);
        $points = $this->series('2026-12-01 00:00:00', 'timeline', $period, $date, $idSite);
        $this->assertSame([$grain === 'hour' ? 77 : 88], array_column($points, 'p50Ms'));
        $report = new UptimeReport(static fn(): int => (int) strtotime('2026-12-01 UTC'));
        $range = $report->range(0, $period, $date, $idSite, false);
        $this->assertSame($grain, $report->timeline(0, $range, 'all', $zone, $period)['grain']);
    }

    /** @return array<string, array{string, string, string, string, string}> zone, range, now, first and last cell's UTC day */
    public static function utcDayStrips(): array
    {
        return [
            'Auckland, winter (+12)' => ['Pacific/Auckland', '2026-05-01,2026-06-30', '2026-12-01 00:00:00', '2026-05-01', '2026-06-30'],
            'Auckland, winter, up to today, the running UTC day' => ['Pacific/Auckland', '2026-05-01,2026-06-30', '2026-06-30 05:00:00', '2026-05-01', '2026-06-30'],
            'Auckland, from summer (+13) into winter' => ['Pacific/Auckland', '2026-03-01,2026-05-31', '2026-12-01 00:00:00', '2026-02-28', '2026-05-31'],
            'UTC+12' => ['UTC+12', '2026-05-01,2026-06-30', '2026-12-01 00:00:00', '2026-05-01', '2026-06-30'],
            'UTC-12' => ['UTC-12', '2026-05-01,2026-06-30', '2026-12-01 00:00:00', '2026-05-02', '2026-07-01'],
            'UTC' => ['UTC', '2026-05-01,2026-06-30', '2026-12-01 00:00:00', '2026-05-01', '2026-06-30'],
            'Berlin' => ['Europe/Berlin', '2026-05-01,2026-06-30', '2026-12-01 00:00:00', '2026-05-01', '2026-06-30'],
            'Kiritimati (+14)' => ['Pacific/Kiritimati', '2026-05-01,2026-06-30', '2026-12-01 00:00:00', '2026-04-30', '2026-06-29'],
        ];
    }

    /**
     * L8 review of 5.6.0, SHOULD 5: a period longer than 31 days has a strip of UTC days. Where the website's midnight is
     * noon in UTC the strip counts the half day at each end to the later UTC day: its last cell had no value ("no request
     * measured"), the values' last day was the one before.
     *
     * @dataProvider utcDayStrips
     */
    public function test_timeline_utcDays_aValueForEveryCell(string $zone, string $date, string $now, string $first, string $last): void
    {
        $from = strtotime('2026-02-20 UTC');
        for ($t = $from; $t < strtotime('2026-07-05 UTC'); $t += 86400) {
            // as stored: every finished UTC day; the running one has hours only
            if ($t + 86400 <= strtotime($now . ' UTC')) {
                $this->day(gmdate('Y-m-d', $t), 10 + intdiv($t - $from, 86400));
            }
        }
        $this->hour('2026-06-30 01:00:00', 7);
        $idSite = self::site($zone);
        $report = new UptimeReport(static fn(): int => (int) strtotime($now . ' UTC'));
        $timeline = $report->timeline(0, $report->range(0, 'range', $date, $idSite, false), 'all', $zone, 'range');
        $cells = array_column($timeline['cells'], 'time');
        $this->assertSame(['utc', $first . 'T00:00:00Z', $last . 'T00:00:00Z'], [$timeline['days'], $cells[0], end($cells)]);

        $points = array_column($this->series($now, 'timeline', 'range', $date, $idSite), 'p50Ms', 'time');
        $this->assertSame([], array_values(array_diff($cells, array_keys($points))), 'every cell has its value');
        // beside them at most the two days whose noon is the period's start or end
        $this->assertLessThanOrEqual(1, count(array_diff(array_keys($points), $cells)));
        $this->assertSame(10 + intdiv(strtotime($first . ' UTC') - $from, 86400), $points[$cells[0]]);
        $this->assertSame($now < '2026-07-01' ? 7 : 10 + intdiv(strtotime($last . ' UTC') - $from, 86400), $points[end($cells)]);
    }

    /** A strip of the website's own days (up to 31 days) and grain day: one for each, the day at the end is no more than offered. */
    public function test_timeline_ownDays_whereMidnightIsNoonInUtc(): void
    {
        for ($t = strtotime('2026-06-01 UTC'); $t < strtotime('2026-06-20 UTC'); $t += 86400) {
            $this->day(gmdate('Y-m-d', $t), 10);
        }
        $idSite = self::site('Pacific/Auckland');
        $days = static fn(array $points): array => array_map(static fn(array $p): string => substr($p['time'], 5, 5), $points);
        $week = ['06-07', '06-08', '06-09', '06-10', '06-11', '06-12', '06-13'];
        $this->assertSame($week, $days($this->series('2026-12-01 00:00:00', 'day', 'week', '2026-06-10', $idSite)));
        $this->assertSame(array_merge($week, ['06-14']), $days($this->series('2026-12-01 00:00:00', 'timeline', 'week', '2026-06-10', $idSite)));
    }

    /** local and external rows of one target, hours and days, and a running day of both sources */
    private function bothSources(): Target
    {
        $targets = new TargetStore();
        $targets->syncDefaults([['idSite' => 0, 'key' => 'tracker', 'kind' => Kind::TRACKER, 'url' => 'https://matomo.example.com/matomo.php', 'extra' => []]]);
        $tracker = $targets->get(0, 'tracker');
        $row = static fn(string $hour, string $source, int $ms, int $up = 60): array => ['idtarget' => $tracker->id, 'hour' => $hour, 'source' => $source,
            'samples' => 60, 'up_samples' => $up, 'measured_seconds' => 3600, 'up_seconds' => 60 * $up, 'ms_p50' => $ms, 'ms_p95' => 2 * $ms,
            'ms_max' => 3 * $ms, 'cert_not_after' => null];
        (new RollupStore())->upsertHours([
            $row('2026-03-13 09:00:00', 'external', 100), $row('2026-03-13 09:00:00', 'local', 10, 45), $row('2026-03-13 10:00:00', 'external', 120),
            $row('2026-03-13 10:00:00', 'local', 12), $row('2026-03-14 00:00:00', 'external', 140), $row('2026-03-14 00:00:00', 'local', 14),
        ]);
        (new CheckStore())->insertMany([
            new CheckResult($tracker->id, Outcome::UP, null, null, 200, ['total' => 14], null, '2026-03-14 00:10:00')]);
        // the results from outside store the running day too, at once (rollExternalDaysFor())
        foreach ([['2026-03-12', 'external', 900], ['2026-03-12', 'local', 90], ['2026-03-13', 'external', 110], ['2026-03-14', 'external', 145]] as [$day, $source, $ms]) {
            Db::query('INSERT INTO ' . Schema::table(Schema::DAY) . ' (idtarget, day, source, samples, up_samples, measured_seconds, up_seconds, ms_p50, ms_p95, ms_max)'
                . ' VALUES (?, ?, ?, 1440, 1440, 86400, 86400, ?, ?, ?)', [$tracker->id, $day, $source, $ms, $ms, $ms]);
        }

        return $tracker;
    }

    /** @return array<string, array{string, string, string, list<array{string, string, int}>}> grain, period, source, points */
    public static function sources(): array
    {
        $hours = [['13T09', 'external', 100], ['13T09', 'local', 10], ['13T10', 'external', 120], ['13T10', 'local', 12]];
        // the 13th and the running 14th from outside are stored, the server's are not yet
        $days = [['12T00', 'external', 900], ['12T00', 'local', 90], ['13T00', 'external', 110], ['13T00', 'local', 10], ['14T00', 'external', 145],
            ['14T00', 'local', 14]];
        $of = static fn(array $rows, string $source): array => array_values(array_filter($rows, static fn(array $r): bool => $r[1] === $source));

        return [
            'hours, both' => ['hour', 'day', 'all', $hours],
            'hours, local' => ['hour', 'day', 'local', $of($hours, 'local')],
            'hours, external' => ['hour', 'day', 'external', $of($hours, 'external')],
            'timeline of a day, local' => ['timeline', 'day', 'local', $of($hours, 'local')],
            'days, both, in the order of their time' => ['day', 'week', 'all', $days],
            'days, local' => ['day', 'week', 'local', $of($days, 'local')],
            'days, external' => ['day', 'week', 'external', $of($days, 'external')],
            'timeline of a week, external' => ['timeline', 'week', 'external', $of($days, 'external')],
        ];
    }

    /**
     * The source applies to every read of a grain (the hours, the stored days, the days without a row yet), and the points
     * come by time and source whatever read they are from.
     *
     * @dataProvider sources
     */
    public function test_everyGrain_onlyTheSourceAskedFor_byTimeAndSource(string $grain, string $period, string $source, array $expected): void
    {
        $tracker = $this->bothSources();
        // the raw checks of the 13th: the median of the checks, not of the hours (12)
        $results = [];
        foreach ([8, 9, 10, 11, 12] as $i => $ms) {
            $results[] = new CheckResult($tracker->id, Outcome::UP, null, null, 200, ['total' => $ms], null, "2026-03-13 09:0$i:00");
        }
        (new CheckStore())->insertMany($results);
        $at = (int) strtotime('2026-03-14 00:20:00 UTC');
        $report = new UptimeReport(static fn(): int => $at);
        $points = $report->responseTimes($tracker, $report->range(0, $period, '2026-03-13', 0, false), $source, $grain, $period);
        $this->assertSame($expected, array_map(static fn(array $p): array => [substr($p['time'], 8, 5), $p['source'], $p['p50Ms']], $points));
    }

    /** A grain counts the checks that answered too: the values are theirs alone. Without a grain the answer is as before. */
    public function test_upSamples_withAGrainOnly(): void
    {
        $tracker = $this->bothSources();
        $points = $this->series('2026-03-14 00:20:00', 'hour', 'day', '2026-03-13', 0, $tracker);
        $this->assertSame(['time', 'source', 'samples', 'p50Ms', 'p95Ms', 'maxMs', 'uptimePercent', 'upSamples'], array_keys($points[0]));
        $this->assertSame([['external', 60, 60], ['local', 60, 45], ['external', 60, 60], ['local', 60, 60]],
            array_map(static fn(array $p): array => [$p['source'], $p['samples'], $p['upSamples']], $points));
        $points = $this->series('2026-03-14 00:20:00', 'auto', 'day', '2026-03-13', 0, $tracker);
        $this->assertSame(['time', 'source', 'samples', 'p50Ms', 'p95Ms', 'maxMs', 'uptimePercent'], array_keys($points[0]));
        // a tracking request measured always has a value
        $this->hour('2026-03-13 10:00:00', 40, 60, 80, 12);
        $points = $this->series('2026-03-14 00:20:00', 'hour', 'day', '2026-03-13');
        $this->assertSame([[12, 12]], array_map(static fn(array $p): array => [$p['samples'], $p['upSamples']], $points));
    }

    /**
     * With a grain the API asks for the whole period, not up to now: cut at now, the running UTC day was missing before
     * noon UTC and the running hour before its 30th minute. Rows ahead of any clock tell, whenever the test runs.
     */
    public function test_api_aGrain_coversTheWholePeriod_notUpToNow(): void
    {
        $this->hour('2099-03-14 12:00:00', 40);
        $this->day('2099-03-14', 50);
        $ask = static fn(string $grain, string $period = 'day'): array => array_column(
            self::api(['period' => $period, 'date' => '2099-03-14', 'grain' => $grain]), 'p50Ms');
        $this->assertSame([[40], [50], [40], [50]], [$ask('hour'), $ask('day'), $ask('timeline'), $ask('timeline', 'week')]);
        $this->assertSame([], $ask('auto'), 'without a grain up to now, as before');
    }

    /**
     * Each hour or day of the processing time says whether it counts as slow, by the rule of the last hour's key figure
     * (Thresholds::processingSlow()): above the setting "Slow tracker from (ms)" and from 20 measured requests on. The
     * page counts these cells ("3 hours above 1,000 ms"); without a grain the answer stays as it was.
     */
    public function test_slow_eachPointOfTheProcessingTime_byTheRuleOfTheKeyFigure(): void
    {
        $this->hour('2026-03-14 08:00:00', 1240, null, null, 20);
        $this->hour('2026-03-14 09:00:00', 1240, null, null, 19);
        $this->hour('2026-03-14 10:00:00', 1000, null, null, 40);
        $this->hour('2026-03-14 11:00:00', 1001, null, null, 40);
        $this->hour('2026-03-14 12:00:00', 40, null, null, 40);
        $this->hour('2026-03-14 13:00:00', null);
        $slow = static fn(array $points): array => array_map(static fn(array $p): array => [substr($p['time'], 11, 2), $p['slow'] ?? null], $points);
        $expected = [['08', true], ['09', false], ['10', false], ['11', true], ['12', false], ['13', false]];
        $this->assertSame($expected, $slow(self::api(['period' => 'day', 'date' => '2026-03-14', 'grain' => 'timeline'])),
            'from 20 requests on, above the limit; 19 requests or the limit itself are not slow; no value is not slow');
        $this->assertSame($expected, $slow(self::api(['period' => 'day', 'date' => '2026-03-14', 'grain' => 'hour'])));
        $this->assertArrayNotHasKey('slow', self::api(['period' => 'day', 'date' => '2026-03-14'])[0], 'without a grain as before');

        $this->day('2026-03-14', 1500);
        $this->assertSame([['00', true]], $slow(self::api(['period' => 'week', 'date' => '2026-03-14', 'grain' => 'day'])), 'a day by the same rule');

        $settings = new SystemSettings();
        $settings->slowTrackerMs->setValue(1500);
        $settings->save();
        $this->assertSame([['00', false]], $slow(self::api(['period' => 'week', 'date' => '2026-03-14', 'grain' => 'day'])), 'the limit of the setting');
    }

    public function test_api_auto_isTheDefault_andAnswersAsBefore(): void
    {
        $this->everyHour('2026-03-13 18:00:00', '2026-03-14 19:00:00');
        $idSite = self::site('Asia/Kolkata');
        $day = ['period' => 'day', 'date' => '2026-03-14', 'timezoneOf' => $idSite];
        $auto = self::api($day);
        // as before: every hour that overlaps the local day, also the one at its end that counts half
        $this->assertSame(['2026-03-13T18:00:00Z', '2026-03-14T18:00:00Z', 25], [$auto[0]['time'], end($auto)['time'], count($auto)]);
        $this->assertSame($auto, self::api($day + ['grain' => 'auto']));
        $this->assertCount(24, self::api($day + ['grain' => 'timeline']));
        $this->assertCount(24, self::api($day + ['grain' => 'hour']));
        $this->day('2026-03-14', 40);
        $this->assertSame([40], array_column(self::api(['period' => 'week', 'date' => '2026-03-14', 'timezoneOf' => $idSite, 'grain' => 'day']), 'p50Ms'));
    }

    /** Days name their slow hours too: a slow morning does not move the day's median above the limit. */
    public function test_slowHours_ofEachDay_nullOnceTheHoursAreGone(): void
    {
        $today = gmdate('Y-m-d');
        $day = static fn(int $ago): string => gmdate('Y-m-d', strtotime($today . ' UTC') - $ago * 86400);
        foreach ([2 => [1500, 1500, 40], 3 => [40, 40]] as $ago => $hours) {
            foreach ($hours as $h => $ms) {
                $this->hour($day($ago) . sprintf(' %02d:00:00', 8 + $h), $ms, null, null, 30);
            }
            $this->day($day($ago), 200);
        }
        $this->hour($day(2) . ' 12:00:00', 5000, null, null, 19); // too few requests
        $this->hour($day(2) . ' 13:00:00', 1000, null, null, 30); // the limit itself is not above it
        $this->day($day(95), 1500);

        $points = self::api(['period' => 'range', 'date' => $day(96) . ',' . $day(2), 'grain' => 'day']);
        $this->assertSame([$day(95) => null, $day(3) => 0, $day(2) => 2],
            array_combine(array_map(static fn(array $p): string => substr($p['time'], 0, 10), $points), array_column($points, 'slowHours')));
        $this->assertSame([true, false, false], array_column($points, 'slow'), "the days' own medians");

        $hours = self::api(['period' => 'day', 'date' => $day(2), 'grain' => 'hour']);
        $this->assertArrayNotHasKey('slowHours', $hours[0]);
    }

    public function test_api_badGrain_andHoursOfALongPeriod_are400(): void
    {
        $day = ['period' => 'day', 'date' => '2026-03-14'];
        $this->assertBadRequest($day + ['grain' => 'minute'], "'grain' does not accept 'minute'. Allowed: auto, hour, day, timeline");
        $this->assertBadRequest($day + ['grain' => ['hour']], "'grain'");
        $this->assertBadRequest(['period' => 'year', 'date' => '2026-03-14', 'grain' => 'hour'], "'period'");
        $this->assertBadRequest(['period' => 'range', 'date' => '2026-03-01,2026-04-01', 'grain' => 'hour'], "at most 31 days");
        $this->assertSame([], self::api(['period' => 'month', 'date' => '2026-03-14', 'grain' => 'hour']), 'a month of 31 days is allowed');
        $this->assertSame([], self::api(['period' => 'year', 'date' => '2026-03-14', 'grain' => 'timeline']));
    }

    public function test_api_everyGrain_noAccessForAnonymousViewersAndUsersWithoutAccess(): void
    {
        foreach (['auto', 'hour', 'day', 'timeline'] as $grain) {
            foreach ([['anonymous', [1]], ['nobody', []]] as [$login, $view]) {
                FakeAccess::clearAccess(false, [], $view, $login);
                try {
                    self::api(['period' => 'day', 'date' => '2026-03-14', 'grain' => $grain]);
                    $this->fail("$login, $grain: no error");
                } catch (NoAccessException $e) {
                    $this->assertNotSame('', $e->getMessage());
                }
            }
        }
    }
}
