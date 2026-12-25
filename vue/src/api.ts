/*!
 * Matomo - free/libre analytics platform
 *
 * @link    https://matomo.org
 * @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later
 */

import { AjaxHelper, Matomo } from 'CoreHome';
import {
  Incident, LoginOutage, SeriesPoint, SiteOverview, Status, Suggestion, TargetRow, Timeline,
  UptimeRow,
} from './types';
import { ANSWER_LIMIT, SHORT_LIMIT, withinLimit } from './timeLimit';

const MODULE = 'FeinwerkUptimeMonitor';

/** the API's limit of getIncidents: recentIncidents asks for all it gives */
export const RECENT_LIMIT = 1000;

export interface Period {
  period: string;
  date: string;
}

/**
 * Identical reads at the same time (the widgets side by side on a dashboard, the page and its
 * widget) share one request until it is answered; a change (post) ends the sharing, so a read after
 * it never gets an answer from before it. Nor may a read wait for a request that is never answered
 * (timeLimit.ts): the sharing also ends with Matomo's event for another date or menu item, right
 * after which it aborts every request that runs, and after ANSWER_LIMIT (a lost connection)
 */
const inFlight = new Map<string, Promise<unknown>>();

/**
 * while the latest results from outside arrived not longer ago than this (ms), nothing new is
 * fetched: the plugin that delivers them asks its service at most every five minutes, also after
 * a try that brought none
 */
const NEW_ENOUGH = 240000;

/** The request for the status that goes first (outsideFirst). */
interface Fetching {
  /** its answer, for those who wait before they ask */
  first: Promise<number | null>;
  /** when results arrived that the first answer did not know; 0: none did */
  later: Promise<number>;
  /** later is known */
  over: boolean;
  /** until then (browser's clock) nothing new is fetched; Infinity while first is on its way */
  until: number;
}
let fetching: Fetching | null = null;

/** the latest results from outside (ms, resultsTime) that a screen was made with */
let newestMade = 0;

Matomo.on('matomoPageChange', () => {
  inFlight.clear();
  if (fetching && !fetching.over) {
    fetching = null;
  }
});

/** When the latest results from outside had arrived that this answer knows (ms); 0: none count */
export function resultsTime(status: Status | null): number {
  return (status && Date.parse(status.outsideResultsAt || '')) || 0;
}

/** whether nothing newer is fetched yet; abs: a clock that runs behind the server's says nothing */
function newEnough(arrived: number): boolean {
  return Math.abs(Date.now() - arrived) < NEW_ENOUGH;
}

/** each caller gets its own copy: a screen may change what it got */
function copy<T>(value: T): T {
  return value === undefined ? value : JSON.parse(JSON.stringify(value));
}

/**
 * Every read goes through here. All rows: over HTTP Matomo cuts a plain list at 100 rows ([General]
 * API_datatable_default_limit) unless the request names filter_limit, so a year of days, more than
 * 100 websites or more than 100 outages would come in part. A method's own bounds (the limit of
 * getIncidents) stay as they are. share false: a request of its own, never the answer of one that
 * is already under way.
 */
function read<T>(
  method: string,
  params: Record<string, unknown>,
  options: { createErrorNotification?: boolean } = {},
  share = true,
): Promise<T> {
  const request = { method: `${MODULE}.${method}`, filter_limit: -1, ...params };
  const key = JSON.stringify([request, options.createErrorNotification !== false]);
  let shared = share ? inFlight.get(key) as Promise<T> | undefined : undefined;
  if (!shared) {
    const started = AjaxHelper.fetch<T>(request, options);
    shared = started;
    if (share) {
      inFlight.set(key, started);
    }
    const forget = () => {
      if (inFlight.get(key) === started) {
        inFlight.delete(key);
      }
    };
    started.then(forget, forget);
    window.setTimeout(forget, ANSWER_LIMIT);
  }

  return shared.then((value) => copy(value));
}

/** A failing read leaves the page as it is or shows its error in place: no toast. */
function getQuietly<T>(method: string, params: Record<string, unknown>): Promise<T> {
  return read<T>(method, params, { createErrorNotification: false });
}

/** A failing read shows Matomo's toast. */
function get<T>(method: string, params: Record<string, unknown>): Promise<T> {
  return read<T>(method, params);
}

/** Changes report their error in place (panel, Check now): no second toast by Matomo. */
function send<T>(method: string, params: Record<string, unknown>): Promise<T> {
  inFlight.clear();
  return AjaxHelper.fetch<T>(
    { method: `${MODULE}.${method}` },
    { postParams: params, createErrorNotification: false },
  ).finally(() => inFlight.clear());
}

/** A change whose answer never comes fails after ANSWER_LIMIT: its button is there again. */
function post<T>(method: string, params: Record<string, unknown>): Promise<T> {
  return withinLimit(send<T>(method, params));
}

export const api = {
  /**
   * Asking for the status makes the plugin that delivers results from outside fetch new ones, and
   * whatever is asked beside it, by any screen of the browser page, is answered without them. So
   * one request for the status goes first, for all of them. first: what to wait for before asking,
   * null while the results are new enough; it gives when the latest had arrived (resultsTime), null
   * without an answer within a few seconds. later: when newer ones arrived after all, because that
   * answer took longer, or because it brought nothing new, as while another request fetches them
   * (the cron, a widget in a frame of its own): then one more question a few seconds later. Neither
   * ever resolves once Matomo aborted its request.
   */
  outsideFirst(idSite: number): { first: Promise<number | null> | null; later: Promise<number> } {
    if (!fetching || Date.now() >= fetching.until) {
      const ask = () => api.statusQuietly(idSite).then(resultsTime);
      const answer = ask();
      const mine: Fetching = {
        first: Promise.resolve(null),
        later: Promise.resolve(0),
        over: false,
        until: Infinity,
      };
      mine.first = new Promise((resolve) => {
        const goOn = (arrived: number | null) => {
          if (fetching === mine) {
            mine.until = arrived && newEnough(arrived) ? arrived + NEW_ENOUGH
              : Date.now() + NEW_ENOUGH;
            resolve(arrived);
          }
        };
        withinLimit(answer, SHORT_LIMIT).then(goOn, () => goOn(null));
      });
      mine.later = answer.then((arrived) => (newEnough(arrived) ? arrived
        : new Promise<number>((resolve, reject) => {
          window.setTimeout(() => {
            if (fetching === mine) {
              ask().then(resolve, reject);
            }
          }, SHORT_LIMIT);
        }))).catch(() => 0).then((arrived) => {
        mine.over = true;
        return arrived;
      });
      fetching = mine;
    }
    return { first: fetching.over ? null : fetching.first, later: fetching.later };
  },
  /**
   * When the latest results from outside arrived by now; not asked while known are new enough.
   * known without an answer within a few seconds: a screen that has all its data waits for this
   */
  outsideNow(idSite: number, known: number): Promise<number> {
    return newEnough(known) ? Promise.resolve(known)
      : withinLimit(api.statusQuietly(idSite), SHORT_LIMIT).then(resultsTime).catch(() => known);
  },
  /**
   * What is read from now on joins no request that runs already: those may have been aborted, or
   * sent before new results from outside arrived
   */
  askAnew(): void {
    inFlight.clear();
  },
  /**
   * A new screen, made with the results from outside of this time: with newer ones than any screen
   * before it (a widget loaded again by its icon), requests that still run may be from before them
   */
  screenMade(arrived: number): void {
    if (arrived > newestMade) {
      newestMade = arrived;
      api.askAnew();
    }
  },
  status(idSite: number): Promise<Status> {
    return get('getStatus', { idSite });
  },
  /** timezoneOf: for idSite 0 next to a website, the website whose day the period follows */
  uptime(idSite: number, period: Period, timezoneOf = 0): Promise<UptimeRow[]> {
    return get('getUptime', { idSite, ...period, timezoneOf });
  },
  /** grain timeline: the values of the period's strip cells (hours, or days); else the default */
  responseTimes(
    idSite: number,
    period: Period,
    targetKey: string,
    timezoneOf = 0,
    grain: 'timeline' | '' = '',
  ): Promise<SeriesPoint[]> {
    return get('getResponseTimes', {
      idSite, ...period, targetKey, timezoneOf, ...(grain ? { grain } : {}),
    });
  },
  /**
   * From both sides. limit: 1 to 1000 per request; the page asks for more with "Show more"
   */
  incidents(idSite: number, period: Period, timezoneOf = 0, limit = 100): Promise<Incident[]> {
    return get('getIncidents', {
      idSite, ...period, limit, timezoneOf, source: 'all',
    });
  },
  /**
   * The outages still open now from the Matomo server ("since when" in the answer line), whatever
   * period is viewed; with results from outside recentIncidents has them
   */
  openIncidents(idSite: number, timezoneOf = 0): Promise<Incident[]> {
    return getQuietly('getIncidents', {
      idSite,
      period: 'day',
      date: 'today',
      state: 'open',
      limit: 100,
      timezoneOf,
      source: 'local',
    });
  },
  /**
   * The outages open now or ended since yesterday (the website's days), from both sides, for the
   * one-sided rule (sides.ts aloneDown): an outage the other side closed after a failing check from
   * before midnight still counts. Newest start first, so a list cut at the limit may leave out an
   * old open outage (the page then counts them as not known).
   */
  recentIncidents(idSite: number, timezoneOf = 0): Promise<Incident[]> {
    return getQuietly('getIncidents', {
      idSite,
      period: 'range',
      date: 'last2',
      state: 'all',
      limit: RECENT_LIMIT,
      timezoneOf,
      source: 'all',
    });
  },
  /**
   * The hour strip: one cell per hour (a day) or per day, checked from the Matomo server (source
   * local) or from outside (external, where another plugin added such results). group matomo:
   * Matomo's addresses and the website's containers; website: the website without its
   * containers. A failing strip leaves the page as it is: no toast.
   */
  timeline(
    idSite: number,
    period: Period,
    group: 'matomo' | 'website',
    source: 'local' | 'external' = 'local',
  ): Promise<Timeline> {
    return getQuietly('getTimeline', {
      idSite,
      ...period,
      source,
      group,
    });
  },
  targets(idSite: number): Promise<{ targets: TargetRow[]; suggestions: Suggestion[] }> {
    // the panel shows its own error and a Try again
    return getQuietly('getTargets', { idSite });
  },
  overview(): Promise<SiteOverview[]> {
    // the admin page shows its own error block with the API's message and a Try again
    return getQuietly('getSitesOverview', {});
  },
  addTarget(idSite: number, kind: string, url: string): Promise<TargetRow> {
    return post('addTarget', { idSite, kind, url });
  },
  updateTarget(
    idSite: number,
    targetKey: string,
    url: string,
    enabled: string,
  ): Promise<TargetRow> {
    return post('updateTarget', {
      idSite, targetKey, url, enabled,
    });
  },
  deleteTarget(idSite: number, targetKey: string): Promise<unknown> {
    return post('deleteTarget', { idSite, targetKey });
  },
  /**
   * getStatus without a toast: whether a check that runs has brought results by now, or whether
   * results from outside came meanwhile. A request of its own each time: one whose connection was
   * lost never answers, nor would a shared one
   */
  statusQuietly(idSite: number): Promise<Status> {
    return read('getStatus', { idSite }, { createErrorNotification: false }, false);
  },
  /**
   * the login host of single sign-on: saved, and Matomo's own addresses checked at once. Without
   * the limit, as checkNow: who waits for it sets one, and an answer after that counts as well
   */
  setLoginHost(host: string): Promise<{
    loginHost: string; locked: boolean; outage: LoginOutage | null;
  }> {
    return send('setLoginHost', { host });
  },
  /**
   * counts the outage setLoginHost named as reachable; locked: another run goes, no change. Without
   * the limit, as setLoginHost
   */
  clearLoginHostOutage(idIncident: number): Promise<{ cleared: boolean; locked: boolean }> {
    return send('clearLoginHostOutage', { idIncident });
  },
  /** without the limit: a check may take longer, so who waits for it sets one (withinLimit) */
  checkNow(idSite: number): Promise<{ locked: boolean }> {
    return send('checkNow', { idSite });
  },
};
