<!--
  Matomo - free/libre analytics platform

  @link    https://matomo.org
  @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later

  The time axis under the tracker row with its marks (axis.ts): the first and the last label at the
  ends as on every strip, the ones between over the middle of their cells. All of them are there to
  be measured; those that do not fit the row's own width are hidden (is-out). Screen readers hear
  the cells' texts, not the axis.
-->
<template>
  <div
    class="fwum-strip__axis"
    aria-hidden="true"
  >
    <span
      v-for="(label, k) in labels"
      :key="label.index"
      :class="{ 'fwum-strip__mark': isMark(k), 'is-out': isMark(k) && !shown[k] }"
      :style="isMark(k) ? { left: place(label.index) } : undefined"
    >{{ label.text }}</span>
  </div>
</template>

<script lang="ts">
import { defineComponent, PropType } from 'vue';
import { AxisLabel, fittingLabels } from './axis';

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
    fit(): void {
      const element = this.$el as HTMLElement;
      const widths = Array.from(element.children).map((e) => e.getBoundingClientRect().width);
      this.shown = fittingLabels(this.labels, widths, this.cells, element.clientWidth, this.narrow);
    },
  },
});
</script>
