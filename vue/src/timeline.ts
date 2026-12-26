/*!
 * Matomo - free/libre analytics platform
 *
 * @link    https://matomo.org
 * @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later
 */

import { Timeline, TimelineCell } from './types';

/** more cells than two months of days: no gaps between them (a year on a phone: 0.8 px a cell) */
export function isDense(cells: TimelineCell[]): boolean {
  return cells.length > 62;
}

/**
 * from this long a check stands for on average (seconds), the number of checks says more: between
 * a check every 20 and every 30 minutes, so neither rhythm changes its texts during the day
 */
const FEW_CHECKS = 1500;

/** "about one per hour": this many checks at least, and this long for each on average (seconds) */
const HOURLY_MIN = 4;
const HOURLY = [3000, 4800];

/** how long each check stood for on average, per address (seconds) */
function perCheck(measuredSeconds: number, targets: number, checks: number): number {
  return measuredSeconds / Math.max(1, targets) / checks;
}

/**
 * Whether each check stood for nearly half an hour or more on average: "measured 100 % of the time"
 * then says little about how closely the address was watched, so the screens name the number of
 * checks. Not without a check of its own (0, or a number that is not known): only the check before
 * reached into it.
 */
export function fewChecks(measuredSeconds: number, targets: number, checks: number): boolean {
  return checks > 0 && perCheck(measuredSeconds, targets, checks) >= FEW_CHECKS;
}

/**
 * Whether these checks ran about once per hour; only for a period measured nearly whole: an address
 * added during it, or a gap, makes the average say nothing about the rhythm.
 */
export function hourlyChecks(measuredSeconds: number, targets: number, checks: number): boolean {
  const average = perCheck(measuredSeconds, targets, checks);
  return checks >= HOURLY_MIN && average >= HOURLY[0] && average <= HOURLY[1];
}

/**
 * Whether a cell is the running hour before its own check, where the hours before it had few: only
 * the check before reaches into it, so its share says nothing.
 */
export function awaitsCheck(
  cells: TimelineCell[],
  i: number,
  grain: string,
  targets: number,
  now: number,
): boolean {
  const cell = cells[i];
  if (grain !== 'hour' || cell.checks !== 0 || cell.measuredSeconds <= 0
    || new Date(cell.time).getTime() + 3600000 <= now) {
    return false;
  }
  const before = cells.slice(0, i).reverse().find((c) => !!c.checks);
  return !before || fewChecks(before.measuredSeconds, targets, before.checks || 0);
}

/** less than this (seconds) not measured after the very first check is no missed time */
const START_SLACK = 300;

/** a measured share is named below this (percent, compared rounded as shown) */
const MEASURED_SHOWN = 95;

export function measuredVisible(measured: number): boolean {
  return Math.round(measured) < MEASURED_SHOWN;
}

/**
 * The seconds of each strip cell up to now: up to the next cell's start (a day of 23 or 25 hours
 * on a clock change), the last one up to the API's end (the Sunday that ends a week of a clock
 * change), without it a whole hour or day; the running cell up to now, a future cell none.
 *
 * @param end the end of the last cell (getTimeline end, ISO); '' when not known
 */
export function elapsedSeconds(
  cells: TimelineCell[],
  grain: string,
  now: number,
  end = '',
): number[] {
  const nominal = (grain === 'hour' ? 3600 : 86400) * 1000;
  const starts = cells.map((c) => new Date(c.time).getTime());
  const last = end ? new Date(end).getTime() : NaN;
  return cells.map((cell, i) => {
    if (cell.state === 'future') {
      return 0;
    }
    let stop = starts[i] + nominal;
    if (i + 1 < starts.length) {
      stop = starts[i + 1];
    } else if (Number.isFinite(last) && last > starts[i]) {
      stop = last;
    }
    return Math.max(0, (Math.min(stop, now) - starts[i]) / 1000);
  });
}

/**
 * One strip from two (the widgets show both sides in one): each cell sums the measured and
 * reachable seconds of both, as getTimeline with source=all does, and is up only when both found
 * every address up for all their measured time, down when neither did, partial between, none when
 * neither measured it; a future cell stays future. The cells of both have the same times (the same
 * period and group); a cell only one of them has is taken as it is.
 */
export function combineTimelines(a: Timeline, b: Timeline): Timeline {
  const other: Record<string, TimelineCell> = {};
  b.cells.forEach((cell) => {
    other[cell.time] = cell;
  });
  const cells = a.cells.map((cell): TimelineCell => {
    const twin = other[cell.time];
    if (!twin || cell.state === 'future') {
      return cell;
    }
    const measured = cell.measuredSeconds + twin.measuredSeconds;
    const up = cell.upSeconds + twin.upSeconds;
    let state: TimelineCell['state'] = 'partial';
    if (measured <= 0) {
      state = 'none';
    } else if (up >= measured) {
      state = 'up';
    } else if (up <= 0) {
      state = 'down';
    }
    return {
      time: cell.time,
      measuredSeconds: measured,
      upSeconds: up,
      // the side that checked more often, as getTimeline with source=all
      checks: Math.max(cell.checks || 0, twin.checks || 0),
      state,
    };
  });
  const firsts = [a.firstMeasured, b.firstMeasured].filter((t): t is string => !!t).sort();
  return {
    grain: a.grain,
    days: a.days,
    cells,
    end: a.end,
    firstMeasured: firsts.length ? firsts[0] : null,
  };
}

/**
 * A group's uptime and measured share from its strip, so that the figures match the strip by
 * construction: uptime = reachable seconds / measured seconds of the cells up to now (null when
 * nothing was measured); measured share = measured seconds / seconds of the period up to now, both
 * over the addresses this server can check, as the strip's tooltip counts a cell (a cell sums the
 * measured seconds of every address of the group; one counts at most its own length).
 *
 * measured: the share since the measuring began, where that is inside the period (getTimeline
 * measuredSince): the time before the first check ever was not missed. checks: the checks of the
 * cells up to now; seconds: what they measured. start: when the measuring began (ms), 0 where it
 * was measured from the period's start on.
 *
 * @param targets the addresses that can be measured (not those this server cannot check)
 */
export function stripTotals(
  timeline: Timeline,
  now: number,
  targets = 1,
): {
  uptime: number | null; measured: number; checks: number; seconds: number; start: number;
} {
  const start = timeline.measuredSince ? new Date(timeline.measuredSince).getTime() : 0;
  const lengths = elapsedSeconds(timeline.cells, timeline.grain, now, timeline.end || '');
  const count = Math.max(1, targets);
  let up = 0;
  let measured = 0;
  let coveredSince = 0;
  let since = 0;
  let checks = 0;
  timeline.cells.forEach((cell, i) => {
    if (cell.state === 'future') {
      return;
    }
    up += cell.upSeconds;
    measured += cell.measuredSeconds;
    checks += cell.checks || 0;
    // the part of the cell after the start
    const after = Math.max(0, Math.min(lengths[i],
      (new Date(cell.time).getTime() - start) / 1000 + lengths[i]));
    coveredSince += Math.min(cell.measuredSeconds, after * count);
    since += after * count;
  });
  // where the website's hours begin at half past, an hour of UTC lies in two cells, each with its
  // part of what was measured, also of the time before the start or after now: only the sum tells,
  // of each cell at most its whole length (more addresses than count do not fill another cell)
  if (timeline.cells.some((cell) => new Date(cell.time).getTime() % 3600000 !== 0)) {
    const whole = elapsedSeconds(timeline.cells, timeline.grain, Infinity, timeline.end || '');
    coveredSince = Math.min(since, timeline.cells.reduce((sum, cell, i) => sum
      + Math.min(cell.measuredSeconds, whole[i] * count), 0));
  }
  const share = (part: number, all: number) => (all > 0 ? Math.min(100, (100 * part) / all) : 0);
  // right after the first check a few minutes are most of the time: the next check still to come, a
  // browser whose clock is not the server's
  const fresh = start > 0 && since - coveredSince < START_SLACK * count;
  return {
    uptime: measured > 0 ? (100 * Math.min(up, measured)) / measured : null,
    measured: fresh ? 100 : share(coveredSince, since),
    checks,
    seconds: measured,
    start,
  };
}
