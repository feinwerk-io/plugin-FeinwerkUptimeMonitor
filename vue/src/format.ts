/*!
 * Matomo - free/libre analytics platform
 *
 * @link    https://matomo.org
 * @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later
 */

import { translate, translateOrDefault } from 'CoreHome';

/**
 * Numbers, durations and times in the page language (admin pages leave piwik.language unset). A
 * browser that does not know it takes the next one, never its own: Bokmål for Nynorsk, else English
 * (Basque in Chrome), as texts that are missing.
 */
export function locale(language: string): string[] | undefined {
  if (language === '') {
    return undefined;
  }
  return language === 'nn' ? ['nn', 'nb', 'en'] : [language, 'en'];
}

/** "a, b" with the comma of the texts' language, without the parts that are empty */
export function joined(...parts: string[]): string {
  return parts.filter((part) => part !== '').reduce((text, part) => (text === '' ? part
    : translate('FeinwerkUptimeMonitor_UiComma', text, part)), '');
}

/** "a (b)" with the brackets of the texts' language */
export function withNote(text: string, note: string): string {
  return translate('FeinwerkUptimeMonitor_UiBrackets', text, note);
}

/**
 * The same marks alone (", ", "; ", "(", ")"), where a template sets links between them; the
 * semicolon stands as the colon does (French puts a no-break space before both)
 */
export function marks(): { comma: string; semicolon: string; open: string; close: string } {
  const [open, close = ''] = withNote('', '\u0001').split('\u0001');
  return {
    comma: translate('FeinwerkUptimeMonitor_UiComma', '', ''),
    semicolon: translate('FeinwerkUptimeMonitor_UiAnswerGroup', '', '').replace(':', ';')
      .replace('\uff1a', '\uff1b'),
    open: open.trim(),
    close: close.trim(),
  };
}

type ListFormatter = new (
  lang: string[] | undefined,
  options: { style: string; type: string },
) => {
  format(items: string[]): string;
  formatToParts?(items: string[]): Array<{ type: string; value: string }>;
};

/** "A, B and C" in the page language (Intl.ListFormat), else joined with commas */
export function listOf(items: string[], language: string): string {
  const { ListFormat } = Intl as unknown as { ListFormat?: ListFormatter };
  try {
    if (ListFormat) {
      return new ListFormat(locale(language), { style: 'long', type: 'conjunction' }).format(items);
    }
  } catch (e) {
    // an unknown language: the commas below
  }
  return items.join(', ');
}

/**
 * The pieces of "A, B and C" in the page language: each element with its index in items (to
 * make it a link), the words between with index -1; else commas
 */
export function listParts(
  items: string[],
  language: string,
): Array<{ index: number; text: string }> {
  const { ListFormat } = Intl as unknown as { ListFormat?: ListFormatter };
  try {
    const formatter = ListFormat
      ? new ListFormat(locale(language), { style: 'long', type: 'conjunction' }) : null;
    if (formatter && typeof formatter.formatToParts === 'function') {
      let next = 0;
      return formatter.formatToParts(items).map((part) => {
        if (part.type !== 'element') {
          return { index: -1, text: part.value };
        }
        next += 1;
        return { index: next - 1, text: part.value };
      });
    }
  } catch (e) {
    // an unknown language: the commas below
  }
  const out: Array<{ index: number; text: string }> = [];
  items.forEach((item, index) => {
    if (index > 0) {
      out.push({ index: -1, text: ', ' });
    }
    out.push({ index, text: item });
  });
  return out;
}

export function percent(value: number | null, language: string, digits = 2): string {
  if (value === null) {
    return '';
  }
  const shown = value >= 99.995 && value < 100 ? 99.99 : value;
  return new Intl.NumberFormat(locale(language), {
    style: 'percent',
    minimumFractionDigits: 0,
    maximumFractionDigits: shown === 100 || shown === 0 ? 0 : digits,
  }).format(shown / 100);
}

/**
 * A measured share in whole percent; a little that would round to 0 reads "< 1 %", so that a
 * measured period never looks unmeasured.
 */
export function sharePercent(value: number, language: string): string {
  return value > 0 && value < 0.5 ? `<\u00a0${percent(1, language, 0)}`
    : percent(value, language, 0);
}

function wholeNumber(value: number, language: string): string {
  return new Intl.NumberFormat(locale(language)).format(value);
}

/** "24", or "24 to 25" where two strips differ */
function countOf(count: number, most: number, language: string): string {
  return most > count ? translate('FeinwerkUptimeMonitor_UiCountRange',
    wholeNumber(count, language), wholeNumber(most, language)) : wholeNumber(count, language);
}

/**
 * A number stays with its unit: a no-break space after a digit ("30 min", "1 h 30 min" breaks only
 * between the units, "4 MB")
 */
export function keepUnits(text: string): string {
  return text.replace(/(\d) (?=\S)/g, '$1\u00a0');
}

/** "1 check", "1,440 checks", "24 to 25 checks", each number on one line with its word */
export function checkCount(count: number, language: string, most = count): string {
  return keepUnits(most === 1 && count === 1 ? translate('FeinwerkUptimeMonitor_UiCheckCountOne')
    : translate('FeinwerkUptimeMonitor_UiCheckCountMany', countOf(count, most, language)));
}

/** "24 checks, about one per hour" */
export function checksHourly(count: number, language: string, most = count): string {
  return keepUnits(translate('FeinwerkUptimeMonitor_UiChecksHourly',
    countOf(count, most, language)));
}

/**
 * A bracket stays whole: its spaces no-break ("(over 4 MB)", "(1 of 2)")
 */
export function keepBrackets(text: string): string {
  return text.replace(/[(\uff08][^)\uff09]*[)\uff09]/g, (part) => part.replace(/ /g, '\u00a0'));
}

/**
 * The parts of a list of values stay whole ("95 % up to 90 ms"): its spaces no-break, but those
 * after a comma or a colon
 */
export function keepParts(text: string): string {
  return text.replace(/([,:]?) /g, (found, mark) => (mark ? found : '\u00a0'));
}

/** from here on a time reads in seconds: "24.8 s", not "24,800 ms" (in German "24.800 ms") */
const LONG_MS = 10000;

export function milliseconds(value: number | null, language: string): string {
  if (value === null) {
    return '';
  }
  const long = value >= LONG_MS;
  return `${new Intl.NumberFormat(locale(language), { maximumFractionDigits: 1 })
    .format(long ? value / 1000 : value)}\u00a0${long ? 's' : 'ms'}`;
}

/**
 * One formatter for each language and set of options: building one takes a hundred times as long as
 * using it, and the texts of a day's bars alone (hourSpan) ask for hundreds.
 */
const formatters = new Map<string, Intl.DateTimeFormat>();

function dateFormat(
  language: string,
  options: Intl.DateTimeFormatOptions,
): Intl.DateTimeFormat {
  const key = `${language}|${JSON.stringify(options)}`;
  let found = formatters.get(key);
  if (!found) {
    found = new Intl.DateTimeFormat(locale(language), options);
    formatters.set(key, found);
  }
  return found;
}

/**
 * A timezone for Intl: IANA names as they are; Matomo's fixed offsets ("UTC+2", "UTC-5.5") as
 * minutes, which Intl cannot read; anything unknown as the browser's zone.
 */
export function zoneOf(timezone = ''): { name?: string; offsetMinutes?: number; label?: string } {
  const fixed = /^UTC([+-])(\d+(?:\.\d+)?)$/.exec(timezone);
  if (fixed) {
    const minutes = Math.round(parseFloat(fixed[2]) * 60) * (fixed[1] === '-' ? -1 : 1);
    return { offsetMinutes: minutes, label: timezone };
  }
  if (timezone === '') {
    return {};
  }
  try {
    dateFormat('en', { timeZone: timezone });
    return { name: timezone };
  } catch (e) {
    return {};
  }
}

/** A time in the page language and the website's timezone (a fixed offset: shifted UTC). */
function formatIn(
  iso: string,
  language: string,
  timezone: string,
  options: Intl.DateTimeFormatOptions,
  withLabel = false,
): string {
  const zone = zoneOf(timezone);
  if (zone.offsetMinutes !== undefined) {
    const shifted = new Date(new Date(iso).getTime() + zone.offsetMinutes * 60000);
    const text = dateFormat(language, { ...options, timeZone: 'UTC' }).format(shifted);
    return withLabel ? `${text} ${zone.label}` : text;
  }
  const zoned = zone.name ? { ...options, timeZone: zone.name } : options;
  return dateFormat(language, zoned).format(new Date(iso));
}

/** Date and time in the website's timezone (like Matomo's reports). */
export function dateTime(iso: string, language: string, timezone = ''): string {
  return formatIn(iso, language, timezone, { dateStyle: 'medium', timeStyle: 'short' }, true);
}

/**
 * The time of day ("14:00", "2:00 PM") in the website's timezone, for the hour strip and the
 * answer line: the same short form as the times of the outage table.
 */
export function hourOf(iso: string, language: string, timezone = ''): string {
  return formatIn(iso, language, timezone, { timeStyle: 'short' });
}

/** the hour of day (0 to 23) of a time in a timezone */
export function hourNumberOf(iso: string, timezone = ''): number {
  return parseInt(formatIn(iso, 'en-GB', timezone, { hour: '2-digit', minute: '2-digit' }), 10);
}

/**
 * The zone's short name at a time ("GMT+2", "EDT", "MESZ" in the page language): tells the hour
 * that repeats on a fall-back day apart. A fixed offset, which repeats no hour, by its label
 * ("UTC+2"); '' when the browser names none.
 */
export function zoneNameOf(iso: string, language: string, timezone = ''): string {
  const zone = zoneOf(timezone);
  if (zone.offsetMinutes !== undefined) {
    return zone.label || '';
  }
  const parts = dateFormat(language, {
    hour: 'numeric', timeZoneName: 'short', ...(zone.name ? { timeZone: zone.name } : {}),
  }).formatToParts(new Date(iso));
  const name = parts.find((part) => part.type === 'timeZoneName');
  return name ? name.value : '';
}

/**
 * The hour from a moment on ("2:00 PM to 3:00 PM") in the website's timezone. A time of day that
 * comes twice around a clock change (of an hour, the half hour of Lord Howe Island or the two hours
 * of Antarctica/Troll) names its zone: "2:00 AM GMT+2 to 2:00 AM GMT+1".
 */
export function hourSpan(start: number, language: string, timezone = ''): string {
  const iso = (time: number) => new Date(time).toISOString();
  const label = (time: number) => {
    const text = hourOf(iso(time), language, timezone);
    const twice = [-7200000, -3600000, -1800000, 1800000, 3600000, 7200000]
      .some((shift) => hourOf(iso(time + shift), language, timezone) === text);
    return twice ? `${text} ${zoneNameOf(iso(time), language, timezone)}`.trim() : text;
  };
  return translate('FeinwerkUptimeMonitor_UiTimeSpan', label(start), label(start + 3600000));
}

/** The day of a time ("Mar 14") in the website's timezone, for the strip of longer periods. */
export function dayOf(iso: string, language: string, timezone = ''): string {
  return formatIn(iso, language, timezone, { month: 'short', day: 'numeric' });
}

/** The month of a time ("Mar", "Jan 2026") in a timezone, for the axis of a year. */
export function monthOf(
  iso: string,
  language: string,
  timezone: string,
  withYear: boolean,
): string {
  const year: Intl.DateTimeFormatOptions = withYear ? { year: 'numeric' } : {};
  return formatIn(iso, language, timezone, { month: 'short', ...year });
}

/** the day of a moment in a timezone as YYYY-MM-DD */
export function dayKey(iso: string, timezone = ''): string {
  return formatIn(iso, 'en-CA', timezone, { year: 'numeric', month: '2-digit', day: '2-digit' });
}

/**
 * From when to when, in the website's timezone: "Dec 22, 2026, 2:05 PM to 2:32 PM", over midnight
 * with both dates. Each date and each time stays whole on its line. zone: named at the end, as is a
 * fixed offset ("..., UTC").
 */
export function timeSpan(
  start: string,
  end: string,
  language: string,
  timezone = '',
  zone = '',
): string {
  const at = (iso: string, options: Intl.DateTimeFormatOptions) => keepParts(formatIn(
    iso,
    language,
    timezone,
    options,
  ));
  const day: Intl.DateTimeFormatOptions = { dateStyle: 'medium' };
  const time: Intl.DateTimeFormatOptions = { timeStyle: 'short' };
  const label = zone || zoneOf(timezone).label || '';
  const span = dayKey(start, timezone) === dayKey(end, timezone)
    ? joined(at(start, day), translate(
      'FeinwerkUptimeMonitor_UiTimeSpan',
      at(start, time),
      at(end, time),
    ))
    : translate(
      'FeinwerkUptimeMonitor_UiDateSpan',
      at(start, { ...day, ...time }),
      at(end, { ...day, ...time }),
    );
  return joined(span, label);
}

/**
 * A UTC day: "Nov 24", and "Nov 24 (UTC day)" where it is not the website's own day, because its
 * midnight is not the website's
 */
export function utcDay(iso: string, language: string, timezone = ''): string {
  const day = dayOf(iso, language, 'UTC');
  const before = new Date(new Date(iso).getTime() - 1000).toISOString();
  return dayKey(before, timezone) === dayKey(iso, timezone)
    ? translate('FeinwerkUptimeMonitor_UiUtcDay', day) : day;
}

/**
 * A time of today ("10:42") or else date and time, in the website's timezone: the start of an
 * outage in the answer line.
 */
export function clockOrDate(iso: string, language: string, timezone = '', now = Date.now()): string {
  const day = (time: string) => formatIn(time, 'en', timezone, {
    year: 'numeric', month: '2-digit', day: '2-digit',
  });
  return day(iso) === day(new Date(now).toISOString())
    ? hourOf(iso, language, timezone)
    : dateTime(iso, language, timezone);
}

/** the calendar day "YYYY-MM-DD" moved by whole days (no clock change can shift it) */
export function shiftDay(day: string, days: number): string {
  const [y, m, d] = day.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, d + days)).toISOString().slice(0, 10);
}

/** calendarDay() in its parts */
function calendarParts(day: string, language: string, thisYear: string): Intl.DateTimeFormatPart[] {
  const [y, m, d] = day.split('-').map(Number);
  const options: Intl.DateTimeFormatOptions = { month: 'short', day: 'numeric', timeZone: 'UTC' };
  if (String(y) !== thisYear) {
    options.year = 'numeric';
  }
  return dateFormat(language, options).formatToParts(new Date(Date.UTC(y, m - 1, d)));
}

/**
 * A calendar day "YYYY-MM-DD" as "Nov 24" in the page language, with the year when it is not
 * thisYear; read as UTC, so a timezone west of UTC never shows the day before.
 */
export function calendarDay(day: string, language: string, thisYear: string): string {
  return calendarParts(day, language, thisYear).map((part) => part.value).join('');
}

/**
 * From one day to another ("YYYY-MM-DD"), a month both share said once: "24. bis 26. Nov.",
 * "Nov 24 to 26", "Nov 28 to Dec 3"; one day alone where it is the same one.
 */
export function daySpan(from: string, to: string, language: string, thisYear: string): string {
  const whole = (day: string) => calendarDay(day, language, thisYear);
  if (from >= to) {
    return whole(to);
  }
  let [start, end] = [whole(from), whole(to)];
  if (from.slice(0, 7) === to.slice(0, 7)) {
    const [first, last] = [from, to].map((day) => calendarParts(day, language, thisYear));
    const at = (type: string) => last.findIndex((part) => part.type === type);
    const text = (parts: Intl.DateTimeFormatPart[]) => parts.map((part) => part.value).join('');
    const day = at('day');
    if (day < at('month')) {
      // the words between day and month go ("24 de nov."), the stop of "24." stays; one between two
      // numbers belongs to the day where the month has one too ("26.11.", not "26.11")
      const between = last[day + 1].value;
      const own = between !== '.' || calendarDay(to, language, to.slice(0, 4)).endsWith('.');
      const stop = between.startsWith('.') && own ? '.' : '';
      start = `${first[day].value}${stop}`;
    } else {
      end = text(last.slice(day));
      // a year behind the day is at the end alone, one before it at the start
      start = at('year') > day ? text(first.slice(0, day + 1)) : start;
    }
  }
  return translate('FeinwerkUptimeMonitor_UiDateSpan', start, end);
}

/** languages whose word for "this minute" says something else: "within a minute" */
const MINUTE_AGO = ['ko', 'nl', 'pl'];

/** "3 minutes ago" in the page language; now: the screen's clock, so that it re-renders. */
export function ago(iso: string, language: string, now = Date.now()): string {
  const seconds = Math.round((new Date(iso).getTime() - now) / 1000);
  const format = new Intl.RelativeTimeFormat(locale(language), { numeric: 'auto' });
  if (Math.abs(seconds) < 3600) {
    const minutes = Math.round(seconds / 60);
    return format.format(minutes || (MINUTE_AGO.includes(language) ? -1 : 0), 'minute');
  }
  if (Math.abs(seconds) < 172800) {
    return format.format(Math.round(seconds / 3600), 'hour');
  }
  return format.format(Math.round(seconds / 86400), 'day');
}

/**
 * A registered source of results from outside that delivers none now: with when its latest results
 * arrived, where any did
 */
export function pausedText(
  resultsAt: string | null | undefined,
  language: string,
  now: number,
): string {
  return resultsAt
    ? translate('FeinwerkUptimeMonitor_UiOutsidePausedSince', ago(resultsAt, language, now))
    : translate('FeinwerkUptimeMonitor_UiOutsidePaused');
}

/**
 * "12 min", "1 h 30 min", "3 days" (hours and minutes, no "1.5 h"), rounded to whole minutes first,
 * so that 59 min 50 s reads "1 h", never "60 min" or "1 h 60 min"
 */
export function duration(seconds: number, language = ''): string {
  const number = (n: number) => new Intl.NumberFormat(locale(language)).format(n);
  const minutes = Math.max(1, Math.round(seconds / 60));
  if (minutes < 60) {
    return keepUnits(translate('FeinwerkUptimeMonitor_UiMinutes', number(minutes)));
  }
  if (seconds < 172800) {
    const hours = Math.floor(minutes / 60);
    const rest = minutes % 60;
    return keepUnits(rest === 0
      ? translate('FeinwerkUptimeMonitor_UiHours', number(hours))
      : translate('FeinwerkUptimeMonitor_UiHoursMinutes', number(hours), number(rest)));
  }
  return keepUnits(translate('FeinwerkUptimeMonitor_UiDays', number(Math.round(seconds / 86400))));
}

/**
 * An address in pieces that may wrap after ".", "/", "&", "=", "-" or "_" and before "?" (a <wbr>
 * after each piece): on a phone "www.outdoor-shop-demo.example" wraps between its parts, not inside
 * a word; the scheme's "https://" stays whole
 */
export function breakParts(text: string): string[] {
  const parts = text.replace(/([./&=_-])/g, '$1\u0001').replace(/\?/g, '\u0001?')
    .split('\u0001').filter((p) => p !== '');
  if (parts.length > 1 && /^[a-z][a-z0-9+]*:\/$/i.test(parts[0]) && parts[1] === '/') {
    parts.splice(0, 2, `${parts[0]}/`);
  }
  // "www." never stands alone on a line (also right after the scheme)
  const www = parts[0] && parts[0].endsWith('://') ? 1 : 0;
  if (parts.length > www + 1 && parts[www].toLowerCase() === 'www.') {
    parts.splice(www, 2, parts[www] + parts[www + 1]);
  }
  return parts;
}

/** "HTTP-Status 403" stays whole on a phone: non-breaking hyphens in a short state text */
export function keepHyphens(text: string): string {
  return text.replace(/-/g, '\u2011');
}

/**
 * The host (with a port other than the scheme's) and the path of an address as entered: an
 * international name in its own letters, as people type it, not in the ASCII form the browser's URL
 * gives; lower case, without user info, query and fragment.
 */
function addressParts(url: string): { host: string; path: string } | null {
  const match = /^([a-z][a-z0-9+.-]*):\/\/([^/?#]*)([^?#]*)/i.exec(url.trim());
  if (!match) {
    return null;
  }
  const scheme = match[1].toLowerCase();
  let host = match[2].slice(match[2].lastIndexOf('@') + 1).toLowerCase();
  const port = /:(\d+)$/.exec(host);
  if (port && ((scheme === 'https' && port[1] === '443') || (scheme === 'http' && port[1] === '80'))) {
    host = host.slice(0, -port[0].length);
  }
  return { host, path: match[3] };
}

export function hostOf(url: string | null): string {
  if (!url) {
    return '';
  }
  const parts = addressParts(url);
  return parts ? parts.host : url;
}

/** Host and path, so that two addresses on one host stay apart. */
export function hostAndPath(url: string | null): string {
  if (!url) {
    return '';
  }
  const parts = addressParts(url);
  if (!parts) {
    return url;
  }
  return parts.path === '' || parts.path === '/' ? parts.host : `${parts.host}${parts.path}`;
}

/**
 * An address's tooltip: the address as entered, and for an international name its ASCII form
 * (punycode), which the checks request and server logs show.
 */
export function addressTitle(url: string | null, fallback: string): string {
  if (!url) {
    return fallback;
  }
  let ascii = '';
  try {
    ascii = new URL(url).host;
  } catch (e) {
    return url;
  }
  return ascii !== '' && ascii !== hostOf(url) ? `${url} (${ascii})` : url;
}

export function targetLabel(
  target: { kind: string; targetKey: string; url: string | null },
): string {
  if (target.kind === 'web') {
    return hostAndPath(target.url) || translate('FeinwerkUptimeMonitor_UiKind_web');
  }
  if (target.kind === 'container') {
    return translate('FeinwerkUptimeMonitor_UiKind_container', target.targetKey.replace('ctr:', ''));
  }
  return translate(`FeinwerkUptimeMonitor_UiKind_${target.kind}`);
}

/**
 * The names of a website's addresses by key. Where host and path are the same for several of them,
 * each with what tells them apart: its part from the "?" on, else (http beside https) the scheme
 */
export function targetLabels(
  targets: Array<{ kind: string; targetKey: string; url: string | null }>,
): Record<string, string> {
  let names = targets.map((t) => targetLabel(t));
  const same = (name: string) => names.filter((n) => n === name).length > 1;
  [
    (name: string, url: string) => `${name}${(/\?[^#]*/.exec(url) || [''])[0]}`,
    (name: string, url: string) => `${url.trim().split('://')[0].toLowerCase()}://${name}`,
  ].forEach((longer) => {
    names = names.map((name, i) => (targets[i].kind === 'web' && same(name)
      ? longer(name, targets[i].url || '') : name));
  });
  const out: Record<string, string> = {};
  targets.forEach((t, i) => {
    out[t.targetKey] = names[i];
  });
  return out;
}

/**
 * Why an address was not reachable. The outside service names its causes itself: one that has no
 * text here yet reads as "unknown cause", since translate() answers a missing text with a sentence
 * for developers.
 */
export function causeText(cause: string | null, detail: string | null): string {
  if (!cause) {
    return '';
  }
  const key = `FeinwerkUptimeMonitor_Cause_${cause}`;
  const own = translateOrDefault(key);
  const text = own === key ? translate('FeinwerkUptimeMonitor_Cause_unknown') : own;
  if (cause !== 'http_status' || !detail) {
    return text;
  }
  // "HTTP status 403" in one piece (no-break spaces and hyphens): it never wraps inside
  return `${text} ${detail.replace('HTTP ', '')}`.replace(/ /g, '\u00a0').replace(/-/g, '\u2011');
}

/** What a card or an overview row counts; one rule for the uptime page and the admin overview. */
export interface StatusCounts {
  /** switched-on targets */
  total: number;
  /** switched-off targets */
  off: number;
  up: number;
  down: number;
  stale: number;
  notCheckable: number;
}

/**
 * The answer first: a reachable address wins over ones that cannot be checked from this server;
 * any outage is named, with how many of the addresses it hits, and red (down) from one on.
 */
export function statusOf(c: StatusCounts): { outcome: string; text: string } {
  if (c.total === 0 && c.off > 0) {
    return { outcome: 'off', text: translate('FeinwerkUptimeMonitor_UiAllOff') };
  }
  if (c.down > 0 && c.up > 0) {
    return {
      outcome: 'down',
      text: c.down === 1
        ? translate('FeinwerkUptimeMonitor_UiPartlyDownOne', String(c.total))
        : translate('FeinwerkUptimeMonitor_UiPartlyDownMany', String(c.down), String(c.total)),
    };
  }
  if (c.down > 0) {
    return { outcome: 'down', text: translate('FeinwerkUptimeMonitor_UiNotReachable') };
  }
  if (c.up > 0) {
    return { outcome: 'up', text: translate('FeinwerkUptimeMonitor_UiReachable') };
  }
  if (c.stale > 0) {
    return { outcome: 'stale', text: translate('FeinwerkUptimeMonitor_UiNoRecentCheckShort') };
  }
  if (c.notCheckable > 0) {
    return { outcome: 'not_checkable', text: translate('FeinwerkUptimeMonitor_UiNotCheckable') };
  }
  return { outcome: 'none', text: translate('FeinwerkUptimeMonitor_UiNotMeasuredYet') };
}

/**
 * statusOf naming the side of a one-sided failure: when every address counted down fails only from
 * the Matomo server while the outside reaches it, amber and "not reachable from the Matomo server"
 * (visitors still reach it; it stays down), the only amber; when every one fails only from
 * outside, "... from outside" in red. Else, and without results from outside (both counts 0),
 * statusOf.
 * side: FromServer or FromOutside when it names one (the admin page's container line names the same
 * side). While results from outside show (twoSided), "Not checkable from the Matomo server", the
 * server's name of the cells and status rows, instead of "from this server".
 *
 * @param fromServerOnly how many of the down ones only the Matomo server finds down (the latest
 *        result from outside reaches them, sides.ts aloneDown)
 * @param fromOutsideOnly how many of the down ones only the outside finds down
 * @param twoSided the screen shows results from outside
 */
export function sidedStatusOf(
  c: StatusCounts,
  fromServerOnly = 0,
  fromOutsideOnly = 0,
  twoSided = false,
): { outcome: string; text: string; side?: string } {
  const state = statusOf(c);
  if (twoSided && state.outcome === 'not_checkable') {
    return {
      outcome: state.outcome,
      text: translate('FeinwerkUptimeMonitor_UiNotCheckableFromServer'),
    };
  }
  if (state.outcome !== 'down') {
    return state;
  }
  let side = '';
  if (fromServerOnly >= c.down) {
    side = 'FromServer';
  } else if (fromOutsideOnly >= c.down) {
    side = 'FromOutside';
  } else {
    return state;
  }
  let text = translate(`FeinwerkUptimeMonitor_UiNotReachable${side}`);
  if (c.up > 0) {
    text = c.down === 1
      ? translate(`FeinwerkUptimeMonitor_UiPartlyDownOne${side}`, String(c.total))
      : translate(`FeinwerkUptimeMonitor_UiPartlyDownMany${side}`, String(c.down), String(c.total));
  }
  return { outcome: side === 'FromServer' ? 'partial' : state.outcome, text, side };
}

/** AjaxHelper's fixed English texts for a request that failed before the API answered. */
const TRANSPORT_ERRORS = ['Something went wrong', 'Request was possibly aborted', 'Rate Limit was exceed'];

/**
 * The API's own message of a failed request, as text (the API escapes its messages for XML: &amp;,
 * &quot;); '' when the request itself failed and the API said nothing. A detached textarea reads
 * its content as text: no element is made and no script runs
 */
export function apiMessage(e: unknown): string {
  const message = e instanceof Error ? e.message : String(e || '');
  if (message === '' || TRANSPORT_ERRORS.includes(message)) {
    return '';
  }
  const box = document.createElement('textarea');
  box.innerHTML = message;
  return box.value;
}

/**
 * The API refused a check because it ran within the last minute (checkNow): told by its text, in
 * the user's language as here, whatever number of seconds it names, as Matomo's requests pass on
 * nothing else of an error
 */
export function checkedJustNow(e: unknown): boolean {
  const mark = '\u0001';
  const [before, after = ''] = translate('FeinwerkUptimeMonitor_ErrorCheckNowTooSoon', mark).split(mark);
  const message = apiMessage(e);
  return message.length > before.length + after.length
    && message.startsWith(before) && message.endsWith(after);
}

/** A failed request: the API's own (translated) message as text, or ours when it failed. */
export function errorText(e: unknown): string {
  return apiMessage(e) || translate('FeinwerkUptimeMonitor_UiRequestFailed');
}

/**
 * Why a click brought nothing whose answer was lost (NO_ANSWER), once its screen asked for the data
 * anew: they show that nothing was changed (false), or they did not come either (null), and nobody
 * knows whether it was
 */
export function lostText(done: false | null): string {
  return translate(done === null ? 'FeinwerkUptimeMonitor_UiLoadFailed'
    : 'FeinwerkUptimeMonitor_UiRequestFailed');
}

/**
 * A text that starts with a label ("Earlier today: 2 outages, 25 min in all"): what leads to the
 * words after it (the label with its colon or comma and spaces) and those words; without the label
 * at the start all of it is the words
 */
export function splitAfter(text: string, label: string): [string, string] {
  if (!label || !text.startsWith(label)) {
    return ['', text];
  }
  const words = text.slice(label.length).replace(/^[\s\u00a0\u202f:,\u060c\u3001\uff0c\uff1a]+/, '');
  return [text.slice(0, text.length - words.length), words];
}
