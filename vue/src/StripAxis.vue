<!--
  Matomo - free/libre analytics platform

  @link    https://matomo.org
  @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later

  The page's time axis with its marks (axis.ts), under the tracker row or, without one, under the
  last strip: the first and the last label at the ends as on every strip, the ones between over the
  middle of their cells. When every cell has its
  label, the ends sit under their cells too (endsCentred). All of them are there to be measured;
  those that do not fit the row's own width are hidden (is-out). Screen readers hear the cells'
  texts, not the axis.
-->
<template>
  <div
    class="fwum-strip__axis fwum-strip__axis--marks"
    aria-hidden="true"
  >
    <span
      v-for="(label, k) in labels"
      :key="label.index"
      :class="{ 'fwum-strip__mark': isMark(k), 'is-out': isMark(k) && !shown[k] }"
      :style="isMark(k) ? { left: place(label.index) } : endStyle(k)"
    >{{ label.text }}</span>
  </div>
</template>

<script lang="ts">
import { defineComponent, PropType } from 'vue';
import { AxisLabel, endsCentred, fittingLabels } from './axis';

export default defineComponent({
  props: {
    labels: { type: Array as PropType<AxisLabel[]>, required: true },
    /** how many cells the axis is for */
    cells: { type: Number, required: true },
    /** a narrow page: every second label */
    narrow: { type: Boolean, default: false },
  },
  data() {
    return {
      /** which labels fit; until they are measured the two ends */
      shown: [] as boolean[],
      /** how far the first and the last label move in to sit under their cells (px; 0: flush) */
      inset: [0, 0] as number[],
      observer: null as ResizeObserver | null,
    };
  },
  watch: {
    labels: { handler: 'fit', flush: 'post' },
    narrow: { handler: 'fit', flush: 'post' },
  },
  mounted() {
    this.fit();
    if (typeof ResizeObserver === 'undefined') {
      return;
    }
    const element = this.$el as HTMLElement;
    const observer = new ResizeObserver(() => {
      // a dashboard reload replaces a widget's HTML without unmounting the app (narrow.ts)
      if (element.isConnected) {
        this.fit();
      } else {
        observer.disconnect();
      }
    });
    observer.observe(element);
    this.observer = observer;
  },
  beforeUnmount() {
    if (this.observer) {
      this.observer.disconnect();
    }
  },
  methods: {
    isMark(k: number): boolean {
      return k > 0 && k < this.labels.length - 1;
    },
    place(index: number): string {
      return `${((100 * (index + 0.5)) / this.cells).toFixed(2)}%`;
    },
    /** the ends stay in the line (they give the axis its height) and move in by their inset */
    endStyle(k: number): Record<string, string> | undefined {
      const inset = k === 0 ? this.inset[0] : this.inset[1];
      if (!inset) {
        return undefined;
      }
      return { position: 'relative', left: `${k === 0 ? inset : -inset}px` };
    },
    fit(): void {
      const element = this.$el as HTMLElement;
      const widths = Array.from(element.children).map((e) => e.getBoundingClientRect().width);
      const room = element.clientWidth;
      const centred = endsCentred(this.labels, widths, this.cells, room);
      const cell = room / this.cells;
      const last = widths.length - 1;
      this.inset = centred ? [(cell - widths[0]) / 2, (cell - widths[last]) / 2] : [0, 0];
      this.shown = fittingLabels(this.labels, widths, this.cells, room, this.narrow, centred);
    },
  },
});
</script>
