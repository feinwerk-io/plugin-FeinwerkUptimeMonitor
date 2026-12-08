<!--
  Matomo - free/libre analytics platform

  @link    https://matomo.org
  @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later

  The hour strip: one cell per hour of a day, or per day of a longer period, from API getTimeline,
  with a fixed axis for the whole period (D1). Green up, amber partly up, red down, grey not
  measured; cells after now are empty outlines behind a thin "now" mark. One tab stop per strip: the
  arrow keys, Home and End move between the cells up to now, and the focused or hovered cell shows
  its tooltip (time in the website's timezone, uptime, measured share). Screen readers read each
  cell's text from the list, "not yet" for the cells after now. The small strip of the widgets has a
  small axis too (L11). P1: with results from outside the page draws a group's strip from outside as
  a thin lane under it (lane), the same cells, and only the last strip of the page carries the time
  axis (axis). Review of the 5.4.0 fixes: the last cell lasts up to the API's end (a Sunday of 23 or
  25 hours at a week's end), and on a fall-back day the hour that repeats names its zone ("2:00 AM
  GMT+2", "2:00 AM GMT+1"). TrackerStrip.vue puts its bars into the same cells (slot cell, with its
  own texts and list name) and its axis has time marks between the ends (StripAxis.vue); without a
  tracker row the page's last strip carries that axis with its marks.
-->
<template>
  <div
    class="fwum-strip"
    :class="{ 'fwum-strip--small': small, 'fwum-strip--lane': lane }"
  >
    <slot name="above" />
    <ol
      ref="list"
      class="fwum-strip__cells"
      :class="{ 'is-dense': dense }"
      :aria-label="listLabel"
      @keydown="onKey"
      @mouseleave="hover = -1"
    >
      <li
        v-for="(cell, i) in cells"
        :key="cell.time"
        class="fwum-strip__cell"
        :class="[`is-${cell.state}`, { 'is-next': i === lastPast + 1 && lastPast >= 0 }]"
        :tabindex="cell.state === 'future' ? undefined : (i === tabIndexCell ? 0 : -1)"
        @mouseenter="show(i, $event)"
        @focus="onFocus(i, $event)"
        @blur="focused = -1"
      ><slot
        name="cell"
        :index="i"
      /><span class="fwum-sr">{{ cellTexts[i] }}</span></li>
    </ol>
    <div
      v-if="active >= 0 && !hidden"
      class="fwum-strip__tip"
      :style="tipStyle"
      aria-hidden="true"
    >{{ cellTexts[active] }}</div>
    <StripAxis
      v-if="axis && marks && cells.length > 1"
      :labels="axisLabels"
      :cells="cells.length"
      :narrow="narrow"
    />
    <div
      v-else-if="axis && cells.length > 1"
      class="fwum-strip__axis"
      aria-hidden="true"
    >
      <span>{{ times[0] }}</span>
      <span>{{ times[times.length - 1] }}</span>
    </div>
  </div>
</template>

<script lang="ts">
import { defineComponent, PropType } from 'vue';
import { translate } from 'CoreHome';
import { TimelineCell } from './types';
import {
  dayOf, hourOf, percent, sharePercent, zoneNameOf,
} from './format';
import { elapsedSeconds, isDense } from './timeline';
import { AxisLabel, axisLabels } from './axis';
import StripAxis from './StripAxis.vue';

/** the width a tooltip gets at least, in a narrower strip the strip's own (px) */
const TIP_ROOM = 300;

export default defineComponent({
  components: {
    StripAxis,
  },
  props: {
    cells: { type: Array as PropType<TimelineCell[]>, required: true },
    grain: { type: String, default: 'hour' },
    /** with grain day: 'utc' when the server returned UTC days (its answer, not a guess) */
    days: { type: String, default: '' },
    /** what the strip shows, e.g. "Matomo" or "This website" */
    name: { type: String, default: '' },
    /** the list's name for screen readers instead of the uptime's */
    label: { type: String, default: '' },
    /** the cells' texts instead of the uptime's; '' the strip's own (not yet, not measured) */
    texts: { type: Array as PropType<string[]>, default: () => [] },
    /** the translation key of a cell's text without a value instead of "not measured" */
    noneText: { type: String, default: 'FeinwerkUptimeMonitor_UiStripCellNone' },
    language: { type: String, default: '' },
    /** the website's timezone */
    timezone: { type: String, default: '' },
    /** the checked addresses a cell sums up: the denominator of the measured share */
    targets: { type: Number, default: 1 },
    small: { type: Boolean, default: false },
    /** P1: the thin lane from outside under a group's strip, the same cells */
    lane: { type: Boolean, default: false },
    /** P1: draw the time axis (with results from outside only the page's last strip does) */
    axis: { type: Boolean, default: true },
    /** the axis has time marks between its ends: the page's one axis (StripAxis.vue) */
    marks: { type: Boolean, default: false },
    /** a narrow page: every second mark */
    narrow: { type: Boolean, default: false },
    /** the screen's clock (ms), so that the running cell's length follows it; 0: Date.now() */
    now: { type: Number, default: 0 },
    /** the end of the last cell (getTimeline end, ISO): its length; '' a whole hour or day */
    end: { type: String, default: '' },
  },
  data() {
    return {
      hover: -1,
      focused: -1,
      /** the cell that takes the tab stop: the newest one until the user moves */
      current: -1,
      /** Escape hides the tooltip until the next move */
      hidden: false,
      tipStyle: {} as Record<string, string>,
    };
  },
  computed: {
    active(): number {
      return this.hover >= 0 ? this.hover : this.focused;
    },
    dense(): boolean {
      return isDense(this.cells);
    },
    /** the newest cell up to now; the cells after it are future (-1: the whole period is) */
    lastPast(): number {
      for (let i = this.cells.length - 1; i >= 0; i -= 1) {
        if (this.cells[i].state !== 'future') {
          return i;
        }
      }
      return -1;
    },
    /** the cell that takes the tab stop: the newest one up to now until the user moves */
    tabIndexCell(): number {
      return this.current >= 0 && this.current <= this.lastPast ? this.current : this.lastPast;
    },
    /**
     * The server says whether a day is a day in the website's timezone or a UTC day (long periods,
     * and short ones whose hourly values are gone): UTC days get UTC dates as labels.
     */
    zone(): string {
      return this.grain === 'day' && this.days === 'utc' ? 'UTC' : this.timezone;
    },
    times(): string[] {
      const withDay = this.grain === 'hour' && this.cells.length > 25;
      const labels = this.cells.map((cell) => {
        if (this.grain !== 'hour') {
          return dayOf(cell.time, this.language, this.zone);
        }
        const hour = hourOf(cell.time, this.language, this.zone);
        return withDay ? `${dayOf(cell.time, this.language, this.zone)}, ${hour}` : hour;
      });
      // the hour a fall-back day has twice (Antarctica/Troll two hours, two cells apart): both with
      // the zone's short name (tooltip, screen readers, axis)
      return labels.map((label, i) => (this.grain === 'hour'
        && [-2, -1, 1, 2].some((step) => labels[i + step] === label)
        ? `${label} ${zoneNameOf(this.cells[i].time, this.language, this.zone)}`.trim() : label));
    },
    axisLabels(): AxisLabel[] {
      return axisLabels(this.cells, this.grain, this.times, this.language, this.zone);
    },
    cellTexts(): string[] {
      // the cell's length: up to the next cell, the running one up to now
      const lengths = elapsedSeconds(this.cells, this.grain, this.now || Date.now(), this.end);
      return this.cells.map((cell, i) => {
        if (this.texts[i]) {
          return this.texts[i];
        }
        if (cell.state === 'future') {
          return translate('FeinwerkUptimeMonitor_UiStripCellFuture', this.times[i]);
        }
        if (cell.state === 'none' || cell.measuredSeconds <= 0) {
          return translate(this.noneText, this.times[i]);
        }
        const seconds = Math.max(1, lengths[i]) * Math.max(1, this.targets);
        const share = Math.min(100, (100 * cell.measuredSeconds) / seconds);
        const uptime = (100 * cell.upSeconds) / cell.measuredSeconds;
        return translate('FeinwerkUptimeMonitor_UiStripCell', this.times[i],
          percent(uptime, this.language, 2), sharePercent(share, this.language));
      });
    },
    listLabel(): string {
      return this.label || translate(this.grain === 'hour'
        ? 'FeinwerkUptimeMonitor_UiStripHours'
        : 'FeinwerkUptimeMonitor_UiStripDays', this.name);
    },
  },
  methods: {
    show(i: number, event: Event): void {
      // a cell after now has no data to show
      this.hover = this.cells[i] && this.cells[i].state === 'future' ? -1 : i;
      this.hidden = false;
      this.place(event.currentTarget as HTMLElement);
    },
    onFocus(i: number, event: Event): void {
      this.focused = i;
      this.current = i;
      this.hidden = false;
      this.place(event.currentTarget as HTMLElement);
    },
    /**
     * The tooltip starts at the cell and grows towards the middle of the strip, so it never
     * leaves the strip (no sideways scroll on phones). It has room for TIP_ROOM pixels: in a narrow
     * strip it starts before the cell, so a bar's values need two or three lines, not five (L4).
     */
    place(cell: HTMLElement | null): void {
      const box = this.$el as HTMLElement;
      if (!cell || !box) {
        return;
      }
      const width = box.clientWidth;
      const { offsetLeft, offsetWidth } = cell;
      const room = (at: number) => Math.max(0, Math.min(at, width - TIP_ROOM));
      const left = room(offsetLeft);
      const right = room(width - (offsetLeft + offsetWidth));
      this.tipStyle = offsetLeft + offsetWidth / 2 <= width / 2
        ? { left: `${left}px`, maxWidth: `${Math.max(120, width - left)}px` }
        : { right: `${right}px`, maxWidth: `${Math.max(120, width - right)}px` };
    },
    onKey(event: KeyboardEvent): void {
      // the cells after now take no focus: the keys move up to the newest cell
      const last = this.lastPast;
      if (last < 0) {
        return;
      }
      const from = this.focused >= 0 ? this.focused : this.tabIndexCell;
      let next = -1;
      if (event.key === 'ArrowRight' || event.key === 'ArrowDown') {
        next = Math.min(last, from + 1);
      } else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') {
        next = Math.max(0, from - 1);
      } else if (event.key === 'Home') {
        next = 0;
      } else if (event.key === 'End') {
        next = last;
      } else if (event.key === 'Escape') {
        this.hidden = true;
        return;
      }
      if (next < 0) {
        return;
      }
      event.preventDefault();
      const list = this.$refs.list as HTMLElement | undefined;
      const cell = list ? list.children[next] as HTMLElement | undefined : undefined;
      if (cell) {
        cell.focus();
      }
    },
  },
});
</script>
