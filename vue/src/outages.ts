/*!
 * Matomo - free/libre analytics platform
 *
 * @link    https://matomo.org
 * @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later
 */

import type { Incident, UptimeRow } from './types';

/**
 * An incident with a part inside the period: seconds inside it, or an ended outage of no length:
 * one failed check, after which the server's checks stopped sending (it ends at its last failed
 * check), which the API returns only for the periods that contain its start. One that only touches
 * the period (it ends at the period's start) is left out.
 */
function inPeriod(i: Incident): boolean {
  return i.durationInPeriodSeconds > 0
    || (i.type === 'outage' && i.end !== null && i.durationSeconds === 0);
}

/**
 * The incidents once the source of results from outside stopped (last: its last check, ms; 0: not
 * known): an outage from outside that was open then is known up to that check only, so it ends
 * there, "at least 19 min", and later days do not have it
 */
export function knownUntil(incidents: Incident[], last: number): Incident[] {
  return incidents.flatMap((i) => {
    if (i.source !== 'external' || !i.open) {
      return [i];
    }
    const seconds = (from: string) => Math.max(0, Math.round((last - Date.parse(from)) / 1000));
    const inside = Math.min(i.durationInPeriodSeconds, seconds(i.startInPeriod));
    return inside > 0 ? [{
      ...i,
      open: false,
      end: new Date(last).toISOString(),
      openAtEnd: true,
      durationSeconds: seconds(i.start),
      durationInPeriodSeconds: inside,
    }] : [];
  });
}

/** The outages with a part inside the period (those that only touch it are left out: inPeriod). */
export function outagesInPeriod(incidents: Incident[]): Incident[] {
  return incidents.filter((i) => i.type === 'outage' && inPeriod(i));
}

/** nobody saw the end of its part inside the period (Incident openAtEnd): at least so long */
function cutShort(i: Incident): boolean {
  return !!i.openAtEnd && i.end !== null
    && Date.parse(i.startInPeriod) + i.durationInPeriodSeconds * 1000 >= Date.parse(i.end) - 1000;
}

/** Matomo's own addresses and the website's Tag Manager containers (their file is on Matomo) */
const MATOMO_GROUP = ['ui', 'tracker', 'js', 'container'];

/** the group of an incident's address on the screens: matomo or site ('' for a gap) */
export function groupOf(incident: Incident): string {
  if (incident.type === 'gap') {
    return '';
  }
  return MATOMO_GROUP.includes(incident.kind || '') ? 'matomo' : 'site';
}

/** the parts of the outages inside the period as merged intervals (seconds), sorted */
function union(incidents: Incident[]): number[][] {
  const parts = incidents
    .filter((i) => i.type === 'outage' && inPeriod(i))
    .map((i) => {
      const start = new Date(i.startInPeriod).getTime() / 1000;
      return [start, start + i.durationInPeriodSeconds];
    })
    .sort((a, b) => a[0] - b[0]);
  const out: number[][] = [];
  parts.forEach(([from, to]) => {
    const last = out[out.length - 1];
    if (last && from <= last[1]) {
      last[1] = Math.max(last[1], to);
    } else {
      out.push([from, to]);
    }
  });
  return out;
}

/**
 * The outages of a period as the day's answer counts them: only their parts inside the period (API
 * startInPeriod, durationInPeriodSeconds), and outages of several addresses that overlap or touch
 * as one outage with the length of their union. Gaps and parts of no length (an outage that only
 * touches the period) do not count; an outage of no length inside it does (inPeriod). atLeast: they
 * may have lasted longer: nobody saw the end of one of the list's rows (cutShort), which join only
 * outages of one group: another group's outage beyond that end says nothing about it.
 */
export function outageTotals(incidents: Incident[]):
  { count: number; seconds: number; atLeast: boolean } {
  const parts = union(incidents);
  const outages = outagesInPeriod(incidents);
  const ends = (group: string) => union(outages.filter((i) => groupOf(i) === group))
    .map(([, to]) => to);
  return {
    count: parts.length,
    seconds: Math.round(parts.reduce((sum, [from, to]) => sum + to - from, 0)),
    atLeast: outages.some((i) => cutShort(i) && ends(groupOf(i))
      .includes(Date.parse(i.startInPeriod) / 1000 + i.durationInPeriodSeconds)),
  };
}

/** the parts of the intervals a that none of b covers (both merged and sorted, as union()) */
function subtract(a: number[][], b: number[][]): number[][] {
  const out: number[][] = [];
  a.forEach(([from, to]) => {
    let start = from;
    b.forEach(([x, y]) => {
      if (y <= start || x >= to) {
        return;
      }
      if (x > start) {
        out.push([start, x]);
      }
      start = Math.max(start, y);
    });
    if (start < to) {
      out.push([start, to]);
    }
  });
  return out;
}

/**
 * Of the period's outage time, the seconds only the outside saw, inside the period. Per address:
 * its outages from outside minus the Matomo server's outages of the same address, then the union of
 * those parts over the addresses, so the server's outage of one address never hides what only the
 * outside saw of another.
 */
export function onlyFromOutside(incidents: Incident[]): number {
  const keys = incidents.filter((i) => i.source === 'external').map((i) => i.targetKey || '')
    .filter((key, n, all) => all.indexOf(key) === n);
  const parts: number[][] = [];
  keys.forEach((key) => {
    const own = incidents.filter((i) => (i.targetKey || '') === key);
    const outside = union(own.filter((i) => i.source === 'external'));
    const server = union(own.filter((i) => i.source !== 'external'));
    parts.push(...subtract(outside, server));
  });
  parts.sort((a, b) => a[0] - b[0]);
  let seconds = 0;
  let end = -Infinity;
  parts.forEach(([from, to]) => {
    seconds += Math.max(0, to - Math.max(from, end));
    end = Math.max(end, to);
  });
  return Math.round(seconds);
}

/** the order of the addresses on the screens: Matomo's, then the website's */
export const KIND_ORDER = ['ui', 'tracker', 'js', 'web', 'proxy', 'container'];

/**
 * How much of the period an address was measured (percent), 0 when it was not. The API rounds it to
 * one decimal: a few minutes of a month read 0 there, but they have an uptime
 */
export function measuredShare(row: UptimeRow): number {
  return row.uptimePercent === null ? 0 : row.coveragePercent || 0.05;
}

/** the outside measured an address in the period; group: one of that group (matomo or site) */
export function measuredOutside(row: UptimeRow, group = ''): boolean {
  return row.source === 'external' && measuredShare(row) > 0
    && (!group || group === (MATOMO_GROUP.includes(row.kind) ? 'matomo' : 'site'));
}

/** One row of the outage list: overlapping outages of one group as one. */
export interface OutageRow {
  key: string;
  type: 'outage' | 'gap' | 'cleared';
  /** matomo, site, or '' for a gap */
  group: string;
  /** where it was seen: local (the Matomo server), external (outside) or both */
  source: string;
  /** the merged outages, the oldest first */
  incidents: Incident[];
  /** the earliest start */
  start: string;
  /** one of them is still open */
  open: boolean;
  /** nobody saw its end (Incident openAtEnd): it lasted at least so long */
  atLeast: boolean;
  /** the same for its part inside the period, where that goes up to this end */
  atLeastInPeriod: boolean;
  /** the whole length, from the earliest start to the latest end (now while open) */
  durationSeconds: number;
  /** the part inside the period */
  durationInPeriodSeconds: number;
  /** the one of them that a super user can count as reachable (Incident clearable); 0: none */
  clearable: number;
}

/**
 * The outage list's rows: outages of addresses of the same group that overlap or touch become one
 * row; gaps, and an outage that was none (cleared), stay rows of their own. On a past day or a
 * longer period only outages with a part inside it count (one that only touches it is left out);
 * today every loaded outage shows. Newest first.
 *
 * The list answers once, as the day's answer counts the outages: the side does not split a row. A
 * row seen from both sides says so (source both), also when the outside saw fewer of its addresses
 * (it checks fewer, or one of them went down only for the server): like its addresses, causes and
 * length, the side is the row's, not each address's. Without results from outside every outage is
 * the server's, as before.
 */
export function outageRows(incidents: Incident[], past: boolean): OutageRow[] {
  const ms = (iso: string) => new Date(iso).getTime();
  const items = incidents
    .filter((i) => !past || inPeriod(i))
    .map((i) => ({ i, from: ms(i.start), to: ms(i.start) + i.durationSeconds * 1000 }))
    .sort((a, b) => a.from - b.from || a.i.idIncident - b.i.idIncident);
  const open: Record<string, { members: typeof items; to: number }> = {};
  const clusters: Array<typeof items> = [];
  items.forEach((item) => {
    const group = item.i.type === 'outage' ? groupOf(item.i) : '';
    const current = group === '' ? undefined : open[group];
    if (current && item.from <= current.to) {
      current.members.push(item);
      current.to = Math.max(current.to, item.to);
      return;
    }
    const cluster = { members: [item], to: item.to };
    clusters.push(cluster.members);
    if (group !== '') {
      open[group] = cluster;
    }
  });
  return clusters.map((members) => {
    const first = members[0].i;
    const end = Math.max(...members.map((m) => m.to));
    const parts = members.filter((m) => inPeriod(m.i));
    const partStart = parts.length ? Math.min(...parts.map((m) => ms(m.i.startInPeriod))) : 0;
    const partEnd = parts.length ? Math.max(...parts.map((m) => ms(m.i.startInPeriod)
      + m.i.durationInPeriodSeconds * 1000)) : 0;
    const sources = members.map((m) => m.i.source).filter((v, n, all) => all.indexOf(v) === n);
    return {
      key: members.map((m) => m.i.idIncident).join('-'),
      type: first.type,
      group: groupOf(first),
      source: sources.length > 1 ? 'both' : first.source,
      incidents: members.map((m) => m.i),
      start: first.start,
      open: members.some((m) => m.i.open),
      atLeast: members.some((m) => !!m.i.openAtEnd && m.to === end),
      atLeastInPeriod: parts.some((m) => cutShort(m.i) && m.to === end),
      durationSeconds: Math.round((end - members[0].from) / 1000),
      durationInPeriodSeconds: Math.round((partEnd - partStart) / 1000),
      clearable: members.find((m) => m.i.clearable)?.i.idIncident || 0,
    };
  }).sort((a, b) => ms(b.start) - ms(a.start));
}
