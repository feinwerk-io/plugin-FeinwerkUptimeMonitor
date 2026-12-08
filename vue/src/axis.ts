/*!
 * Matomo - free/libre analytics platform
 *
 * @link    https://matomo.org
 * @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later
 */

import { TimelineCell } from './types';
import {
  dayKey, hourNumberOf, hourOf, monthOf,
} from './format';
import { isDense } from './timeline';

/** a label of the time axis and the cell it names */
export interface AxisLabel {
  index: number;
  text: string;
}

/** hours between the marks of a day */
const HOURS = 6;
/** up to so many days each one has its mark, above every seventh */
const DAYS = 14;
const WEEK = 7;
/** the least room between two labels (px) */
const GAP = 12;

/**
 * The labels of the one time axis under the tracker row (P2 of the UI review of 5.6.0): the two
 * ends, and between them a day's 6, 12 and 18 o'clock (two days by the hour: the second day's first
 * hour too), each day of up to two weeks, every seventh of up to two months, the months of longer
 * periods. Each names its own cell, by the cell's hour, day or month in the zone of the labels and
 * not by its number, so a day of 23 or 25 hours has them right.
 *
 * @param times each cell's own label (HourStrip times)
 * @param zone the timezone of the labels
 */
export function axisLabels(
  cells: TimelineCell[],
  grain: string,
  times: string[],
  language: string,
  zone: string,
): AxisLabel[] {
  const last = cells.length - 1;
  const days = cells.map((cell) => dayKey(cell.time, zone));
  const hours = grain === 'hour' ? cells.map((cell) => hourNumberOf(cell.time, zone)) : [];
  const textOf = (i: number): string => {
    if (grain === 'hour') {
      if (days[i] !== days[i - 1]) {
        return times[i];
      }
      // the hour that comes twice on a fall-back day is marked once
      return hours[i] % HOURS === 0 && hours[i] !== hours[i - 1]
        ? hourOf(cells[i].time, language, zone) : '';
    }
    if (isDense(cells)) {
      const [year, month] = days[i].split('-');
      // January of a period that starts in an earlier year names its year
      const withYear = month === '01' && days[0].slice(0, 4) !== year;
      // not the month of the end label ("Dec" right before "Dec 31"), unless the mark names the
      // year, which the end label does not ("Jan 2027" before "Jan 20")
      const month7 = days[i].slice(0, 7);
      const endMonth = month7 === days[last].slice(0, 7) && !withYear;
      return days[i - 1].slice(0, 7) === month7 || endMonth ? ''
        : monthOf(cells[i].time, language, zone, withYear);
    }
    // not right before the end: the 29th next to the 31st
    return cells.length <= DAYS || (i % WEEK === 0 && last - i > 2) ? times[i] : '';
  };
  const out: AxisLabel[] = [{ index: 0, text: times[0] }];
  for (let i = 1; i < last; i += 1) {
    const text = textOf(i);
    if (text) {
      out.push({ index: i, text });
    }
  }
  out.push({ index: last, text: times[last] });
  return out;
}

/**
 * Whether the two end labels sit under the middle of their cells like the marks: when every cell
 * has its label (up to two weeks by the day) and both ends fit inside their cells; otherwise they
 * are flush with the axis's edges.
 *
 * @param widths of the labels (px)
 * @param cells how many cells the axis has
 * @param room its width (px)
 */
export function endsCentred(
  labels: AxisLabel[],
  widths: number[],
  cells: number,
  room: number,
): boolean {
  const cell = room / cells;

  return labels.length > 1 && labels.length === cells && widths.length === labels.length
    && widths[0] <= cell && widths[labels.length - 1] <= cell;
}

/**
 * Which labels show: both ends, between them every one, every second (a narrow page from five
 * labels on: of four, the second would stand right next to the end), every fourth ... so that none
 * comes closer than GAP to another.
 *
 * @param widths of the labels (px)
 * @param cells how many cells the axis has
 * @param room its width (px)
 * @param centred the ends sit under the middle of their cells (endsCentred())
 */
export function fittingLabels(
  labels: AxisLabel[],
  widths: number[],
  cells: number,
  room: number,
  narrow: boolean,
  centred = false,
): boolean[] {
  const last = labels.length - 1;
  const left = (k: number): number => {
    if (k === 0 && !centred) {
      return 0;
    }
    return k === last && !centred ? room - widths[k]
      : (room * (labels[k].index + 0.5)) / cells - widths[k] / 2;
  };
  const apart = (a: number, b: number): boolean => left(b) - left(a) - widths[a] >= GAP;
  for (let step = narrow && last > 3 ? 2 : 1; step < last; step *= 2) {
    const shown = labels.map((label, k) => k).filter((k) => k % step === 0 && k > 0
      && last - k >= step && apart(0, k) && apart(k, last));
    if (shown.every((k, n) => n === 0 || apart(shown[n - 1], k))) {
      return labels.map((label, k) => k === 0 || k === last || shown.includes(k));
    }
  }
  return labels.map((label, k) => k === 0 || k === last);
}
