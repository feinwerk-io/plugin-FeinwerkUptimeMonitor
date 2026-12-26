<!--
  Matomo - free/libre analytics platform

  @link    https://matomo.org
  @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later

  The outages of the period, newest first: a table, and on a narrow page (phones, a narrow dashboard
  column) a list like the addresses': start and duration on the first line, what on the second, the
  cause on the third, each value with its name for screen readers. Outages of one group at the same
  time are one row naming its addresses; on a past day or a longer period a row's duration is its
  part inside it ("30 min of 1 h"). With results from outside: one row also when both sides saw it
  (outages.ts outageRows). The table has no column for the side either; like the narrow list it
  follows the cause in muted words ("no connection, from the Matomo server", "..., from the Matomo
  server and from outside"). In a longer period the start leads to its day (dayLink). Under the
  newest gap super users may read that Uptime Monitor Pro sees such a time from outside (ProLine).
  The outage of the interface that only the missing login host made says so in its row, with the
  button that counts it as reachable after a question (LoginHostOutage.vue), as long as the server
  accepts that; then it stays as a muted row, and its cause says so.
-->
<template>
  <div class="fwum-outages">
    <div class="fwum-outages__head">
      <div
        class="fwum-outages__title"
        role="heading"
        aria-level="3"
      >{{ translate('FeinwerkUptimeMonitor_UiOutages') }}</div>
      <span
        v-if="countText"
        class="fwum-muted"
      >{{ countText }}</span>
    </div>
    <!-- a period without any measurement is no period without outages -->
    <p
      v-if="outages.length === 0"
      class="fwum-muted"
    >{{ translate(notMeasured ? 'FeinwerkUptimeMonitor_UiOutagesNotMeasured'
      : 'FeinwerkUptimeMonitor_UiNoOutages') }}</p>
    <ul
      v-else-if="narrow"
      class="fwum-targets fwum-outages__list"
      role="list"
    >
      <li
        v-for="row in outages"
        :key="row.key"
        :class="{ 'is-cleared': row.type === 'cleared' }"
        :data-fwum-outage="row.key"
      >
        <span class="fwum-outages__first">
          <span class="fwum-outages__when"><span class="fwum-sr">{{
            translate('FeinwerkUptimeMonitor_UiStart') }}: </span><a
              v-if="dayLink"
              class="fwum-day-link"
              :href="dayLink(row.start)"
              :title="translate('FeinwerkUptimeMonitor_UiOpenDay')"
            >{{ when(row.start) }}</a><template v-else>{{ when(row.start) }}</template></span>
          <span class="fwum-outages__length">
            <span class="fwum-sr">{{ translate('FeinwerkUptimeMonitor_UiDuration') }}: </span>
            <span
              v-if="row.open"
              class="fwum-ongoing"
            >{{ translate('FeinwerkUptimeMonitor_UiOngoing') }}{{ marks.comma }}</span>
            <span>{{ length(row) }}</span>
          </span>
        </span>
        <span class="fwum-outages__what"><span class="fwum-sr">{{
          translate('FeinwerkUptimeMonitor_UiWhat') }}: </span><template
          v-for="(piece, n) in pieces(row)"
          :key="n"
        ><span class="fwum-outages__address">{{ piece.before }}<template
          v-for="(part, p) in breakParts(piece.text)"
          :key="p"
        >{{ part }}<wbr></template></span>{{ piece.space }}</template></span>
        <ProLine
          v-if="row.key === proKey"
          class="fwum-outages__pro fwum-muted"
          gap
          :url="proUrl"
          :trial="proTrial"
        />
        <span
          v-if="cause(row) || hasExternal"
          class="fwum-outages__cause"
        >
          <span v-if="cause(row)"><span class="fwum-sr">{{
            translate('FeinwerkUptimeMonitor_UiCause') }}: </span>{{ cause(row) }}</span>
          <!-- no column heading here, so the side in words -->
          <span
            v-if="hasExternal"
            class="fwum-muted"
          ><span class="fwum-sr">, </span>{{ sidePhrase(row) }}</span>
        </span>
        <LoginHostOutage
          v-if="offersClear && row.clearable"
          :key="row.clearable"
          class="fwum-outages__login"
          role="status"
          :id-incident="row.clearable"
          :start="offered(row).start"
          :end="offered(row).end"
          :address="clearedAlone(row)"
          :language="language"
          :timezone="timezone"
          :after-lost="afterLostClear"
          @cleared="$emit('cleared', row.clearable)"
          @gone="$emit('gone', row.clearable)"
          @left="$emit('left', row.clearable)"
        />
      </li>
    </ul>
    <div
      v-else
      class="fwum-table-wrap"
    >
      <table class="dataTable fwum-table fwum-outages__table">
        <thead>
          <tr>
            <th
              scope="col"
              class="label"
            >{{ translate('FeinwerkUptimeMonitor_UiStart') }}</th>
            <th
              scope="col"
              class="fwum-outages__wide"
            >{{ translate('FeinwerkUptimeMonitor_UiDuration') }}</th>
            <th scope="col">{{ translate('FeinwerkUptimeMonitor_UiWhat') }}</th>
            <th scope="col">{{ translate('FeinwerkUptimeMonitor_UiCause') }}</th>
          </tr>
        </thead>
        <tbody>
          <tr
            v-for="row in outages"
            :key="row.key"
            :class="{ 'is-cleared': row.type === 'cleared' }"
            :data-fwum-outage="row.key"
          >
            <td class="label fwum-outages__start">
              <a
                v-if="dayLink"
                class="fwum-day-link"
                :href="dayLink(row.start)"
                :title="translate('FeinwerkUptimeMonitor_UiOpenDay')"
              >{{ when(row.start) }}</a>
              <template v-else>{{ when(row.start) }}</template>
              <!-- phones: the duration under the start, so What and Cause keep their room -->
              <span class="fwum-outages__narrow">
                <span class="fwum-sr">{{ translate('FeinwerkUptimeMonitor_UiDuration') }}: </span>
                <span
                  v-if="row.open"
                  class="fwum-ongoing"
                >{{ translate('FeinwerkUptimeMonitor_UiOngoing') }}{{ marks.comma }}</span>
                <span>{{ length(row) }}</span>
              </span>
            </td>
            <td class="fwum-outages__wide">
              <span
                v-if="row.open"
                class="fwum-ongoing"
              >{{ translate('FeinwerkUptimeMonitor_UiOngoing') }}{{ marks.comma }}</span>
              <span>{{ length(row) }}</span>
            </td>
            <td><template
              v-for="(part, p) in breakParts(what(row))"
              :key="p"
            >{{ part }}<wbr></template><ProLine
              v-if="row.key === proKey"
              class="fwum-outages__pro fwum-muted"
              gap
              :url="proUrl"
              :trial="proTrial"
            /></td>
            <td class="fwum-outages__cause">
              <span v-if="cause(row)">{{ cause(row) }}</span>
              <span
                v-if="hasExternal"
                class="fwum-muted fwum-outages__side"
              ><span class="fwum-sr">, </span>{{ sidePhrase(row) }}</span>
              <LoginHostOutage
                v-if="offersClear && row.clearable"
                :key="row.clearable"
                class="fwum-outages__login"
                role="status"
                :id-incident="row.clearable"
                :start="offered(row).start"
                :end="offered(row).end"
                :address="clearedAlone(row)"
                :language="language"
                :timezone="timezone"
                :after-lost="afterLostClear"
                @cleared="$emit('cleared', row.clearable)"
                @gone="$emit('gone', row.clearable)"
                @left="$emit('left', row.clearable)"
              />
            </td>
          </tr>
        </tbody>
      </table>
    </div>
    <button
      v-if="canShowMore"
      type="button"
      class="btn btn-outline btn-small fwum-more"
      :disabled="loadingMore"
      @click="$emit('more')"
    >{{ translate(loadingMore ? 'FeinwerkUptimeMonitor_UiLoading'
      : 'FeinwerkUptimeMonitor_UiShowMore') }}</button>
    <p
      v-if="moreError"
      class="fwum-inline-error"
      role="alert"
    >{{ moreError }}</p>
  </div>
</template>

<script lang="ts">
import { defineComponent, PropType } from 'vue';
import { translate } from 'CoreHome';
import {
  breakParts, causeText, dateTime, dayKey, duration, hourOf, listOf, listParts, marks,
} from './format';
import { KIND_ORDER, OutageRow } from './outages';
import { keepServer } from './sides';
import LoginHostOutage from './LoginHostOutage.vue';
import ProLine from './ProLine.vue';
import type { ProTrial } from './trial';

/** a row's side in words after its cause, by its source (local, external or both) */
const SIDE_PHRASES: Record<string, string> = {
  local: 'FeinwerkUptimeMonitor_UiFromServer',
  external: 'FeinwerkUptimeMonitor_UiFromOutside',
  both: 'FeinwerkUptimeMonitor_UiFromBoth',
};

export default defineComponent({
  components: { LoginHostOutage, ProLine },
  props: {
    /** the rows shown (outages.ts outageRows), newest first */
    outages: { type: Array as PropType<OutageRow[]>, required: true },
    /** each address's name without its group ("Interface", "www.example.com") */
    names: { type: Object as PropType<Record<string, string>>, required: true },
    /** a past day or a longer period: durations are the part inside it */
    past: { type: Boolean, default: false },
    language: { type: String, default: '' },
    /** the website's timezone */
    timezone: { type: String, default: '' },
    /** the rows of the period that were loaded (the list shows the first ones) */
    total: { type: Number, default: 0 },
    /** the API cut a list at its limit: the period has at least `total` outages */
    totalIsMinimum: { type: Boolean, default: false },
    /** "Show more" can show or load more */
    canShowMore: { type: Boolean, default: false },
    loadingMore: { type: Boolean, default: false },
    /** why "Show more" brought nothing; '' for nothing */
    moreError: { type: String, default: '' },
    /** the page is narrow (UptimePage's own width): the outages as a list */
    narrow: { type: Boolean, default: false },
    /** nothing was measured in the period: no outages say nothing */
    notMeasured: { type: Boolean, default: false },
    /** the screen shows results from outside: every row names its side or both */
    outside: { type: Boolean, default: false },
    /** a longer period: the page of the day an outage began; none: no links */
    dayLink: { type: Function as PropType<(iso: string) => string>, default: undefined },
    /**
     * the store page of Uptime Monitor Pro, for its one sentence under the newest gap: Matomo could
     * not measure itself then; '' none
     */
    proUrl: { type: String, default: '' },
    /** its free trial, where this Matomo can start one */
    proTrial: { type: Object as PropType<ProTrial|null>, default: null },
    /** the page itself, for super users: a row may offer to count its outage as reachable */
    offersClear: { type: Boolean, default: false },
    /** what follows when the answer to that click was lost (LoginHostOutage, afterLost) */
    afterLostClear: {
      type: Function as PropType<(idIncident: number) => Promise<boolean | null>>,
      default: () => Promise.resolve(false),
    },
  },
  /**
   * cleared, gone: the outage (its id) counts as reachable now, or no longer can; left: its button
   * or question goes from the row and had the focus (LoginHostOutage)
   */
  emits: ['more', 'cleared', 'gone', 'left'],
  computed: {
    marks,
    /** "20 of 57" above a cut list */
    countText(): string {
      if (this.outages.length === 0
        || (this.outages.length >= this.total && !this.totalIsMinimum)) {
        return '';
      }
      return translate(this.totalIsMinimum
        ? 'FeinwerkUptimeMonitor_UiOutagesOfAtLeast'
        : 'FeinwerkUptimeMonitor_UiOutagesOf', String(this.outages.length), String(this.total));
    },
    /** the row with the sentence about Pro: the newest gap of the list; '' none */
    proKey(): string {
      const gap = this.proUrl ? this.outages.find((row) => row.type === 'gap') : undefined;
      return gap ? gap.key : '';
    },
    /** the side helps only once results come from outside (the free plugin checks from Matomo) */
    hasExternal(): boolean {
      return this.outside || this.outages.some((row) => row.source === 'external'
        || row.source === 'both');
    },
  },
  methods: {
    translate,
    when(iso: string): string {
      return dateTime(iso, this.language, this.timezone);
    },
    /**
     * the whole length; on a past day or longer period the part inside it, "30 min of 1 h"; "at
     * least 19 min" where the checks from outside ended before the outage, "1 h of at least 1 h
     * 10 min" where that was after the period
     */
    length(row: OutageRow): string {
      const atLeast = (text: string) => translate('FeinwerkUptimeMonitor_UiOutageAtLeast', text);
      const whole = duration(row.durationSeconds, this.language);
      const part = this.past ? duration(row.durationInPeriodSeconds, this.language) : whole;
      if (part === whole) {
        return row.atLeast ? atLeast(whole) : whole;
      }
      const text = translate('FeinwerkUptimeMonitor_UiPartOfWhole', part,
        row.atLeast && !row.atLeastInPeriod ? atLeast(whole) : whole);
      return row.atLeastInPeriod ? atLeast(text) : text;
    },
    breakParts,
    /** "Matomo: Interface, Tracker endpoint and JavaScript tracker": the group named once */
    what(row: OutageRow): string {
      if (row.type === 'gap') {
        return translate('FeinwerkUptimeMonitor_UiGap');
      }
      const names = listOf(this.namesOf(row), this.language);
      return row.group === 'matomo'
        ? translate('FeinwerkUptimeMonitor_UiMatomoTarget', names) : names;
    },
    /** the names of the row's addresses, each once */
    namesOf(row: OutageRow): string[] {
      return row.incidents
        .map((i) => ({ key: i.targetKey || '', kind: i.kind || '' }))
        .filter((t, n, all) => all.findIndex((o) => o.key === t.key) === n)
        .sort((a, b) => KIND_ORDER.indexOf(a.kind) - KIND_ORDER.indexOf(b.kind)
          || a.key.localeCompare(b.key))
        .map((t) => this.names[t.key] || t.key);
    },
    /**
     * what() for a narrow page, in pieces that begin on a line of their own where they do not fit
     * beside the one before (uptime.less): each address of a website with the comma after it and
     * the "and" before it. Matomo's addresses have short names: one piece
     */
    pieces(row: OutageRow): { before: string; text: string; space: string }[] {
      if (row.type === 'gap' || row.group === 'matomo') {
        return [{ before: '', text: this.what(row), space: '' }];
      }
      const out: { before: string; text: string; space: string }[] = [];
      let before = '';
      listParts(this.namesOf(row), this.language).forEach(({ index, text }) => {
        if (index >= 0) {
          out.push({ before, text, space: '' });
          before = '';
          return;
        }
        // what stands between two addresses, ", " or ", and ": the comma, and the word
        const word = text.search(/[^\s,\u3001\uff0c\u060c]/);
        const mark = word < 0 ? text : text.slice(0, word);
        before = word < 0 ? '' : text.slice(word);
        out[out.length - 1].text += mark.trim();
        out[out.length - 1].space = /\s/.test(mark) ? ' ' : '';
      });
      return out;
    },
    /** start and end of the outage the row's button counts as reachable, not of the whole row */
    offered(row: OutageRow): { start: string; end: string } {
      const own = row.incidents.find((i) => i.idIncident === row.clearable);
      return { start: own?.start || row.start, end: own?.end || row.start };
    },
    /**
     * The address whose outage the row's button counts as reachable, where the row has others too:
     * those stay down. '' without another one.
     */
    clearedAlone(row: OutageRow): string {
      const own = row.incidents.find((i) => i.idIncident === row.clearable)?.targetKey || '';
      return row.incidents.some((i) => i.targetKey !== own) ? this.names[own] || own : '';
    },
    /** the causes of the merged outages, each once */
    cause(row: OutageRow): string {
      if (row.type === 'gap') {
        return '';
      }
      const causes = row.incidents.map((i) => causeText(i.cause, i.detail))
        .filter((c, n, all) => c !== '' && all.indexOf(c) === n);
      return listOf(causes, this.language);
    },
    /**
     * the side after the cause, in the narrow list and the table: "from outside", "from the Matomo
     * server", both; the server's name whole. Where the checks from outside ended before the
     * outage, until when: "from outside until 6:09 PM, still open then"
     */
    sidePhrase(row: OutageRow): string {
      if (row.atLeast && row.source === 'external') {
        const end = new Date(Date.parse(row.start) + row.durationSeconds * 1000).toISOString();
        const sameDay = dayKey(row.start, this.timezone) === dayKey(end, this.timezone);
        return translate('FeinwerkUptimeMonitor_UiOutageOpenThen', sameDay
          ? translate('FeinwerkUptimeMonitor_UiFromOutsideUntil',
            hourOf(end, this.language, this.timezone))
          : translate('FeinwerkUptimeMonitor_UiFromOutsideUntilDay', this.when(end)));
      }
      return keepServer(translate(SIDE_PHRASES[row.source] || SIDE_PHRASES.local));
    },
  },
});
</script>
