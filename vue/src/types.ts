/*!
 * Matomo - free/libre analytics platform
 *
 * @link    https://matomo.org
 * @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later
 */

import type { PromoVariables } from './PromoLine.vue';
import type { ProTrial } from './trial';
import type { PromoCardVariables } from './PromoCard.vue';
import type { Side } from './sides';
import type { BlockedKind } from './hints';

export type Outcome = 'up' | 'down' | 'not_checkable';

export interface State {
  outcome: Outcome;
  error: string | null;
  note: string | null;
  httpStatus: number | null;
  responseMs: number | null;
  checkedAt: string;
  stale: boolean;
}

export interface Certificate {
  notAfter: string;
  daysLeft: number;
  level: 'ok' | 'warning' | 'critical' | 'expired';
}

export interface TargetStatus {
  targetKey: string;
  kind: string;
  url: string | null;
  urlSource: string;
  enabled: boolean;
  lastCheckedAt: string | null;
  /** the Matomo server never checks this address (e.g. a private one while not allowed) */
  serverRefuses?: boolean;
  states: { local?: State; external?: State };
  certificate: Certificate | null;
}

export interface Processing {
  samples: number;
  p50Ms: number | null;
  p95Ms: number | null;
  maxMs: number | null;
  from: string;
  to: string;
  /** the super users' setting "Slow tracker from (ms)" */
  limitMs?: number;
  /** p50Ms is above limitMs from 20 measured requests on (the server's rule, as Sentinel's U04) */
  slow?: boolean;
}

/**
 * the outage of Matomo's interface that only the missing login host made (setLoginHost, outage):
 * clearLoginHostOutage counts it as reachable
 */
export interface LoginOutage {
  idIncident: number;
  start: string;
  end: string;
}

export interface Status {
  targets: TargetStatus[];
  processing: Processing | null;
  /** super users only (empty for others): the PHP functions the latest check run did not find */
  disabledPhpFunctions?: string[];
  /** super users only: those functions are missing because PHP's curl extension is not installed */
  curlExtensionMissing?: boolean;
  /**
   * idSite 0, super users only: the other host the check of the interface ended on, probably
   * Matomo's single sign-on; null without one
   */
  suggestedLoginHost?: string | null;
  /**
   * idSite 0, super users only: that host once the settings name it, until a check has used it
   */
  loginHostPending?: string | null;
  /** idSite 0, super users only: the login host of the settings the interface is up through */
  loginHostInUse?: string | null;
  /** idSite 0, super users only: while it can be counted as reachable */
  loginHostOutage?: LoginOutage | null;
  /**
   * results from outside count now, as of this answer: the request may have fetched them after the
   * page was made (ExternalSource.active is as old as the page)
   */
  outsideActive: boolean;
  /**
   * when the latest results from outside had arrived that this answer knows; null while none
   * count. Two answers that differ here were not given from the same results (api.ts resultsTime)
   */
  outsideResultsAt: string | null;
  /**
   * while results from outside count no longer: when one of these addresses was last checked from
   * there, or when the last results came once their source ended its checks; null while they count,
   * and when neither is known
   */
  outsideLastAt?: string | null;
}

export interface UptimeRow {
  targetKey: string;
  kind: string;
  source: 'local' | 'external';
  uptimePercent: number | null;
  coveragePercent: number;
  outages: number;
  samples: number;
  p50Ms: number | null;
  p95Ms: number | null;
  maxMs: number | null;
}

export interface SeriesPoint {
  time: string;
  source: string;
  samples: number;
  p50Ms: number | null;
  p95Ms: number | null;
  maxMs: number | null;
  uptimePercent: number | null;
  /** with a grain: how many of the samples the values come from (the checks that succeeded) */
  upSamples?: number;
  /**
   * with a grain, the processing time only: the server judges this hour or day slow (its median
   * above the limit "Slow tracker from (ms)", from 20 measured requests on)
   */
  slow?: boolean;
  /**
   * days of the processing time: how many of its hours were slow by the same rule; null once the
   * hourly values are gone
   */
  slowHours?: number | null;
}

/** One cell of the hour strip (API getTimeline): an hour, or a day for longer periods. */
export interface TimelineCell {
  /** start of the hour or day, ISO time in UTC */
  time: string;
  /** measured seconds, summed over every check target of the website */
  measuredSeconds: number;
  upSeconds: number;
  /**
   * how many checks the cell stands for: per hour the most any one address had, summed over the
   * cell (missing: not known)
   */
  checks?: number;
  /** future: the cell starts after now (the strip has a fixed axis for the whole period) */
  state: 'up' | 'down' | 'partial' | 'none' | 'future';
}

export interface Timeline {
  grain: 'hour' | 'day';
  /** with grain day: days in the website's timezone (local) or UTC days (long periods, old data) */
  days?: 'local' | 'utc' | null;
  cells: TimelineCell[];
  /**
   * the end of the last cell (ISO): the period's end, with UTC days the end of the last one; a
   * day of a clock change at the period's end has 23 or 25 hours. Missing: the last cell is taken
   * as a whole hour or day
   */
  end?: string;
  /** the first measured hour of the strip's addresses at any time (null: never) */
  firstMeasured?: string | null;
  /** when their measuring began, where that is inside the period (ISO); null: before it, never */
  measuredSince?: string | null;
}

/** One address as the uptime page and the widgets list it (current state, period uptime). */
export interface AddressRow {
  key: string;
  label: string;
  /**
   * the address's state (with results from outside: from both sides, down when either finds it
   * down)
   */
  outcome: string;
  /**
   * its colour: the state, amber (partial) when only the Matomo server finds it down and the
   * outside reaches it
   */
  tone: string;
  /** down only from the Matomo server while the outside reaches it now */
  serverOnlyDown: boolean;
  /**
   * its response in a few words, as one line shows it (with results from outside: the first line)
   */
  text: string;
  /**
   * its words with the reason, as the Response's tooltip, while the group's answer line names that
   * reason and text leaves it out; undefined otherwise
   */
  textTitle?: string;
  title: string;
  uptime: string;
  cert: string;
  certLevel: string;
  /** days until the certificate expires (null: no certificate) */
  certDays: number | null;
  checkedAt: string;
  /** the address's host ('' when the API sends no address, e.g. Matomo's own to non-super users) */
  host: string;
  /** a past day or period: the dot follows its uptime, up, partial or none; '' for today */
  dayOutcome: string;
  /** not checkable because the file is larger than the 4 MB the check reads (note too_large) */
  tooLarge: boolean;
  /**
   * the note of the Matomo server's current result when it cannot check the address (php_disabled,
   * internet_off: nothing was sent; needs_intl: the name needs PHP's intl), else null
   */
  serverNote?: string | null;
  /**
   * the Matomo server cannot check it for a reason of its own (nothing sent, a file too large to
   * read), not the general one (firewall, private address, password); known also without the note
   */
  serverOwnReason?: boolean;
  /**
   * today, an address that can be reached: what its owner should know (hints.ts), '' for nothing;
   * hintHref: where an admin changes the address ('' for nobody else, or nothing to change)
   */
  hint: string;
  hintHref: string;
  /** hintEdit: the address was set by hand, an admin changes it in the target panel (key) */
  hintEdit: boolean;
  /** with hintEdit: the address with https, which one click saves */
  hintHttps?: string;
  /**
   * today: only the second address of the outside service reached it (note source_blocked), and
   * whose firewall to look at; a short marker under the address, the group says the rest once
   * (hints.ts blockedNoteOf); '' for nothing
   */
  blocked: BlockedKind | '';
  /**
   * there is such a hint or marker now, also on the page of a past period (its "Now" line counts
   * them)
   */
  hinted: boolean;
  /**
   * Matomo's interface, today, for super users on the page: the login host of the settings it is up
   * through (getStatus loginHostInUse, LoginHostLine.vue); '' for nothing
   */
  loginHost?: string;
  /** checked from the Matomo server alone (with results from outside, outcome combines both) */
  serverOutcome?: string;
  /** what failed, for the answer line */
  cause?: string;
  /** with results from outside: "from outside" or "from the Matomo server" when it alone fails */
  causeSide?: string;
  /**
   * the Matomo server's side: its outcome, words (short while results from outside show) and uptime
   */
  server: Side;
  /** checked from outside: only while a source of such results is active (ScreenConfig.external) */
  outside?: Side | null;
}

/** The plugin that adds results checked from outside (ScreenProps::external). */
export interface ExternalSource {
  /** delivering: licensed and it reached its service within two hours */
  active: boolean;
  name: string;
  reachedAt: string | null;
  /** its settings page, relative to Matomo; admins only */
  settingsUrl: string | null;
  /** the active source sends alerts for outages itself (the admin page's alert row names it) */
  alerts?: boolean;
  /**
   * when its latest results arrived, as the page was made (null: none yet); reachedAt also moves
   * with a push. The page and the widgets tell by it whether newer ones came while they load; the
   * overview's answer has a newer one (SiteOverview.outsideSource)
   */
  resultsAt?: string | null;
  /** until when somebody paused all of its alerts (admin page only); null: nobody, or unknown */
  pausedUntil?: string | null;
  /**
   * how much newer (seconds) one side's result must be than the start of the other side's failure
   * to count (Freshness::sidesMargin(); sides.ts SIDES_MARGIN_SECONDS without it)
   */
  sidesMargin?: number;
  /**
   * the outside service's first source addresses, which the note of a group whose addresses are
   * reached only through the second one names, with one Copy for all of them; admins of the
   * website and super users only, else empty
   */
  firstAddresses?: string[];
}

export interface Incident {
  idIncident: number;
  /** cleared: no outage after all (LoginOutage), it stays in the list and counts nowhere */
  type: 'outage' | 'gap' | 'cleared';
  targetKey: string | null;
  kind: string | null;
  source: string;
  start: string;
  end: string | null;
  durationSeconds: number;
  /** the part inside the requested period: its start (the later of start and the period's) */
  startInPeriod: string;
  /** and its length, up to the period's end or now (0: the outage only touches the period) */
  durationInPeriodSeconds: number;
  open: boolean;
  /**
   * from outside, and still open at its end: the checks of its address from there ended then (the
   * API), or their source stopped (outages.ts knownUntil), so nobody saw the outage end
   */
  openAtEnd?: boolean;
  cause: string | null;
  detail: string | null;
  failedChecks: number;
  /**
   * the outage of the interface that only the missing login host made, while clearLoginHostOutage
   * accepts it; super users only, else false
   */
  clearable: boolean;
}

export interface TargetRow {
  targetKey: string;
  kind: string;
  url: string | null;
  urlSource: 'default' | 'detected' | 'manual';
  enabled: boolean;
  lastCheckedAt: string | null;
  /**
   * Matomo's own addresses (getTargets, super users): the address a reset checks from the next run
   * on, and where it comes from; null otherwise
   */
  resetUrl?: string | null;
  resetFrom?: 'setting' | 'matomo' | null;
}

export interface Suggestion {
  idSite: number;
  key: string;
  kind: string;
  url: string;
}

/**
 * What the panel "Check targets" leaves to the screen behind it: whether anything was saved,
 * whether an address that is switched on was changed or added, so that it is checked at once, and
 * the keys of the changed ones
 */
export type PanelOutcome = [boolean, boolean, string[]];

export interface SiteOverview {
  idSite: number;
  name: string;
  /** the website's timezone (Matomo's names, also "UTC+2"; UTC for Matomo itself) */
  timezone: string;
  targets: number;
  down: number;
  notCheckable: number;
  stale: number;
  /** switched-on targets that answered at their last check */
  up: number;
  /** switched-off targets */
  off: number;
  lastCheckedAt: string | null;
  certificateDaysLeft: number | null;
  /** the level of that soonest certificate, as the uptime page colours it */
  certificateLevel?: 'ok' | 'warning' | 'critical' | 'expired' | null;
  /** Matomo's row: the websites whose Tag Manager container is not reachable */
  containersDown?: Array<{ idSite: number; name: string }>;
  /** Matomo's row: tracker and/or js set by hand, so the setting "Tracker address" is not used */
  trackerSetByHand?: string[];
  /** Matomo's row: the other host the check of the interface ended on (getStatus) */
  suggestedLoginHost?: string | null;
  /** Matomo's row, as getStatus names them: the setting's host that no check has used yet, ... */
  loginHostPending?: string | null;
  /** ... the one the interface is up through, */
  loginHostInUse?: string | null;
  /** ... and the outage only the missing host made, while it can be counted as reachable */
  loginHostOutage?: LoginOutage | null;
  /**
   * Matomo's row: the plugin that delivers results from outside now, when the latest arrived,
   * whether it sends alerts and until when they are paused, as of this answer (the request may have
   * fetched them; ExternalSource is as old as the page); null while none delivers
   */
  outsideSource?: {
    resultsAt: string | null; alerts: boolean; pausedUntil?: string | null;
  } | null;
  /** how many of notCheckable cannot be checked from outside either */
  notCheckableOutside?: number;
  /** how many of down only the Matomo server finds down while the outside reaches them */
  downFromServerOnly?: number;
  /** how many of down only the outside finds down */
  downFromOutsideOnly?: number;
  /** switched-on addresses that can be reached but have something to correct (hints.ts) */
  hints?: number;
}

export interface ScreenConfig {
  /**
   * a plugin that delivers results from outside is there, and asking for the status may make it
   * fetch new ones (api.ts outsideFirst); for viewers too, also while external is null
   */
  outsideFetches?: boolean;
  idSite: number;
  variant: 'page' | 'matomo' | 'site' | 'admin';
  isSuperUser: boolean;
  isAdmin: boolean;
  /**
   * whether getStatus gives this user the notes of the website's addresses and of Matomo's own
   * (NoteAccess): without them a missing note says nothing; missing: as with them
   */
  notes?: { site: boolean; matomo: boolean };
  language: string;
  queuedTracking: boolean;
  sentinel: 'active' | 'old' | 'inactive' | 'absent';
  /** the installed Sentinel's version (admin page only) */
  sentinelVersion?: string | null;
  /** admin page: Sentinel's settings for the whole instance (its tab from 5.4.0 on) */
  sentinelSettings?: string | null;
  /** the super-user setting "Allow private addresses" is on */
  allowPrivate?: boolean;
  /**
   * the page and the website widget: Matomo has an address of this website to check (not for an
   * app); without one a check finds none, and they say so. Missing: as with one
   */
  hasAddress?: boolean;
  /** super users: the setting "Login host for single sign-on" is fixed in config.ini.php */
  loginHostFixed?: boolean;
  /** the uptime page shown as a widget (on a dashboard or embedded): it brings its own padding */
  inWidget?: boolean;
  embedded: boolean;
  feedback: { enabled: boolean; supportUrl: string; version: string } | null;
  /** the website's name (idSite 0: Matomo) */
  siteName?: string;
  /** the website's timezone (Matomo's names, also "UTC+2"); times on the screens follow it */
  timezone?: string;
  /** admin page, and the page for super users (cron hint): whether a system cron runs the checks */
  cron?: { active: boolean; intervalSeconds: number | null } | null;
  /**
   * admin page: the PHP functions the latest check run did not find (disable_functions), the
   * reason why its results cannot be checked; empty or null while the checks run
   */
  disabledPhpFunctions?: string[] | null;
  /** admin page: those functions are missing because PHP's curl extension is not installed */
  curlMissing?: boolean | null;
  /**
   * admin page: how the server's PHP sends the checks (getStatus transport): curl_multi,
   * curl_exec, streams or none; a neutral line for curl_exec and streams
   */
  transport?: string | null;
  /**
   * Matomo's internet features are off ([General] enable_internet_features = 0) without the
   * opt-in: no check is sent, every address reads not checkable (note internet_off)
   */
  internetOff?: boolean;
  /** admin page: Matomo's own addresses answer only after the redirect to https (https_redirect) */
  httpsRedirect?: boolean | null;
  /** anonymous viewers get no data about Matomo itself (API idSite 0) */
  isAnonymous?: boolean;
  /** the kit's tip line (Promo\PromoLine::current()): admins only, never embedded */
  promo?: PromoVariables | null;
  /**
   * the store page of Uptime Monitor Pro (Promo\ProLink), for one sentence after the plugin's own
   * limit; null: no such sentence (no super user, promotions off, Pro installed, a widget)
   */
  proUrl?: string | null;
  /** the free trial of it that this Matomo can start (ProLink::trial()), null without one */
  proTrial?: ProTrial | null;
  /** the kit's card in dashboard widgets (Promo\PromoCard): admins only, dashboards only */
  promoCard?: PromoCardVariables | null;
  /**
   * results checked from outside: null without such a plugin (the screens as before); a source
   * that is not active reaches admins only
   */
  external?: ExternalSource | null;
  cronLine?: string;
}
