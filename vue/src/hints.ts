/*!
 * Matomo - free/libre analytics platform
 *
 * @link    https://matomo.org
 * @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later
 */

import { translate } from 'CoreHome';
import { State } from './types';
import { listParts } from './format';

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
 * whose firewall an address sits behind: Matomo's own (its interface, trackers, a Tag Manager
 * container on its address) or the website's
 */
export type BlockedKind = 'matomo' | 'site';

/**
 * The outside's side of an address that is up with the note source_blocked: only the second address
 * of the outside service reached it, so something seems to block its first one. Which firewall to
 * look at (matomo: one of Matomo's own addresses), '' without that note and for a result that no
 * longer counts.
 */
export function blockedOf(state: State | null | undefined, matomo: boolean): BlockedKind | '' {
  if (!state || state.stale || state.outcome !== 'up' || state.note !== 'source_blocked') {
    return '';
  }
  return matomo ? 'matomo' : 'site';
}

/** a piece of a sentence: words, or an address shown as code */
export interface HintPart {
  text: string;
  /** the address; '' for words */
  address: string;
}

/** one line of the group's note about the outside's second address */
export interface BlockedLine {
  parts: HintPart[];
  /** what the line's one Copy copies, one address per line; empty: no Copy */
  copy: string[];
}

/**
 * Said once per group instead of under each address: how many addresses only the second address
 * of the outside service reached, then what to do with the service's first addresses (allow them
 * in the website's firewall, or in the one in front of Matomo; one line per kind, Matomo's first,
 * one Copy at the end of the last that copies all of them), or without them which firewall is
 * the likely cause.
 */
export interface BlockedNote {
  /** "2 addresses are reached from outside only through the second address of ..." */
  text: string;
  lines: BlockedLine[];
}

/**
 * The note of a group whose addresses have these kinds (one per address with blockedOf()), null
 * for none. addresses: the service's first source addresses (empty when the source does not name
 * them), joined in the page language.
 */
export function blockedNoteOf(
  kinds: Array<BlockedKind | ''>,
  addresses: string[],
  language = '',
): BlockedNote | null {
  const count = kinds.filter((kind) => kind !== '').length;
  if (!count) {
    return null;
  }
  const present = (['matomo', 'site'] as BlockedKind[]).filter((kind) => kinds.includes(kind));
  const lines = present.map((kind, n): BlockedLine => {
    const suffix = kind === 'matomo' ? 'Matomo' : '';
    if (!addresses.length) {
      return {
        parts: [{
          text: translate(`FeinwerkUptimeMonitor_UiHintSourceBlockedCause${suffix}`),
          address: '',
        }],
        copy: [],
      };
    }
    // the sentence around one marker, the addresses as a list in the page language in its place
    const [before, after = ''] = translate(
      `FeinwerkUptimeMonitor_UiHintSourceBlockedAllow${suffix}`,
      '\u0001',
    ).split('\u0001');
    const parts: HintPart[] = [{ text: before, address: '' }];
    listParts(addresses, language).forEach((part) => {
      parts.push(part.index < 0 ? { text: part.text, address: '' }
        : { text: '', address: addresses[part.index] });
    });
    parts.push({ text: after, address: '' });
    return {
      parts: parts.filter((part) => part.text !== '' || part.address !== ''),
      copy: n === present.length - 1 ? addresses : [],
    };
  });
  return {
    text: count === 1 ? translate('FeinwerkUptimeMonitor_UiHintSourceBlockedOne')
      : translate('FeinwerkUptimeMonitor_UiHintSourceBlockedMany', String(count)),
    lines,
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
