/*!
 * Matomo - free/libre analytics platform
 *
 * @link    https://matomo.org
 * @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later
 */

import { translate } from 'CoreHome';
import { State } from './types';
import { listParts } from './format';

/** a piece of a hint's action sentence: words, or an address to copy (a chip) */
export interface HintPart {
  text: string;
  /** the address of a copy chip; '' for words */
  address: string;
}

export interface Hint {
  text: string;
  /** the address itself should change (it is stored with http, only https works) */
  change: boolean;
  /**
   * what to do about it, after text: its words with the addresses to copy (the page only; the
   * widgets show text alone); empty without an action
   */
  action: HintPart[];
  /** whose finding it is: the Matomo server's or the outside's (the split table puts it there) */
  side: 'server' | 'outside';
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
    return {
      text: translate('FeinwerkUptimeMonitor_UiHintHttpsOnly'), change: true, action: [], side: 'server',
    };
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
    action: [],
    side: 'server',
  };
}

/**
 * The outside's side of an address that is up (the note source_blocked of a result from outside):
 * only the outside service's second address reached it, so the website seems to block its first
 * one. A quiet line as the other hints; null otherwise. With the service's first addresses (the
 * source names them) a shorter text and the action, "Allow 192.0.2.1 and 2001:db8::1 in the
 * website's firewall ...", each address a chip to copy; without them the sentence that names no
 * address. matomo: one of Matomo's own addresses (its interface, tracker, JavaScript tracker or a
 * Tag Manager container on its address): the firewall in front of Matomo, not the website's.
 */
export function outsideHintOf(
  state: State | null | undefined,
  addresses: string[] = [],
  language = '',
  matomo = false,
): Hint | null {
  if (!state || state.stale || state.outcome !== 'up' || state.note !== 'source_blocked') {
    return null;
  }
  if (!addresses.length) {
    return {
      text: translate(`FeinwerkUptimeMonitor_UiHintSourceBlocked${matomo ? 'Matomo' : ''}`),
      change: false,
      action: [],
      side: 'outside',
    };
  }
  // the sentence around one marker, the addresses as a list in the page language in its place
  const [before, after = ''] = translate(
    `FeinwerkUptimeMonitor_UiHintSourceBlockedAllow${matomo ? 'Matomo' : ''}`,
    '\u0001',
  ).split('\u0001');
  const action: HintPart[] = [{ text: before, address: '' }];
  listParts(addresses, language).forEach((part) => {
    action.push(part.index < 0 ? { text: part.text, address: '' }
      : { text: '', address: addresses[part.index] });
  });
  action.push({ text: after, address: '' });
  return {
    text: translate('FeinwerkUptimeMonitor_UiHintSourceBlockedSecond'),
    change: false,
    action: action.filter((part) => part.text !== '' || part.address !== ''),
    side: 'outside',
  };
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
