<!--
  Matomo - free/libre analytics platform

  @link    https://matomo.org
  @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later

  An address's hint as one quiet line (the page's table, its sub-row "Outside", the narrow list and
  the widgets): what the owner should know, then what to do about it with each address to copy as
  a chip (the page only: a widget shows the first sentence alone), then the link to change the
  address or the button that switches it to https.
-->
<template>
  <span class="fwum-targets__hint">{{ keepHyphens(row.hint) }}<template
    v-if="withAction && row.hintAction && row.hintAction.length"
  >{{ ' ' }}<template
    v-for="(part, p) in row.hintAction"
    :key="p"
  ><CopyChip
    v-if="part.address"
    class="fwum-chip fwum-chip--inline"
    :line="part.address"
    inline
  /><template v-else>{{ part.text }}</template></template></template><template
    v-if="row.hintHref"
  >{{ ' ' }}<a
    :href="row.hintHref"
  >{{ translate('FeinwerkUptimeMonitor_UiHintChangeAddress') }}</a></template><template
    v-if="row.hintEdit"
  >{{ ' ' }}<button
    type="button"
    class="fwum-link-button"
    :data-fwum-switch="row.key"
    @click="$emit('switch', row)"
  >{{ translate('FeinwerkUptimeMonitor_UiHintSwitchHttps') }}</button></template></span>
</template>

<script lang="ts">
import { defineComponent, PropType } from 'vue';
import { translate } from 'CoreHome';
import { AddressRow } from './types';
import { keepHyphens } from './format';
import CopyChip from './CopyChip.vue';

export default defineComponent({
  components: { CopyChip },
  props: {
    row: { type: Object as PropType<AddressRow>, required: true },
    /** with the action and its addresses to copy: on the page, not in the dashboard widgets */
    withAction: { type: Boolean, default: true },
  },
  emits: ['switch'],
  methods: {
    translate,
    keepHyphens,
  },
});
</script>
