<!--
  Matomo - free/libre analytics platform

  @link    https://matomo.org
  @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later

  An address's hint as one quiet line (the page's table, the narrow list and the widgets): what the
  owner should know, then the link to change the address or the button that switches it to https.
-->
<template>
  <span class="fwum-targets__hint">{{ keepHyphens(row.hint) }}<template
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

export default defineComponent({
  props: {
    row: { type: Object as PropType<AddressRow>, required: true },
  },
  emits: ['switch'],
  methods: {
    translate,
    keepHyphens,
  },
});
</script>
