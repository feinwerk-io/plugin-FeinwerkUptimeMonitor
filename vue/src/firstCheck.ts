/*!
 * Matomo - free/libre analytics platform
 *
 * @link    https://matomo.org
 * @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later
 */

import { api } from './api';
import { withinLimit } from './timeLimit';
import { SiteOverview, TargetStatus } from './types';

/**
 * The first check runs by itself: Visitors > Uptime and the administration page ask for it once
 * where nothing was ever checked, instead of leaving an empty page until the next regular run.
 */

/** the administration page checks at most this many websites by itself, one after the other */
export const FIRST_WEBSITES = 10;

/** how long until a page looks again for the results of a check another one asked for (ms) */
export const LOOK_AGAIN = 4000;

/**
 * The websites (0: Matomo) a first check was asked for since the browser loaded the page, and
 * whether its answer is still to come. Kept here and not on a screen: Matomo builds the page anew
 * for every date and aborts its requests, while the server goes on with the check. So the new page
 * knows that it runs, and a check that brought nothing is not asked for again.
 */
const asked = new Map<number, boolean>();

/** once per website and browser page */
export function firstCheckAsked(idSite: number): boolean {
  return asked.has(idSite);
}

/** asked for, and neither answered nor given up yet (withinLimit) */
export function firstCheckRuns(idSite: number): boolean {
  return asked.get(idSite) === true;
}

/** no first check of this website any more in this browser page (one before it was refused) */
export function skipFirstCheck(idSite: number): void {
  asked.set(idSite, asked.get(idSite) === true);
}

/** Asks for the first check; false when another run was going. Fails like any request. */
export function askFirstCheck(idSite: number): Promise<boolean> {
  asked.set(idSite, true);
  return withinLimit(api.checkNow(idSite)).then((answer) => !answer.locked)
    .finally(() => asked.set(idSite, false));
}

/**
 * Whether these addresses (a website's, or Matomo's own) wait for their first check: there are none
 * yet (the first run finds them), or no switched-on one has a result from either side. Not when all
 * are switched off or the server never checks one: a check changes nothing the page says.
 */
export function neverChecked(targets: TargetStatus[]): boolean {
  if (!targets.length) {
    return true;
  }
  const on = targets.filter((t) => t.enabled);
  return on.length > 0
    && on.every((t) => !t.states.local && !t.states.external && !t.serverRefuses);
}

/** a row of the overview (getSitesOverview) whose switched-on addresses have no result yet */
export function rowNeverChecked(row: SiteOverview): boolean {
  return row.targets > 0 && row.up + row.down + row.notCheckable + row.stale === 0;
}

/**
 * No check ran on this Matomo yet: the overview is empty, or some address waits and none was ever
 * checked. Addresses the server never checks count as not checkable from the start, so they alone
 * say nothing.
 */
export function overviewNeverChecked(rows: SiteOverview[]): boolean {
  return rows.every((row) => !row.lastCheckedAt && row.up + row.down + row.stale === 0)
    && (!rows.length || rows.some(rowNeverChecked));
}
