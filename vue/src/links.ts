/*!
 * Matomo - free/libre analytics platform
 *
 * @link    https://matomo.org
 * @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later
 */

import { MatomoUrl } from 'CoreHome';

/** Visitors > Uptime of a website for today (the admin overview's links) */
export function uptimePageToday(idSite: number): string {
  const query = MatomoUrl.stringify({
    module: 'CoreHome', action: 'index', idSite, period: 'day', date: 'today',
  });
  const hash = MatomoUrl.stringify({
    idSite,
    period: 'day',
    date: 'today',
    category: 'General_Visitors',
    subcategory: 'FeinwerkUptimeMonitor_Uptime',
  });
  return `?${query}#?${hash}`;
}

/**
 * The cron row of Administration > Diagnostic > Uptime Monitor, below its list of websites: the id
 * and the hash of a link to it (Matomo's own form of an anchor, "#/id": it scrolls there when the
 * page is ready, AdminPage.vue again and with the focus once the list above it has loaded)
 */
export const CRON_ROW = 'fwum-cron';
export const CRON_HASH = `#/${CRON_ROW}`;

/**
 * The reset question of one of Matomo's own addresses set by hand on the same page: this hash
 * followed by the address's kind (tracker or js). The link "Use the setting again" under the
 * setting "Tracker address" leads there (SystemSettings::RESET_LINK builds the same address).
 */
export const RESET_HASH = '#/fwum-reset-';

/** the kind a hash of RESET_HASH names, '' for any other hash */
export function resetKindOf(hash: string): string {
  const kind = hash.indexOf(RESET_HASH) === 0 ? hash.slice(RESET_HASH.length) : '';
  return ['ui', 'tracker', 'js'].includes(kind) ? kind : '';
}
