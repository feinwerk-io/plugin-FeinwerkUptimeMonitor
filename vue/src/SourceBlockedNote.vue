<!--
  Matomo - free/libre analytics platform

  @link    https://matomo.org
  @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later

  A group's muted note about the addresses that only the second address of the outside service
  reached (hints.ts blockedNoteOf), said once under the group's heading while each of those
  addresses keeps a short marker: how many, then (on the page) what to do, the service's first
  addresses as code in the sentence and one Copy at its end that copies them one per line. Without
  those addresses the line names the likely cause instead. The dashboard widgets show the count
  line alone, ending with the way to the page (href) where nothing else shows it.
-->
<template>
  <div class="fwum-blocked">
    <span class="fwum-blocked__count">{{ note.text }}<template
      v-if="href"
    >{{ ' ' }}<a
      class="fwum-blocked__open"
      :href="href"
    >{{ translate('FeinwerkUptimeMonitor_UiOpenPage') }}</a></template></span>
    <template v-if="withAction">
      <span
        v-for="(line, l) in note.lines"
        :key="l"
        class="fwum-blocked__line"
      ><template
        v-for="(part, p) in line.parts"
        :key="p"
      ><code v-if="part.address">{{ part.address }}</code><template
        v-else
      >{{ part.text }}</template></template><template
        v-if="line.copy.length"
      >{{ ' ' }}<CopyChip
        class="fwum-chip fwum-chip--inline"
        :line="line.copy.join('\n')"
        :name="listOf(line.copy, language)"
        bare
        inline
      /></template></span>
    </template>
  </div>
</template>

<script lang="ts">
import { defineComponent, PropType } from 'vue';
import { translate } from 'CoreHome';
import { BlockedNote } from './hints';
import { listOf } from './format';
import CopyChip from './CopyChip.vue';

export default defineComponent({
  components: { CopyChip },
  props: {
    note: { type: Object as PropType<BlockedNote>, required: true },
    /** the page language, for the list of addresses in the Copy button's name */
    language: { type: String, default: '' },
    /** with what to do and its Copy: on the page, not in the dashboard widgets */
    withAction: { type: Boolean, default: true },
    /** the uptime page, linked at the end of the count line ('' none) */
    href: { type: String, default: '' },
  },
  methods: {
    translate,
    listOf,
  },
});
</script>
