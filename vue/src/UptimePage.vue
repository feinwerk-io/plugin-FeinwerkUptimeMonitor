<!--
  Matomo - free/libre analytics platform

  @link    https://matomo.org
  @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later

  Visitors > Uptime (variant "page") and the dashboard widgets "Uptime: Matomo" (variant "matomo")
  and "Uptime: Website" (variant "site"). The page: one answer line for Matomo and the website with
  its freshness, a row of key figures, the hour strips, one table with the groups Matomo and This
  website, the outages. The widgets: no inner title, the state first, compact figures, a small
  strip, and when something is down only the failing rows with a link to the page. All data through
  the plugin's API. While another plugin adds results checked from outside (outside),
  a group with any such result shows them with the server's (a group without any says so once, a
  screen without any is as without that plugin). The page has a thin lane from outside under the
  strip of each group the outside measured and one time axis; the table answers once and names the
  side only where the sides disagree, the narrow list and the widgets too (sides.ts); an address
  down only from the Matomo server while the outside reaches it is amber, "not reachable from the
  Matomo server" (it still counts as down). The widgets have one strip and the lower uptime of both
  sides, or both uptimes where the checks from outside have stopped since; a dot and the answer
  combine both. A registered source that is not active gives admins one
  muted line with the link to its settings. The outage list answers once (outages.ts); on phones
  both names and uptimes stand above a strip and its lane; in the widgets a side that cannot check
  an address adds no line; "the Matomo server" in the answer, the note and the cells while results
  from outside show. An answer line of a group nothing can be checked in names the short reason in
  its detail, each address its own in its Response cell; a past day keeps the current state in its
  muted Now line, and the line of what cannot be checked and the internet and PHP lines show today
  only. Where the answer line names that reason for the whole group, its cells say only "Not
  checkable" and keep the reason in their tooltip. The tracker's processing time: a row of bars
  under the strips, in their cells, with the one time axis; the page's key figure has no sparkline
  (the row shows it) and, without tracking in the last hour, the median of the period shown.
  Where the website or Matomo was never checked, the page asks for that first check by itself, once
  (firstCheck.ts), says so and fills in as the results come; a refusal leaves the text and button.
  A website without an address (an app) says that instead, with the way to add one and no check.
-->
<template>
  <div
    class="fwum-page"
    :class="[`fwum-page--${config.variant}`, {
      'fwum-page--in-widget': config.inWidget, 'is-narrow': narrow, 'is-tiny': tiny,
      'is-tight': tight,
      'is-past': !!past,
    }]"
    :lang="config.language || undefined"
    @click="onDayClick"
  >
    <!-- slow data: said after a minute, and Try again; what the screen shows stays, and the data
         take this line's place whenever they come. The live region stays, only its line changes -->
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
      v-if="loading && !loaded"
      class="fwum-loading"
      aria-busy="true"
    >
      <span class="loadingPiwik"><img src="plugins/Morpheus/images/loading-blue.gif" alt=""></span>
    </div>
    <div
      v-else-if="failed"
      class="fwum-error"
      role="alert"
    >
      <p>{{ translate('FeinwerkUptimeMonitor_UiLoadFailed') }}</p>
      <button
        type="button"
        class="btn btn-outline"
        @click="retry"
      >{{ translate('FeinwerkUptimeMonitor_UiRetry') }}</button>
    </div>
    <template v-else>
      <div
        v-if="nothingChecked"
        class="fwum-empty"
      >
        <p role="status">{{ noAddress && !firstChecks.length ? noAddressText
          : firstCheckText(config.idSite, 0) }}</p>
        <div class="fwum-actions">
          <button
            v-if="canCheck && !noAddress"
            type="button"
            class="btn fwum-primary"
            :disabled="checking"
            @click="checkNow()"
          >{{ translate(checking ? 'FeinwerkUptimeMonitor_UiChecking'
            : 'FeinwerkUptimeMonitor_UiCheckNow') }}</button>
          <button
            v-if="(isPage && config.isAdmin) || canAddAddress"
            type="button"
            class="btn btn-outline fwum-icon-button"
            @click="openPanel('')"
          ><span
            class="icon-edit"
            aria-hidden="true"
          /> {{ translate('FeinwerkUptimeMonitor_UiEditTargets') }}</button>
        </div>
        <!-- the live region stays, only its text comes and goes: one inserted together with its
             text is not read by every screen reader -->
        <div role="status">
          <p
            v-if="checkNote"
            class="fwum-note"
          >{{ checkNote }}</p>
        </div>
      </div>
      <template v-else>
        <div class="fwum-answer">
          <div class="fwum-answer__text">
            <!-- a past day states that day first, then the current state in one muted line; when
                 something is down now, the full "Now" line leads (lines) -->
            <p
              v-for="(line, i) in lines"
              :key="line.key"
              :class="[line.now ? 'fwum-answer__now' : 'fwum-answer__line', `is-${line.outcome}`]"
            >
              <!-- the colour on a span: Matomo 6 colours text in #content .card-content p -->
              <span
                v-if="line.now"
                class="fwum-muted"
              >{{ line.text }}</span>
              <template v-else>
                <span
                  class="fwum-dot"
                  aria-hidden="true"
                />
                <!-- the first measured day is a link to it -->
                <strong class="fwum-state">{{ line.text }}<template v-if="line.link"><a
                  v-if="line.link.href"
                  class="fwum-day-link"
                  :href="line.link.href"
                >{{ line.link.text }}</a><template
                  v-else
                >{{ line.link.text }}</template>{{ line.link.after }}</template>{{ ' ' }}</strong>
              </template>
              <span
                v-if="line.detail"
                class="fwum-answer__detail"
              >{{ line.detail }}{{ ' ' }}</span>
              <!-- a past period: the hints and the tracker's last hour belong to now -->
              <span
                v-for="extra in line.extras || []"
                :key="extra.key"
                class="fwum-answer__extra"
                :class="extra.slow ? 'is-warning' : 'fwum-muted'"
                :title="extra.title || undefined"
              ><a
                v-if="extra.href"
                class="fwum-day-link"
                :href="extra.href"
              >{{ extra.text }}</a><template
                v-else
              >{{ extra.text }}</template>{{ extra.after }}</span>
              <!-- freshness and quiet icons (no labels) wrap as one unit -->
              <span
                v-if="i === freshnessLine && (freshness || showTools)"
                class="fwum-fresh"
              >
                <span
                  v-if="freshness || checking"
                  class="fwum-muted"
                >{{ checking ? checkLabel : freshness }}</span>
                <span
                  v-if="showTools"
                  class="fwum-tools"
                >
                  <button
                    v-if="canCheck && (siteRows.length || (!siteTargetCount && !noAddress)
                      || containers.some((t) => t.enabled))"
                    type="button"
                    class="fwum-tool"
                    :class="{ 'is-busy': checking }"
                    :aria-disabled="checking ? 'true' : undefined"
                    :title="checkLabel"
                    :aria-label="translate('FeinwerkUptimeMonitor_UiCheckNow')"
                    @click="checkNow()"
                  ><span
                    class="icon-reload"
                    aria-hidden="true"
                  /></button>
                  <button
                    type="button"
                    class="fwum-tool"
                    :title="translate('FeinwerkUptimeMonitor_UiEditTargets')"
                    :aria-label="translate('FeinwerkUptimeMonitor_UiEditTargets')"
                    @click="openPanel('')"
                  ><span
                    class="icon-edit"
                    aria-hidden="true"
                  /></button>
                </span>
              </span>
              <!-- a group that was checked at another time than the first line's -->
              <span
                v-else-if="ownFreshness(line)"
                class="fwum-fresh"
              ><span class="fwum-muted">{{ ownFreshness(line) }}</span></span>
              <span
                v-if="line.after"
                class="fwum-muted"
              >{{ line.after }}</span>
              <!-- the interface's check ended on another host, probably Matomo's single sign-on:
                   asked where the alarm is, with the one click that ends it; once the settings name
                   that host, that the next check uses it -->
              <LoginHostLine
                v-if="(askedHost || pendingHost) && asksHere(line)"
                :key="askedHost || `pending ${pendingHost}`"
                class="fwum-answer__ask"
                headline
                :host="askedHost || pendingHost"
                :pending="!askedHost"
                :checking="checking"
                :note="hostNote"
                :fixed="!!config.loginHostFixed"
                :settings-url="settingsUrl"
                :after-lost="afterLostHost"
                @saved="onLoginHostSaved"
                @check="checkLoginHost"
              />
            </p>
            <!-- today: outages that ended earlier, in the words of a past day's answer; the time
                 leads to its row in the list -->
            <p
              v-if="earlierToday"
              class="fwum-answer__now fwum-answer__earlier"
              :class="{ 'is-told': earlierToday.loginHost }"
            >
              <span class="fwum-muted"><template v-if="earlierToday.link">{{
                earlierToday.lead }}<button
                type="button"
                class="fwum-link-button fwum-answer__count"
                :title="translate('FeinwerkUptimeMonitor_UiShowInOutageList')"
                @click="showOutage(earlierToday.key)"
              >{{ earlierToday.link }}</button></template><template
                v-else
              >{{ earlierToday.text }}</template><template
                v-if="earlierToday.time || earlierToday.names"
              >{{ ' ' }}<span class="fwum-keep">{{ marks.open }}<button
                v-if="earlierToday.time && !earlierToday.loginHost"
                type="button"
                class="fwum-link-button"
                @click="showOutage(earlierToday.key)"
              >{{ earlierToday.time }}</button><template
                v-else
              >{{ earlierToday.time }}</template><template
                v-if="earlierToday.time && earlierToday.names"
              >{{ marks.comma.trim() }}</template></span><template
                v-if="earlierToday.time && earlierToday.names"
              >{{ ' ' }}</template>{{ earlierToday.names }}{{ marks.close }}</template><template
                v-if="earlierToday.loginHost"
              >{{ stopOf(earlierToday.text) }}
                {{ translate('FeinwerkUptimeMonitor_UiLoginHostMissing') }}</template></span>
            </p>
            <span
              class="fwum-sr"
              role="status"
            >{{ announce }}</span>
          </div>
        </div>
        <div role="status">
          <p
            v-if="checkNote && !earlierToday?.loginHost"
            class="fwum-note fwum-answer__note"
          >{{ checkNote }}</p>
          <!-- while the outage that only the missing login host made can be counted as reachable:
               its row in the list has the button, on a date without it the way is to its day. The
               link alone where the line above tells that outage: nothing comes between them -->
          <p
            v-if="loginOutage && loginOutageWords"
            class="fwum-note fwum-answer__note fwum-login-host fwum-login-outage"
            :class="{ 'is-alone': earlierToday?.loginHost }"
          >
            <span>{{ loginOutageWords.before }}<a
              class="fwum-day-link"
              :href="loginOutageDay"
              :data-fwum-leads-to="loginOutage.idIncident"
              @click="showLoginOutage"
            ><span>{{ loginOutageWords.link }}</span></a>{{ loginOutageWords.after }}</span>
          </p>
          <p
            v-if="checkNote && earlierToday?.loginHost"
            class="fwum-note fwum-answer__note"
          >{{ checkNote }}</p>
        </div>
        <!-- cron hints: super users on the page, today, while no system cron runs the checks;
             the admin page has the cron line to copy -->
        <p
          v-if="cronHint"
          class="fwum-note fwum-cron-note"
        >{{ cronHint.before }}<a
          :href="cronUrl"
        >{{ cronHint.link }}</a>{{ cronHint.after }}</p>

        <!-- the widgets with two uptimes, or in a narrow column: one row per figure: the value in
             bold with its words flowing after and under it, all at one left edge; the tracker's
             sparkline right after its words, in a narrow column at the right end of its row -->
        <ul
          v-if="figures.length && figureRows"
          class="fwum-figrows"
          role="list"
        >
          <li
            v-for="figure in rowFigures"
            :key="figure.key"
          >
            <span class="fwum-figrows__text">{{ rowWords(figure).before }}<strong
              v-if="figure.value"
              class="fwum-figrows__value"
              :class="figure.level ? `is-${figure.level}` : undefined"
              :title="figure.measured !== null ? figure.title : undefined"
            >{{ figure.value }}</strong>{{ rowWords(figure).after }}<span
              v-if="figure.side"
              class="fwum-muted"
            >{{ marks.comma }}{{ sideParts(figure.side)[0] }}<span
              v-if="sideParts(figure.side)[1]"
              class="fwum-strips__until"
            >{{ sideParts(figure.side)[1] }}</span></span><span
              v-if="rowSub(figure).length"
              class="fwum-muted"
              :title="figure.subTitle || undefined"
              :aria-hidden="figure.measured !== null ? 'true' : undefined"
            >{{ marks.comma }}<template
              v-for="(part, p) in rowSub(figure)"
              :key="p"
            >{{ part }}<wbr></template></span><span
              v-if="figure.measured !== null"
              class="fwum-sr"
            >{{ marks.comma }}{{ figure.title }}</span><span
              v-if="figure.note"
              class="fwum-muted"
            >{{ marks.comma }}{{ figure.note.before }}<a
              v-if="serverConfigShown"
              class="fwum-limit-link"
              :href="settingsUrl"
              :title="translate('FeinwerkUptimeMonitor_SettingSlowTracker')"
            >{{ figure.note.limit }}</a><template
              v-else
            >{{ figure.note.limit }}</template>{{ figure.note.after }}</span></span>
            <Sparkline
              v-if="rowSpark && figure.key === 'tracker'"
              class="fwum-figrows__spark"
              :values="sparkValues"
              :label="sparkLabel"
              :width="60"
              :height="16"
            />
          </li>
        </ul>
        <dl
          v-else-if="figures.length"
          class="fwum-figures"
        >
          <div
            v-for="figure in figures"
            :key="figure.key"
          >
            <dt>{{ figure.label }}</dt>
            <!-- an uptime's measured share only where it matters, always as its tooltip -->
            <dd
              v-if="figure.value"
              :class="figure.level ? `is-${figure.level}` : undefined"
              :title="figure.measured !== null ? figure.title : undefined"
            >{{ figure.value }}</dd>
            <!-- the widgets' uptime is the lower side's; from outside, it says so -->
            <dd
              v-if="figure.side"
              class="fwum-figures__sub fwum-figures__side"
            >{{ sideParts(figure.side)[0] }}<span
              v-if="sideParts(figure.side)[1]"
              class="fwum-strips__until"
            >{{ sideParts(figure.side)[1] }}</span></dd>
            <dd
              v-if="figure.sub && subSeen(figure)"
              class="fwum-figures__sub"
              :title="figure.subTitle || undefined"
              :aria-hidden="figure.measured !== null ? 'true' : undefined"
            >{{ figure.sub }}</dd>
            <!-- how an uptime was measured: screen readers hear what the tooltip says -->
            <dd
              v-if="figure.measured !== null"
              class="fwum-sr"
            >{{ figure.title }}</dd>
            <!-- why the tracker figure has the warning colour; for super users the limit is a link
                 to its setting (never in an embed), everyone else reads it as text -->
            <dd
              v-if="figure.note"
              class="fwum-figures__sub"
            >{{ figure.note.before }}<a
              v-if="serverConfigShown"
              class="fwum-limit-link"
              :href="settingsUrl"
              :title="translate('FeinwerkUptimeMonitor_SettingSlowTracker')"
            >{{ figure.note.limit }}</a><template
              v-else
            >{{ figure.note.limit }}</template>{{ figure.note.after }}</dd>
            <!-- the small widgets: a low line; on the page the row under the strips shows it -->
            <dd
              v-if="figure.key === 'tracker' && !isPage && sparkValues.length > 1"
              class="fwum-figures__spark"
            >
              <Sparkline
                :values="sparkValues"
                :label="sparkLabel"
                :width="120"
                :height="14"
              />
            </dd>
          </div>
        </dl>
        <p
          v-if="config.queuedTracking && isPage && showMatomo && (!processingShown || reachesNow)"
          class="fwum-note"
        >{{ translate('FeinwerkUptimeMonitor_UiQueuedTracking') }}</p>

        <!-- a period without any measurement is its answer line alone -->
        <div
          v-if="strips.length && !unmeasured"
          class="fwum-strips"
          :class="{ 'fwum-strips--page': isPage }"
        >
          <template
            v-for="block in stripBlocks"
            :key="block.key"
          >
            <!-- on a narrow page a group's strip and its lane from outside as a pair: both names
                 and uptimes first, then the strip with the lane right under it; the last lane
                 carries the time axis -->
            <div
              v-if="narrow && block.strips.length > 1"
              class="fwum-strips__pair"
              :class="{ 'fwum-strips__pair--next': block.strips[0].next }"
            >
              <div
                v-for="strip in block.strips"
                :key="strip.key"
                class="fwum-strips__head"
                :class="{ 'fwum-strips__head--lane': strip.lane }"
              >
                <div
                  class="fwum-strips__name"
                  aria-hidden="true"
                >
                  <template v-if="strip.first">{{ strip.name }}</template>
                  <span
                    v-if="strip.vantage"
                    class="fwum-strips__vantage"
                  >{{ laneParts(strip.vantage)[0] }}<span
                    class="fwum-strips__until"
                  >{{ laneParts(strip.vantage)[1] }}</span></span>
                </div>
                <div
                  v-if="strip.uptime"
                  class="fwum-strips__uptime"
                  :class="{
                    'fwum-strips__uptime--lane': strip.lane,
                    'fwum-strips__uptime--muted': strip.uptime.muted,
                  }"
                  :title="strip.uptime.title"
                >
                  <span class="fwum-sr">{{ translate('FeinwerkUptimeMonitor_UiUptime') }}
                    {{ strip.label }}:</span>{{ ' ' }}
                  <!-- the muted figure is no strong, which Morpheus makes bold with !important -->
                  <span
                    v-if="strip.uptime.muted"
                    class="fwum-strips__figure"
                  >{{ strip.uptime.value }}</span>
                  <strong
                    v-else
                    class="fwum-strips__figure"
                  >{{ strip.uptime.value }}</strong>{{ ' ' }}
                  <span
                    v-if="ownMeasure(strip)"
                    class="fwum-strips__measured"
                  >{{ ownMeasure(strip) }}</span>
                  <span
                    v-else
                    class="fwum-sr"
                  >{{ strip.uptime.title }}</span>
                </div>
              </div>
              <HourStrip
                v-for="strip in block.strips"
                :key="`${strip.key}-cells`"
                v-bind="stripProps(strip)"
              />
            </div>
            <!-- a group's lane from outside right under its strip; the next group set apart -->
            <template v-else>
              <div
                v-for="strip in block.strips"
                :key="strip.key"
                class="fwum-strips__row"
                :class="{
                  'fwum-strips__row--page': isPage, 'fwum-strips__row--lane': strip.lane,
                  'fwum-strips__row--next': strip.next,
                }"
              >
                <div
                  v-if="isPage"
                  class="fwum-strips__name"
                  aria-hidden="true"
                >
                  <template v-if="strip.first">{{ strip.name }}</template>
                  <span
                    v-if="strip.vantage"
                    class="fwum-strips__vantage"
                  >{{ laneParts(strip.vantage)[0] }}<span
                    class="fwum-strips__until"
                  >{{ laneParts(strip.vantage)[1] }}</span></span>
                </div>
                <HourStrip v-bind="stripProps(strip)" />
                <!-- uptime ends the strip -->
                <div
                  v-if="strip.uptime"
                  class="fwum-strips__uptime"
                  :class="{
                    'fwum-strips__uptime--lane': strip.lane,
                    'fwum-strips__uptime--muted': strip.uptime.muted,
                  }"
                  :title="strip.uptime.title"
                >
                  <span class="fwum-sr">{{ translate('FeinwerkUptimeMonitor_UiUptime') }}
                    {{ strip.label }}:</span>{{ ' ' }}
                  <span
                    v-if="strip.uptime.muted"
                    class="fwum-strips__figure"
                  >{{ strip.uptime.value }}</span>
                  <strong
                    v-else
                    class="fwum-strips__figure"
                  >{{ strip.uptime.value }}</strong>{{ ' ' }}
                  <!-- one number; how it was measured says the line under the time axis, here only
                       what differs from it or was missed -->
                  <span
                    v-if="ownMeasure(strip)"
                    class="fwum-strips__measured"
                  >{{ ownMeasure(strip) }}</span>
                  <span
                    v-else
                    class="fwum-sr"
                  >{{ strip.uptime.title }}</span>
                </div>
              </div>
            </template>
          </template>
          <!-- the tracker's processing time, in the cells of the strip above; its time axis is
               the page's -->
          <div
            v-if="trackerRow"
            class="fwum-strips__row fwum-strips__row--page fwum-strips__row--tracker"
          >
            <div
              class="fwum-strips__name"
              aria-hidden="true"
            >{{ translate('FeinwerkUptimeMonitor_UiTrackerRow') }}
              <span class="fwum-strips__vantage">{{ trackerRow.what }}</span></div>
            <TrackerStrip
              :timeline="trackerRow.timeline"
              :points="trackerRow.points"
              :checks="!seriesIsProcessing"
              :failed="trackerRow.failed"
              :label="trackerRow.label"
              :language="config.language"
              :timezone="config.timezone || ''"
              :now="tick"
              :narrow="narrow"
              :limit="trackerLimit"
              :limit-line="trackerSlowCells !== ''"
              :hrefs="dayLinks(trackerRow.timeline)"
            />
            <div class="fwum-strips__uptime fwum-strips__uptime--muted">
              <span class="fwum-sr">{{ trackerLabel }}:</span>{{ ' ' }}
              <span class="fwum-strips__figure">{{ trackerMedian }}</span>{{ ' ' }}
              <span class="fwum-strips__measured">{{ trackerMedianLabel }}</span>
              <!-- how long the tracker was above the limit, in the warning colour; the bars stay
                   neutral -->
              <span
                v-if="trackerSlowCells"
                class="fwum-strips__slow"
              >{{ trackerSlowCells }}</span>
            </div>
          </div>
          <!-- how the uptimes above were measured, once: since when, how many checks (a div: a
               card's paragraphs get Matomo's margins) -->
          <div
            v-if="basis.text"
            class="fwum-note fwum-strips__basis"
          >{{ basis.text }}</div>
          <ul
            v-if="isPage"
            class="fwum-legend"
          >
            <li class="is-up">{{ translate('FeinwerkUptimeMonitor_UiReachable') }}</li>
            <li class="is-partial">{{ translate('FeinwerkUptimeMonitor_UiPartlyReachable') }}</li>
            <li class="is-down">{{ translate('FeinwerkUptimeMonitor_UiNotReachable') }}</li>
            <li class="is-none">{{ translate('FeinwerkUptimeMonitor_UiNotMeasured') }}</li>
            <template v-if="trackerRow">
              <li class="is-median">{{ translate('FeinwerkUptimeMonitor_UiLegendTracker') }}</li>
              <li class="is-p95">{{ translate('FeinwerkUptimeMonitor_UiLegendP95',
                                              percent95) }}</li>
              <li
                v-if="trackerSlowCells"
                class="is-limit"
              >{{ translate('FeinwerkUptimeMonitor_UiLegendLimit', trackerLimitText) }}</li>
            </template>
          </ul>
          <!-- a day (or two) in one cell each: why there are no hours -->
          <p
            v-if="hoursGone"
            class="fwum-note"
          >{{ translate('FeinwerkUptimeMonitor_UiHoursGone') }}</p>
        </div>

        <div
          v-if="isPage && !unmeasured"
          class="fwum-table-wrap"
        >
          <!-- narrow: the addresses as the widgets' list -->
          <div
            v-if="narrow"
            class="fwum-narrow-list"
          >
            <template
              v-for="group in groups"
              :key="group.key"
            >
              <!-- the heading names the one certificate of all its addresses -->
              <div class="fwum-group-head">
                <div
                  class="fwum-group-head__name"
                  role="heading"
                  aria-level="3"
                >{{ group.name }}</div>
                <span
                  v-if="group.cert"
                  class="fwum-group-head__cert"
                  :class="`is-${group.cert.level}`"
                >{{ translate('FeinwerkUptimeMonitor_UiCertificateValue', group.cert.text) }}</span>
              </div>
              <!-- the screen shows results from outside, this group has none (a div: a card's
                   paragraphs get Matomo's margins) -->
              <div
                v-if="showOutside && !group.outside && group.rows.length"
                class="fwum-muted fwum-group-note"
              >{{ translate('FeinwerkUptimeMonitor_UiNotCheckedFromOutside') }}</div>
              <SourceBlockedNote
                v-if="group.blocked"
                class="fwum-group-note"
                :note="group.blocked"
                :language="config.language"
              />
              <p
                v-if="!group.rows.length"
                class="fwum-muted"
              >
                {{ group.note }}
                <button
                  v-if="group.key === 'site' && config.isAdmin"
                  type="button"
                  class="btn btn-outline fwum-icon-button"
                  @click="openPanel('')"
                ><span
                  class="icon-edit"
                  aria-hidden="true"
                /> {{ translate('FeinwerkUptimeMonitor_UiEditTargets') }}</button>
                <a
                  v-if="group.key === 'matomo' && config.isSuperUser && !config.embedded"
                  class="fwum-inline-link"
                  :href="adminUrl"
                >{{ translate('FeinwerkUptimeMonitor_UiEditTargets') }}</a>
              </p>
              <TargetList
                v-else
                :rows="group.rows"
                :show-cert="!group.cert"
                :past="!!past"
                :outside="group.outside"
                :measured="hasUptime"
                @edit="openPanel"
                :switch-error="switchError"
                @switch="switchToHttps"
                :settings-url="settingsUrl"
              />
            </template>
          </div>
          <table
            v-else
            class="dataTable fwum-table"
            :class="{ 'fwum-table--outside': showOutside }"
          >
            <!-- the same columns with results from outside; a cell names the side only where the
                 sides disagree -->
            <thead>
              <tr>
                <th
                  scope="col"
                  class="label"
                >{{ translate('FeinwerkUptimeMonitor_UiAddress') }}</th>
                <!-- a past day has no Response column (the latest answer is not that day's); no
                     Uptime column when nothing was measured -->
                <th
                  v-if="!past"
                  scope="col"
                >{{ translate('FeinwerkUptimeMonitor_UiResponse') }}</th>
                <th
                  v-if="hasUptime"
                  scope="col"
                >{{ translate('FeinwerkUptimeMonitor_UiUptime') }}</th>
                <th
                  v-if="hasCerts"
                  scope="col"
                >{{ translate('FeinwerkUptimeMonitor_UiCertificate') }}</th>
              </tr>
            </thead>
            <tbody
              v-for="group in groups"
              :key="group.key"
            >
              <tr class="fwum-group-row">
                <!-- the screen shows results from outside, this group has none: said once -->
                <th
                  :colspan="columnCount"
                  scope="rowgroup"
                >
                  {{ group.name }}
                  <span
                    v-if="showOutside && !group.outside && group.rows.length"
                    class="fwum-group-row__note"
                  >{{ translate('FeinwerkUptimeMonitor_UiNotCheckedFromOutside') }}</span></th>
              </tr>
              <!-- a row of its own, not in the heading: screen readers would read it as every
                   row's header -->
              <tr
                v-if="group.blocked"
                class="fwum-group-blocked"
              >
                <td
                  :colspan="columnCount"
                  class="label"
                >
                  <SourceBlockedNote
                    :note="group.blocked"
                    :language="config.language"
                  />
                </td>
              </tr>
              <tr
                v-if="!group.rows.length"
                class="fwum-group-empty"
              >
                <td
                  :colspan="columnCount"
                  class="label"
                >
                  <span class="fwum-muted">{{ group.note }}</span>
                  <button
                    v-if="group.key === 'site' && config.isAdmin"
                    type="button"
                    class="btn btn-outline fwum-icon-button"
                    @click="openPanel('')"
                  ><span
                    class="icon-edit"
                    aria-hidden="true"
                  /> {{ translate('FeinwerkUptimeMonitor_UiEditTargets') }}</button>
                  <a
                    v-if="group.key === 'matomo' && config.isSuperUser && !config.embedded"
                    class="fwum-inline-link"
                    :href="adminUrl"
                  >{{ translate('FeinwerkUptimeMonitor_UiEditTargets') }}</a>
                </td>
              </tr>
              <template
                v-for="row in group.rows"
                :key="row.key"
              >
                <tr
                  :class="[`is-${past ? row.dayOutcome : row.tone}`,
                           { 'fwum-row--split': !!splitOf(row) }]"
                  :data-fwum-row="row.key"
                >
                  <!-- the address's tooltip on the address only: a tap on the hint's or the
                       refusal's button below it opens no tooltip over the row -->
                  <td class="label">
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
                    <HintLine
                      v-if="row.hint"
                      :row="row"
                      @switch="switchToHttps(row)"
                    />
                    <!-- up through the login host of the settings: named, so a wrong one shows -->
                    <LoginHostLine
                      v-if="row.loginHost"
                      class="fwum-targets__hint"
                      :host="row.loginHost"
                      in-use
                      :settings-url="settingsUrl"
                    />
                    <!-- the outside's marker of a split row stands under its sub-row -->
                    <span
                      v-if="row.blocked && !markerUnderSide(row)"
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
                      @click="openPanel(row.key)"
                    >{{ translate('FeinwerkUptimeMonitor_UiHintChangeAddress') }}</button></span>
                  </td>
                  <template v-if="!showOutside">
                    <td
                      v-if="!past"
                      class="column fwum-targets__text"
                      :title="row.textTitle || undefined"
                    >{{ keepHyphens(row.text) }}</td>
                    <!-- "Not measured" on a past day, as the two-sided cells -->
                    <td
                      v-if="hasUptime"
                      class="column"
                    >{{ uptimeOrNone(row.uptime) }}</td>
                  </template>
                  <!-- a row the sides disagree on keeps its values for its sub-rows below -->
                  <template v-else-if="splitOf(row)">
                    <td
                      v-if="!past"
                      class="column fwum-targets__text"
                    />
                    <td
                      v-if="hasUptime"
                      class="column"
                    />
                  </template>
                  <!-- one line per value where the sides agree; the tooltip names both sides and
                       why the outside cannot check it -->
                  <template v-else>
                    <td
                      v-if="!past"
                      class="column fwum-targets__text"
                      :title="responseTitle(row)"
                    ><span
                      v-for="(line, l) in responseLinesOf(row)"
                      :key="l"
                      class="fwum-line"
                      :class="[line.tone ? `is-${line.tone}` : '',
                               { 'fwum-line--other': line.other }]"
                    >{{ keepHyphens(line.text) }}</span><span
                      v-if="asideOf(row)"
                      class="fwum-sr"
                    >, {{ asideOf(row) }}</span></td>
                    <td
                      v-if="hasUptime"
                      class="column"
                    ><span
                      v-for="(line, l) in uptimeLinesOf(row)"
                      :key="l"
                      class="fwum-line"
                      :class="{ 'fwum-line--other': line.other }"
                    >{{ line.text }}</span></td>
                  </template>
                  <td
                    v-if="hasCerts"
                    class="column fwum-targets__cert"
                    :class="`is-${row.certLevel}`"
                  >{{ row.cert }}</td>
                </tr>
                <!-- one indented sub-row per side, the side that sets the dot first (on a past day
                     the lower uptime): its name, its plain values; a container too large for any
                     server names no side -->
                <tr
                  v-for="(side, n) in splitOf(row) || []"
                  :key="`${row.key}-${side.key}`"
                  class="fwum-subrow"
                  :class="{ 'fwum-subrow--last': n === (splitOf(row) || []).length - 1 }"
                >
                  <!-- the address first, for screen readers; the outside's marker under it -->
                  <td class="label fwum-subrow__side"><span class="fwum-sr">{{
                    row.label }}{{ side.tooLarge ? '' : ', ' }}</span>{{
                    side.tooLarge ? '' : sideName(side) }}<span
                    v-if="markerUnderSide(row) && side.key === 'outside'"
                    class="fwum-targets__hint fwum-targets__marker fwum-subrow__hint"
                  >{{ translate('FeinwerkUptimeMonitor_UiHintSourceBlockedMarker') }}</span></td>
                  <td
                    v-if="!past"
                    class="column fwum-targets__text"
                    :title="responseTitle(row)"
                  ><span
                    v-if="hasWords(side)"
                    class="fwum-line"
                    :class="failureTone(side, row)"
                  >{{ keepHyphens(sideWords(side)) }}</span></td>
                  <td
                    v-if="hasUptime"
                    class="column"
                  >{{ subUptime(side) }}</td>
                  <td
                    v-if="hasCerts"
                    class="column"
                  />
                </tr>
              </template>
            </tbody>
          </table>
        </div>
        <template v-else-if="!isPage && widgetGroup">
          <p
            v-if="!widgetGroup.rows.length"
            class="fwum-muted"
          >{{ widgetGroup.note }}
            <button
              v-if="canAddAddress"
              type="button"
              class="btn btn-outline fwum-icon-button"
              @click="openPanel('')"
            ><span
              class="icon-edit"
              aria-hidden="true"
            /> {{ translate('FeinwerkUptimeMonitor_UiEditTargets') }}</button></p>
          <!-- the widget's figure names a certificate that all addresses share -->
          <TargetList
            v-else
            :rows="widgetRows"
            :show-cert="!widgetGroup.cert"
            :outside="widgetGroup.outside"
            :stopped="!outside"
            :by-uptime="!todaySelected"
            widget
            @edit="openPanel"
            :switch-error="switchError"
            @switch="switchToHttps"
          />
          <!-- what the markers mean, the count line alone: what to do is on the page, one click
               away (the link only where no other line of the widget has it) -->
          <SourceBlockedNote
            v-if="widgetGroup.rows.length && widgetBlocked"
            class="fwum-note"
            :note="widgetBlocked"
            :with-action="false"
            :href="config.embedded || widgetDown || containerNote ? '' : todayPageUrl"
          />
        </template>

        <!-- a registered source of results from outside that delivers none (not set up yet, or
             stopped): admins only (ScreenProps), on the page, never in an embed -->
        <p
          v-if="outsidePaused"
          class="fwum-note fwum-outside-note"
        >
          {{ outsidePausedText }}
          <a
            v-if="config.external && config.external.settingsUrl"
            :href="config.external.settingsUrl"
          >{{ translate('FeinwerkUptimeMonitor_UiOutsideSettings') }}</a>
        </p>

        <!-- the current state's notes show today only; a past day keeps them inside its muted Now
             line -->
        <div
          v-if="notCheckableCount && !past"
          class="fwum-nc"
        >
          <p class="fwum-note">
            {{ notCheckableText }}
            <!-- nothing sent (the server's PHP, Matomo's internet features): no firewall reason
                 and no link, as on the admin page -->
            <button
              v-if="whyAvailable"
              type="button"
              class="fwum-link-button"
              :aria-expanded="whyOpen ? 'true' : 'false'"
              :aria-controls="`${uid}-why`"
              @click="whyOpen = !whyOpen"
            >{{ translate('FeinwerkUptimeMonitor_UiWhy') }}</button>
            <a
              v-if="notCheckableExplained && config.isSuperUser && !config.embedded
                && !config.allowPrivate"
              :href="settingsUrl"
            >{{ translate('FeinwerkUptimeMonitor_UiAllowPrivate') }}</a>
          </p>
          <!-- next to the link "Allow private addresses" the settings sentence would repeat it; a
               container larger than 4 MB has its own reason, without firewall or settings -->
          <p
            v-if="whyAvailable"
            v-show="whyOpen"
            :id="`${uid}-why`"
            class="fwum-note fwum-nc__why"
          >{{ whyText }}</p>
        </div>

        <!-- Matomo's internet features are off, so no check is sent (after the
             line of what cannot be checked: its reason); super users get the opt-in (config
             file only) on the page, not in the widgets -->
        <div
          v-if="config.internetOff && !past"
          class="fwum-internet-note"
        >
          <!-- the server's configuration for super users only -->
          <p class="fwum-note">{{ translate(serverConfigShown
            ? 'FeinwerkUptimeMonitor_UiInternetOff'
            : 'FeinwerkUptimeMonitor_UiInternetOffNeutral') }}</p>
          <!-- the hint ends with the line as the admin page's chip (one form for one line) -->
          <template v-if="serverHintsShown">
            <p class="fwum-note fwum-muted">{{
              translate('FeinwerkUptimeMonitor_UiAdminInternetOffHint') }}</p>
            <CopyChip
              class="fwum-chip"
              :line="internetLine"
            />
          </template>
        </div>

        <!-- the server's PHP cannot send the checks; super users read why (the admin page's lines),
             and on the page what to do -->
        <div
          v-if="phpDisabledShown.length && !past"
          class="fwum-internet-note fwum-php-note"
        >
          <p class="fwum-note">{{ translate('FeinwerkUptimeMonitor_UiAdminPhpDisabled',
                                            phpDisabledShown.join(', ')) }}</p>
          <p
            v-if="serverHintsShown"
            class="fwum-note fwum-muted"
          >{{ translate(curlMissing ? 'FeinwerkUptimeMonitor_UiAdminCurlMissingHint'
            : 'FeinwerkUptimeMonitor_UiAdminPhpDisabledHint') }}</p>
        </div>

        <!-- the website widget: its container counts with Matomo, but the alarm (U02) goes to the
             website, so its admins see why -->
        <p
          v-if="containerNote"
          class="fwum-note fwum-container-note"
        >
          {{ containerNote }}
          <a
            v-if="!config.embedded && !widgetDown"
            :href="todayPageUrl"
          >{{ translate('FeinwerkUptimeMonitor_UiOpenPage') }}</a>
        </p>
        <p
          v-if="!isPage && widgetDown && !config.embedded"
          class="fwum-open-page"
        >
          <a :href="todayPageUrl">{{ translate('FeinwerkUptimeMonitor_UiOpenPage') }}</a>
        </p>
        <OutageList
          v-if="isPage && !(unmeasured && !outageList.length)"
          :outside="showOutside"
          :outages="shownOutages"
          :names="names"
          :past="!!past"
          :language="config.language"
          :timezone="config.timezone || ''"
          :total="outageList.length"
          :total-is-minimum="incidentsMore"
          :day-link="outageDayLink"
          :can-show-more="canShowMore"
          :loading-more="loadingMore"
          :more-error="moreError"
          :narrow="narrow"
          :not-measured="!measuredShares.length"
          :pro-url="proUrl"
          :pro-trial="config.proTrial"
          :offers-clear="serverHintsShown"
          :after-lost-clear="afterLostClear"
          @more="showMoreOutages"
          @cleared="onOutageCleared"
          @gone="onOutageGone"
          @left="onOutageLeft"
        />
      </template>

      <FeedbackBar
        v-if="config.feedback"
        :id-site="config.idSite"
        topic="page"
        :question="translate('FeinwerkUptimeMonitor_FeedbackQuestion_page')"
        :feedback="config.feedback"
      />
      <!-- one notice at a time: not beside the outage list's sentence about Uptime Monitor Pro -->
      <PromoLine
        :promo="proShown ? null : config.promo"
        :dismiss-label="translate('FeinwerkUptimeMonitor_PromoDismiss')"
      />
      <TargetPanel
        v-if="panelOpen"
        :id-site="config.idSite"
        :site-name="config.siteName || ''"
        :notice="panelNotice"
        :edit="panelEdit"
        :found="firstFound"
        :checks="canCheck"
        @close="onPanelClose"
      />
    </template>
    <!-- the kit's card on dashboards: after the widget's whole content, the outages
         too, also while it loads, after a failed load and before the first check; the server sends
         it for widgets only; the page has the tip line. One place on a dashboard: only the widget
         that cardPlace.ts names, decided again when a widget is minimised or restored -->
    <PromoCard
      v-if="cardHere && config.promoCard"
      :card="config.promoCard"
      :dismiss-label="translate('FeinwerkUptimeMonitor_PromoDismiss')"
    />
  </div>
</template>

<script lang="ts">
import { defineComponent, PropType } from 'vue';
import { MatomoUrl, translate } from 'CoreHome';
import {
  api, Period, RECENT_LIMIT, resultsTime,
} from './api';
import {
  AddressRow, Certificate, Incident, LoginOutage, PanelOutcome, ScreenConfig, SeriesPoint,
  State as TargetState, Status, TargetStatus, Timeline, UptimeRow,
} from './types';
import {
  addressTitle, ago, breakParts, calendarDay, causeText, checkCount, checkedJustNow, checksHourly,
  daySpan,
  clockOrDate, dateTime, dayKey, duration,
  errorText, hostOf, hourOf, joined, keepBrackets, keepHyphens, keepUnits, listOf, marks,
  milliseconds, pausedText, percent, sharePercent, shiftDay, sidedStatusOf, splitAfter,
  targetLabels, timeSpan, withNote,
} from './format';
import { stopOf, withStop } from './stops';
import { awaitedOutage, awaitOutage, CRON_HASH } from './links';
import {
  combineTimelines, fewChecks, hourlyChecks, measuredVisible, stripTotals,
} from './timeline';
import { medianOf, placeFailed, placePoints } from './tracker';
import {
  blockedNoteOf, blockedOf, BlockedNote, hintCount, hintOf, httpsOf,
} from './hints';
import {
  aloneDown, aside, combined, keepServer, Line, namedCause, responseLines, serverOnlyDown, Side,
  sideTone, sideWords, SIDES_MARGIN_SECONDS, speaks, split, toneOf, uncounted, uptimeLines,
} from './sides';
import {
  observeNarrow, ROWS_PX, TIGHT_PX, TINY_PX,
} from './narrow';
import { ownsDashboardCard, watchDashboardCard } from './cardPlace';
import { INTERNET_LINE } from './configLines';
import {
  askFirstCheck, firstCheckAsked, firstCheckRuns, LOOK_AGAIN, neverChecked, skipFirstCheck,
} from './firstCheck';
import { NO_ANSWER, SHORT_LIMIT, withinLimit } from './timeLimit';
import {
  groupOf, KIND_ORDER, knownUntil, measuredOutside, measuredShare, onlyFromOutside, OutageRow,
  outageRows, outagesInPeriod, outageTotals,
} from './outages';
import Sparkline from './Sparkline.vue';
import OutageList from './OutageList.vue';
import TargetPanel from './TargetPanel.vue';
import FeedbackBar from './FeedbackBar.vue';
import PromoLine from './PromoLine.vue';
import PromoCard from './PromoCard.vue';
import HourStrip from './HourStrip.vue';
import TrackerStrip from './TrackerStrip.vue';
import TargetList from './TargetList.vue';
import CopyChip from './CopyChip.vue';
import HintLine from './HintLine.vue';
import LoginHostLine from './LoginHostLine.vue';
import SourceBlockedNote from './SourceBlockedNote.vue';

type Row = AddressRow;
/** writes an answer unless a newer load brought it already (taker) */
type Take = <T>(key: string, write: (value: T) => void) => (value: T) => void;

interface State {
  outcome: string;
  text: string;
}

interface Group {
  key: 'matomo' | 'site';
  name: string;
  rows: Row[];
  /** what a group without switched-on addresses says instead of its rows */
  note: string;
  state: State;
  /** the certificate all its addresses share, named once in the heading; else null */
  cert: { text: string; level: string } | null;
  /** its addresses show results from outside (it has some) */
  outside: boolean;
  /** the short reason its addresses cannot be checked, if they share one */
  reason: string;
  /** said once under its heading: its addresses only the outside's second address reached */
  blocked: BlockedNote | null;
}

/** what a check checked, and when; outside: its group shows results from outside too */
interface Checked {
  name: string;
  at: string;
  outside: boolean;
}

/** a part of a past period's "Now" line; slow: above the limit; after: what follows it */
interface NowExtra {
  key: string;
  text: string;
  href?: string;
  title?: string;
  slow?: boolean;
  after?: string;
}

interface AnswerLine {
  key: string;
  /** up, down, partial ...; warn: a past day's finished outages (not red) */
  outcome: string;
  text: string;
  detail: string;
  /** the muted line with the current state under a past day's answer (all fine now) */
  now?: boolean;
  /** the text after the freshness ("checked 4 minutes ago" and the icons, kept as one unit) */
  after?: string;
  /** a past period's "Now" line: how many hints there are, the tracker's last hour */
  extras?: NowExtra[];
  /** a link after the text (no href: the words alone, in an embed), then more text */
  link?: { text: string; href: string; after: string };
}

/** the note "above the limit of 1,000 ms": the words around the limit, and the limit */
interface LimitNote {
  before: string;
  limit: string;
  after: string;
}

interface Figure {
  key: string;
  label: string;
  value: string;
  sub: string;
  level: string;
  /** an uptime figure's measured share (percent); null for the other figures */
  measured: number | null;
  /** an uptime figure's sub is seen, not only heard; its tooltip */
  shown?: boolean;
  title?: string;
  /** the side the uptime is from, where it says so (groupUptimes), else '' */
  side: string;
  /** one more line under it, "above the limit of 1,000 ms", split around the limit (a link) */
  note?: LimitNote | null;
  /** the time sub stands for, as its tooltip ("7:33 PM to 8:33 PM") */
  subTitle?: string;
  /** an uptime figure's sub in a row: without "about one per hour", which its tooltip has */
  brief?: string;
  /** the certificate is that of all addresses: a row leaves its host out */
  shared?: boolean;
}

/**
 * an uptime figure: its text and the number behind it. sub: "measured 97% of the time"; with few
 * checks (counted) "24 checks, about one per hour", with the share only where it matters. shown:
 * sub is seen, else only heard; brief: sub in a widget's row, without the rhythm; title: the
 * tooltip, always with that share, and since when where the measuring began inside the period.
 * missed: the share where it matters, else ''. start: that beginning (ms), else 0; sided: the
 * side's name says it already ("from outside, Nov 24 to 26")
 */
interface Uptime {
  value: string;
  sub: string;
  brief: string;
  shown: boolean;
  counted: boolean;
  title: string;
  level: string;
  measured: number;
  uptime: number;
  missed: string;
  hourly: boolean;
  checks: number;
  start: number;
  sided: boolean;
}

interface Strip {
  key: string;
  name: string;
  /** the strip's name for screen readers and its tooltip: the group, and where it was checked */
  label: string;
  /** with results from outside: "from the Matomo server" or "from outside"; else '' */
  vantage: string;
  /** the group's first strip: the name column names the group */
  first: boolean;
  timeline: Timeline;
  targets: number;
  /**
   * the group's uptime at the end of its strip (page only); muted: the higher of a group's two
   * uptimes (the lower one is bold)
   */
  uptime: (Uptime & { muted?: boolean }) | null;
  /** the thin lane from outside under its group's strip */
  lane: boolean;
  /**
   * it carries the time axis: a widget's strip its own; on the page the last strip the page's one
   * axis with its marks, unless the tracker row under the strips carries it
   */
  axis: boolean;
  /** the first strip of a group after the first one (set apart from the lane above) */
  next: boolean;
}

/** the props a strip passes to HourStrip, typed so that the required cells are known to be there */
interface StripProps {
  cells: Timeline['cells'];
  grain: Timeline['grain'];
  days: string;
  name: string;
  language: string;
  timezone: string;
  targets: number;
  small: boolean;
  lane: boolean;
  axis: boolean;
  marks: boolean;
  narrow: boolean;
  now: number;
  end: string;
  hrefs: string[];
}

/** one side of an address: as checked from the Matomo server or from outside */
interface Vantage {
  outcome: string;
  text: string;
  uptime: string;
  /** a past day's dot: up, partial or none */
  dayOutcome: string;
  /** '' when not current */
  checkedAt: string;
  tooLarge: boolean;
  /** the note of a current result that cannot check the address, else null */
  note: string | null;
  /**
   * a current result for which nothing was sent (the server's PHP, Matomo's internet features, a
   * name only PHP's intl converts): no check. Known also without the note, which only users with
   * admin access read: such a result is the only one that cannot be checked without an error
   */
  sentNothing: boolean;
  /**
   * a current result that cannot be checked for a reason the general one (firewall, private
   * address, password) does not fit: nothing sent, or a file too large to read (its note). An
   * answer with the wrong content and no note is either a container too large whose note this
   * user does not read (ScreenConfig.notes), or an address found on the website that answered
   * with the wrong content before it was ever confirmed: without the notes it counts as an own
   * reason, since it may be the first; with them it is the second and keeps the general reason
   */
  ownReason: boolean;
  /** why the outside cannot check it (its cell's tooltip); '' otherwise */
  title: string;
  /** the server's short reason it sends nothing for it (shortReason); '' */
  reason: string;
}

/** the tracker's processing time under the strips: in whose cells, its values, its names */
interface TrackerRow {
  timeline: Timeline;
  /** each cell's value */
  points: (SeriesPoint | null)[];
  /** the cells in which every check failed */
  failed: boolean[];
  /** "processing time", or "response time of the checks" */
  what: string;
  /** for screen readers */
  label: string;
}

/** what a group has from outside */
interface GroupOutside {
  /** its addresses show the outside's results: one of them has any (also "cannot check it") */
  cells: boolean;
  /** its strip from outside: the outside measured some of the period */
  strip: boolean;
}

/**
 * The server's side of an address it never checks (getStatus serverRefuses) before its first check:
 * not checkable, without a check time (it never counts as a recent check)
 */
const REFUSED: TargetState = {
  outcome: 'not_checkable',
  error: 'blocked',
  note: null,
  httpStatus: null,
  responseMs: null,
  checkedAt: '',
  stale: false,
};

const MATOMO_KINDS = ['ui', 'tracker', 'js'];
/**
 * Why the outside cannot check an address, by its error: the outside's own words where this
 * plugin's would be wrong ("blocked by the settings"), else the cause's
 */
const OUTSIDE_REASONS: Record<string, string> = {
  blocked: 'UiOutsideReasonBlocked',
  http_status: 'UiOutsideReasonProtected',
  content: 'UiOutsideReasonTooLarge',
};
/**
 * A Tag Manager container is a file on the Matomo server: listed and counted with Matomo, not with
 * the website. Its alarm stays the website's (Sentinel U02).
 */
const CONTAINER = 'container';
const ORDER = KIND_ORDER;
/** the answer line names the worst group first, a group without any result last */
const SEVERITY = ['down', 'partial', 'stale', 'not_checkable', 'up', 'none', 'off'];

/**
 * The quiet tool that held the focus before an update, by its label: a new result can move the
 * tools to another answer line, which builds them anew and would drop the focus to the page
 */
const toolFocus = new WeakMap<Element, string>();
/**
 * notes of a result that sent nothing (Outcome::NOTHING_SENT): the server's PHP, Matomo's internet
 * features, a name only PHP's intl converts. Such a result is no check. */
const NOTHING_SENT = ['php_disabled', 'internet_off', 'needs_intl'];
/** notes of a result that cannot be checked for a reason of its own, not a firewall or setting */
const NOT_EXPLAINED = NOTHING_SENT;
const OUTAGES_FIRST = 20;
const OUTAGES_STEP = 50;
const INCIDENT_LIMIT = 100;
const INCIDENT_LIMIT_MAX = 1000;

/** to the middle of a UTC day, just before its noon: the website's day that shows this UTC day */
const NOON = 43199000;
/** results from outside can come this long after their last check (ms): no sign of further ones */
const RESULTS_LATE = 7200000;
/** one empty list for every strip without links */
const NO_LINKS: string[] = [];

export default defineComponent({
  components: {
    Sparkline,
    OutageList,
    TargetPanel,
    FeedbackBar,
    PromoLine,
    PromoCard,
    HourStrip,
    TrackerStrip,
    TargetList,
    CopyChip,
    HintLine,
    LoginHostLine,
    SourceBlockedNote,
  },
  props: {
    config: { type: Object as PropType<ScreenConfig>, required: true },
  },
  data() {
    return {
      loading: true,
      loaded: false,
      failed: false,
      /** the latest load runs for a minute already (ANSWER_LIMIT) */
      slow: false,
      /** how often the data were asked for: only the latest load may say that it failed */
      loads: 0,
      /** the newest load whose data are all there, and the one each answer comes from (taker) */
      shown: 0,
      taken: {} as Record<string, number>,
      /** the outage that can be counted as reachable and the page told already (0: none) */
      outageTold: 0,
      /** "Try again" was used: the focus goes on once the data are there */
      refocus: false,
      /** narrower than a phone: a narrow dashboard column too (is-narrow, the phone rules) */
      narrow: false,
      /** narrower than ROWS_PX: a widget's figures as rows */
      slim: false,
      /** narrower than TIGHT_PX: each side's values under its name (is-tight) */
      tight: false,
      /** narrower than TINY_PX: each strip's uptime under its name (is-tiny) */
      tiny: false,
      /** what screen readers hear about a check: that it runs, then the new freshness */
      announce: '',
      resize: null as ResizeObserver | null,
      checking: false,
      checkNote: '',
      /** why the check asked for at the login host's line did not run, shown there */
      hostNote: '',
      /** what the last "Check now" checked, for a line of its own until new data (sayChecked) */
      ownCheck: null as Checked | null,
      /** the websites (0: Matomo) whose automatic first check runs or comes next */
      firstChecks: [] as number[],
      /** the number of the running automatic first check, 0 without one: a stopped one is over */
      firstRun: 0,
      firstRuns: 0,
      /** how many checks were asked for: a late answer takes away the reason of its own one only */
      checkRuns: 0,
      /** the check (its run) whose result is said once the data of that load are there */
      checkTold: null as {
        from: number, run: number, ids: number[], quiet: boolean, atHost: boolean,
      } | null,
      /** how many automatic first checks brought their results: the open check targets follow */
      firstFound: 0,
      // addresses just changed: "Checking" and no uptime until their check has run
      checkingKeys: [] as string[],
      // a refused "Switch to https": its reason at its row
      switchError: null as { key: string; text: string } | null,
      panelOpen: false,
      /** the address whose change the panel opens with (its key); '' none */
      panelEdit: '',
      whyOpen: false,
      matomo: null as Status | null,
      site: null as Status | null,
      matomoUptimeRows: [] as UptimeRow[],
      siteUptimeRows: [] as UptimeRow[],
      matomoTimeline: null as Timeline | null,
      siteTimeline: null as Timeline | null,
      /** the strips from outside (page, while results from outside come in) */
      matomoOutsideTimeline: null as Timeline | null,
      siteOutsideTimeline: null as Timeline | null,
      /**
       * outages still open now, for "since when" in the answer line and for the one-sided rule
       * (sides.ts aloneDown); while results from outside come in also those ended since yesterday
       */
      openIncidents: [] as Incident[],
      /**
       * the open outages could not be loaded, or their list was cut at the API's limit: nothing
       * reads as one-sided
       */
      openFailed: false,
      /** the request that went first (api.ts outsideFirst) knew results from outside */
      outsideCame: false,
      /** the results from outside (ms, resultsTime) that whatever is asked from now on knows */
      outsideKnown: Date.parse(this.config.external?.resultsAt || '') || 0,
      /** the period's outages as loaded, newest first (the list shows the first ones) */
      incidents: [] as Incident[],
      /** the outage counted as reachable on this date: its row stays in a folded list; 0: none */
      clearedOutage: 0,
      /** the outage the server no longer counts as reachable: a day had passed; 0: none */
      goneOutage: 0,
      /** the API limit per request; "Show more" raises it */
      incidentLimit: INCIDENT_LIMIT,
      /** a request was cut at its limit: the period has more outages */
      incidentsMore: false,
      outagesShown: OUTAGES_FIRST,
      loadingMore: false,
      /** "Show more" was not answered (any other failure shows Matomo's own notification) */
      moreError: '',
      series: [] as SeriesPoint[],
      seriesIsProcessing: true,
      /** the screen's clock: relative times ("checked 3 minutes ago") follow it every minute */
      tick: Date.now(),
      /** when the data came: the measured share counts up to then, also on a page left open */
      dataAt: Date.now(),
      timer: 0,
      uid: `fwum-${Math.random().toString(36).slice(2, 8)}`,
      /** this widget shows the dashboard's one card (cardPlace.ts) */
      cardHere: false,
      /** lets go of the dashboard watch that decides cardHere again (minimise, restore) */
      cardWatch: null as (() => void) | null,
    };
  },
  computed: {
    marks,
    /** of the keys that name a start: a time on a day's page, else a date ("Day") */
    sinceKey(): string {
      return this.period.period === 'day' ? '' : 'Day';
    },
    period(): Period {
      const parsed = MatomoUrl.parsed.value as Record<string, unknown>;
      return {
        period: String(parsed.period || 'day'),
        date: String(parsed.date || 'today'),
      };
    },
    /**
     * The day shown, "2026-11-24" (another period: its date as Matomo has it). "today" and
     * "yesterday" are those of the time the page loaded: left open past midnight, it keeps its day
     */
    shownDay(): string {
      const { date } = this.period;
      const back = ['today', 'yesterday'].indexOf(date);
      return back < 0 ? date : shiftDay(
        dayKey(new Date(this.dataAt).toISOString(), this.config.timezone || ''),
        -back,
      );
    },
    isPage(): boolean {
      return this.config.variant === 'page';
    },
    /**
     * another plugin delivers results checked from outside: shown next to the server's. Asking for
     * the status may have made it fetch them after the page was made, so its answer counts too
     */
    outside(): boolean {
      return !!this.config.external?.active || this.outsideCame
        || !!this.matomo?.outsideActive || !!this.site?.outsideActive;
    },
    /**
     * The source of results from outside stopped: when it last checked an address of the screen
     * (ms); 0 while it delivers, or when it never did. What it measured stays on its days.
     */
    outsideEnd(): number {
      return this.outside ? 0 : Math.max(...[this.matomo, this.site]
        .map((status) => Date.parse(status?.outsideLastAt || '') || 0));
    },
    /** the period's outages and gaps as they are known */
    knownIncidents(): Incident[] {
      return this.outside ? this.incidents : knownUntil(this.incidents, this.outsideEnd);
    },
    /** Matomo's group: its switched-on own addresses (interface first), then the containers */
    matomoTargets(): TargetStatus[] {
      return [
        ...(this.matomo?.targets || []).filter((t) => t.enabled && MATOMO_KINDS.includes(t.kind))
          .sort((a, b) => ORDER.indexOf(a.kind) - ORDER.indexOf(b.kind)),
        ...this.containers.filter((t) => t.enabled)
          .sort((a, b) => a.targetKey.localeCompare(b.targetKey)),
      ];
    },
    /** the website's group: its switched-on addresses and tracking proxy */
    siteTargets(): TargetStatus[] {
      return (this.site?.targets || []).filter((t) => t.enabled && t.kind !== CONTAINER)
        .sort((a, b) => ORDER.indexOf(a.kind) - ORDER.indexOf(b.kind)
          || a.targetKey.localeCompare(b.targetKey));
    },
    /** what Matomo's group has from outside */
    matomoOutside(): GroupOutside {
      return this.outsideOf(this.matomoTargets, [...this.matomoUptimeRows, ...this.siteUptimeRows],
        this.matomoOutsideTimeline);
    },
    siteOutside(): GroupOutside {
      return this.outsideOf(this.siteTargets, this.siteUptimeRows, this.siteOutsideTimeline);
    },
    /**
     * Some group of the screen has results from outside: both sides show; else the screen is as
     * without results from outside
     */
    showOutside(): boolean {
      return (this.showMatomo && this.matomoOutside.cells)
        || (this.showSite && this.siteOutside.cells);
    },
    /** a registered source that delivers none (not set up yet, or stopped): admins, the page */
    outsidePaused(): boolean {
      return this.isPage && !this.config.embedded && !!this.config.external && !this.outside;
    },
    /** ... and when its latest results arrived, where any did */
    outsidePausedText(): string {
      return pausedText(this.config.external?.resultsAt, this.config.language, this.tick);
    },
    showMatomo(): boolean {
      return this.config.variant !== 'site' && !this.config.isAnonymous;
    },
    showSite(): boolean {
      return this.config.variant !== 'matomo';
    },
    canCheck(): boolean {
      // the Matomo widget checks Matomo's own addresses: super users only; while Matomo's internet
      // features are off a check sends nothing either
      const allowed = this.config.variant === 'matomo' ? this.config.isSuperUser : this.config.isAdmin;
      return allowed && !this.config.embedded && !this.config.internetOff;
    },
    /** the server's configuration (settings, PHP functions): super users, never in an embed */
    serverConfigShown(): boolean {
      return !!this.config.isSuperUser && !this.config.embedded;
    },
    /** what the server administrator can do: on the page only, not in widgets */
    serverHintsShown(): boolean {
      return this.serverConfigShown && this.isPage && !this.config.inWidget;
    },
    /**
     * Cron hints: one muted line under the answer while no system cron runs the checks, around its
     * link to the admin page (%1$s ... %2$s). With gaps (an address of the screen without a recent
     * check from the Matomo server) it names the missing cron as the likely reason. Super users on
     * the page (the server sends cron there only), today only as the other current-state notes,
     * never while Matomo's internet features are off (nothing is sent; that line explains). While
     * results from outside count it speaks of the checks from the Matomo server alone.
     */
    cronHint(): { before: string; link: string; after: string } | null {
      const { cron } = this.config;
      if (!cron || cron.active || !this.serverHintsShown || this.config.internetOff
        || !this.todaySelected) {
        return null;
      }
      const stale = this.groups.some((g) => g.rows.some((r) => r.serverOutcome === 'stale'));
      const key = `UiCronPageHint${stale ? 'Stale' : ''}${this.outside ? 'Outside' : ''}`;
      const [before, rest = ''] = translate(`FeinwerkUptimeMonitor_${key}`, '\u0001', '\u0002')
        .split('\u0001');
      const [link, after = ''] = rest.split('\u0002');
      return { before, link, after };
    },
    /** the PHP functions the checks miss, while an address here reads php_disabled */
    phpDisabledShown(): string[] {
      if (!this.serverConfigShown
        || !this.notCheckableRows.some((r) => r.serverNote === 'php_disabled')) {
        return [];
      }
      const names = [...(this.matomo?.disabledPhpFunctions || []),
        ...(this.site?.disabledPhpFunctions || [])];
      return names.filter((name, i) => names.indexOf(name) === i);
    },
    /**
     * Why the target panel finds nothing while Matomo's internet features are off: the internet
     * line, for super users with the setting. While the first check runs: that it brings the
     * website's address, so nobody types it in as another one
     */
    panelNotice(): string {
      if (this.firstChecks.includes(this.config.idSite) && !this.siteTargetCount) {
        return translate('FeinwerkUptimeMonitor_UiFirstCheckLooking');
      }
      if (!this.config.internetOff) {
        return '';
      }
      return translate(this.serverConfigShown ? 'FeinwerkUptimeMonitor_UiInternetOff'
        : 'FeinwerkUptimeMonitor_UiInternetOffNeutral');
    },
    /** those functions are missing because PHP's curl extension is not installed */
    curlMissing(): boolean {
      return !!(this.matomo?.curlExtensionMissing || this.site?.curlExtensionMissing);
    },
    /** the website's Tag Manager containers: shown in the Matomo group */
    containers(): TargetStatus[] {
      return (this.site?.targets || []).filter((t) => t.kind === CONTAINER);
    },
    matomoRows(): Row[] {
      const sides = this.matomoOutside.cells;
      return this.matomoTargets.map((t) => this.row(t,
        t.kind === CONTAINER ? this.siteUptimeRows : this.matomoUptimeRows, sides));
    },
    siteRows(): Row[] {
      const sides = this.siteOutside.cells;
      return this.siteTargets.map((t) => this.row(t, this.siteUptimeRows, sides));
    },
    settingsUrl(): string {
      return `?${MatomoUrl.stringify({
        module: 'CoreAdminHome', action: 'generalSettings',
      })}#/FeinwerkUptimeMonitor`;
    },
    /** Administration > Diagnostic > Uptime Monitor, where super users edit Matomo's addresses */
    adminUrl(): string {
      return `?${MatomoUrl.stringify({
        module: 'FeinwerkUptimeMonitor',
        action: 'admin',
        idSite: String(this.config.idSite),
        period: this.period.period,
        date: this.period.date,
      })}`;
    },
    /** the cron hint's link: straight to the cron row of that page */
    cronUrl(): string {
      return `${this.adminUrl}${CRON_HASH}`;
    },
    /**
     * today's page, from a widget: what is down now with its cause, the notes, hints and questions
     * about it show there only, whatever date the dashboard shows
     */
    todayPageUrl(): string {
      return this.pageUrl('day', 'today');
    },
    /** the website's own targets, on or off (none before a new website's first check run) */
    siteTargetCount(): number {
      return (this.site?.targets || []).filter((t) => t.kind !== CONTAINER).length;
    },
    /** a website without an address (an app) and without one set by hand: no check ever comes */
    noAddress(): boolean {
      return this.showSite && this.config.hasAddress === false && !this.siteTargetCount;
    },
    /** who may gets the one action that changes it, in the website widget too */
    canAddAddress(): boolean {
      return this.noAddress && this.config.isAdmin && !this.config.embedded;
    },
    noAddressText(): string {
      const text = translate('FeinwerkUptimeMonitor_UiNoAddress');
      return this.canAddAddress ? `${text} ${translate('FeinwerkUptimeMonitor_UiNoAddressAdd')}`
        : text;
    },
    /** Matomo's addresses (with the website's containers) exist but every one is switched off */
    matomoAllOff(): boolean {
      const own = [
        ...(this.matomo?.targets || []).filter((t) => MATOMO_KINDS.includes(t.kind)),
        ...this.containers,
      ];
      return own.length > 0 && own.every((t) => !t.enabled);
    },
    /** an address the server never checks is not checkable at once, no first check */
    nothingChecked(): boolean {
      const all = [...(this.matomo?.targets || []), ...(this.site?.targets || [])];
      return all.every((t) => !t.states.local && !t.states.external
        && !(t.enabled && t.serverRefuses));
    },
    /** the groups this screen shows: Matomo (not for anonymous viewers), then the website */
    groups(): Group[] {
      const out: Group[] = [];
      if (this.showMatomo) {
        out.push({
          key: 'matomo',
          name: translate('FeinwerkUptimeMonitor_UiMatomo'),
          rows: this.matomoRows,
          note: this.matomoAllOff ? translate('FeinwerkUptimeMonitor_UiAllOffMatomo')
            : this.firstCheckText(0),
          state: this.groupState(this.matomoRows, this.matomoAllOff, 0),
          cert: this.sharedCert(this.matomoRows),
          outside: this.matomoOutside.cells,
          reason: this.reasonOf(this.matomoRows),
          blocked: this.blockedNote(this.matomoRows),
        });
      }
      if (this.showSite) {
        const note = this.noAddress ? this.noAddressText : this.firstCheckText(this.config.idSite);
        out.push({
          key: 'site',
          name: translate('FeinwerkUptimeMonitor_UiThisWebsite'),
          rows: this.siteRows,
          note: this.siteTargetCount ? translate('FeinwerkUptimeMonitor_UiAllOffSite') : note,
          state: this.noAddress
            ? { outcome: 'none', text: translate('FeinwerkUptimeMonitor_UiNoAddressState') }
            : this.groupState(this.siteRows, this.siteTargetCount > 0, this.config.idSite),
          cert: this.sharedCert(this.siteRows),
          outside: this.siteOutside.cells,
          reason: this.reasonOf(this.siteRows),
          blocked: this.blockedNote(this.siteRows),
        });
      }
      // a group whose answer line names its one reason leaves it out of its cells; with results
      // from outside so does every server cell on the screen whose reason a line names (an answer
      // line, else the count line)
      const named = this.screenReasons(out);
      return out.map((g) => {
        if (this.namesReason(g)) {
          return { ...g, rows: g.rows.map((r) => this.withReasonAbove(r, 'group')) };
        }
        return named.length
          ? { ...g, rows: g.rows.map((r) => this.withReasonAbove(r, 'screen', named)) } : g;
      });
    },
    /**
     * The reason the count line names for every address the server cannot check; '' when an answer
     * line names one (the count line does not repeat it) or they do not share one
     */
    countReason(): string {
      if (this.groups.some((g) => this.namesReason(g))) {
        return '';
      }
      return this.screenReasons(this.groups)[0] || '';
    },
    /** the opt-in's line, as the admin page's chip */
    internetLine(): string {
      return INTERNET_LINE;
    },
    /**
     * One answer for the screen: "Everything reachable" when every group answers; else each
     * group's state, the worst first, with since when and why for an outage. On the page a group
     * with exactly one address down names it: "This website: example.com/shop not reachable since
     * 18:06 (HTTP status 404)".
     */
    answer(): AnswerLine[] {
      const { groups } = this;
      if (!groups.length) {
        return [];
      }
      if (groups.every((g) => g.state.outcome === 'up')) {
        return [{
          key: 'all',
          outcome: 'up',
          text: translate(this.isPage ? 'FeinwerkUptimeMonitor_UiAllReachable'
            : 'FeinwerkUptimeMonitor_UiReachable'),
          detail: '',
        }];
      }
      const lines = [...groups]
        .sort((a, b) => SEVERITY.indexOf(a.state.outcome) - SEVERITY.indexOf(b.state.outcome))
        .map((g) => {
          const down = g.rows.filter((r) => r.outcome === 'down');
          // red from one address on; amber, and it says so, only while nothing but the Matomo
          // server's own view fails (groupState). One is named, on the page and in the website
          // widget beside it, more are counted ("2 of 4 addresses")
          const one = (this.isPage || this.config.variant === 'site') && down.length === 1;
          const state = one
            ? translate(down[0].serverOnlyDown ? 'FeinwerkUptimeMonitor_UiAddressDownFromServer'
              : 'FeinwerkUptimeMonitor_UiAddressDown', down[0].label) : g.state.text;
          return {
            key: g.key,
            outcome: g.state.outcome,
            text: this.isPage
              ? translate('FeinwerkUptimeMonitor_UiAnswerGroup', g.name, state)
              : state,
            // nothing of the group can be checked for one reason: it follows in a few words, where
            // an outage's cause goes
            detail: this.namesReason(g) ? withNote('', g.reason).trim()
              : this.downDetail(g.rows),
          };
        });
      // the worst line first by its own colour (a red one before an amber one), on a tie the
      // groups' order
      return lines.sort((a, b) => SEVERITY.indexOf(a.outcome) - SEVERITY.indexOf(b.outcome));
    },
    /**
     * On a past day or a longer period the answer states that period first, "Nov 24: no outage"
     * (with the measured share below 95 %) or its outages; the current state follows in one muted
     * line (lines). Null today and in the widgets (they show the current state).
     */
    past(): AnswerLine | null {
      if (!this.isPage || this.todaySelected) {
        return null;
      }
      const { language } = this.config;
      const label = this.periodLabel;
      // only the parts inside the period, overlapping outages of several addresses as one
      const outages = outagesInPeriod(this.knownIncidents);
      if (outages.length) {
        const { count, seconds, atLeast } = outageTotals(outages);
        const length = this.outageLength(seconds, atLeast);
        let text = translate('FeinwerkUptimeMonitor_UiPastOutageOne', label, length);
        if (this.incidentsMore) {
          // a cut list: the count is a minimum and the sum is unknown
          text = translate('FeinwerkUptimeMonitor_UiPastOutagesAtLeast', label, String(count));
        } else if (count > 1) {
          text = translate('FeinwerkUptimeMonitor_UiPastOutagesMany', label, String(count), length);
        }
        // the part of that time only the outside saw (a cut list has no sum)
        const only = this.showOutside && !this.incidentsMore ? onlyFromOutside(outages) : 0;
        if (only > 0) {
          text = `${text} ${translate('FeinwerkUptimeMonitor_UiPastOnlyOutside',
            duration(only, language))}`;
        }
        // which addresses, up to three by name (as the admin fold), with the cause when only one
        const keys = outages.map((i) => i.targetKey || '')
          .filter((key, n, all) => all.indexOf(key) === n);
        const causes = outages.map((i) => causeText(i.cause, i.detail))
          .filter((cause, n, all) => all.indexOf(cause) === n);
        const names = keys.length <= 3 ? this.namedOutages(outages) : '';
        return {
          key: 'past',
          // a finished outage is no alarm: the warning colour; a running one leads in red (lines)
          outcome: 'warn',
          text,
          detail: names && causes.length === 1 && causes[0]
            ? withNote(names, causes[0]) : names,
        };
      }
      const shares = this.measuredShares;
      if (!shares.length) {
        // nothing measured is no "no outage"; before the first measurement, the day it starts
        const first = this.firstMeasured;
        if (first !== '' && this.periodEnd > 0 && new Date(first).getTime() >= this.periodEnd) {
          const day = dayKey(first, this.config.timezone || '');
          const today = dayKey(new Date(this.tick).toISOString(), this.config.timezone || '');
          // with the year unless it is today's and the viewed period's (a range's last day; today
          // and yesterday have today's)
          const dated = /(\d{4})-\d{2}-\d{2}$/.exec(this.period.date);
          const viewed = dated ? dated[1] : today.slice(0, 4);
          const mark = '\u0001';
          const [before, after = ''] = translate('FeinwerkUptimeMonitor_UiPastNotMeasuredStart',
            label, mark).split(mark);
          return {
            key: 'past',
            outcome: 'none',
            text: before,
            detail: '',
            link: {
              text: calendarDay(day, language, viewed === today.slice(0, 4) ? viewed : ''),
              href: this.config.embedded ? '' : this.pageUrl('day', day),
              after,
            },
          };
        }
        return {
          key: 'past',
          outcome: 'none',
          text: translate('FeinwerkUptimeMonitor_UiPastNotMeasured', label),
          detail: '',
        };
      }
      const lowest = Math.min(...shares);
      return {
        key: 'past',
        outcome: 'up',
        text: translate('FeinwerkUptimeMonitor_UiPastNoOutage', label),
        detail: this.measuredVisible(lowest)
          ? translate('FeinwerkUptimeMonitor_UiMeasured', sharePercent(lowest, language)) : '',
      };
    },
    /** the viewed period has no measurement at all (its answer line stands alone) */
    unmeasured(): boolean {
      return !!this.past && this.past.outcome === 'none';
    },
    /** the first measured moment of the screen's groups (API getTimeline firstMeasured) */
    firstMeasured(): string {
      const timelines = [
        this.showMatomo ? this.matomoTimeline : null,
        this.showSite ? this.siteTimeline : null,
      ];
      const firsts = timelines.map((t) => (t && t.firstMeasured) || '').filter((t) => t !== '');
      return firsts.length ? firsts.sort()[0] : '';
    },
    /** whether the viewed period reaches now: a past one may hold values measured before */
    reachesNow(): boolean {
      return this.periodEnd === 0 || this.periodEnd > this.tick;
    },
    /** the end of the viewed period (ms): after the strips' last cell; 0 without a strip */
    periodEnd(): number {
      const ends = [this.matomoTimeline, this.siteTimeline]
        .filter((t): t is Timeline => !!t && t.cells.length > 0)
        .map((t) => new Date(t.cells[t.cells.length - 1].time).getTime()
          + (t.grain === 'hour' ? 3600000 : 86400000));
      return ends.length ? Math.max(...ends) : 0;
    },
    /** "Nov 24" for a single day (yesterday too), "In this period" for longer ones */
    periodLabel(): string {
      const today = dayKey(new Date(this.tick).toISOString(), this.config.timezone || '');
      if (this.period.period !== 'day' || !/^\d{4}-\d{2}-\d{2}$/.test(this.shownDay)) {
        return translate('FeinwerkUptimeMonitor_UiInThisPeriod');
      }
      return calendarDay(this.shownDay, this.config.language, today.slice(0, 4));
    },
    /** each group's measured share of the period (percent), for the groups that measured any */
    measuredShares(): number[] {
      const out: number[] = [];
      this.groups.forEach((g) => {
        const matomo = g.key === 'matomo';
        const rows = matomo ? [...this.matomoUptimeRows, ...this.siteUptimeRows]
          : this.siteUptimeRows;
        const uptime = this.uptimeOf(g.rows, rows,
          matomo ? this.matomoTimeline : this.siteTimeline);
        // with results from outside: the side that measured more of the period
        const outside = g.outside ? this.uptimeOf(g.rows, rows,
          matomo ? this.matomoOutsideTimeline : this.siteOutsideTimeline, 'external') : null;
        const measured = Math.max(uptime ? uptime.measured : 0, outside ? outside.measured : 0);
        if (measured > 0) {
          out.push(measured);
        }
      });
      return out;
    },
    /** something is not reachable now: on a past day the full "Now" line leads */
    downNow(): boolean {
      return this.groups.some((g) => g.state.outcome === 'down' || g.state.outcome === 'partial');
    },
    /**
     * The current state of every address of the screen in a few words, for the "Now:" line; one
     * address down is named: "Matomo: Interface not reachable"
     */
    nowState(): string {
      const { groups } = this;
      if (groups.length && groups.every((g) => g.state.outcome === 'up')) {
        return translate('FeinwerkUptimeMonitor_UiAllReachable');
      }
      const rows = groups.flatMap((g) => g.rows);
      const down = rows.filter((r) => r.outcome === 'down');
      if (down.length === 1) {
        return translate(down[0].serverOnlyDown ? 'FeinwerkUptimeMonitor_UiAddressDownFromServer'
          : 'FeinwerkUptimeMonitor_UiAddressDown', this.labels[down[0].key] || down[0].label);
      }
      if (!rows.length) {
        const worst = [...groups]
          .sort((a, b) => SEVERITY.indexOf(a.state.outcome) - SEVERITY.indexOf(b.state.outcome));
        return worst.length ? worst[0].state.text : '';
      }
      return this.groupState(rows, false).text;
    },
    /**
     * The Now line's colour by today's rule: red, amber while everything that is down is so only
     * from the Matomo server
     */
    nowOutcome(): string {
      return this.groups.some((g) => g.state.outcome === 'down') ? 'down' : 'partial';
    },
    /**
     * The answer as shown: today's lines; on a past day, when something is down now, the full
     * "Now" line first (its dot, since when and why, as today's answer line), then that day's
     * answer; else the day first and the current state in one muted "Now:" line. Not checkable, no
     * recent check or not measured are no outage: the day first.
     */
    lines(): AnswerLine[] {
      if (!this.past) {
        return [...this.answer, ...this.checkedLine()];
      }
      const fresh = this.checking || this.freshness !== '';
      const { nowExtras } = this;
      // between the state and the freshness
      const between = nowExtras.map((extra, i) => ({
        ...extra, after: fresh || i < nowExtras.length - 1 ? this.marks.comma : '',
      }));
      if (this.downNow) {
        const rows = this.groups.flatMap((g) => g.rows);
        // one rule with today's lines (nowOutcome)
        return [{
          key: 'now',
          outcome: this.nowOutcome,
          text: translate('FeinwerkUptimeMonitor_UiNow', this.nowState),
          detail: this.downDetail(rows),
        },
        // hints and the tracker's last hour on a muted line of their own, the freshness after them
        ...(nowExtras.length ? [{
          key: 'nowMore', outcome: 'now', text: '', detail: '', now: true, extras: between,
        }] : []),
        ...this.checkedLine(),
        this.past];
      }
      const mark = '\u0001';
      const text = fresh
        ? translate('FeinwerkUptimeMonitor_UiNowChecked', this.nowQuiet, mark)
        : translate('FeinwerkUptimeMonitor_UiNow', this.nowQuiet)
          + (nowExtras.length ? this.marks.comma : '');
      const [before, after = ''] = text.split(mark);
      return [this.past, {
        key: 'now',
        outcome: 'now',
        text: before,
        detail: '',
        now: true,
        after,
        extras: between,
      }, ...this.checkedLine()];
    },
    /**
     * The muted Now line's state. With addresses that cannot be checked now (their line shows today
     * only) they stay in it: "Matomo reachable, 1 address not checkable", "Reachable, 2 addresses
     * not checkable" when every group answers; when nothing can be checked, the state with its
     * short reason. Without them, nowState as before.
     */
    nowQuiet(): string {
      const rows = this.groups.flatMap((g) => g.rows);
      const count = rows.filter((r) => r.outcome === 'not_checkable').length;
      if (!count) {
        return this.nowState;
      }
      if (count === rows.length) {
        const reason = this.reasonOf(rows);
        return reason ? withNote(this.nowState, reason) : this.nowState;
      }
      const shown = this.groups.filter((g) => g.rows.length);
      const up = shown.filter((g) => g.state.outcome === 'up');
      let state = this.nowState;
      if (up.length === shown.length) {
        state = translate('FeinwerkUptimeMonitor_UiReachable');
      } else if (up.length) {
        state = translate('FeinwerkUptimeMonitor_UiGroupReachable',
          listOf(up.map((g) => g.name), this.config.language));
      }
      return count === 1 ? translate('FeinwerkUptimeMonitor_UiNowNotCheckableOne', state)
        : translate('FeinwerkUptimeMonitor_UiNowNotCheckableMany', state, String(count));
    },
    /**
     * The other host the interface's check ended on, for the question under the headline: super
     * users, on the page itself, whatever date it shows (the headline names what is down now)
     */
    askedHost(): string {
      return (this.serverHintsShown && this.matomo?.suggestedLoginHost) || '';
    },
    /**
     * The host the settings name by now, while the interface is down only because its last check
     * did not use it yet; '' again after the next one, whatever it finds: the headline says it then
     */
    pendingHost(): string {
      return (this.serverHintsShown && this.canCheck && this.matomo?.loginHostPending) || '';
    },
    /**
     * the interface counted as not reachable only for the missing login host, and that can be
     * changed: not once it was, or the server refused it
     */
    loginOutage(): LoginOutage | null {
      const outage = (this.serverHintsShown && this.matomo?.loginHostOutage) || null;
      return outage && ![this.clearedOutage, this.goneOutage].includes(outage.idIncident)
        ? outage : null;
    },
    /**
     * The page said nothing about that outage yet, and the list that tells whether it is today's
     * only one is on its way: nothing about it until then, else the whole sentence would stand
     * there first and the link alone a moment later. A list that takes long or fails is not waited
     * for
     */
    loginOutageAwaited(): boolean {
      return this.loading && !this.slow && this.loginOutage?.idIncident !== this.outageTold
        && (this.taken.matomo || 0) > (this.taken.incidents || 0);
    },
    /** from when to when, and where to count it as reachable, around the link there */
    loginOutageWords(): { before: string; link: string; after: string } | null {
      if (!this.loginOutage || this.loginOutageAwaited) {
        return null;
      }
      if (this.earlierToday?.loginHost) {
        // the line above says the rest
        const link = translate('FeinwerkUptimeMonitor_UiLoginHostOutageInList');
        return { before: '', link, after: '' };
      }
      const { start, end } = this.loginOutage;
      const { language, timezone } = this.config;
      const [before, rest = ''] = translate(
        'FeinwerkUptimeMonitor_UiLoginHostOutageSpan',
        timeSpan(start, end, language, timezone || ''),
        '\u0001',
        '\u0002',
      ).split('\u0001');
      const [link, after = ''] = rest.split('\u0002');
      return { before, link, after };
    },
    /** the page of the day on which that outage began */
    loginOutageDay(): string {
      return this.loginOutage
        ? this.pageUrl('day', dayKey(this.loginOutage.start, this.config.timezone || '')) : '';
    },
    /** the answer line that carries the freshness: the first one of a group with results */
    freshnessLine(): number {
      if (this.past) {
        // the "Now" line: first when something is down, else under the day's answer; the last one
        // of its lines
        return this.downNow && !this.nowExtras.length ? 0 : 1;
      }
      const checked = (key: string) => this.groups.some((g) => g.key === key
        && g.rows.some((r) => r.checkedAt !== ''));
      const index = this.answer.findIndex((line) => line.key === 'all' || checked(line.key));
      return Math.max(0, index);
    },
    /** "checked 3 minutes ago" beside the answer: the check that line speaks of */
    freshness(): string {
      if (this.past) {
        return this.freshnessOf(this.downNow
          ? this.groups.filter((g) => g.state.outcome === 'down' || g.state.outcome === 'partial')
          : this.groups);
      }
      const key = this.answer[this.freshnessLine]?.key;
      const own = this.groups.filter((g) => g.key === key);
      return this.freshnessOf(own.length ? own : this.groups);
    },
    /** each address's name without its group ("Interface", "www.example.com") */
    names(): Record<string, string> {
      return targetLabels([...(this.matomo?.targets || []), ...(this.site?.targets || [])]);
    },
    labels(): Record<string, string> {
      const out: Record<string, string> = {};
      (this.matomo?.targets || []).forEach((t) => {
        out[t.targetKey] = translate('FeinwerkUptimeMonitor_UiMatomoTarget', this.names[t.targetKey]);
      });
      (this.site?.targets || []).forEach((t) => {
        // a container is listed with Matomo: named so in the outage list too
        const name = this.names[t.targetKey];
        out[t.targetKey] = t.kind === CONTAINER
          ? translate('FeinwerkUptimeMonitor_UiMatomoTarget', name) : name;
      });
      return out;
    },
    /** uptime Matomo, uptime website, the tracker's processing time, the soonest certificate */
    figures(): Figure[] {
      const out: Figure[] = [];
      // the page shows the uptime of each group at the end of its strip; without a strip here
      const stripped = (key: string) => this.isPage && this.strips.some((s) => s.key === key);
      const matomo = this.showMatomo && !stripped('matomo')
        ? this.groupUptimes(this.matomoRows, [...this.matomoUptimeRows, ...this.siteUptimeRows],
          [this.matomoTimeline, this.matomoOutsideTimeline], this.matomoOutside) : [];
      matomo.forEach((uptime, i) => out.push({
        key: i ? 'matomo-outside' : 'matomo',
        label: translate(this.isPage ? 'FeinwerkUptimeMonitor_UiUptimeMatomo'
          : 'FeinwerkUptimeMonitor_UiUptime'),
        ...uptime,
      }));
      const site = this.showSite && !stripped('site')
        ? this.groupUptimes(this.siteRows, this.siteUptimeRows,
          [this.siteTimeline, this.siteOutsideTimeline], this.siteOutside) : [];
      site.forEach((uptime, i) => out.push({
        key: i ? 'site-outside' : 'site',
        label: translate(this.isPage ? 'FeinwerkUptimeMonitor_UiUptimeWebsite'
          : 'FeinwerkUptimeMonitor_UiUptime'),
        ...uptime,
      }));
      if (this.isPage && this.past) {
        // a past period: the current values are in the "Now" line (nowTracker); the period's own
        // median is at the end of the tracker row, here only without that row
        if (!this.trackerRow && this.trackerMedian) {
          out.push(this.periodTracker);
        }
        return out;
      }
      if (this.trackerTime) {
        out.push({
          key: 'tracker',
          label: translate('FeinwerkUptimeMonitor_UiTrackerProcessing'),
          value: this.trackerTime,
          sub: translate('FeinwerkUptimeMonitor_UiMedianLastHour'),
          level: this.trackerSlow ? 'warning' : '',
          measured: null,
          side: '',
          note: this.trackerSlow ? this.limitNote : null,
          subTitle: this.lastHour,
        });
      } else if (this.isPage) {
        // no tracking in the last hour: the median of the period shown, named as such
        if (this.trackerMedian) {
          out.push(this.periodTracker);
        }
      } else if (this.showMatomo && this.sparkValues.length > 1) {
        // no tracking traffic in the last hour: the endpoint's response times per hour
        out.push({
          key: 'tracker', label: this.sparkLabel, value: '', sub: '', level: '', measured: null, side: '',
        });
      }
      const withCert = this.groups.flatMap((g) => g.rows).filter((r) => r.certDays !== null);
      if (withCert.length) {
        const soonest = withCert.reduce((a, b) => ((b.certDays ?? 0) < (a.certDays ?? 0) ? b : a));
        out.push({
          key: 'cert',
          label: translate('FeinwerkUptimeMonitor_UiCertificate'),
          value: soonest.cert,
          ...this.certFigureSub(withCert, soonest),
          level: soonest.certLevel,
          measured: null,
          side: '',
        });
      }
      return out;
    },
    /** the tracker's median of the period shown, named as such */
    periodTracker(): Figure {
      return {
        key: 'tracker',
        label: this.trackerLabel,
        value: this.trackerMedian,
        sub: this.trackerMedianLabel,
        level: '',
        measured: null,
        side: '',
      };
    },
    /**
     * The page of a past day or period answers for that period: the tracker's last hour is said in
     * its "Now" line, not as a key figure (the certificates are in the table).
     */
    nowTracker(): { text: string; title: string; slow: boolean } | null {
      if (!this.isPage || !this.past || !this.showMatomo || !this.trackerTime) {
        return null;
      }
      const text = translate('FeinwerkUptimeMonitor_UiNowTracker', this.trackerTime);
      const { before, limit, after } = this.limitNote;
      return {
        text: keepUnits(this.trackerSlow ? joined(text, `${before}${limit}${after}`) : text),
        title: this.lastHour,
        slow: this.trackerSlow,
      };
    },
    /**
     * What else is said about now on the page of a past period: the hints under today's addresses
     * (a link to today), the tracker's last hour.
     */
    nowExtras(): NowExtra[] {
      const out: NowExtra[] = [];
      // every hint the page shows today, the outside's too (the admin overview counts only the
      // server's: those ask the owner of the Matomo server); only users with admin access get hints
      const hints = this.isPage && this.past
        ? this.groups.flatMap((g) => g.rows).filter((r) => r.hinted).length : 0;
      if (hints) {
        out.push({
          key: 'hints',
          text: hintCount(hints),
          href: this.config.embedded ? '' : this.pageUrl('day', 'today'),
        });
      }
      if (this.nowTracker) {
        out.push({ key: 'tracker', ...this.nowTracker });
      }
      return out;
    },
    /** the 60 minutes behind the tracker's last hour: "7:33 PM to 8:33 PM" */
    lastHour(): string {
      const processing = this.matomo?.processing;
      if (!processing || !processing.from || !processing.to) {
        return '';
      }
      const clock = (iso: string) => hourOf(iso, this.config.language, this.config.timezone || '');
      return translate('FeinwerkUptimeMonitor_UiTimeSpan', clock(processing.from), clock(processing.to));
    },
    /** the median processing time of real tracking requests in the last hour */
    trackerTime(): string {
      const processing = this.matomo?.processing;
      if (processing && processing.samples > 0 && processing.p50Ms !== null) {
        return milliseconds(processing.p50Ms, this.config.language);
      }
      return '';
    },
    /**
     * The last hour's median is above the super users' limit, as the server judges it (getStatus
     * processing.slow, the rule of Sentinel's check U04). The period's median and the checks'
     * response times are never measured by it.
     */
    trackerSlow(): boolean {
      const processing = this.matomo?.processing;
      return !!processing && processing.slow === true && typeof processing.limitMs === 'number';
    },
    /** the note under a slow tracker figure, split around the limit so it can be a link */
    limitNote(): LimitNote {
      const mark = '\u0001';
      const [before, after = ''] = translate('FeinwerkUptimeMonitor_UiAboveLimit', mark)
        .split(mark);
      const limit = milliseconds(this.matomo?.processing?.limitMs ?? null, this.config.language);
      return { before, limit, after };
    },
    /**
     * How long the tracker was above the limit in the period shown, "12 hours above 1,000 ms":
     * the row's hours the server judges slow (getResponseTimes slow, the rule of the key figure
     * applied to each cell), for longer periods the slow hours of its days (slowHours), so a slow
     * morning counts although the day's median is fine. With days older than 90 days, whose hourly
     * values are gone, the days with a slow hour or median ("on 2 days at times above"). '' when
     * none is, for the checks' response times (the limit is the processing time's) and without the
     * limit.
     */
    trackerSlowCells(): string {
      const ms = this.trackerLimitText;
      if (!this.trackerRow || ms === '') {
        return '';
      }
      const points = this.trackerRow.points.filter((point): point is SeriesPoint => !!point);
      const hourly = this.trackerRow.timeline.grain === 'hour';
      const known = hourly ? [] : points.filter((point) => typeof point.slowHours === 'number');
      // by hours while every day has them, also every day slow by its median (with few requests per
      // hour no hour counts, the day can)
      const byHours = known.length > 0 && known.length === points.length
        && points.every((point) => point.slow !== true || (point.slowHours || 0) > 0);
      const count = byHours ? points.reduce((sum, point) => sum + (point.slowHours || 0), 0)
        : points.filter((point) => point.slow === true || !!point.slowHours).length;
      if (!count) {
        return '';
      }
      // a longer period, the hours of only some of its days known: the days with any slow hour;
      // days slow by their own median are simply "days above"
      const counted = points.filter((point) => point.slow === true || !!point.slowHours);
      const bySlowDays = counted.every((point) => point.slow === true);
      const partly = known.length && !bySlowDays ? 'Partly' : 'Days';
      const unit = hourly || byHours ? 'Hours' : partly;
      const text = count === 1 ? translate(`FeinwerkUptimeMonitor_UiAboveLimit${unit}One`, ms)
        : translate(`FeinwerkUptimeMonitor_UiAboveLimit${unit}Many`, String(count), ms);
      // "above 1,000 ms" stays together, as "12 hours" does
      return keepHyphens(keepUnits(text.replace(` ${ms}`, `\u00a0${ms}`)));
    },
    /** a longer period on the page: an outage's start leads to the page of its day */
    outageDayLink(): ((iso: string) => string) | undefined {
      if (!this.isPage || this.config.embedded || this.period.period === 'day') {
        return undefined;
      }
      const timezone = this.config.timezone || '';
      return (iso) => this.pageUrl('day', dayKey(iso, timezone));
    },
    /** today's date in the website's timezone */
    todayDate(): string {
      return dayKey(new Date(this.tick).toISOString(), this.config.timezone || '');
    },
    /**
     * For a strip the page of each of its days, '' for the days after now and the ones that were
     * not measured. A UTC day leads to the website's day on which its first outage begins (a UTC
     * day holds hours of two of them), else to the day that shows it, the running one at most to
     * the website's today. None for hours, for the one day the page shows, in the small widgets
     * and in an embed. The list of a strip stays the same one until the strip changes: a new one
     * would draw all its cells again.
     */
    dayLinks(): (timeline: Timeline) => string[] {
      const { todayDate } = this;
      const linked = this.isPage && !this.config.embedded && this.period.period !== 'day';
      const lists = new Map<Timeline, string[]>();
      const matomo = [this.matomoTimeline, this.matomoOutsideTimeline];
      const timezone = this.config.timezone || '';
      const outages = outagesInPeriod(this.knownIncidents).map((i) => ({
        group: groupOf(i),
        start: new Date(i.start).getTime(),
        end: i.end === null ? Infinity : new Date(i.end).getTime(),
      })).sort((a, b) => a.start - b.start);
      return (timeline) => {
        if (!linked || timeline.grain !== 'day') {
          return NO_LINKS;
        }
        const known = lists.get(timeline);
        if (known) {
          return known;
        }
        const { cells } = timeline;
        const utc = timeline.days === 'utc';
        const group = matomo.includes(timeline) ? 'matomo' : 'site';
        const links = cells.map((cell, i) => {
          if (cell.state === 'future' || cell.state === 'none') {
            return '';
          }
          const start = new Date(cell.time).getTime();
          const next = i + 1 < cells.length ? cells[i + 1].time : timeline.end || '';
          const stop = next ? new Date(next).getTime() : start + 86400000;
          const outage = !utc || cell.state === 'up' ? undefined
            : outages.find((o) => o.group === group && o.start < stop && o.end >= start);
          const day = outage
            ? dayKey(new Date(Math.max(start, outage.start)).toISOString(), timezone)
            : dayKey(utc ? new Date(start + NOON).toISOString() : cell.time, timezone);
          return this.pageUrl('day', day < todayDate ? day : todayDate);
        });
        lists.set(timeline, links);
        return links;
      };
    },
    /** a day or two whose hourly values are gone: the strip has one cell per day */
    hoursGone(): boolean {
      const timeline = this.trackerRow ? this.trackerRow.timeline
        : this.siteTimeline || this.matomoTimeline;
      return this.isPage && !!timeline && timeline.grain === 'day' && timeline.cells.length <= 2
        && !this.unmeasured;
    },
    /** the limit the tracker row is judged by; null for the checks' response times */
    trackerLimit(): number | null {
      return this.seriesIsProcessing ? this.matomo?.processing?.limitMs ?? null : null;
    },
    trackerLimitText(): string {
      return milliseconds(this.trackerLimit, this.config.language);
    },
    /**
     * a widget shows its figures as rows: in a column narrower than ROWS_PX, and at every width
     * once there are two uptimes, whose words do not fit side by side
     */
    figureRows(): boolean {
      return !this.isPage
        && (this.slim || this.figures.some((figure) => figure.key.endsWith('-outside')));
    },
    /** the rows' order: the uptime, the tracker, the certificate */
    rowFigures(): Figure[] {
      return this.figures;
    },
    /** the tracker row has its sparkline */
    rowSpark(): boolean {
      return this.figures.some((f) => f.key === 'tracker') && this.sparkValues.length > 1;
    },
    sparkValues(): (number | null)[] {
      return this.series.map((p) => p.p50Ms);
    },
    sparkLabel(): string {
      return translate(this.seriesIsProcessing
        ? 'FeinwerkUptimeMonitor_UiResponseTime'
        : 'FeinwerkUptimeMonitor_UiEndpointTime');
    },
    /** the page's row under the strips: in the cells of the strip above it; null without a value */
    trackerRow(): TrackerRow | null {
      const timeline = [this.showSite ? this.siteTimeline : null, this.matomoTimeline]
        .find((t) => !!t && t.cells.length > 0);
      if (!this.isPage || !this.showMatomo || this.unmeasured || !timeline) {
        return null;
      }
      const points = placePoints(timeline, this.series);
      if (!points.some((point) => point !== null)) {
        return null;
      }
      const days = timeline.grain === 'day' ? 'Days' : '';
      return {
        timeline,
        points,
        failed: placeFailed(timeline, this.series),
        what: translate(this.seriesIsProcessing ? 'FeinwerkUptimeMonitor_UiTrackerRowProcessing'
          : 'FeinwerkUptimeMonitor_UiTrackerRowChecks'),
        label: translate(`FeinwerkUptimeMonitor_${
          this.seriesIsProcessing ? 'UiResponseTime' : 'UiEndpointTime'}${days}`),
      };
    },
    /**
     * The median of the period shown: the median of the hours' (days') medians, named as that. No
     * true one is stored for a period (a day's own value is the median of its requests).
     */
    trackerMedian(): string {
      const points = this.trackerRow ? this.trackerRow.points : this.series;
      const values = points.map((point) => (point ? point.p50Ms : null))
        .filter((ms): ms is number => ms !== null);
      return milliseconds(medianOf(values), this.config.language);
    },
    trackerMedianLabel(): string {
      const { period } = this.period;
      // without the row (a past period without any check, no strips) no hours or days are shown
      const shown = this.trackerRow ? 'Shown' : 'Measured';
      if (this.trackerRow && this.trackerRow.timeline.grain === 'day'
        && this.trackerRow.timeline.cells.length === 1) {
        // one day: its own median
        return translate('FeinwerkUptimeMonitor_UiLegendTracker');
      }
      const hours = this.trackerRow ? this.trackerRow.timeline.grain === 'hour' : period === 'day';
      return translate(`FeinwerkUptimeMonitor_UiMedian${hours ? 'Hours' : 'Days'}${shown}`);
    },
    trackerLabel(): string {
      return translate(this.seriesIsProcessing ? 'FeinwerkUptimeMonitor_UiTrackerProcessing'
        : 'FeinwerkUptimeMonitor_UiEndpointTimeFigure');
    },
    /** the screen shows processing times (the note on queued tracking is about them) */
    processingShown(): boolean {
      return this.trackerTime !== ''
        || (this.isPage && this.seriesIsProcessing && this.trackerMedian !== '');
    },
    percent95(): string {
      return percent(95, this.config.language, 0);
    },
    strips(): Strip[] {
      const out: Strip[] = [];
      const add = (
        key: string,
        name: string,
        timelines: [Timeline | null, Timeline | null],
        rows: Row[],
        uptimeRows: UptimeRow[],
        outside: GroupOutside,
      ) => {
        const [local, external] = timelines;
        if (!this.isPage) {
          // a widget's one strip from both sides while the outside measured the group: a cell is up
          // only when every side found every address up (as getTimeline source=all)
          const both = outside.strip && !!local && !!external;
          const timeline = both && local && external ? combineTimelines(local, external) : local;
          if (timeline && timeline.cells.length) {
            out.push({
              key,
              name,
              label: name,
              vantage: '',
              first: true,
              timeline,
              targets: Math.max(1, this.measurableCount(rows, 'local')
                + (both ? this.measurableCount(rows, 'external') : 0)),
              uptime: null,
              lane: false,
              axis: true,
              next: false,
            });
          }
          return;
        }
        // the page with results from outside: the group's strip, named once, and a thin lane from
        // outside right under it only where the outside measured the group, naming its share;
        // screen readers hear the side of each. The lane says its share in short words ("from
        // outside (1 of 2)"), its name for screen readers in full
        type StripSide = [string, Timeline | null, 'local' | 'external', string, string, boolean];
        const sides: StripSide[] = [
          [key, local, 'local', this.showOutside ? translate('FeinwerkUptimeMonitor_UiFromServer') : '',
            '', false],
        ];
        if (this.showOutside && outside.strip) {
          sides.push([`${key}-outside`, external, 'external', this.outsideVantage(rows, external),
            this.outsideVantage(rows, external, true), true]);
        }
        let first = true;
        const start = out.length;
        sides.forEach(([id, timeline, source, vantage, shown, lane]) => {
          if (timeline && timeline.cells.length) {
            out.push({
              key: id,
              name,
              label: joined(name, vantage),
              vantage: lane ? shown : '',
              first,
              timeline,
              targets: this.measurable(rows, source),
              uptime: this.uptimeOf(rows, uptimeRows, timeline, source),
              lane,
              axis: true,
              next: false,
            });
            first = false;
          }
        });
        // of a group's two uptimes the lower one is bold, whichever row it is on, as in the widgets
        // and the table; the other muted; the server's bold on a tie
        const [server, lane] = out.slice(start).map((strip) => strip.uptime);
        if (server && lane) {
          const laneLower = lane.value !== server.value && lane.uptime < server.uptime;
          server.muted = laneLower;
          lane.muted = !laneLower;
        }
      };
      if (this.showMatomo) {
        add('matomo', translate('FeinwerkUptimeMonitor_UiMatomo'),
          [this.matomoTimeline, this.matomoOutsideTimeline],
          this.matomoRows, [...this.matomoUptimeRows, ...this.siteUptimeRows], this.matomoOutside);
      }
      if (this.showSite && !this.noAddress) {
        add('site', translate('FeinwerkUptimeMonitor_UiThisWebsite'),
          [this.siteTimeline, this.siteOutsideTimeline], this.siteRows, this.siteUptimeRows,
          this.siteOutside);
      }
      if (this.isPage) {
        // the page's one time axis with its marks: under the tracker row when there is one, else
        // under the last strip (the last lane); with results from outside each group after the
        // first set apart
        out.forEach((strip, i) => {
          Object.assign(strip, {
            axis: !this.trackerRow && i === out.length - 1,
            next: this.showOutside && i > 0 && strip.first,
          });
        });
      }
      return out;
    },
    /**
     * How the uptimes of the page's strips were measured, said once under their time axis:
     * "Measured since 4:18 AM, 5 checks, about one per hour." Since when only where the measuring
     * began inside the period shown (the first of the strips, without one whose name says it: "from
     * outside, Dec 23 to 25"), the checks only where the Matomo server made few (measuredWords),
     * without the strips that count for themselves (countsApart); where "Check now" made one more
     * for one of the others, "24 to 25 checks". start, most: its start and the highest number, else
     * 0; what is different for one strip stands at its end
     */
    basis(): { start: number; most: number; text: string } {
      const { language } = this.config;
      const all = this.isPage ? this.strips : [];
      const measured = (lane: boolean) => all.filter((s) => s.lane === lane)
        .map((s) => s.uptime).filter((u): u is Uptime => !!u);
      const server = measured(false);
      const starts = [...server, ...measured(true)].filter((u) => !u.sided).map((u) => u.start);
      const start = starts.length && starts.every((t) => t > 0) ? Math.min(...starts) : 0;
      const highest = Math.max(0, ...server.map((u) => u.checks));
      const together = server.filter((u) => !this.countsApart(u, start, highest));
      const counted = together.length > 0 && together.every((u) => u.counted);
      const most = counted ? Math.max(...together.map((u) => u.checks)) : 0;
      let words = '';
      if (counted) {
        const least = Math.min(...together.map((u) => u.checks));
        words = together.every((u) => u.hourly) ? checksHourly(least, language, most)
          : checkCount(least, language, most);
      }
      const since = start
        ? translate(`FeinwerkUptimeMonitor_UiMeasuredSince${this.sinceKey}`,
          this.startText(start)) : '';
      // one sentence; the checks from outside are not counted here, so with them a second one names
      // the side
      const parts = (this.showOutside
        ? [since, words && translate('FeinwerkUptimeMonitor_UiChecksOfServer', words)]
        : [joined(since, words)])
        .filter((part) => part !== '').map(withStop);
      return { start, most, text: parts.join(' ') };
    },
    /** the strips by group, a group's strip and its lane from outside together */
    stripBlocks(): Array<{ key: string; strips: Strip[] }> {
      const out: Array<{ key: string; strips: Strip[] }> = [];
      this.strips.forEach((strip) => {
        const last = out[out.length - 1];
        if (last && !strip.first) {
          last.strips.push(strip);
        } else {
          out.push({ key: strip.key, strips: [strip] });
        }
      });
      return out;
    },
    hasCerts(): boolean {
      return this.groups.some((g) => g.rows.some((r) => r.cert !== ''));
    },
    /** a period without any measurement shows no empty Uptime column */
    hasUptime(): boolean {
      return this.groups.some((g) => g.rows.some((r) => r.uptime !== ''
        || (!!r.outside && r.outside.uptime !== '')));
    },
    /** the same columns with and without results from outside */
    columnCount(): number {
      return 1 + (this.past ? 0 : 1) + (this.hasUptime ? 1 : 0) + (this.hasCerts ? 1 : 0);
    },
    /** the widget's one group */
    widgetGroup(): Group | null {
      return this.groups.length ? this.groups[0] : null;
    },
    /** the selected period is the single day of today, in the website's timezone */
    todaySelected(): boolean {
      return this.period.period === 'day'
        && this.shownDay === dayKey(new Date(this.tick).toISOString(), this.config.timezone || '');
    },
    /** the quiet icons: admins of the website, not in an embed */
    showTools(): boolean {
      return this.isPage && this.config.isAdmin && !this.config.embedded;
    },
    checkLabel(): string {
      return translate(this.checking ? 'FeinwerkUptimeMonitor_UiChecking'
        : 'FeinwerkUptimeMonitor_UiCheckNow');
    },
    /** the website widget: which of the website's containers are down (they count with Matomo) */
    containerNote(): string {
      // anonymous viewers never see a container: it belongs to Matomo's group
      if (this.config.variant !== 'site' || this.config.isAnonymous) {
        return '';
      }
      // the containers as Matomo's group lists them: their state from both sides (row())
      const keys = this.containers.filter((t) => t.enabled).map((t) => t.targetKey);
      const failing = this.matomoRows.filter((r) => keys.includes(r.key) && r.outcome === 'down');
      if (!failing.length) {
        return '';
      }
      const names = listOf(failing.map((r) => r.label), this.config.language);
      // every one of them only from the Matomo server, while the outside reaches it (one rule with
      // the rows, sides.ts serverOnlyDown)
      const side = this.outside && failing.every((r) => r.serverOnlyDown) ? 'FromServer' : '';
      return translate(`FeinwerkUptimeMonitor_UiContainerDown${failing.length === 1 ? 'One' : 'Many'}${
        side}`, names);
    },
    widgetDown(): boolean {
      return !!this.widgetGroup && this.widgetGroup.rows.some((r) => r.outcome === 'down');
    },
    /** a widget with an outage lists only the failing addresses */
    widgetRows(): Row[] {
      return this.listedOf(this.widgetGroup);
    },
    /** the widget's count of the listed addresses only the outside's second address reached */
    widgetBlocked(): BlockedNote | null {
      return this.blockedNote(this.widgetRows);
    },
    notCheckableRows(): Row[] {
      const rows = this.isPage ? this.groups.flatMap((g) => g.rows) : this.widgetRows;
      return rows.filter((r) => r.outcome === 'not_checkable');
    },
    notCheckableCount(): number {
      return this.notCheckableRows.length;
    },
    /** addresses this server cannot reach (firewall, private address, password): general reason */
    notCheckableUnreached(): boolean {
      return this.notCheckableRows.some((r) => !r.tooLarge);
    },
    /** Tag Manager containers larger than the 4 MB the check reads: their own reason */
    notCheckableTooLarge(): boolean {
      return this.notCheckableRows.some((r) => r.tooLarge);
    },
    /**
     * the general reasons (firewall, private address, password) and the link to allow private
     * addresses fit: not for a container too large, nor where nothing was sent (the server's PHP,
     * Matomo's internet features: the admin page and the internet line say why), nor for a name
     * that needs PHP's intl (its own reason); users without the notes get no general reason for
     * these either (serverOwnReason)
     */
    notCheckableExplained(): boolean {
      return this.notCheckableRows.some((r) => !r.tooLarge && !r.serverOwnReason
        && !NOT_EXPLAINED.includes(r.serverNote || ''));
    },
    /** a name only PHP's intl converts safely, on a server without it: its own reason */
    notCheckableNeedsIntl(): boolean {
      return this.notCheckableRows.some((r) => r.serverNote === 'needs_intl');
    },
    /** a reason to show under "Why?" */
    whyAvailable(): boolean {
      return this.notCheckableExplained || this.notCheckableTooLarge || this.notCheckableNeedsIntl;
    },
    /** of those this server cannot reach, the ones the outside cannot check either */
    notCheckableOutsideToo(): Row[] {
      return this.notCheckableRows.filter((r) => !r.tooLarge && !!r.outside
        && r.outside.outcome === 'not_checkable');
    },
    /** no side can check any of them (the answer line says so too) */
    notCheckableEither(): boolean {
      const unreached = this.notCheckableRows.filter((r) => !r.tooLarge);
      return unreached.length > 0 && this.notCheckableOutsideToo.length === unreached.length;
    },
    /** "Why?": the reasons of the addresses that cannot be checked, each once */
    whyText(): string {
      const parts: string[] = [];
      if (this.notCheckableExplained) {
        parts.push(translate('FeinwerkUptimeMonitor_UiNotCheckableHelp'));
        // next to the link "Allow private addresses" this sentence would repeat it
        if (!(this.config.isSuperUser && !this.config.embedded) && !this.config.allowPrivate) {
          parts.push(translate('FeinwerkUptimeMonitor_UiNotCheckableSettings'));
        }
        // the outside's reasons for those it cannot check either
        if (this.notCheckableOutsideToo.length) {
          parts.push(translate('FeinwerkUptimeMonitor_UiNotCheckableOutsideHelp'));
        }
      }
      if (this.notCheckableTooLarge) {
        parts.push(translate('FeinwerkUptimeMonitor_UiNotCheckableTooLarge'));
      }
      if (this.notCheckableNeedsIntl) {
        parts.push(translate('FeinwerkUptimeMonitor_UiNotCheckableNeedsIntl'));
        // what the server administrator can do
        if (this.serverHintsShown) {
          parts.push(translate('FeinwerkUptimeMonitor_UiNotCheckableNeedsIntlHint'));
        }
      }
      // "4 MB" stays together
      return keepUnits(parts.join(' '));
    },
    /**
     * Only too large containers, which no server could check: without "from this server"; while
     * results from outside show, "from the Matomo server"
     */
    notCheckableText(): string {
      // with results from outside, the one cause of them all, once
      const reason = this.countReason;
      if (reason) {
        return this.notCheckableCount === 1
          ? translate('FeinwerkUptimeMonitor_UiNotCheckableOneFromServerCause', reason)
          : translate('FeinwerkUptimeMonitor_UiNotCheckableManyFromServerCause',
            String(this.notCheckableCount), reason);
      }
      const anywhere = !this.notCheckableUnreached;
      // no side can check them: both named, as in the answer line
      const side = this.showOutside ? 'FromServer' : '';
      let keys = [`UiNotCheckableOne${side}`, `UiNotCheckableMany${side}`];
      if (anywhere) {
        keys = ['UiCannotCheckOne', 'UiCannotCheckMany'];
      } else if (this.notCheckableEither) {
        keys = ['UiCannotCheckEitherOne', 'UiCannotCheckEitherMany'];
      }
      return this.notCheckableCount === 1
        ? translate(`FeinwerkUptimeMonitor_${keys[0]}`)
        : translate(`FeinwerkUptimeMonitor_${keys[1]}`, String(this.notCheckableCount));
    },
    /**
     * Today: the outages that ended earlier, "Earlier today: 1 outage, 12 min (3:20 AM,
     * www.example.com)", the time of a single one leading to its row, the count of several (lead,
     * link) to the outage list; loginHost: the only one is that of the missing login host, and all
     * of it was today, so this line tells it instead of a second one (the link under it leads to
     * the row, not the time too); null without any, on a past day and in the widgets
     */
    earlierToday(): {
      text: string; time: string; key: string; names: string; lead: string; link: string;
      loginHost: boolean;
    } | null {
      if (!this.isPage || !this.todaySelected) {
        return null;
      }
      const rows = this.outageList.filter((row) => row.type === 'outage' && !row.open);
      if (!rows.length) {
        return null;
      }
      const { language } = this.config;
      const label = translate('FeinwerkUptimeMonitor_UiEarlierToday');
      const incidents = rows.flatMap((row) => row.incidents);
      const { count, seconds, atLeast } = outageTotals(incidents);
      const length = this.outageLength(seconds, atLeast);
      let text = translate('FeinwerkUptimeMonitor_UiPastOutageOne', label, length);
      if (this.incidentsMore) {
        text = translate('FeinwerkUptimeMonitor_UiPastOutagesAtLeast', label, String(count));
      } else if (count > 1) {
        text = translate('FeinwerkUptimeMonitor_UiPastOutagesMany', label, String(count), length);
      }
      const single = rows.length === 1 && count === 1;
      const keys = incidents.map((i) => i.targetKey || '')
        .filter((key, n, all) => all.indexOf(key) === n);
      // several: the words after "Earlier today:" lead to today's newest of them in the list (the
      // label and colon stay text)
      const [lead, link] = single ? ['', ''] : splitAfter(text, label);
      const [first] = incidents;
      return {
        loginHost: incidents.length === 1 && !this.incidentsMore
          && first.idIncident === this.loginOutage?.idIncident
          && first.startInPeriod === first.start,
        text,
        lead,
        link,
        time: single ? keepUnits(clockOrDate(rows[0].start, language, this.config.timezone || '',
          this.tick)) : '',
        key: rows[0].key,
        names: keys.length <= 3 ? this.namedOutages(incidents) : '',
      };
    },
    /** the outage list's rows, overlapping outages of one group as one */
    outageList(): OutageRow[] {
      return outageRows(this.knownIncidents, !!this.past);
    },
    shownOutages(): OutageRow[] {
      // with a cut request, only the first `limit` of the merged list are surely the newest
      const cap = this.incidentsMore ? Math.min(this.outagesShown, this.incidentLimit)
        : this.outagesShown;
      // never folded: the row with the button that counts it as reachable, and after the click too
      return this.outageList.filter((row, n) => n < cap
        || (this.serverHintsShown && row.clearable > 0)
        || row.incidents.some((i) => i.idIncident === this.clearedOutage));
    },
    /** for the one sentence about Uptime Monitor Pro under the newest gap; '' none */
    proUrl(): string {
      return this.outside ? '' : this.config.proUrl || '';
    },
    /** the outage list shows that sentence */
    proShown(): boolean {
      return this.isPage && this.proUrl !== '' && this.shownOutages.some((row) => row.type === 'gap');
    },
    canShowMore(): boolean {
      // more of the loaded list, or a larger request; at the API's limit a cut list ends here
      const moreLoaded = this.shownOutages.length < this.outageList.length
        && !(this.incidentsMore && this.outagesShown >= this.incidentLimit
          && this.incidentLimit >= INCIDENT_LIMIT_MAX);
      return moreLoaded || (this.incidentsMore && this.incidentLimit < INCIDENT_LIMIT_MAX);
    },
  },
  watch: {
    /**
     * told once, that outage stays told while the data load anew; not while the page shows only
     * that its data could not be loaded
     */
    loginOutageWords(words) {
      if (words && this.loginOutage && !this.failed) {
        this.outageTold = this.loginOutage.idIncident;
      }
    },
    period(now: Period, before: Period) {
      if (now.period === before.period && now.date === before.date) {
        // something else of the page's address, such as a popover: these data stay
        return;
      }
      this.outagesShown = OUTAGES_FIRST;
      this.incidentLimit = INCIDENT_LIMIT;
      this.clearedOutage = 0;
      // Matomo aborts what runs when the date changes, and an aborted request may never answer
      this.stopFirstChecks();
      if (this.loaded) {
        this.load();
      } else {
        // in place of the first load, so the first check follows this one
        this.start();
      }
    },
  },
  mounted() {
    api.screenMade(this.outsideKnown);
    this.start();
    // the page and the widgets follow their own width, not the screen's: Matomo's default dashboard
    // has three columns, about 370 px each (the big widget looked broken there)
    if (this.$el instanceof HTMLElement) {
      this.resize = observeNarrow(this.$el, (narrow, width) => {
        this.narrow = narrow;
        this.slim = width < ROWS_PX;
        this.tiny = width < TINY_PX;
        this.tight = width < TIGHT_PX;
      });
      this.cardHere = ownsDashboardCard(this.$el);
      // a widget minimised or restored, added or removed: every widget decides again, so the
      // card moves to the new owner and there is never a second one
      this.cardWatch = watchDashboardCard(this.$el, (owns) => {
        this.cardHere = owns;
      });
    }
    this.timer = window.setInterval(() => {
      // Matomo 5's dashboard reload replaces a widget's HTML without unmounting the app
      if (!(this.$el as HTMLElement | undefined)?.isConnected) {
        window.clearInterval(this.timer);
        return;
      }
      this.tick = Date.now();
    }, 60000);
  },
  beforeUpdate() {
    const root = this.$el as Element;
    const active = document.activeElement;
    toolFocus.set(root, active && active.classList.contains('fwum-tool') && root.contains(active)
      ? active.getAttribute('aria-label') || '' : '');
  },
  updated() {
    const root = this.$el as Element;
    const label = toolFocus.get(root);
    if (label && (!document.activeElement || document.activeElement === document.body)) {
      const again = Array.from(root.querySelectorAll<HTMLElement>('.fwum-tool'))
        .find((tool) => tool.getAttribute('aria-label') === label);
      if (again) {
        again.focus();
      }
    }
  },
  beforeUnmount() {
    this.stopFirstChecks();
    window.clearInterval(this.timer);
    if (this.resize) {
      this.resize.disconnect();
    }
    if (this.cardWatch) {
      this.cardWatch();
    }
  },
  methods: {
    translate,
    breakParts,
    keepHyphens,
    sideWords,
    stopOf,
    /**
     * Why the server sends nothing for an address, in a few words. The server's configuration for
     * super users only, never in an embed: everyone else reads that the checks are switched off,
     * and nothing about PHP. A name that needs intl: for everyone who reads the note (admins of
     * the website, super users for Matomo's own addresses), as its reason behind "Why?" is.
     */
    shortReason(note: string | null): string {
      if (note === 'needs_intl') {
        return translate('FeinwerkUptimeMonitor_UiShortCauseNeedsIntl');
      }
      if (note === 'internet_off') {
        return translate(this.serverConfigShown ? 'FeinwerkUptimeMonitor_UiShortCauseInternetOff'
          : 'FeinwerkUptimeMonitor_UiShortCauseChecksOff');
      }
      if (note === 'php_disabled' && this.serverConfigShown) {
        return translate('FeinwerkUptimeMonitor_UiShortCausePhpDisabled');
      }
      return '';
    },
    /**
     * The one short reason that every address of rows that cannot be checked shares; '' when they
     * differ, one has none (a firewall, a container too large) or the outside cannot check it
     * either (the line then names both sides)
     */
    reasonOf(rows: Row[]): string {
      const reasons = rows.filter((r) => r.outcome === 'not_checkable')
        .map((r) => (r.outside && r.outside.outcome === 'not_checkable' ? '' : r.server.reason || ''));
      return reasons.length && reasons.every((r) => r !== '' && r === reasons[0]) ? reasons[0] : '';
    },
    /** the group's answer line names the one reason nothing of it can be checked */
    namesReason(group: Group): boolean {
      return group.state.outcome === 'not_checkable' && group.reason !== '';
    },
    /**
     * With results from outside, the short reasons a line on the screen names, so that the server's
     * cells with one of them leave it out: each answer line's, else the count line's, the one
     * reason every address it counts shares (reasonOf). None on a past day (no count line, no
     * Response cells) and without results from outside (each cell names its own)
     */
    screenReasons(groups: Group[]): string[] {
      // a past day as past() has it, without reading it: its answer reads the groups
      const pastDay = this.isPage && !this.todaySelected;
      if (!this.showOutside || pastDay) {
        return [];
      }
      const answered = groups.filter((g) => this.namesReason(g)).map((g) => g.reason);
      if (answered.length) {
        return answered.filter((r, i) => answered.indexOf(r) === i);
      }
      const rows = this.isPage ? groups.flatMap((g) => g.rows) : this.listedOf(groups[0] || null);
      const counted = this.reasonOf(rows);
      return counted ? [counted] : [];
    },
    /** the addresses a widget lists of its group: only the failing ones while one is down */
    listedOf(group: Group | null): Row[] {
      if (!group) {
        return [];
      }
      const down = group.rows.filter((r) => r.outcome === 'down');
      return down.length ? down : group.rows;
    },
    /**
     * An address of a group whose answer line names its reason (namesReason, 'group') says only
     * "Not checkable"; its words with the reason become the cell's tooltip. 'screen' (another
     * group's answer line or the count line names the reason): a server that cannot check the
     * address for one of those reasons says "Not checkable from the Matomo server" in one line and
     * "Not checkable" on its side line, also where the outside reaches it, the reason in the
     * tooltip. The reason stays on the server's side for the past day's Now line (reasonOf).
     */
    withReasonAbove(row: Row, where: 'group' | 'screen', reasons: string[] = []): Row {
      const cannot = where === 'group' ? row.outcome === 'not_checkable'
        : row.server.outcome === 'not_checkable' && reasons.includes(row.server.reason || '');
      if (!cannot || !row.server.reason) {
        return row;
      }
      const server: Side = { ...row.server, reasonAbove: where };
      if (row.outcome !== 'not_checkable') {
        // the outside reaches it: the row's own words are the outside's, the server's side line
        // leaves the reason to the line that names it
        return { ...row, server, textTitle: namedCause(row.server) };
      }
      return {
        ...row,
        server,
        text: this.showOutside ? responseLines(server, row.outside)[0].text
          : translate('FeinwerkUptimeMonitor_UiNotCheckableShort'),
        textTitle: row.text,
      };
    },
    measuredVisible,
    /**
     * How much of a period was measured, beside its uptime: the share, seen where it matters; with
     * few checks (timeline.ts fewChecks) how many there were instead, always seen, with "about one
     * per hour" where that is sure and the share where it matters. checks 0: not known. measured:
     * the share since the measuring began; since: that beginning for the tooltip, '' where it lies
     * before the period
     */
    measuredWords(measured: number, since = '', seconds = 0, checks = 0, targets = 1):
      Pick<Uptime, 'sub' | 'brief' | 'shown' | 'counted' | 'title' | 'missed' | 'hourly' | 'checks'> {
      const { language } = this.config;
      const words = (share: number) => translate('FeinwerkUptimeMonitor_UiMeasured',
        sharePercent(share, language));
      const matters = this.measuredVisible(measured);
      const missed = matters ? words(measured) : '';
      if (!fewChecks(seconds, targets, checks)) {
        return {
          sub: words(measured),
          brief: words(measured),
          shown: matters,
          counted: false,
          title: joined(words(measured), since),
          missed,
          hourly: false,
          checks,
        };
      }
      const hourly = !matters && hourlyChecks(seconds, targets, checks);
      const number = checkCount(checks, language);
      const count = hourly ? checksHourly(checks, language) : number;
      return {
        sub: matters ? joined(count, missed) : count,
        brief: matters ? joined(number, missed) : number,
        shown: true,
        counted: true,
        title: joined(count, words(measured), since),
        missed,
        hourly,
        checks,
      };
    },
    /** a start inside the period shown: the time of a single day, else its date */
    startText(start: number): string {
      const iso = new Date(start).toISOString();
      const { language, timezone } = this.config;
      return this.period.period === 'day' ? keepUnits(hourOf(iso, language, timezone || ''))
        : calendarDay(dayKey(iso, timezone || ''), language, this.todayDate.slice(0, 4));
    },
    /** "since 4:18 AM", "since Dec 20" (before a date some languages have an article) */
    sinceText(start: number): string {
      return translate(`FeinwerkUptimeMonitor_UiSince${this.sinceKey}`, this.startText(start));
    },
    /**
     * A strip that began at least an hour after the first one (on another day, where the line under
     * the time axis names the day): it says since when itself, unless its name does
     */
    startsLater(uptime: Uptime, start: number): boolean {
      return !uptime.sided && uptime.start > 0 && uptime.start - start >= 3600000
        && !(start && this.startText(uptime.start) === this.startText(start));
    },
    /** it also counts its checks itself, as one that had less than half as many as another */
    countsApart(uptime: Uptime, start: number, highest: number): boolean {
      return this.startsLater(uptime, start) || (uptime.counted && uptime.checks * 2 < highest);
    },
    /**
     * What a strip's end says besides its uptime: only what the line under the time axis does not
     * (basis): a start of its own at least an hour later (on another day, where the line names the
     * day), checks counted for this strip alone, and the measured share where time was missed after
     * the start. '' else (the tooltip and screen readers have the number of checks and the share)
     */
    ownMeasure(strip: Strip): string {
      const { uptime } = strip;
      if (!uptime) {
        return '';
      }
      const parts: string[] = [];
      const { start, most } = this.basis;
      if (this.startsLater(uptime, start)) {
        parts.push(this.sinceText(uptime.start));
      }
      if (uptime.counted && (!most || this.countsApart(uptime, start, most))) {
        // the number alone: the rhythm is the runs', which the line names
        parts.push(checkCount(uptime.checks, this.config.language));
      }
      if (uptime.missed) {
        parts.push(uptime.missed);
      }
      return joined(...parts);
    },
    /**
     * The question stands under the headline that says that the interface is down: Matomo's, or a
     * past day's "Now" line with what belongs to it (its muted second line, where it has one)
     */
    asksHere(line: AnswerLine): boolean {
      return line.key === 'matomo'
        || line.key === (this.downNow && this.nowExtras.length ? 'nowMore' : 'now');
    },
    /** the certificate all rows share (same days and level), else null */
    sharedCert(rows: Row[]): { text: string; level: string } | null {
      const first = rows[0];
      if (!first || first.certDays === null) {
        return null;
      }
      const same = rows.every((r) => r.certDays === first.certDays
        && r.certLevel === first.certLevel);
      return same ? { text: first.cert, level: first.certLevel } : null;
    },
    /** all that a load (run) shows, asked for at once; resolves when it is there */
    askAll(run: number, period: Period): Promise<unknown> {
      const { idSite } = this.config;
      const take = this.taker(run);
      const requests: Promise<unknown>[] = [];
      const open: Promise<Incident[]>[] = [];
      // without the outages open now nothing reads as one-sided (fail closed)
      let openFailed = false;
      const noneOpen = () => {
        openFailed = true;
        return [] as Incident[];
      };
      // with results from outside also the outages ended since yesterday (the one-sided rule); a
      // list cut at the limit is not known either. Without a source the request for the outages
      // open now, as before
      const current = (id: number, timezoneOf: number) => (this.outside
        ? api.recentIncidents(id, timezoneOf).then((list) => {
          if (list.length >= RECENT_LIMIT) {
            openFailed = true;
          }
          return list;
        })
        : api.openIncidents(id, timezoneOf)).catch(noneOpen);
      const uptimes: Promise<UptimeRow[]>[] = [];
      const uptimeRows = (id: number, timezoneOf = 0) => {
        const rows = api.uptime(id, period, timezoneOf);
        uptimes.push(rows);
        return rows;
      };
      // a group's strip from outside; none (null) where that was not measured
      const lane = (group: 'matomo' | 'site', measured = true) => {
        const strip: Promise<Timeline | null> = measured
          ? api.timeline(idSite, period, group === 'site' ? 'website' : group, 'external')
          : Promise.resolve(null);
        return strip.catch(() => null).then(take(`${group}Outside`, (t) => {
          this[group === 'site' ? 'siteOutsideTimeline' : 'matomoOutsideTimeline'] = t;
        }));
      };
      if (this.showMatomo) {
        requests.push(api.status(0).then(take('matomo', (s) => { this.matomo = s; })));
        requests.push(uptimeRows(0, idSite)
          .then(take('matomoUptime', (r) => { this.matomoUptimeRows = r; })));
        requests.push(this.loadSeries(period, take));
        // the strip is an addition: without it the page still answers
        requests.push(api.timeline(idSite, period, 'matomo').catch(() => null)
          .then(take('matomoTimeline', (t) => { this.matomoTimeline = t; })));
        // the widgets too, for their strip and uptime from both sides
        if (this.outside) {
          requests.push(lane('matomo'));
        }
        open.push(current(0, idSite));
      }
      // the website's targets also for the Matomo widget: its containers belong to Matomo's group
      if (this.showSite) {
        requests.push(api.status(idSite).then(take('site', (s) => { this.site = s; })));
        requests.push(uptimeRows(idSite)
          .then(take('siteUptime', (r) => { this.siteUptimeRows = r; })));
        open.push(current(idSite, 0));
      } else if (this.showMatomo && idSite > 0) {
        // the Matomo widget: the website's containers are an addition, a failure leaves the rest
        requests.push(api.status(idSite).then(take('site', (s) => { this.site = s; }))
          .catch(() => undefined));
        requests.push(uptimeRows(idSite)
          .then(take('siteUptime', (r) => { this.siteUptimeRows = r; })).catch(() => undefined));
        open.push(current(idSite, 0));
      }
      if (this.showSite) {
        requests.push(api.timeline(idSite, period, 'website').catch(() => null)
          .then(take('siteTimeline', (t) => { this.siteTimeline = t; })));
        if (this.outside) {
          requests.push(lane('site'));
        }
      }
      if (!this.outside) {
        // no source now: what one measured in the period before it stopped, and nothing is asked
        // for where none did
        const groups = [...(this.showMatomo ? ['matomo' as const] : []),
          ...(this.showSite ? ['site' as const] : [])];
        requests.push(Promise.all(uptimes).catch(() => []).then((lists) => Promise.all(groups
          .map((group) => lane(group, lists.some((rows) => rows
            .some((r) => measuredOutside(r, group))))))));
      }
      requests.push(Promise.all(open).then(take('open', (lists) => {
        this.openIncidents = ([] as Incident[]).concat(...lists);
        this.openFailed = openFailed;
      })));
      if (this.isPage) {
        requests.push(this.loadIncidents(take));
      }
      return Promise.all(requests);
    },
    /**
     * askAll, and once more when results from outside arrived meanwhile, as another request fetched
     * them (the cron, another tab): some of the answers may be from before them, others not. ask:
     * one request after all the others tells whether any arrived; not while the one that went
     * first still has no answer, which tells the same (later). Nothing of this without results
     * from outside
     */
    askWhole(run: number, period: Period, ask: boolean): Promise<unknown> {
      const { outside } = this;
      return this.askAll(run, period)
        .then(() => (ask && this.outside
          ? api.outsideNow(this.config.idSite, this.outsideKnown) : 0))
        .then((arrived) => {
          const newest = Math.max(arrived, resultsTime(this.matomo), resultsTime(this.site));
          if (run !== this.loads || !this.outside || (outside && newest <= this.outsideKnown)) {
            return undefined;
          }
          this.outsideKnown = Math.max(newest, this.outsideKnown);
          // they come in again since the page was made, so it did not ask which outages from
          // outside are open: until these are there nothing reads as failing on one side alone
          this.openFailed = this.openFailed || !outside;
          // a request another widget sent before them may still run; a failure leaves what is
          // there: the first round's answers, so nobody waits long and late ones still come in
          api.askAnew();
          return withinLimit(this.askAll(run, period), SHORT_LIMIT).catch(() => undefined);
        });
    },
    /**
     * Loads the screen's data; resolves with whether they came within a minute. Later ones count as
     * well, whenever they come; until then the screen says that it takes long (slow) and keeps what
     * it shows. first: the first check follows the data (start).
     */
    load(first = false): Promise<boolean> {
      if (this.loaded && !(this.$el as HTMLElement | undefined)?.isConnected) {
        // a detached copy after a dashboard reload: the new one loads for itself
        return Promise.resolve(false);
      }
      this.loads += 1;
      const run = this.loads;
      this.loading = true;
      this.failed = false;
      this.slow = false;
      // a refused "Switch to https" says why until the screen loads again
      this.switchError = null;
      const { period } = this;
      // what may bring new results from outside goes first, so all of the screen knows them
      const { first: fetched, later } = this.config.outsideFetches
        ? api.outsideFirst(this.config.idSite) : { first: null, later: null };
      const asked = fetched ? fetched.then((arrived) => {
        this.outsideCame = !!arrived;
        this.outsideKnown = Math.max(arrived || 0, this.outsideKnown);
        return this.askWhole(run, period, arrived !== null);
      }) : this.askWhole(run, period, !!this.config.outsideFetches);
      const data = asked.then(() => {
        if (run < this.shown) {
          // the data of a newer load are there already
          return true;
        }
        this.shown = run;
        this.loaded = true;
        this.loading = false;
        this.failed = false;
        this.slow = false;
        this.ownCheck = null;
        // the running strip cell and the measured share count up to the time of these data
        this.tick = Date.now();
        this.dataAt = this.tick;
        if (this.checkTold && run >= this.checkTold.from) {
          this.tellChecked(this.checkTold);
        }
        const { refocus } = this;
        this.refocus = false;
        // a page that Matomo took away meanwhile leaves it to the next one
        const here = this.isPage && !!(this.$el as HTMLElement | undefined)?.isConnected;
        const idIncident = here ? awaitedOutage(this.period) : 0;
        this.$nextTick(() => {
          this.showAwaitedOutage(idIncident);
          if (refocus) {
            // only where the way to that row did not take the focus
            this.focusAfterChange(true);
          }
        });
        if (first) {
          this.firstCheck();
        }
        return true;
      }, () => {
        // nothing over the data of a newer load, or of an older one that came meanwhile
        if (run === this.loads && this.loading) {
          this.failed = true;
          this.loading = false;
          this.slow = false;
        }
        return false;
      });
      if (later) {
        data.then(() => later).then((arrived) => this.showNewer(run, arrived));
      }
      return withinLimit(data).catch(() => {
        // not while the data of an older load are there meanwhile
        this.slow = this.loading && run === this.loads;
        return false;
      });
    },
    /** the first load of the page, then what was never checked */
    start(): void {
      this.load(true);
    },
    /**
     * For the answers of one load (run): each is written unless a newer load brought the same one
     * already, whatever arrives last. So nothing older ever takes the place of what is newer.
     */
    taker(run: number): Take {
      return (key, write) => (value) => {
        if (run >= (this.taken[key] || 0)) {
          this.taken[key] = run;
          write(value);
        }
      };
    },
    /**
     * New results from outside that arrived only after the data of a load (run) were there: they
     * load once more, while the screen keeps what it shows; once for the same results
     */
    showNewer(run: number, arrived: number): void {
      if (run === this.loads && this.loaded && !this.failed && arrived > this.outsideKnown) {
        this.outsideKnown = arrived;
        api.askAnew();
        this.load();
      }
    },
    /**
     * "Try again" after a load that failed, or while one takes long: that one still counts, but
     * nothing waits for its requests once more, as one may be lost
     */
    retry(): void {
      api.askAnew();
      // the button goes: its focus to the pencil, or the headline, once the data are there
      this.refocus = true;
      this.load(!this.loaded);
    },
    /**
     * The first check by itself: the website, then for super users Matomo's own addresses, each
     * only where nothing was ever checked and once per browser page (firstCheck.ts), on the page
     * itself for users who may check. The results show as they come; on a past date without any
     * measurement they are on today's page, which goes on (firstResults). Refused (once a minute,
     * another run going), failed or without an answer: no more of it, the page loads once more,
     * says and offers what it does without.
     */
    firstCheck(): Promise<void> {
      if (!this.loaded || this.failed || this.checking || !this.isPage || this.config.inWidget
        || !this.canCheck) {
        return Promise.resolve();
      }
      // one that runs already: Matomo built the page anew meanwhile
      const queue = this.neverCheckedIds()
        .filter((id) => !firstCheckAsked(id) || firstCheckRuns(id));
      if (!queue.length) {
        return Promise.resolve();
      }
      this.firstRuns += 1;
      const run = this.firstRuns;
      this.firstRun = run;
      // else stopped: the page was left, or its date changed
      const goesOn = () => this.firstRun === run
        && !!(this.$el as HTMLElement | undefined)?.isConnected;
      this.firstChecks = queue;
      this.checking = true;
      this.announce = this.checkLabel;
      // asked for by this page alone, on the date it shows: only its first one may lead to today
      const own = !queue.some(firstCheckAsked);
      let checks: Promise<boolean> = Promise.resolve(true);
      queue.forEach((id, i) => {
        checks = checks.then((next) => (next && goesOn()
          ? this.firstResults(id, goesOn, own && i === 0) : false));
      });
      return checks.catch(() => false).then((done) => {
        if (!goesOn()) {
          return undefined;
        }
        if (done) {
          this.stopFirstChecks();
          this.announce = this.freshness;
          return undefined;
        }
        // the rest of the queue neither, on no later page; the text and the button before the load,
        // which may never be answered either
        queue.forEach(skipFirstCheck);
        this.stopFirstChecks();
        return this.load().then(() => undefined);
      });
    },
    /** the website and, for super users, Matomo (0), where nothing was ever checked */
    neverCheckedIds(): number[] {
      const site = (this.site?.targets || []).filter((t) => t.kind !== CONTAINER);
      const matomo = (this.matomo?.targets || []).filter((t) => MATOMO_KINDS.includes(t.kind));
      // without an address (an app) no check ever finds one
      const siteWaits = neverChecked(site) && (site.length > 0 || this.config.hasAddress !== false);
      return [
        ...(siteWaits ? [this.config.idSite] : []),
        ...(this.showMatomo && this.config.isSuperUser && neverChecked(matomo) ? [0] : []),
      ];
    },
    /**
     * One website's first check, then its results on the screen; false: no more of it. toToday: on
     * a past date without any measurement today's page opens, where the results are; never while
     * the check targets are open (what was typed there would be gone). Else the page says where
     * the measurements start, with the link.
     */
    firstResults(id: number, goesOn: () => boolean, toToday: boolean): Promise<boolean> {
      return (firstCheckAsked(id) ? this.awaitFirstCheck(id, goesOn) : askFirstCheck(id))
        .then((ran) => {
          if (!ran || !goesOn()) {
            return false;
          }
          this.firstChecks = this.firstChecks.filter((other) => other !== id);
          // what held the focus in the empty state is gone with it
          const root = this.$el as HTMLElement;
          const empty = root.querySelector('.fwum-empty');
          const focused = !!empty && empty.contains(document.activeElement);
          return this.load().then((there) => this.$nextTick().then(() => there)).then((there) => {
            this.firstFound += 1;
            if (focused && !root.querySelector('.fwum-empty')) {
              this.focusAfterChange();
            }
            if (toToday && goesOn() && there && !this.panelOpen && this.unmeasured
              && this.toDay('today')) {
              // the new page goes on with what is left
              this.stopFirstChecks();
              return false;
            }
            return there;
          });
        });
    },
    /**
     * A first check that another page of this browser page asked for: Matomo aborted its request,
     * the server goes on. Looks every few seconds whether the results are there; a look that fails
     * or stays without an answer (withinLimit) found none. False once its time is over.
     */
    awaitFirstCheck(id: number, goesOn: () => boolean): Promise<boolean> {
      return new Promise<void>((resolve) => { window.setTimeout(() => resolve(), LOOK_AGAIN); })
        .then(() => {
          if (!goesOn()) {
            return false;
          }
          const runs = firstCheckRuns(id);
          return withinLimit(api.statusQuietly(id))
            .then(({ targets }) => !neverChecked(targets.filter((t) => t.kind !== CONTAINER)))
            .catch(() => false)
            .then((there) => {
              if (there) {
                return true;
              }
              return runs ? this.awaitFirstCheck(id, goesOn) : false;
            });
        });
    },
    stopFirstChecks(): void {
      if (this.firstRun) {
        this.firstRun = 0;
        this.firstChecks = [];
        this.checking = false;
        this.announce = '';
      }
    },
    /** what is said about websites (0: Matomo) without any check: that it runs, or when it comes */
    firstCheckText(...ids: number[]): string {
      return translate(ids.some((id) => this.firstChecks.includes(id))
        ? 'FeinwerkUptimeMonitor_UiFirstCheckRunning' : 'FeinwerkUptimeMonitor_UiFirstCheck');
    },
    loadIncidents(take: Take): Promise<void> {
      const { idSite } = this.config;
      const { period } = this;
      const limit = this.incidentLimit;
      const matomoIncidents = this.showMatomo
        ? api.incidents(0, period, idSite, limit)
        : Promise.resolve([] as Incident[]);
      return Promise.all([api.incidents(idSite, period, 0, limit), matomoIncidents])
        .then(take('incidents', ([own, matomo]) => {
          this.incidentsMore = own.length >= limit || matomo.length >= limit;
          // a container is listed in Matomo's group: not shown to viewers without it (anonymous)
          const site = this.showMatomo ? own : own.filter((i) => i.kind !== CONTAINER);
          this.incidents = [...site, ...matomo].sort((a, b) => b.start.localeCompare(a.start));
        }));
    },
    /** "Show more": the next outages, loading up to the API's limit when a list was cut */
    showMoreOutages(): void {
      const next = this.outagesShown + OUTAGES_STEP;
      this.moreError = '';
      if (this.incidentsMore && next > this.incidentLimit
        && this.incidentLimit < INCIDENT_LIMIT_MAX) {
        this.loadingMore = true;
        this.incidentLimit = INCIDENT_LIMIT_MAX;
        withinLimit(this.loadIncidents(this.taker(this.loads))).then(() => {
          this.outagesShown = next;
        }).catch((e: unknown) => {
          this.incidentLimit = INCIDENT_LIMIT;
          this.moreError = e === NO_ANSWER ? errorText(e) : '';
        }).finally(() => {
          this.loadingMore = false;
        });
        return;
      }
      this.outagesShown = next;
    },
    loadSeries(period: Period, take: Take): Promise<void> {
      const zone = this.config.idSite;
      // the page's row: one value for each cell of the strip
      const grain = this.isPage ? 'timeline' : '';
      const write = take('series', ([points, processing]: [SeriesPoint[], boolean]) => {
        this.series = points;
        this.seriesIsProcessing = processing;
      });
      // only an answer without a value says that there was no tracking; a request that failed shows
      // nothing instead (no row, no figure of the checks)
      return api.responseTimes(0, period, 'processing', zone, grain)
        .then((points): [SeriesPoint[], boolean] | Promise<[SeriesPoint[], boolean]> => (
          points.some((p) => p.p50Ms !== null) ? [points, true]
            : api.responseTimes(0, period, 'tracker', zone, grain)
              .then((tracker) => [tracker.filter((p) => p.source === 'local'), false])))
        .catch((): [SeriesPoint[], boolean] => [[], true])
        .then(write);
    },
    /**
     * The time of the checks these groups' state comes from, the oldest of them: with addresses
     * that are not reachable the last check of each that found it so (the side that reaches one
     * says nothing about that, nor does a check of others, as a website's container about Matomo's
     * interface), else that of every address
     */
    freshnessOf(groups: Group[]): string {
      const rows = groups.flatMap((g) => g.rows);
      const down = rows.map((r) => [r.server, r.outside]
        .map((side) => (side && side.outcome === 'down' ? side.checkedAt || '' : ''))
        .sort().pop() || '');
      const oldest = (times: string[]) => times.filter((at) => at !== '').sort()[0] || '';
      return this.checkedText(oldest(down) || oldest(rows.map((r) => r.checkedAt)));
    },
    checkedText(at: string): string {
      return at
        ? translate('FeinwerkUptimeMonitor_UiChecked', ago(at, this.config.language, this.tick))
        : '';
    },
    /** another group's line: when it was checked, where that was not at the first line's time */
    ownFreshness(line: AnswerLine): string {
      const own = this.past ? '' : this.freshnessOf(this.groups.filter((g) => g.key === line.key));
      return own === this.freshness ? '' : own;
    },
    /**
     * What the check of these websites (0: Matomo) brought and when the Matomo server made it: the
     * website, which is checked last, else Matomo's own addresses, else the website's containers,
     * which count with Matomo and say nothing about its addresses
     */
    checkedOf(ids: number[]): Checked {
      const site = this.groups.find((g) => g.key === 'site');
      const matomo = this.groups.find((g) => g.key === 'matomo');
      const website = ids.includes(this.config.idSite);
      const contained = (r: Row) => this.containers.some((t) => t.targetKey === r.key);
      const containers = website ? (matomo?.rows || []).filter(contained) : [];
      const own = ids.includes(0) ? (matomo?.rows || []).filter((r) => !contained(r)) : [];
      const part = (name: string, rows: Row[], group?: Group): Checked => ({
        name,
        at: rows.map((r) => r.server.checkedAt || '').sort().pop() || '',
        outside: !!group?.outside,
      });
      // three names and more make a long line
      const called = containers.length > 2
        ? translate('FeinwerkUptimeMonitor_UiContainersCount', String(containers.length))
        : listOf(containers.map((r) => this.names[r.key]), this.config.language);
      const parts = [
        part(site?.name || '', website ? site?.rows || [] : [], site),
        part(matomo?.name || '', own, matomo),
        part(called, containers, matomo),
      ];
      return parts.find(({ at }) => at !== '') || parts[0];
    },
    /** "This website: checked this minute" */
    checkedWords({ name, at, outside }: Checked): string {
      const time = this.checkedText(at);
      return translate('FeinwerkUptimeMonitor_UiAnswerGroup', name, outside
        ? translate('FeinwerkUptimeMonitor_UiValueFromServer', time) : time);
    },
    /**
     * A check of these websites is done and its data are there: the time a screen reader hears
     * stands on the page too, and names what was checked wherever it is not the headline's own.
     * Where no line of the answer has it (the one about every address keeps the older time of those
     * not checked, an address down only from outside that of the outside's check), a muted line
     * says the same (checkedLine). Settled here, once: the minutes go on, and two times of the same
     * check change their words one after the other. quiet: named, but without a line, as the
     * changed row shows its result
     */
    sayChecked(ids: number[], quiet: boolean): void {
      const check = this.checkedOf(ids);
      const time = this.checkedText(check.at);
      const named = time !== '' && (quiet || time !== this.freshness);
      const shown = !this.past && this.answer.some((line) => this.ownFreshness(line) === time);
      this.ownCheck = named && !quiet && !shown ? check : null;
      this.announce = named ? this.checkedWords(check) : time;
    },
    checkedLine(): AnswerLine[] {
      return !this.ownCheck ? [] : [{
        key: 'checked',
        outcome: 'now',
        text: this.checkedWords(this.ownCheck),
        detail: '',
        now: true,
      }];
    },
    /**
     * What "Check now" checks, one after the other: on the page the website, for super users
     * Matomo's own addresses first, as the answer speaks of both; the Matomo widget lists the
     * website's containers too, which are checked with the website. quiet: only the changed address
     */
    checkedSites(quiet: boolean): number[] {
      const { idSite, isSuperUser } = this.config;
      if (this.showSite) {
        return this.showMatomo && isSuperUser && !quiet ? [0, idSite] : [idSite];
      }
      return idSite > 0 && this.containers.some((t) => t.enabled) ? [0, idSite] : [0];
    },
    /**
     * The data anew after a check of these websites. What it brought is said once they are there,
     * whenever that is; until then nothing, as the old ones name the time of an older check
     */
    loadChecked(run: number, ids: number[], quiet: boolean, atHost: boolean): Promise<void> {
      const loaded = this.load();
      const from = this.loads;
      this.checkTold = {
        from, run, ids, quiet, atHost,
      };
      return loaded.then((there) => {
        if (!there && this.checkTold?.from === from) {
          this.announce = '';
        }
      });
    },
    tellChecked({
      run, ids, quiet, atHost,
    }: { run: number, ids: number[], quiet: boolean, atHost: boolean }): void {
      this.checkTold = null;
      // a newer one that still runs says it itself
      if (run === this.checkRuns || !this.checking) {
        this.sayChecked(ids, quiet);
      }
      if (atHost && !this.checking) {
        // late: the button at the login host went only now
        this.$nextTick(() => this.focusAnswer(true));
      }
    },
    /** what the last click brought is old with the next one */
    clearNotes(): void {
      this.checkNote = '';
      this.hostNote = '';
      this.checkTold = null;
    },
    /** the button at the login host: its line goes with the result, the focus to the headline */
    checkLoginHost(): void {
      this.checkNow(false, true).then(() => this.$nextTick()).then(() => this.focusAnswer());
    },
    /**
     * quiet: the check after a change of an address, which nobody asked for: when it is refused
     * (once a minute, another run going) a calm line says when the address is checked instead.
     * atHost: asked for at the login host's line, so a refusal stands there, and once the line is
     * gone nowhere: what it asked for has happened
     */
    checkNow(quiet = false, atHost = false): Promise<void> {
      // aria-disabled keeps the focus on the button: the click is ignored here instead; a change
      // saved while a check runs is checked by the next one
      if (this.checking) {
        if (quiet) {
          this.checkNote = translate('FeinwerkUptimeMonitor_UiCheckLater');
        }
        return Promise.resolve();
      }
      this.checking = true;
      this.announce = this.checkLabel;
      this.clearNotes();
      this.checkRuns += 1;
      const run = this.checkRuns;
      const checked: number[] = [];
      // what was not checked and why; recent: it was checked within the last minute
      const refused: { id: number; why: string; recent: boolean }[] = [];
      let lost = false;
      const each = (id: number) => {
        // without an answer to the first request the second one would only take as long again
        if (lost) {
          return undefined;
        }
        const check = api.checkNow(id);
        return withinLimit(check).then((answer) => {
          if (answer.locked) {
            const why = translate('FeinwerkUptimeMonitor_UiCheckBusy');
            refused.push({ id, why, recent: false });
          } else {
            checked.push(id);
          }
        }).catch((e: unknown) => {
          refused.push({ id, why: errorText(e), recent: checkedJustNow(e) });
          lost = e === NO_ANSWER;
          if (lost) {
            // a slow one after all: its result counts whenever it comes
            check.then(({ locked }) => {
              if (!locked) {
                this.lateCheck(id, quiet, run, atHost);
              }
            }, () => undefined);
          }
        });
      };
      const sites = this.checkedSites(quiet);
      return sites.reduce((before, id) => before.then(() => each(id)), Promise.resolve())
        .then(() => (checked.length ? this.loadChecked(run, checked, quiet, atHost) : undefined))
        .then(() => {
          // said next to the button, the first reason. With another one checked, what was checked
          // within the last minute is as new; only a login host that still waits for the next
          // check of Matomo needs to know
          const said = refused.find(({ id, recent }) => !checked.length || !recent
            || (id === 0 && this.pendingHost !== ''));
          if (said && atHost) {
            this.hostNote = this.pendingHost !== '' ? said.why : '';
          } else if (said) {
            this.checkNote = quiet ? translate('FeinwerkUptimeMonitor_UiCheckLater') : said.why;
          }
          if (!checked.length || this.announce === this.checkLabel) {
            // no longer "Checking": the note says why, and the line about the check before is still
            // so; or another click came before the new data, which then say nothing of the check
            this.announce = '';
          }
        })
        .finally(() => {
          this.checking = false;
        });
    },
    /** a check answered after the screen no longer waited for it: its result, not the reason */
    lateCheck(id: number, quiet: boolean, run: number, atHost: boolean): void {
      // the sentence of a newer one stays
      if (run === this.checkRuns) {
        this.clearNotes();
      }
      this.loadChecked(run, [id], quiet, atHost);
    },
    /**
     * later: closed while a change was being saved, so the page waits for its answer; the panel may
     * be open again by then
     */
    onPanelClose(outcome: PanelOutcome, later: Promise<PanelOutcome> | null): void {
      this.panelOpen = false;
      if (later) {
        later.then(this.afterPanel);
      } else {
        this.afterPanel(outcome);
      }
    },
    /** an address changed in the panel is checked at once, where the user may check */
    afterPanel([changed, addressChanged, keys]: PanelOutcome): void {
      if (changed) {
        const checking = addressChanged && this.canCheck ? keys : [];
        this.startChecking(checking);
        // the new address at once ("not checked yet"), then its check
        this.load().then(() => this.$nextTick(() => this.focusAfterChange()))
          .then(() => (addressChanged && this.canCheck ? this.checkNow(true) : undefined))
          .finally(() => this.stopChecking(checking));
      } else {
        // its button may be gone by then: the first check's results took the empty state's place
        this.$nextTick(() => this.focusAfterChange());
      }
    },
    /** an address row of the screen, focused (into view where needed); false when not shown */
    focusRow(key: string): boolean {
      const rows = (this.$el as HTMLElement).querySelectorAll<HTMLElement>('[data-fwum-row]');
      const row = Array.from(rows).find((element) => element.dataset.fwumRow === key);
      if (!row) {
        return false;
      }
      row.setAttribute('tabindex', '-1');
      row.addEventListener('blur', () => row.removeAttribute('tabindex'), { once: true });
      row.focus();
      return true;
    },
    /** the row of the outage list that holds an outage, also a folded one */
    outageRowOf(idIncident: number): OutageRow | undefined {
      return this.outageList.find((row) => row.incidents
        .some((i) => i.idIncident === idIncident));
    },
    /** the focus on that row, where its button had it; the page stays where it is scrolled to */
    focusOutage(idIncident: number): void {
      const row = this.outageElement(this.outageRowOf(idIncident)?.key || '');
      if (row && (!document.activeElement || document.activeElement === document.body)) {
        this.focusOnce(row);
      }
    },
    /** the row a link on another date led to, unless the focus is on anything but it by now */
    showAwaitedOutage(idIncident: number): void {
      const active = document.activeElement as HTMLElement | null;
      if (idIncident && (!active || active === document.body || active.dataset.fwumLeadsTo)) {
        this.showOutage(this.outageRowOf(idIncident)?.key || '');
      }
    },
    outageElement(key: string): HTMLElement | undefined {
      const rows = (this.$el as HTMLElement).querySelectorAll<HTMLElement>('[data-fwum-outage]');
      return Array.from(rows).find((element) => element.dataset.fwumOutage === key);
    },
    /** focusable only while it holds the focus */
    focusOnce(element: HTMLElement): void {
      element.setAttribute('tabindex', '-1');
      element.addEventListener('blur', () => element.removeAttribute('tabindex'), { once: true });
      element.focus({ preventScroll: true });
    },
    /**
     * The link in the line about the login host: to the outage's row where the list shows it, else
     * to its day (onDayClick); a new tab or window takes the day's address. Not on to the button in
     * the row, which stays one step away
     */
    showLoginOutage(event: MouseEvent): void {
      const row = this.outageRowOf(this.loginOutage?.idIncident || 0);
      if (row && event.button === 0
        && !(event.metaKey || event.ctrlKey || event.shiftKey || event.altKey)) {
        event.preventDefault();
        this.showOutage(row.key);
      }
    },
    /** the outage's row in the list, focused (it scrolls into view); else the list */
    showOutage(key: string): void {
      const row = this.outageElement(key)
        || (this.$el as HTMLElement).querySelector<HTMLElement>('.fwum-outages');
      if (!row) {
        return;
      }
      // in the middle of the window, so the jump is seen (at the lower edge its ring is cut off)
      this.focusOnce(row);
      if (typeof row.scrollIntoView === 'function') {
        row.scrollIntoView({ block: 'center' });
      }
    },
    /**
     * After a change the button that started it is gone with its hint: the focus to the pencil, in
     * a widget (no pencil) to its answer, focusable only while it holds the focus (a click on the
     * card's text then focuses nothing). stay: after "Try again" the data may come a minute later,
     * so the page stays where it was scrolled to meanwhile
     */
    focusAfterChange(stay = false): void {
      const root = this.$el as HTMLElement;
      const pencils = root.querySelectorAll<HTMLElement>('.fwum-tool');
      if (document.activeElement !== document.body && document.activeElement) {
        return;
      }
      if (pencils.length) {
        pencils[pencils.length - 1].focus({ preventScroll: stay });
      } else {
        this.focusAnswer(stay);
      }
    },
    /** the focus on the headline, where nothing else has it */
    focusAnswer(stay = false): void {
      const root = this.$el as HTMLElement;
      // a website whose only address changed shows its first-check state until the check
      const answer = root.querySelector<HTMLElement>('.fwum-answer')
        || root.querySelector<HTMLElement>('.fwum-empty');
      if (answer && (!document.activeElement || document.activeElement === document.body)) {
        answer.setAttribute('tabindex', '-1');
        answer.addEventListener('blur', () => answer.removeAttribute('tabindex'), { once: true });
        answer.focus({ preventScroll: stay });
      }
    },
    /**
     * "Switch to https" at an address set by hand that works only with https: saved at once,
     * the row says "Checking" until its check has run; the panel stays at the pencil
     */
    switchToHttps(row: AddressRow): void {
      if (!row.hintHttps) {
        return;
      }
      this.clearNotes();
      this.switchError = null;
      const checking = this.canCheck ? [row.key] : [];
      this.startChecking(checking);
      api.updateTarget(this.config.idSite, row.key, row.hintHttps, '')
        .then(() => this.load())
        // the focus stays at the changed row, where its "Checking" and then its result show
        .then(() => this.$nextTick(() => this.focusRow(row.key) || this.focusAfterChange()))
        .then(() => (this.canCheck ? this.checkNow(true) : undefined))
        .then(() => this.stopChecking(checking))
        .catch((e: unknown) => {
          // not saved: the reason at the row, the focus back on the button (shown again)
          this.switchError = {
            key: row.key,
            text: `${translate('FeinwerkUptimeMonitor_UiSwitchFailed')} ${errorText(e)}`,
          };
          this.stopChecking(checking);
          this.$nextTick(() => {
            const again = Array.from((this.$el as HTMLElement)
              .querySelectorAll<HTMLElement>('[data-fwum-switch]'))
              .find((button) => button.dataset.fwumSwitch === row.key);
            if (again) {
              again.focus();
            }
          });
          if (e === NO_ANSWER) {
            this.afterLostSwitch(row.key);
          }
        });
    },
    /** the switch to https may be saved all the same: the page anew, and its hint is gone then */
    afterLostSwitch(key: string): void {
      const said = this.switchError;
      const data = this.load();
      // unlike a refusal it stays until the page knows
      this.switchError = said;
      data.then((loaded) => {
        const row = this.siteRows.find((r) => r.key === key);
        if (!loaded || row?.hintHttps || this.switchError !== said) {
          return undefined;
        }
        this.switchError = null;
        this.$nextTick(() => this.focusAfterChange());
        return this.canCheck ? this.checkNow(true) : undefined;
      });
    },
    /**
     * The login host was saved and the interface checked at once: its result, and the focus on the
     * headline, since the question with its button is gone from there. While another run was going
     * the next one checks it: the line under the headline says so (pendingHost), else a note.
     */
    onLoginHostSaved(locked: boolean): void {
      this.clearNotes();
      this.load().then(() => this.showHostSaved(locked));
    },
    showHostSaved(locked: boolean): void {
      const saved = locked ? translate('FeinwerkUptimeMonitor_UiLoginHostSaved') : '';
      this.checkNote = this.pendingHost ? '' : saved;
      this.announce = this.pendingHost ? saved : '';
      this.$nextTick(() => this.focusAnswer());
    },
    /** the answer to that click was lost: saved, once the new data no longer ask about the host */
    afterLostHost(host: string): Promise<boolean | null> {
      return this.load().then((loaded) => {
        if (!loaded || this.askedHost === host) {
          return loaded ? false : null;
        }
        this.clearNotes();
        this.showHostSaved(!!this.pendingHost);
        return true;
      });
    },
    /** that outage counts as reachable now: every number anew, its row stays with the focus */
    onOutageCleared(idIncident: number): void {
      this.checkNote = translate('FeinwerkUptimeMonitor_UiLoginHostOutageCleared');
      this.clearedOutage = idIncident;
      this.load();
    },
    /** the answer to that click was lost: counted, once the new data have its row as cleared */
    afterLostClear(idIncident: number): Promise<boolean | null> {
      return this.load().then((loaded) => {
        if (!loaded || this.outageRowOf(idIncident)?.type !== 'cleared') {
          return loaded ? false : null;
        }
        this.checkNote = translate('FeinwerkUptimeMonitor_UiLoginHostOutageCleared');
        this.clearedOutage = idIncident;
        return true;
      });
    },
    /** it can no longer be counted: its row says so, and the line that leads there goes */
    onOutageGone(idIncident: number): void {
      this.goneOutage = idIncident;
      this.$nextTick(() => this.focusOutage(idIncident));
    },
    /** its button went with the new data, counted here or in another tab: the row has the focus */
    onOutageLeft(idIncident: number): void {
      if (this.outageRowOf(idIncident)?.type === 'cleared') {
        // stays in a folded list, as after a click here
        this.clearedOutage = idIncident;
      }
      this.$nextTick(() => this.focusOutage(idIncident));
    },
    /** these addresses say "Checking" until stopChecking(); other flows keep theirs */
    startChecking(keys: string[]): void {
      this.checkingKeys = [...this.checkingKeys, ...keys];
    },
    stopChecking(keys: string[]): void {
      const left = [...this.checkingKeys];
      keys.forEach((key) => {
        const at = left.indexOf(key);
        if (at >= 0) {
          left.splice(at, 1);
        }
      });
      this.checkingKeys = left;
    },
    /**
     * One address of a group; sides: the group shows results from outside, so the address has its
     * outside side. On a screen with results from outside the server's words are short ("Not
     * checkable") and the cells name the side where needed (sides.ts)
     */
    row(target: TargetStatus, uptimeRows: UptimeRow[], sides = false): Row {
      const of = (source: string) => uptimeRows.find((r) => r.targetKey === target.targetKey
        && r.source === source);
      // an address this server never checks: not checkable before its first check too (no time)
      const local = target.states.local || (target.serverRefuses ? REFUSED : undefined);
      const twoSided = this.showOutside;
      // one of Matomo's own addresses: its interface, tracker and JavaScript tracker, and a Tag
      // Manager container on Matomo's default address (Target::isInstanceAddress())
      const instance = MATOMO_KINDS.includes(target.kind)
        || (target.kind === CONTAINER && target.urlSource === 'default');
      // whether this user reads the notes the page guesses from: Matomo's own come from idSite 0; a
      // container's size (too_large) is for the website's admins also on Matomo's address
      const notes = this.config.notes ? this.config.notes[MATOMO_KINDS.includes(target.kind)
        ? 'matomo' : 'site'] : true;
      const server = this.vantage(local, of('local'), twoSided, false, notes);
      // once its source stopped only what it measured in the period, no state
      const fromOutside = this.outside ? target.states.external : undefined;
      const outside = sides ? this.vantage(fromOutside, of('external'), true, true) : null;
      // an address the outside cannot check (a private address, a port it does not check) adds
      // nothing to the dot, the answer and the freshness; its cell still says so
      const counted = outside && outside.outcome !== 'not_checkable' ? outside : null;
      const outcome = combined(server.outcome, outside ? outside.outcome : null);
      // each side's outage open for the address and since when (sides.ts aloneDown); not known when
      // they could not be loaded
      const outages = (external: boolean) => this.openIncidents
        .filter((i) => i.type === 'outage' && i.targetKey === target.targetKey
          && (i.source === 'external') === external);
      const opened = (external: boolean) => outages(external).filter((i) => i.open)
        .map((i) => i.start)
        .sort();
      // the end of each side's latest ended outage and the server's margin
      const ended = (external: boolean) => outages(external)
        .map((i) => (i.open ? '' : i.end || ''))
        .sort()
        .pop() || '';
      const margin = this.config.external && typeof this.config.external.sidesMargin === 'number'
        ? this.config.external.sidesMargin : SIDES_MARGIN_SECONDS;
      const known = !this.openFailed;
      const serverOpen = opened(false);
      const serverSide: Side = {
        key: 'server',
        outcome: server.outcome,
        text: server.text,
        uptime: server.uptime,
        percent: of('local')?.uptimePercent ?? null,
        tooLarge: server.tooLarge,
        reason: server.reason,
        // a result for which nothing was sent is no check
        checkedAt: server.sentNothing ? '' : server.checkedAt,
        downSince: serverOpen.length ? serverOpen[0] : '',
        outageOpen: known ? serverOpen.length > 0 : undefined,
        outageEnd: ended(false),
        margin,
      };
      const outsideOpen = opened(true);
      const outsideSide: Side | null = outside ? {
        key: 'outside',
        outcome: outside.outcome,
        text: outside.text,
        uptime: outside.uptime,
        percent: of('external')?.uptimePercent ?? null,
        title: outside.title,
        checkedAt: outside.checkedAt,
        downSince: outsideOpen.length ? outsideOpen[0] : '',
        outageOpen: known ? outsideOpen.length > 0 : undefined,
        outageEnd: ended(true),
        margin,
      } : null;
      // a past day's dot follows that day's results from outside whenever there are any, also when
      // the outside cannot check the address now
      const day = outside && outside.dayOutcome !== 'none' ? outside : null;
      let { dayOutcome } = server;
      if (day && (server.dayOutcome === 'partial' || day.dayOutcome === 'partial')) {
        dayOutcome = 'partial';
      } else if (day && day.dayOutcome === 'up') {
        dayOutcome = 'up';
      }
      // a past day's address says nothing about now: there the "Now" line counts the hints; the
      // Matomo server's hint (it may ask for a change), and whether only the outside's second
      // address reached it (a marker; its group says the rest once)
      const hint = hintOf(local);
      const blocked = sides ? blockedOf(fromOutside, instance) : '';
      const row: AddressRow = {
        key: target.targetKey,
        label: this.names[target.targetKey],
        outcome,
        // down only from the Matomo server while the outside reaches it: amber, still down
        tone: toneOf(serverSide, outsideSide),
        serverOnlyDown: serverOnlyDown(serverSide, outsideSide),
        // one line's words; with results from outside the first line of the cell
        text: twoSided ? responseLines(serverSide, outsideSide)[0].text : server.text,
        // the address as entered, an international name also in its ASCII form
        title: addressTitle(target.url, this.names[target.targetKey]),
        uptime: server.uptime,
        cert: target.certificate ? this.certText(target.certificate) : '',
        certLevel: target.certificate ? target.certificate.level : '',
        certDays: target.certificate ? target.certificate.daysLeft : null,
        // the newer of the two sides' current results
        checkedAt: [serverSide.checkedAt, counted ? counted.checkedAt : ''].sort().pop() || '',
        host: hostOf(target.url),
        // a past day's dot follows that day's uptime: all of it, part of it, nothing measured
        dayOutcome,
        tooLarge: server.tooLarge,
        serverNote: server.note,
        serverOwnReason: server.ownReason,
        hint: !this.past && hint ? hint.text : '',
        blocked: !this.past ? blocked : '',
        hintHref: !this.past && hint && hint.change ? this.changeUrl(target) : '',
        hintEdit: !this.past && !!hint && hint.change && this.config.isAdmin
          && !this.config.embedded && target.urlSource !== 'default',
        hintHttps: hint && hint.change && target.url ? httpsOf(target.url) : undefined,
        hinted: !!hint || blocked !== '',
        // what the server administrator can answer: on the page itself, about now
        ...(target.kind === 'ui' && this.serverHintsShown && !this.past ? {
          loginHost: this.matomo?.loginHostInUse || '',
        } : {}),
        serverOutcome: server.outcome,
        ...this.causeOf(serverSide, counted ? outsideSide : null),
        server: serverSide,
        outside: outsideSide,
      };
      // just changed: its old result and uptime belong to the address before; or a first check runs
      const first = outcome === 'none' && this.firstChecks
        .includes(MATOMO_KINDS.includes(target.kind) ? 0 : this.config.idSite);
      if (first || this.checkingKeys.includes(target.targetKey)) {
        const checkingText = translate('FeinwerkUptimeMonitor_UiChecking');
        return {
          ...row,
          outcome: 'none',
          tone: 'none',
          text: checkingText,
          textTitle: undefined,
          uptime: '',
          hint: '',
          blocked: '',
          hintHref: '',
          hintEdit: false,
          loginHost: '',
          // with results from outside the cells read the sides: both wait for the new address too
          server: {
            ...row.server, outcome: 'none', text: checkingText, uptime: '', percent: null,
          },
          outside: row.outside ? {
            ...row.outside, outcome: 'none', text: checkingText, uptime: '', percent: null,
          } : row.outside,
        };
      }
      return row;
    },
    /**
     * One side of an address: its current state in a few words and its uptime in the period.
     * short: both sides show (their headings say from where); fromOutside: the outside's side
     */
    vantage(
      state: TargetState | undefined,
      uptime: UptimeRow | undefined,
      short = false,
      fromOutside = false,
      notes = true,
    ): Vantage {
      const { language, timezone } = this.config;
      let outcome = state ? state.outcome : 'none';
      let text = '';
      let title = '';
      let reason = '';
      if (!state) {
        // no result from outside may never come (a limit, an address it skips): not "yet"
        text = translate(fromOutside ? 'FeinwerkUptimeMonitor_UiNotChecked'
          : 'FeinwerkUptimeMonitor_UiNotMeasuredYet');
      } else if (state.stale) {
        outcome = 'stale';
        text = translate('FeinwerkUptimeMonitor_UiNoRecentCheck',
          dateTime(state.checkedAt, language, timezone || ''));
      } else if (state.outcome === 'up') {
        text = milliseconds(state.responseMs, language);
      } else if (state.outcome === 'not_checkable') {
        // a container larger than 4 MB says so in a few words
        // both sides shown: their headings say from where, the cell says it in two words
        let words = translate(short ? 'FeinwerkUptimeMonitor_UiNotCheckableShort'
          : 'FeinwerkUptimeMonitor_UiNotCheckable');
        // the server's short reason; with both sides on the screen in its own field (sides.ts
        // sideWords), so the sides agree and split as before
        // a note withheld from this user: when nothing was sent and the page says that Matomo's
        // internet features are off, the short reason says so as the page does
        const withheldOff = state.note === null && state.error === null && this.config.internetOff;
        reason = fromOutside ? '' : this.shortReason(withheldOff ? 'internet_off' : state.note);
        if (reason && !short) {
          words = translate('FeinwerkUptimeMonitor_UiNotCheckableCause', reason);
        }
        if (state.note === 'too_large') {
          // "(over 4 MB)" stays whole
          words = keepBrackets(keepUnits(translate('FeinwerkUptimeMonitor_UiTooLargeToCheck')));
        }
        text = words;
        if (fromOutside) {
          title = this.outsideReason(state);
        }
      } else {
        text = causeText(state.error, state.httpStatus !== null ? `HTTP ${state.httpStatus}` : null);
      }
      let dayOutcome = 'none';
      if (uptime && uptime.uptimePercent !== null) {
        dayOutcome = uptime.uptimePercent >= 100 ? 'up' : 'partial';
      }
      return {
        outcome,
        text,
        uptime: uptime && uptime.uptimePercent !== null
          ? percent(uptime.uptimePercent, language, 2) : '',
        dayOutcome,
        checkedAt: state && !state.stale ? state.checkedAt : '',
        tooLarge: !!state && !state.stale && state.outcome === 'not_checkable'
          && state.note === 'too_large',
        note: state && !state.stale && state.outcome === 'not_checkable' ? state.note : null,
        sentNothing: !fromOutside && !!state && !state.stale && state.outcome === 'not_checkable'
          && (NOTHING_SENT.includes(state.note || '') || state.error === null),
        ownReason: !fromOutside && !!state && !state.stale && state.outcome === 'not_checkable'
          && (NOT_EXPLAINED.includes(state.note || '') || state.note === 'too_large'
            || state.error === null || (!notes && state.error === 'content')),
        title,
        reason,
      };
    },
    /** "Not checkable from outside: a private or reserved address, or a port ..." */
    outsideReason(state: TargetState): string {
      const key = state.error ? OUTSIDE_REASONS[state.error] : undefined;
      const reason = key ? translate(`FeinwerkUptimeMonitor_${key}`) : causeText(state.error, null);
      return reason
        ? translate('FeinwerkUptimeMonitor_UiNotCheckableFromOutsideWhy', reason)
        : translate('FeinwerkUptimeMonitor_UiNotCheckableFromOutside');
    },
    /** how long outages lasted; "at least" where nobody saw the end of one of them */
    outageLength(seconds: number, atLeast: boolean): string {
      const length = duration(seconds, this.config.language);
      return atLeast ? translate('FeinwerkUptimeMonitor_UiOutageAtLeast', length) : length;
    },
    /**
     * What a group has from outside (only while a source of such results is active): a strip when
     * the outside measured some of the period; its cells when it has any result for one of its
     * addresses (also that it cannot check it), an uptime in the period or a strip
     */
    outsideOf(targets: TargetStatus[], uptimeRows: UptimeRow[], timeline: Timeline | null):
      GroupOutside {
      const strip = !!timeline && timeline.cells.some((c) => c.state !== 'future'
        && c.measuredSeconds > 0);
      const keys = targets.map((t) => t.targetKey);
      const cells = strip || (this.outside && targets.some((t) => !!t.states.external))
        || uptimeRows.some((r) => measuredOutside(r) && keys.includes(r.targetKey));
      return { cells, strip };
    },
    /**
     * "from outside", or "from outside, 1 of 4 addresses" when it covers less than the server;
     * short: the lane's label, "from outside (1 of 4)", its brackets kept together
     */
    outsideVantage(rows: Row[], timeline: Timeline | null, short = false): string {
      const outside = this.measurableCount(rows, 'external');
      if (this.outside && rows.length > 1 && outside < this.measurableCount(rows, 'local')) {
        if (short) {
          return keepBrackets(translate('FeinwerkUptimeMonitor_UiFromOutsideShare', String(outside),
            String(rows.length)));
        }
        return translate('FeinwerkUptimeMonitor_UiFromOutsidePart', String(outside),
          String(rows.length));
      }
      return this.outsideName(timeline, this.measurable(rows, 'external'));
    },
    /**
     * A lane's label in two parts, "from outside " and "until Nov 26" or "(1 of 2)": the second one
     * stays together. '' and all of it in a language that begins with the day.
     */
    laneParts(label: string): [string, string] {
      const from = translate('FeinwerkUptimeMonitor_UiFromOutside');
      return splitAfter(label, label.startsWith(from) ? from : from.split(' ')[0]);
    },
    /**
     * a figure's side in two parts, "from outside " and "until 6:09 PM" or "Nov 24 to 26": the
     * second one stays together; all of it and '' where nothing follows "from outside"
     */
    sideParts(side: string): [string, string] {
      const [lead, rest] = splitAfter(side, translate('FeinwerkUptimeMonitor_UiFromOutside'));
      return lead ? [lead, rest] : [rest, ''];
    },
    /**
     * "from outside"; in the period in which its source stopped "from outside until 6:09 PM", and
     * where it began in it too "from outside, 8:10 AM to 6:09 PM", "from outside, Nov 24 to 26"
     * (timeline: the group's strip from outside; targets: the addresses it sums)
     */
    outsideName(timeline: Timeline | null, targets: number): string {
      const end = this.outsideEndOf(timeline, targets);
      const outside = translate('FeinwerkUptimeMonitor_UiFromOutside');
      if (!end) {
        return outside;
      }
      const { language, timezone } = this.config;
      const year = this.todayDate.slice(0, 4);
      // within one minute both ends of a day's page read the same: only the end
      if (!end.began || (!end.day && this.startText(end.began) === this.startText(end.at))) {
        return translate(`FeinwerkUptimeMonitor_UiFromOutsideUntil${this.sinceKey}`, end.day
          ? calendarDay(end.day, language, year) : this.startText(end.at));
      }
      return joined(outside, end.day
        ? daySpan(dayKey(new Date(end.began).toISOString(), timezone || ''), end.day, language, year)
        : translate('FeinwerkUptimeMonitor_UiTimeSpan', this.startText(end.began),
          this.startText(end.at)));
    },
    /**
     * Until when the outside measured, where it stopped inside the period, else null, also where
     * its checks went on after the period: what is missing at its end is a gap then (unless an
     * outage was open there when the checks of its address ended). The strip tells: its last
     * measured day, as the strip names it (day; '' on a day's page, which names the time), or the
     * end of its last measured hour. More exact inside it: the end of an outage that was open then,
     * its day or time as the list of outages says it, or for an hour the time the API gives (the
     * last check, or when the last results came, which can be hours after that check). at (ms): up
     * to there its measured share counts; where only the day is known, as far into it as it was
     * measured. began (ms): when it began to measure inside the period, else 0
     */
    outsideEndOf(timeline: Timeline | null, targets: number):
      { began: number; at: number; day: string } | null {
      if (this.outside || !timeline) {
        return null;
      }
      const { cells, end, grain } = timeline;
      const last = cells.map((c) => c.measuredSeconds > 0).lastIndexOf(true);
      const missing = last < cells.length - 1;
      const stopped = missing && !(this.outsideEnd > Date.parse(end || '') + RESULTS_LATE);
      // the hours are those of UTC: where the website's begin at half past, one lies in two cells
      const from = Math.floor(Date.parse(cells[last]?.time || '') / 3600000) * 3600000;
      let to = Date.parse(cells[last + 1]?.time || end || '');
      if (grain === 'hour' && missing && cells[last + 1].state !== 'future') {
        // the next cell has not measured: that hour was the last one
        to = from + 3600000;
      }
      to = Math.min(this.tick, to);
      const inside = (time: number) => time > from && time <= to;
      // an outage that was open when the checks of its address ended; the others may have gone on
      const outage = this.knownIncidents
        .filter((i) => missing && i.source === 'external' && i.openAtEnd)
        .map((i) => Date.parse(i.end || ''))
        .find(inside);
      const exact = outage || (inside(this.outsideEnd) ? this.outsideEnd : 0);
      // measured to the period's end; or a day's page with days only, which tell no time
      if (last < 0 || (!exact && (!stopped || (grain === 'day' && !this.sinceKey)))) {
        return null;
      }
      const at = Math.max(exact || to, Date.parse(cells[0].time));
      const dayAt = (time: number, timezone: string) => dayKey(
        new Date(time).toISOString(),
        timezone,
      );
      const timezone = this.config.timezone || '';
      let began = Date.parse(timeline.measuredSince || '') || 0;
      if (began >= from) {
        // it began in the hour (or day) in which it ended. The API knows of that hour only how long
        // it was measured, and counts back from the hour's end or from now: here from the end
        const measured = cells.reduce((sum, c) => sum + c.measuredSeconds, 0) / targets;
        began = Math.max(from, Date.parse(cells[0].time), Math.min(began, at - 1000 * measured));
      }
      if (!this.sinceKey) {
        return { began, at, day: '' };
      }
      const start = Date.parse(cells[last].time);
      return {
        began,
        at: exact ? at : Math.min(at, start + (1000 * cells[last].measuredSeconds) / targets),
        // days of UTC: that outage's end can be on the website's next day; that hour can be the one
        // of the end, on the day before
        day: outage ? dayAt(at, timezone)
          : dayAt(Math.min(exact || Infinity, start), timeline.days === 'utc' ? 'UTC' : timezone),
      };
    },
    /**
     * What failed, for the answer line, and where: the server's words, else the outside's; with
     * results from outside the side that alone finds the address down (sides.ts aloneDown, so no
     * side is named while the other has not checked it since the failure began or still sees an
     * outage of its own)
     */
    causeOf(server: Side, outside: Side | null): { cause: string; causeSide: string } {
      if (!outside || server.outcome === 'down') {
        return {
          cause: server.text,
          causeSide: this.outside && outside && aloneDown(server, outside)
            ? translate('FeinwerkUptimeMonitor_UiFromServer') : '',
        };
      }
      if (outside.outcome !== 'down') {
        return { cause: server.text, causeSide: '' };
      }
      return {
        cause: outside.text,
        causeSide: aloneDown(outside, server)
          ? translate('FeinwerkUptimeMonitor_UiFromOutside') : '',
      };
    },
    /**
     * The sides of a table row they disagree on, in order, for its sub-rows (sides.ts split, the
     * narrow list's rule); null where one line says it all
     */
    splitOf(row: Row): Side[] | null {
      return this.showOutside && row.outside ? split(row.server, row.outside, !!this.past) : null;
    },
    /**
     * the marker of a row the sides disagree on belongs to the outside, which found it: under the
     * sub-row "From outside", as the narrow list puts it after those words; the server's hint (it
     * may ask to change the address) stays under the address
     */
    markerUnderSide(row: Row): boolean {
      return !!row.blocked && !!this.splitOf(row);
    },
    /** the note of these addresses that only the outside's second address reached; null for none */
    blockedNote(rows: Row[]): BlockedNote | null {
      return blockedNoteOf(rows.map((r) => r.blocked), this.config.external?.firstAddresses || [],
        this.config.language);
    },
    /** a sub-row's name, "Matomo server" or "From outside" (the server's name whole) */
    sideName(side: Side): string {
      return keepServer(translate(side.key === 'server' ? 'FeinwerkUptimeMonitor_UiSourceServer'
        : 'FeinwerkUptimeMonitor_UiSourceOutside'));
    },
    /** a sub-row's uptime; "Not measured" on a past day where nothing was */
    subUptime(side: Side): string {
      return this.uptimeOrNone(side.uptime);
    },
    /** an Uptime cell's value; "Not measured" on a past day where nothing was */
    uptimeOrNone(uptime: string): string {
      return uptime || (this.past ? translate('FeinwerkUptimeMonitor_UiNotMeasured') : '');
    },
    /**
     * the outside's words while its source delivers, also "Not checked" for an address it checks
     * no longer (the narrow list, without cells, leaves them out); once it stopped no words
     */
    hasWords(side: Side): boolean {
      return side.key === 'server' || this.outside || speaks(side);
    },
    /**
     * A sub-row's response in red for a failure, amber when only the Matomo server finds the
     * address down; muted for a side's "up" that the one-sided rule does not count; '' otherwise
     */
    failureTone(side: Side, row: Row): string {
      const other = side.key === 'server' ? row.outside : row.server;
      const tone = sideTone(side, other);
      if (tone === 'down' || tone === 'partial') {
        return `is-${tone}`;
      }
      return uncounted(side, other) ? 'fwum-line--muted' : '';
    },
    /** the Response cell's lines (sides.ts) */
    responseLinesOf(row: Row): Line[] {
      return responseLines(row.server, row.outside);
    },
    /** an agreeing row's value from outside, for screen readers (sides.ts aside) */
    asideOf(row: Row): string {
      return aside(row.server, row.outside);
    },
    /** a figure row's words around its value: "100 % Uptime", "Certificate 63 days" */
    rowWords(figure: Figure): { before: string; after: string } {
      if (figure.key === 'cert') {
        const mark = '\u0001';
        const [before, after = ''] = translate('FeinwerkUptimeMonitor_UiCertificateValue', mark)
          .split(mark);
        return { before, after };
      }
      if (!figure.value) {
        return { before: figure.label, after: '' };
      }
      return {
        before: '',
        after: ` ${figure.key === 'tracker' ? translate('FeinwerkUptimeMonitor_UiTrackerRow')
          : figure.label}`,
      };
    },
    /**
     * What a row says after its value besides the side, in pieces that may wrap. The soonest
     * certificate names its address where the others have another one: the list below may show
     * only what is down
     */
    rowSub(figure: Figure): string[] {
      if (!figure.sub || !this.subSeen(figure) || figure.shared) {
        return [];
      }
      return figure.key === 'cert' ? breakParts(figure.sub) : [figure.brief ?? figure.sub];
    },
    /** one strip's HourStrip (a row, or a pair's strip on a narrow page) */
    stripProps(strip: Strip): StripProps {
      return {
        cells: strip.timeline.cells,
        grain: strip.timeline.grain,
        days: strip.timeline.days || '',
        name: strip.label,
        language: this.config.language,
        timezone: this.config.timezone || '',
        targets: strip.targets,
        small: !this.isPage,
        lane: strip.lane,
        axis: strip.axis,
        // the page's axis has the tracker row's marks, every second one on a narrow page
        marks: this.isPage,
        narrow: this.narrow,
        now: this.tick,
        end: strip.timeline.end || '',
        hrefs: this.dayLinks(strip.timeline),
      };
    },
    /** the target panel, with one address's change open */
    openPanel(key: string): void {
      this.clearNotes();
      this.panelEdit = key;
      this.panelOpen = true;
    },
    /** the Uptime cell's lines (sides.ts) */
    uptimeLinesOf(row: Row): Line[] {
      return uptimeLines(row.server, row.outside, !!this.past);
    },
    /**
     * What each side says, as the Response cell's tooltip (the detail one line leaves out); the
     * outside's reason when it cannot check the address; the server's words with the reason the
     * group's answer line names (textTitle)
     */
    responseTitle(row: Row): string | undefined {
      if (!row.outside) {
        return row.textTitle || undefined;
      }
      const outside = row.outside.outcome === 'not_checkable' && row.outside.title
        ? row.outside.title
        : translate('FeinwerkUptimeMonitor_UiCheckedFromOutsideValue', row.outside.text);
      const server = row.textTitle
        || translate('FeinwerkUptimeMonitor_UiCheckedFromServerValue', row.server.text);
      return `${server}\n${outside}`;
    },
    /**
     * The certificate figure under its days: the host when the figure stands for all the addresses
     * and every one of them has that host (viewers get Matomo's addresses without their URLs, so no
     * host names them all), else the address whose certificate expires first
     */
    certFigureSub(withCert: Row[], soonest: Row): { sub: string; shared: boolean } {
      const shared = withCert.every((r) => r.certDays === soonest.certDays
        && r.certLevel === soonest.certLevel);
      if (shared) {
        return { sub: withCert.every((r) => r.host === soonest.host) ? soonest.host : '', shared };
      }
      return {
        sub: this.isPage ? (this.labels[soonest.key] || soonest.label) : soonest.label, shared,
      };
    },
    /**
     * A group's answer: not reachable only when nothing answered; a partial failure is counted
     * (format.ts sidedStatusOf, the same rule as the admin overview). idSite: the group's (0:
     * Matomo), to know whether its first check runs.
     */
    groupState(rows: Row[], allOff: boolean, idSite = -1): State {
      if (this.firstChecks.includes(idSite) && rows.every((r) => r.outcome === 'none')) {
        // its first check runs or comes next
        return { outcome: 'none', text: translate('FeinwerkUptimeMonitor_UiChecking') };
      }
      if (!rows.length) {
        return allOff
          ? { outcome: 'off', text: translate('FeinwerkUptimeMonitor_UiAllOff') }
          : { outcome: 'none', text: translate('FeinwerkUptimeMonitor_UiNotMeasuredYet') };
      }
      const count = (outcome: string) => rows.filter((r) => r.outcome === outcome).length;
      // every address that is down only from the Matomo server, while the outside reaches it:
      // amber, "not reachable from the Matomo server"; the answer line's cause names the side else
      // while results from outside show, "Not checkable from the Matomo server", as the cells
      const state = sidedStatusOf({
        total: rows.length,
        off: 0,
        up: count('up'),
        down: count('down'),
        stale: count('stale'),
        notCheckable: count('not_checkable'),
      }, rows.filter((r) => r.serverOnlyDown).length, 0, this.showOutside);
      // neither side can check any of them: both named in one sentence (not when the outside has
      // no result yet or an old one)
      if (state.outcome === 'not_checkable' && this.showOutside
        && rows.every((r) => r.outcome !== 'not_checkable'
          || (!!r.outside && r.outside.outcome === 'not_checkable'))) {
        return { outcome: state.outcome, text: translate('FeinwerkUptimeMonitor_UiNotCheckableEither') };
      }
      return state;
    },
    /**
     * "since 10:42 (no connection)": the oldest open outage of the failing addresses; what failed
     * and where ("HTTP status 502, from outside") each only when it is the same for all of them
     */
    downDetail(rows: Row[]): string {
      const down = rows.filter((r) => r.outcome === 'down');
      if (!down.length) {
        return '';
      }
      const keys = down.map((r) => r.key);
      const starts = this.openIncidents
        .filter((i) => i.open && i.type === 'outage' && keys.includes(i.targetKey || ''))
        .map((i) => i.start)
        .sort();
      const parts: string[] = [];
      if (starts.length) {
        // the clock alone only while today is selected: else "since 22:06" reads as that day
        const since = this.todaySelected
          ? keepUnits(clockOrDate(starts[0], this.config.language, this.config.timezone || '',
            this.tick))
          : dateTime(starts[0], this.config.language, this.config.timezone || '');
        const clock = this.todaySelected
          && dayKey(starts[0], this.config.timezone || '') === this.todayDate;
        parts.push(translate(`FeinwerkUptimeMonitor_UiSince${clock ? '' : 'Day'}`, since));
      }
      const shared = (of: (r: Row) => string) => (
        down.every((r) => of(r) === of(down[0])) ? of(down[0]) : ''
      );
      // when every one of them fails only from the Matomo server, the line before names the side
      const side = down.every((r) => r.serverOnlyDown) ? '' : shared((r) => r.causeSide || '');
      const cause = joined(shared((r) => r.cause ?? r.text), side);
      if (cause) {
        parts.push(withNote('', cause).trim());
      }
      return parts.join(' ');
    },
    /**
     * The group's uptime from its hour strip: reachable seconds / measured seconds of the cells up
     * to now, exact and the same as the strip by construction; measured share = measured seconds /
     * seconds of the period up to now of the addresses this server can check, as the strip's
     * tooltip counts. Without the strip: the addresses' uptimes weighted by how long each was
     * measured, rounded to 3 decimals (float sums never show 99.99 % for 100 %). counted: the
     * number of checks instead of the share where they are few (measuredWords). Once the checks
     * from outside have stopped, their share in words is that of the time up to there, as the time
     * after it was not missed; measured stays the share of the period.
     */
    uptimeOf(
      rows: Row[],
      uptimeRows: UptimeRow[],
      timeline: Timeline | null,
      source: 'local' | 'external' = 'local',
      counted = true,
    ): Uptime | null {
      const { language } = this.config;
      if (timeline && timeline.cells.length) {
        const targets = this.measurable(rows, source);
        const end = source === 'external' ? this.outsideEndOf(timeline, targets) : null;
        const known = end && end.began
          ? { ...timeline, measuredSince: new Date(end.began).toISOString() } : timeline;
        const totals = stripTotals(known, this.dataAt, targets);
        if (totals.uptime === null) {
          return null;
        }
        const named = end ? stripTotals(known, end.at, targets) : totals;
        const since = totals.start && !(end && end.began) ? this.sinceText(totals.start) : '';
        return {
          value: percent(totals.uptime, language, 2),
          ...this.measuredWords(named.measured, since, totals.seconds,
            counted ? totals.checks : 0, targets),
          level: '',
          measured: totals.measured,
          uptime: totals.uptime,
          start: totals.start,
          sided: !!end && end.began > 0,
        };
      }
      const keys = rows.map((r) => r.key);
      const own = uptimeRows.filter((r) => r.source === source && keys.includes(r.targetKey));
      // an address without a measurement has no weight
      const weight = own.reduce((sum, r) => sum + measuredShare(r), 0);
      if (!weight) {
        return null;
      }
      const up = own.reduce((sum, r) => sum + (r.uptimePercent ?? 0) * measuredShare(r), 0);
      // measured as the strip counts a cell: when any of the addresses was measured (an
      // address that cannot be checked from this server adds nothing)
      const coverage = Math.max(...own.map(measuredShare));
      const value = Math.round((up / weight) * 1000) / 1000;
      return {
        value: percent(value, language, 2),
        ...this.measuredWords(coverage),
        level: '',
        measured: coverage,
        uptime: value,
        start: 0,
        sided: false,
      };
    },
    /**
     * A group's uptime figure: the server's, or the outside's when the group has results from
     * outside and that side is lower (or the only one), named "from outside". Where the outside
     * measured some of the period and its checks have stopped since, both, each with its side:
     * the lower one alone would stand for a time it did not see, and the server's alone would hide
     * an outage only the outside saw
     */
    groupUptimes(
      rows: Row[],
      uptimeRows: UptimeRow[],
      timelines: [Timeline | null, Timeline | null],
      outside: GroupOutside,
    ): (Uptime & { side: string })[] {
      // one figure for both sides leaves out how many checks the server made: the outside measured
      // the group too, and far more often
      const server = this.uptimeOf(rows, uptimeRows, timelines[0], 'local',
        !outside.strip || !this.outside);
      const other = outside.cells
        ? this.uptimeOf(rows, uptimeRows, outside.strip ? timelines[1] : null, 'external') : null;
      const both = !!server && !!other && !this.outside;
      const out = [];
      if (server && (both || !other || other.uptime >= server.uptime)) {
        const side = both ? translate('FeinwerkUptimeMonitor_UiFromServer') : '';
        out.push({ ...this.sinceStart(server), side });
      }
      if (other && (both || !out.length)) {
        out.push({ ...this.sinceStart(other), side: this.outsideName(timelines[1], this.measurable(rows, 'external')) });
      }
      return out;
    },
    /**
     * A figure has no line under a time axis: where the measuring began inside the period, it says
     * since when itself, so 100 % never stands for days before the first check
     */
    sinceStart(uptime: Uptime): Uptime {
      if (!uptime.start || uptime.sided) {
        return uptime;
      }
      const since = this.sinceText(uptime.start);
      return {
        ...uptime,
        sub: uptime.shown ? joined(since, uptime.sub) : since,
        brief: uptime.shown ? joined(since, uptime.brief) : since,
        shown: true,
      };
    },
    /** a figure's second line is seen: always, an uptime's only where it matters */
    subSeen(figure: Figure): boolean {
      return figure.measured === null || !!figure.shown;
    },
    /**
     * the addresses a strip cell sums: those this server cannot check measure nothing; from
     * outside, those checked from outside that can be checked
     */
    measurable(rows: Row[], source: 'local' | 'external' = 'local'): number {
      return Math.max(1, this.measurableCount(rows, source));
    },
    /**
     * measurable() without its floor of 1: from outside, the addresses with a result it can check
     * now, and on a past day those with an uptime that day (today an address the outside stopped
     * checking has hours earlier today, but no longer counts). Today without any such result (the
     * outside stopped checking all of them), those with an uptime today: never "0 of 2 addresses"
     * next to a measured lane
     */
    measurableCount(rows: Row[], source: 'local' | 'external'): number {
      if (source === 'external') {
        const current = (r: Row) => !!r.outside && r.outside.outcome !== 'none'
          && r.outside.outcome !== 'not_checkable';
        const measured = (r: Row) => !!r.outside && r.outside.uptime !== '';
        if (this.past) {
          return rows.filter((r) => current(r) || measured(r)).length;
        }
        const now = rows.filter(current).length;
        return now > 0 ? now : rows.filter(measured).length;
      }
      return rows.filter((r) => (r.serverOutcome || r.outcome) !== 'not_checkable').length;
    },
    certText(cert: Certificate): string {
      if (cert.level === 'expired') {
        return translate('FeinwerkUptimeMonitor_UiCertificateExpired');
      }
      return keepUnits(cert.daysLeft === 1
        ? translate('FeinwerkUptimeMonitor_UiCertificateDay')
        : translate('FeinwerkUptimeMonitor_UiCertificateDays', String(cert.daysLeft)));
    },
    /**
     * Where an admin of the website changes an address stored with http: Matomo's default comes
     * from the website's URL (Administration > Websites > Manage, the link opens the website's
     * form), so it changes there; one set by hand in the target panel (hintEdit), also from a
     * widget. '' for everyone else and in an embed.
     */
    changeUrl(target: TargetStatus): string {
      if (!this.config.isAdmin || this.config.embedded) {
        return '';
      }
      if (target.urlSource !== 'default') {
        return '';
      }
      return `?${MatomoUrl.stringify({
        module: 'SitesManager',
        action: 'index',
        idSite: String(this.config.idSite),
        period: this.period.period,
        date: this.period.date,
      })}#?editsiteid=${this.config.idSite}`;
    },
    /** Visitors > Uptime of this website for a period and date */
    pageUrl(period: string, date: string): string {
      const params = { idSite: String(this.config.idSite), period, date };
      // a chosen segment stays, as with Matomo's period selector
      const { segment } = MatomoUrl.parsed.value as Record<string, unknown>;
      return `?${MatomoUrl.stringify({ module: 'CoreHome', action: 'index', ...params })}#?${
        MatomoUrl.stringify({
          ...params,
          category: 'General_Visitors',
          subcategory: 'FeinwerkUptimeMonitor_Uptime',
          ...(typeof segment === 'string' && segment !== '' ? { segment } : {}),
        })}`;
    },
    /**
     * A day's link on Visitors > Uptime itself (the strips, the tooltip after a tap, an outage's
     * start): a plain click changes only the address's hash, as Matomo's period selector does, so
     * the page is not loaded anew; a new tab or window takes the link as it is.
     */
    onDayClick(event: MouseEvent): void {
      const link = (event.target as Element | null)?.closest?.(
        'a.fwum-strip__link, a.fwum-strip__tip--link, a.fwum-day-link',
      );
      if (!link || event.defaultPrevented || event.button !== 0 || event.metaKey
        || event.ctrlKey || event.shiftKey || event.altKey || !this.isPage || this.config.inWidget
        || this.config.embedded) {
        return;
      }
      const hash = (link.getAttribute('href') || '').split('#?')[1] || '';
      const date = new URLSearchParams(hash).get('date');
      if (!date || !this.toDay(date)) {
        return;
      }
      awaitOutage(Number((link as HTMLElement).dataset.fwumLeadsTo) || 0, date);
      event.preventDefault();
      // the card's top in view (a link far down on a phone), as a new page would be
      const card = this.$el as HTMLElement;
      const { top } = card.getBoundingClientRect();
      if (top < 0) {
        window.scrollBy(0, top);
      }
    },
    /**
     * This page for a day: only the address's hash changes, as with Matomo's period selector; false
     * where that is not possible
     */
    toDay(date: string): boolean {
      if (!MatomoUrl.hashParsed || !MatomoUrl.updateHash) {
        return false;
      }
      // a comparison belongs to the period it was made for, as with Matomo's period selector
      const rest: Record<string, unknown> = { ...MatomoUrl.hashParsed.value };
      delete rest.comparePeriods;
      delete rest.compareDates;
      delete rest.comparePeriodType;
      MatomoUrl.updateHash({ ...rest, period: 'day', date } as Record<string, string>);
      return true;
    },
    /**
     * The addresses of the day's outages, each group named once, "Matomo: JavaScript tracker,
     * Interface and Tracker endpoint", then the website's
     */
    namedOutages(outages: Incident[]): string {
      const { language } = this.config;
      const matomo: string[] = [];
      const site: string[] = [];
      // in the order of the outage list's row (OutageList what()): by kind, then key
      outages.filter((i, n, all) => all.findIndex((o) => o.targetKey === i.targetKey) === n)
        .sort((a, b) => KIND_ORDER.indexOf(a.kind || '') - KIND_ORDER.indexOf(b.kind || '')
          || (a.targetKey || '').localeCompare(b.targetKey || ''))
        .forEach((i) => {
          const name = this.names[i.targetKey || ''] || i.targetKey || '';
          (groupOf(i) === 'matomo' ? matomo : site).push(name);
        });
      const parts: string[] = [];
      if (matomo.length) {
        parts.push(translate('FeinwerkUptimeMonitor_UiMatomoTarget', listOf(matomo, language)));
      }
      if (site.length) {
        parts.push(listOf(site, language));
      }
      return parts.join(this.marks.semicolon);
    },
  },
});
</script>
