<!--
  Matomo - free/libre analytics platform

  @link    https://matomo.org
  @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later

  The other host the check of Matomo's interface ended on, for super users: under the headline of
  Visitors > Uptime (headline: the question on a line of its own, then a real button) and as a quiet
  line in Matomo's row of the admin page.
  A host the settings do not name (getStatus suggestedLoginHost) is a question: is that the single
  sign-on of this Matomo? The one button saves the host shown here as the setting "Login host for
  single sign-on", and the interface is checked at once; a refusal says why. It has no title: the
  button goes after the click, and Matomo 5.0 would leave the tooltip on the screen, over what
  stands there then. Then what to look at if it is not: a foreign page answers there. A setting
  fixed in config.ini.php cannot be saved: the line to change, to copy, instead of the button.
  The login host of the settings while the interface is up through it (inUse, loginHostInUse): it
  says so under the interface's address, with the way to the setting, so a host confirmed by
  mistake stays visible.
  The host comes from a redirect: always the whole name, as text.
-->
<template>
  <span class="fwum-login-host">
    <template v-if="inUse">
      <span class="fwum-login-host__ask">{{
        translate('FeinwerkUptimeMonitor_UiLoginHostInUse', host) }}</span>{{ ' ' }}<a
        :href="settingsUrl"
      >{{ translate('FeinwerkUptimeMonitor_SettingLoginHost') }}</a>
    </template>
    <template v-else>
      <span class="fwum-login-host__ask">{{
        translate('FeinwerkUptimeMonitor_UiLoginHostQuestion', host) }}</span>{{ ' ' }}<template
        v-if="fixed"
      >{{ translate('FeinwerkUptimeMonitor_UiLoginHostFixed') }}{{ ' ' }}<CopyChip
        class="fwum-chip"
        :line="`loginHost = &quot;${host}&quot;`"
        inline
      /></template><button
        v-else
        type="button"
        :class="headline ? 'btn btn-outline' : 'fwum-link-button'"
        :aria-disabled="busy ? 'true' : undefined"
        @click="confirm"
      >{{ translate(busy ? 'FeinwerkUptimeMonitor_UiChecking'
        : 'FeinwerkUptimeMonitor_UiLoginHostConfirm') }}</button>{{ ' ' }}<span
        class="fwum-login-host__else"
      >{{ translate('FeinwerkUptimeMonitor_UiLoginHostElse') }}</span>
      <span
        v-if="error"
        class="fwum-login-host__error"
        role="alert"
      >{{ error }}</span>
    </template>
  </span>
</template>

<script lang="ts">
import { defineComponent } from 'vue';
import { translate } from 'CoreHome';
import { api } from './api';
import { errorText } from './format';
import { withinLimit } from './timeLimit';
import CopyChip from './CopyChip.vue';

export default defineComponent({
  components: {
    CopyChip,
  },
  props: {
    host: { type: String, required: true },
    /** under the headline of the page */
    headline: { type: Boolean, default: false },
    /** the settings name this host and the interface is up through it */
    inUse: { type: Boolean, default: false },
    /** the setting is fixed in config.ini.php (ScreenProps loginHostFixed) */
    fixed: { type: Boolean, default: false },
    /** the plugin's settings */
    settingsUrl: { type: String, required: true },
  },
  /**
   * saved: with true when another run was going, so the next one checks the interface, and with the
   * outage that only the missing host made (LoginHostOutage.vue), else null
   */
  emits: ['saved'],
  data() {
    return {
      busy: false,
      error: '',
    };
  },
  watch: {
    /** confirmed, or taken back in the settings: the same host may be asked about once more */
    inUse() {
      this.busy = false;
      this.error = '';
    },
  },
  methods: {
    translate,
    /** saves the host this line shows, whatever a check found meanwhile */
    confirm(): void {
      // aria-disabled keeps the focus on the button
      if (this.busy) {
        return;
      }
      this.busy = true;
      this.error = '';
      withinLimit(api.setLoginHost(this.host)).then((answer) => {
        // still busy: the question goes once the screen has loaded again
        this.$emit('saved', answer.locked, answer.outage);
      }).catch((e: unknown) => {
        this.error = errorText(e);
        this.busy = false;
      });
    },
  },
});
</script>
