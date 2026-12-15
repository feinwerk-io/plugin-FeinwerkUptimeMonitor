/*!
 * Matomo - free/libre analytics platform
 *
 * @link    https://matomo.org
 * @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later
 */

import { SeriesPoint, Timeline } from './types';

/** a point stands for a UTC hour or a UTC day */
const HOUR = 3600000;
const DAY = 86400000;
/** a value up to this many times the typical one (at least of TYPICAL_MIN ms) counts as usual */
const USUAL_FACTOR = 3;
const TYPICAL_MIN = 5;
/** from so many values on the typical one is their upper quartile, below their median */
const QUARTILE_FROM = 8;
/** the part of the height up to the highest usual median; the rest is the band above it */
const USUAL_SHARE = 70;
/** where a limit above the usual bars stands in the band above them, with room over it */
const LIMIT_AT = 0.7;

const lengthOf = (grain: string): number => (grain === 'hour' ? HOUR : DAY);

/** the points in the strip's cells, each in the one that holds its middle */
function place(timeline: Timeline, points: SeriesPoint[]): (SeriesPoint | null)[] {
  const half = lengthOf(timeline.grain) / 2;
  const starts = timeline.cells.map((cell) => new Date(cell.time).getTime());
  const last = starts.length - 1;
  const end = timeline.end ? new Date(timeline.end).getTime() : starts[last] + 2 * half;
  const middles = points.map((point) => ({ point, at: new Date(point.time).getTime() + half }));
  return timeline.cells.map((cell, i) => {
    const stop = i < last ? starts[i + 1] : end;
    const found = cell.state === 'future' ? undefined
      : middles.find(({ at }) => at >= starts[i] && at < stop);
    return found ? found.point : null;
  });
}

/**
 * The points in the strip's cells: each in the one cell that holds its middle (a UTC hour's 30th
 * minute, a UTC day's noon), as getResponseTimes picks them for the period. A median cannot be
 * split between two cells as the strip's seconds are, so in zones with half hours, and with days
 * that are not UTC days, a cell shows the whole UTC hour or day it holds most of. Without a value
 * (no request, only bulk requests) and after now a cell stays empty.
 */
export function placePoints(timeline: Timeline, points: SeriesPoint[]): (SeriesPoint | null)[] {
  return place(timeline, points.filter((point) => point.p50Ms !== null));
}

/**
 * The cells in which every check failed: checks, no value, and what they measured was not all up.
 * Checks that could not be made (not checkable) measure nothing: such a cell was not measured, also
 * when the last check before it, which counts up to the next one, reaches into it.
 */
export function placeFailed(timeline: Timeline, points: SeriesPoint[]): boolean[] {
  return place(timeline, points.filter((point) => point.p50Ms === null && point.samples > 0
    && point.uptimePercent !== null && point.uptimePercent < 100)).map((point) => point !== null);
}

/** the start of the UTC hour or day a cell shows, also an empty one; null: it holds no middle */
export function pointStart(start: number, stop: number, grain: string): number | null {
  const length = lengthOf(grain);
  const first = Math.ceil((start - length / 2) / length) * length;
  return first + length / 2 < stop ? first : null;
}

/** a percentile (nearest rank, as the server's UptimeMath::percentile) */
function percentileOf(values: number[], percent: number): number | null {
  const sorted = [...values].sort((a, b) => a - b);
  return sorted.length ? sorted[Math.ceil((sorted.length * percent) / 100) - 1] : null;
}

export function medianOf(values: number[]): number | null {
  return percentileOf(values, 50);
}

/**
 * The row's scale: linear up to the highest usual median (top). What lies above it, the 95 % marks
 * and a slow hour's median, stands in a band on top, logarithmic up to the highest usual 95 % value
 * (cap); a value above that stands at the upper edge. So one slow hour never presses the other bars
 * and marks flat. Without a value above top the linear part has the whole height (share 100). With
 * the limit drawn as a line the scale reaches beyond it, so the line keeps its distance from the
 * upper edge, where the values above cap stand.
 */
export interface Scale {
  top: number;
  cap: number;
  /** percent of the height up to top */
  share: number;
}

/**
 * The highest of the values that are at most USUAL_FACTOR times the typical one. The typical one is
 * the upper quartile, so a slowdown of more than a quarter of the hours is usual, its bars show how
 * slow, and only outliers are broken. Of a few values the upper quartile is the highest one or
 * nearly so, and one slow hour would flatten the others: there it stays the median.
 */
function highestUsual(values: number[]): number {
  const typical = percentileOf(values, values.length < QUARTILE_FROM ? 50 : 75) || 0;
  const limit = USUAL_FACTOR * Math.max(typical, TYPICAL_MIN);
  return Math.max(0, ...values.filter((ms) => ms <= limit));
}

export function scaleOf(points: SeriesPoint[], limit: number | null = null): Scale {
  const medians = points.map((point) => point.p50Ms || 0);
  const marks = points.map((point) => point.p95Ms || 0);
  const top = Math.max(1, highestUsual(medians));
  const line = limit === null || limit <= top ? 0 : top * (limit / top) ** (1 / LIMIT_AT);
  return {
    top,
    cap: Math.max(top, highestUsual(marks), line),
    share: line || [...medians, ...marks].some((ms) => ms > top) ? USUAL_SHARE : 100,
  };
}

/** the height of a value in percent */
export function heightOf(ms: number, { top, cap, share }: Scale): number {
  if (ms <= top) {
    return (share * ms) / top;
  }
  return ms >= cap ? 100 : share + ((100 - share) * Math.log(ms / top)) / Math.log(cap / top);
}
