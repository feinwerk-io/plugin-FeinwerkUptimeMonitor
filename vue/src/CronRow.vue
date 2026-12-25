<!--
  Matomo - free/libre analytics platform

  @link    https://matomo.org
  @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later

  The status row about the checks from the Matomo server on the admin page: that a system cron runs
  them (text), or how to set one up, with the line to copy. Brief: while another plugin checks from
  outside and sends the alerts, one line says how often this server checks, and the way to a cron
  opens under it on demand; the cron hint of Visitors > Uptime leads here and opens it (unfold).
-->
<template>
  <li
    class="fwum-checks__cron"
    :class="`is-${tone}`"
    tabindex="-1"
  >
    <span
      :class="icon"
      aria-hidden="true"
    />
    <div>
      <p v-if="text">{{ text }}</p>
      <template v-else>
        <p v-if="brief">
          {{ translate('FeinwerkUptimeMonitor_UiCronServerHourly') }}
          <button
            type="button"
            class="fwum-link-button"
            :aria-expanded="open ? 'true' : 'false'"
            :aria-controls="`${uid}-cron`"
            @click="open = !open"
          >{{ translate('FeinwerkUptimeMonitor_UiCronSetUp') }}</button>
        </p>
        <div
          v-show="!brief || open"
          :id="`${uid}-cron`"
        >
          <p>{{ brief ? translate('FeinwerkUptimeMonitor_UiCronSetUpHelp') : help }}</p>
          <CopyChip
            class="fwum-cron"
            :line="line"
          />
        </div>
      </template>
      <p
        v-if="internetOff"
        class="fwum-muted"
      >{{ translate('FeinwerkUptimeMonitor_UiCronInternetOff') }}</p>
    </div>
  </li>
</template>

<script lang="ts">
import { defineComponent } from 'vue';
import { translate } from 'CoreHome';
import CopyChip from './CopyChip.vue';

export default defineComponent({
  components: { CopyChip },
  props: {
    /** ok, warn or info, and its icon's class */
    tone: { type: String, default: 'info' },
    icon: { type: String, default: 'icon-info' },
    /** a system cron runs the checks, and how often; '' while none does */
    text: { type: String, default: '' },
    /** else why and how to set one up */
    help: { type: String, default: '' },
    /** the line for the server's cron */
    line: { type: String, default: '' },
    brief: { type: Boolean, default: false },
    internetOff: { type: Boolean, default: false },
    /** the page's own part of the ids */
    uid: { type: String, default: 'fwum' },
  },
  data() {
    return { open: false };
  },
  methods: {
    translate,
    unfold(): void {
      this.open = true;
    },
  },
});
</script>
