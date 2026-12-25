<!--
  Matomo - free/libre analytics platform

  @link    https://matomo.org
  @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later

  The tracker's processing time under the hour strips: the strip's own cells (HourStrip), in each
  one bar as high as the median of its hour or day, with a thin mark at the 95 % value, on one scale
  (tracker.ts). A bar above the usual ones goes on above a gap. The highest median is written above
  its bar. Tooltip, keyboard and screen readers are HourStrip's; each text names the span the value
  stands for: in a zone with half hours the UTC hour, with days that are not UTC days the UTC day.
  Without tracking in the period the page passes the tracker endpoint's response times of the checks
  (checks); an hour in which none of them reached it says so (failed), for it was measured. In a
  dense row (a year: cells of less than one pixel on phones) the bars lie together in one layer,
  which has the opacity once; in cells of their own, neighbours that share a pixel added up to
  stripes. Its tooltip opens under the axis, so it never covers the strips it is compared with
  (uptime.less). The page's one time axis is this row's, with time marks between its ends. With slow
  hours in the period a thin dashed line shows the limit on the same scale (limitLine), solid over
  the hours or days that were slow.
-->
<template>
  <HourStrip
    class="fwum-strip--bars"
    :cells="cells"
    :grain="timeline.grain"
    :days="timeline.days || ''"
    :label="label"
    :texts="texts"
    none-text="FeinwerkUptimeMonitor_UiTrackerCellBeside"
    :language="language"
    :timezone="timezone"
    :now="now"
    :end="timeline.end || ''"
    :narrow="narrow"
    :hrefs="hrefs"
    marks
  >
    <template #above>
      <div class="fwum-bars__above">
        <span
          v-if="highest"
          class="fwum-bars__max"
          :style="highest.style"
          aria-hidden="true"
        >{{ highest.text }}</span>
        <div
          v-if="dense"
          class="fwum-bars__layer"
          aria-hidden="true"
        >
          <span
            v-for="(style, n) in layer"
            :key="n"
            class="fwum-bars__bar"
            :style="style"
          />
        </div>
        <!-- the legend names it -->
        <div
          v-if="limitLine && limit !== null"
          class="fwum-bars__limit"
          aria-hidden="true"
        >
          <span
            class="fwum-bars__limit-line"
            :style="{ bottom: limitHeight }"
          />
          <!-- solid over the hours or days that were slow -->
          <span
            v-for="(run, n) in slowRuns"
            :key="n"
            class="fwum-bars__limit-slow"
            :style="{ bottom: limitHeight, ...run }"
          />
          <!-- a year: its days are thinner than the line's dashes, each slow one gets a tick under
               the row -->
          <template v-if="dense">
            <span
              v-for="(at, n) in slowTicks"
              :key="`t${n}`"
              class="fwum-bars__tick"
              :style="{ left: at }"
            />
          </template>
        </div>
      </div>
    </template>
    <template #cell="{ index }">
      <span
        v-if="bars[index]"
        class="fwum-bars__plot"
        aria-hidden="true"
      >
        <template v-if="!dense">
          <span
            v-for="(style, n) in bars[index].pieces"
            :key="n"
            class="fwum-bars__bar"
            :style="style"
          />
        </template>
        <span
          class="fwum-bars__p95"
          :style="{ bottom: bars[index].mark }"
        />
      </span>
    </template>
  </HourStrip>
</template>

<script lang="ts">
import { defineComponent, PropType } from 'vue';
import { translate } from 'CoreHome';
import { SeriesPoint, Timeline, TimelineCell } from './types';
import {
  dayOf, hourSpan, joined, keepHyphens, keepParts, keepUnits, locale, milliseconds, percent, utcDay,
  withNote,
} from './format';
import { isDense } from './timeline';
import {
  heightOf, pointStart, Scale, scaleOf,
} from './tracker';
import HourStrip from './HourStrip.vue';

interface Bar {
  /** one piece, or two with a gap between them when the bar is higher than the usual ones */
  pieces: Array<{ height: string; bottom?: string }>;
  mark: string;
}

const tenth = (value: number): string => `${Math.round(value * 10) / 10}%`;

export default defineComponent({
  components: {
    HourStrip,
  },
  props: {
    /** the strip whose cells the row takes (getTimeline) */
    timeline: { type: Object as PropType<Timeline>, required: true },
    /** each cell's value (tracker.ts placePoints) */
    points: { type: Array as PropType<(SeriesPoint | null)[]>, required: true },
    /** the tracker endpoint's response times of the checks instead of the processing time */
    checks: { type: Boolean, default: false },
    /** checks: the cells in which every check failed (tracker.ts placeFailed) */
    failed: { type: Array as PropType<boolean[]>, default: () => [] },
    /** the list's name for screen readers */
    label: { type: String, required: true },
    language: { type: String, default: '' },
    timezone: { type: String, default: '' },
    now: { type: Number, default: 0 },
    /** a narrow page: every second label of the time axis */
    narrow: { type: Boolean, default: false },
    /** the limit "Slow tracker from (ms)" of the processing time: a slow cell's text names it */
    limit: { type: Number as PropType<number | null>, default: null },
    /** the period has slow hours: draw the limit */
    limitLine: { type: Boolean, default: false },
    /** where each cell leads (HourStrip) */
    hrefs: { type: Array as PropType<string[]>, default: () => [] },
  },
  computed: {
    /** the strip's cells without its colours */
    cells(): TimelineCell[] {
      return this.timeline.cells.map((cell) => ({
        ...cell, state: cell.state === 'future' ? 'future' : 'none',
      }));
    },
    shown(): SeriesPoint[] {
      return this.points.filter((point): point is SeriesPoint => point !== null);
    },
    scale(): Scale {
      return scaleOf(this.shown, this.limitLine ? this.limit : null);
    },
    /** the runs of slow hours or days: a day counts with a slow median or a slow hour */
    slowCells(): boolean[] {
      return this.points.map((point) => !!point
        && (point.slow === true || (point.slowHours || 0) > 0));
    },
    slowRuns(): Array<Record<string, string>> {
      const share = (n: number) => `${((100 * n) / this.points.length).toFixed(4)}%`;
      const slow = this.slowCells;
      const runs: Array<Record<string, string>> = [];
      slow.forEach((isSlow, i) => {
        if (isSlow && !slow[i - 1]) {
          let end = i;
          while (slow[end + 1]) {
            end += 1;
          }
          const width = share(end - i + 1);
          // the last cell's run grows to the left when its minimum width is more than the cell
          runs.push(end === slow.length - 1 ? { right: '0%', width } : { left: share(i), width });
        }
      });
      return runs;
    },
    /** the middle of each slow cell */
    slowTicks(): string[] {
      const share = (n: number) => `${((100 * n) / this.points.length).toFixed(4)}%`;
      return this.slowCells.flatMap((isSlow, i) => (isSlow ? [share(i + 0.5)] : []));
    },
    limitHeight(): string {
      return tenth(heightOf(this.limit || 0, this.scale));
    },
    bars(): (Bar | null)[] {
      const { scale } = this;
      return this.points.map((point) => {
        if (!point) {
          return null;
        }
        const ms = point.p50Ms || 0;
        const height = heightOf(ms, scale);
        const above = ms > scale.top;
        return {
          pieces: above ? [
            { height: `calc(${scale.share}% - 2px)` },
            { height: tenth(height - scale.share), bottom: `${scale.share}%` },
          ] : [{ height: tenth(height) }],
          // at least as high as the lowest bar, so the mark never covers it
          mark: `max(2px, ${tenth(heightOf(Math.max(ms, point.p95Ms || 0), scale))})`,
        };
      });
    },
    /** the strip's cells have no gaps (HourStrip): one layer for all bars */
    dense(): boolean {
      return isDense(this.timeline.cells);
    },
    /** the pieces of all bars at the places of their cells */
    layer(): Array<Record<string, string>> {
      const share = (n: number) => `${((100 * n) / this.bars.length).toFixed(4)}%`;
      return this.bars.flatMap((bar, i) => (bar ? bar.pieces : []).map((piece) => ({
        ...piece, left: share(i), right: 'auto', width: share(1),
      })));
    },
    /** the highest median above its bar; towards the edges it stays inside the row */
    highest(): { text: string; style: Record<string, string> } | null {
      const values = this.points.map((point) => (point ? point.p50Ms || 0 : -1));
      const max = Math.max(-1, ...values);
      if (max < 0) {
        return null;
      }
      const at = `${((100 * (values.indexOf(max) + 0.5)) / values.length).toFixed(2)}%`;
      return {
        text: milliseconds(max, this.language),
        style: { left: at, transform: `translateX(-${at})` },
      };
    },
    /**
     * each cell's text; '' where HourStrip has its own: after now ("not yet"), and noneText for the
     * half hour on Lord Howe Island and the quarter hours on the Chatham Islands that hold no
     * hour's middle (their requests count in the next cell)
     */
    texts(): string[] {
      const { cells, grain } = this.timeline;
      return cells.map((cell, i) => {
        if (cell.state === 'future') {
          return '';
        }
        const point = this.points[i];
        const start = new Date(cell.time).getTime();
        const next = cells[i + 1] ? cells[i + 1].time : this.timeline.end;
        const from = pointStart(start, next ? new Date(next).getTime() : Infinity, grain);
        if (from === null) {
          return '';
        }
        const span = this.span(cell, from);
        // a local day whose UTC day has not begun (the first hours of a day east of UTC)
        if (from >= (this.now || Date.now())) {
          return translate('FeinwerkUptimeMonitor_UiStripCellFuture', span);
        }
        if (!point) {
          const measured = this.failed[i] ? 'UiTrackerCellDown' : 'UiStripCellNone';
          return translate(`FeinwerkUptimeMonitor_${this.checks ? measured : 'UiTrackerCellNone'}`,
            span);
        }
        // the values stay whole ("95 % up to 90 ms", "2:00 PM"), the text breaks after a comma or a
        // colon
        const mark = '\u0001';
        const note = '\u0002';
        return keepParts(joined(translate('FeinwerkUptimeMonitor_UiTrackerCell', mark,
          `${milliseconds(point.p50Ms, this.language)}${note}`, percent(95, this.language, 0),
          milliseconds(point.p95Ms, this.language), milliseconds(point.maxMs, this.language),
          this.count(point)), this.slowHours(point))).replace(mark, keepUnits(span))
          .replace(note, this.aboveLimit(point));
      });
    },
  },
  methods: {
    /** what a cell's value stands for: "2:00 PM to 3:00 PM", "Nov 24", "Nov 24 (UTC day)" */
    span(cell: TimelineCell, from: number): string {
      if (this.timeline.grain !== 'hour') {
        return utcDay(new Date(from).toISOString(), this.language, this.timezone);
      }
      const hours = hourSpan(from, this.language, this.timezone);
      // more than one day of hours: with the day, as the strip's, but the one the hour begins on
      return this.timeline.cells.length > 25
        ? joined(dayOf(new Date(from).toISOString(), this.language, this.timezone), hours) : hours;
    },
    /** after a slow median: " (above the limit of 1,000 ms)" */
    aboveLimit(point: SeriesPoint): string {
      return point.slow === true && this.limit !== null
        ? withNote('', keepHyphens(keepUnits(translate('FeinwerkUptimeMonitor_UiAboveLimit',
          milliseconds(this.limit, this.language))))) : '';
    },
    /** a day whose median may be fine: "5 hours above 1,000 ms" */
    slowHours({ slowHours }: SeriesPoint): string {
      if (!slowHours || this.limit === null) {
        return '';
      }
      const ms = milliseconds(this.limit, this.language);
      return keepHyphens(slowHours === 1
        ? translate('FeinwerkUptimeMonitor_UiAboveLimitHoursOne', ms)
        : translate('FeinwerkUptimeMonitor_UiAboveLimitHoursMany', String(slowHours), ms));
    },
    /** how many requests or checks there were; the values come from the checks that succeeded */
    count({ samples, upSamples }: SeriesPoint): string {
      const number = (n: number) => new Intl.NumberFormat(locale(this.language)).format(n);
      if (this.checks && upSamples !== undefined && upSamples < samples) {
        return translate('FeinwerkUptimeMonitor_UiCheckCountPart', number(upSamples),
          number(samples));
      }
      const unit = this.checks ? 'UiCheckCount' : 'UiRequestCount';
      return samples === 1 ? translate(`FeinwerkUptimeMonitor_${unit}One`)
        : translate(`FeinwerkUptimeMonitor_${unit}Many`, number(samples));
    },
  },
});
</script>
