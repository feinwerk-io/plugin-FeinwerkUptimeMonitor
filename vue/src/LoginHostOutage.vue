<!--
  Matomo - free/libre analytics platform

  @link    https://matomo.org
  @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later

  The outage of Matomo's interface that only the missing login host made, for super users: a short
  sentence and the button "Count as reachable", as long as the server accepts it. In the outage's
  row on Visitors > Uptime (getIncidents, clearable); on the admin page, which has no list, above
  the websites (getSitesOverview, loginHostOutage), with from when to when. There is no way back,
  so the button asks first, in the same place: how long, in the list also from when to when,
  Cancel and the same words again. The focus goes to the question, not to one of its buttons, and
  those stand below the first one's place: a second Enter, a key held down, a double click or a
  second tap on "Show more" counts nothing. A question that no longer stands where it opened
  closes, whatever moved it (a row that came in or went above it, a line at the top of the page):
  "Count as reachable" is never under a finger that was tapping something else there. A click that
  only closed it so says that nothing was changed (moved), until the next one. It all stands in a
  live region (in a row it is one itself): why a click did not work is heard; the question is not,
  as the focus reads it. Where the server no longer accepts that outage, a sentence takes the
  place of the question. A click whose answer is lost may have counted it all the same: the screen
  asks for its data anew (afterLost), and only where they show the outage as before does it say
  that the request did not go through. An answer that comes after that counts as well.
-->
<template>
  <p
    class="fwum-login-host fwum-login-host__outage"
    :class="{ 'is-gone': gone }"
  >
    <span>{{ sentence }}</span>{{ ' ' }}<span
      v-if="gone"
    >{{ translate('FeinwerkUptimeMonitor_UiLoginHostOutageGone') }}</span><span
      v-else-if="asking"
      ref="question"
      class="fwum-login-host__question"
      role="group"
      tabindex="-1"
      aria-live="off"
      :aria-labelledby="questionId"
      @keydown.esc.stop="cancel"
    ><span :id="questionId">{{ question }}{{ ' ' }}<span>{{
      translate('FeinwerkUptimeMonitor_UiNoWayBack') }}</span></span><button
      type="button"
      class="btn btn-outline btn-small"
      :aria-disabled="busy ? 'true' : undefined"
      @click="cancel"
    >{{ translate('FeinwerkUptimeMonitor_UiCancel') }}</button><button
      type="button"
      class="btn btn-outline btn-small"
      :aria-disabled="busy ? 'true' : undefined"
      @click="clear"
    >{{ translate(busy ? 'FeinwerkUptimeMonitor_UiLoginHostOutageClearing'
      : 'FeinwerkUptimeMonitor_UiLoginHostOutageClear') }}</button></span><button
      v-else
      ref="offer"
      type="button"
      class="btn btn-outline btn-small"
      @click="ask"
    >{{ translate('FeinwerkUptimeMonitor_UiLoginHostOutageClear') }}</button>
    <span
      v-if="error"
      class="fwum-login-host__error"
      :class="{ 'is-calm': calm }"
    >{{ error }}</span>
    <span
      v-if="moved"
      class="fwum-login-host__moved"
    >{{ translate('FeinwerkUptimeMonitor_UiLoginHostOutageMoved') }}</span>
  </p>
</template>

<script lang="ts">
import { defineComponent, PropType } from 'vue';
import { translate } from 'CoreHome';
import { api } from './api';
import {
  apiMessage, duration, errorText, lostText, timeSpan,
} from './format';
import { NO_ANSWER, withinLimit } from './timeLimit';

export default defineComponent({
  props: {
    idIncident: { type: Number, required: true },
    /** the outage's own start and end, whatever part of it the row shows */
    start: { type: String, required: true },
    end: { type: String, required: true },
    /** outside its row, which names its time: the sentence does */
    alone: { type: Boolean, default: false },
    /** its address, where the row has others too (they keep their outage); '' where it has none */
    address: { type: String, default: '' },
    language: { type: String, default: '' },
    timezone: { type: String, default: '' },
    /** the zone named after the times, on a screen whose times are not the website's */
    zone: { type: String, default: '' },
    /**
     * the answer to "Count as reachable" was lost: asks for the screen's data anew and resolves
     * with whether the outage counts as reachable (then the screen shows it); null: they did not
     * come
     */
    afterLost: {
      type: Function as PropType<(idIncident: number) => Promise<boolean | null>>,
      required: true,
    },
  },
  /**
   * cleared: counted as reachable, the screen's numbers are old; gone: no longer possible, the
   * focused button is gone; left: all of it goes, with the focus in it
   */
  emits: ['cleared', 'gone', 'left'],
  data() {
    return {
      asking: false,
      busy: false,
      /** how often "Count as reachable" was clicked, and up to which click the screen knows it */
      clicks: 0,
      told: 0,
      /**
       * the server takes this outage no more: more than 24 hours later, another such outage ended
       * since, or the setting changed
       */
      gone: false,
      error: '',
      /** the error is only that another check is running */
      calm: false,
      /** the last click on "Count as reachable" only closed the question, which had moved */
      moved: false,
      /** where the question stood when it opened (standsAt) */
      place: 0,
      /** calls back when the height of the page around it changes, while the question is open */
      watching: null as ResizeObserver | null,
    };
  },
  computed: {
    sentence(): string {
      if (this.alone) {
        return translate('FeinwerkUptimeMonitor_UiLoginHostOutage', this.span);
      }
      return this.address ? translate('FeinwerkUptimeMonitor_UiLoginHostMissingOf', this.address)
        : translate('FeinwerkUptimeMonitor_UiLoginHostMissing');
    },
    /** from when to when */
    span(): string {
      return timeSpan(this.start, this.end, this.language, this.timezone, this.zone);
    },
    /** alone, the sentence right above it has the dates */
    question(): string {
      const seconds = (new Date(this.end).getTime() - new Date(this.start).getTime()) / 1000;
      const long = duration(seconds, this.language);
      return this.alone ? translate('FeinwerkUptimeMonitor_UiLoginHostOutageQuestionShort', long)
        : translate('FeinwerkUptimeMonitor_UiLoginHostOutageQuestion', long, this.span);
    },
    questionId(): string {
      return `fwum-count-${this.idIncident}`;
    },
  },
  beforeUnmount() {
    this.stopWatching();
    if (this.hasFocus()) {
      this.$emit('left');
    }
  },
  methods: {
    translate,
    ask(): void {
      this.asking = true;
      this.moved = false;
      // the second press of a double click may land beside the question, where a column became
      // narrower with it: the focus stays in the question
      document.addEventListener('mousedown', (e) => {
        if (e.detail > 1) {
          e.preventDefault();
        }
      }, { once: true, capture: true });
      this.$nextTick(() => {
        // the page stays where it is: scrolled, one of the buttons could come under the finger
        this.focusOn('question');
        this.place = this.standsAt();
        this.watchPlace();
      });
    },
    cancel(): void {
      if (!this.busy) {
        this.close();
        this.$nextTick(() => this.focusOn('offer'));
      }
    },
    close(): void {
      this.stopWatching();
      this.asking = false;
      this.error = '';
    },
    /** where the question with its buttons ends on the page, however far that is scrolled */
    standsAt(): number {
      const question = this.$refs.question as HTMLElement | undefined;
      return question ? question.getBoundingClientRect().bottom + window.scrollY : this.place;
    },
    /** closes a question that no longer stands where it opened; the focus only if it had it */
    closeIfMoved(): boolean {
      if (!this.asking || this.busy || Math.abs(this.standsAt() - this.place) < 1) {
        return false;
      }
      const focused = this.hasFocus();
      this.close();
      if (focused) {
        this.$nextTick(() => this.focusOn('offer'));
      }
      return true;
    },
    /**
     * What comes or goes above the question changes the height of the page: called back before the
     * next picture, so nobody sees the question at its new place. A click asks once more (clear):
     * what moves the whole page, such as a message of Matomo's, does not change its height.
     */
    watchPlace(): void {
      const page = (this.$el as HTMLElement).closest('.fwum-page, .fwum-admin');
      if (page && typeof ResizeObserver !== 'undefined') {
        this.watching = new ResizeObserver(() => this.closeIfMoved());
        this.watching.observe(page);
      }
    },
    stopWatching(): void {
      if (this.watching) {
        this.watching.disconnect();
        this.watching = null;
      }
    },
    hasFocus(): boolean {
      return (this.$el as HTMLElement).contains(document.activeElement);
    },
    focusOn(name: string): void {
      const element = this.$refs[name] as HTMLElement | undefined;
      if (element) {
        element.focus({ preventScroll: true });
      }
    },
    clear(): void {
      // aria-disabled keeps the focus on the button
      if (this.busy) {
        return;
      }
      this.moved = this.closeIfMoved();
      if (this.moved) {
        return;
      }
      this.busy = true;
      this.error = '';
      this.clicks += 1;
      const click = this.clicks;
      const request = api.clearLoginHostOutage(this.idIncident);
      withinLimit(request).then((answer) => {
        if (!answer.locked) {
          this.counted(click);
        } else if (click > this.told) {
          this.failed(translate('FeinwerkUptimeMonitor_UiCheckBusy'), true);
        }
      }).catch((e: unknown) => {
        if (click <= this.told) {
          return undefined;
        }
        if (e === NO_ANSWER) {
          // a slow one after all: it counts whenever its answer comes
          request.then(({ locked }) => (locked ? undefined : this.counted(click)),
            () => undefined);
          // still busy until the data tell
          return this.afterLost(this.idIncident).then((done) => {
            if (done) {
              this.told = this.clicks;
            } else if (click > this.told) {
              this.failed(lostText(done));
            }
          });
        }
        // the API names the parameter it refuses, in every language; any other error may pass
        if (apiMessage(e).includes('idIncident')) {
          this.busy = false;
          this.stopWatching();
          this.gone = true;
          this.$emit('gone');
          return undefined;
        }
        return this.failed(errorText(e));
      });
    },
    /** counted: the screen hears it once, from the click whose answer is there first */
    counted(click: number): void {
      if (click > this.told) {
        this.told = this.clicks;
        this.busy = true;
        this.error = '';
        this.$emit('cleared');
      }
    },
    /** nothing was counted, or nobody knows: why, and the question with its buttons again */
    failed(reason: string, calm = false): void {
      this.busy = false;
      this.error = reason;
      this.calm = calm;
      this.$nextTick(() => {
        // the reason makes the table's column wider, so the question's own words wrap anew
        this.place = this.standsAt();
      });
    },
  },
});
</script>
