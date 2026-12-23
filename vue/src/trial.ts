/*!
 * Matomo - free/libre analytics platform
 *
 * @link    https://matomo.org
 * @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later
 */

import { translate } from 'CoreHome';

/** The free trial of Uptime Monitor Pro for a super user; url: the window in Matomo to start it */
export interface ProTrial {
  days: string;
  /** as the store writes it, '' when unknown */
  price: string;
  url: string;
}

/** The price beside a trial; where a line breaks in it, the amount keeps its currency. */
export function priceText(price: string | undefined): string {
  return (price || '').replace(/(\d) (?=[^\d\s/])/g, '$1\u00a0');
}

/**
 * The free trial of a paid plugin in the notes about it, "Try it free for 30 days, no payment
 * details"; '' without one. Only a super user can start a trial, in Matomo: a note whose link leads
 * to the store page instead (external: an admin of a website) says that the super user can; short:
 * in the dashboard card.
 */
export function trialText(
  days: string | undefined,
  external: boolean | undefined,
  short = false,
): string {
  if (!days) {
    return '';
  }
  if (external === false) {
    return translate('FeinwerkUptimeMonitor_PremiumTrial', days);
  }
  return translate(short ? 'FeinwerkUptimeMonitor_PremiumTrialAdminShort'
    : 'FeinwerkUptimeMonitor_PremiumTrialAdmin', days);
}
