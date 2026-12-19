/*!
 * Matomo - free/libre analytics platform
 *
 * @link    https://matomo.org
 * @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later
 */

import { translate } from 'CoreHome';
import { State } from './types';

export interface Hint {
  text: string;
  /** the address itself should change (it is stored with http, only https works) */
  change: boolean;
}

/**
 * What the owner of an address that can be reached should know (the notes https_only, ipv4_tls,
 * ipv4_connect, ipv6_tls and ipv6_connect of getStatus): a quiet line under the address, no
 * warning: what it means first, then the cause. Null without such a note and for a result that no
 * longer counts.
 */
export function hintOf(state: State | null | undefined): Hint | null {
  if (!state || state.stale || state.outcome !== 'up' || !state.note) {
    return null;
  }
  if (state.note === 'https_only') {
    return { text: translate('FeinwerkUptimeMonitor_UiHintHttpsOnly'), change: true };
  }
  const broken = /^ipv([46])_(tls|connect)$/.exec(state.note);
  if (!broken) {
    return null;
  }
  return {
    text: translate('FeinwerkUptimeMonitor_UiHintAddress', `IPv${broken[1]}`,
      translate(`FeinwerkUptimeMonitor_${broken[2] === 'tls' ? 'Cause_tls'
        : 'UiHintAddressNoAnswer'}`)),
    change: false,
  };
}

/**
 * The outside's side of an address that is up (the note source_blocked of a result from outside):
 * only the outside service's second address reached it, so the website seems to block its first
 * one. A quiet line as the other hints; null otherwise.
 */
export function outsideHintOf(state: State | null | undefined): Hint | null {
  if (!state || state.stale || state.outcome !== 'up' || state.note !== 'source_blocked') {
    return null;
  }
  return { text: translate('FeinwerkUptimeMonitor_UiHintSourceBlocked'), change: false };
}

/** "1 hint", "3 hints" */
export function hintCount(count: number): string {
  return count === 1 ? translate('FeinwerkUptimeMonitor_UiNowHintOne')
    : translate('FeinwerkUptimeMonitor_UiNowHintMany', String(count));
}

/** The same address with https, as the check asked it: the default ports on both sides. */
export function httpsOf(url: string): string {
  return url.replace(/^http:\/\/([^/?#]*?)(?::80)?(?=[/?#]|$)/i, 'https://$1');
}
