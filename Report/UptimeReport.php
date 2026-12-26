<?php

/**
 * Matomo - free/libre analytics platform
 *
 * @link    https://matomo.org
 * @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later
 */

namespace Piwik\Plugins\FeinwerkUptimeMonitor\Report;

use Piwik\Date;
use Piwik\Period\Factory as PeriodFactory;
use Piwik\Plugins\FeinwerkUptimeMonitor\Check\Kind;
use Piwik\Plugins\FeinwerkUptimeMonitor\Check\Outcome;
use Piwik\Plugins\FeinwerkUptimeMonitor\Check\Target;
use Piwik\Plugins\FeinwerkUptimeMonitor\Check\Thresholds;
use Piwik\Plugins\FeinwerkUptimeMonitor\External\ExternalResults;
use Piwik\Plugins\FeinwerkUptimeMonitor\Http\AddressGuard;
use Piwik\Plugins\FeinwerkUptimeMonitor\Math\LocalClock;
use Piwik\Plugins\FeinwerkUptimeMonitor\Math\UptimeMath;
use Piwik\Plugins\FeinwerkUptimeMonitor\Runner\CheckRunner;
use Piwik\Plugins\FeinwerkUptimeMonitor\Runner\Freshness;
use Piwik\Plugins\FeinwerkUptimeMonitor\Store\IncidentStore;
use Piwik\Plugins\FeinwerkUptimeMonitor\Store\Retention;
use Piwik\Plugins\FeinwerkUptimeMonitor\Store\RollupStore;
use Piwik\Plugins\FeinwerkUptimeMonitor\Store\StateStore;
use Piwik\Plugins\FeinwerkUptimeMonitor\Store\TargetStore;
use Piwik\Plugins\FeinwerkUptimeMonitor\SystemSettings;
use Piwik\Plugins\FeinwerkUptimeMonitor\Targets\LoginHostOutage;
use Piwik\Plugins\FeinwerkUptimeMonitor\Targets\LoginHostSuggestion;
use Piwik\Site;

/**
 * The numbers behind the API and the screens: status, uptime with coverage, response times, outages, certificates.
 * Reads the hour rows for periods up to 31 days (kept 90 days) and the day rows (UTC days, kept 400 days) for longer
 * periods or when no hour rows are left.
 */
final class UptimeReport
{
    public const PERIODS = ['day', 'week', 'month', 'year', 'range'];
    public const SOURCES = ['all', StateStore::LOCAL, StateStore::EXTERNAL];
    /** the strips of getTimeline: every target, or grouped as the screens show them */
    public const GROUPS = ['all', 'matomo', 'website'];
    /** the points of getResponseTimes, see responseTimes() */
    public const GRAINS = ['auto', 'hour', 'day', 'timeline'];
    /** hour rows answer for periods of at most this many days */
    public const HOUR_ROWS_DAYS = 31;
    /**
     * a clock change makes a local day up to 2 hours longer (1 hour almost everywhere, 2 on Antarctica/Troll): a month
     * of 31 local days, or a range of two, can be that much longer and still counts as such
     */
    public const CLOCK_CHANGE = 7200;
    /**
     * One address checked from both sides, as the uptime page combines them (UptimePage.vue COMBINED): the first of
     * these that either side has. Down when either side finds it down, reachable when one side reaches it and none
     * finds it down, not checkable only when no side can check it. An address that cannot be checked from outside
     * takes the server's outcome alone (counts()).
     */
    private const COMBINED = [Outcome::DOWN, Outcome::UP, Outcome::NOT_CHECKABLE, self::STALE];
    private const STALE = 'stale';

    /** @var array|false|null the plugin that delivers results checked from outside now, read once per report; false: not yet */
    private array|false|null $outside = false;
    /** @var list<array> every such plugin, also one that delivers none now (ExternalResults::sources()) */
    private array $sources = [];
    /** the latest check from outside that status() left out because its source stopped (UTC) */
    private ?string $outsideLast = null;
    /** @var int[] the targets status() was asked for */
    private array $asked = [];

    public function __construct(private ?\Closure $now = null)
    {
    }

    /**
     * Whether results checked from outside count now: another plugin delivers them (ExternalResults::activeSource()).
     * Without one, old results from outside give no state and no certificate (status(), overview()).
     */
    public function outsideActive(): bool
    {
        return $this->outsideSource() !== null;
    }

    /**
     * When the latest of those results arrived, as that plugin says (ISO 8601 UTC); null while none count, before the
     * first ones, or when it does not say. Ask before the states are read: they are at least as new then, and an answer
     * never says that it knows results which it does not have.
     */
    public function outsideResultsAt(): ?string
    {
        return $this->outsideSource()['resultsAt'] ?? null;
    }

    /**
     * When one of the targets status() was asked for was last checked from outside, once those results count no longer
     * (ISO 8601 UTC). A source that ended its checks of all addresses took their states with it (endOutages()): then
     * when its latest results came, and once the source is gone too the end of the latest hour measured from outside, as
     * far as it was measured (where the checks from outside began in that very hour: its end, or now while it runs), as
     * IncidentStore::closeOpen() ends an outage. null while they count and when none is known. Ask after status().
     */
    public function outsideLastAt(): ?string
    {
        if ($this->outsideActive()) {
            return null;
        }
        $last = $this->outsideLast !== null ? (int) strtotime($this->outsideLast . ' UTC')
            : max([0, ...array_map(static fn(array $source): int => (int) strtotime((string) $source['resultsAt']), $this->sources)]);
        if ($last <= 0) {
            $measured = (new RollupStore())->lastMeasured($this->asked, StateStore::EXTERNAL, $this->now());
            $last = $measured !== null ? (int) strtotime($measured . ' UTC') : 0;
        }

        return $last > 0 ? self::iso($last) : null;
    }

    /** @return array{resultsAt: ?string, alerts: bool, pausedUntil: ?string}|null that plugin's entry of ExternalResults::sources(), null while none delivers */
    private function outsideSource(): ?array
    {
        if ($this->outside === false) {
            $this->sources = ExternalResults::sources();
            $this->outside = ExternalResults::activeOf($this->sources, $this->now());
        }

        return $this->outside;
    }

    public function now(): int
    {
        return $this->now !== null ? (int) ($this->now)() : time();
    }

    /**
     * The UTC time range [from, to) of a Matomo period in the website's timezone (UTC for idSite 0), cut at now.
     *
     * @return array{from: int, to: int, grain: string}
     * @throws \Exception when Matomo cannot read the date
     */
    public function range(int $idSite, string $period, string $date, int $timezoneOf = 0, bool $cutAtNow = true): array
    {
        // idSite 0 (Matomo itself) shown next to a website: that website's day
        $zoneSite = $idSite > 0 ? $idSite : $timezoneOf;
        $timezone = $zoneSite > 0 ? Site::getTimezoneFor($zoneSite) : 'UTC';
        $today = gmdate('Y-m-d', Date::adjustForTimezone($this->now(), $timezone));
        $built = PeriodFactory::makePeriodFromQueryParams($timezone, $period, self::absolute($period, $date, $today));
        // local midnight of the first day and of the day after the last one, as UTC instants
        $from = (int) strtotime($built->getDateStart()->setTimezone($timezone)->getDateStartUTC() . ' UTC');
        $to = (int) strtotime($built->getDateEnd()->setTimezone($timezone)->getDateEndUTC() . ' UTC') + 1;
        if ($cutAtNow) {
            $to = min($to, $this->now());
        }
        $grain = $to - $from <= self::HOUR_ROWS_DAYS * 86400 + self::CLOCK_CHANGE ? 'hour' : 'day';

        return ['from' => $from, 'to' => max($from, $to), 'grain' => $grain];
    }

    /**
     * The date with each relative word as the day it stands for, counted from the website's day now: today, now, yesterday, last
     * week, month or year, alone or on either side of a comma, and for period range lastN and previousN. Matomo counts
     * those of a range from the day of UTC moved into the timezone, so its last2 ends yesterday for a website west of UTC
     * during most of the day, and east of UTC while the website's day is already the next one.
     *
     * @param string $today Y-m-d in the website's timezone
     */
    private static function absolute(string $period, string $date, string $today): string
    {
        $day = static fn(string $change): string => gmdate('Y-m-d', (int) strtotime($change, (int) strtotime($today . ' UTC')));
        if ($period === 'range' && preg_match('/^(last|previous)(\d*)$/D', $date, $n) === 1) {
            // previousN: the same number of days, up to yesterday
            $end = $n[1] === 'last' ? 0 : 1;

            return $day('-' . ($end + max(1, (int) $n[2]) - 1) . ' days') . ',' . $day("-$end days");
        }

        return implode(',', array_map(static fn(string $part): string => match (true) {
            preg_match('/^(now|today)$/Di', $part) === 1 => $today,
            preg_match('/^yesterday(SameTime)?$/Di', $part) === 1 => $day('-1 day'),
            preg_match('/^last[ -]?(week|month|year)$/Di', $part, $unit) === 1 => $day('-1 ' . strtolower($unit[1])),
            default => $part,
        }, explode(',', $date)));
    }

    /**
     * @return Target[] the targets shown for a website (idSite 0: Matomo's, with the processing pseudo target)
     */
    public function targets(int $idSite): array
    {
        $targets = (new TargetStore())->forSite($idSite);
        if ($idSite === 0) {
            $processing = (new TargetStore())->get(0, Kind::PROCESSING);
            if ($processing !== null) {
                $targets[] = $processing;
            }
        }

        return $targets;
    }

    /**
     * Uptime, coverage, outages and response times per target and source.
     *
     * @return list<array{targetKey: string, kind: string, source: string, uptimePercent: ?float, coveragePercent: float, outages: int, samples: int, p50Ms: ?int, p95Ms: ?int, maxMs: ?int}>
     */
    public function uptime(int $idSite, array $range, string $source): array
    {
        $targets = $this->targets($idSite);
        $ids = array_map(static fn(Target $t): int => $t->id, $targets);
        $rows = $this->rows($ids, $range, $source);
        $outages = (new IncidentStore())->countOutages($ids, self::utc($range['from']), self::utc($range['to']), $source);
        $span = max(1, $range['to'] - $range['from']);

        $grouped = [];
        foreach ($rows as $row) {
            $grouped[$row['idtarget'] . '|' . $row['source']][] = $row;
        }
        $out = [];
        foreach ($targets as $target) {
            foreach (self::SOURCES as $src) {
                if ($src === 'all' || ($source !== 'all' && $src !== $source)) {
                    continue;
                }
                $group = $grouped[$target->id . '|' . $src] ?? [];
                if ($group === [] && $src === StateStore::EXTERNAL) {
                    continue;
                }
                [$measured, $up] = $this->sumInside($group, $range);
                $p50 = array_values(array_filter(array_column($group, 'ms_p50'), static fn($v): bool => $v !== null));
                $p95 = array_values(array_filter(array_column($group, 'ms_p95'), static fn($v): bool => $v !== null));
                $max = array_values(array_filter(array_column($group, 'ms_max'), static fn($v): bool => $v !== null));
                $isProcessing = $target->kind === Kind::PROCESSING;
                $uptime = UptimeMath::uptimePercent((int) $up, (int) $measured);
                $out[] = [
                    'targetKey' => $target->key,
                    'kind' => $target->kind,
                    'source' => $src,
                    'uptimePercent' => $isProcessing || $uptime === null ? null : round($uptime, 3),
                    'coveragePercent' => $isProcessing ? 0.0 : round(min(100.0, 100.0 * $measured / $span), 1),
                    'outages' => $outages[$target->id . '|' . $src] ?? 0,
                    'samples' => (int) array_sum(array_column($group, 'samples')),
                    'p50Ms' => UptimeMath::percentile(array_map('intval', $p50), 50),
                    'p95Ms' => UptimeMath::percentile(array_map('intval', $p95), 95),
                    'maxMs' => $max ? max(array_map('intval', $max)) : null,
                ];
            }
        }

        return $out;
    }

    /**
     * The hour strip: one cell per hour for a day, per local day (the website's timezone) for periods up to 31 days,
     * per UTC day beyond and once the hours are gone (onlyDaysLeft(); a single day is one cell then). A cell sums the switched-on targets of the group (see
     * groupTargets(); the processing time never counts): up when all measured time was up, down when none was, partial
     * between, none when nothing was measured, future after now. checks: how many checks the cell stands for, from the
     * same rows (mostChecks()): the targets of a run are checked together, so they do not add up.
     *
     * @param array{from: int, to: int, grain: string} $range from range()
     * @param string $timezone the timezone the local days follow (Matomo's names, also "UTC+2")
     * @param string $group all|matomo|website, see groupTargets()
     * @return array{grain: string, days: ?string, cells: list<array{time: string, measuredSeconds: int, upSeconds: int, checks: int, state: string}>,
     *               end: string, firstMeasured: ?string, measuredSince: ?string} end: the end of the last cell (the period's end; with UTC days the end
     *               of the last UTC day), so a client gives the last day its 23 or 25 hours on a clock change
     */
    public function timeline(int $idSite, array $range, string $source, string $timezone, string $period = '', string $group = 'all'): array
    {
        // the switched-on addresses, as on the screens (a switched-off address no longer counts)
        $ids = array_map(static fn(Target $t): int => $t->id, array_filter($this->groupTargets($idSite, $group),
            static fn(Target $t): bool => $t->kind !== Kind::PROCESSING && $t->enabled));
        $now = $this->now();
        $span = $range['to'] - $range['from'];
        // a fixed axis per period: a day in hours, a week and a month in the website's days, longer periods in UTC days
        $hourly = self::stripGrain($range, $period) === 'hour';
        $localDays = !$hourly && $span <= self::HOUR_ROWS_DAYS * 86400 + self::CLOCK_CHANGE;
        $rollups = new RollupStore();
        $cells = [];
        $grain = $hourly ? 'hour' : 'day';
        $days = $hourly ? null : 'local';
        // the end of the last cell: the period's end (a week's Sunday with a clock change has 23 or 25 hours, which the
        // cells' starts alone cannot tell)
        $end = $range['to'];
        $readTo = min($range['to'], $now);
        $hourRows = ($hourly || $localDays) && $ids !== [] && $readTo > $range['from']
            ? $rollups->hours($ids, self::utc(intdiv($range['from'], 3600) * 3600), self::utc($readTo), $source)
            : [];
        // UTC days also for a short period that began before the hours still kept: their day rows tell the whole of it. Without
        // any row of its own a group has the same cells as the others on the page
        [$first, $readDay] = self::utcDays($range['from'], $readTo);
        $onlyDays = $this->onlyDaysLeft($range['from']) && ($hourRows === [] || $rollups->days($ids, $first, $readDay, $source) !== []);
        if ($hourly && !$onlyDays) {
            // one cell per local hour from local midnight: on the UTC hour in whole-hour zones; in zones with half or
            // quarter hours (Asia/Kolkata, Asia/Kathmandu, UTC+5.5) each UTC hour row counts in the two cells it overlaps
            // with its part in each, so the day has 24 cells (23 or 25 on a daylight saving day)
            $cells = $this->spread($hourRows, LocalClock::hourStarts($range['from'], $range['to'], $timezone), $range['to'], $now);
        } elseif ($localDays && !$onlyDays) {
            // local days from local midnight to the next local midnight, also after a clock change; an hour row across
            // local midnight (zones with half or quarter hours) counts in both days with its part in each
            $cells = $this->spread($hourRows, LocalClock::dayStarts($range['from'], $range['to'], $timezone), $range['to'], $now);
        } else {
            // long periods, and short ones whose hourly values are gone (kept 90 days): UTC days, like uptime()
            $grain = 'day';
            $days = 'utc';
            $last = self::utcDays($range['from'], $range['to'])[1];
            for ($day = $first; $day < $last; $day = gmdate('Y-m-d', (int) strtotime($day . ' UTC') + 86400)) {
                $cells[(int) strtotime($day . ' UTC')] = [0, 0, 0];
            }
            $end = (int) strtotime($last . ' UTC');
            if ($ids !== []) {
                $dayRows = $rollups->days($ids, $first, $readDay, $source);
                foreach ($dayRows as $row) {
                    $t = (int) strtotime($row['day'] . ' UTC');
                    if (isset($cells[$t])) {
                        $cells[$t][0] += (int) $row['measured_seconds'];
                        $cells[$t][1] += (int) $row['up_seconds'];
                    }
                }
                foreach (self::mostChecks($dayRows, 'day') as $t => $checks) {
                    if (isset($cells[$t])) {
                        $cells[$t][2] = $checks;
                    }
                }
            }
        }
        $out = [];
        foreach ($cells as $t => [$measured, $up, $checks]) {
            $measured = (int) round($measured);
            $up = (int) round($up);
            if ($t >= $now) {
                $state = 'future';
            } else {
                $state = $measured <= 0 ? 'none' : ($up >= $measured ? 'up' : ($up <= 0 ? 'down' : 'partial'));
            }
            $out[] = ['time' => self::iso($t), 'measuredSeconds' => $measured, 'upSeconds' => $up, 'checks' => (int) round($checks), 'state' => $state];
        }

        // a period before the first measurement names the day the measurements start
        $first = $rollups->firstMeasured($ids, $source);
        $at = $first !== null ? (int) strtotime($first . ' UTC') : 0;
        // the period in which the measuring began says since when; looked up for that one only
        $begin = array_key_first($cells) ?? $range['from'];
        $since = $first !== null && $at + RollupStore::DAY > $begin && $at < $readTo ? $rollups->measuredSince($ids, $source, $first, $now) : 0;

        return ['grain' => $grain, 'days' => $days, 'cells' => $out, 'end' => self::iso($end),
            'firstMeasured' => $first !== null ? self::iso($at) : null,
            'measuredSince' => $since > $begin && $since <= $readTo ? self::iso($since) : null];
    }

    /**
     * Whether a period began before the hour rows that are still kept (Retention): some or all of its hours are gone, the
     * day rows tell the whole of it.
     */
    private function onlyDaysLeft(int $from): bool
    {
        return $from < $this->now() - Retention::HOUR_DAYS * 86400;
    }

    /**
     * The UTC days that lie mostly inside a period, as [first day, the day after the last one]: at least one, also for a
     * day of 23 hours at UTC+12 (Auckland, the start of summer time), in which no UTC day has its larger part.
     *
     * @return array{0: string, 1: string}
     */
    private static function utcDays(int $from, int $to): array
    {
        $first = gmdate('Y-m-d', $from + 43200);

        return [$first, max(gmdate('Y-m-d', $to + 43200), gmdate('Y-m-d', (int) strtotime($first . ' UTC') + 86400))];
    }

    /**
     * The cells of the hour strip over a whole period: hours for a day and a range up to two days, else days.
     *
     * @param array{from: int, to: int, grain: string} $range the whole period (range() without the cut at now)
     * @return string hour|day
     */
    private static function stripGrain(array $range, string $period): string
    {
        $short = $range['to'] - $range['from'] <= 2 * 86400 + self::CLOCK_CHANGE;

        return $period === 'day' || ($period !== 'week' && $period !== 'month' && $short) ? 'hour' : 'day';
    }

    /**
     * Sums hour rows into cells [start, next start), each row with the part of it that lies in a cell: a row of the
     * hour h counts in every cell it overlaps, the cell its start falls into and the ones after it up to h + 1 hour.
     * The part is measured against the part of the hour that had passed by now (the current hour row holds only the
     * seconds up to now), so whole-hour cells get whole rows, as before. An hour's checks (mostChecks()) count with the
     * same part.
     *
     * @param array[] $rows hour rows (hour, samples, measured_seconds, up_seconds)
     * @param int[] $starts the cells' starts, ascending
     * @param int $end the end of the last cell
     * @return array<int, array{0: float, 1: float, 2: float}> measured seconds, up seconds and checks by cell start
     */
    private function spread(array $rows, array $starts, int $end, int $now): array
    {
        $cells = [];
        foreach ($starts as $t) {
            $cells[$t] = [0.0, 0.0, 0.0];
        }
        $parts = array_map(static fn(array $row): array => [(int) strtotime($row['hour'] . ' UTC'),
            [(int) $row['measured_seconds'], (int) $row['up_seconds'], 0]], $rows);
        foreach (self::mostChecks($rows, 'hour') as $hour => $checks) {
            $parts[] = [$hour, [0, 0, $checks]];
        }
        $count = count($starts);
        foreach ($parts as [$hour, $values]) {
            // the last cell that starts at or before the hour (binary search; the first cell for a row before it)
            $j = 0;
            for ($lo = 0, $hi = $count - 1; $lo <= $hi;) {
                $mid = intdiv($lo + $hi, 2);
                if ($starts[$mid] <= $hour) {
                    $j = $mid;
                    $lo = $mid + 1;
                } else {
                    $hi = $mid - 1;
                }
            }
            for (; $j < $count && $starts[$j] < $hour + 3600; $j++) {
                $share = self::share($hour, $starts[$j], $starts[$j + 1] ?? $end, $now);
                foreach ($values as $k => $value) {
                    $cells[$starts[$j]][$k] += $share * $value;
                }
            }
        }

        return $cells;
    }

    /**
     * How many checks an hour (or UTC day) had: the most any one target had from one side. Every run checks the targets it
     * has together, so their checks are the same ones and are not added up. A row that measured nothing does not count:
     * the server cannot check that target.
     *
     * @param array[] $rows hour or day rows of the strip's targets
     * @param string $column hour|day
     * @return array<int, int> by the start of the hour or day
     */
    private static function mostChecks(array $rows, string $column): array
    {
        $most = [];
        foreach ($rows as $row) {
            if ((int) $row['measured_seconds'] > 0) {
                $start = (int) strtotime($row[$column] . ' UTC');
                $most[$start] = max($most[$start] ?? 0, (int) $row['samples']);
            }
        }

        return $most;
    }

    /**
     * The measured and up seconds of hour or day rows inside the range: day rows whole; hour rows with their part inside
     * [from, to): a day in a zone with half or quarter hours borrows no UTC hour from its neighbours.
     *
     * @param array[] $rows
     * @param array{from: int, to: int, grain: string} $range as rows() left it
     * @return array{0: int, 1: int}
     */
    private function sumInside(array $rows, array $range): array
    {
        if ($range['grain'] !== 'hour') {
            return [(int) array_sum(array_column($rows, 'measured_seconds')), (int) array_sum(array_column($rows, 'up_seconds'))];
        }
        $measured = 0.0;
        $up = 0.0;
        $now = $this->now();
        foreach ($rows as $row) {
            $share = self::share((int) strtotime($row['hour'] . ' UTC'), $range['from'], $range['to'], $now);
            $measured += $share * (int) $row['measured_seconds'];
            $up += $share * (int) $row['up_seconds'];
        }

        return [(int) round($measured), (int) round($up)];
    }

    /**
     * The part of the hour row [hour, hour + 3600) inside [from, to), of the part of that hour that had passed by now
     * (the row of the current hour holds only its seconds up to now): 1 for a whole hour inside, 0.5 for the half hour
     * at the edge of a day in UTC+5:30.
     */
    private static function share(int $hour, int $from, int $to, int $now): float
    {
        $passed = min($hour + 3600, $now) - $hour;
        if ($passed <= 0) {
            return 0.0;
        }
        $inside = min($hour + 3600, $to, $now) - max($hour, $from);

        return max(0.0, min(1.0, $inside / $passed));
    }

    /**
     * Response time series of one target. Grain auto: hours for periods up to 31 days, UTC days for longer ones and for
     * those that began before the hours still kept (rows()). Grain hour, day, or timeline (the grain of the period's strip): the UTC hours or UTC days whose
     * middle lies in the period. A percentile cannot be split between two cells as seconds can, so each value belongs
     * whole to the one cell of the strip that holds its middle: in zones with half hours the UTC hour's 30th minute, in
     * every zone the UTC day's noon. With days, grain timeline also has the day whose noon is the period's end (zones at
     * UTC+12 or UTC-12): a strip of UTC days ends with it, a strip of the website's days before it (tracker.ts
     * placePoints() takes what lies in its cells). Days come from the stored day rows; those that have none yet (the
     * running day, and the day before until the first run after midnight) are made as they will be stored
     * (RollupStore::unstoredDays()). With a grain, each point of the processing time also says whether it counts as slow,
     * by the rule of the last hour's key figure (Thresholds::processingSlow()) applied to that hour or day, so the page
     * can say how long the tracker was above the limit; a day also says how many of its hours were slow (slowHours, null
     * once its hour rows are no longer all there).
     *
     * @param array{from: int, to: int, grain: string} $range grain auto: cut at now; else the whole period
     * @param string $period for grain timeline
     * @return list<array{time: string, source: string, samples: int, p50Ms: ?int, p95Ms: ?int, maxMs: ?int, uptimePercent: ?float, upSamples?: int, slow?: bool, slowHours?: ?int}>
     *         upSamples with a grain other than auto, whose answer stays as it was; slow too, for the processing time only
     */
    public function responseTimes(Target $target, array $range, string $source, string $grain = 'auto', string $period = ''): array
    {
        $isProcessing = $target->kind === Kind::PROCESSING;
        $counted = $grain !== 'auto';
        $strip = $grain === 'timeline';
        if ($strip) {
            $grain = self::stripGrain($range, $period);
        }
        $rows = [];
        if ($strip && $grain === 'hour' && $this->onlyDaysLeft($range['from'])) {
            // the strip has UTC days then, see timeline()
            $rows = $this->dayRows($target, $range, $source, true);
            $grain = $rows === [] ? 'hour' : 'day';
        }
        if ($rows !== []) {
            // the day rows read above
        } elseif ($grain === 'hour') {
            $rows = (new RollupStore())->hours([$target->id], self::utc($range['from'] - 1800), self::utc($range['to'] - 1800), $source);
        } elseif ($grain === 'day') {
            $rows = $this->dayRows($target, $range, $source, $strip);
        } else {
            $rows = $this->rows([$target->id], $range, $source);
        }
        // the limit "Slow tracker from (ms)", read once for every point
        $limit = $counted && $isProcessing ? self::settings()['slowTrackerMs'] : 0;
        // a day's slow hours, also when its own median is not slow; the hour rows of a day are whole only as long as none of
        // them is deleted
        $slowHours = null;
        $wholeFrom = gmdate('Y-m-d', $this->now() - Retention::HOUR_DAYS * 86400 + 86399);
        if ($counted && $isProcessing && $grain === 'day' && $rows !== []) {
            $days = array_column($rows, 'day');
            $slowHours = (new RollupStore())->slowHoursByDay($target->id, max($wholeFrom, (string) min($days)),
                gmdate('Y-m-d', (int) strtotime(max($days) . ' UTC') + 86400), $limit);
        }
        $out = [];
        foreach ($rows as $row) {
            $time = (string) ($row['hour'] ?? $row['day'] . ' 00:00:00');
            $uptime = UptimeMath::uptimePercent((int) $row['up_seconds'], (int) $row['measured_seconds']);
            $point = [
                'time' => self::iso((int) strtotime($time . ' UTC')),
                'source' => (string) $row['source'],
                'samples' => (int) $row['samples'],
                'p50Ms' => $row['ms_p50'] !== null ? (int) $row['ms_p50'] : null,
                'p95Ms' => $row['ms_p95'] !== null ? (int) $row['ms_p95'] : null,
                'maxMs' => $row['ms_max'] !== null ? (int) $row['ms_max'] : null,
                'uptimePercent' => $isProcessing || $uptime === null ? null : round($uptime, 3),
            ];
            // the checks the values come from; a tracking request that was measured always has one
            if ($counted) {
                $point['upSamples'] = (int) $row[$isProcessing ? 'samples' : 'up_samples'];
            }
            if ($counted && $isProcessing) {
                $point['slow'] = Thresholds::processingSlow($point['samples'], $point['p50Ms'], $limit);
                if ($slowHours !== null) {
                    $point['slowHours'] = $row['day'] >= $wholeFrom ? ($slowHours[$row['day']] ?? 0) : null;
                }
            }
            $out[] = $point;
        }
        usort($out, static fn(array $a, array $b): int => [$a['time'], $a['source']] <=> [$b['time'], $b['source']]);

        return $out;
    }

    /**
     * The day rows of the UTC days whose noon lies in the period, also of those without a stored row yet.
     *
     * @param array{from: int, to: int, grain: string} $range the whole period
     * @param bool $strip also the day whose noon is the period's end, which a strip of UTC days counts to it (timeline())
     */
    private function dayRows(Target $target, array $range, string $source, bool $strip): array
    {
        $rollups = new RollupStore();
        // the first day with noon at or after the instant
        $first = gmdate('Y-m-d', $range['from'] + 43199);
        $end = $strip ? self::utcDays($range['from'], $range['to'])[1] : gmdate('Y-m-d', $range['to'] + 43199);
        $rows = $rollups->days([$target->id], $first, $end, $source);
        $now = $this->now();
        $isProcessing = $target->kind === Kind::PROCESSING;
        $yesterday = gmdate('Y-m-d', $now - 86400);
        $stored = [];
        foreach ($rows as $row) {
            $stored[$row['day'] . '|' . $row['source']] = true;
        }
        // a day of the processing time may be many samples to read: not again when its row is stored
        $from = max($first, $isProcessing && isset($stored[$yesterday . '|' . StateStore::LOCAL]) ? gmdate('Y-m-d', $now) : $yesterday);
        $to = min($end, gmdate('Y-m-d', $now + 86400));
        if ($from >= $to) {
            return $rows;
        }
        foreach ($rollups->unstoredDays($target->id, $isProcessing, $from, $to, $source) as $row) {
            if (!isset($stored[$row['day'] . '|' . $row['source']])) {
                $rows[] = $row;
            }
        }

        return $rows;
    }

    /**
     * The incidents that overlap the range, newest first, each with the part that lies inside it (startInPeriod,
     * durationInPeriodSeconds; UptimeMath::partIn()): an outage across midnight counts on each day only with its own
     * part, an open one up to now.
     *
     * @param array{from: int, to: int, grain: string} $range from range()
     * @param int|null $clearable the outage this user may count as reachable (LoginHostOutage::offered(), super users
     *        only); without it no row says so
     * @return list<array>
     */
    public function incidents(int $idSite, array $range, string $state, int $limit, string $source, ?int $clearable = null): array
    {
        $out = [];
        $now = $this->now();
        foreach ((new IncidentStore())->find($idSite, self::utc($range['from']), self::utc($range['to']), $state, $limit, $source) as $row) {
            $start = (int) strtotime($row['started_at'] . ' UTC');
            $end = $row['ended_at'] !== null ? (int) strtotime($row['ended_at'] . ' UTC') : null;
            $part = UptimeMath::partIn($start, $end, $range['from'], $range['to'], $now);
            $out[] = [
                'idIncident' => (int) $row['idincident'],
                'type' => (string) $row['kind'],
                'targetKey' => $row['target_key'] !== null ? (string) $row['target_key'] : null,
                'kind' => $row['target_kind'] !== null ? (string) $row['target_kind'] : null,
                'source' => (string) $row['source'],
                'start' => self::iso($start),
                'end' => $end !== null ? self::iso($end) : null,
                'durationSeconds' => ($end ?? $now) - $start,
                'startInPeriod' => self::iso($part['start']),
                'durationInPeriodSeconds' => $part['seconds'],
                'open' => $end === null,
                'openAtEnd' => (bool) $row['open_at_end'],
                'cause' => $row['cause'] !== null ? (string) $row['cause'] : null,
                'detail' => $row['detail'] !== null ? (string) $row['detail'] : null,
                'failedChecks' => (int) $row['down_samples'],
                'clearable' => $clearable === (int) $row['idincident'] && $row['kind'] === IncidentStore::OUTAGE && $end !== null,
            ];
        }

        return $out;
    }

    /**
     * Latest state of each target of a website: from the Matomo server, and from outside only while a source of such
     * results is active (outsideActive()). The certificate is the server's, else the one from outside. A state's note
     * (what to correct at the address, or why it cannot be checked) as $notes gives it to the user, per target; without
     * $notes every note is null: the caller decides who may read them, and without that decision none goes out.
     *
     * @return list<array>
     */
    public function status(int $idSite, bool $withUrls, ?NoteAccess $notes = null): array
    {
        $targets = $this->targets($idSite);
        $states = (new StateStore())->forTargets(array_map(static fn(Target $t): int => $t->id, $targets));
        $staleAfter = Freshness::now($this->now());
        // results checked from outside come with the other plugin's pulls: current between two of them
        $staleBySource = [StateStore::EXTERNAL => max($staleAfter, ExternalResults::STALE_AFTER)];
        $outside = $this->outsideActive();
        $this->outsideLast = null;
        $this->asked = [];
        $settings = self::settings();
        $guard = self::guard();
        $out = [];
        foreach ($targets as $target) {
            if ($target->kind === Kind::PROCESSING) {
                continue;
            }
            $this->asked[] = $target->id;
            $external = $states[$target->id][StateStore::EXTERNAL] ?? null;
            if (!$outside && $external !== null && $external['outcome'] !== Outcome::NOT_CHECKABLE) {
                $this->outsideLast = max($this->outsideLast, $external['checked_at']);
            }
            $bySource = [];
            $sides = self::sides($states[$target->id] ?? [], $outside);
            foreach ($sides as $source => $state) {
                $bySource[$source] = [
                    'outcome' => $state['outcome'],
                    'error' => $state['error'],
                    'note' => $notes !== null ? $notes->note($target, $state['note']) : null,
                    'httpStatus' => $state['status'],
                    'responseMs' => $state['ms_total'],
                    'checkedAt' => self::iso((int) strtotime($state['checked_at'] . ' UTC')),
                    // older than two check intervals: no longer current, never shown as reachable
                    'stale' => $this->now() - (int) strtotime($state['checked_at'] . ' UTC') > ($staleBySource[$source] ?? $staleAfter),
                ];
            }
            $cert = self::certOf($sides);
            $out[] = [
                'targetKey' => $target->key,
                'kind' => $target->kind,
                'url' => $withUrls ? $target->url : null,
                'urlSource' => $target->urlSource,
                'enabled' => $target->enabled,
                'lastCheckedAt' => $target->lastCheckedAt !== null ? self::iso((int) strtotime($target->lastCheckedAt . ' UTC')) : null,
                'serverRefuses' => self::refuses($guard, $target),
                'states' => $bySource,
                'certificate' => $cert !== null ? $this->certificate($cert, $settings) : null,
            ];
        }

        return $out;
    }

    /**
     * The other host the latest check of Matomo's interface ended on (LoginHostSuggestion), for super users: suggested
     * while that check reads down with unexpected content and the settings do not name the host, pending while they name
     * it by now and the next check uses it, inUse while the interface is up because they do.
     *
     * @param list<array> $rows status() of idSite 0
     * @return array{suggested: ?string, pending: ?string, inUse: ?string}
     */
    public function loginHosts(array $rows): array
    {
        $hosts = ['suggested' => null, 'pending' => null, 'inUse' => null];
        foreach ($rows as $row) {
            $state = $row['kind'] === Kind::UI && $row['enabled'] ? ($row['states'][StateStore::LOCAL] ?? null) : null;
            if ($state !== null && !$state['stale']) {
                $hosts = self::loginHostsBy($state['outcome'], $state['error']);
            }
        }

        return $hosts;
    }

    /**
     * loginHosts() by the interface's current result from the Matomo server.
     *
     * @return array{suggested: ?string, pending: ?string, inUse: ?string}
     */
    private static function loginHostsBy(?string $outcome, ?string $error): array
    {
        $elsewhere = $outcome === Outcome::DOWN && $error === Outcome::CONTENT;

        return [
            'suggested' => $elsewhere ? LoginHostSuggestion::current() : null,
            'pending' => $elsewhere ? LoginHostSuggestion::inUse() : null,
            'inUse' => $outcome === Outcome::UP ? LoginHostSuggestion::inUse() : null,
        ];
    }

    /**
     * The targets of a strip. Group all: every target of the website (idSite 0: Matomo's own). Group matomo: what runs
     * on the Matomo server for this website, Matomo's own addresses and the website's Tag Manager containers, whose
     * file Matomo serves. Group website: the website's own addresses and its tracking proxy.
     *
     * @return Target[]
     */
    public function groupTargets(int $idSite, string $group): array
    {
        if ($group === 'matomo') {
            $own = array_filter($this->targets(0), static fn(Target $t): bool => in_array($t->kind, Kind::INSTANCE, true));
            $containers = $idSite > 0
                ? array_filter($this->targets($idSite), static fn(Target $t): bool => $t->kind === Kind::CONTAINER) : [];

            return array_merge(array_values($own), array_values($containers));
        }
        $targets = $this->targets($idSite);

        return $group === 'website'
            ? array_values(array_filter($targets, static fn(Target $t): bool => $t->kind !== Kind::CONTAINER))
            : $targets;
    }

    /**
     * One row per website and one for Matomo (idSite 0): how many targets, how many are down or cannot be checked,
     * the last check, the soonest certificate expiry. Tag Manager containers count in Matomo's row, which names the
     * websites whose container is down (containersDown). While results checked from outside count (outsideActive()),
     * each target combines both sides as the uptime page does (COMBINED, counting()); the certificate is the server's,
     * else the one from outside, and the last check the newer of both; notCheckableOutside counts the targets of
     * notCheckable whose current result from outside is not checkable too; downFromServerOnly the targets of down that
     * only the server finds down while the latest result from outside reaches them (amber on the screens),
     * and downFromOutsideOnly those that only the outside finds down, both by aloneDown(), which names the limit. Four
     * queries for all websites, a fifth for the outages, open or recently ended, of the targets one side finds down, one
     * more while an outage of the interface can be counted as reachable (LoginHostOutage). Matomo's row also says whether a
     * plugin delivers results from outside now, when the latest arrived, whether it sends alerts and until when somebody
     * paused them (outsideSource): it may
     * fetch new ones as this is asked for, so a page made before it knows less. The callers ask for super users only.
     *
     * @return list<array{idSite: int, name: string, timezone: string, targets: int, off: int, up: int, down: int, notCheckable: int, stale: int, lastCheckedAt: ?string, certificateDaysLeft: ?int, certificateLevel: ?string, containersDown: list<array{idSite: int, name: string}>, notCheckableOutside: int, downFromServerOnly: int, downFromOutsideOnly: int, hints: int, trackerSetByHand: list<string>, suggestedLoginHost: ?string, loginHostPending: ?string, loginHostInUse: ?string, loginHostOutage: array{idIncident: int, start: string, end: string}|null, outsideSource: array{resultsAt: ?string, alerts: bool, pausedUntil: ?string}|null}>
     */
    public function overview(): array
    {
        $states = (new StateStore())->all();
        $now = $this->now();
        $staleAfter = Freshness::now($now);
        // results checked from outside: current between two of the other plugin's pulls, as in status()
        $staleOutside = max($staleAfter, ExternalResults::STALE_AFTER);
        $outside = $this->outsideActive();
        // the certificate thresholds and the guard once, not per target
        $settings = self::settings();
        $guard = self::guard();
        $names = [0 => 'Matomo'];
        $zones = [0 => 'UTC'];
        foreach ((new \Piwik\Plugins\SitesManager\Model())->getAllSites() as $site) {
            $names[(int) $site['idsite']] = \Piwik\Common::unsanitizeInputValue((string) $site['name']);
            $zones[(int) $site['idsite']] = (string) ($site['timezone'] ?? 'UTC');
        }
        $rows = [];
        // the targets that one side finds down: [idRow, idTarget, local, external, sides]
        $oneSided = [];
        foreach ((new TargetStore())->current() as $target) {
            if (!isset($names[$target->idSite])) {
                continue;
            }
            // a Tag Manager container is a file on the Matomo server: it counts with Matomo
            $idRow = $target->kind === Kind::CONTAINER ? 0 : $target->idSite;
            $row = $rows[$idRow] ?? ['idSite' => $idRow, 'name' => $names[$idRow],
                'timezone' => $zones[$idRow] ?? 'UTC', 'targets' => 0,
                'off' => 0, 'up' => 0, 'down' => 0, 'notCheckable' => 0, 'stale' => 0, 'lastCheckedAt' => null,
                'certificateDaysLeft' => null, 'certificateLevel' => null, 'containersDown' => [], 'notCheckableOutside' => 0,
                'downFromServerOnly' => 0, 'downFromOutsideOnly' => 0, 'hints' => 0, 'trackerSetByHand' => [],
                'suggestedLoginHost' => null, 'loginHostPending' => null, 'loginHostInUse' => null, 'loginHostOutage' => null,
                'outsideSource' => null];
            // the tracker and the JavaScript tracker set by hand (or adopted from a suggestion) and checked: the
            // setting "Tracker address" is not used for them
            if ($target->idSite === 0 && $target->enabled && in_array($target->kind, [Kind::TRACKER, Kind::JS], true)
                && $target->urlSource !== TargetStore::SOURCE_DEFAULT
            ) {
                $row['trackerSetByHand'][] = $target->kind;
            }
            if (!$target->enabled) {
                // listed so that a super user can switch it on again from the overview (a container: from its website)
                $row['off']++;
                $rows[$idRow] = $row;
                continue;
            }
            $row['targets']++;
            $both = self::sides($states[$target->id] ?? [], $outside);
            $sides = self::counting($both);
            $local = self::outcomeOf($sides[StateStore::LOCAL] ?? null, $staleAfter, $now);
            if ($local === null && self::refuses($guard, $target)) {
                // the server never checks this address: not checkable from the moment it is set, with no check time
                $local = Outcome::NOT_CHECKABLE;
            }
            if ($target->kind === Kind::UI) {
                ['suggested' => $row['suggestedLoginHost'], 'pending' => $row['loginHostPending'], 'inUse' => $row['loginHostInUse']]
                    = self::loginHostsBy($local, $sides[StateStore::LOCAL]['error'] ?? null);
            }
            if ($local !== null || $sides !== []) {
                $external = self::outcomeOf($sides[StateStore::EXTERNAL] ?? null, $staleOutside, $now);
                $outcome = self::combined([$local, $external]);
                if ($outside && ($local === Outcome::DOWN) !== ($external === Outcome::DOWN)) {
                    // one side finds it down: whether that side alone does needs the open outages (aloneDown()); without
                    // results from outside there is no side to name and no query
                    $oneSided[] = [$idRow, $target->id, $local, $external, $sides];
                }
                // stale: the checks stopped, not current, so neither up nor down
                $row['stale'] += $outcome === self::STALE ? 1 : 0;
                $row['up'] += $outcome === Outcome::UP ? 1 : 0;
                $row['down'] += $outcome === Outcome::DOWN ? 1 : 0;
                $row['notCheckable'] += $outcome === Outcome::NOT_CHECKABLE ? 1 : 0;
                // the outside said it cannot check it either (counting() drops that side above)
                $row['notCheckableOutside'] += $outcome === Outcome::NOT_CHECKABLE
                    && self::outcomeOf($both[StateStore::EXTERNAL] ?? null, $staleOutside, $now) === Outcome::NOT_CHECKABLE ? 1 : 0;
                // only the server's checks give hints, and only a current result that is up counts, as on the uptime page
                // (the admin overview counts the server's hints only; the outside's second address is a marker of the
                // page's address row and its group's note)
                $row['hints'] += $local === Outcome::UP
                    && in_array($sides[StateStore::LOCAL]['note'] ?? null, Outcome::HINTS, true) ? 1 : 0;
                if ($target->kind === Kind::CONTAINER && $outcome === Outcome::DOWN) {
                    // Matomo's row says whose container fails: the fix may be in that website's Tag Manager
                    $row['containersDown'][$target->idSite] = ['idSite' => $target->idSite, 'name' => $names[$target->idSite]];
                }
                foreach ($sides as $source => $state) {
                    if ($source === StateStore::LOCAL && self::sentNothing($state)) {
                        // nothing was sent, so nothing was checked
                        continue;
                    }
                    $checked = self::iso((int) strtotime($state['checked_at'] . ' UTC'));
                    $row['lastCheckedAt'] = $row['lastCheckedAt'] === null ? $checked : max($row['lastCheckedAt'], $checked);
                }
                $notAfter = self::certOf($sides);
                if ($notAfter !== null) {
                    $cert = $this->certificate($notAfter, $settings);
                    if ($row['certificateDaysLeft'] === null || $cert['daysLeft'] < $row['certificateDaysLeft']) {
                        // the soonest certificate and its level, as the uptime page colours it
                        $row['certificateDaysLeft'] = $cert['daysLeft'];
                        $row['certificateLevel'] = $cert['level'];
                    }
                }
            }
            $rows[$idRow] = $row;
        }
        if ($oneSided !== []) {
            // one query for the outages of every target that one side finds down, open or ended since the oldest failing
            // result that can still be current (from outside: $staleOutside, at least the server's $staleAfter); index
            // open, idtarget first
            $outages = (new IncidentStore())->openOrEndedSince(array_column($oneSided, 1), self::utc($now - $staleOutside));
            $margin = Freshness::sidesMargin();
            foreach ($oneSided as [$idRow, $id, $local, $external, $sides]) {
                $server = [$local, $sides[StateStore::LOCAL] ?? null, $outages[$id][StateStore::LOCAL] ?? null];
                $fromOutside = [$external, $sides[StateStore::EXTERNAL] ?? null, $outages[$id][StateStore::EXTERNAL] ?? null];
                $rows[$idRow]['downFromServerOnly'] += $external === Outcome::UP
                    && self::aloneDown($server, $fromOutside, $margin) ? 1 : 0;
                $rows[$idRow]['downFromOutsideOnly'] += self::aloneDown($fromOutside, $server, $margin) ? 1 : 0;
            }
        }
        if (isset($rows[0])) {
            $rows[0]['loginHostOutage'] = LoginHostOutage::named($now);
            $source = $this->outsideSource();
            $rows[0]['outsideSource'] = $source === null ? null : ['resultsAt' => $source['resultsAt'],
                'alerts' => $source['alerts'], 'pausedUntil' => $source['pausedUntil']];
        }
        ksort($rows);
        foreach ($rows as &$row) {
            ksort($row['containersDown']);
            $row['containersDown'] = array_values($row['containersDown']);
        }
        unset($row);

        return array_values($rows);
    }

    /**
     * Processing time of real tracking requests over the last hour, with the limit "Slow tracker from (ms)" and whether
     * the median is above it (Thresholds::processingSlow(): from SLOW_TRACKER_MIN_SAMPLES requests on).
     *
     * @return array{samples: int, p50Ms: ?int, p95Ms: ?int, maxMs: ?int, from: string, to: string, limitMs: int, slow: bool}
     */
    public function processingLastHour(): array
    {
        $now = $this->now();
        $last = (new RollupStore())->processingSince(self::utc($now - 3600));
        $limit = self::settings()['slowTrackerMs'];

        return [
            'samples' => $last['samples'],
            'p50Ms' => $last['p50'],
            'p95Ms' => $last['p95'],
            'maxMs' => $last['max'],
            'from' => self::iso($now - 3600),
            'to' => self::iso($now),
            'limitMs' => $limit,
            'slow' => Thresholds::processingSlow($last['samples'], $last['p50'], $limit),
        ];
    }

    /**
     * The states of one target that count, the server's first: the one from outside only while results checked from
     * outside count (outsideActive()), so old ones never show after the other plugin stopped.
     *
     * @param array<string, array> $states one target's states by source (StateStore)
     * @return array<string, array>
     */
    private static function sides(array $states, bool $outside): array
    {
        $out = [];
        if (isset($states[StateStore::LOCAL])) {
            $out[StateStore::LOCAL] = $states[StateStore::LOCAL];
        }
        if ($outside && isset($states[StateStore::EXTERNAL])) {
            $out[StateStore::EXTERNAL] = $states[StateStore::EXTERNAL];
        }

        return $out;
    }

    /**
     * The sides that say something about an address: a result from outside that it cannot be checked from there (a
     * private address, a port the outside does not check) counts for nothing, so it never hides that the server's
     * checks stopped nor counts as a recent check; the uptime page does the same (UptimePage.vue row()).
     *
     * @param array<string, array> $sides sides()
     * @return array<string, array>
     */
    private static function counting(array $sides): array
    {
        if (($sides[StateStore::EXTERNAL]['outcome'] ?? null) === Outcome::NOT_CHECKABLE) {
            unset($sides[StateStore::EXTERNAL]);
        }

        return $sides;
    }

    /** The server's guard from the settings (no lookups here, refuses() only); null when they cannot be read. */
    private static function guard(): ?AddressGuard
    {
        try {
            return CheckRunner::guard();
        } catch (\Throwable $e) {
            return null;
        }
    }

    /**
     * Whether the server never checks the target's address (AddressGuard::refusesWithoutLookup()): it reads not
     * checkable from the moment it is set instead of "not checked yet" until the next run.
     */
    private static function refuses(?AddressGuard $guard, Target $target): bool
    {
        return $guard !== null && $guard->refusesWithoutLookup($target->url, $target->isInstanceAddress());
    }

    /**
     * The certificate expiry of a target (Y-m-d): the server's, else the one from outside (sides() order), else null.
     * The server's date counts only while its checks send requests: a result that sent nothing (Outcome::NOTHING_SENT:
     * internet features off, PHP functions disabled, a name only intl converts) confirms no date, which could be
     * renewed long since (Sentinel's U03 answers unknown then).
     */
    private static function certOf(array $sides): ?string
    {
        foreach ($sides as $source => $state) {
            if ($source === StateStore::LOCAL && self::sentNothing($state)) {
                continue;
            }
            if ($state['cert_not_after'] !== null) {
                return (string) $state['cert_not_after'];
            }
        }

        return null;
    }

    /** whether the server's latest result sent nothing (Outcome::NOTHING_SENT): no check, only its reason */
    private static function sentNothing(array $state): bool
    {
        return in_array($state['note'], Outcome::NOTHING_SENT, true);
    }

    /** one side's current outcome: up|down|not_checkable, stale when older than $staleAfter seconds, null without one */
    private static function outcomeOf(?array $state, int $staleAfter, int $now): ?string
    {
        if ($state === null) {
            return null;
        }

        return $now - (int) strtotime($state['checked_at'] . ' UTC') > $staleAfter ? self::STALE : (string) $state['outcome'];
    }

    /**
     * Whether one side alone finds a target down. The failing side finds it down and the other does not. The other side
     * has no outage of its own open for it, nor one that ended at or after the failing side's latest failing result:
     * the failing side has not checked the target since the other side's recovery (an outage from outside stays open
     * until two good minutes in a row, so its latest "up" can lie inside it). When the other side reaches the target,
     * its result is newer than the start of the failure (the failing side's open outage, else its failing result) by
     * more than $margin: an older "up" says nothing about the failure, and the server stamps a run's results with the
     * run's start (Freshness::sidesMargin()). An other side without a current result, or one that cannot check the
     * target, leaves it to the failing side. vue/src/sides.ts aloneDown() is the same rule for the screens.
     *
     * Limit: the other side's latest result is the newest one Matomo has. Results from outside arrive when their source
     * delivers them (up to 2 h 15 min old, ExternalResults::STALE_AFTER), so a target that goes down for everyone while
     * the server alone already failed reads as down from the server only until the source delivers a newer result from
     * outside.
     *
     * @param array{0: ?string, 1: ?array, 2: ?array} $failing the failing side: its outcome (outcomeOf()), its latest
     *        state (StateStore row), its outage of the target that is open or ended last (IncidentStore::openOrEndedSince())
     * @param array{0: ?string, 1: ?array, 2: ?array} $other the other side, the same three
     * @param int $margin seconds (Freshness::sidesMargin())
     */
    private static function aloneDown(array $failing, array $other, int $margin): bool
    {
        [$outcome, $state, $outage] = $failing;
        [$otherOutcome, $otherState, $otherOutage] = $other;
        if ($outcome !== Outcome::DOWN || $state === null || $otherOutcome === Outcome::DOWN) {
            return false;
        }
        $checked = (int) strtotime($state['checked_at'] . ' UTC');
        if ($otherOutage !== null
            && ($otherOutage['ended_at'] === null || (int) strtotime($otherOutage['ended_at'] . ' UTC') >= $checked)
        ) {
            return false;
        }
        if ($otherOutcome !== Outcome::UP || $otherState === null) {
            return true;
        }
        // only an open outage of the failing side gives the start of its failure
        $since = $outage !== null && $outage['ended_at'] === null ? (int) strtotime($outage['started_at'] . ' UTC') : $checked;

        return (int) strtotime($otherState['checked_at'] . ' UTC') > $since + $margin;
    }

    /** @param list<?string> $outcomes the sides' outcomes (outcomeOf()) */
    private static function combined(array $outcomes): ?string
    {
        foreach (self::COMBINED as $outcome) {
            if (in_array($outcome, $outcomes, true)) {
                return $outcome;
            }
        }

        return null;
    }

    /**
     * @return array{notAfter: string, daysLeft: int, level: string} level ok|warning|critical|expired
     */
    public function certificate(string $notAfter, ?array $settings = null): array
    {
        $settings ??= self::settings();
        $days = (int) floor(((int) strtotime($notAfter . ' 23:59:59 UTC') - $this->now()) / 86400);
        $level = $days < 0 ? 'expired' : ($days <= Thresholds::CERT_CRITICAL_DAYS ? 'critical' : ($days <= $settings['certWarningDays'] ? 'warning' : 'ok'));

        return ['notAfter' => $notAfter, 'daysLeft' => $days, 'level' => $level];
    }

    public static function iso(int $timestamp): string
    {
        return gmdate('Y-m-d\TH:i:s\Z', $timestamp);
    }

    public static function utc(int $timestamp): string
    {
        return gmdate('Y-m-d H:i:s', $timestamp);
    }

    /**
     * @return array{certWarningDays: int, slowTrackerMs: int}
     */
    public static function settings(): array
    {
        try {
            $settings = new SystemSettings();
            return [
                'certWarningDays' => (int) $settings->certWarningDays->getValue(),
                'slowTrackerMs' => (int) $settings->slowTrackerMs->getValue(),
            ];
        } catch (\Throwable $e) {
            return ['certWarningDays' => SystemSettings::DEFAULT_CERT_WARNING_DAYS, 'slowTrackerMs' => SystemSettings::DEFAULT_SLOW_TRACKER_MS];
        }
    }

    /**
     * Hour rows for short periods; day rows for long ones and for short ones that began before the hours still kept, as
     * timeline() reads them (sets the grain). A newer period without any hour was not measured: a UTC day that holds hours
     * of its neighbour says nothing about it.
     */
    private function rows(array $ids, array &$range, string $source): array
    {
        $rollups = new RollupStore();
        [$first, $last] = self::utcDays($range['from'], $range['to']);
        if ($range['grain'] === 'hour') {
            $old = $this->onlyDaysLeft($range['from']);
            $rows = $old ? $rollups->days($ids, $first, $last, $source) : [];
            if ($rows === []) {
                $rows = $rollups->hours($ids, self::utc(intdiv($range['from'], 3600) * 3600), self::utc($range['to']), $source);
            } else {
                $range['grain'] = 'day';
            }

            return $rows;
        }

        return $rollups->days($ids, $first, $last, $source);
    }
}
