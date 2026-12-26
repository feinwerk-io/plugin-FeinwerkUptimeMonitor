<!--
  Matomo - free/libre analytics platform

  @link    https://matomo.org
  @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later

  The compact address list of the dashboard widgets and of the uptime page when it is narrow: the
  address first; response, uptime and certificate follow as one unit that moves to the next line as
  a whole, each value with its name for screen readers and the certificate with its name
  ("Certificate 41 days"). Without the certificate when the group names it once. A past day: the dot
  follows that day's uptime, no response time. While results checked from outside come in (outside),
  the rules of the page's table (sides.ts): one line of values when both sides say the same; where
  they disagree, one line per side, the side that sets the dot first, each named, and the
  certificate on a line of its own. An address down only from the Matomo server while the outside
  reaches it is amber. In the widgets a side that cannot check the address adds no line (the other
  side's values, the outside's named), and once the checks from outside have stopped, the uptime
  they measured in the period has its line where it differs, as on the page; screen readers hear
  the outside's value of an agreeing line.
  A side line holds its values as one unit that moves under the side's name as a whole; an outside
  without a current result adds no words, in the widgets no line while others have one; a container
  too large to read names no side; the widgets on a past day list the lower uptime first (byUptime),
  as their one figure is that side's, and once the checks from outside have stopped the server's, as
  their two figures do.
  An address the server cannot check names its own short reason ("Not checkable: needs PHP intl"),
  also on a side line; where the group's answer line names it for all of the group, "Not checkable"
  with the reason in the tooltip; with results from outside where the count line names it, "Not
  checkable from the Matomo server" in one line and "Not checkable" on a side line. A past day's
  address without measurements says "Not measured". An address that only the outside's second
  address reached keeps a short marker, under the outside's line where each side has one; the
  group's note (or the widget's count line) says the rest.
-->
<template>
  <ul
    class="fwum-targets"
    role="list"
  >
    <li
      v-for="row in rows"
      :key="row.key"
      :class="`is-${past ? row.dayOutcome : row.tone}`"
      :data-fwum-row="row.key"
    >
      <!-- the address's tooltip on the address only: a tap on a button of the row opens none -->
      <span
        class="fwum-cell-label"
        :title="row.title"
      >
        <span
          class="fwum-dot"
          aria-hidden="true"
        />
        <span class="fwum-targets__label"><template
          v-for="(part, p) in breakParts(row.label)"
          :key="p"
        >{{ part }}<wbr></template></span>
      </span>
      <span
        v-if="!sidesOf(row)"
        class="fwum-targets__values"
        :class="{ 'fwum-targets__values--cert': showCert && row.cert }"
      >
        <span
          v-if="!past"
          class="fwum-targets__text"
          :title="onlyFromOutside(row) ? undefined : row.textTitle || undefined"
        ><span class="fwum-sr">{{
          translate('FeinwerkUptimeMonitor_UiResponse') }}: </span>{{
          keepHyphens(textOf(row)) }}<span
          v-if="asideOf(row)"
          class="fwum-sr"
        >, {{ asideOf(row) }}</span></span>
        <span
          v-if="uptimeOf(row)"
          class="fwum-targets__uptime"
        ><span class="fwum-sr">{{
          translate('FeinwerkUptimeMonitor_UiUptime') }}: </span>{{ uptimeOf(row) }}</span>
        <!-- the widget's one line from outside says so -->
        <span
          v-if="onlyFromOutside(row)"
          class="fwum-targets__from"
        >{{ onlyFromOutside(row) }}</span>
        <span
          v-if="showCert && row.cert"
          class="fwum-targets__cert"
          :class="`is-${row.certLevel}`"
        >{{ translate('FeinwerkUptimeMonitor_UiCertificateValue', row.cert) }}</span>
      </span>
      <template v-else>
        <span
          v-for="side in sidesOf(row)"
          :key="side.key"
          class="fwum-targets__values fwum-targets__values--side"
        >
          <span class="fwum-targets__pair">
            <span
              v-if="!past && hasWords(side)"
              class="fwum-targets__text"
              :class="`is-${toneOf(side, row)}`"
              :title="sideTitle(side, row)"
            ><span class="fwum-sr">{{
              translate('FeinwerkUptimeMonitor_UiResponse') }}: </span>{{
              keepHyphens(sideWords(side)) }}</span>
            <span
              v-if="side.uptime || past"
              class="fwum-targets__uptime"
            ><span class="fwum-sr">{{
              translate('FeinwerkUptimeMonitor_UiUptime') }}: </span>{{ side.uptime
              || translate('FeinwerkUptimeMonitor_UiNotMeasured') }}</span>
          </span>
          <span
            v-if="!side.tooLarge"
            class="fwum-targets__from"
          >{{ fromOf(side) }}</span>
          <!-- only the outside's second address reached it: under the outside's own line, which
               can come first -->
          <span
            v-if="row.blocked && side.key === 'outside'"
            class="fwum-targets__hint fwum-targets__marker fwum-targets__marker--side"
          >{{ translate('FeinwerkUptimeMonitor_UiHintSourceBlockedMarker') }}</span>
        </span>
        <span
          v-if="showCert && row.cert"
          class="fwum-targets__values fwum-targets__values--side"
        ><span
          class="fwum-targets__cert"
          :class="`is-${row.certLevel}`"
        >{{ translate('FeinwerkUptimeMonitor_UiCertificateValue', row.cert) }}</span></span>
      </template>
      <HintLine
        v-if="row.hint"
        :row="row"
        @switch="$emit('switch', row)"
      />
      <!-- the interface's check ended on another host, probably Matomo's single sign-on -->
      <LoginHostLine
        v-if="row.loginHost"
        :key="row.loginHost"
        class="fwum-targets__hint"
        :host="row.loginHost"
        in-use
        :settings-url="settingsUrl"
      />
      <!-- only the outside's second address reached it (a row with one line of values; with a
           line per side it stands under the outside's): the group's note says the rest -->
      <span
        v-if="row.blocked && !sidesOf(row)"
        class="fwum-targets__hint fwum-targets__marker"
      >{{ translate('FeinwerkUptimeMonitor_UiHintSourceBlockedMarker') }}</span>
      <!-- the refusal with the way out it names: the panel at this address -->
      <span
        v-if="switchError && switchError.key === row.key"
        class="fwum-switch-error"
        role="alert"
      >{{ switchError.text }}{{ ' ' }}<button
        type="button"
        class="fwum-link-button"
        @click="$emit('edit', row.key)"
      >{{ translate('FeinwerkUptimeMonitor_UiHintChangeAddress') }}</button></span>
    </li>
  </ul>
</template>

<script lang="ts">
import { defineComponent, PropType } from 'vue';
import { translate } from 'CoreHome';
import { AddressRow } from './types';
import { breakParts, keepHyphens } from './format';
import {
  aside, keepServer, Side, sideTone, sideWords, speaks, split, uptimeLines, widgetSide,
} from './sides';
import HintLine from './HintLine.vue';
import LoginHostLine from './LoginHostLine.vue';

export default defineComponent({
  components: { HintLine, LoginHostLine },
  props: {
    rows: { type: Array as PropType<AddressRow[]>, required: true },
    /** a refused "Switch to https": its reason, shown at its row */
    switchError: { type: Object as PropType<{ key: string; text: string } | null>, default: null },
    /** the plugin's settings, for LoginHostLine */
    settingsUrl: { type: String, default: '' },
    /** false: the group heading (or the widget's figure) names the one certificate of all rows */
    showCert: { type: Boolean, default: true },
    /** a past day or period is shown */
    past: { type: Boolean, default: false },
    /** results checked from outside come in: each address with both sides */
    outside: { type: Boolean, default: false },
    /** a dashboard widget: a side that cannot check an address adds no line */
    widget: { type: Boolean, default: false },
    /** the checks from outside have stopped: outside is what they measured in the period */
    stopped: { type: Boolean, default: false },
    /** the lower uptime first where the sides differ: a widget on a past day or period */
    byUptime: { type: Boolean, default: false },
    /**
     * an address on the screen has a figure (the page's Uptime column): a past day's address
     * without one says "Not measured"
     */
    measured: { type: Boolean, default: true },
  },
  emits: ['edit', 'switch'],
  methods: {
    translate,
    breakParts,
    keepHyphens,
    /** a side's words with the server's short reason it cannot check it */
    sideWords,
    /**
     * the row's side from outside as this list shows it: none in a widget while the outside has no
     * current answer about this address (a green widget keeps one line). Once its checks have
     * stopped it has none about any: what it measured then says which address it did not reach
     */
    outsideOf(row: AddressRow): Side | null {
      if (!this.outside || !row.outside) {
        return null;
      }
      return this.widget && !this.stopped && !speaks(row.outside) ? null : row.outside;
    },
    /** null when one line says it all, else both sides in order (sides.ts split) */
    sidesOf(row: AddressRow): Side[] | null {
      const outside = this.outsideOf(row);
      if (!outside || this.onlyOf(row)) {
        return null;
      }
      return split(row.server, outside, this.past, this.past || (this.byUptime && !this.stopped));
    },
    /**
     * a side line's words: the server's always; the outside's only while it has a current answer
     * (else its uptime alone, as the table shows it)
     */
    hasWords(side: Side): boolean {
      return side.key === 'server' || speaks(side);
    },
    /**
     * in a widget, the one side that can check the address while the other cannot (sides.ts
     * widgetSide); null on the page and where both or neither can
     */
    onlyOf(row: AddressRow): Side | null {
      return this.widget && this.outside ? widgetSide(row.server, row.outside) : null;
    },
    /** "from outside" when the one line is the outside's ('' otherwise) */
    onlyFromOutside(row: AddressRow): string {
      const only = this.onlyOf(row);
      return only && only.key === 'outside' ? this.fromOf(only) : '';
    },
    /** the one line's response: that side's words, else the row's */
    textOf(row: AddressRow): string {
      const only = this.onlyOf(row);
      return only ? only.text : row.text;
    },
    /**
     * the one line's uptime: with results from outside the Uptime cell's one value (it names the
     * outside); in a widget's line of one side only, that side's: its name follows once. "Not
     * measured" on a past day where nothing was, as the page's Uptime cell, unless nothing on the
     * screen has a figure
     */
    uptimeOf(row: AddressRow): string {
      const only = this.onlyOf(row);
      if (only) {
        return only.uptime;
      }
      const outside = this.outsideOf(row);
      if (!outside || (!row.uptime && !outside.uptime)) {
        return row.uptime || (this.past && this.measured
          ? translate('FeinwerkUptimeMonitor_UiNotMeasured') : '');
      }
      return uptimeLines(row.server, outside, this.past)[0].text;
    },
    /**
     * a side line's tooltip: why the outside cannot check the address; the server's words with the
     * reason the group's answer line names
     */
    sideTitle(side: Side, row: AddressRow): string | undefined {
      return side.title || (side.key === 'server' ? row.textTitle : '') || undefined;
    },
    /** the outside's value of an agreeing line, for screen readers (sides.ts aside) */
    asideOf(row: AddressRow): string {
      const outside = this.outsideOf(row);
      return outside && !this.onlyOf(row) ? aside(row.server, outside) : '';
    },
    /**
     * one side's colour: its outcome; the server's failure while the outside reaches it amber
     */
    toneOf(side: Side, row: AddressRow): string {
      return sideTone(side, side.key === 'server' ? row.outside : row.server);
    },
    /**
     * "from the Matomo server" (the name whole), "from outside"; a container too large to read
     * names no side (the template leaves the name out)
     */
    fromOf(side: Side): string {
      return keepServer(translate(side.key === 'server' ? 'FeinwerkUptimeMonitor_UiFromServer'
        : 'FeinwerkUptimeMonitor_UiFromOutside'));
    },
  },
});
</script>
