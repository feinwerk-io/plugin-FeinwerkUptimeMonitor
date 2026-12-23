<!--
  Matomo - free/libre analytics platform

  @link    https://matomo.org
  @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later

  The outage of Matomo's interface that only the missing login host made, for super users: one
  button counts it as reachable. In the outage's row on Visitors > Uptime as long as the server
  accepts it (getIncidents, clearable), after a short sentence; on the admin page, which has no
  list, right after the login host was named (LoginHostLine.vue), with since when. It stands in a
  live region (in a row it is one itself): why a click did not work is heard. Where the server no
  longer accepts that outage, a sentence takes the button's place. There is no way back, so the
  button takes no click that may have been meant for something else: none for a second after it
  came, after it moved up or down on the page (a new row above it, a line more under the headline)
  and after a click anywhere else, such as the first tap of two on "Show more" or on a link that
  scrolls to the row.
-->
<template>
  <p
    class="fwum-login-host fwum-login-host__outage"
    :class="{ 'is-gone': gone }"
  >
    <span>{{ sentence }}</span>{{ ' ' }}<span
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
import { defineComponent } from 'vue';
import { translate } from 'CoreHome';
import { api } from './api';
import { apiMessage, errorText } from './format';
import { withinLimit } from './timeLimit';

/** how long the button takes no click once it came or moved, or something else was clicked (ms) */
const HOLD = 1000;

export default defineComponent({
  props: {
    idIncident: { type: Number, required: true },
    /** its start as this screen writes times; '' in its row, which names it */
    since: { type: String, default: '' },
    /** its address, where the row has others too (they keep their outage); '' where it has none */
    address: { type: String, default: '' },
  },
  /**
   * cleared: counted as reachable, the screen's numbers are old; gone: no longer possible, the
   * focused button is gone
   */
  emits: ['cleared', 'gone'],
  data() {
    return {
      /** since when it takes no click for a second, on the clock that never jumps */
      heldAt: performance.now(),
      /** how far down the page it stands (px), however far that is scrolled */
      top: 0,
      changes: null as MutationObserver | null,
      busy: false,
      /** the server takes this outage no more: more than an hour later, or the setting changed */
      gone: false,
      error: '',
    };
  },
  computed: {
    sentence(): string {
      if (this.since) {
        return translate('FeinwerkUptimeMonitor_UiLoginHostOutage', this.since);
      }
      return this.address ? translate('FeinwerkUptimeMonitor_UiLoginHostMissingOf', this.address)
        : translate('FeinwerkUptimeMonitor_UiLoginHostMissing');
    },
  },
  mounted() {
    this.top = this.place();
    this.changes = new MutationObserver(this.onChange);
    this.changes.observe(document.body, {
      subtree: true,
      childList: true,
      characterData: true,
      attributes: true,
      attributeFilter: ['class', 'style'],
    });
    document.addEventListener('click', this.onClick, true);
  },
  beforeUnmount() {
    this.stopWatching();
  },
  methods: {
    translate,
    place(): number {
      return Math.round((this.$el as Element).getBoundingClientRect().top
        - document.body.getBoundingClientRect().top);
    },
    /** something on the page changed: did it move the button? */
    onChange(): void {
      if (!(this.$el as Element).isConnected) {
        this.stopWatching();
        return;
      }
      const top = this.place();
      if (top !== this.top) {
        this.top = top;
        this.heldAt = performance.now();
      }
    },
    onClick(event: Event): void {
      if (!(this.$el as Element).contains(event.target as Node)) {
        this.heldAt = performance.now();
      }
    },
    stopWatching(): void {
      if (this.changes) {
        this.changes.disconnect();
      }
      document.removeEventListener('click', this.onClick, true);
    },
    clear(): void {
      // aria-disabled keeps the focus on the button
      if (this.busy || performance.now() - this.heldAt < HOLD) {
        return;
      }
      this.busy = true;
      this.error = '';
      withinLimit(api.clearLoginHostOutage(this.idIncident)).then((answer) => {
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
