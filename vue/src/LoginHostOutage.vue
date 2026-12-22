<!--
  Matomo - free/libre analytics platform

  @link    https://matomo.org
  @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later

  After a super user has named the login host of this Matomo (LoginHostLine.vue): the outage of the
  interface that only the missing host made (setLoginHost, outage), since when, and one button that
  counts it as reachable. Shown right after that answer alone, on the page and the admin page. Its
  place on the screen is a live region: the sentence is heard, and so is why a click did not work.
  Where the server no longer accepts that outage, a sentence takes the button's place. The button
  takes no click in its first second: a tap may have been meant for what stood there before, and
  there is no way back.
-->
<template>
  <p
    class="fwum-note fwum-login-host fwum-login-host__outage"
    :class="{ 'is-gone': gone }"
  >
    <span>{{ translate('FeinwerkUptimeMonitor_UiLoginHostOutage', since) }}</span>{{ ' ' }}<span
      v-if="gone"
    >{{ translate('FeinwerkUptimeMonitor_UiLoginHostOutageGone') }}</span><button
      v-else
      type="button"
      class="btn btn-outline btn-small"
      :aria-disabled="busy ? 'true' : undefined"
      @click="clear"
    >{{ translate('FeinwerkUptimeMonitor_UiLoginHostOutageClear') }}</button>
    <span
      v-if="error"
      class="fwum-login-host__error"
    >{{ error }}</span>
  </p>
</template>

<script lang="ts">
import { defineComponent, PropType } from 'vue';
import { translate } from 'CoreHome';
import { api } from './api';
import { apiMessage, errorText } from './format';
import { withinLimit } from './timeLimit';
import type { LoginOutage } from './types';

/** how long the button takes no click once it is there (ms) */
const HOLD = 1000;

export default defineComponent({
  props: {
    outage: { type: Object as PropType<LoginOutage>, required: true },
    /** its start as this screen writes times */
    since: { type: String, required: true },
  },
  /**
   * cleared: counted as reachable, the screen's numbers are old; gone: no longer possible, the
   * focused button is gone
   */
  emits: ['cleared', 'gone'],
  data() {
    return {
      /** when the line came, on the clock that never jumps */
      shownAt: performance.now(),
      busy: false,
      /** the server takes this outage no more: more than an hour later, or the setting changed */
      gone: false,
      error: '',
    };
  },
  methods: {
    translate,
    clear(): void {
      // aria-disabled keeps the focus on the button
      if (this.busy || performance.now() - this.shownAt < HOLD) {
        return;
      }
      this.busy = true;
      this.error = '';
      withinLimit(api.clearLoginHostOutage(this.outage.idIncident)).then((answer) => {
        if (answer.locked) {
          throw new Error(translate('FeinwerkUptimeMonitor_UiCheckBusy'));
        }
        this.$emit('cleared');
      }).catch((e: unknown) => {
        this.busy = false;
        // the API names the parameter it refuses, in every language; any other error may pass
        if (apiMessage(e).includes('idIncident')) {
          this.gone = true;
          this.$emit('gone');
          return;
        }
        this.error = errorText(e);
      });
    },
  },
});
</script>
