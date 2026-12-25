<!--
  Matomo - free/libre analytics platform

  @link    https://matomo.org
  @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later

  One sentence where the plugin names its limit: Uptime Monitor Pro checks from outside and reports
  that too (under a gap: also while Matomo or its cron is not running), the link on its name.
  Rendered only where the server sends the address (ScreenProps proUrl: super users, promotions on,
  Pro not installed). Plain text, no banner, nothing to hide. Where this Matomo can start a free
  trial of Pro, the sentence is followed by it, with the price small beside it, and the one link is
  on the trial: it opens the window in Matomo where the trial starts, never the store page.
-->
<template>
  <span
    v-if="trialWords"
    class="fwum-pro"
  >{{ words.before }}{{ words.link }}{{ words.after }}{{ ' ' }}<a
    :href="trialUrl"
  >{{ trialWords }}</a><small v-if="price">{{ price }}</small>{{ stop }}</span>
  <span
    v-else
    class="fwum-pro"
  >{{ words.before }}<a
    :href="url"
    target="_blank"
    rel="noopener"
  >{{ words.link }}</a>{{ words.after }}</span>
</template>

<script lang="ts">
import { defineComponent, PropType } from 'vue';
import { translate } from 'CoreHome';
import { withNote } from './format';
import { stopOf } from './stops';
import { priceText, ProTrial, trialText } from './trial';

export default defineComponent({
  props: {
    url: { type: String, required: true },
    trial: { type: Object as PropType<ProTrial|null>, default: null },
    /** under a gap of the outage list: its own text, as only Matomo's cron may have rested then */
    gap: { type: Boolean, default: false },
  },
  computed: {
    /** '' without a trial */
    trialWords(): string {
      return this.trial ? trialText(this.trial.days, false) : '';
    },
    trialUrl(): string {
      return this.trial?.url || '';
    },
    /** '' without one */
    price(): string {
      return this.trial?.price ? withNote('', priceText(this.trial.price)) : '';
    },
    stop(): string {
      return stopOf(this.trialWords);
    },
    /** the sentence around its link words (%1$s ... %2$s) */
    words(): { before: string; link: string; after: string } {
      const [before, rest = ''] = translate(this.gap ? 'FeinwerkUptimeMonitor_UiProReportsGap'
        : 'FeinwerkUptimeMonitor_UiProReports', '\u0001', '\u0002').split('\u0001');
      const [link, after = ''] = rest.split('\u0002');
      return { before, link, after };
    },
  },
});
</script>
