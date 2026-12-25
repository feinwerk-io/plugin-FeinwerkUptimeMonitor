<!--
  Matomo - free/libre analytics platform

  @link    https://matomo.org
  @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later

  The other host the check of Matomo's interface ended on, for super users: under the headline of
  Visitors > Uptime (headline: the question on a line of its own, then a real button) and as a quiet
  line in Matomo's row of the admin page.
  A host the settings do not name (getStatus suggestedLoginHost) is a question: is that the single
  sign-on of this Matomo? The one button saves the host shown here as the setting "Login host for
  single sign-on", and the interface is checked at once; a refusal says why. Then what to look at
  if it is not: a foreign page answers there. A setting fixed in config.ini.php cannot be saved: the
  line to change, to copy, instead of the button.
  A host the settings name by now, but no check has used yet (pending, loginHostPending): the next
  check does, with a real button on both screens that checks at once (check); under it why that did
  not work (note).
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
    <template v-else-if="pending">
      <span class="fwum-login-host__ask">{{
        translate('FeinwerkUptimeMonitor_UiLoginHostPending', host) }}</span>{{ ' ' }}<button
        type="button"
        class="btn btn-outline"
        :class="{ 'btn-small': !headline }"
        :aria-disabled="checking ? 'true' : undefined"
        @click="$emit('check')"
      >{{ translate(checking ? 'FeinwerkUptimeMonitor_UiChecking'
        : 'FeinwerkUptimeMonitor_UiCheckNow') }}</button>{{ ' ' }}<span
        class="fwum-login-host__note"
        role="status"
      >{{ note }}</span>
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
import { defineComponent, PropType } from 'vue';
import { translate } from 'CoreHome';
import { api } from './api';
import { errorText, lostText } from './format';
import { NO_ANSWER, withinLimit } from './timeLimit';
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
    /** the settings name this host, and the next check of the interface uses it */
    pending: { type: Boolean, default: false },
    /** pending: a check runs */
    checking: { type: Boolean, default: false },
    /** pending: why the check its button asked for did not run; '' for nothing */
    note: { type: String, default: '' },
    /** the setting is fixed in config.ini.php (ScreenProps loginHostFixed) */
    fixed: { type: Boolean, default: false },
    /** the plugin's settings */
    settingsUrl: { type: String, required: true },
    /**
     * the answer to "This is our login" was lost: asks for the screen's data anew and resolves with
     * whether they name the host as saved (then the screen shows it); null: they did not come
     */
    afterLost: {
      type: Function as PropType<(host: string) => Promise<boolean | null>>,
      default: () => Promise.resolve(false),
    },
  },
  /**
   * saved: with true when another run was going, so the next one checks the interface. check:
   * pending, the button
   */
  emits: ['saved', 'check'],
  data() {
    return {
      busy: false,
      error: '',
      /** how often "This is our login" was clicked, and up to which click the screen knows it */
      clicks: 0,
      told: 0,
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
      this.clicks += 1;
      const click = this.clicks;
      const failed = (text: string) => {
        if (click > this.told) {
          this.error = text;
          this.busy = false;
        }
      };
      const request = api.setLoginHost(this.host);
      withinLimit(request).then((answer) => this.saved(click, answer.locked)).catch((e) => {
        if (e !== NO_ANSWER) {
          failed(errorText(e));
          return undefined;
        }
        // a slow one after all: it is saved whenever its answer comes
        request.then(({ locked }) => this.saved(click, locked), () => undefined);
        // it may be saved all the same: still busy until the data tell
        return this.afterLost(this.host).then((done) => {
          if (done) {
            this.told = this.clicks;
          } else {
            failed(lostText(done));
          }
        });
      });
    },
    /**
     * Saved: the screen hears it once, from the click whose answer is there first. Still busy: the
     * question goes once the screen has loaded again
     */
    saved(click: number, locked: boolean): void {
      if (click > this.told) {
        this.told = this.clicks;
        this.busy = true;
        this.error = '';
        this.$emit('saved', locked);
      }
    },
  },
});
</script>
