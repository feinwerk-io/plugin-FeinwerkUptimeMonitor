<!--
  Matomo - free/libre analytics platform

  @link    https://matomo.org
  @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later

  Administration > Diagnostic > Uptime Monitor (super users): every website in one list, Matomo's
  own targets, the cron line for checks every minute, the alert status. The last check reads "3
  minutes ago" (it follows the clock), its hover the time in the row's own timezone with the zone
  named, since the rows' timezones differ. Websites that cannot be checked from this server fold
  into one line below the table, like the uptime page's line for addresses; "Show" brings their rows
  back, pencil included. Narrower than a phone the table becomes stacked rows: name and pencil, the
  status, then certificate and last check, muted and named. While another plugin adds results
  checked from outside, the status rows name it (delivering, with the time of its latest results, or
  not active) with the link to its settings; without such a plugin nothing about it shows. While it
  delivers, the table combines both sides (API getSitesOverview), so only websites no side can check
  are folded (named "from the Matomo server", unless the outside said it cannot check them either),
  and a status names the side of a one-sided failure (only from the Matomo server while the outside
  reaches it is amber). With such a plugin "Checks and alerts" begins with what needs action, every
  warning before what is well: the row for the checks from outside, which says when it sends alerts
  itself, the one for the alerts (Sentinel's, never "No alerts" while that plugin sends them), and
  in one line the checks from the Matomo server, with the help for a cron folded (CronRow.vue).
  Without one the cron row and its help come first.
  When the server's PHP disables functions the checks need, one line
  above the table names them with a hint for the server administrator; the fold then has no "Why?"
  and no "Allow private addresses", which are not the reason. The same while Matomo's internet
  features are off (with the opt-in), and a hint when Matomo's own addresses answer only after the
  redirect to https. A neutral row when the checks go out one after the other through curl_exec or
  through PHP's streams (no curl). Those server rows are one list with the dividers of "Checks and
  alerts", and each line for config/config.ini.php is a chip with Copy, as the cron line; the line
  alone, never a section header, which would replace the section already in the file; the tracker
  address field is named and linked as the settings page names it; while Matomo's internet features
  are off the cron row is neutral and says the checks send nothing (beside the row of a plugin that
  checks from outside that alone), and the target panel says so too. Each chip's Copy is named with
  its line and says "Copied" in a polite region (CopyChip.vue).
  Before the first check of this Matomo the page asks for it by itself, once: Matomo, then the first
  ten websites one after the other (firstCheck.ts); a line says so, the rows fill in, and the others
  follow with the regular runs.
-->
<template>
  <div
    class="fwum-admin"
    :lang="config.language || undefined"
  >
    <ContentBlock :content-title="translate('FeinwerkUptimeMonitor_MenuTitle')">
      <p>{{ translate(outside ? 'FeinwerkUptimeMonitor_UiAdminIntroOutside'
        : 'FeinwerkUptimeMonitor_UiAdminIntro') }}</p>
      <!-- the server's rows in one list, as "Checks and alerts" below -->
      <ul
        v-if="phpDisabled.length || config.internetOff || config.httpsRedirect || transportText"
        class="fwum-checks fwum-admin__server"
      >
        <!-- the server's PHP disables functions the checks need: the reason, once -->
        <li
          v-if="phpDisabled.length"
          class="fwum-admin__php is-warn"
        >
          <span
            class="icon-warning"
            aria-hidden="true"
          />
          <div>
            <p>{{ translate('FeinwerkUptimeMonitor_UiAdminPhpDisabled',
                            phpDisabled.join(', ')) }}</p>
            <!-- a missing curl extension, not disable_functions -->
            <p class="fwum-muted">{{ translate(config.curlMissing
              ? 'FeinwerkUptimeMonitor_UiAdminCurlMissingHint'
              : 'FeinwerkUptimeMonitor_UiAdminPhpDisabledHint') }}</p>
          </div>
        </li>
        <!-- Matomo's internet features are off: no check is sent; the opt-in -->
        <li
          v-if="config.internetOff"
          class="fwum-admin__internet is-warn"
        >
          <span
            class="icon-warning"
            aria-hidden="true"
          />
          <div>
            <p>{{ translate('FeinwerkUptimeMonitor_UiInternetOff') }}</p>
            <p class="fwum-muted">{{
              translate('FeinwerkUptimeMonitor_UiAdminInternetOffHint') }}</p>
            <CopyChip
              class="fwum-chip"
              :line="internetLine"
            />
          </div>
        </li>
        <!-- the checks work, through curl_exec or PHP's streams: an info row -->
        <li
          v-if="transportText"
          class="fwum-admin__transport is-info"
        >
          <span
            class="icon-info"
            aria-hidden="true"
          />
          <div>
            <p>{{ transportText }}</p>
          </div>
        </li>
        <!-- Matomo's address stored as http behind a proxy that handles https: it works, so an info
             row, as Matomo's System Check -->
        <li
          v-if="config.httpsRedirect"
          class="fwum-admin__https is-info"
        >
          <span
            class="icon-info"
            aria-hidden="true"
          />
          <div>
            <p>{{ translate('FeinwerkUptimeMonitor_UiAdminHttpsRedirect') }}</p>
            <p class="fwum-muted">{{
              translate('FeinwerkUptimeMonitor_UiAdminHttpsRedirectHint') }}</p>
            <CopyChip
              class="fwum-chip"
              :line="httpsLine"
            />
            <p class="fwum-muted">{{ trackerFacts.before }}<a :href="settingsUrl">{{
              trackerFacts.link }}</a>{{ trackerFacts.after }}</p>
          </div>
        </li>
      </ul>
      <!-- the first check that runs by itself, a saved login host; the live region stays, only its
           lines change -->
      <div
        class="fwum-admin__first"
        role="status"
      >
        <p
          v-if="firstState === 'running'"
          class="fwum-note"
        >{{ translate('FeinwerkUptimeMonitor_UiFirstCheckRunning') }}</p>
        <p
          v-if="firstRest"
          class="fwum-note"
        >{{ translate('FeinwerkUptimeMonitor_UiAdminFirstCheckRest', String(firstLimit)) }}</p>
        <!-- heard, not seen: the rows show it -->
        <p
          v-if="heard || savedLine || firstDone"
          class="fwum-sr"
        >{{ heard || savedLine || firstDone }}</p>
        <p
          v-if="note || topLine"
          class="fwum-note"
        >{{ note || topLine }}</p>
        <!-- the outage that only the missing login host made, wherever the host was named -->
        <LoginHostOutage
          v-if="loginOutage"
          :key="loginOutage.idIncident"
          class="fwum-note"
          :id-incident="loginOutage.idIncident"
          :start="loginOutage.start"
          :end="loginOutage.end"
          alone
          :language="config.language"
          timezone="UTC"
          zone="UTC"
          :after-lost="afterLostClear"
          @cleared="onLoginOutageCleared(loginOutage.idIncident)"
          @gone="$nextTick(() => focusPencil(0))"
          @left="$nextTick(() => focusPencil(0, true))"
        />
      </div>
      <!-- a slow overview: said after a minute, and Try again; what the page shows stays, and the
           overview takes this line's place whenever it comes. The live region stays -->
      <div
        class="fwum-slow"
        role="status"
      >
        <template v-if="slow">
          <span class="fwum-muted">{{ translate('FeinwerkUptimeMonitor_UiLoadSlow') }}</span>
          <button
            type="button"
            class="btn btn-outline btn-small"
            @click="retry"
          >{{ translate('FeinwerkUptimeMonitor_UiRetry') }}</button>
        </template>
      </div>
      <div
        v-if="loading && !rows.length"
        class="fwum-loading"
        aria-busy="true"
      >
        <span class="loadingPiwik"><img
          src="plugins/Morpheus/images/loading-blue.gif"
          alt=""
        ></span>
      </div>
      <div
        v-else-if="failed"
        class="fwum-error"
        role="alert"
      >
        <p>{{ translate('FeinwerkUptimeMonitor_UiLoadFailed') }}</p>
        <!-- the API's own reason, where it gave one (Matomo shows no box of its own here) -->
        <p
          v-if="failedText"
          class="fwum-note"
        >{{ failedText }}</p>
        <button
          ref="retry"
          type="button"
          class="btn btn-outline"
          @click="retry"
        >{{ translate('FeinwerkUptimeMonitor_UiRetry') }}</button>
      </div>
      <div
        v-else-if="rows.length"
        class="fwum-table-wrap"
      >
        <ul
          v-if="narrow"
          :id="`${uid}-table`"
          class="fwum-admin__list"
          role="list"
        >
          <li
            v-for="row in visibleRows"
            :key="row.idSite"
          >
            <span class="fwum-admin__name">
              <a
                v-if="row.idSite > 0"
                :href="pageUrl(row.idSite)"
              >{{ row.name }}</a>
              <span v-else>{{ row.name }}</span>
              <button
                type="button"
                class="btn-flat fwum-icon-only"
                :data-fwum-pencil="row.idSite"
                :title="translate('FeinwerkUptimeMonitor_UiEditTargetsOf', row.name)"
                :aria-label="translate('FeinwerkUptimeMonitor_UiEditTargetsOf', row.name)"
                @click="openPanel(row)"
              ><span
                class="icon-edit"
                aria-hidden="true"
              /></button>
            </span>
            <span
              class="fwum-admin__status"
              :class="`is-${status(row).outcome}`"
            >
              <AdminStatus
                :row="row"
                :status="status(row)"
                :language="config.language"
                :any-site="anySite"
              />
              <span
                v-if="savedLine && row.idSite === savedSite"
                class="fwum-admin__byhand fwum-admin__saved"
              >{{ savedLine }}</span>
              <!-- an address set by hand: which one, and the one action that uses the setting
                   again -->
              <span
                v-for="kind in row.trackerSetByHand || []"
                :key="kind"
                class="fwum-admin__byhand fwum-muted"
              >{{ byHandFacts(kind).before }}<a :href="settingsUrl">{{
                byHandFacts(kind).link }}</a>{{ byHandFacts(kind).after }}{{ ' ' }}<button
                type="button"
                class="fwum-link-button"
                :aria-label="useAgainLabel(kind)"
                @click="openReset(row, kind)"
              >{{ translate('FeinwerkUptimeMonitor_UiUseSettingAgain') }}</button></span>
              <!-- the interface's check ended on another host, probably Matomo's single sign-on;
                   once the settings name that host, that the next check uses it -->
              <LoginHostLine
                v-if="row.idSite === 0 && loginHost"
                :key="pendingHost ? `pending ${pendingHost}` : loginHost"
                class="fwum-admin__byhand fwum-muted"
                :host="loginHost"
                :in-use="!askedHost && !pendingHost"
                :pending="!!pendingHost"
                :checking="checkingHost"
                :note="hostNote"
                :fixed="!!config.loginHostFixed"
                :settings-url="settingsUrl"
                :after-lost="afterLostHost"
                @saved="onLoginHostSaved"
                @check="checkLoginHost"
              />
            </span>
            <span
              v-if="row.certificateDaysLeft !== null || row.lastCheckedAt"
              class="fwum-admin__meta fwum-muted"
            >
              <span
                v-if="row.certificateDaysLeft !== null"
                class="fwum-admin__cert"
                :class="certClass(row)"
              >{{ translate('FeinwerkUptimeMonitor_UiCertificateValue',
                            certText(row.certificateDaysLeft)) }}</span>
              <span
                v-if="row.lastCheckedAt"
                :title="when(row.lastCheckedAt, row.timezone)"
              >{{ translate('FeinwerkUptimeMonitor_UiChecked', since(row.lastCheckedAt)) }}</span>
            </span>
          </li>
        </ul>
        <table
          v-else
          :id="`${uid}-table`"
          class="entityTable dataTable fwum-admin__table"
        >
          <thead>
            <tr>
              <th scope="col">{{ translate('FeinwerkUptimeMonitor_UiSiteName') }}</th>
              <th scope="col">{{ translate('FeinwerkUptimeMonitor_UiStatus') }}</th>
              <th
                v-if="hasCerts"
                scope="col"
              >{{ translate('FeinwerkUptimeMonitor_UiCertificate') }}</th>
              <th scope="col">{{ translate('FeinwerkUptimeMonitor_UiLastCheck') }}</th>
            </tr>
          </thead>
          <tbody>
            <tr
              v-for="row in visibleRows"
              :key="row.idSite"
            >
              <td class="fwum-admin__name">
                <a
                  v-if="row.idSite > 0"
                  :href="pageUrl(row.idSite)"
                >{{ row.name }}</a>
                <span v-else>{{ row.name }}</span>
                <button
                  type="button"
                  class="btn-flat fwum-icon-only"
                  :data-fwum-pencil="row.idSite"
                  :title="translate('FeinwerkUptimeMonitor_UiEditTargetsOf', row.name)"
                  :aria-label="translate('FeinwerkUptimeMonitor_UiEditTargetsOf', row.name)"
                  @click="openPanel(row)"
                ><span
                  class="icon-edit"
                  aria-hidden="true"
                /></button>
              </td>
              <td
                class="fwum-admin__status"
                :class="`is-${status(row).outcome}`"
              >
                <AdminStatus
                  :row="row"
                  :status="status(row)"
                  :language="config.language"
                  :any-site="anySite"
                />
                <span
                  v-if="savedLine && row.idSite === savedSite"
                  class="fwum-admin__byhand fwum-admin__saved"
                >{{ savedLine }}</span>
                <span
                  v-for="kind in row.trackerSetByHand || []"
                  :key="kind"
                  class="fwum-admin__byhand fwum-muted"
                >{{ byHandFacts(kind).before }}<a
                  :href="settingsUrl"
                >{{
                  byHandFacts(kind).link }}</a>{{ byHandFacts(kind).after }}{{ ' ' }}<button
                  type="button"
                  class="fwum-link-button"
                  :aria-label="useAgainLabel(kind)"
                  @click="openReset(row, kind)"
                >{{ translate('FeinwerkUptimeMonitor_UiUseSettingAgain') }}</button></span>
                <LoginHostLine
                  v-if="row.idSite === 0 && loginHost"
                  :key="pendingHost ? `pending ${pendingHost}` : loginHost"
                  class="fwum-admin__byhand fwum-muted"
                  :host="loginHost"
                  :in-use="!askedHost && !pendingHost"
                  :pending="!!pendingHost"
                  :checking="checkingHost"
                  :note="hostNote"
                  :fixed="!!config.loginHostFixed"
                  :settings-url="settingsUrl"
                  :after-lost="afterLostHost"
                  @saved="onLoginHostSaved"
                  @check="checkLoginHost"
                />
              </td>
              <!-- the warning and critical colours of the uptime page and the widgets -->
              <td
                v-if="hasCerts"
                class="fwum-admin__cert"
                :class="certClass(row)"
              >{{ certText(row.certificateDaysLeft) }}</td>
              <td
                class="fwum-admin__when"
                :title="row.lastCheckedAt ? when(row.lastCheckedAt, row.timezone) : ''"
              >
                {{ row.lastCheckedAt ? since(row.lastCheckedAt) : '' }}
              </td>
            </tr>
          </tbody>
        </table>
        <div
          v-if="foldedRows.length"
          class="fwum-nc"
        >
          <!-- takes the focus from a row that is folded away (watch: visibleRows) -->
          <p
            ref="folded"
            class="fwum-note"
            tabindex="-1"
          >
            {{ foldedText }}
            <button
              type="button"
              class="fwum-link-button"
              :aria-expanded="showFolded ? 'true' : 'false'"
              :aria-controls="`${uid}-table`"
              @click="showFolded = !showFolded"
            >{{ translate(showFolded ? 'FeinwerkUptimeMonitor_UiHide'
              : 'FeinwerkUptimeMonitor_UiShow') }}</button>
            <!-- with PHP functions disabled the reason is the line above the table, not a firewall
                 or a private address -->
            <template v-if="foldWhy">
              <button
                type="button"
                class="fwum-link-button"
                :aria-expanded="whyOpen ? 'true' : 'false'"
                :aria-controls="`${uid}-why`"
                @click="whyOpen = !whyOpen"
              >{{ translate('FeinwerkUptimeMonitor_UiWhy') }}</button>
              <a
                v-if="!config.allowPrivate"
                :href="settingsUrl"
              >{{ translate('FeinwerkUptimeMonitor_UiAllowPrivate') }}</a>
            </template>
          </p>
          <p
            v-if="foldWhy"
            v-show="whyOpen"
            :id="`${uid}-why`"
            class="fwum-note fwum-nc__why"
          >{{ foldedWhy }}</p>
        </div>
      </div>
      <p
        v-else-if="!loading && firstState !== 'running'"
        class="fwum-muted"
      >{{ translate('FeinwerkUptimeMonitor_UiFirstCheck') }}</p>
    </ContentBlock>

    <!-- status rows like Diagnostic > System Check -->
    <ContentBlock :content-title="translate('FeinwerkUptimeMonitor_UiChecksAndAlerts')">
      <ul class="fwum-checks">
        <!-- the checks from the Matomo server and from outside, the alerts: what needs action
             first -->
        <template
          v-for="name in statusRows"
          :key="name"
        >
          <!-- no green tick while the checks send nothing -->
          <CronRow
            v-if="name === 'cron'"
            :id="cronRow"
            ref="cron"
            v-bind="cronProps"
          />
          <li
            v-else-if="name === 'outside'"
            class="fwum-checks__outside"
            :class="`is-${outsideTone}`"
          >
            <span
              :class="ICONS[outsideTone]"
              aria-hidden="true"
            />
            <div>
              <p :aria-busy="undecided ? 'true' : undefined">
                {{ outsideRowText }}
                <a
                  v-if="config.external?.settingsUrl && !alertsNobody"
                  :href="config.external.settingsUrl"
                >{{ translate('FeinwerkUptimeMonitor_UiOutsideSettings') }}</a>
              </p>
            </div>
          </li>
          <li
            v-else
            class="fwum-checks__alerts"
            :class="`is-${alertsTone}`"
          >
            <span
              :class="ICONS[alertsTone]"
              aria-hidden="true"
            />
            <div v-if="outsideAlerts">
              <p>{{ translate('FeinwerkUptimeMonitor_UiAlertsFromTwo') }}</p>
              <dl class="fwum-checks__senders">
                <div>
                  <dt>{{ config.external?.name }}</dt>
                  <dd>{{ pausedUntil
                    ? translate('FeinwerkUptimeMonitor_UiAlertsFromProPaused', pausedUntil)
                    : translate('FeinwerkUptimeMonitor_UiAlertsFromPro') }}</dd>
                </div>
                <div>
                  <dt>Feinwerk Sentinel</dt>
                  <dd>
                    {{ translate('FeinwerkUptimeMonitor_UiAlertsFromSentinel') }}
                    <button
                      type="button"
                      class="fwum-link-button"
                      :aria-expanded="recipientsOpen ? 'true' : 'false'"
                      :aria-controls="`${uid}-recipients`"
                      @click="recipientsOpen = !recipientsOpen"
                    >{{ translate('FeinwerkUptimeMonitor_UiAlertsWhoGets') }}</button>
                    <!-- under Sentinel: its alerts alone go there -->
                    <p
                      v-show="recipientsOpen"
                      :id="`${uid}-recipients`"
                      class="fwum-muted"
                    >{{ sentinelFacts.before }}<a
                      v-if="config.sentinelSettings && sentinelFacts.link"
                      :href="config.sentinelSettings"
                    >{{ sentinelFacts.link }}</a><template
                      v-else
                    >{{ sentinelFacts.link }}</template>{{ sentinelFacts.after }}</p>
                  </dd>
                </div>
              </dl>
            </div>
            <div v-else-if="config.sentinel === 'active'">
              <p>{{ translate('FeinwerkUptimeMonitor_UiSentinelActive') }}</p>
              <!-- the link on the words that name Sentinel's settings -->
              <p class="fwum-muted">{{ sentinelFacts.before }}<a
                v-if="config.sentinelSettings && sentinelFacts.link"
                :href="config.sentinelSettings"
              >{{ sentinelFacts.link }}</a><template
                v-else
              >{{ sentinelFacts.link }}</template>{{ sentinelFacts.after }}</p>
            </div>
            <!-- it may alert for the other addresses, so never "No alerts" -->
            <div v-else-if="alertsNobody">
              <p>
                {{ nobodyText }}
                <a
                  v-if="config.external?.settingsUrl"
                  :href="config.external.settingsUrl"
                >{{ translate('FeinwerkUptimeMonitor_UiOutsideSettings') }}</a>
              </p>
            </div>
            <div v-else-if="config.sentinel === 'old'">
              <p>
                {{ translate('FeinwerkUptimeMonitor_UiSentinelOld', config.sentinelVersion || '') }}
                <a :href="pluginsUrl">{{
                  translate('FeinwerkUptimeMonitor_UiSentinelPluginsLink') }}</a>
              </p>
            </div>
            <div v-else>
              <!-- the link to Feinwerk Sentinel is no promotion -->
              <p>
                {{ translate(sentinelKey) }}
                <a
                  :href="sentinelUrl"
                  target="_blank"
                  rel="noopener"
                >{{ translate('FeinwerkUptimeMonitor_UiSentinelLink') }}</a>
              </p>
            </div>
          </li>
        </template>
        <!-- what no alert from this server can say, whatever Sentinel does; not while results from
             outside come in: that side does see it -->
        <li
          v-if="!outside && !undecided"
          class="fwum-checks__limit is-info"
        >
          <span
            class="icon-info"
            aria-hidden="true"
          />
          <div>
            <p>{{ translate('FeinwerkUptimeMonitor_UiOwnOutage') }}<template
              v-if="config.proUrl"
            >{{ ' ' }}<ProLine
              :url="config.proUrl"
              :trial="config.proTrial"
            /></template></p>
          </div>
        </li>
      </ul>
      <p>
        <a :href="settingsUrl">{{ translate('FeinwerkUptimeMonitor_UiSettings') }}</a>
      </p>
    </ContentBlock>

    <TargetPanel
      v-if="panelSite !== null"
      :id-site="panelSite"
      :site-name="panelName"
      :notice="config.internetOff ? translate('FeinwerkUptimeMonitor_UiInternetOff') : ''"
      :reset-key="panelRemove"
      :checks="!config.internetOff"
      @close="onPanelClose"
    />
  </div>
</template>

<script lang="ts">
import { defineComponent, PropType } from 'vue';
import { ContentBlock, MatomoUrl, translate } from 'CoreHome';
import { api } from './api';
import {
  LoginOutage, PanelOutcome, ScreenConfig, SiteOverview,
} from './types';
import {
  ago, apiMessage, clockOrDate, dateTime, duration, errorText, keepUnits, listOf, pausedText,
  sidedStatusOf, withNote, zoneOf,
} from './format';
import { observeNarrow } from './narrow';
import {
  CRON_HASH, CRON_ROW, resetKindOf, uptimePageToday,
} from './links';
import { INTERNET_LINE } from './configLines';
import { NO_ANSWER, withinLimit } from './timeLimit';
import {
  askFirstCheck, FIRST_WEBSITES, firstCheckAsked, overviewNeverChecked, rowNeverChecked,
} from './firstCheck';
import TargetPanel from './TargetPanel.vue';
import AdminStatus from './AdminStatus.vue';
import CopyChip from './CopyChip.vue';
import CronRow from './CronRow.vue';
import LoginHostLine from './LoginHostLine.vue';
import LoginHostOutage from './LoginHostOutage.vue';
import ProLine from './ProLine.vue';

export default defineComponent({
  components: {
    ContentBlock,
    TargetPanel,
    AdminStatus,
    CopyChip,
    CronRow,
    LoginHostLine,
    LoginHostOutage,
    ProLine,
  },
  props: {
    config: { type: Object as PropType<ScreenConfig>, required: true },
  },
  data() {
    return {
      ICONS: { ok: 'icon-ok', warn: 'icon-warning', info: 'icon-info' },
      rows: [] as SiteOverview[],
      loading: true,
      failed: false,
      /** the latest load runs for a minute already (ANSWER_LIMIT) */
      slow: false,
      /** the overview came once */
      loaded: false,
      /** how often the overview was asked for: only the latest load may say that it failed */
      loads: 0,
      /** the load the shown overview comes from: an older one never takes its place */
      shown: 0,
      /** the API's message of the failed overview, '' without one */
      failedText: '',
      panelSite: null as number | null,
      panelName: '',
      /** the key of an address whose reset question the panel opens at ('' none) */
      panelRemove: '',
      /** the folded websites shown in the table again, and the reason open */
      showFolded: false,
      whyOpen: false,
      /** where Sentinel's alerts go, under its name beside the plugin that checks from outside */
      recipientsOpen: false,
      uid: `fwum-admin-${Math.random().toString(36).slice(2, 8)}`,
      /** the screen's clock: "3 minutes ago" follows it every minute */
      tick: Date.now(),
      timer: 0,
      /** narrower than a phone: stacked rows instead of the table */
      narrow: false,
      resize: null as ResizeObserver | null,
      cronRow: CRON_ROW,
      /** the first check that runs by itself: '' none, running, done with its websites */
      firstState: '' as '' | 'running' | 'done',
      /** the website (0: Matomo) it checks now; null: none */
      firstNow: null as number | null,
      /** more websites wait than it checks */
      firstMore: false,
      firstLimit: FIRST_WEBSITES,
      /** what became of the login host just named, or of the outage it explains */
      note: '',
      /** the website (0: Matomo) with an address just saved that the next check includes */
      savedSite: null as number | null,
      /** how many checks after a saved address there were */
      addressChecks: 0,
      /** the same for screen readers alone, where Matomo's row shows it */
      heard: '',
      /** the check asked for at the login host's line runs, how many there were, why one did not */
      checkingHost: false,
      hostChecks: 0,
      hostNote: '',
      /** why that check checked nothing ('': it did), said once the overview of that load came */
      hostTold: null as { from: number, why: string } | null,
      /** the outage counted as reachable here (its idIncident; 0: none) */
      clearedOutage: 0,
      left: false,
    };
  },
  computed: {
    /** Problems first: websites with outages, then those that cannot be checked, then the rest. */
    sorted(): SiteOverview[] {
      const rank = (row: SiteOverview) => {
        const { outcome } = this.status(row);
        if (outcome === 'down' || outcome === 'partial') {
          return 0;
        }
        return ['stale', 'not_checkable', 'off'].includes(outcome) ? 1 : 2;
      };
      // Matomo first (it carries every website), then problems first
      return [...this.rows].sort((a, b) => Number(b.idSite === 0) - Number(a.idSite === 0)
        || rank(a) - rank(b) || a.idSite - b.idSite);
    },
    /** more websites wait than the first check covers: they follow with the next runs */
    firstRest(): boolean {
      return this.firstState !== '' && this.firstMore
        && this.rows.some((row) => row.idSite > 0 && rowNeverChecked(row));
    },
    /** for screen readers: the first check is done, "checked this minute" */
    firstDone(): string {
      return this.firstState === 'done' ? this.matomoChecked : '';
    },
    matomo(): SiteOverview | undefined {
      return this.rows.find((row) => row.idSite === 0);
    },
    matomoChecked(): string {
      return this.matomo?.lastCheckedAt
        ? translate('FeinwerkUptimeMonitor_UiChecked', this.since(this.matomo.lastCheckedAt)) : '';
    },
    /**
     * The host the interface's check ended on, for the question in Matomo's row: only once the
     * first checks are through, as one run goes at a time (saved in between, the interface would
     * stay unchecked, or the queue would end)
     */
    askedHost(): string {
      return (this.firstState !== 'running' && this.matomo?.suggestedLoginHost) || '';
    },
    /**
     * The host the settings name by now, while the interface is down only because its last check
     * did not use it yet; the button there checks, so not while a check would send nothing
     */
    pendingHost(): string {
      return (this.firstState !== 'running' && !this.config.internetOff
        && this.matomo?.loginHostPending) || '';
    },
    /** the host of the line in Matomo's row (LoginHostLine), else ''; else the one in use */
    loginHost(): string {
      return this.askedHost || this.pendingHost || this.matomo?.loginHostInUse || '';
    },
    /** the outage only the missing login host made, unless it was counted as reachable here */
    loginOutage(): LoginOutage | null {
      const outage = this.matomo?.loginHostOutage || null;
      return outage && outage.idIncident !== this.clearedOutage ? outage : null;
    },
    /** websites (never Matomo) this server cannot check: one line below the table */
    foldedRows(): SiteOverview[] {
      return this.sorted.filter((row) => row.idSite > 0 && this.status(row).outcome === 'not_checkable');
    },
    /** shown again, the folded rows come last, right above their line */
    visibleRows(): SiteOverview[] {
      const folded = this.foldedRows.map((row) => row.idSite);
      const rest = this.sorted.filter((row) => !folded.includes(row.idSite));
      return this.showFolded ? [...rest, ...this.foldedRows] : rest;
    },
    /** after a saved address whose check did not come, in the row of its website ... */
    savedLine(): string {
      return !this.failed && this.visibleRows.some((row) => row.idSite === this.savedSite)
        ? translate('FeinwerkUptimeMonitor_UiCheckLater') : '';
    },
    /** ... or above the table while that row does not show (folded away, the list not there) */
    topLine(): string {
      return this.savedSite !== null && !this.savedLine
        ? translate('FeinwerkUptimeMonitor_UiCheckLater') : '';
    },
    /** a website whose page shows Matomo's own addresses too (they have no page of their own) */
    anySite(): number {
      const site = this.rows.find((row) => row.idSite > 0);
      return site ? site.idSite : 0;
    },
    /** the outside said it cannot check any of the folded websites either */
    foldedEither(): boolean {
      return this.outside && this.foldedRows.length > 0
        && this.foldedRows.every((row) => this.eitherSide(row));
    },
    /**
     * up to three websites by name (the answer without a click), more as a count; "from this
     * server" unless no side can check them; while results from outside come in "from the Matomo
     * server", as the status rows say
     */
    foldedText(): string {
      const count = this.foldedRows.length;
      const side = this.outside ? 'FromServer' : '';
      const keys = this.foldedEither
        ? ['UiAdminCannotCheckNamedOne', 'UiAdminCannotCheckNamedMany', 'UiAdminCannotCheckMany']
        : ['UiAdminNotCheckableNamedOne', 'UiAdminNotCheckableNamedMany', 'UiAdminNotCheckableMany']
          .map((key) => `${key}${side}`);
      if (count <= 3) {
        const names = listOf(this.foldedRows.map((row) => row.name), this.config.language);
        return translate(`FeinwerkUptimeMonitor_${keys[count === 1 ? 0 : 1]}`, names);
      }
      return translate(`FeinwerkUptimeMonitor_${keys[2]}`, String(count));
    },
    /**
     * how the checks are sent when it is not curl_multi side by side: one after the other through
     * curl_exec, or through PHP's own streams; nothing while Matomo's internet features are off
     * (nothing is sent) or while the php row names missing functions (no way works, or the
     * streams cannot send https): "they work as usual" would not be true there
     */
    transportText(): string {
      const keys: Record<string, string> = {
        curl_exec: 'FeinwerkUptimeMonitor_UiAdminTransportCurlExec',
        streams: 'FeinwerkUptimeMonitor_UiAdminTransportStreams',
      };
      const key = keys[this.config.transport || ''];
      return key && !this.config.internetOff && !this.phpDisabled.length ? translate(key) : '';
    },
    /** the PHP functions the latest check run did not find (the server's php.ini disables them) */
    phpDisabled(): string[] {
      return this.config.disabledPhpFunctions || [];
    },
    /**
     * the fold's "Why?" and "Allow private addresses": not while the line above the table names
     * the reason (PHP functions disabled, Matomo's internet features off)
     */
    foldWhy(): boolean {
      return !this.phpDisabled.length && !this.config.internetOff;
    },
    /**
     * the plugin that delivers results from outside now: as the overview says, whose request may
     * have fetched them after the page was made; until it is there, as the page was made
     */
    outsideSource(): { resultsAt: string | null; alerts: boolean; until: string } | null {
      if (this.matomo) {
        const { outsideSource: now } = this.matomo;
        return now
          ? { resultsAt: now.resultsAt, alerts: now.alerts, until: now.pausedUntil || '' } : null;
      }
      const source = this.config.external;
      return source && source.active ? {
        resultsAt: source.resultsAt || null,
        alerts: !!source.alerts,
        until: source.pausedUntil || '',
      } : null;
    },
    /**
     * That plugin delivered nothing when the page was made, and the overview, whose request may
     * have changed that, is not there yet: nothing is said about it that may be wrong in a moment
     */
    undecided(): boolean {
      return !!this.config.external && !this.outside && !this.matomo && this.loading;
    },
    outsideTone(): 'ok' | 'warn' | 'info' {
      if (this.undecided) {
        return 'info';
      }
      if (!this.outside || this.nobodyBesideSentinel) {
        return 'warn';
      }
      // this row says it only where no other one names the plugin's alerts
      return this.outsideAlerts && this.pausedUntil && this.config.sentinel !== 'active'
        ? 'info' : 'ok';
    },
    /** another plugin delivers results checked from outside: the overview combines both sides */
    outside(): boolean {
      return this.outsideSource !== null;
    },
    /**
     * one row: checked from outside, when the latest results arrived, and that it sends alerts;
     * while Sentinel sends alerts too, the alert row names both. Its alerts reach nobody: said here
     * where the alert row is Sentinel's
     */
    outsideRowText(): string {
      if (this.undecided) {
        return translate('FeinwerkUptimeMonitor_UiAnswerGroup', this.config.external?.name || '',
          translate('FeinwerkUptimeMonitor_UiLoading'));
      }
      if (this.nobodyBesideSentinel) {
        return `${this.outsideText} ${this.nobodyText}`;
      }
      if (!this.outsideAlerts || this.config.sentinel === 'active') {
        return this.outsideText;
      }
      const name = this.config.external?.name || '';
      return `${this.outsideText} ${this.pausedUntil
        ? translate('FeinwerkUptimeMonitor_UiOutsideAlertsPaused', name, this.pausedUntil)
        : translate('FeinwerkUptimeMonitor_UiOutsideAlerts', name)}`;
    },
    /** that plugin sends alerts for outages itself */
    outsideAlerts(): boolean {
      return !!this.outsideSource?.alerts;
    },
    /**
     * until when somebody paused that plugin's alerts, in UTC as Matomo's own times here and on
     * that plugin's page, with the date unless it is today; '' without a pause, or once it is over
     */
    pausedUntil(): string {
      const until = this.outsideSource?.until || '';
      return Date.parse(until) > this.tick
        ? `${clockOrDate(until, this.config.language, 'UTC', this.tick)} UTC` : '';
    },
    /**
     * neutral while the outside's alerts are paused, and where Sentinel alone sends some while
     * Matomo's internet features are off: it hears only of outages that the Matomo server finds,
     * and that server sends no checks then
     */
    alertsTone(): 'ok' | 'warn' | 'info' {
      if (!this.alertsOk) {
        return 'warn';
      }
      return (this.outsideAlerts ? this.pausedUntil : this.config.internetOff) ? 'info' : 'ok';
    },
    /** someone sends alerts: Feinwerk Sentinel, or the plugin that checks from outside */
    alertsOk(): boolean {
      return this.config.sentinel === 'active' || this.outsideAlerts;
    },
    /** a system cron runs the checks (IntervalTracker on the server) */
    cronOk(): boolean {
      return !!this.config.cron?.active;
    },
    /**
     * without a cron only the checks from the Matomo server are rare: those from outside come every
     * minute, so nothing is said of late alerts while their plugin sends them, or nobody sends any
     * (nor while nobody knows, undecided). Else Sentinel does, which learns of outages from the
     * server's checks
     */
    cronOnlyServer(): boolean {
      return this.outsideAlerts || this.undecided
        || (this.outside && this.config.sentinel !== 'active');
    },
    /**
     * how to set up a cron: "from there too" while results from outside come in. How rare the
     * checks are without one, and that alerts come late where somebody sends them, only without a
     * plugin that checks from outside: beside it the line above says that (serverLine)
     */
    cronHelpKey(): string {
      if (this.outside || this.undecided) {
        return 'FeinwerkUptimeMonitor_UiCronSetUpHelp';
      }
      if (this.config.external) {
        return 'FeinwerkUptimeMonitor_UiCronSetUpHelpAlone';
      }
      return this.config.sentinel === 'active'
        ? 'FeinwerkUptimeMonitor_UiCronHelp' : 'FeinwerkUptimeMonitor_UiCronHelpNoAlerts';
    },
    /**
     * beside the row of a plugin that checks from outside, and without a cron, the server's row is
     * one line, its help on demand: how rare its checks are, and that alerts are late
     */
    serverLine(): string {
      if (!this.config.external || this.cronOk) {
        return '';
      }
      const often = translate(this.outside || this.undecided
        ? 'FeinwerkUptimeMonitor_UiCronServerHourly' : 'FeinwerkUptimeMonitor_UiCronServerOnly');
      return this.config.sentinel !== 'active' ? often
        : `${often} ${translate('FeinwerkUptimeMonitor_UiCronSentinelLate')}`;
    },
    /**
     * The rows of "Checks and alerts" in their order. Where a plugin checks from outside: from
     * there, the alerts, then the Matomo server, whose own checks are the least of the answers;
     * of these every warning comes first. Without such a plugin the server's row leads. That
     * plugin sends alerts itself: the row for the alerts only when Sentinel sends some too, and
     * then it names both, never "No alerts"
     */
    statusRows(): string[] {
      const alerts = this.config.sentinel === 'active' || !(this.undecided || this.outsideAlerts)
        ? ['alerts'] : [];
      if (!this.config.external) {
        return ['cron', ...alerts];
      }
      const tones: Record<string, string> = {
        outside: this.outsideTone, alerts: this.alertsTone, cron: this.cronTone,
      };
      const rows = ['outside', ...alerts, 'cron'];
      return [...rows.filter((name) => tones[name] === 'warn'),
        ...rows.filter((name) => tones[name] !== 'warn')];
    },
    /**
     * Beside the row of a plugin that checks from outside, and while Matomo's internet features are
     * off, the Matomo server's row says only that this server sends no checks: neither how often
     * nor that it alone checks is true then. Neutral while that plugin delivers, as a cron changes
     * nothing: the line above the table says what does
     */
    nothingSent(): boolean {
      return !!this.config.internetOff && !!this.config.external;
    },
    /** Matomo's internet features are off and nothing comes from outside either: no side checks */
    nothingChecks(): boolean {
      return !!this.config.internetOff && !this.outside && !this.undecided;
    },
    cronProps(): Record<string, unknown> {
      const text = this.cronOk ? this.cronText : '';
      return {
        tone: this.cronTone,
        icon: this.ICONS[this.cronTone],
        text: this.nothingSent ? translate('FeinwerkUptimeMonitor_UiInternetOff') : text,
        brief: this.serverLine,
        help: translate(this.cronHelpKey),
        line: this.config.cronLine || '',
        internetOff: !!this.config.internetOff && !this.nothingSent,
        uid: this.uid,
      };
    },
    /** results from outside, but alerts for none or not all of its addresses, and no Sentinel */
    alertsNobody(): boolean {
      return this.outside && !this.outsideAlerts && this.config.sentinel !== 'active';
    },
    /**
     * the same while Sentinel sends its own: it hears only of what the Matomo server finds, so of
     * no outage that takes Matomo down as a whole
     */
    nobodyBesideSentinel(): boolean {
      return this.outside && !this.outsideAlerts && this.config.sentinel === 'active';
    },
    /** that plugin's alerts reach nobody, and until when they are paused */
    nobodyText(): string {
      const name = this.config.external?.name || '';
      const nobody = translate('FeinwerkUptimeMonitor_UiOutsideAlertsNobody', name);
      return this.pausedUntil ? `${nobody} ${
        translate('FeinwerkUptimeMonitor_UiOutsideAlertsPaused', name, this.pausedUntil)}` : nobody;
    },
    /**
     * the cron runs, but while Matomo's internet features are off the checks send nothing; a
     * warning once the plugin that checks from outside delivers nothing either
     */
    cronTone(): 'ok' | 'warn' | 'info' {
      if (this.nothingSent) {
        return this.nothingChecks ? 'warn' : 'info';
      }
      if (!this.cronOk) {
        return this.cronOnlyServer ? 'info' : 'warn';
      }
      return this.config.internetOff ? 'info' : 'ok';
    },
    /** the opt-in's line for [FeinwerkUptimeMonitor] (configLines.ts) */
    internetLine(): string {
      return INTERNET_LINE;
    },
    /** the line for [General] (never its header: the section holds Matomo's salt) */
    httpsLine(): string {
      return 'assume_secure_protocol = 1';
    },

    /** UiAdminHttpsTrackerAddress around the field's name (%1$s ... %2$s), linked */
    trackerFacts(): { before: string; link: string; after: string } {
      const [before, rest = ''] = translate('FeinwerkUptimeMonitor_UiAdminHttpsTrackerAddress',
        '\u0001', '\u0002').split('\u0001');
      const [link, after = ''] = rest.split('\u0002');
      return { before, link, after };
    },
    cronText(): string {
      const seconds = this.config.cron?.intervalSeconds || 60;
      // under the row of the checks from outside it says whose checks it means
      const key = this.config.external ? 'UiCronServer' : 'UiCronActive';
      return seconds <= 90 ? translate(`FeinwerkUptimeMonitor_${key}Minute`)
        : translate(`FeinwerkUptimeMonitor_${key}`, duration(seconds, this.config.language));
    },
    /** who receives Sentinel's alerts, about a website and about Matomo, around the link words */
    sentinelFacts(): { before: string; link: string; after: string } {
      const [before, rest = ''] = translate('FeinwerkUptimeMonitor_UiSentinelFacts', '\u0001', '\u0002')
        .split('\u0001');
      const [link, after = ''] = rest.split('\u0002');
      const websites = translate('FeinwerkUptimeMonitor_UiSentinelFactsWebsites');
      return { before: `${websites} ${before}`, link, after };
    },
    /** "Why?" of the folded websites: the server's reasons, and the outside's when it cannot too */
    foldedWhy(): string {
      const help = translate('FeinwerkUptimeMonitor_UiAdminNotCheckableHelp');
      return this.foldedEither
        ? `${help} ${translate('FeinwerkUptimeMonitor_UiNotCheckableOutsideHelp')}` : help;
    },
    /**
     * checked from outside too, with the time of the latest results (resultsAt, not reachedAt,
     * which a push of settings moves too), or not active, and since when nothing came
     */
    outsideText(): string {
      if (!this.outsideSource) {
        return pausedText(this.config.external?.resultsAt, this.config.language, this.tick);
      }
      const { resultsAt } = this.outsideSource;
      return resultsAt ? translate('FeinwerkUptimeMonitor_UiOutsideActiveFirst',
        ago(resultsAt, this.config.language, this.tick))
        : translate('FeinwerkUptimeMonitor_UiOutsideActiveFirstNoResults');
    },
    /** installed but deactivated, or not there at all */
    sentinelKey(): string {
      return this.config.sentinel === 'inactive' ? 'FeinwerkUptimeMonitor_UiSentinelInactive'
        : 'FeinwerkUptimeMonitor_UiSentinelMissing';
    },
    /** Administration > Plugins, where an old Sentinel gets its update */
    pluginsUrl(): string {
      return `?${MatomoUrl.stringify({ module: 'CorePluginsAdmin', action: 'plugins' })}`;
    },
    /** Feinwerk Sentinel's store page in the page language (German or English) */
    sentinelUrl(): string {
      const lang = (this.config.language || '').startsWith('de') ? 'de' : 'en';
      return `https://plugins.feinwerk.io/${lang}/plugins/FeinwerkSentinel?mtm_campaign=plugin-link&mtm_source=FeinwerkUptimeMonitor`;
    },
    /** the certificate column only where some website has one (no column of empty cells) */
    hasCerts(): boolean {
      return this.rows.some((r) => r.certificateDaysLeft !== null);
    },
    settingsUrl(): string {
      return `?${MatomoUrl.stringify({
        module: 'CoreAdminHome', action: 'generalSettings',
      })}#/FeinwerkUptimeMonitor`;
    },
  },
  watch: {
    /**
     * a row takes the focus with it, as that of a changed address: where it is folded away as one
     * that cannot be checked, on to the line that names it then; where it only moves, back to the
     * same button. Called before the table changes
     */
    visibleRows(): void {
      const had = document.activeElement as HTMLElement | null;
      const row = had?.closest('tr, .fwum-admin__list > li');
      if (!had || !row || !this.$el.contains(row)) {
        return;
      }
      this.$nextTick(() => {
        const goesTo = row.isConnected ? had : this.$refs.folded as HTMLElement | undefined;
        if (goesTo && document.activeElement === document.body) {
          goesTo.focus();
        }
      });
    },
    /** the same for a row of "Checks and alerts" that moves as it becomes a warning, or none */
    statusRows(): void {
      const had = document.activeElement as HTMLElement | null;
      if (!had || !this.$el.contains(had.closest('.fwum-checks'))) {
        return;
      }
      this.$nextTick(() => {
        if (had.isConnected && document.activeElement === document.body) {
          had.focus({ preventScroll: true });
        }
      });
    },
  },
  mounted() {
    this.start();
    this.timer = window.setInterval(() => {
      this.tick = Date.now();
    }, 60000);
    if (this.$el instanceof HTMLElement) {
      this.resize = observeNarrow(this.$el, (narrow) => {
        this.narrow = narrow;
      });
    }
  },
  beforeUnmount() {
    this.left = true;
    window.clearInterval(this.timer);
    if (this.resize) {
      this.resize.disconnect();
    }
  },
  methods: {
    translate,
    /**
     * the cron hint of Visitors > Uptime leads here: to the row and with the focus on it, once the
     * list above it has loaded (it moves the row several screens down)
     */
    toCronRow(): void {
      // a list, as the row stands in a loop
      const [row] = (this.$refs.cron || []) as InstanceType<typeof CronRow>[];
      if (row && window.location.hash === CRON_HASH) {
        row.unfold();
        this.$nextTick(() => {
          row.$el.scrollIntoView({ block: 'center' });
          row.$el.focus({ preventScroll: true });
        });
      }
    },
    /**
     * "Use the setting again" under the setting "Tracker address" leads here: the check targets at
     * that address's reset question, as the Matomo row's own button opens them, while it is still
     * set by hand. The hash goes once read, so neither a reload after Cancel or closing nor a
     * bookmark opens the question again (replaceState: no new history entry, no hashchange); it
     * stays when the overview could not be loaded, so a reload still leads there
     */
    toReset(): void {
      const kind = resetKindOf(window.location.hash);
      if (!kind || this.failed) {
        return;
      }
      if (window.history && typeof window.history.replaceState === 'function') {
        window.history.replaceState(window.history.state, '',
          `${window.location.pathname}${window.location.search}`);
      }
      const row = this.rows.find((r) => r.idSite === 0);
      if (row && (row.trackerSetByHand || []).includes(kind)) {
        this.openReset(row, kind);
      }
    },
    /**
     * The first load, and "Try again" after it failed: once the overview is there, what a link to
     * this page asked for (the cron row, a reset question) and the first check of a Matomo that
     * never ran one; not in load(), which also runs after the panel closes and after each check
     */
    start(focus = false): void {
      this.load(() => {
        this.toCronRow();
        this.toReset();
        this.firstCheck();
        if (focus) {
          this.focusPencil(0, true);
        }
      });
    },
    /**
     * "Try again" after a load that failed, or while one takes long: that one still counts. The
     * button goes once the overview is there: its focus to Matomo's pencil, the page stays where
     * it was scrolled to meanwhile
     */
    retry(): void {
      // nothing waits for a request once more that may be lost
      api.askAnew();
      this.start(true);
    },
    /**
     * The first check by itself, once per browser page: Matomo (its run also finds every website's
     * addresses), then the first websites that still wait, one after the other, the overview anew
     * after each. Leaving the page ends it; so does a refusal (another run going, once a minute), a
     * failure or no answer: no more of it then, the page says what it says without it.
     */
    firstCheck(): Promise<void> {
      if (!this.loaded || this.failed || this.config.internetOff
        || !overviewNeverChecked(this.rows) || firstCheckAsked(0)) {
        return Promise.resolve();
      }
      this.firstState = 'running';
      const check = (idSite: number): Promise<boolean> => {
        const row = this.rows.find((r) => r.idSite === idSite);
        if (this.left) {
          return Promise.resolve(false);
        }
        if (firstCheckAsked(idSite) || (row && idSite > 0 && !rowNeverChecked(row))) {
          // it has results by now: its own admin opened its page meanwhile
          return Promise.resolve(true);
        }
        this.firstNow = idSite;
        return askFirstCheck(idSite).then((ran) => (!ran || this.left ? false
          : this.load().then((there) => there && !this.left)));
      };
      return check(0).then((ran) => {
        if (!ran) {
          return false;
        }
        const waiting = this.sorted.filter((row) => row.idSite > 0 && rowNeverChecked(row))
          .map((row) => row.idSite);
        this.firstMore = waiting.length > FIRST_WEBSITES;
        return waiting.slice(0, FIRST_WEBSITES).reduce((before, idSite) => before
          .then((next) => (next ? check(idSite) : false)), Promise.resolve(true));
      }).catch(() => false).then((done) => {
        this.firstNow = null;
        this.firstState = done ? 'done' : '';
        // refused or without an answer: what is there by now
        return done || this.left ? undefined : this.load().then(() => undefined);
      });
    },
    /**
     * Loads the overview; resolves with whether it came within a minute. A later one counts as
     * well, whenever it comes; until then the page says that it takes long (slow) and keeps what it
     * shows. then: once it is there, or failed, and drawn.
     */
    load(then: (() => void) | null = null): Promise<boolean> {
      this.loads += 1;
      const run = this.loads;
      this.loading = true;
      this.slow = false;
      const data = api.overview().then((rows) => {
        if (run < this.shown) {
          // the overview of a newer load is there already
          return true;
        }
        this.shown = run;
        this.rows = rows;
        this.loaded = true;
        this.failed = false;
        this.failedText = '';
        this.slow = false;
        this.loading = false;
        this.tick = Date.now();
        if (this.hostTold && run >= this.hostTold.from) {
          this.showHostChecked(this.hostTold.why);
        }
        if (then) {
          this.$nextTick(then);
        }
        return true;
      }, (e: unknown) => {
        // nothing over the overview of a newer load, or of an older one that came meanwhile
        if (run === this.loads && this.loading) {
          const inPage = (this.$el as HTMLElement).contains(document.activeElement);
          this.failed = true;
          this.failedText = apiMessage(e);
          this.slow = false;
          this.loading = false;
          if (then) {
            this.$nextTick(then);
          }
          if (inPage) {
            this.$nextTick(this.focusRetry);
          }
        }
        return false;
      });
      return withinLimit(data).catch(() => {
        // not while an older load brought the overview meanwhile
        this.slow = this.loading && run === this.loads;
        return false;
      });
    },
    /** the list has gone with the button that had the focus: on to "Try again" in its place */
    focusRetry(): void {
      const button = this.$refs.retry as HTMLElement | undefined;
      if (button && (!document.activeElement || document.activeElement === document.body)) {
        button.focus();
      }
    },
    /** in the row's timezone (Matomo itself: UTC), named; a fixed offset names itself */
    when(iso: string, timezone: string): string {
      const text = dateTime(iso, this.config.language, timezone || '');
      return zoneOf(timezone || '').name ? withNote(text, timezone) : text;
    },
    since(iso: string): string {
      return ago(iso, this.config.language, this.tick);
    },
    openPanel(row: SiteOverview): void {
      this.clearNotes();
      this.panelName = row.name;
      this.panelRemove = '';
      this.panelSite = row.idSite;
    },
    /** the button's name with its address's kind: two of them are told apart */
    useAgainLabel(kind: string): string {
      return translate('FeinwerkUptimeMonitor_UiUseSettingAgainFor',
        translate(`FeinwerkUptimeMonitor_UiKind_${kind}`));
    },
    /** "Use the setting again": the panel at that address's reset question */
    openReset(row: SiteOverview, kind: string): void {
      this.panelName = row.name;
      this.panelRemove = kind;
      this.panelSite = row.idSite;
    },
    /**
     * UiAdminSetByHand: the address's kind and the setting's name around it (%2$s ... %3$s),
     * linked to the settings
     */
    byHandFacts(kind: string): { before: string; link: string; after: string } {
      const [before, rest = ''] = translate('FeinwerkUptimeMonitor_UiAdminSetByHand',
        translate(`FeinwerkUptimeMonitor_UiKind_${kind}`), '\u0001', '\u0002').split('\u0001');
      const [link, after = ''] = rest.split('\u0002');
      return { before, link, after };
    },
    /**
     * the same rule as the cards of the uptime page (format.ts sidedStatusOf): a one-sided failure
     * names its side (only from the Matomo server: amber); not checkable from either side (the
     * outside says so too): both named, as the page's answer line does
     */
    status(row: SiteOverview): { outcome: string; text: string; side?: string } {
      if (row.idSite === this.firstNow && rowNeverChecked(row)) {
        // its first check runs now
        return { outcome: 'none', text: translate('FeinwerkUptimeMonitor_UiChecking') };
      }
      const state = sidedStatusOf({
        total: row.targets,
        off: row.off,
        up: row.up,
        down: row.down,
        stale: row.stale,
        notCheckable: row.notCheckable,
      }, this.outside ? row.downFromServerOnly || 0 : 0,
      this.outside ? row.downFromOutsideOnly || 0 : 0, this.outside);
      return state.outcome === 'not_checkable' && this.outside && this.eitherSide(row)
        ? { outcome: state.outcome, text: translate('FeinwerkUptimeMonitor_UiNotCheckableEither') }
        : state;
    },
    /** the outside cannot check any of the row's addresses that this server cannot check */
    eitherSide(row: SiteOverview): boolean {
      return row.notCheckable > 0 && (row.notCheckableOutside || 0) >= row.notCheckable;
    },
    certText(days: number | null): string {
      if (days === null) {
        // no https address, or its certificate not read yet
        return '';
      }
      if (days < 0) {
        return translate('FeinwerkUptimeMonitor_UiCertificateExpired');
      }
      return keepUnits(days === 1
        ? translate('FeinwerkUptimeMonitor_UiCertificateDay')
        : translate('FeinwerkUptimeMonitor_UiCertificateDays', String(days)));
    },
    /** the soonest certificate's level (API certificateLevel) as a class: is-warning ... */
    certClass(row: SiteOverview): string {
      return row.certificateLevel ? `is-${row.certificateLevel}` : '';
    },
    pageUrl: uptimePageToday,
    /**
     * later: closed while a change was being saved, so the page waits for its answer; the panel may
     * be open again by then
     */
    onPanelClose(outcome: PanelOutcome, later: Promise<PanelOutcome> | null): void {
      const idSite = this.panelSite;
      const reset = this.panelRemove !== '';
      this.panelSite = null;
      this.panelRemove = '';
      if (later) {
        later.then((after) => this.afterPanel(idSite, reset, after));
      } else {
        this.afterPanel(idSite, reset, outcome);
      }
    },
    /** a changed or added address is checked at once, as on Visitors > Uptime */
    afterPanel(
      idSite: number | null,
      reset: boolean,
      [changed, addressChanged]: PanelOutcome,
    ): void {
      // opened at a reset question: the overview again in any case (another tab may have
      // reset it)
      if (!changed && !reset) {
        return;
      }
      const check = addressChanged && idSite !== null && !this.config.internetOff
        ? this.checkAddress(idSite) : Promise.resolve(false);
      // the overview again once the check has run
      this.load().then(() => {
        if (reset && idSite !== null) {
          this.$nextTick(() => this.focusPencil(idSite));
        }
        return check;
      }).then((ran) => (ran ? this.load() : undefined));
    },
    /**
     * The check after a change of an address; resolves with whether there are new results. Nobody
     * asked for it but the button that saved the address: when it is refused (once a minute,
     * another run going) or its answer does not come, a calm line says when the address is checked
     */
    checkAddress(idSite: number): Promise<boolean> {
      this.clearNotes();
      this.addressChecks += 1;
      const run = this.addressChecks;
      const check = api.checkNow(idSite);
      return withinLimit(check).then(({ locked }) => !locked, (e: unknown) => {
        if (e === NO_ANSWER) {
          // a slow one after all: its results count whenever they come
          check.then(({ locked }) => {
            if (!locked) {
              if (run === this.addressChecks) {
                this.savedSite = null;
              }
              this.load();
            }
          }, () => undefined);
        }
        return false;
      }).then((ran) => {
        // the sentence of a newer one stays
        if (!ran && run === this.addressChecks) {
          this.savedSite = idSite;
        }
        return ran;
      });
    },
    /** what the last click brought is old with the next one */
    clearNotes(): void {
      this.note = '';
      this.savedSite = null;
      this.heard = '';
      this.hostNote = '';
      this.hostTold = null;
    },
    /**
     * The login host was saved and the interface checked at once: the overview anew; the question
     * is gone, its focus goes to Matomo's pencil. While another run was going the next one checks
     * it: the line in Matomo's row says so (pendingHost), else a note
     */
    onLoginHostSaved(locked: boolean): void {
      this.clearNotes();
      this.load().then(() => {
        const saved = locked ? translate('FeinwerkUptimeMonitor_UiLoginHostSaved') : '';
        this.note = this.pendingHost ? '' : saved;
        this.heard = this.pendingHost ? saved : '';
        return this.$nextTick();
      }).then(() => this.focusPencil(0));
    },
    /**
     * "Check now" at the login host the settings name: Matomo's own addresses, then the overview
     * anew, whatever the answer was: another run may have used the host meanwhile. Only while the
     * line is still there does it say why nothing was checked; else its focus goes to the pencil
     */
    checkLoginHost(): void {
      // aria-disabled keeps the focus on the button
      if (this.checkingHost) {
        return;
      }
      this.clearNotes();
      this.checkingHost = true;
      this.heard = translate('FeinwerkUptimeMonitor_UiChecking');
      this.hostChecks += 1;
      const run = this.hostChecks;
      const check = api.checkNow(0);
      let why = '';
      let lost = false;
      withinLimit(check).then((answer) => {
        why = answer.locked ? translate('FeinwerkUptimeMonitor_UiCheckBusy') : '';
      }, (e: unknown) => {
        why = errorText(e);
        lost = e === NO_ANSWER;
        if (lost) {
          // a slow one after all: its result counts whenever it comes
          check.then(({ locked }) => (locked ? undefined : this.lateCheck(run)), () => undefined);
        }
      }).then(() => this.loadHostChecked(why, lost)).then(() => {
        this.checkingHost = false;
      });
    },
    /** answered after the screen no longer waited for it: its result, not the reason */
    lateCheck(run: number): void {
      if (run === this.hostChecks) {
        this.hostNote = '';
        this.loadHostChecked('', false);
      } else {
        // a newer one says it itself
        this.load();
      }
    },
    /**
     * The overview after that check, which says what it brought (showHostChecked), whenever it
     * comes. Until then the old one stands there: nothing about its time, only why nothing was
     * checked. Where the answer to the check was lost nobody knows whether it ran, and the line
     * above the websites says that the data are not there yet
     */
    loadHostChecked(why: string, lost: boolean): Promise<void> {
      const loaded = this.load();
      const told = { from: this.loads, why };
      this.hostTold = told;
      return loaded.then((there) => {
        if (!there && this.hostTold?.from === told.from) {
          this.hostNote = lost ? '' : why;
          this.heard = '';
        }
      });
    },
    /** why: nothing was checked, as far as the screen knows; '' or without the line: it was */
    showHostChecked(why: string): void {
      this.hostTold = null;
      this.hostNote = this.pendingHost ? why : '';
      this.heard = this.hostNote ? '' : this.matomoChecked;
      this.$nextTick(() => this.focusPencil(0, true));
    },
    /**
     * The answer to that click was lost: Matomo's own status tells whether the host was saved all
     * the same, and whether the next check uses it
     */
    afterLostHost(host: string): Promise<boolean | null> {
      return withinLimit(api.statusQuietly(0)).then((status) => {
        if (status.suggestedLoginHost === host) {
          return false;
        }
        this.onLoginHostSaved(!!status.loginHostPending);
        return true;
      }, () => null);
    },
    /**
     * that outage counts as reachable now (Visitors > Uptime shows it); its button is gone. A late
     * answer and the outages asked for meanwhile may both say so, the second one without the line
     */
    onLoginOutageCleared(idIncident: number): void {
      this.clearNotes();
      this.note = translate('FeinwerkUptimeMonitor_UiLoginHostOutageCleared');
      this.clearedOutage = idIncident;
      this.$nextTick(() => this.focusPencil(0));
    },
    /** the answer to that click was lost: the outages of the last two days tell */
    afterLostClear(idIncident: number): Promise<boolean | null> {
      return withinLimit(api.recentIncidents(0)).then((outages) => {
        const counted = outages.some((i) => i.idIncident === idIncident && i.type === 'cleared');
        if (counted) {
          this.onLoginOutageCleared(idIncident);
        }
        return counted;
      }, () => null);
    },
    /**
     * After a reset the line with "Use the setting again" is gone, and the focus with it: it goes
     * to the row's pencil, the one shown in this layout
     */
    focusPencil(idSite: number, stay = false): void {
      const active = document.activeElement;
      if (active && active !== document.body && active.isConnected) {
        return;
      }
      const pencil = Array.from((this.$el as HTMLElement)
        .querySelectorAll<HTMLElement>(`[data-fwum-pencil="${idSite}"]`))
        .find((button) => button.offsetParent !== null);
      if (pencil) {
        pencil.focus({ preventScroll: stay });
      }
    },
  },
});
</script>
