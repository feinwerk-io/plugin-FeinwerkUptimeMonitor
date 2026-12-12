// Behaviour checks of the uptime page's Vue app as built (vue/dist/FeinwerkUptimeMonitor.umd.js), mounted with Matomo's
// Vue and a stand-in for CoreHome (translate from lang/en.json, or de or fr, the URL, AjaxHelper answering from fixtures): the answer
// for a past day and for now (5.1.5 review D1, D2), outage totals inside a period (F1), a day without measurements (D4),
// the certificate figure (D3), the reasons for what cannot be checked (item 7), the dashboard card's one place and the
// card itself (items 4, 5, 6 of the code review), results checked from outside next to the server's (B10), and the
// admin overview's fold line and alert row with results checked from outside (F2, alert row). The clock is
// pinned to NOW. Run it with tests/js/run-uptimepage-check.sh,
// which puts Vue, the bundle, the English texts, the kit's promocard.js, the German and French texts and the compiled
// uptime.less in as VUE, UMD, EN, KIT, LANGS and CSS and starts it through the devtools' browser runner (fw_browser_run).
// Only the checks that measure a layout put CSS on their page. Exit 1 on a failure.
const { chromium } = require(process.env.FW_SANDBOX_PLAYWRIGHT);

const ORIGIN = 'http://fwum.test/';
const NOW = '2026-11-26T10:00:00Z';

let failures = 0;
function check(name, actual, expected) {
    const ok = JSON.stringify(actual) === JSON.stringify(expected);
    if (!ok) {
        failures++;
    }
    console.log((ok ? 'ok   ' : 'FAIL ') + name + (ok ? '' : ': ' + JSON.stringify(actual) + ' != ' + JSON.stringify(expected)));
}

/**
 * Runs in the page before the bundle: CoreHome, the API fixtures, mount() and summary(). The texts are English unless a
 * scenario names another language of the plugin's (texts: 'de' or 'fr'); config.language sets only dates and numbers.
 */
function pageSetup(en, nowIso, others) {
    const NOW_MS = Date.parse(nowIso);
    const english = JSON.parse(en).FeinwerkUptimeMonitor;
    const byLanguage = { en: english };
    Object.keys(others || {}).forEach((language) => { byLanguage[language] = JSON.parse(others[language]).FeinwerkUptimeMonitor; });
    let texts = english;
    const parsed = { value: { period: 'day', date: 'today' } };

    function translate(key, ...args) {
        const values = args.length === 1 && Array.isArray(args[0]) ? args[0] : args;
        const name = key.replace(/^FeinwerkUptimeMonitor_/, '');
        if (!(name in texts)) {
            return key;
        }
        let next = 0;
        return texts[name]
            .replace(/%(\d+)\$s/g, (m, n) => String(values[Number(n) - 1]))
            .replace(/%s/g, () => String(values[next++]));
    }

    // L8 review of 5.6.0, part 2, NIT 3: how many date formatters a screen builds
    window.fwumFormatters = 0;
    Intl.DateTimeFormat = new Proxy(Intl.DateTimeFormat, { construct(Native, args) {
        window.fwumFormatters++;
        return new Native(...args);
    } });

    const day = (iso) => iso.slice(0, 10);
    /** the period's UTC range as the API's range() makes it for a website in UTC, cut at now */
    function range(period, date) {
        const today = day(nowIso);
        // review of the 5.3.0 fixes, SHOULD 1: period range, date lastN (today and the N - 1 days before it)
        const last = period === 'range' ? /^last(\d+)$/.exec(date) : null;
        if (last) {
            const first = Date.parse(today + 'T00:00:00Z') - (Number(last[1]) - 1) * 86400000;
            return { from: first, to: NOW_MS };
        }
        const resolved = date === 'today' ? today : (date === 'yesterday'
            ? new Date(Date.parse(today + 'T00:00:00Z') - 86400000).toISOString().slice(0, 10) : date);
        const from = Date.parse(resolved + 'T00:00:00Z');
        const length = period === 'week' ? 7 : 1;
        return { from, to: Math.min(from + length * 86400000, NOW_MS) };
    }
    const iso = (ms) => new Date(ms).toISOString().replace('.000Z', 'Z');

    /** getIncidents as the API answers it: overlapping the period, newest first, with the part inside the period */
    function incidents(scenario, params) {
        const { from, to } = range(params.period, params.date);
        const wanted = Number(params.idSite);
        return (scenario.incidents || [])
            .filter((i) => i.idSite === wanted)
            .filter((i) => !params.source || params.source === 'all' || (i.source || 'local') === params.source)
            .filter((i) => Date.parse(i.start) < to && (i.end === null || Date.parse(i.end) >= from))
            .filter((i) => params.state !== 'open' || i.end === null)
            .filter((i) => params.state !== 'closed' || i.end !== null)
            .sort((a, b) => b.start.localeCompare(a.start))
            .slice(0, Number(params.limit) || 100)
            .map((i, n) => {
                const start = Date.parse(i.start);
                const end = i.end === null ? NOW_MS : Date.parse(i.end);
                const begin = Math.max(start, from);
                return {
                    idIncident: n + 1, type: 'outage', targetKey: i.targetKey, kind: i.kind, source: i.source || 'local',
                    start: i.start, end: i.end, durationSeconds: (end - start) / 1000, startInPeriod: iso(begin),
                    durationInPeriodSeconds: Math.max(0, (Math.min(end, to, NOW_MS) - begin) / 1000), open: i.end === null,
                    cause: i.cause || 'timeout', detail: i.detail || null, failedChecks: 2,
                };
            });
    }

    /** a day's hour strip: every address of the group measured (all up) up to now, or nothing measured */
    function timeline(scenario, params) {
        const { from } = range(params.period, params.date);
        // from outside (B10): measured only where the scenario says so, for every group (true) or per group
        // ({matomo: true, website: false}, 5.2.0 review B1)
        const om = scenario.outsideMeasured;
        const outside = params.source === 'external';
        const measured = outside ? (om !== null && typeof om === 'object' ? !!om[params.group] : om === true) : scenario.measured !== false;
        // B4: hours (UTC) in which every address of the group was down from outside
        const downHours = outside ? ((scenario.outsideDown || {})[params.group] || []) : [];
        const status = scenario.status || {};
        const site = status[1] || [];
        const count = Math.max(1, params.group === 'matomo'
            ? (status[0] || []).length + site.filter((t) => t.kind === 'container').length
            : site.filter((t) => t.kind !== 'container').length);
        // review of the 5.4.0 fixes: the cells as the API sends them around a clock change (their starts and the end of
        // the last one), every address measured and up, the last cell without gap seconds
        if (scenario.cellsAt && !outside) {
            const at = scenario.cellsAt;
            const starts = at.starts.map((t) => Date.parse(t));
            const cellsAt = starts.map((t, i) => {
                const last = i === starts.length - 1;
                const length = ((last ? Date.parse(at.end) : starts[i + 1]) - t) / 1000;
                const m = t >= NOW_MS || !measured ? 0 : (length - (last ? at.gap || 0 : 0)) * count;
                return { time: iso(t), measuredSeconds: m, upSeconds: m, state: t >= NOW_MS ? 'future' : (measured ? 'up' : 'none') };
            });
            return { grain: at.grain, days: at.days || (at.grain === 'day' ? 'local' : null), cells: cellsAt, end: at.end,
                firstMeasured: scenario.firstMeasured || '2026-01-01T00:00:00Z' };
        }
        const seconds = measured ? 3600 * count : 0;
        const cells = [];
        for (let h = 0; h < 24; h++) {
            const t = from + h * 3600000;
            const future = t >= NOW_MS;
            const down = downHours.includes(h);
            cells.push({
                time: iso(t), measuredSeconds: future ? 0 : seconds, upSeconds: future || down ? 0 : seconds,
                state: future ? 'future' : (measured ? (down ? 'down' : 'up') : 'none'),
            });
        }
        // the first measured hour of the group, at any time (API getTimeline firstMeasured)
        const first = scenario.firstMeasured !== undefined ? scenario.firstMeasured : (measured ? '2026-11-01T08:00:00Z' : null);
        return { grain: 'hour', days: null, cells, firstMeasured: first };
    }

    function answer(scenario, params) {
        const method = params.method.replace('FeinwerkUptimeMonitor.', '');
        const id = Number(params.idSite);
        // UI review of 5.8.0, B3: the target panel's list answers in the turns the scenario names ('fail', or 'hold' until
        // the check calls fwumRelease()), then at once
        if (method === 'getTargets' && (scenario.targetsTurns || []).length) {
            const turn = scenario.targetsTurns.shift();
            if (turn === 'fail') {
                return Promise.reject(new Error('Something went wrong'));
            }
            const list = JSON.parse(JSON.stringify(scenario.targets || { targets: [], suggestions: [] }));
            return new Promise((resolve) => { window.fwumRelease = () => resolve(list); });
        }
        if ((scenario.fail || []).includes(method)) {
            return Promise.reject(new Error('Something went wrong'));
        }
        // L8 review of 5.3.0: only the request for the outages open now (since the review of its fixes: open now or
        // ended since yesterday, period range, date last2) fails
        if (scenario.failOpen && method === 'getIncidents' && (params.state === 'open' || params.date === 'last2')) {
            return Promise.reject(new Error('Something went wrong'));
        }
        // UI review of 5.6.0, L1: only one of the two series fails
        if (method === 'getResponseTimes' && (scenario.failSeries || []).includes(params.targetKey)) {
            return Promise.reject(new Error('Something went wrong'));
        }
        const copy = (value) => Promise.resolve(JSON.parse(JSON.stringify(value)));
        switch (method) {
            case 'getStatus':
                return copy({ targets: (scenario.status || {})[id] || [], processing: id === 0 ? scenario.processing || null : null,
                    disabledPhpFunctions: scenario.disabledPhpFunctions || [], curlExtensionMissing: !!scenario.curlMissing });
            case 'getUptime':
                return copy((scenario.uptime || {})[id] || []);
            case 'getResponseTimes':
                // tracker hours: the series by target key (the values of every grain the scenario stands for)
                return copy((scenario.series || {})[params.targetKey] || []);
            case 'getIncidents':
                return copy(incidents(scenario, params));
            case 'getTimeline':
                return copy(timeline(scenario, params));
            case 'getSitesOverview':
                return copy(scenario.overview || []);
            // UI review of 5.4.0, L9: the target panel's list (empty unless the scenario names one)
            case 'getTargets':
                return copy(scenario.targets || { targets: [], suggestions: [] });
            default:
                return Promise.reject(new Error('no fixture for ' + method));
        }
    }

    /**
     * As Matomo answers over HTTP (plugins/API Controller::index(), ResponseBuilder::handleArray()): a plain list is cut at
     * 100 rows ([General] API_datatable_default_limit) unless the request names filter_limit (-1: all); an object with
     * lists inside is not
     */
    function overHttp(params, value) {
        const limit = params.filter_limit === undefined ? 100 : Number(params.filter_limit);
        return Array.isArray(value) && limit >= 0 ? value.slice(0, limit) : value;
    }

    window.fwumScenarios = {};
    window.CoreHome = {
        translate,
        MatomoUrl: { parsed, stringify: (o) => new URLSearchParams(o).toString() },
        AjaxHelper: {
            fetch(params) {
                // list limit (5.6.0): every request as made, by method
                window.fwumAllRequests.push([params.method.replace('FeinwerkUptimeMonitor.', ''), params.filter_limit]);
                // review of the 5.3.0 fixes: the outage requests as made (without a source they stay as they were)
                if (params.method === 'FeinwerkUptimeMonitor.getIncidents') {
                    window.fwumRequests.push({ idSite: params.idSite, period: params.period, date: params.date, state: params.state,
                        limit: params.limit, source: params.source });
                }
                // tracker hours: the series requests as made (the small widgets' stay as they were)
                if (params.method === 'FeinwerkUptimeMonitor.getResponseTimes') {
                    const asked = Object.assign({}, params);
                    delete asked.method;
                    delete asked.filter_limit; // checked for every method in listLimit()
                    window.fwumSeriesRequests.push(asked);
                }
                return answer(window.fwumScenarios[params.idSite > 0 ? 'site' : 'matomo'] || window.fwumScenario, params)
                    .then((value) => overHttp(params, value));
            },
        },
        ContentBlock: { props: ['contentTitle'], render() { return window.Vue.h('div', this.$slots.default ? this.$slots.default() : []); } },
    };

    /** Mounts the page or a widget into the element (or a new one of the given width); resolves when it has loaded. */
    window.fwumRequests = [];
    window.fwumSeriesRequests = [];
    window.fwumAllRequests = [];
    window.fwumMount = function (scenario, element) {
        window.fwumScenario = scenario;
        texts = byLanguage[scenario.texts || 'en'];
        window.fwumRequests = [];
        window.fwumSeriesRequests = [];
        window.fwumAllRequests = [];
        parsed.value = { period: scenario.period || 'day', date: scenario.date || 'today' };
        let host = element;
        if (!host) {
            host = document.createElement('div');
            host.style.width = (scenario.width || 1000) + 'px';
            document.body.appendChild(host);
        }
        const config = window.Vue.reactive(Object.assign({
            idSite: 1, variant: 'page', isSuperUser: true, isAdmin: true, language: 'en', queuedTracking: false,
            sentinel: 'absent', allowPrivate: false, embedded: false, feedback: null, siteName: 'Shop', timezone: 'UTC',
            isAnonymous: false, promo: null, promoCard: null,
        }, scenario.config || {}));
        const app = window.Vue.createApp({ render: () => window.Vue.h(window.FeinwerkUptimeMonitor.UptimePage, { config }) });
        app.mount(host);
        const root = host.querySelector('.fwum-page');
        return new Promise((resolve) => {
            const started = Date.now();
            const wait = () => {
                const busy = root.querySelector('.fwum-loading');
                if (!busy || Date.now() - started > 3000) {
                    // two frames: the narrow observer and the card place have answered
                    requestAnimationFrame(() => requestAnimationFrame(() => resolve({ root, config, app, host })));
                } else {
                    setTimeout(wait, 10);
                }
            };
            setTimeout(wait, 0);
        });
    };

    /** Mounts the admin page (Administration > Diagnostic > Uptime Monitor); resolves when its overview has loaded. */
    window.fwumMountAdmin = function (scenario) {
        window.fwumScenario = scenario;
        window.fwumAllRequests = [];
        const host = document.createElement('div');
        host.style.width = (scenario.width || 1000) + 'px';
        document.body.appendChild(host);
        const config = window.Vue.reactive(Object.assign({
            idSite: 0, variant: 'admin', isSuperUser: true, isAdmin: false, language: 'en', sentinel: 'absent',
            sentinelVersion: null, sentinelSettings: 'index.php?module=FeinwerkSentinel&action=index&tab=instance',
            allowPrivate: false, cron: { active: true, intervalSeconds: 60 }, cronLine: '* * * * * php console',
            external: null, timezone: 'UTC', siteName: 'Matomo',
        }, scenario.config || {}));
        window.Vue.createApp({ render: () => window.Vue.h(window.FeinwerkUptimeMonitor.AdminPage, { config }) }).mount(host);
        const root = host.querySelector('.fwum-admin');
        return new Promise((resolve) => {
            const started = Date.now();
            const wait = () => {
                if (!root.querySelector('.fwum-loading') || Date.now() - started > 3000) {
                    requestAnimationFrame(() => requestAnimationFrame(() => resolve(root)));
                } else {
                    setTimeout(wait, 10);
                }
            };
            setTimeout(wait, 0);
        });
    };

    /** the text as read: elements apart by a space (the stylesheet's margins), an address whole (its <wbr>s) */
    function words(node) {
        if (node.nodeType === 3) {
            return node.textContent;
        }
        if (node.nodeType !== 1 || node.tagName === 'WBR') {
            return '';
        }
        if (node.classList.contains('fwum-targets__label')) {
            return node.textContent;
        }
        return Array.from(node.childNodes).map(words).join(' ');
    }
    const clean = (node) => (node ? words(node).replace(/\s+/g, ' ').trim() : null);
    const shown = (node) => {
        const copy = node.cloneNode(true);
        copy.querySelectorAll('.fwum-sr, .fwum-outages__narrow').forEach((e) => e.remove());
        return clean(copy);
    };
    /** the text as seen, as one run of text (no space added between elements): "Tracker, median of the last hour" */
    const flat = (node) => {
        if (!node) {
            return null;
        }
        const copy = node.cloneNode(true);
        copy.querySelectorAll('.fwum-sr').forEach((e) => e.remove());
        return copy.textContent.replace(/\s+/g, ' ').trim();
    };
    window.fwumAdminSummary = function (root) {
        // the status rows by their role (P4 puts the row from outside right under the cron row)
        const alert = root.querySelector('.fwum-checks > li.fwum-checks__alerts');
        return {
            allRequests: window.fwumAllRequests.slice(),
            intro: clean(root.querySelector('.fwum-admin > div > p')),
            fold: clean(root.querySelector('.fwum-nc > p')),
            rows: Array.from(root.querySelectorAll('.fwum-admin__table tbody tr')).map((tr) => [clean(tr.children[0]), clean(tr.children[1])]),
            statusClasses: Array.from(root.querySelectorAll('.fwum-admin__table td.fwum-admin__status')).map((td) => Array.from(td.classList)
                .filter((c) => c.indexOf('is-') === 0).join(' ')),
            order: Array.from(root.querySelectorAll('.fwum-checks > li')).map((li) => (Array.from(li.classList)
                .find((c) => c.indexOf('fwum-checks__') === 0) || '').replace('fwum-checks__', '')),
            alertClass: alert ? Array.from(alert.classList).filter((c) => c.indexOf('is-') === 0).join(' ') : null,
            alertLines: alert ? Array.from(alert.querySelectorAll('p')).map(clean) : [],
            outsideRow: clean(root.querySelector('.fwum-checks > li.fwum-checks__outside')),
            // as the page reads it: the spaces between its sentences and the link are real text
            outsideRowRaw: (() => { const li = root.querySelector('.fwum-checks > li.fwum-checks__outside');
                return li ? li.textContent.replace(/\s+/g, ' ').trim() : null; })(),
            why: (() => { const w = root.querySelector('.fwum-nc__why'); return w ? w.textContent.trim() : null; })(),
            // 5.3.1: the reason when the server's PHP disables functions the checks need, and the fold's buttons and links
            php: Array.from(root.querySelectorAll('.fwum-admin__php p')).map(clean),
            foldControls: Array.from(root.querySelectorAll('.fwum-nc > p button, .fwum-nc > p a')).map(clean),
            // robustness release, part 1: Matomo's internet features off, and Matomo's address stored as http
            internet: Array.from(root.querySelectorAll('.fwum-admin__internet p')).map(clean),
            // robustness release, part 2: how the checks are sent when it is not curl_multi (an info row)
            transport: Array.from(root.querySelectorAll('.fwum-admin__transport p')).map(clean),
            transportClass: (() => { const li = root.querySelector('li.fwum-admin__transport'); return li ? Array.from(li.classList)
                .filter((c) => c.indexOf('is-') === 0).join(' ') + ' ' + li.querySelector('[class^="icon-"]').className : null; })(),
            https: Array.from(root.querySelectorAll('.fwum-admin__https p')).map(clean),
            // UI review of 5.4.0, B4: the https hint in the info style, not the warning one (P2: the class of its row)
            httpsClass: (() => { const li = root.querySelector('li.fwum-admin__https'); return li ? Array.from(li.classList)
                .filter((c) => c.indexOf('is-') === 0).join(' ') : null; })(),
            // P2 (UI review of 5.4.0): the server rows above the table in one list, each config line a chip with Copy
            checksLists: root.querySelectorAll('ul.fwum-checks').length,
            serverOrder: Array.from(root.querySelectorAll('ul.fwum-admin__server > li')).map((li) => (Array.from(li.classList)
                .find((c) => c.indexOf('fwum-admin__') === 0) || '').replace('fwum-admin__', '')),
            chips: Array.from(root.querySelectorAll('ul.fwum-admin__server .fwum-chip')).map((chip) => [
                (Array.from(chip.closest('li').classList).find((c) => c.indexOf('fwum-admin__') === 0) || '').replace('fwum-admin__', ''),
                chip.querySelector('code').textContent, clean(chip.querySelector('button'))]),
            copyButtons: Array.from(root.querySelectorAll('.fwum-chip button, .fwum-cron button')).map(clean),
            copiedText: window.fwumCopiedText === undefined ? null : window.fwumCopiedText,
            // quick UI review before 5.4.0, L3: each Copy's accessible name, the polite region of each chip, and what that
            // region said during a second click
            copyNames: Array.from(root.querySelectorAll('.fwum-chip button, .fwum-cron button')).map((b) => b.getAttribute('aria-label')),
            copyLive: Array.from(root.querySelectorAll('.fwum-chip, .fwum-cron')).map((chip) => {
                const live = chip.querySelector('[aria-live]'); return live ? [live.getAttribute('aria-live'), live.textContent] : null; }),
            liveSeen: window.fwumLiveSeen === undefined ? null : window.fwumLiveSeen,
            // L6: the tracker address field named and linked as on the settings page
            httpsLink: (() => { const a = root.querySelector('li.fwum-admin__https a'); return a ? [clean(a), a.getAttribute('href')] : null; })(),
            // L8: the cron row while nothing is sent
            cronRow: (() => { const li = root.querySelector('.fwum-checks > li.fwum-checks__cron'); return li ? [Array.from(li.classList)
                .filter((c) => c.indexOf('is-') === 0).join(' '), li.querySelector('[class^="icon-"]').className,
            Array.from(li.querySelectorAll('p')).map(clean)] : null; })(),
            // L9: the target panel's notice
            panelNotice: clean(document.querySelector('.fwum-panel__notice')),
        };
    };
    window.fwumSummary = function (root) {
        const table = root.querySelector('table.fwum-table:not(.fwum-outages__table)');
        const why = root.querySelector('.fwum-nc__why');
        return {
            lines: Array.from(root.querySelectorAll('.fwum-answer__text > p')).map((p) => ({
                cls: Array.from(p.classList).filter((c) => c.indexOf('is-') === 0).join(' '),
                muted: p.classList.contains('fwum-answer__now'),
                text: clean(p),
            })),
            heads: table ? Array.from(table.querySelectorAll('thead th')).map(clean) : null,
            colspans: table ? Array.from(table.querySelectorAll('tr.fwum-group-row th')).map((th) => th.getAttribute('colspan')) : null,
            // as seen: the texts for screen readers apart (follow-up W5 gives agreeing rows one, cellAsides)
            rows: table ? Array.from(table.querySelectorAll('tbody tr:not(.fwum-group-row):not(.fwum-group-empty):not(.fwum-subrow)'))
                .map((tr) => [tr.className.replace(/ ?fwum-row--split/, '')].concat(Array.from(tr.children).map(shown))) : null,
            // D2 of the 5.3.0 UI review: a row the sides disagree on, then one sub-row per side (the side's name, its
            // plain values; the tone of its response)
            subRows: table ? Array.from(table.querySelectorAll('tbody tr.fwum-subrow')).map((tr) => Array.from(tr.children).map(shown)) : null,
            subTones: table ? Array.from(table.querySelectorAll('tbody tr.fwum-subrow td.fwum-targets__text')).map((td) => {
                const line = td.querySelector('.fwum-line'); return line ? Array.from(line.classList).filter((c) => c !== 'fwum-line').join(' ') : null; }) : null,
            subTitles: table ? Array.from(table.querySelectorAll('tbody tr.fwum-subrow td.fwum-targets__text')).map((td) => td.getAttribute('title')) : null,
            subSidesRaw: table ? Array.from(table.querySelectorAll('tbody tr.fwum-subrow td.fwum-subrow__side')).map((td) => {
                const copy = td.cloneNode(true); copy.querySelectorAll('.fwum-sr').forEach((e) => e.remove()); return copy.textContent; }) : null,
            // quick UI review before 5.3.0, QL4: what screen readers hear before a sub-row's side
            subSidesSr: table ? Array.from(table.querySelectorAll('tbody tr.fwum-subrow td.fwum-subrow__side')).map((td) => {
                const sr = td.querySelector('.fwum-sr'); return sr ? sr.textContent.replace(/\s+/g, ' ') : null; }) : null,
            subTextsRaw: table ? Array.from(table.querySelectorAll('tbody tr.fwum-subrow td.fwum-targets__text')).map((td) => td.textContent) : null,
            // D1: each strip's uptime at its end and whether it is the muted one
            stripUptimes: Array.from(root.querySelectorAll('.fwum-strips__uptime')).map((e) => [clean(e.querySelector('.fwum-strips__figure')
                || e.querySelector('strong')), e.classList.contains('fwum-strips__uptime--muted')]),
            // quick UI review before 5.3.0, QB1: the figure's element and its weight as the browser computes it
            stripFigures: Array.from(root.querySelectorAll('.fwum-strips__uptime')).map((e) => {
                const figure = e.querySelector('.fwum-strips__figure') || e.querySelector('strong');
                return [clean(figure), figure.tagName, getComputedStyle(figure).fontWeight];
            }),
            incidentRequests: window.fwumRequests.slice(),
            allRequests: window.fwumAllRequests.slice(),
            formatters: window.fwumFormatters,
            hasMore: !!root.querySelector('.fwum-more'),
            // tracker processing time by the hour: the row under the strips, its bars (height of the median, of a bar
            // above the usual ones its two pieces; the 95 % mark's place), the rest as read
            seriesRequests: window.fwumSeriesRequests.slice(),
            sparks: root.querySelectorAll('.fwum-figures__spark').length,
            sparkSizes: Array.from(root.querySelectorAll('.fwum-figures__spark svg')).map((e) => [e.getAttribute('width'), e.getAttribute('height')]),
            legend: Array.from(root.querySelectorAll('.fwum-legend li')).map(clean),
            notes: Array.from(root.querySelectorAll('p.fwum-note')).map(clean),
            tracker: (() => {
                const row = root.querySelector('.fwum-strips__row--tracker');
                if (!row) {
                    return null;
                }
                const cells = Array.from(row.querySelectorAll('.fwum-strip__cell'));
                const end = row.querySelector('.fwum-strips__uptime');
                const max = row.querySelector('.fwum-bars__max');
                return {
                    name: clean(row.querySelector('.fwum-strips__name')),
                    label: row.querySelector('.fwum-strip__cells').getAttribute('aria-label'),
                    times: cells.length,
                    texts: cells.map(clean),
                    // a dense row's bars lie in one layer (UI review of 5.6.0, L7), each at the place of its cell
                    bars: cells.map((c, i) => {
                        const layer = Array.from(row.querySelectorAll('.fwum-bars__layer .fwum-bars__bar'))
                            .filter((b) => Math.round((parseFloat(b.style.left) / 100) * cells.length) === i);
                        const bars = layer.concat(Array.from(c.querySelectorAll('.fwum-bars__bar')));
                        const mark = c.querySelector('.fwum-bars__p95');
                        return bars.map((b) => b.style.height + (b.style.bottom ? '@' + b.style.bottom : '')).concat(mark ? ['p95 ' + mark.style.bottom] : []).join(', ');
                    }),
                    rawTexts: cells.map((c) => c.querySelector('.fwum-sr').textContent),
                    layers: row.querySelectorAll('.fwum-bars__layer[aria-hidden="true"]').length,
                    inCells: row.querySelectorAll('.fwum-strip__cell .fwum-bars__bar').length,
                    layerWidths: [...new Set(Array.from(row.querySelectorAll('.fwum-bars__layer .fwum-bars__bar')).map((b) => b.style.width))],
                    states: cells.map((c) => (Array.from(c.classList).find((k) => k.indexOf('is-') === 0 && k !== 'is-next') || '').slice(3)),
                    next: cells.findIndex((c) => c.classList.contains('is-next')),
                    hiddenPlots: cells.every((c) => Array.from(c.children).every((e) => e.classList.contains('fwum-sr') || e.getAttribute('aria-hidden') === 'true')),
                    dense: row.querySelector('.fwum-strip__cells').classList.contains('is-dense'),
                    max: max ? [clean(max), max.style.left, max.getAttribute('aria-hidden')] : null,
                    end: end ? [clean(end.querySelector('.fwum-sr')), clean(end.querySelector('.fwum-strips__figure')), clean(end.querySelector('.fwum-strips__measured'))] : null,
                    // D1 (quick UI review of 5.7.0): how long the tracker was above the limit, a line of the row's end
                    slow: end && end.querySelector('.fwum-strips__slow') ? clean(end.querySelector('.fwum-strips__slow')) : null,
                    endParts: end ? Array.from(end.children).map((c) => c.className) : null,
                    axis: Array.from(row.querySelectorAll('.fwum-strip__axis span:not(.is-out)')).map(clean),
                    axisHidden: row.querySelector('.fwum-strip__axis') ? row.querySelector('.fwum-strip__axis').getAttribute('aria-hidden') : null,
                    axisPlaces: Array.from(row.querySelectorAll('.fwum-strip__axis span:not(.is-out)')).map((e) => e.style.left),
                    tabStops: cells.map((c, i) => (c.getAttribute('tabindex') === '0' ? i : -1)).filter((i) => i >= 0),
                    last: row.nextElementSibling ? row.nextElementSibling.className : null,
                };
            })(),
            narrow: Array.from(root.querySelectorAll('.fwum-narrow-list li')).map((li) => [li.className, clean(li)]),
            groupCerts: Array.from(root.querySelectorAll('.fwum-group-head__cert')).map(clean),
            outagesNote: clean(root.querySelector('.fwum-outages > p')),
            figures: Array.from(root.querySelectorAll('.fwum-figures > div')).map((d) => Array.from(d.children)
                .filter((c) => !c.classList.contains('fwum-figures__spark')).map(clean)),
            // 5.7.0: P4 the value's colour; the house rule on buttons
            figureClasses: Array.from(root.querySelectorAll('.fwum-figures > div > dd:first-of-type')).map((e) => e.className),
            buttons: Array.from(root.querySelectorAll('button')).filter((b) => /(^| )btn/.test(b.className)).map((b) => [clean(b), b.className]),
            nc: clean(root.querySelector('.fwum-nc > p')),
            // B10: results checked from outside
            strips: Array.from(root.querySelectorAll('.fwum-strips__name')).map(clean),
            outsideNote: clean(root.querySelector('.fwum-outside-note')),
            outsideLink: (() => { const a = root.querySelector('.fwum-outside-note a'); return a ? a.getAttribute('href') : null; })(),
            listShown: Array.from(root.querySelectorAll('ul.fwum-targets:not(.fwum-outages__list) li')).map(shown),
            // polish before 5.4.0: the tooltips of the list's response words (the reason the answer line names)
            listTitles: Array.from(root.querySelectorAll('ul.fwum-targets:not(.fwum-outages__list) li .fwum-targets__text'))
                .map((e) => e.getAttribute('title')),
            sideClasses: Array.from(root.querySelectorAll('.fwum-targets__values--side .fwum-targets__text')).map((e) => e.className),
            cellClasses: table ? Array.from(table.querySelectorAll('tbody tr:not(.fwum-subrow) td.fwum-targets__text')).map((td) => td.className) : null,
            outageSources: Array.from(root.querySelectorAll('table.fwum-outages__table tbody tr')).map((tr) => shown(tr.lastElementChild)),
            why: why ? why.textContent.trim() : null,
            allowPrivateLink: !!root.querySelector('.fwum-nc a'),
            whyButton: !!root.querySelector('.fwum-nc .fwum-link-button'),
            internet: Array.from(root.querySelectorAll('.fwum-internet-note p')).map(clean),
            // quick UI review before 5.4.0, L2 and L3: the page's config line as a chip (its line, its button, the button's
            // name), the chip's polite region, the copied text
            pageChips: Array.from(root.querySelectorAll('.fwum-chip')).map((chip) => {
                const button = chip.querySelector('button');
                return [chip.querySelector('code') ? chip.querySelector('code').textContent : null, clean(button),
                    button ? button.getAttribute('aria-label') : null];
            }),
            pageLive: Array.from(root.querySelectorAll('.fwum-chip')).map((chip) => {
                const live = chip.querySelector('[aria-live]'); return live ? [live.getAttribute('aria-live'), live.textContent] : null; }),
            copiedText: window.fwumCopiedText === undefined ? null : window.fwumCopiedText,
            // UI review of 5.4.0: B1 the reason when the server's PHP cannot send checks, B2 the check-now icon, B3 the
            // address cells' labels and tooltips
            php: Array.from(root.querySelectorAll('.fwum-php-note p')).map(clean),
            // L9 (UI review of 5.4.0): the target panel's notice while Matomo's internet features are off
            panelNotice: clean(document.querySelector('.fwum-panel__notice')),
            panelOpen: !!document.querySelector('.fwum-panel'),
            // W5: the list could not be loaded: what the panel says, and whether it offers to add
            panelFailed: clean(document.querySelector('.fwum-panel__failed p')),
            panelAdd: !!document.querySelector('.fwum-panel .fwum-add'),
            // cron hints: the muted line under the answer for super users, its link, the element right before it, and
            // whether it reads as a warning
            cronNote: (() => { const p = root.querySelector('.fwum-cron-note'); return p ? p.textContent.replace(/\s+/g, ' ').trim() : null; })(),
            cronLink: (() => { const a = root.querySelector('.fwum-cron-note a'); return a ? [a.textContent.trim(), a.getAttribute('href')] : null; })(),
            cronPlace: (() => { const p = root.querySelector('.fwum-cron-note'); return p ? [p.tagName, p.className,
                p.previousElementSibling ? p.previousElementSibling.className : null, p.getAttribute('role')] : null; })(),
            checkTool: !!root.querySelector('.fwum-tool[aria-label="Check now"]'),
            labelTitles: table ? Array.from(table.querySelectorAll('tbody tr:not(.fwum-subrow) td.label'))
                .map((td) => [clean(td.querySelector('.fwum-targets__label')), td.getAttribute('title')]) : null,
            lists: Array.from(root.querySelectorAll('ul.fwum-targets')).map((ul) => ul.getAttribute('role')),
            card: !!root.querySelector('.fwum-promo-card-slot'),
            // the outage rows as read, without the texts for screen readers and the phone-only duration
            outages: Array.from(root.querySelectorAll('table.fwum-outages__table tbody tr')).map((tr) => Array.from(tr.children).map(shown)),
            outageList: Array.from(root.querySelectorAll('.fwum-outages__list li')).map(shown),
            outageListRaw: Array.from(root.querySelectorAll('.fwum-outages__list li')).map((li) => li.textContent.replace(/\s+/g, ' ').trim()),
            outageCount: clean(root.querySelector('.fwum-outages__head .fwum-muted')),
            hasOutages: !!root.querySelector('.fwum-outages'),
            hasStrips: !!root.querySelector('.fwum-strips'),
            hasAddresses: !!table || !!root.querySelector('.fwum-narrow-list'),
            answerLink: (() => { const a = root.querySelector('.fwum-answer a'); return a ? [a.textContent.trim(), a.getAttribute('href')] : null; })(),
            // raw, with its no-break spaces
            rawLines: Array.from(root.querySelectorAll('.fwum-answer__text > p')).map((p) => p.textContent.replace(/\s+(?=\S)/g, (m) => (m.indexOf('\u00a0') >= 0 ? '\u00a0' : ' ')).trim()),
            rowTexts: table ? Array.from(table.querySelectorAll('tbody tr:not(.fwum-subrow) td.fwum-targets__text')).map((td) => td.textContent) : null,
            // 5.2.0 review: the tooltips of the cells, the strips' cells, the narrow group heads
            cellTitles: table ? Array.from(table.querySelectorAll('tbody tr:not(.fwum-subrow) td.fwum-targets__text')).map((td) => td.getAttribute('title')) : null,
            stripCells: Array.from(root.querySelectorAll('.fwum-strip')).map((strip) => Array.from(strip.querySelectorAll('.fwum-strip__cell'))
                .map((c) => (Array.from(c.classList).find((k) => k.indexOf('is-') === 0 && k !== 'is-next') || '').slice(3))),
            stripNames: Array.from(root.querySelectorAll('.fwum-strip__cells')).map((list) => list.getAttribute('aria-label')),
            // review of the 5.4.0 fixes: each strip's cell texts (tooltip and screen readers), its axis, the measured share
            // at its end
            stripTexts: Array.from(root.querySelectorAll('.fwum-strip')).map((strip) => Array.from(strip.querySelectorAll('.fwum-strip__cell'))
                .map(clean)),
            stripAxes: Array.from(root.querySelectorAll('.fwum-strip__axis')).map((axis) => Array.from(axis.children).filter((e) => !e.classList.contains('is-out')).map(clean)),
            stripMeasured: Array.from(root.querySelectorAll('.fwum-strips__uptime')).map((e) => e.getAttribute('title')),
            groupNotes: Array.from(root.querySelectorAll('.fwum-group-note')).map(clean),
            groupHeads: Array.from(root.querySelectorAll('.fwum-group-head')).map(clean),
            empty: clean(root.querySelector('.fwum-empty')),
            // next release: P1 the thin lanes from outside and the time axes; P2 the lines of each value cell (their
            // tone and whether muted, as the other side), the table's group rows; 3a the website widget's container note
            lanes: root.querySelectorAll('.fwum-strip--lane').length,
            axes: root.querySelectorAll('.fwum-strip__axis').length,
            groupRows: table ? Array.from(table.querySelectorAll('tr.fwum-group-row th')).map(clean) : null,
            groupRowsRaw: table ? Array.from(table.querySelectorAll('tr.fwum-group-row th')).map((th) => th.textContent.replace(/\s+/g, ' ').trim()) : null,
            valueLines: table ? Array.from(table.querySelectorAll('tbody tr:not(.fwum-group-row):not(.fwum-group-empty):not(.fwum-subrow)'))
                .map((tr) => Array.from(tr.querySelectorAll('.fwum-line')).map((l) => Array.from(l.classList)
                    .filter((c) => c !== 'fwum-line').join(' '))) : null,
            listClasses: Array.from(root.querySelectorAll('ul.fwum-targets:not(.fwum-outages__list) li')).map((li) => li.className),
            containerNote: clean(root.querySelector('.fwum-container-note')),
            // follow-ups: W5 what screen readers hear in a Response cell besides its lines; D2 the strips as laid out
            // (a row, or a pair: names and uptimes, then strip and lane); W3 the outage list's "ongoing"; W7, W8 raw
            // texts with their no-break spaces
            cellAsides: table ? Array.from(table.querySelectorAll('tbody tr:not(.fwum-subrow) td.fwum-targets__text')).map((td) => {
                const sr = td.querySelector('.fwum-sr'); return sr ? clean(sr) : null; }) : null,
            stripLayout: Array.from(root.querySelectorAll('.fwum-strips > :not(.fwum-legend)')).map((el) => (
                el.classList.contains('fwum-strips__pair') ? Array.from(el.children).map((c) => {
                    if (!c.classList.contains('fwum-strip')) {
                        return shown(c);
                    }
                    return (c.classList.contains('fwum-strip--lane') ? 'lane' : 'strip') + (c.querySelector('.fwum-strip__axis') ? '+axis' : '');
                }) : 'row')),
            ongoing: Array.from(root.querySelectorAll('.fwum-outages .fwum-ongoing')).map((e) => e.className),
            lanesRaw: Array.from(root.querySelectorAll('.fwum-strips__vantage')).map((e) => e.textContent.trim()),
            listRaw: Array.from(root.querySelectorAll('ul.fwum-targets:not(.fwum-outages__list) li')).map((li) => li.textContent),
            outageSourcesRaw: Array.from(root.querySelectorAll('table.fwum-outages__table tbody tr')).map((tr) => tr.lastElementChild.textContent.trim()),
            // D3 of the 5.3.0 UI review: the outage table's headings and its causes as read
            outageHeads: Array.from(root.querySelectorAll('table.fwum-outages__table thead th')).map(clean),
            outageCausesRaw: Array.from(root.querySelectorAll('table.fwum-outages__table tbody tr')).map((tr) => tr.children[3].textContent.replace(/\s+/g, ' ').trim()),
            // UI review of 5.3.0, B1: the parts of each side line of the narrow list (the values one unit beside the name)
            sideUnits: Array.from(root.querySelectorAll('.fwum-targets__values--side')).map((v) => Array.from(v.children)
                .map((c) => c.className.split(' ')[0])),
            // quick UI review of 5.7.0: D3 the limit as a link to the settings; D2 the narrow Matomo widget's figures as
            // rows (value, label and the muted clause as seen, the clause with what screen readers hear too, a sparkline);
            // NIT 4 which strips carry an axis, and its classes
            limitLinks: Array.from(root.querySelectorAll('a.fwum-limit-link')).map((a) => [clean(a), a.getAttribute('href'), a.getAttribute('title')]),
            figureRows: Array.from(root.querySelectorAll('ul.fwum-figrows > li')).map((d) => {
                const value = flat(d.querySelector('.fwum-figrows__value'));
                const text = flat(d.querySelector('.fwum-figrows__text'));
                return [value, value ? text.replace(value, '').trim() : text, !!d.querySelector('svg.fwum-figrows__spark')];
            }),
            figureRowsHeard: Array.from(root.querySelectorAll('ul.fwum-figrows > li > .fwum-figrows__text')).map((e) => e.textContent.replace(/\s+/g, ' ').trim()),
            figureRowValueClasses: Array.from(root.querySelectorAll('ul.fwum-figrows .fwum-figrows__value')).map((e) => e.className),
            figureRowSparkSizes: Array.from(root.querySelectorAll('ul.fwum-figrows svg.fwum-figrows__spark')).map((e) => [e.getAttribute('width'), e.getAttribute('height')]),
            axisStrips: Array.from(root.querySelectorAll('.fwum-strips .fwum-strip')).map((e) => !!e.querySelector('.fwum-strip__axis')),
            axisClasses: Array.from(root.querySelectorAll('.fwum-strip__axis')).map((e) => e.className),
        };
    };
}

// fixtures: the website 1 (UTC) with www.example.com, Matomo's three addresses; NOW is 2026-11-26 10:00 UTC
const CHECKED = '2026-11-26T09:55:00Z';
function target(key, kind, url, outcome, extra) {
    const more = extra || {};
    const states = more.unchecked ? {} : { local: {
        outcome, error: outcome === 'up' ? null : (more.error || 'timeout'), note: more.note || null,
        httpStatus: more.httpStatus || (outcome === 'up' ? 200 : null), responseMs: outcome === 'up' ? 120 : null,
        checkedAt: more.stale ? '2026-11-25T08:00:00Z' : (more.checkedAt || CHECKED), stale: !!more.stale,
    } };
    // B10: the latest result from outside (another plugin's, source external)
    if (more.outside) {
        states.external = {
            outcome: more.outside, error: more.outside === 'up' ? null : (more.outsideError || 'timeout'), note: null,
            httpStatus: more.outsideStatus || (more.outside === 'up' ? 200 : null), responseMs: more.outside === 'up' ? 118 : null,
            checkedAt: more.outsideCheckedAt || CHECKED, stale: false,
        };
        if (more.outsideError === null) {
            states.external.error = null;
        }
    }
    return {
        targetKey: key, kind, url, urlSource: 'default', enabled: true, lastCheckedAt: more.unchecked ? null : CHECKED, states,
        serverRefuses: !!more.serverRefuses,
        certificate: more.days === undefined ? null : { notAfter: '2027-01-01', daysLeft: more.days, level: more.level || 'ok' },
    };
}
function uptimeRow(key, kind, percent, coverage, source) {
    return {
        targetKey: key, kind, source: source || 'local', uptimePercent: percent, coveragePercent: coverage === undefined ? 100 : coverage,
        outages: 0, samples: 24, p50Ms: 120, p95Ms: 200, maxMs: 300,
    };
}
const MATOMO_URL = 'https://matomo.example.org/';
function matomoTargets(urls) {
    return ['ui', 'tracker', 'js'].map((k) => target(k, k, urls === false ? null : MATOMO_URL + k, 'up', { days: 63 }));
}
const WEB = 'web:www.example.com';
function scenario(extra) {
    return Object.assign({
        period: 'day', date: 'today', width: 1000,
        status: { 0: matomoTargets(), 1: [target(WEB, 'web', 'https://www.example.com/', 'up', { days: 41 })] },
        uptime: {
            0: ['ui', 'tracker', 'js'].map((k) => uptimeRow(k, k, 100)),
            1: [uptimeRow(WEB, 'web', 97.917)],
        },
        incidents: [],
    }, extra);
}

const CARD = (id) => ({
    id, days: 90, pauseDays: 30, demo: false, name: 'Conversions for your ad accounts', text: 'Send orders server-side.',
    link: 'Learn more', url: 'https://plugins.feinwerk.io/en/plugins/FeinwerkConversionsApi', external: true, note: '',
    title: 'Feinwerk Conversions API',
});

async function open(browser, kit) {
    const context = await browser.newContext();
    const page = await context.newPage();
    page.on('pageerror', (e) => { failures++; console.log('FAIL page error: ' + e.message); });
    await page.addInitScript((now) => { const fixed = Date.parse(now); Date.now = () => fixed; }, NOW);
    await page.route(ORIGIN + '**', (route) => route.fulfill({ status: 200, contentType: 'text/html', body: '<!doctype html><html lang="en"><body></body></html>' }));
    await page.goto(ORIGIN);
    await page.addStyleTag({ content: '.fwum-strip__axis { font: 11px sans-serif; } .fwum-strip__axis span { white-space: nowrap; }' }); // as uptime.less: widths decide what fits
    await page.addScriptTag({ content: VUE });
    await page.addScriptTag({ content: '(' + pageSetup.toString() + ')(' + JSON.stringify(EN) + ', ' + JSON.stringify(NOW) + ', '
        + JSON.stringify(LANGS) + ');' });
    await page.addScriptTag({ content: UMD });
    if (kit) {
        await page.addScriptTag({ content: KIT });
    }
    return { page, context };
}

/** mounts one scenario on a new page and returns its summary */
async function mounted(browser, data, after) {
    const { page, context } = await open(browser, false);
    try {
        return await page.evaluate(async ({ data, after }) => {
            if (data.clock) {
                // another time of day than NOW
                Date.now = () => Date.parse(data.clock);
            }
            const { root } = await window.fwumMount(data);
            if (after === 'why') {
                const button = root.querySelector('.fwum-nc .fwum-link-button');
                if (button) {
                    button.click();
                }
                await new Promise((r) => requestAnimationFrame(() => r()));
            }
            // quick UI review of 5.7.0, B2: the trash icon in the target panel opens its confirm row
            if (after === 'panelDelete') {
                const pencil = root.querySelector('.fwum-tool[aria-label="Edit check targets"]');
                if (pencil) {
                    pencil.click();
                }
                await new Promise((r) => setTimeout(r, 50));
                const trash = document.querySelector('.fwum-panel button[aria-label^="Remove: "]');
                if (trash) {
                    trash.click();
                }
                await new Promise((r) => setTimeout(r, 50));
                const row = document.querySelector('.fwum-edit-list__confirm');
                return Object.assign(window.fwumSummary(root), {
                    confirmButtons: row ? Array.from(row.querySelectorAll('button')).map((b) => b.textContent.trim()) : null,
                    focused: document.activeElement ? document.activeElement.textContent.trim() : null,
                });
            }
            // quick UI review before 5.4.0, L2 and L3: the page's chip copies on plain HTTP the textarea way
            if (after === 'copy') {
                document.execCommand = () => {
                    const area = document.querySelector('body > textarea');
                    window.fwumCopiedText = area ? area.value : null;
                    return true;
                };
                const button = root.querySelector('.fwum-internet-note .fwum-chip button');
                if (button) {
                    button.click();
                }
                await new Promise((r) => setTimeout(r, 250));
            }
            // list limit: "Show more" until there is no more
            if (after === 'more') {
                for (let n = 0; n < 50 && root.querySelector('.fwum-more'); n++) {
                    root.querySelector('.fwum-more').click();
                    await new Promise((r) => setTimeout(r, 30));
                }
            }
            // L9: the target panel from the quiet pencil after the freshness
            if (after === 'panel') {
                const button = root.querySelector('.fwum-tool[aria-label="Edit check targets"]');
                if (button) {
                    button.click();
                }
                await new Promise((r) => setTimeout(r, 50));
            }
            return window.fwumSummary(root);
        }, { data, after });
    } finally {
        await context.close();
    }
}

async function answers(browser) {
    // F1: an outage from 23:30 to 00:30 counts 30 minutes on each day; nothing is down now: the day first, then a
    // muted "Now:" line with the freshness
    const midnight = { incidents: [{ idSite: 1, targetKey: WEB, kind: 'web', start: '2026-11-24T23:30:00Z', end: '2026-11-25T00:30:00Z' }] };
    for (const [date, label] of [['2026-11-24', 'Nov 24'], ['2026-11-25', 'Nov 25']]) {
        const s = await mounted(browser, scenario(Object.assign({ date }, midnight)));
        check('F1 ' + date + ': the day first, 30 min of the outage across midnight, in the warning colour (D2)', s.lines[0],
            { cls: 'is-warn', muted: false, text: label + ': 1 outage, 30 min www.example.com (no answer within 10 seconds)' });
        check('F1 ' + date + ': then the muted current state with its freshness', s.lines[1],
            { cls: 'is-now', muted: true, text: 'Now: Everything reachable, checked 5 minutes ago' });
        check('D1 ' + date + ': no Response column on a past day', s.heads, ['Address', 'Uptime', 'Certificate']);
        check('D1 ' + date + ': colspans follow the columns', s.colspans, ['3', '3']);
        check('D1 ' + date + ': the dots follow the day\'s uptime', s.rows.map((r) => r[0]), ['is-up', 'is-up', 'is-up', 'is-partial']);
        check('D1 ' + date + ': the rows hold address, uptime, certificate', s.rows[3], ['is-partial', 'www.example.com', '97.92%', '41 days']);
        // final review D1: the outage row counts its part inside the day, with the whole length
        check('D1 ' + date + ': the outage row names its part of the whole', s.outages,
            [['Nov 24, 2026, 11:30 PM', '30 min of 1 h', 'www.example.com', 'no answer within 10 seconds']]);
    }

    // F1: three of Matomo's addresses down at the same time are one outage of its real length; another one apart
    const three = [
        { idSite: 0, targetKey: 'ui', kind: 'ui', start: '2026-11-25T10:00:00Z', end: '2026-11-25T11:00:00Z' },
        { idSite: 0, targetKey: 'tracker', kind: 'tracker', start: '2026-11-25T10:00:00Z', end: '2026-11-25T11:00:00Z' },
        { idSite: 0, targetKey: 'js', kind: 'js', start: '2026-11-25T10:05:00Z', end: '2026-11-25T10:55:00Z' },
    ];
    let s = await mounted(browser, scenario({ date: '2026-11-25', incidents: three }));
    check('F1: three addresses down together count once, 1 h; D4: the prefix Matomo once', s.lines[0].text,
        // 5.2.0 review: in the order of the outage list's row
        'Nov 25: 1 outage, 1 h Matomo: Interface, Tracker endpoint, and JavaScript tracker (no answer within 10 seconds)');
    // final review D1: overlapping outages of one group are one row naming them, in the order of the addresses
    check('D1: one row for the three addresses down together', s.outages,
        [['Nov 25, 2026, 10:00 AM', '1 h', 'Matomo: Interface, Tracker endpoint, and JavaScript tracker', 'no answer within 10 seconds']]);
    const fourth = three.concat([{ idSite: 1, targetKey: WEB, kind: 'web', start: '2026-11-25T14:00:00Z', end: '2026-11-25T14:12:00Z' }]);
    s = await mounted(browser, scenario({ date: '2026-11-25', incidents: fourth }));
    check('F1: an outage apart counts as the second one, their union in all; D4: hours and minutes', s.lines[0].text,
        'Nov 25: 2 outages, 1 h 12 min in all');
    check('D4: a no-break space between number and unit, none between the units', s.rawLines[0].indexOf('1\u00a0h 12\u00a0min') > 0, true);
    check('D1: two rows, the newest first', s.outages, [
        ['Nov 25, 2026, 2:00 PM', '12 min', 'www.example.com', 'no answer within 10 seconds'],
        ['Nov 25, 2026, 10:00 AM', '1 h', 'Matomo: Interface, Tracker endpoint, and JavaScript tracker', 'no answer within 10 seconds']]);
    check('D1: no "2 of 4" above merged rows', s.outageCount, null);
    s = await mounted(browser, scenario({ date: '2026-11-25', incidents: fourth, width: 390 }));
    check('D1: the narrow list follows the same rows', s.outageList, [
        'Nov 25, 2026, 2:00 PM 12 min www.example.com no answer within 10 seconds',
        'Nov 25, 2026, 10:00 AM 1 h Matomo: Interface, Tracker endpoint, and JavaScript tracker no answer within 10 seconds']);
    // today: rows without overlap stay as they are (their whole length)
    s = await mounted(browser, scenario({ incidents: [{ idSite: 1, targetKey: WEB, kind: 'web', start: '2026-11-26T08:00:00Z', end: '2026-11-26T08:20:00Z' },
        { idSite: 0, targetKey: 'ui', kind: 'ui', start: '2026-11-26T06:00:00Z', end: '2026-11-26T06:05:00Z', cause: 'connect' }] }));
    check('D1 today: rows without overlap as they are', s.outages, [
        ['Nov 26, 2026, 8:00 AM', '20 min', 'www.example.com', 'no answer within 10 seconds'],
        ['Nov 26, 2026, 6:00 AM', '5 min', 'Matomo: Interface', 'no connection']]);

    // an outage open since yesterday, today's view: the current answer with the date of its start
    const open = { incidents: [{ idSite: 1, targetKey: WEB, kind: 'web', start: '2026-11-25T22:00:00Z', end: null }] };
    const downNow = { 0: matomoTargets(), 1: [target(WEB, 'web', 'https://www.example.com/', 'down', { days: 41 })] };
    s = await mounted(browser, scenario(Object.assign({ status: downNow }, open)));
    check('today: the outage since yesterday leads with the date of its start', s.lines[0],
        { cls: 'is-down', muted: false, text: 'This website: www.example.com not reachable since Nov 25, 2026, 10:00 PM (no answer within 10 seconds) checked 5 minutes ago' });
    check('today: the Response column stays', s.heads, ['Address', 'Response', 'Uptime', 'Certificate']);
    check('today: the row dot is the current state', s.rows[3][0], 'is-down');
    check('D1 today: an open outage keeps its whole length', s.outages,
        [['Nov 25, 2026, 10:00 PM', 'ongoing, 12 h', 'www.example.com', 'no answer within 10 seconds']]);

    // D2: the same outage on yesterday's view: the full "Now" line leads (red, since, cause), then the day
    s = await mounted(browser, scenario(Object.assign({ date: '2026-11-25', status: downNow }, open)));
    check('D2: something down now: the full Now line first, naming the address (D1)', s.lines[0],
        { cls: 'is-down', muted: false, text: 'Now: www.example.com not reachable since Nov 25, 2026, 10:00 PM (no answer within 10 seconds) checked 5 minutes ago' });
    check('D2: then the day, its part of the outage up to midnight, not red', s.lines[1],
        { cls: 'is-warn', muted: false, text: 'Nov 25: 1 outage, 2 h www.example.com (no answer within 10 seconds)' });
    check('D1: the running outage on a past day: its part of the whole', s.outages,
        [['Nov 25, 2026, 10:00 PM', 'ongoing, 2 h of 12 h', 'www.example.com', 'no answer within 10 seconds']]);
    // one of several addresses down now: the Now line is red too, louder than the day's finished outages
    const containerDown = { 0: matomoTargets(), 1: [target(WEB, 'web', 'https://www.example.com/', 'up', { days: 41 }),
        target('ctr:Ab12Cd34', 'container', 'https://matomo.example.org/js/container_Ab12Cd34.js', 'down', { error: 'http_status', httpStatus: 403 })] };
    s = await mounted(browser, scenario({ date: '2026-11-25', status: containerDown, incidents: [
        { idSite: 1, targetKey: 'ctr:Ab12Cd34', kind: 'container', start: '2026-11-26T09:20:00Z', end: null, cause: 'http_status', detail: 'HTTP 403' }] }));
    check('D2: part of the addresses down now: the Now line red, naming it', s.lines[0],
        { cls: 'is-down', muted: false, text: 'Now: Matomo: Tag Manager container Ab12Cd34 not reachable since Nov 26, 2026, 9:20 AM (HTTP status 403) checked 5 minutes ago' });
    check('D2: then a day without outages', s.lines[1], { cls: 'is-up', muted: false, text: 'Nov 25: no outage' });
    // final review F1: today the same line names the address that is down: red, as on a past day
    const containerOpen = [{ idSite: 1, targetKey: 'ctr:Ab12Cd34', kind: 'container', start: '2026-11-26T09:20:00Z', end: null, cause: 'http_status', detail: 'HTTP 403' }];
    s = await mounted(browser, scenario({ status: containerDown, incidents: containerOpen }));
    check('F1 today: a line that names a down address is red', s.lines[0],
        { cls: 'is-down', muted: false, text: 'Matomo: Tag Manager container Ab12Cd34 not reachable since 9:20 AM (HTTP status 403) checked 5 minutes ago' });
    check('F1 today: the other group follows', s.lines[1], { cls: 'is-up', muted: false, text: 'This website: Reachable' });
    // two down of a group: the line counts them without naming one, partly reachable stays amber, today and on a past day
    const twoDown = { 0: [target('ui', 'ui', MATOMO_URL + 'ui', 'down', { days: 63 })].concat(matomoTargets().slice(1)), 1: containerDown[1] };
    const twoOpen = containerOpen.concat([{ idSite: 0, targetKey: 'ui', kind: 'ui', start: '2026-11-26T09:30:00Z', end: null }]);
    s = await mounted(browser, scenario({ status: twoDown, incidents: twoOpen }));
    check('F1 today: a count without a name stays amber', s.lines[0],
        { cls: 'is-partial', muted: false, text: 'Matomo: 2 of 4 addresses not reachable since 9:20 AM (no answer within 10 seconds) checked 5 minutes ago' });
    s = await mounted(browser, scenario({ date: '2026-11-25', status: twoDown, incidents: twoOpen }));
    check('F1 past day: the same rule for the Now line', s.lines[0],
        { cls: 'is-partial', muted: false, text: 'Now: 2 of 5 addresses not reachable since Nov 26, 2026, 9:20 AM (no answer within 10 seconds) checked 5 minutes ago' });
    // a whole group down (both addresses of the website) while Matomo answers: red on a past day, as today
    const siteDown = { 0: matomoTargets(), 1: [target(WEB, 'web', 'https://www.example.com/', 'down', { days: 41 }),
        target('web:shop.example.org', 'web', 'https://shop.example.org/', 'down', { days: 12 })] };
    s = await mounted(browser, scenario({ status: siteDown }));
    check('F1 today: a group that does not answer at all is red', [s.lines[0].cls, s.lines[0].text.indexOf('This website: Not reachable') === 0],
        ['is-down', true]);
    s = await mounted(browser, scenario({ date: '2026-11-25', status: siteDown }));
    check('F1 past day: the Now line is red too, though it counts', [s.lines[0].cls, s.lines[0].text.indexOf('Now: 2 of 5 addresses not reachable') === 0],
        ['is-down', true]);
    // the widgets show the count, never a name: amber
    s = await mounted(browser, scenario({ width: 300, status: containerDown, incidents: containerOpen, config: { variant: 'matomo' } }));
    check('F1 widget: the count without a name stays amber', s.lines[0].cls, 'is-partial');
    // B11 part 2: an address this server never checks (a private address while they are not allowed) reads not
    // checkable before its first check, not "Not checked yet"; a public one not checked yet stays so
    const refused = { 0: matomoTargets(), 1: [target(WEB, 'web', 'http://192.168.1.10/', 'up', { unchecked: true, serverRefuses: true })] };
    s = await mounted(browser, scenario({ status: refused }));
    check('B11 part 2 refused by this server: the answer', s.lines[0].text.indexOf('This website: Not checkable from this server'), 0);
    check('B11 part 2 refused by this server: its row', [s.rows[3][0], s.rows[3][2]], ['is-not_checkable', 'Not checkable from this server']);
    s = await mounted(browser, scenario({ status: { 0: matomoTargets(), 1: [target(WEB, 'web', 'https://www.example.com/', 'up', { unchecked: true })] } }));
    check('B11 part 2 a public address not checked yet: so', s.rows[3][2], 'Not checked yet');

    // stale, not checkable or not measured are no outage: the day first
    const unchecked = { 0: matomoTargets(), 1: [target(WEB, 'web', 'https://www.example.com/', 'up', { unchecked: true })] };
    s = await mounted(browser, scenario({ date: '2026-11-25', status: unchecked }));
    check('D2: not measured now is no outage: the day first', [s.lines[0].cls, s.lines[1].muted], ['is-up', true]);

    // final review D3: a day before the first measurement is one line with a link to the first measured day; no
    // strips, no addresses, no empty outage list
    const unmeasured = (extra) => scenario(Object.assign({
        date: '2026-11-20', measured: false,
        uptime: { 0: ['ui', 'tracker', 'js'].map((k) => uptimeRow(k, k, null, 0)), 1: [uptimeRow(WEB, 'web', null, 0)] },
    }, extra));
    s = await mounted(browser, unmeasured({ firstMeasured: '2026-11-23T08:00:00Z' }));
    check('D3: one line up to the first measured day', s.lines[0],
        { cls: 'is-none', muted: false, text: 'Nov 20: not measured. Measurements start on Nov 23' });
    const link = s.answerLink || ['', ''];
    check('D3: the first measured day is a link to it', [link[0], /[?&]date=2026-11-23(&|$)/.test(link[1].split('#')[0]),
        /[?&]date=2026-11-23(&|$)/.test(link[1].split('#')[1] || ''), /[?&]period=day(&|$)/.test(link[1])], ['Nov 23', true, true, true]);
    check('D3: the current state follows, muted', s.lines[1].muted, true);
    check('D3: no strips, no addresses, no outage list', [s.hasStrips, s.hasAddresses, s.hasOutages], [false, false, false]);
    s = await mounted(browser, unmeasured({ firstMeasured: '2026-11-01T08:00:00Z' }));
    check('D3: a gap after the first measurement points nowhere', [s.lines[0].text, s.answerLink, s.hasStrips, s.hasAddresses],
        ['Nov 20: not measured', null, false, false]);
    s = await mounted(browser, unmeasured({ fail: ['getTimeline'] }));
    check('D3: without the strip data the plain line', [s.lines[0].text, s.answerLink], ['Nov 20: not measured', null]);
    s = await mounted(browser, scenario({ date: '2026-11-24' }));
    check('a measured day without outages: no outages', s.outagesNote, 'No outages in this period.');

    // the day's name (periodLabel, calendarDay, shiftDay): yesterday, a longer period, another year, and a website
    // whose day is already the next one at NOW (Kiritimati, UTC+14: 2026-11-27 00:00; also as Matomo's "UTC+14")
    const first = async (extra) => (await mounted(browser, scenario(extra))).lines[0].text;
    check('label: yesterday is that day', await first({ date: 'yesterday' }), 'Nov 25: no outage');
    check('label: a week speaks of the period', await first({ period: 'week', date: '2026-11-16' }), 'In this period: no outage');
    check('label: another year names it', await first({ date: '2025-11-26' }), 'Nov 26, 2025: no outage');
    for (const zone of ['Pacific/Kiritimati', 'UTC+14']) {
        const config = { timezone: zone };
        check('label ' + zone + ': yesterday is the website\'s yesterday', await first({ date: 'yesterday', config }), 'Nov 26: no outage');
        check('label ' + zone + ': UTC\'s today is a past day there', await first({ date: '2026-11-26', config }), 'Nov 26: no outage');
        check('label ' + zone + ': the website\'s today is today', await first({ date: '2026-11-27', config }), 'Everything reachable checked 5 minutes ago');
    }

    // narrow (a phone): the list without response times on a past day, differing certificates named visibly
    const two = { 0: matomoTargets(), 1: [
        target(WEB, 'web', 'https://www.example.com/', 'up', { days: 41 }),
        target('web:shop.example.org', 'web', 'https://shop.example.org/', 'up', { days: 12, level: 'warning' })] };
    s = await mounted(browser, scenario({ date: '2026-11-25', width: 390, status: two,
        uptime: { 0: ['ui', 'tracker', 'js'].map((k) => uptimeRow(k, k, 100)), 1: [uptimeRow(WEB, 'web', 97.917), uptimeRow('web:shop.example.org', 'web', 100)] } }));
    check('narrow: one shared certificate in the group heading', s.groupCerts, ['Certificate 63 days']);
    check('narrow, past day: day dots, no response time, differing certificates named (L)', s.narrow.slice(3), [
        ['is-up', 'shop.example.org Uptime: 100% Certificate 12 days'],
        ['is-partial', 'www.example.com Uptime: 97.92% Certificate 41 days']]);
    check('narrow: the lists are lists for screen readers', s.lists, ['list', 'list']);
}

/** B10: results checked from outside (another plugin, ScreenProps external) next to those from the Matomo server */
async function outsideResults(browser) {
    const ACTIVE = { active: true, name: 'Outside checks', reachedAt: '2026-11-26T09:58:00Z', settingsUrl: null };
    const PAUSED = { active: false, name: 'Outside checks', reachedAt: null, settingsUrl: 'index.php?module=OutsideChecks&action=index' };
    const matomoBoth = () => ['ui', 'tracker', 'js'].map((k) => target(k, k, MATOMO_URL + k, 'up', { days: 63, outside: 'up' }));
    const uptimeBoth = (webOutside) => ({
        0: ['ui', 'tracker', 'js'].map((k) => uptimeRow(k, k, 100)).concat(['ui', 'tracker', 'js'].map((k) => uptimeRow(k, k, 100, 100, 'external'))),
        1: [uptimeRow(WEB, 'web', null, 0), uptimeRow(WEB, 'web', webOutside, 100, 'external')],
    });
    // the website cannot be checked from the Matomo server (a typical router), from outside it answers
    const behindRouter = (extra) => scenario(Object.assign({
        status: { 0: matomoBoth(), 1: [target(WEB, 'web', 'https://www.example.com/', 'not_checkable', { days: 41, error: 'blocked', outside: 'up' })] },
        uptime: uptimeBoth(99.5), outsideMeasured: true, config: { external: ACTIVE },
    }, extra));

    let s = await mounted(browser, scenario({ config: { external: null } }));
    check('B10 without a source: the page as before', [s.heads, s.outsideNote, s.strips], [['Address', 'Response', 'Uptime', 'Certificate'], null, ['Matomo', 'This website']]);

    s = await mounted(browser, behindRouter());
    // P2: the table answers once, with the columns of the page without results from outside
    check('P2 active: one header row, as without a source', s.heads, ['Address', 'Response', 'Uptime', 'Certificate']);
    check('P2 active: the group rows span every column', s.colspans, ['4', '4']);
    // D2 of the UI review of 5.3.0: the row, then a sub-row per side, its name first, plain values
    check('P2, D2 active: the sides disagree: the answering side first, each named once', [s.rows[3], s.subRows],
        [['is-up', 'www.example.com', '', '', '41 days'], [['Outside', '118 ms', '99.5%', ''], ['Matomo server', 'Not checkable', '', '']]]);
    check('P2 active: the sides agree: one value, no side', s.rows[0], ['is-up', 'Interface', '120 ms', '100%', '63 days']);
    check('P2 active: the tooltip names both sides', s.cellTitles[0], 'Checked from the Matomo server: 120\u00a0ms\nChecked from outside: 118\u00a0ms');
    check('B10 active: reachable from outside is an answer', s.lines[0], { cls: 'is-up', muted: false, text: 'Everything reachable checked 5 minutes ago' });
    check('B10 active: no note about what this server cannot check', s.nc, null);
    // P1: each group named once, its thin lane from outside under its strip
    check('P1 active: a lane from outside under each group\'s strip', s.strips, ['Matomo', 'from outside', 'This website', 'from outside']);
    check('B10 active: no line about paused checks', s.outsideNote, null);

    // down from outside only: the answer is red and says where it failed
    const outsideDown = scenario({
        status: { 0: matomoBoth(), 1: [target(WEB, 'web', 'https://www.example.com/', 'up', { days: 41, outside: 'down', outsideError: 'http_status', outsideStatus: 502 })] },
        uptime: uptimeBoth(98), outsideMeasured: true, config: { external: ACTIVE },
        incidents: [{ idSite: 1, targetKey: WEB, kind: 'web', source: 'external', start: '2026-11-26T09:13:00Z', end: null, cause: 'http_status', detail: 'HTTP 502' }],
    });
    s = await mounted(browser, outsideDown);
    check('B10 down from outside: the answer names the address and where it failed', s.lines[0],
        { cls: 'is-down', muted: false, text: 'This website: www.example.com not reachable since 9:13 AM (HTTP status 502, from outside) checked 5 minutes ago' });
    check('P2, D2 down from outside: the failing side first, in red', [s.rows[3][2], s.subRows, s.subTones],
        ['', [['Outside', 'HTTP status 502', '98%', ''], ['Matomo server', '120 ms', '', '']], ['is-down', '']]);
    // 5.2.0 review L1: a noun under "Checked from", not "Checked from: from outside"
    check('B10, D3 down from outside: the outage list says where from, after the cause', s.outageSources, ['HTTP status 502 from outside']);
    s = await mounted(browser, Object.assign({}, outsideDown, { width: 390 }));
    check('B10 down from outside, narrow: the failing side first, only its line in red (review F1)', s.sideClasses.slice(-2),
        ['fwum-targets__text is-down', 'fwum-targets__text is-up']);
    // review of the 5.2.0 fixes, NIT 3: the narrow outage list names the side in words, not a bare noun
    check('NIT 3 narrow outage list: "from outside" after the cause', / HTTP status 502 from outside$/.test(s.outageList[0] || ''), true);
    check('NIT 3 ... read as one phrase after the cause', s.outageListRaw[0].endsWith('HTTP status 502, from outside'), true);

    s = await mounted(browser, behindRouter({ width: 390 }));
    check('P2 narrow: the sides disagree: each named, the answering side first', s.listShown.slice(-1),
        ['www.example.com 118 ms 99.5% from outside Not checkable from the Matomo server']);
    s = await mounted(browser, behindRouter({ width: 300, config: { variant: 'site', external: ACTIVE } }));
    // follow-up D3: in the widgets a side that cannot check the address adds no line (the page keeps it, above)
    check('P2, D3 widget: the server cannot check it: the outside\'s line alone, named; the dot from both', [s.listShown, s.lines[0].cls],
        [['www.example.com 118 ms 99.5% from outside'], 'is-up']);

    s = await mounted(browser, behindRouter({ date: '2026-11-25' }));
    check('P2 past day: one Uptime column', s.heads, ['Address', 'Uptime', 'Certificate']);
    check('P2 past day: measured from outside only: that side named', s.rows[3], ['is-partial', 'www.example.com', '99.5% from outside', '41 days']);

    // B11 finding 3: an address the outside cannot check (a private address) adds nothing to its dot, the answer or
    // the freshness: here the server's checks of the website stopped, and that must still show
    const privateOutside = (extra) => scenario(Object.assign({
        status: {
            0: ['ui', 'tracker', 'js'].map((k) => target(k, k, MATOMO_URL + k, 'up', { days: 63, outside: 'not_checkable', outsideError: 'blocked' })),
            1: [target(WEB, 'web', 'https://www.example.com/', 'up', { days: 41, stale: true, outside: 'not_checkable', outsideError: 'blocked' })],
        },
        uptime: uptimeBoth(null), config: { external: ACTIVE },
    }, extra));
    s = await mounted(browser, privateOutside());
    check('B11, D2 not checkable from outside: its sub-row says so, under the server\'s answer', [s.rows[0][2], s.subRows.slice(0, 2)],
        ['', [['Matomo server', '120 ms', '100%', ''], ['Outside', 'Not checkable', '100%', '']]]);
    check('B11 not checkable from outside: the server\'s outcome alone colours the dot', [s.rows[0][0], s.rows[3][0]], ['is-up', 'is-stale']);
    check('B11 not checkable from outside: the answer still says the checks stopped', s.lines[0].cls, 'is-stale');
    s = await mounted(browser, privateOutside({ width: 300, config: { variant: 'site', external: ACTIVE } }));
    check('B11 not checkable from outside: the widget\'s dot from the server alone', s.lines[0].cls, 'is-stale');

    // B11 part 2: neither side can check the website: its answer names both (one sentence); when the outside has no
    // result for it (or one that says nothing), only this server
    const nowhere = (more, extra) => scenario(Object.assign({
        status: { 0: matomoBoth(), 1: [target(WEB, 'web', 'https://www.example.com/', 'not_checkable', Object.assign({ days: 41, error: 'dns' }, more))] },
        uptime: uptimeBoth(null), config: { external: ACTIVE },
    }, extra));
    s = await mounted(browser, nowhere({ outside: 'not_checkable', outsideError: 'dns' }));
    // 5.2.0 review L4: the server named as in the table headings
    check('B11 part 2 neither side can check: the answer names both', s.lines[0].text.indexOf('This website: Not checkable from the Matomo server or from outside'), 0);
    s = await mounted(browser, nowhere({ outside: 'not_checkable', outsideError: 'dns' }, { width: 300, config: { variant: 'site', external: ACTIVE } }));
    check('B11 part 2 neither side can check: the widget too', s.lines[0].text.indexOf('Not checkable from the Matomo server or from outside'), 0);
    s = await mounted(browser, nowhere({}));
    // follow-up W2: while results from outside show, the server is "the Matomo server" in the answer too
    check('B11 part 2, W2 no result from outside yet: only the Matomo server', [s.lines[0].text.indexOf('This website: Not checkable from the Matomo server'),
        s.lines[0].text.indexOf('or from outside')], [0, -1]);

    s = await mounted(browser, scenario({ config: { external: PAUSED } }));
    check('B10 paused (admins): the page as before plus one line with the link', [s.heads, s.outsideNote, s.outsideLink],
        [['Address', 'Response', 'Uptime', 'Certificate'], 'Checks from outside are not active at the moment. Settings for the checks from outside',
            'index.php?module=OutsideChecks&action=index']);
    s = await mounted(browser, scenario({ config: { external: PAUSED, embedded: true } }));
    check('B10 paused: never in an embed', s.outsideNote, null);

    // outages from outside count only while their source delivers: paused or without a source, the page as before
    const fromOutside = (day) => [{ idSite: 1, targetKey: WEB, kind: 'web', source: 'external', start: day + 'T06:12:00Z',
        end: day + 'T06:15:00Z', cause: 'http_status', detail: 'HTTP 502' }];
    s = await mounted(browser, scenario({ config: { external: PAUSED }, incidents: fromOutside('2026-11-26') }));
    check('B10 paused: no outage from outside in the list', s.outages, []);
    s = await mounted(browser, scenario({ date: '2026-11-25', incidents: fromOutside('2026-11-25') }));
    check('B10 without a source: a past day counts no outage from outside', s.lines[0].text, 'Nov 25: no outage');
    s = await mounted(browser, behindRouter({ date: '2026-11-25', incidents: fromOutside('2026-11-25') }));
    check('B10 active: the past day counts it', s.lines[0].text.indexOf('Nov 25: 1 outage, 3 min') === 0, true);
}

/**
 * 5.2.0 review (UI review B1 to B5, L8 review findings 5 to 8, L1 to L3): results from outside only where a group has
 * any, the share of addresses a strip from outside covers, the widgets from both sides, why an address cannot be
 * checked from outside, and the side named where no side can check an address.
 */
async function review520(browser) {
    const ACTIVE = { active: true, name: 'Outside checks', reachedAt: '2026-11-26T09:58:00Z', settingsUrl: null };
    const OUTSIDE_HELP = 'The checks from outside cannot reach such addresses either';
    const matomoOutside = () => ['ui', 'tracker', 'js'].map((k) => target(k, k, MATOMO_URL + k, 'up', { days: 63, outside: 'up' }));
    const matomoUptime = (outside) => ['ui', 'tracker', 'js'].map((k) => uptimeRow(k, k, 100))
        .concat(outside ? ['ui', 'tracker', 'js'].map((k) => uptimeRow(k, k, 100, 100, 'external')) : []);

    // B1: no result from outside for any group of the screen: exactly the page without the add-on
    let s = await mounted(browser, scenario({ config: { external: ACTIVE } }));
    const plain = await mounted(browser, scenario({ config: { external: null } }));
    check('B1 nothing from outside here: the page as without a source', [s.heads, s.strips, s.rows, s.lines, s.colspans],
        [plain.heads, plain.strips, plain.rows, plain.lines, plain.colspans]);
    check('B1 ... which is the plain page', [s.heads, s.strips], [['Address', 'Response', 'Uptime', 'Certificate'], ['Matomo', 'This website']]);

    // B1: Matomo checked from outside, the website not at all: it keeps its one strip and gets one muted cell
    const half = (extra) => scenario(Object.assign({
        status: { 0: matomoOutside(), 1: [target(WEB, 'web', 'https://www.example.com/', 'up', { days: 41 })] },
        uptime: { 0: matomoUptime(true), 1: [uptimeRow(WEB, 'web', 97.917)] },
        outsideMeasured: { matomo: true, website: false }, config: { external: ACTIVE },
    }, extra));
    s = await mounted(browser, half());
    check('B1 a group without results from outside keeps its one strip', s.strips, ['Matomo', 'from outside', 'This website']);
    check('B1, P2 its rows as without a source; its group row says it once', [s.rows[3], s.groupRowsRaw],
        [['is-up', 'www.example.com', '120 ms', '97.92%', '41 days'], ['Matomo', 'This website Not checked from outside']]);
    check('B1 the other group: the sides agree, one value', s.rows[0], ['is-up', 'Interface', '120 ms', '100%', '63 days']);
    s = await mounted(browser, half({ width: 390 }));
    check('B1 narrow: one muted line for the group, its address without sides', [s.groupNotes, s.listShown.slice(-1)],
        [['Not checked from outside'], ['www.example.com 120 ms 97.92%']]);

    // L2: with both sides shown, every outage names its side, also one from the Matomo server alone
    s = await mounted(browser, half({ incidents: [{ idSite: 1, targetKey: WEB, kind: 'web', start: '2026-11-26T08:00:00Z', end: '2026-11-26T08:10:00Z' }] }));
    check('L2, D3 the side of an outage from the Matomo server, after the cause', s.outageSources, ['no answer within 10 seconds from the Matomo server']);

    // B1, B5: the outside's note that it cannot check a private address shows in its cells, but draws no empty strip;
    // neither side can check it: the note and Why? name both, as the answer line does
    const marker = (more, extra) => scenario(Object.assign({
        status: { 0: matomoOutside(), 1: [target('web:192.168.1.10', 'web', 'http://192.168.1.10/', 'not_checkable',
            Object.assign({ error: 'blocked', outside: 'not_checkable', outsideError: 'blocked' }, more))] },
        uptime: { 0: matomoUptime(true), 1: [] },
        outsideMeasured: { matomo: true, website: false }, config: { external: ACTIVE },
    }, extra));
    s = await mounted(browser, marker(), 'why');
    check('B1 not checkable from outside: its cells, no empty strip', [s.strips, s.rows[3]],
        [['Matomo', 'from outside', 'This website'], ['is-not_checkable', '192.168.1.10', 'Not checkable', '', '']]);
    check('B5 the cell\'s tooltip says why from outside', s.cellTitles.slice(-1),
        ['Checked from the Matomo server: Not checkable\nNot checkable from outside: a private or reserved address, or a port that is not checked from outside']);
    check('B5 neither side: the answer names both', s.lines[0].text.indexOf('This website: Not checkable from the Matomo server or from outside'), 0);
    check('B5 neither side: the note names both too', s.nc.indexOf('1 address cannot be checked from the Matomo server or from outside and does not count as an outage. Why?'), 0);
    check('B5 Why? gives both sides\' reasons', [s.why.indexOf('The Matomo server cannot reach this address itself'), s.why.indexOf(OUTSIDE_HELP) > 0], [0, true]);
    for (const [error, title] of [['connect', 'Not checkable from outside: no connection'], ['http_status', 'Not checkable from outside: the address asks for a password or blocks automated requests'],
        ['content', 'Not checkable from outside: the file is too large to check'], [null, 'Not checkable from outside']]) {
        s = await mounted(browser, marker({ outsideError: error }));
        check('B5 the reason from outside, ' + error, (s.cellTitles.slice(-1)[0] || '').split('\n')[1], title);
    }
    // one of two only from this server: the note says "from this server", Why? both reasons
    const two = scenario({
        status: { 0: matomoOutside(), 1: [
            target('web:192.168.1.10', 'web', 'http://192.168.1.10/', 'not_checkable', { error: 'blocked', outside: 'not_checkable', outsideError: 'blocked' }),
            target('web:intranet.example.com', 'web', 'https://intranet.example.com/', 'not_checkable', { error: 'connect' })] },
        uptime: { 0: matomoUptime(true), 1: [] }, outsideMeasured: { matomo: true, website: false }, config: { external: ACTIVE },
    });
    s = await mounted(browser, two, 'why');
    // follow-up W2: the note names the server as the table does while results from outside show
    check('B5, W2 one of two from the server only: the note says from the Matomo server', s.nc.indexOf('2 addresses cannot be checked from the Matomo server and do not count as outages.'), 0);
    check('B5 ... Why? with both reasons', [s.why.indexOf('The Matomo server cannot reach'), s.why.indexOf(OUTSIDE_HELP) > 0], [0, true]);
    // review NIT 5: one name for the server in the table of a screen with results from outside
    check('NIT 5 not checkable from the server, nothing from outside: "the Matomo server"', s.rows[4][2], 'Not checkable from the Matomo server');

    // B2: the strip from outside of Matomo stands for the container alone: it says so
    const CONTAINER = 'ctr:Ab12Cd34';
    const container = scenario({
        status: { 0: matomoTargets(), 1: [target(WEB, 'web', 'https://www.example.com/', 'up', { days: 41 }),
            target(CONTAINER, 'container', 'https://matomo.example.org/js/container_Ab12Cd34.js', 'up', { days: 63, outside: 'up' })] },
        uptime: { 0: matomoUptime(false), 1: [uptimeRow(WEB, 'web', 97.917), uptimeRow(CONTAINER, 'container', 100),
            uptimeRow(CONTAINER, 'container', 100, 100, 'external')] },
        outsideMeasured: { matomo: true, website: false }, config: { external: ACTIVE },
    });
    s = await mounted(browser, container);
    // follow-up W7: short, so that it fits the name column; the number never breaks inside its brackets
    check('B2, W7 the lane from outside names its share of the addresses', s.strips, ['Matomo', 'from outside (1 of 4)', 'This website']);
    check('W7 ... the brackets stay together', s.lanesRaw, ['from outside (1\u00a0of\u00a04)']);
    check('B2 ... in its accessible name in full words', s.stripNames[1].indexOf('Matomo, from outside, 1 of 4 addresses') >= 0, true);
    check('B2, P2 an address without a result from outside: the server\'s value', s.rows[0], ['is-up', 'Interface', '120 ms', '100%', '63 days']);
    check('B2 ... its tooltip: Not checked, not "Not checked yet"', s.cellTitles[0], 'Checked from the Matomo server: 120\u00a0ms\nChecked from outside: Not checked');
    check('B2 the container: both sides in its tooltip', s.cellTitles[3], 'Checked from the Matomo server: 120\u00a0ms\nChecked from outside: 118\u00a0ms');

    // B2 with L8 finding 1: today an address the outside stopped checking (its state forgotten) no longer counts for the
    // strip from outside, though it has hours from outside earlier today
    const SHOP = 'web:shop.example.com';
    s = await mounted(browser, scenario({
        status: { 0: matomoTargets(), 1: [target(WEB, 'web', 'https://www.example.com/', 'up', { days: 41, outside: 'up' }),
            target(SHOP, 'web', 'https://shop.example.com/', 'up', { days: 41 })] },
        uptime: { 0: matomoUptime(false), 1: [uptimeRow(WEB, 'web', 100), uptimeRow(WEB, 'web', 100, 100, 'external'),
            uptimeRow(SHOP, 'web', 100), uptimeRow(SHOP, 'web', 100, 40, 'external')] },
        outsideMeasured: { matomo: false, website: true }, config: { external: ACTIVE },
    }));
    check('B2 today: an address no longer checked from outside is not in its share', s.strips, ['Matomo', 'This website', 'from outside (1 of 2)']);

    // B4: the website widget while the address is down from outside: the strip and the uptime from both sides
    const widget = scenario({
        width: 300,
        status: { 0: matomoTargets(), 1: [target(WEB, 'web', 'https://www.example.com/', 'up', { days: 41, outside: 'down', outsideError: 'http_status', outsideStatus: 502 })] },
        uptime: { 0: matomoUptime(false), 1: [uptimeRow(WEB, 'web', 100), uptimeRow(WEB, 'web', 90, 100, 'external')] },
        outsideMeasured: true, outsideDown: { website: [9] }, config: { variant: 'site', external: ACTIVE },
        incidents: [{ idSite: 1, targetKey: WEB, kind: 'web', source: 'external', start: '2026-11-26T09:00:00Z', end: null, cause: 'http_status', detail: 'HTTP 502' }],
    });
    s = await mounted(browser, widget);
    check('B4 widget: the strip from both sides (down from outside in the last hour)', s.stripCells[0].slice(8, 11), ['up', 'partial', 'future']);
    const uptime = s.figures.find((f) => f[0] === 'Uptime') || [];
    check('B4 widget: the lower uptime, from outside', [uptime[1], uptime.indexOf('from outside') > 1], ['90%', true]);
    check('B4 widget: the answer agrees', s.lines[0].cls, 'is-down');
    s = await mounted(browser, Object.assign({}, widget, { status: { 0: matomoTargets(), 1: [target(WEB, 'web', 'https://www.example.com/', 'up', { days: 41 })] },
        uptime: { 0: matomoUptime(false), 1: [uptimeRow(WEB, 'web', 100)] }, outsideMeasured: false, incidents: [] }));
    const plainWidget = await mounted(browser, Object.assign({}, widget, { status: { 0: matomoTargets(), 1: [target(WEB, 'web', 'https://www.example.com/', 'up', { days: 41 })] },
        uptime: { 0: matomoUptime(false), 1: [uptimeRow(WEB, 'web', 100)] }, outsideMeasured: false, incidents: [], config: { variant: 'site', external: null } }));
    check('B1 widget without results from outside: as without a source', [s.figures, s.stripCells, s.listShown], [plainWidget.figures, plainWidget.stripCells, plainWidget.listShown]);

    // L8 finding 5: the website widget whose one address the server never checks: no "first check" box
    s = await mounted(browser, scenario({ width: 300, status: { 0: matomoTargets(), 1: [target('web:192.168.1.10', 'web', 'http://192.168.1.10/', 'not_checkable',
        { unchecked: true, serverRefuses: true })] }, uptime: { 0: [], 1: [] }, config: { variant: 'site' } }));
    check('L8 5 widget: refused by the server before its first check: not checkable, no first-check box',
        [s.empty, (s.lines[0] || {}).text], [null, 'Not checkable from this server']);

    // L8 finding 8: a past day's dot from that day's results from outside, also when the outside cannot check it now
    s = await mounted(browser, scenario({ date: '2026-11-25',
        status: { 0: matomoOutside(), 1: [target(WEB, 'web', 'https://www.example.com/', 'up', { days: 41, outside: 'not_checkable', outsideError: 'blocked' })] },
        uptime: { 0: matomoUptime(true), 1: [uptimeRow(WEB, 'web', 100), uptimeRow(WEB, 'web', 98.264, 100, 'external')] },
        outsideMeasured: true, config: { external: ACTIVE } }));
    check('L8 8 past day: the dot follows that day from outside', s.rows[3][0], 'is-partial');
}

/**
 * Next release: P1 one strip per group with a thin lane from outside and one time axis; P2 the table answers once and
 * names the side only where the sides disagree, the narrow list and the widgets too; 3a an address down only from the
 * Matomo server while the outside reaches it reads amber "Not reachable from the Matomo server", down from outside
 * stays red; P3 the past day's minutes seen only from outside; review of the 5.2.0 fixes NIT 2. Without a source of
 * results from outside nothing changes.
 */
async function nextRelease(browser) {
    const ACTIVE = { active: true, name: 'Outside checks', reachedAt: '2026-11-26T09:58:00Z', settingsUrl: null };
    const CONTAINER = 'ctr:Ab12Cd34';
    const CONTAINER_URL = 'https://matomo.example.org/js/container_Ab12Cd34.js';
    const matomoBoth = () => ['ui', 'tracker', 'js'].map((k) => target(k, k, MATOMO_URL + k, 'up', { days: 63, outside: 'up' }));
    const matomoUptime = () => ['ui', 'tracker', 'js'].map((k) => uptimeRow(k, k, 100))
        .concat(['ui', 'tracker', 'js'].map((k) => uptimeRow(k, k, 100, 100, 'external')));
    const both = (extra) => scenario(Object.assign({
        status: { 0: matomoBoth(), 1: [target(WEB, 'web', 'https://www.example.com/', 'up', { days: 41, outside: 'up' })] },
        uptime: { 0: matomoUptime(), 1: [uptimeRow(WEB, 'web', 100), uptimeRow(WEB, 'web', 100, 100, 'external')] },
        outsideMeasured: true, config: { external: ACTIVE },
    }, extra));

    // P1: without a source the page has no lane; NIT 4 (L8 review of 5.7.0): one axis, under the last strip
    let s = await mounted(browser, scenario({ config: { external: null } }));
    check('P1 without a source: no lane, one axis under the last strip (NIT 4)', [s.axes, s.axisStrips, s.lanes, s.strips],
        [1, [false, true], 0, ['Matomo', 'This website']]);
    s = await mounted(browser, both());
    check('P1 each group named once, a thin lane from outside under its strip', s.strips, ['Matomo', 'from outside', 'This website', 'from outside']);
    check('P1 two lanes and one time axis', [s.lanes, s.axes], [2, 1]);
    check('P1 every strip and lane names its side for screen readers', s.stripNames.map((n) => ['from the Matomo server', 'from outside']
        .find((side) => n.indexOf(side) >= 0) || n), ['from the Matomo server', 'from outside', 'from the Matomo server', 'from outside']);
    s = await mounted(browser, both({ width: 390 }));
    check('P1 narrow: the same lanes and one axis', [s.lanes, s.axes], [2, 1]);

    // P2: the sides agree: the page as calm as without results from outside
    s = await mounted(browser, both());
    check('P2 the sides agree everywhere: the plain table', [s.heads, s.rows],
        [['Address', 'Response', 'Uptime', 'Certificate'], [['is-up', 'Interface', '120 ms', '100%', '63 days'], ['is-up', 'Tracker endpoint', '120 ms', '100%', '63 days'],
            ['is-up', 'JavaScript tracker', '120 ms', '100%', '63 days'], ['is-up', 'www.example.com', '120 ms', '100%', '41 days']]]);
    s = await mounted(browser, both({ uptime: { 0: matomoUptime(), 1: [uptimeRow(WEB, 'web', 100), uptimeRow(WEB, 'web', 98.264, 100, 'external')] } }));
    check('P2, D2 only the uptime differs: a sub-row per side, the server first', [s.rows[3][2], s.rows[3][3], s.subRows],
        ['', '', [['Matomo server', '120 ms', '100%', ''], ['Outside', '118 ms', '98.26%', '']]]);
    s = await mounted(browser, both({ width: 390 }));
    check('P2 narrow: the sides agree: one line, no side', s.listShown,
        ['Interface 120 ms 100%', 'Tracker endpoint 120 ms 100%', 'JavaScript tracker 120 ms 100%', 'www.example.com 120 ms 100%']);

    // 3a: the container cannot be read from the Matomo server (HTTP 403), from outside it answers
    const serverOnly = (container, extra) => scenario(Object.assign({
        status: { 0: matomoBoth(), 1: [target(WEB, 'web', 'https://www.example.com/', 'up', { days: 41, outside: 'up' }),
            target(CONTAINER, 'container', CONTAINER_URL, 'down', Object.assign({ days: 63, error: 'http_status', httpStatus: 403, outside: 'up' }, container))] },
        uptime: { 0: matomoUptime(), 1: [uptimeRow(WEB, 'web', 100), uptimeRow(WEB, 'web', 100, 100, 'external'),
            uptimeRow(CONTAINER, 'container', 94.65), uptimeRow(CONTAINER, 'container', 100, 100, 'external')] },
        outsideMeasured: true, config: { external: ACTIVE },
        incidents: [{ idSite: 1, targetKey: CONTAINER, kind: 'container', start: '2026-11-26T09:20:00Z', end: null, cause: 'http_status', detail: 'HTTP 403' }],
    }, extra));
    s = await mounted(browser, serverOnly());
    check('3a the answer: amber, not reachable from the Matomo server, the cause without the side', s.lines[0],
        { cls: 'is-partial', muted: false, text: 'Matomo: Tag Manager container Ab12Cd34 not reachable from the Matomo server since 9:20 AM (HTTP status 403) checked 5 minutes ago' });
    check('3a, D2 the row: amber dot, the server\'s failure first in its sub-row, amber', [s.rows[3], s.subRows, s.subTones],
        [['is-partial', 'Tag Manager container Ab12Cd34', '', '', '63 days'],
            [['Matomo server', 'HTTP status 403', '94.65%', ''], ['Outside', '118 ms', '100%', '']], ['is-partial', '']]);
    s = await mounted(browser, serverOnly({}, { width: 390 }));
    check('3a narrow: its sides in order, the server\'s line amber', [s.listClasses[3], s.listShown[3], s.sideClasses],
        ['is-partial', 'Tag Manager container Ab12Cd34 HTTP status 403 94.65% from the Matomo server 118 ms 100% from outside',
            ['fwum-targets__text is-partial', 'fwum-targets__text is-up']]);
    s = await mounted(browser, serverOnly({}, { width: 300, config: { variant: 'matomo', external: ACTIVE } }));
    check('3a Matomo widget: amber, the side named once', [s.lines[0].cls, s.lines[0].text.indexOf(
        '1 of 4 addresses not reachable from the Matomo server since 9:20 AM (HTTP status 403)')], ['is-partial', 0]);
    check('3a Matomo widget: the failing address with its sides', s.listShown,
        ['Tag Manager container Ab12Cd34 HTTP status 403 94.65% from the Matomo server 118 ms 100% from outside']);
    s = await mounted(browser, serverOnly({}, { width: 300, config: { variant: 'site', external: ACTIVE } }));
    check('3a website widget: its container named, from the Matomo server', (s.containerNote || '').indexOf(
        'Tag Manager container Ab12Cd34 not reachable from the Matomo server (counted with Matomo).'), 0);
    s = await mounted(browser, serverOnly({}, { date: '2026-11-25' }));
    check('3a a past day: the Now line amber, the side named', [s.lines[0].cls, s.lines[0].text.indexOf('Now: Matomo: Tag Manager container Ab12Cd34 not reachable from the Matomo server')],
        ['is-partial', 0]);
    // no current result from outside, or the outside finds it down too: red, as before
    s = await mounted(browser, serverOnly({ outside: undefined }));
    check('3a nothing from outside for it: red, the side in the cause', [s.lines[0].cls, s.rows[3][0], s.lines[0].text],
        ['is-down', 'is-down', 'Matomo: Tag Manager container Ab12Cd34 not reachable since 9:20 AM (HTTP status 403, from the Matomo server) checked 5 minutes ago']);
    s = await mounted(browser, serverOnly({ outside: 'down', outsideError: 'http_status', outsideStatus: 403 }));
    check('3a, D2 down from both sides: red, both sub-rows red (their uptimes differ)', [s.lines[0].cls, s.rows[3][0], s.subRows.map((r) => r[1]), s.subTones],
        ['is-down', 'is-down', ['HTTP status 403', 'HTTP status 403'], ['is-down', 'is-down']]);
    s = await mounted(browser, serverOnly({ outside: undefined }, { config: { external: null } }));
    check('3a without a source: red as before', [s.lines[0].cls, s.lines[0].text],
        ['is-down', 'Matomo: Tag Manager container Ab12Cd34 not reachable since 9:20 AM (HTTP status 403) checked 5 minutes ago']);

    // UI review W4: a container too large for any server to read: its words name no side, also next to the outside's
    s = await mounted(browser, both({ status: { 0: matomoBoth(), 1: [target(WEB, 'web', 'https://www.example.com/', 'up', { days: 41, outside: 'up' }),
        target(CONTAINER, 'container', CONTAINER_URL, 'not_checkable', { days: 63, error: 'content', note: 'too_large', outside: 'up' })] } }));
    check('W4, D2 too large from the server, reachable from outside: the outside first, the size without a side', [s.rows[3][2], s.subRows],
        ['', [['Outside', '118 ms', '', ''], ['', 'Too large to check (over 4 MB)', '', '']]]);

    // UI review W1: on a past day the lower uptime first, the side that turns the dot amber
    s = await mounted(browser, both({ date: '2026-11-25', uptime: { 0: matomoUptime(), 1: [uptimeRow(WEB, 'web', 100), uptimeRow(WEB, 'web', 98.264, 100, 'external')] } }));
    check('W1, D2 past day: the lower uptime first', [s.rows[3][0], s.subRows], ['is-partial', [['Outside', '98.26%', ''], ['Matomo server', '100%', '']]]);
    s = await mounted(browser, both({ date: '2026-11-25', width: 390, uptime: { 0: matomoUptime(), 1: [uptimeRow(WEB, 'web', 100), uptimeRow(WEB, 'web', 98.264, 100, 'external')] } }));
    check('W1 past day, narrow: the lower uptime\'s line first', s.listShown[3], 'www.example.com 98.26% from outside 100% from the Matomo server');

    // P3: a past day names the minutes seen only from outside (the union of its outages minus the server's)
    const pastDay = (incidents, extra) => both(Object.assign({ date: '2026-11-25', incidents }, extra));
    const local = (from, to) => ({ idSite: 1, targetKey: WEB, kind: 'web', start: '2026-11-25T' + from + ':00Z', end: '2026-11-25T' + to + ':00Z' });
    const outside = (from, to) => Object.assign(local(from, to), { source: 'external', cause: 'http_status', detail: 'HTTP 502' });
    s = await mounted(browser, pastDay([local('08:00', '09:00'), outside('12:00', '12:25')]));
    check('P3 two outages, one seen only from outside', s.lines[0].text.indexOf('Nov 25: 2 outages, 1 h 25 min in all (25 min seen only from outside)'), 0);
    s = await mounted(browser, pastDay([local('08:00', '09:00'), outside('08:30', '09:30')]));
    check('P3 overlapping: only the part the server did not see', s.lines[0].text.indexOf('Nov 25: 1 outage, 1 h 30 min (30 min seen only from outside)'), 0);
    s = await mounted(browser, pastDay([local('08:00', '09:00'), outside('08:10', '08:40')]));
    check('P3 seen from both sides: nothing to add', s.lines[0].text.indexOf('Nov 25: 1 outage, 1 h') === 0 && s.lines[0].text.indexOf('only from outside') < 0, true);

    // review NIT 2: today the outside stopped checking both addresses of the website at noon (its states forgotten): the
    // lane counts those with an uptime from outside today, never "0 of 2 addresses"
    const SHOP = 'web:shop.example.com';
    s = await mounted(browser, scenario({
        status: { 0: matomoTargets(), 1: [target(WEB, 'web', 'https://www.example.com/', 'up', { days: 41 }), target(SHOP, 'web', 'https://shop.example.com/', 'up', { days: 41 })] },
        uptime: { 0: ['ui', 'tracker', 'js'].map((k) => uptimeRow(k, k, 100)), 1: [uptimeRow(WEB, 'web', 100), uptimeRow(WEB, 'web', 100, 40, 'external'),
            uptimeRow(SHOP, 'web', 100), uptimeRow(SHOP, 'web', 100, 40, 'external')] },
        outsideMeasured: { matomo: false, website: true }, config: { external: ACTIVE },
    }));
    check('NIT 2 no current result from outside: the lane counts the addresses measured today', s.strips, ['Matomo', 'This website', 'from outside']);
}

/**
 * Follow-ups: D1 the outage list answers once (an outage of a group seen from both sides is one row, "Checked from:
 * Both", as the answer counts it); D2 phones: both names and uptimes above each strip pair, the axis right under the
 * last lane; D3 widgets: a side that cannot check an address adds no line; W2 "the Matomo server" in the answer line,
 * the note and the admin fold while results from outside show; W3 "ongoing" of an outage only the Matomo server sees
 * stays red; W5 the outside's value of an agreeing row for screen readers; W8 "Matomo server" never breaks inside.
 * Without a source nothing changes.
 */
async function followUps(browser) {
    const ACTIVE = { active: true, name: 'Outside checks', reachedAt: '2026-11-26T09:58:00Z', settingsUrl: null };
    const DAY = '2026-11-25';
    const CONTAINER = 'ctr:Ab12Cd34';
    const CONTAINER_URL = 'https://matomo.example.org/js/container_Ab12Cd34.js';
    const matomoBoth = () => ['ui', 'tracker', 'js'].map((k) => target(k, k, MATOMO_URL + k, 'up', { days: 63, outside: 'up' }));
    const matomoUptime = () => ['ui', 'tracker', 'js'].map((k) => uptimeRow(k, k, 100))
        .concat(['ui', 'tracker', 'js'].map((k) => uptimeRow(k, k, 100, 100, 'external')));
    const both = (extra) => scenario(Object.assign({
        status: { 0: matomoBoth(), 1: [target(WEB, 'web', 'https://www.example.com/', 'up', { days: 41, outside: 'up' })] },
        uptime: { 0: matomoUptime(), 1: [uptimeRow(WEB, 'web', 100), uptimeRow(WEB, 'web', 100, 100, 'external')] },
        outsideMeasured: true, config: { external: ACTIVE },
    }, extra));
    const local = (from, to, extra) => Object.assign({ idSite: 1, targetKey: WEB, kind: 'web', start: DAY + 'T' + from + ':00Z',
        end: DAY + 'T' + to + ':00Z' }, extra);
    const outside = (from, to, extra) => local(from, to, Object.assign({ source: 'external', cause: 'http_status', detail: 'HTTP 502' }, extra));

    // D1: one outage seen from both sides, overlapping in time: one row, Both, its causes each once; the answer agrees
    let s = await mounted(browser, both({ date: DAY, incidents: [local('08:00', '09:00'), outside('08:30', '09:30')] }));
    check('D1 an outage seen from both sides: one row, Both', s.outages,
        [['Nov 25, 2026, 8:00 AM', '1 h 30 min', 'www.example.com', 'no answer within 10 seconds and HTTP status 502 from the Matomo server and from outside']]);
    check('D1 ... one outage in the answer too', s.lines[0].text.indexOf('Nov 25: 1 outage, 1 h 30 min (30 min seen only from outside)'), 0);
    // the outside covers fewer of the group's addresses (B2): the server's three, the interface from outside: one row
    const matomoDown = ['ui', 'tracker', 'js'].map((k) => ({ idSite: 0, targetKey: k, kind: k, start: DAY + 'T10:00:00Z', end: DAY + 'T11:00:00Z' }))
        .concat([{ idSite: 0, targetKey: 'ui', kind: 'ui', source: 'external', start: DAY + 'T10:10:00Z', end: DAY + 'T10:40:00Z', cause: 'connect' }]);
    s = await mounted(browser, both({ date: DAY, incidents: matomoDown }));
    check('D1 fewer addresses from outside at the same time: one row naming all, Both', s.outages,
        [['Nov 25, 2026, 10:00 AM', '1 h', 'Matomo: Interface, Tracker endpoint, and JavaScript tracker', 'no answer within 10 seconds and no connection from the Matomo server and from outside']]);
    check('D1 ... one outage in the answer', s.lines[0].text.indexOf('Nov 25: 1 outage, 1 h Matomo'), 0);
    // apart in time: one row each with its side, the count agrees (P3's fixture)
    s = await mounted(browser, both({ date: DAY, incidents: [local('08:00', '09:00'), outside('12:00', '12:25')] }));
    check('D1 apart: a row each, with its side, the newest first', s.outages, [
        ['Nov 25, 2026, 12:00 PM', '25 min', 'www.example.com', 'HTTP status 502 from outside'],
        ['Nov 25, 2026, 8:00 AM', '1 h', 'www.example.com', 'no answer within 10 seconds from the Matomo server']]);
    check('D1 ... two outages in the answer', s.lines[0].text.indexOf('Nov 25: 2 outages'), 0);
    s = await mounted(browser, both({ date: DAY, width: 390, incidents: [local('08:00', '09:00'), outside('08:30', '09:30')] }));
    check('D1 narrow: both sides in words after the cause', [s.outageList.length,
        s.outageListRaw[0].endsWith('HTTP status 502, from the Matomo server and from outside')], [1, true]);
    // without a source the outside's outages are not loaded: the server's rows as before, no Checked from column
    s = await mounted(browser, scenario({ date: DAY, config: { external: null }, incidents: [local('08:00', '09:00'), outside('08:30', '09:30')] }));
    check('D1 without a source: the rows as before', s.outages, [['Nov 25, 2026, 8:00 AM', '1 h', 'www.example.com', 'no answer within 10 seconds']]);

    // W3: an outage only the Matomo server sees (3a) keeps its side and its red "ongoing"; W8 the name whole
    const serverOnly = (extra) => scenario(Object.assign({
        status: { 0: matomoBoth(), 1: [target(WEB, 'web', 'https://www.example.com/', 'up', { days: 41, outside: 'up' }),
            target(CONTAINER, 'container', CONTAINER_URL, 'down', { days: 63, error: 'http_status', httpStatus: 403, outside: 'up' })] },
        uptime: { 0: matomoUptime(), 1: [uptimeRow(WEB, 'web', 100), uptimeRow(WEB, 'web', 100, 100, 'external'),
            uptimeRow(CONTAINER, 'container', 94.65), uptimeRow(CONTAINER, 'container', 100, 100, 'external')] },
        outsideMeasured: true, config: { external: ACTIVE },
        incidents: [{ idSite: 1, targetKey: CONTAINER, kind: 'container', start: '2026-11-26T09:20:00Z', end: null, cause: 'http_status', detail: 'HTTP 403' }],
    }, extra));
    s = await mounted(browser, serverOnly());
    check('W3 the 3a outage: from the Matomo server, "ongoing" in its own red', [s.outageSources, s.ongoing], [['HTTP status 403 from the Matomo server'], ['fwum-ongoing', 'fwum-ongoing']]);
    check('W8 "Matomo server" stays whole in the sub-rows and the outage list', [s.subSidesRaw[0],
        s.outageSourcesRaw[0].endsWith('from the Matomo server')], ['Matomo server', true]);
    s = await mounted(browser, serverOnly({ width: 390 }));
    check('W8 ... and in the narrow list', s.listRaw[3].indexOf('from the Matomo server') > 0, true);

    // D2 phones: both names and uptimes above each strip pair, then the strip and its lane, one axis under the last lane
    s = await mounted(browser, both({ width: 390 }));
    check('D2 narrow: names and uptimes first, then the strip and its lane; the axis under the last lane', s.stripLayout,
        [['Matomo 100%', 'from outside 100%', 'strip', 'lane'], ['This website 100%', 'from outside 100%', 'strip', 'lane+axis']]);
    check('D2 ... the names as before', [s.strips, s.lanes, s.axes], [['Matomo', 'from outside', 'This website', 'from outside'], 2, 1]);
    s = await mounted(browser, both());
    check('D2 wide: the rows of P1', s.stripLayout, ['row', 'row', 'row', 'row']);
    s = await mounted(browser, both({ width: 390, status: { 0: matomoBoth(), 1: [target(WEB, 'web', 'https://www.example.com/', 'up', { days: 41 })] },
        uptime: { 0: matomoUptime(), 1: [uptimeRow(WEB, 'web', 97.917)] }, outsideMeasured: { matomo: true, website: false } }));
    check('D2 narrow: a group without results from outside keeps its row, with the axis', [s.stripLayout, s.axes],
        [[['Matomo 100%', 'from outside 100%', 'strip', 'lane'], 'row'], 1]);
    s = await mounted(browser, scenario({ width: 390, config: { external: null } }));
    check('D2 narrow without a source: each strip its row, one axis under the last (NIT 4 of the L8 review of 5.7.0)', [s.stripLayout, s.axes, s.axisStrips, s.strips],
        [['row', 'row'], 1, [false, true], ['Matomo', 'This website']]);

    // D3 widgets: a side that cannot check the address adds no line (a green widget stays one line per address)
    const privateOutside = (extra) => scenario(Object.assign({
        status: { 0: matomoTargets(), 1: [target(WEB, 'web', 'https://www.example.com/', 'up', { days: 41, outside: 'not_checkable', outsideError: 'blocked' })] },
        uptime: { 0: ['ui', 'tracker', 'js'].map((k) => uptimeRow(k, k, 100)), 1: [uptimeRow(WEB, 'web', 100)] },
        config: { variant: 'site', external: ACTIVE }, width: 300,
    }, extra));
    s = await mounted(browser, privateOutside());
    const plainSite = await mounted(browser, privateOutside({ status: { 0: matomoTargets(), 1: [target(WEB, 'web', 'https://www.example.com/', 'up', { days: 41 })] },
        config: { variant: 'site', external: null } }));
    check('D3 widget: the outside cannot check it: the server\'s line as without a source', [s.listShown, s.listClasses], [plainSite.listShown, plainSite.listClasses]);
    check('D3 ... which is one line', s.listShown, ['www.example.com 120 ms 100%']);
    s = await mounted(browser, privateOutside({ width: 390, config: { variant: 'page', external: ACTIVE } }));
    check('D3 the page keeps both sides', s.listShown.slice(-1), ['www.example.com 120 ms 100% from the Matomo server Not checkable from outside']);
    const tooLarge = (extra) => both(Object.assign({
        status: { 0: matomoBoth(), 1: [target(WEB, 'web', 'https://www.example.com/', 'up', { days: 41, outside: 'up' }),
            target(CONTAINER, 'container', CONTAINER_URL, 'not_checkable', { days: 63, error: 'content', note: 'too_large', outside: 'up' })] },
        uptime: { 0: matomoUptime(), 1: [uptimeRow(WEB, 'web', 100), uptimeRow(WEB, 'web', 100, 100, 'external'),
            uptimeRow(CONTAINER, 'container', null, 0), uptimeRow(CONTAINER, 'container', 100, 100, 'external')] },
        width: 300, config: { variant: 'matomo', external: ACTIVE },
    }, extra));
    s = await mounted(browser, tooLarge());
    check('D3 Matomo widget: too large for the server, reachable from outside: one line, the outside named', [s.listShown[3], s.listClasses[3]],
        ['Tag Manager container Ab12Cd34 118 ms 100% from outside', 'is-up']);

    // W2: while results from outside show, the answer line and the note name "the Matomo server"; a screen without
    // any result from outside stays the page without the add-on ("this server")
    const hidden = target('web:intranet.example.com', 'web', 'https://intranet.example.com/', 'not_checkable', { error: 'connect' });
    s = await mounted(browser, both({ status: { 0: matomoBoth(), 1: [hidden] }, uptime: { 0: matomoUptime(), 1: [] }, outsideMeasured: { matomo: true, website: false } }));
    check('W2 with results from outside: the answer and the note name the Matomo server',
        [s.lines[0].text.indexOf('This website: Not checkable from the Matomo server'), s.nc.indexOf('1 address cannot be checked from the Matomo server and does not count as an outage.')], [0, 0]);
    s = await mounted(browser, scenario({ status: { 0: matomoTargets(), 1: [hidden] }, uptime: { 0: ['ui', 'tracker', 'js'].map((k) => uptimeRow(k, k, 100)), 1: [] },
        config: { external: ACTIVE } }));
    check('W2 an active source, nothing from outside on the screen: "this server" as before',
        [s.lines[0].text.indexOf('This website: Not checkable from this server'), s.nc.indexOf('1 address cannot be checked from this server and does not count as an outage.')], [0, 0]);

    // W5: an agreeing row shows one value; screen readers hear the outside's too
    s = await mounted(browser, both());
    check('W5 an agreeing row: the outside\'s value for screen readers, not on screen', [s.cellAsides[0], s.rows[0]],
        [', Checked from outside: 118 ms', ['is-up', 'Interface', '120 ms', '100%', '63 days']]);
    s = await mounted(browser, both({ width: 390 }));
    check('W5 ... in the narrow list too', [s.listShown[0], s.listRaw[0].indexOf('Checked from outside: 118 ms') > 0], ['Interface 120 ms 100%', true]);
    s = await mounted(browser, serverOnly());
    check('W5 two lines: nothing more to hear', s.cellAsides[3], null);
    s = await mounted(browser, scenario({ config: { external: null } }));
    check('W5 without a source: no such text', s.cellAsides, [null, null, null, null]);
}

/**
 * Review fixes before 5.3.0. L8 blocker: 3a never shows a real outage as amber: amber only when the outside's "up" is
 * newer than the start of the server's failure (its open outage, else its failing check) and no outage seen from
 * outside is open for the address; the cause names a side by the same rule. NIT 2 the answer lines worst first by their
 * own colour; NIT 3 an outside without a current result adds no words; NIT 4 P3 per address; UI review B1 the side
 * lines' values one unit; L2, L3, L4. Without a source nothing changes.
 */
async function review530(browser) {
    const ACTIVE = { active: true, name: 'Outside checks', reachedAt: '2026-11-26T09:58:00Z', settingsUrl: null };
    const DAY = '2026-11-25';
    const CONTAINER = 'ctr:Ab12Cd34';
    const CONTAINER_URL = 'https://matomo.example.org/js/container_Ab12Cd34.js';
    const SHOP = 'web:shop.example.com';
    const matomoBoth = () => ['ui', 'tracker', 'js'].map((k) => target(k, k, MATOMO_URL + k, 'up', { days: 63, outside: 'up' }));
    const matomoUptime = () => ['ui', 'tracker', 'js'].map((k) => uptimeRow(k, k, 100))
        .concat(['ui', 'tracker', 'js'].map((k) => uptimeRow(k, k, 100, 100, 'external')));
    // the server cannot read the container since 9:20 (its outage open), its latest check at 9:55
    const LOCAL_OPEN = { idSite: 1, targetKey: CONTAINER, kind: 'container', start: '2026-11-26T09:20:00Z', end: null, cause: 'http_status', detail: 'HTTP 403' };
    const OUTSIDE_OPEN = Object.assign({}, LOCAL_OPEN, { source: 'external', start: '2026-11-26T09:22:00Z' });
    const container = (more, extra) => scenario(Object.assign({
        status: { 0: matomoBoth(), 1: [target(WEB, 'web', 'https://www.example.com/', 'up', { days: 41, outside: 'up' }),
            target(CONTAINER, 'container', CONTAINER_URL, 'down', Object.assign({ days: 63, error: 'http_status', httpStatus: 403, outside: 'up' }, more))] },
        uptime: { 0: matomoUptime(), 1: [uptimeRow(WEB, 'web', 100), uptimeRow(WEB, 'web', 100, 100, 'external'),
            uptimeRow(CONTAINER, 'container', 94.65), uptimeRow(CONTAINER, 'container', 100, 100, 'external')] },
        outsideMeasured: true, config: { external: ACTIVE }, incidents: [LOCAL_OPEN],
    }, extra));
    const RED = 'Matomo: Tag Manager container Ab12Cd34 not reachable since 9:20 AM (HTTP status 403) checked 5 minutes ago';
    const AMBER = 'Matomo: Tag Manager container Ab12Cd34 not reachable from the Matomo server since 9:20 AM (HTTP status 403) checked 5 minutes ago';
    const MATOMO_WIDGET = { width: 300, config: { variant: 'matomo', external: ACTIVE } };
    const SITE_WIDGET = { width: 300, config: { variant: 'site', external: ACTIVE } };

    // L8 blocker, scenario A: the outside's "up" was probed at 9:15, before the server's outage opened at 9:20
    const a = { outsideCheckedAt: '2026-11-26T09:15:00Z' };
    let s = await mounted(browser, container(a));
    check('L8 A the answer: red, no side', s.lines[0], { cls: 'is-down', muted: false, text: RED });
    // quick UI review before 5.3.0, QL2: the outside's "up" that does not count is muted
    check('L8 A the row and the server\'s line: red', [s.rows[3][0], s.subTones], ['is-down', ['is-down', 'fwum-line--muted']]);
    s = await mounted(browser, container(a, { width: 390 }));
    check('L8 A narrow: the row and the server\'s line red', [s.listClasses[3], s.sideClasses], ['is-down', ['fwum-targets__text is-down', 'fwum-targets__text is-up']]);
    s = await mounted(browser, container(a, MATOMO_WIDGET));
    check('L8 A Matomo widget: the count names no side, the line red', [s.lines[0].text.indexOf('1 of 4 addresses not reachable since 9:20 AM (HTTP status 403)'),
        s.lines[0].text.indexOf('Matomo server'), s.listClasses], [0, -1, ['is-down']]);
    s = await mounted(browser, container(a, SITE_WIDGET));
    check('L8 A website widget: the container note names no side', (s.containerNote || '').indexOf('Tag Manager container Ab12Cd34 not reachable (counted with Matomo).'), 0);
    s = await mounted(browser, container(a, { date: DAY }));
    check('L8 A past day: the Now line red, no side', [s.lines[0].cls, s.lines[0].text.indexOf('Now: Matomo: Tag Manager container Ab12Cd34 not reachable since')], ['is-down', 0]);

    // probed at 9:25, after the failure began: amber (3a)
    s = await mounted(browser, container({ outsideCheckedAt: '2026-11-26T09:25:00Z' }));
    check('L8 an "up" after the failure began: amber', s.lines[0], { cls: 'is-partial', muted: false, text: AMBER });

    // scenario B: the same "up" at 9:25, but an outage seen from outside is open since 9:22 (its latest minute read up)
    const b = { outsideCheckedAt: '2026-11-26T09:25:00Z' };
    const bOpen = { incidents: [LOCAL_OPEN, OUTSIDE_OPEN] };
    s = await mounted(browser, container(b, bOpen));
    check('L8 B the answer: red, no side', s.lines[0], { cls: 'is-down', muted: false, text: RED });
    check('L8 B the row: red', [s.rows[3][0], s.subTones[0]], ['is-down', 'is-down']);
    s = await mounted(browser, container(b, Object.assign({ width: 390 }, bOpen)));
    check('L8 B narrow: the server\'s line red', [s.listClasses[3], s.sideClasses[0]], ['is-down', 'fwum-targets__text is-down']);
    s = await mounted(browser, container(b, Object.assign({}, MATOMO_WIDGET, bOpen)));
    check('L8 B Matomo widget: no side, the line red', [s.lines[0].text.indexOf('Matomo server'), s.listClasses], [-1, ['is-down']]);
    s = await mounted(browser, container(b, Object.assign({}, SITE_WIDGET, bOpen)));
    check('L8 B website widget: the container note names no side', (s.containerNote || '').indexOf('Tag Manager container Ab12Cd34 not reachable (counted with Matomo).'), 0);

    // no outage row of the server: its failing check (9:55) is the start; the outside's 9:50 is older, 9:57 newer
    s = await mounted(browser, container({ outsideCheckedAt: '2026-11-26T09:50:00Z' }, { incidents: [] }));
    check('L8 without an outage row: an "up" older than the failing check: red', [s.lines[0].cls, s.lines[0].text.indexOf('Matomo server')], ['is-down', -1]);
    // review of the 5.3.0 fixes, SHOULD 2: more than the margin (120 s) after the failing check
    s = await mounted(browser, container({ outsideCheckedAt: '2026-11-26T09:58:30Z' }, { incidents: [] }));
    check('L8 without an outage row: an "up" after the failing check: amber', [s.lines[0].cls,
        s.lines[0].text.indexOf('Matomo: Tag Manager container Ab12Cd34 not reachable from the Matomo server')], ['is-partial', 0]);
    // the outages open now could not be loaded: never amber
    s = await mounted(browser, container({ outsideCheckedAt: '2026-11-26T09:58:30Z' }, { incidents: [], failOpen: true }));
    check('L8 the open outages failed to load: red', [s.lines[0].cls, s.rows[3][0]], ['is-down', 'is-down']);

    // the mirror in the cause: down from outside since 9:56 (open), the server's "up" at 9:55 names no side; at 9:57 it does
    const fromOutside = (checkedAt) => scenario({
        status: { 0: matomoBoth(), 1: [target(WEB, 'web', 'https://www.example.com/', 'up', { days: 41, checkedAt, outside: 'down',
            outsideError: 'http_status', outsideStatus: 502, outsideCheckedAt: '2026-11-26T09:58:00Z' })] },
        uptime: { 0: matomoUptime(), 1: [uptimeRow(WEB, 'web', 100), uptimeRow(WEB, 'web', 99, 100, 'external')] },
        outsideMeasured: true, config: { external: ACTIVE },
        incidents: [{ idSite: 1, targetKey: WEB, kind: 'web', source: 'external', start: '2026-11-26T09:56:00Z', end: null, cause: 'http_status', detail: 'HTTP 502' }],
    });
    s = await mounted(browser, fromOutside('2026-11-26T09:55:00Z'));
    check('L8 mirror: the server has not checked it since the outside\'s failure began: no side',
        s.lines[0].text.indexOf('This website: www.example.com not reachable since 9:56 AM (HTTP status 502) checked'), 0);
    // more than the margin after the outside's failure began (SHOULD 2)
    s = await mounted(browser, fromOutside('2026-11-26T09:58:30Z'));
    check('L8 mirror: the server reached it since: from outside',
        s.lines[0].text.indexOf('This website: www.example.com not reachable since 9:56 AM (HTTP status 502, from outside) checked'), 0);

    // NIT 2: the answer lines worst first by their own colour: the website's red named line before Matomo's amber 3a line
    const twoSites = (matomo, site, extra) => scenario(Object.assign({ status: { 0: matomo, 1: site }, incidents: [LOCAL_OPEN,
        { idSite: 1, targetKey: WEB, kind: 'web', start: '2026-11-26T09:30:00Z', end: null }] }, extra));
    s = await mounted(browser, twoSites(matomoBoth(), [target(WEB, 'web', 'https://www.example.com/', 'down', { days: 41, outside: 'down' }),
        target(SHOP, 'web', 'https://shop.example.com/', 'up', { days: 41, outside: 'up' }),
        target(CONTAINER, 'container', CONTAINER_URL, 'down', { days: 63, error: 'http_status', httpStatus: 403, outside: 'up' })],
    { outsideMeasured: true, config: { external: ACTIVE } }));
    check('NIT 2 the red line first, then the amber one', s.lines.map((l) => [l.cls, l.text.slice(0, 13)]),
        [['is-down', 'This website:'], ['is-partial', 'Matomo: Tag M']]);
    // without a source too since part 1 of the robustness release (NIT 2): the red line first, then Matomo's amber count
    s = await mounted(browser, twoSites(['ui', 'tracker'].map((k) => target(k, k, MATOMO_URL + k, 'down', { days: 63 }))
        .concat([target('js', 'js', MATOMO_URL + 'js', 'up', { days: 63 })]), [target(WEB, 'web', 'https://www.example.com/', 'down', { days: 41 }),
        target(SHOP, 'web', 'https://shop.example.com/', 'up', { days: 41 })], { config: { external: null } }));
    check('NIT 2 without a source: the red line first as well', s.lines.map((l) => [l.cls, l.text.slice(0, 13)]),
        [['is-down', 'This website:'], ['is-partial', 'Matomo: 2 of ']]);

    // NIT 3: the outside stopped checking the website (no current result), its uptime today 99.8%: no words for it
    const stopped = (extra) => scenario(Object.assign({
        status: { 0: matomoBoth(), 1: [target(WEB, 'web', 'https://www.example.com/', 'up', { days: 41 })] },
        uptime: { 0: matomoUptime(), 1: [uptimeRow(WEB, 'web', 100), uptimeRow(WEB, 'web', 99.8, 50, 'external')] },
        outsideMeasured: true, config: { external: ACTIVE },
    }, extra));
    s = await mounted(browser, stopped({ width: 390 }));
    check('NIT 3 narrow: an outside without a current result shows its uptime, no words', s.listShown[3],
        'www.example.com 120 ms 100% from the Matomo server 99.8% from outside');
    s = await mounted(browser, stopped({ width: 300, config: { variant: 'site', external: ACTIVE } }));
    check('NIT 3 widget: no line for it', s.listShown, ['www.example.com 120 ms 100%']);

    // NIT 4: P3 per address: the website down from outside 12:00 to 12:25 only, Matomo's container down from the
    // server all day: the server never saw the website's outage
    s = await mounted(browser, scenario({
        date: DAY, outsideMeasured: true, config: { external: ACTIVE },
        status: { 0: matomoBoth(), 1: [target(WEB, 'web', 'https://www.example.com/', 'up', { days: 41, outside: 'up' }),
            target(CONTAINER, 'container', CONTAINER_URL, 'up', { days: 63, outside: 'up' })] },
        uptime: { 0: matomoUptime(), 1: [uptimeRow(WEB, 'web', 100), uptimeRow(WEB, 'web', 98.264, 100, 'external'),
            uptimeRow(CONTAINER, 'container', 0), uptimeRow(CONTAINER, 'container', 100, 100, 'external')] },
        incidents: [{ idSite: 1, targetKey: CONTAINER, kind: 'container', start: DAY + 'T00:00:00Z', end: '2026-11-26T00:00:00Z' },
            { idSite: 1, targetKey: WEB, kind: 'web', source: 'external', start: DAY + 'T12:00:00Z', end: DAY + 'T12:25:00Z' }],
    }));
    check('NIT 4 P3 per address: the website\'s minutes seen only from outside count', s.lines[0].text.indexOf('(25 min seen only from outside)') > 0, true);

    // UI review B1: in a side line the values are one unit beside the side's name (they move under it as a whole)
    s = await mounted(browser, container({}, { width: 390 }));
    check('B1 narrow: each side line holds its values as one unit and the name', s.sideUnits,
        [['fwum-targets__pair', 'fwum-targets__from'], ['fwum-targets__pair', 'fwum-targets__from']]);

    // L2, L3: a container too large to read names no side in the narrow list either; "(over 4 MB)" stays whole
    const tooLarge = (extra) => scenario(Object.assign({
        status: { 0: matomoBoth(), 1: [target(WEB, 'web', 'https://www.example.com/', 'up', { days: 41, outside: 'up' }),
            target(CONTAINER, 'container', CONTAINER_URL, 'not_checkable', { days: 63, error: 'content', note: 'too_large', outside: 'up' })] },
        uptime: { 0: matomoUptime(), 1: [uptimeRow(WEB, 'web', 100), uptimeRow(WEB, 'web', 100, 100, 'external'),
            uptimeRow(CONTAINER, 'container', null, 0), uptimeRow(CONTAINER, 'container', 100, 100, 'external')] },
        outsideMeasured: true, config: { external: ACTIVE },
    }, extra));
    s = await mounted(browser, tooLarge({ width: 390 }));
    check('L2 narrow: too large to read, no side named', s.listShown[3], 'Tag Manager container Ab12Cd34 118 ms 100% from outside Too large to check (over 4 MB)');
    check('L3 narrow: the brackets whole', s.listRaw[3].indexOf('(over 4 MB)') > 0, true);
    s = await mounted(browser, tooLarge());
    check('L3 table: the brackets whole', s.subTextsRaw[1].indexOf('(over 4 MB)') > 0, true);

    // L4: the website widget on a past day lists the lower uptime first, as the page and its figure
    const pastWidget = (extra) => scenario(Object.assign({ date: DAY, width: 300,
        status: { 0: matomoBoth(), 1: [target(WEB, 'web', 'https://www.example.com/', 'up', { days: 41, outside: 'up' })] },
        uptime: { 0: matomoUptime(), 1: [uptimeRow(WEB, 'web', 100), uptimeRow(WEB, 'web', 98.264, 100, 'external')] },
        outsideMeasured: true, config: { variant: 'site', external: ACTIVE } }, extra));
    s = await mounted(browser, pastWidget());
    check('L4 widget, past day: the lower uptime first', s.listShown, ['www.example.com 118 ms 98.26% from outside 120 ms 100% from the Matomo server']);
    s = await mounted(browser, scenario({ date: DAY, width: 300, config: { variant: 'site', external: null } }));
    check('L4 widget, past day, without a source: one line as before', s.listShown, ['www.example.com 120 ms 97.92%']);

    // without a source: no side units, no new words (the guards of the page as in v5.2.0)
    s = await mounted(browser, scenario({ width: 390, config: { external: null } }));
    check('without a source: the narrow list as before', [s.listShown, s.sideUnits],
        [['Interface 120 ms 100%', 'Tracker endpoint 120 ms 100%', 'JavaScript tracker 120 ms 100%', 'www.example.com 120 ms 97.92%'], []]);
    s = await mounted(browser, container({ outside: undefined }, { config: { external: null } }));
    check('without a source: a down container red, no side, as before', [s.lines[0].cls, s.lines[0].text], ['is-down', RED]);
}

/**
 * The three design proposals of the UI review before 5.3.0: D1 the lower of a group's two uptimes at the end of its
 * strips is the bold one; D2 a table row the sides disagree on gets one indented sub-row per side (its name, its plain
 * values); D3 the outage table without the "Checked from" column, the side after the cause in muted words. Without a
 * source nothing changes.
 */
async function design530(browser) {
    const ACTIVE = { active: true, name: 'Outside checks', reachedAt: '2026-11-26T09:58:00Z', settingsUrl: null };
    const DAY = '2026-11-25';
    const CONTAINER = 'ctr:Ab12Cd34';
    const CONTAINER_URL = 'https://matomo.example.org/js/container_Ab12Cd34.js';
    const matomoBoth = () => ['ui', 'tracker', 'js'].map((k) => target(k, k, MATOMO_URL + k, 'up', { days: 63, outside: 'up' }));
    const matomoUptime = () => ['ui', 'tracker', 'js'].map((k) => uptimeRow(k, k, 100))
        .concat(['ui', 'tracker', 'js'].map((k) => uptimeRow(k, k, 100, 100, 'external')));
    const both = (extra) => scenario(Object.assign({
        status: { 0: matomoBoth(), 1: [target(WEB, 'web', 'https://www.example.com/', 'up', { days: 41, outside: 'up' })] },
        uptime: { 0: matomoUptime(), 1: [uptimeRow(WEB, 'web', 100), uptimeRow(WEB, 'web', 100, 100, 'external')] },
        outsideMeasured: true, config: { external: ACTIVE },
    }, extra));

    // D1: the website down from outside for an hour on Nov 25: its lane's lower uptime is the bold one, the server's
    // muted; Matomo's two sides are the same: the server's bold, as before
    let s = await mounted(browser, both({ date: DAY, outsideDown: { website: [12] } }));
    check('D1 the lower uptime of a group is the bold one, whichever row', s.stripUptimes,
        [['100%', false], ['100%', true], ['100%', true], ['95.83%', false]]);
    s = await mounted(browser, both({ date: DAY, width: 390, outsideDown: { website: [12] } }));
    check('D1 ... on phones too', s.stripUptimes, [['100%', false], ['100%', true], ['100%', true], ['95.83%', false]]);
    s = await mounted(browser, scenario({ date: DAY, config: { external: null } }));
    check('D1 without a source: each group\'s uptime bold as before', s.stripUptimes, [['100%', false], ['100%', false]]);

    // D2: the container down only from the Matomo server (3a): its row, then a sub-row per side with plain values
    const serverOnly = (extra) => scenario(Object.assign({
        status: { 0: matomoBoth(), 1: [target(WEB, 'web', 'https://www.example.com/', 'up', { days: 41, outside: 'up' }),
            target(CONTAINER, 'container', CONTAINER_URL, 'down', { days: 63, error: 'http_status', httpStatus: 403, outside: 'up' })] },
        uptime: { 0: matomoUptime(), 1: [uptimeRow(WEB, 'web', 100), uptimeRow(WEB, 'web', 100, 100, 'external'),
            uptimeRow(CONTAINER, 'container', 94.65), uptimeRow(CONTAINER, 'container', 100, 100, 'external')] },
        outsideMeasured: true, config: { external: ACTIVE },
        incidents: [{ idSite: 1, targetKey: CONTAINER, kind: 'container', start: '2026-11-26T09:20:00Z', end: null, cause: 'http_status', detail: 'HTTP 403' }],
    }, extra));
    s = await mounted(browser, serverOnly());
    check('D2 the row the sides disagree on: address and certificate', s.rows[3], ['is-partial', 'Tag Manager container Ab12Cd34', '', '', '63 days']);
    check('D2 ... a sub-row per side, the failing side first, each named once, plain values', s.subRows,
        [['Matomo server', 'HTTP status 403', '94.65%', ''], ['Outside', '118 ms', '100%', '']]);
    check('D2 ... the server\'s response amber (3a)', s.subTones, ['is-partial', '']);
    check('D2 ... the tooltip names both sides, as before', s.subTitles[0], 'Checked from the Matomo server: HTTP status 403\nChecked from outside: 118 ms');
    s = await mounted(browser, both());
    check('D2 the sides agree: one line, no sub-rows', [s.rows.length, s.subRows], [4, []]);
    // a container too large for any server: the outside first, the server's sub-row with an empty side cell
    s = await mounted(browser, both({ status: { 0: matomoBoth(), 1: [target(WEB, 'web', 'https://www.example.com/', 'up', { days: 41, outside: 'up' }),
        target(CONTAINER, 'container', CONTAINER_URL, 'not_checkable', { days: 63, error: 'content', note: 'too_large', outside: 'up' })] },
    uptime: { 0: matomoUptime(), 1: [uptimeRow(WEB, 'web', 100), uptimeRow(WEB, 'web', 100, 100, 'external'),
        uptimeRow(CONTAINER, 'container', null, 0), uptimeRow(CONTAINER, 'container', 100, 100, 'external')] } }));
    check('D2 too large: the outside first, no side named for the size', s.subRows,
        [['Outside', '118 ms', '100%', ''], ['', 'Too large to check (over 4 MB)', '', '']]);
    // a past day: Uptime only, the lower first
    s = await mounted(browser, both({ date: DAY, uptime: { 0: matomoUptime(), 1: [uptimeRow(WEB, 'web', 100), uptimeRow(WEB, 'web', 98.264, 100, 'external')] } }));
    check('D2 past day: the lower uptime\'s side first', [s.rows[3], s.subRows], [['is-partial', 'www.example.com', '', '41 days'],
        [['Outside', '98.26%', ''], ['Matomo server', '100%', '']]]);
    s = await mounted(browser, scenario({ config: { external: null } }));
    check('D2 without a source: no sub-rows', [s.rows.length, s.subRows], [4, []]);

    // D3: one outage seen from both sides: no Checked from column, the sides after the cause in muted words
    const local = (from, to, extra) => Object.assign({ idSite: 1, targetKey: WEB, kind: 'web', start: DAY + 'T' + from + ':00Z',
        end: DAY + 'T' + to + ':00Z' }, extra);
    const outside = (from, to) => local(from, to, { source: 'external', cause: 'http_status', detail: 'HTTP 502' });
    s = await mounted(browser, both({ date: DAY, incidents: [local('08:00', '09:00'), outside('08:30', '09:30'), outside('12:00', '12:25')] }));
    check('D3 the outage table: four columns, the side after the cause', s.outages, [
        ['Nov 25, 2026, 12:00 PM', '25 min', 'www.example.com', 'HTTP status 502 from outside'],
        ['Nov 25, 2026, 8:00 AM', '1 h 30 min', 'www.example.com', 'no answer within 10 seconds and HTTP status 502 from the Matomo server and from outside']]);
    check('D3 ... read with a comma before the side', s.outageCausesRaw[1].endsWith('HTTP status 502, from the Matomo server and from outside'), true);
    check('D3 ... no Checked from heading', s.outageHeads, ['Start', 'Duration', 'What', 'Cause']);
    s = await mounted(browser, scenario({ date: DAY, config: { external: null }, incidents: [local('08:00', '09:00')] }));
    check('D3 without a source: as before', [s.outages, s.outageHeads],
        [[['Nov 25, 2026, 8:00 AM', '1 h', 'www.example.com', 'no answer within 10 seconds']], ['Start', 'Duration', 'What', 'Cause']]);
}

/**
 * The last findings before 5.3.0: the review of the 5.3.0 fixes (SHOULD 1: the other side's outage counts as open while
 * it ended at or after the failing side's latest failing check; SHOULD 2: the other side's result counts only beyond
 * the margin, external.sidesMargin, 120 s by default) and the quick UI review (QB1 the muted uptime in normal weight
 * under Morpheus's bold strong; QL1 the side named once; QL2 an uncounted "up" muted; QL4 the address for screen
 * readers in a sub-row).
 */
async function final530(browser) {
    const ACTIVE = { active: true, name: 'Outside checks', reachedAt: '2026-11-26T09:58:00Z', settingsUrl: null };
    const DAY = '2026-11-25';
    const CONTAINER = 'ctr:Ab12Cd34';
    const CONTAINER_URL = 'https://matomo.example.org/js/container_Ab12Cd34.js';
    const SHOP = 'web:shop.example.com';
    const matomoBoth = () => ['ui', 'tracker', 'js'].map((k) => target(k, k, MATOMO_URL + k, 'up', { days: 63, outside: 'up' }));
    const matomoUptime = () => ['ui', 'tracker', 'js'].map((k) => uptimeRow(k, k, 100))
        .concat(['ui', 'tracker', 'js'].map((k) => uptimeRow(k, k, 100, 100, 'external')));
    // the server cannot read the container since 9:20 (its outage open)
    const LOCAL_OPEN = { idSite: 1, targetKey: CONTAINER, kind: 'container', start: '2026-11-26T09:20:00Z', end: null, cause: 'http_status', detail: 'HTTP 403' };
    const container = (more, extra) => scenario(Object.assign({
        status: { 0: matomoBoth(), 1: [target(WEB, 'web', 'https://www.example.com/', 'up', { days: 41, outside: 'up' }),
            target(CONTAINER, 'container', CONTAINER_URL, 'down', Object.assign({ days: 63, error: 'http_status', httpStatus: 403, outside: 'up' }, more))] },
        uptime: { 0: matomoUptime(), 1: [uptimeRow(WEB, 'web', 100), uptimeRow(WEB, 'web', 100, 100, 'external'),
            uptimeRow(CONTAINER, 'container', 94.65), uptimeRow(CONTAINER, 'container', 100, 100, 'external')] },
        outsideMeasured: true, config: { external: ACTIVE }, incidents: [LOCAL_OPEN],
    }, extra));
    const amber = (s) => [s.lines[0].cls, s.lines[0].text.indexOf('not reachable from the Matomo server since 9:20 AM') > 0];
    const RED = ['is-down', false];
    const MATOMO_WIDGET = { width: 300, config: { variant: 'matomo', external: ACTIVE } };
    const SITE_WIDGET = { width: 300, config: { variant: 'site', external: ACTIVE } };

    // SHOULD 1: the outside saw the outage too, 9:22 to 9:40, and reaches the container since (9:45); the server's latest
    // failing check was at 9:30, before that end: it has not checked it since the recovery
    const OUTSIDE_CLOSED = { idSite: 1, targetKey: CONTAINER, kind: 'container', source: 'external', start: '2026-11-26T09:22:00Z',
        end: '2026-11-26T09:40:00Z', cause: 'http_status', detail: 'HTTP 502' };
    const closed = (checkedAt, extra) => container({ checkedAt, outsideCheckedAt: '2026-11-26T09:45:00Z' },
        Object.assign({ incidents: [LOCAL_OPEN, OUTSIDE_CLOSED] }, extra));
    let s = await mounted(browser, closed('2026-11-26T09:30:00Z'));
    check('SHOULD 1 the outside closed an outage both saw after the server\'s latest failing check: red, no side', amber(s), RED);
    check('SHOULD 1 ... the row red, the outside\'s "up" muted (QL2)', [s.rows[3][0], s.subTones], ['is-down', ['is-down', 'fwum-line--muted']]);
    check('SHOULD 1 ... the outages open now or ended since yesterday, from both sides', s.incidentRequests.map((r) => [r.idSite, r.period,
        r.date, r.state, r.limit, r.source]).filter((r) => r[3] !== undefined && r[2] === 'last2'),
    [[0, 'range', 'last2', 'all', 1000, 'all'], [1, 'range', 'last2', 'all', 1000, 'all']]);
    s = await mounted(browser, closed('2026-11-26T09:40:00Z'));
    check('SHOULD 1 a failing check at the end itself: red', amber(s), RED);
    s = await mounted(browser, closed('2026-11-26T09:50:00Z'));
    check('SHOULD 1 the server failed again after the end: amber (3a)', amber(s), ['is-partial', true]);
    s = await mounted(browser, closed('2026-11-26T09:30:00Z', { width: 390 }));
    check('SHOULD 1 narrow: the row and the server\'s line red', [s.listClasses[3], s.sideClasses[0]], ['is-down', 'fwum-targets__text is-down']);
    s = await mounted(browser, closed('2026-11-26T09:30:00Z', MATOMO_WIDGET));
    check('SHOULD 1 Matomo widget: no side, the line red', [s.lines[0].text.indexOf('Matomo server'), s.listClasses], [-1, ['is-down']]);
    s = await mounted(browser, closed('2026-11-26T09:30:00Z', SITE_WIDGET));
    check('SHOULD 1 website widget: the container note names no side', (s.containerNote || '').indexOf('Tag Manager container Ab12Cd34 not reachable (counted with Matomo).'), 0);
    s = await mounted(browser, closed('2026-11-26T09:30:00Z', { date: DAY }));
    check('SHOULD 1 past day: the Now line red, no side', [s.lines[0].cls, s.lines[0].text.indexOf('Matomo server')], ['is-down', -1]);
    // across midnight: the server's failing check at 23:40, the outside's outage ended at 23:50 (yesterday's list)
    s = await mounted(browser, container({ checkedAt: '2026-11-25T23:40:00Z', outsideCheckedAt: '2026-11-25T23:55:00Z' }, {
        incidents: [Object.assign({}, LOCAL_OPEN, { start: '2026-11-25T23:30:00Z' }), Object.assign({}, OUTSIDE_CLOSED,
            { start: '2026-11-25T23:32:00Z', end: '2026-11-25T23:50:00Z' })] }));
    check('SHOULD 1 an end before midnight still counts: red, no side', [s.lines[0].cls, s.lines[0].text.indexOf('Matomo server')], ['is-down', -1]);
    // a cut list (1000 rows, the API's limit) may leave out the oldest open outage: not known, red
    const many = [];
    for (let n = 0; n < 1000; n++) {
        const start = Date.parse('2026-11-26T09:21:00Z') + n * 2000;
        many.push({ idSite: 1, targetKey: SHOP, kind: 'web', start: new Date(start).toISOString().replace('.000Z', 'Z'),
            end: new Date(start + 1000).toISOString().replace('.000Z', 'Z') });
    }
    s = await mounted(browser, container({ outsideCheckedAt: '2026-11-26T09:25:00Z' }, { incidents: [LOCAL_OPEN].concat(many) }));
    check('SHOULD 1 a list cut at its limit: red', [s.lines[0].cls, s.lines[0].text.indexOf('Matomo server')], ['is-down', -1]);
    // without a source: the request for the outages open now as before
    s = await mounted(browser, container({ outside: undefined }, { config: { external: null } }));
    check('SHOULD 1 without a source: the open outages as before', s.incidentRequests.filter((r) => r.state === 'open' || r.date === 'last2')
        .map((r) => [r.idSite, r.period, r.date, r.state, r.limit, r.source]), [[0, 'day', 'today', 'open', 100, 'local'], [1, 'day', 'today', 'open', 100, 'local']]);

    // SHOULD 1, the mirror in the cause: the server's outage of the website 9:20 to 9:40, its "up" at 9:40; the outside's
    // outage open since 9:22, its latest pulled result down at 9:35 (before the server's recovery), then at 9:50
    const mirror = (outsideCheckedAt) => scenario({
        status: { 0: matomoBoth(), 1: [target(WEB, 'web', 'https://www.example.com/', 'up', { days: 41, checkedAt: '2026-11-26T09:40:00Z',
            outside: 'down', outsideError: 'http_status', outsideStatus: 502, outsideCheckedAt })] },
        uptime: { 0: matomoUptime(), 1: [uptimeRow(WEB, 'web', 98), uptimeRow(WEB, 'web', 97, 100, 'external')] },
        outsideMeasured: true, config: { external: ACTIVE },
        incidents: [{ idSite: 1, targetKey: WEB, kind: 'web', start: '2026-11-26T09:20:00Z', end: '2026-11-26T09:40:00Z' },
            { idSite: 1, targetKey: WEB, kind: 'web', source: 'external', start: '2026-11-26T09:22:00Z', end: null, cause: 'http_status', detail: 'HTTP 502' }],
    });
    s = await mounted(browser, mirror('2026-11-26T09:35:00Z'));
    check('SHOULD 1 mirror: the outside has not checked it since the server\'s outage ended: no side',
        s.lines[0].text.indexOf('This website: www.example.com not reachable since 9:22 AM (HTTP status 502) checked'), 0);
    s = await mounted(browser, mirror('2026-11-26T09:50:00Z'));
    check('SHOULD 1 mirror: the outside still fails after the server\'s recovery: from outside',
        s.lines[0].text.indexOf('This website: www.example.com not reachable since 9:22 AM (HTTP status 502, from outside) checked'), 0);

    // SHOULD 2: the server stamps a run's results with its start; an "up" from outside counts only more than the margin
    // (120 s without the server's value) after the start of the failure (9:20)
    s = await mounted(browser, container({ outsideCheckedAt: '2026-11-26T09:20:30Z' }));
    check('SHOULD 2 an "up" 30 s after the failure began: red', amber(s), RED);
    s = await mounted(browser, container({ outsideCheckedAt: '2026-11-26T09:22:00Z' }));
    check('SHOULD 2 ... exactly the margin: red', amber(s), RED);
    s = await mounted(browser, container({ outsideCheckedAt: '2026-11-26T09:23:00Z' }));
    check('SHOULD 2 ... 3 minutes after: amber', amber(s), ['is-partial', true]);
    s = await mounted(browser, container({ outsideCheckedAt: '2026-11-26T09:20:30Z' }, MATOMO_WIDGET));
    check('SHOULD 2 Matomo widget: no side', [s.lines[0].text.indexOf('Matomo server'), s.listClasses], [-1, ['is-down']]);
    const wider = { config: { external: Object.assign({}, ACTIVE, { sidesMargin: 300 }) } };
    s = await mounted(browser, container({ outsideCheckedAt: '2026-11-26T09:23:00Z' }, wider));
    check('SHOULD 2 the server\'s margin (300 s): 3 minutes after reads red', amber(s), RED);
    s = await mounted(browser, container({ outsideCheckedAt: '2026-11-26T09:26:00Z' }, wider));
    check('SHOULD 2 ... 6 minutes after: amber', amber(s), ['is-partial', true]);
    // the mirror: down from outside since 9:56, the server's "up" a minute later names no side
    const fromOutside = (checkedAt) => scenario({
        status: { 0: matomoBoth(), 1: [target(WEB, 'web', 'https://www.example.com/', 'up', { days: 41, checkedAt, outside: 'down',
            outsideError: 'http_status', outsideStatus: 502, outsideCheckedAt: '2026-11-26T09:58:00Z' })] },
        uptime: { 0: matomoUptime(), 1: [uptimeRow(WEB, 'web', 100), uptimeRow(WEB, 'web', 99, 100, 'external')] },
        outsideMeasured: true, config: { external: ACTIVE },
        incidents: [{ idSite: 1, targetKey: WEB, kind: 'web', source: 'external', start: '2026-11-26T09:56:00Z', end: null, cause: 'http_status', detail: 'HTTP 502' }],
    });
    s = await mounted(browser, fromOutside('2026-11-26T09:57:00Z'));
    check('SHOULD 2 mirror: the server\'s "up" a minute after the outside\'s failure began: no side',
        [s.lines[0].text.indexOf('(HTTP status 502) checked') > 0, s.lines[0].text.indexOf('from outside')], [true, -1]);

    // QL1: an address down only from outside, in a group of two: the line names the side once (page and widget)
    const outsideOnly = (extra) => scenario(Object.assign({
        status: { 0: matomoBoth(), 1: [target(WEB, 'web', 'https://www.example.com/', 'up', { days: 41, checkedAt: '2026-11-26T09:59:00Z',
            outside: 'down', outsideError: 'http_status', outsideStatus: 502, outsideCheckedAt: '2026-11-26T09:58:00Z' }),
        target(SHOP, 'web', 'https://shop.example.com/', 'up', { days: 41, outside: 'up' })] },
        uptime: { 0: matomoUptime(), 1: [uptimeRow(WEB, 'web', 100), uptimeRow(WEB, 'web', 99, 100, 'external'),
            uptimeRow(SHOP, 'web', 100), uptimeRow(SHOP, 'web', 100, 100, 'external')] },
        outsideMeasured: true, config: { external: ACTIVE },
        incidents: [{ idSite: 1, targetKey: WEB, kind: 'web', source: 'external', start: '2026-11-26T09:56:00Z', end: null, cause: 'http_status', detail: 'HTTP 502' }],
    }, extra));
    const times = (text) => (text.match(/from outside/g) || []).length;
    s = await mounted(browser, outsideOnly());
    check('QL1 page: the side named once', [s.lines[0].text.indexOf('(HTTP status 502, from outside)') > 0, times(s.lines[0].text)], [true, 1]);
    s = await mounted(browser, outsideOnly(SITE_WIDGET));
    check('QL1 widget: the count line names the side once', [s.lines[0].text.indexOf('1 of 2 addresses not reachable since 9:56 AM (HTTP status 502, from outside)'),
        times(s.lines[0].text)], [0, 1]);

    // QL2: in the amber case the outside's "up" counts: not muted; B (an outage from outside open): muted
    s = await mounted(browser, container({ outsideCheckedAt: '2026-11-26T09:25:00Z' }));
    check('QL2 the amber case: the outside\'s value plain', s.subTones, ['is-partial', '']);
    s = await mounted(browser, container({ outsideCheckedAt: '2026-11-26T09:25:00Z' }, { incidents: [LOCAL_OPEN,
        Object.assign({}, LOCAL_OPEN, { source: 'external', start: '2026-11-26T09:22:00Z' })] }));
    check('QL2 B: the outside\'s value muted', s.subTones, ['is-down', 'fwum-line--muted']);
    s = await mounted(browser, container({ outsideCheckedAt: '2026-11-26T09:25:00Z' }, { config: { external: null } }));
    check('QL2 without a source: no sub-rows', s.subTones, []);

    // QL4: screen readers hear the address before a sub-row's side; the too-large container names no side
    s = await mounted(browser, container({ outsideCheckedAt: '2026-11-26T09:25:00Z' }));
    check('QL4 the address before the side, for screen readers', [s.subSidesSr, s.subRows.map((r) => r[0])],
        [['Tag Manager container Ab12Cd34, ', 'Tag Manager container Ab12Cd34, '], ['Matomo server', 'Outside']]);
    s = await mounted(browser, scenario({
        status: { 0: matomoBoth(), 1: [target(WEB, 'web', 'https://www.example.com/', 'up', { days: 41, outside: 'up' }),
            target(CONTAINER, 'container', CONTAINER_URL, 'not_checkable', { days: 63, error: 'content', note: 'too_large', outside: 'up' })] },
        uptime: { 0: matomoUptime(), 1: [uptimeRow(WEB, 'web', 100), uptimeRow(WEB, 'web', 100, 100, 'external'),
            uptimeRow(CONTAINER, 'container', null, 0), uptimeRow(CONTAINER, 'container', 100, 100, 'external')] },
        outsideMeasured: true, config: { external: ACTIVE },
    }));
    check('QL4 too large: the address alone where no side is named', s.subSidesSr, ['Tag Manager container Ab12Cd34, ', 'Tag Manager container Ab12Cd34']);

    // QB1: Matomo's Morpheus makes every strong bold with !important; the muted uptime is no strong, so it stays normal
    const { page, context } = await open(browser, false);
    try {
        await page.addStyleTag({ content: 'strong { font-weight: 700 !important; }' });
        const figures = await page.evaluate(async (data) => window.fwumSummary((await window.fwumMount(data)).root).stripFigures,
            scenario({ date: DAY, outsideMeasured: true, outsideDown: { website: [12] }, config: { external: ACTIVE },
                status: { 0: matomoBoth(), 1: [target(WEB, 'web', 'https://www.example.com/', 'up', { days: 41, outside: 'up' })] },
                uptime: { 0: matomoUptime(), 1: [uptimeRow(WEB, 'web', 100), uptimeRow(WEB, 'web', 100, 100, 'external')] } }));
        check('QB1 the bold figure a strong in bold, the muted one a span in normal weight (Morpheus\'s strong rule)', figures,
            [['100%', 'STRONG', '700'], ['100%', 'SPAN', '400'], ['100%', 'SPAN', '400'], ['95.83%', 'STRONG', '700']]);
    } finally {
        await context.close();
    }
}

/** mounts the admin page on a new page; after 'show' the folded websites are shown again */
async function admin(browser, data, after) {
    const { page, context } = await open(browser, false);
    try {
        return await page.evaluate(async ({ data, after }) => {
            const root = await window.fwumMountAdmin(data);
            // P2: a chip's Copy on plain HTTP takes the textarea way; the text it copies is kept
            if (typeof after === 'string' && /^copy2?:/.test(after)) {
                document.execCommand = () => {
                    const area = document.querySelector('body > textarea');
                    window.fwumCopiedText = area ? area.value : null;
                    return true;
                };
                const button = root.querySelector('li.fwum-admin__' + after.split(':')[1] + ' .fwum-chip button');
                if (button) {
                    button.click();
                }
                // L3: "Copied" reaches the polite region a moment after the click
                await new Promise((r) => setTimeout(r, 250));
                // L3: a second click empties the region and fills it again, so screen readers say it again
                if (button && after.indexOf('copy2:') === 0) {
                    const live = button.closest('.fwum-chip').querySelector('[aria-live]');
                    const seen = [];
                    const observer = live ? new MutationObserver(() => seen.push(live.textContent)) : null;
                    if (observer) {
                        observer.observe(live, { childList: true, characterData: true, subtree: true });
                    }
                    button.click();
                    await new Promise((r) => setTimeout(r, 250));
                    if (observer) {
                        observer.disconnect();
                    }
                    window.fwumLiveSeen = seen;
                }
            }
            // L9: the target panel from a website's pencil
            if (after === 'panel') {
                const button = root.querySelector('.fwum-admin__table .fwum-icon-only');
                if (button) {
                    button.click();
                }
                await new Promise((r) => setTimeout(r, 50));
            }
            if (after === 'show' || after === 'why') {
                const button = root.querySelectorAll('.fwum-nc .fwum-link-button')[after === 'why' ? 1 : 0];
                if (button) {
                    button.click();
                }
                await new Promise((r) => requestAnimationFrame(() => r()));
            }
            return window.fwumAdminSummary(root);
        }, { data, after });
    } finally {
        await context.close();
    }
}

/**
 * F2 and the alert row: the admin overview with results checked from outside. The API combines both sides
 * (getSitesOverview); the page folds what no side can check, without "from this server", and names an active source
 * that sends alerts itself instead of "No alerts".
 */
async function adminPage(browser) {
    const ACTIVE = { active: true, name: 'Outside checks', reachedAt: '2026-11-26T09:58:00Z', settingsUrl: null, alerts: false };
    const ALERTING = Object.assign({}, ACTIVE, { alerts: true });
    const site = (idSite, name, counts) => Object.assign({ idSite, name, timezone: 'UTC', targets: 1, off: 0, up: 0, down: 0,
        notCheckable: 0, stale: 0, lastCheckedAt: CHECKED, certificateDaysLeft: null, certificateLevel: null, containersDown: [] }, counts);
    const overview = [site(0, 'Matomo', { targets: 3, up: 3 }), site(1, 'Shop', { notCheckable: 1 }), site(2, 'Blog', { up: 1 })];
    const NO_ALERTS = 'No alerts: Feinwerk Sentinel is not installed.';
    const SENTINEL = 'Feinwerk Sentinel sends the alerts:';

    let s = await admin(browser, { overview, config: { external: null } });
    check('B11 finding 8, without a source: the intro says the checks run from this server', s.intro,
        'Matomo and every website with check targets. The checks run from this server; Checks and alerts below shows how often.');
    check('F2 without a source: the fold says from this server', s.fold.indexOf('Shop cannot be checked from this server and does not count as an outage.') === 0, true);
    check('alert row without a source: No alerts', [s.alertClass, s.alertLines.length, s.alertLines[0].indexOf(NO_ALERTS) === 0],
        ['is-warn', 1, true]);
    s = await admin(browser, { overview, config: { external: null } }, 'show');
    check('F2 without a source: the folded row, not checkable from this server', s.rows.slice(-1), [['Shop', 'Not checkable from this server']]);

    s = await admin(browser, { overview, config: { external: ACTIVE } });
    check('B11 finding 8, active: the intro names both sides', s.intro,
        'Matomo and every website with check targets. The checks run from the Matomo server and from outside; Checks and alerts below shows how often.');
    // 5.2.0 review B3: the outside has no result for Shop (it did not say it cannot check it): from this server
    // follow-up W2: while results from outside come in, the fold names the Matomo server, as the status rows do
    check('B3, W2 active: folded, from the Matomo server, since the outside did not say so', s.fold.indexOf('Shop cannot be checked from the Matomo server and does not count as an outage.') === 0, true);
    check('alert row: an active source that does not alert: still No alerts', [s.alertClass, s.alertLines[0].indexOf(NO_ALERTS) === 0], ['is-warn', true]);
    s = await admin(browser, { overview, config: { external: ACTIVE } }, 'show');
    check('B3, W2 active: the folded row, from the Matomo server', s.rows.slice(-1), [['Shop', 'Not checkable from the Matomo server']]);
    s = await admin(browser, { overview: [site(0, 'Matomo', { targets: 3, up: 3 }), site(1, 'Shop', { up: 1 })], config: { external: ACTIVE } });
    check('F2 active: a website reachable from outside is a row, nothing folded', [s.fold, s.rows.map((r) => r[1])], [null, ['Reachable', 'Reachable']]);

    // B3: no side can check Shop (the outside says so too): both named, and Why? gives both sides' reasons
    const either = [site(0, 'Matomo', { targets: 3, up: 3 }), site(1, 'Shop', { notCheckable: 1, notCheckableOutside: 1 }), site(2, 'Blog', { up: 1 })];
    s = await admin(browser, { overview: either, config: { external: ACTIVE } }, 'why');
    check('B3 no side can check it: folded, both sides named', s.fold.indexOf('Shop cannot be checked from the Matomo server or from outside and does not count as an outage.'), 0);
    check('B3 ... Why? with both sides\' reasons', [s.why.indexOf('The Matomo server cannot reach'), s.why.indexOf('The checks from outside cannot reach such addresses either') > 0], [0, true]);
    s = await admin(browser, { overview: either, config: { external: ACTIVE } }, 'show');
    check('B3 ... its row', s.rows.slice(-1), [['Shop', 'Not checkable from the Matomo server or from outside']]);
    const mixed = [site(0, 'Matomo', { targets: 3, up: 3 }), site(1, 'Shop', { notCheckable: 1, notCheckableOutside: 1 }), site(2, 'Blog', { notCheckable: 1 })];
    s = await admin(browser, { overview: mixed, config: { external: ACTIVE } }, 'why');
    check('B3, W2 one of them only from the server: from the Matomo server', s.fold.indexOf('Shop and Blog cannot be checked from the Matomo server and do not count as outages.'), 0);
    const four = [site(0, 'Matomo', { targets: 3, up: 3 })].concat(['Shop', 'Blog', 'Wiki', 'Docs'].map((name, i) => site(i + 1, name, { notCheckable: 1 })));
    s = await admin(browser, { overview: four, config: { external: ACTIVE } });
    check('W2 four folded websites: counted, from the Matomo server', s.fold.indexOf('4 websites cannot be checked from the Matomo server and do not count as outages.'), 0);
    s = await admin(browser, { overview: four, config: { external: null } });
    check('W2 ... without a source: from this server, as before', s.fold.indexOf('4 websites cannot be checked from this server and do not count as outages.'), 0);
    check('B3 ... Why? without the outside sentence', s.why.indexOf('The checks from outside'), -1);

    // L8 finding 6: the time of the latest results, not of the last contact (a push of settings reaches it too)
    s = await admin(browser, { overview, config: { external: Object.assign({}, ACTIVE, { resultsAt: '2026-11-26T08:00:00Z' }) } });
    check('L8 6: the time of the latest results', s.outsideRow, 'Also checked from outside: the latest results arrived 2 hours ago.');
    s = await admin(browser, { overview, config: { external: Object.assign({}, ACTIVE, { resultsAt: null }) } });
    check('L8 6: no results yet', s.outsideRow, 'Also checked from outside: no results have arrived yet.');

    // P4: one row for the checks from outside, right under the cron row, that also says it sends alerts; Sentinel's row
    // follows when Sentinel sends alerts, never "No alerts" while the source sends them
    s = await admin(browser, { overview, config: { external: ALERTING } });
    check('P4 the active source alerts: its row under the cron row says so, no alert row', [s.order, s.outsideRow, s.alertClass],
        [['cron', 'outside'], 'Also checked from outside: no results have arrived yet. Outside checks sends alerts for outages.', null]);
    s = await admin(browser, { overview, config: { external: Object.assign({}, ALERTING, { resultsAt: '2026-11-26T09:57:00Z' }) } });
    check('P4 ... with the time of its latest results', s.outsideRow,
        'Also checked from outside: the latest results arrived 3 minutes ago. Outside checks sends alerts for outages.');
    s = await admin(browser, { overview, config: { external: Object.assign({}, ALERTING, { settingsUrl: 'index.php?module=OutsideChecks&action=index' }) } });
    check('P4 ... its sentences and the link apart, as read', s.outsideRowRaw,
        'Also checked from outside: no results have arrived yet. Outside checks sends alerts for outages. Settings for the checks from outside');
    s = await admin(browser, { overview, config: { external: ALERTING, sentinel: 'active' } });
    check('P4 with Sentinel too: Sentinel\'s row follows in its own words', [s.order, s.alertClass, s.alertLines.length, s.alertLines[0].indexOf(SENTINEL) === 0],
        [['cron', 'outside', 'alerts'], 'is-ok', 2, true]);
    s = await admin(browser, { overview, config: { external: ALERTING, sentinel: 'old', sentinelVersion: '4.9.0' } });
    check('P4 an old Sentinel and an alerting source: no "No alerts" row', s.order, ['cron', 'outside']);
    s = await admin(browser, { overview, config: { external: Object.assign({}, ALERTING, { active: false }) } });
    check('P4 a paused source never counts as alerting: its row first, then No alerts', [s.order, s.alertClass, s.alertLines[0].indexOf(NO_ALERTS) === 0],
        [['cron', 'outside', 'alerts'], 'is-warn', true]);
    s = await admin(browser, { overview, config: { external: ACTIVE } });
    check('P4 an active source that does not alert: its row first, then No alerts', s.order, ['cron', 'outside', 'alerts']);
    s = await admin(browser, { overview, config: { sentinel: 'active' } });
    check('alert row: Sentinel alone as before', [s.order, s.alertClass, s.alertLines.length, s.alertLines[0].indexOf(SENTINEL) === 0], [['cron', 'alerts'], 'is-ok', 2, true]);

    // 5.3.1 hotfix: the server's PHP disables functions the checks need (getStatus disabledPhpFunctions): the reason
    // once, above the table, naming them, with the hint for the server administrator; the fold of the websites keeps
    // its names but no "Why?" about firewalls and no "Allow private addresses", which would not help
    const blocked = [site(0, 'Matomo', { targets: 3, notCheckable: 3 }), site(1, 'Shop', { notCheckable: 1 }), site(2, 'Blog', { notCheckable: 1 })];
    s = await admin(browser, { overview: blocked, config: { disabledPhpFunctions: ['curl_exec', 'curl_multi_exec'] } });
    check('php: the reason once, naming the functions, with the hint', s.php, [
        'The latest checks could not run: PHP on the Matomo server does not allow the outgoing requests they need. Missing PHP functions: curl_exec, curl_multi_exec.',
        'For the server administrator: remove these functions from disable_functions in php.ini.']);
    check('php: Matomo\'s row not checkable, the websites folded by name', [s.rows, s.fold.indexOf('Shop and Blog cannot be checked from this server and do not count as outages.')],
        [[['Matomo', 'Not checkable from this server']], 0]);
    check('php: the fold without Why? and without Allow private addresses', [s.foldControls, s.why], [['Show'], null]);
    s = await admin(browser, { overview: blocked, config: { disabledPhpFunctions: [] } });
    check('php: nothing missing: no reason, the fold as before', [s.php, s.foldControls], [[], ['Show', 'Why?', 'Allow private addresses']]);

    // robustness part 2 (getStatus transport): the checks go out one after the other through curl_exec, or through PHP's
    // streams where curl is missing: they work, so a neutral info row, not a warning; nothing for curl_multi, for no way
    // at all (the php row names the functions) and while Matomo's internet features are off (nothing is sent)
    const fine = [site(0, 'Matomo', { targets: 3, up: 3 }), site(1, 'Shop', { up: 1 })];
    s = await admin(browser, { overview: fine, config: { transport: 'streams' } });
    check('transport: streams, one info row', [s.transport, s.transportClass, s.serverOrder], [[
        'The checks run through PHP\'s own network functions, as PHP\'s curl extension is not available on the Matomo server. They work as usual; a run with many addresses takes longer.'],
    'is-info icon-info', ['transport']]);
    s = await admin(browser, { overview: fine, config: { transport: 'curl_exec' } });
    check('transport: curl_exec, one info row', [s.transport, s.transportClass], [[
        'The checks run one after the other through PHP\'s curl_exec, as PHP on the Matomo server does not allow curl_multi_exec. They work as usual; a run with many addresses takes longer.'],
    'is-info icon-info']);
    // the streams without PHP's TLS functions: the php row names them, and no row says the checks work as usual
    s = await admin(browser, { overview: fine, config: { transport: 'streams', disabledPhpFunctions: ['stream_socket_enable_crypto'] } });
    check('transport: not beside the php row', [s.transport, s.serverOrder], [[], ['php']]);
    for (const config of [{ transport: 'curl_multi' }, { transport: 'none' }, { transport: 'streams', internetOff: true }, {}]) {
        s = await admin(browser, { overview: fine, config });
        check('transport: no row for ' + JSON.stringify(config), s.transport, []);
    }

    // 3a and the side of a one-sided failure (getSitesOverview downFromServerOnly, downFromOutsideOnly)
    const sided = [site(0, 'Matomo', { targets: 4, up: 3, down: 1, downFromServerOnly: 1, containersDown: [{ idSite: 1, name: 'Shop' }] }),
        site(1, 'Shop', { down: 1, downFromOutsideOnly: 1 }), site(2, 'Blog', { down: 1, downFromServerOnly: 1 }), site(3, 'Wiki', { targets: 2, up: 1, down: 1, downFromOutsideOnly: 1 })];
    s = await admin(browser, { overview: sided, config: { external: ACTIVE } });
    check('3a admin: only from the Matomo server: amber and named; only from outside: named', [s.rows, s.statusClasses],
        [[['Matomo', '1 of 4 addresses not reachable from the Matomo server Tag Manager container of Shop not reachable from the Matomo server'],
            ['Shop', 'Not reachable from outside'], ['Blog', 'Not reachable from the Matomo server'], ['Wiki', '1 of 2 addresses not reachable from outside']],
        ['is-partial', 'is-down', 'is-partial', 'is-partial']]);
    // UI review of this round, F1: the container line names the side when the status does
    s = await admin(browser, { overview: [site(0, 'Matomo', { targets: 5, up: 3, down: 2, downFromOutsideOnly: 2,
        containersDown: [{ idSite: 1, name: 'Shop' }, { idSite: 2, name: 'Blog' }] })], config: { external: ACTIVE } });
    check('F1 admin: containers down only from outside: both lines name the side', s.rows[0],
        ['Matomo', '2 of 5 addresses not reachable from outside Tag Manager containers of Shop and Blog not reachable from outside']);
    s = await admin(browser, { overview: [site(0, 'Matomo', { targets: 5, up: 3, down: 2, downFromServerOnly: 1, downFromOutsideOnly: 1,
        containersDown: [{ idSite: 1, name: 'Shop' }] })], config: { external: ACTIVE } });
    check('F1 admin: a mixed row names no side', s.rows[0], ['Matomo', '2 of 5 addresses not reachable Tag Manager container of Shop not reachable']);
    s = await admin(browser, { overview: sided.map((row) => Object.assign({}, row, { downFromServerOnly: 0, downFromOutsideOnly: 0 })), config: { external: null } });
    check('3a admin without a source: as before', [s.rows.map((r) => r[1]), s.statusClasses],
        [['1 of 4 addresses not reachable Tag Manager container of Shop not reachable', 'Not reachable', 'Not reachable', '1 of 2 addresses not reachable'],
            ['is-partial', 'is-down', 'is-down', 'is-partial']]);
}

async function figuresAndReasons(browser) {
    // D3: the website widget whose addresses share one certificate names the host, not one address
    const shop = { 0: matomoTargets(), 1: [
        target(WEB, 'web', 'https://www.example.com/', 'up', { days: 41 }),
        target('web:www.example.com/shop', 'web', 'https://www.example.com/shop', 'up', { days: 41 })] };
    let s = await mounted(browser, scenario({ width: 300, status: shop, config: { variant: 'site' } }));
    check('D3: the shared certificate names its host', s.figures.find((f) => f[0] === 'Certificate'),
        ['Certificate', '41 days', 'www.example.com']);
    // Matomo's widget for a viewer without Matomo's URLs: no host to name, none exposed (from 400 px on its figures, below
    // them its rows: D2 of the quick UI review of 5.7.0)
    s = await mounted(browser, scenario({ width: 420, status: { 0: matomoTargets(false), 1: [] },
        config: { variant: 'matomo', isSuperUser: false, isAdmin: false } }));
    check('D3: Matomo\'s certificate without its URLs names nothing', s.figures.find((f) => f[0] === 'Certificate'),
        ['Certificate', '63 days']);
    s = await mounted(browser, scenario({ width: 300, status: { 0: matomoTargets(false), 1: [] },
        config: { variant: 'matomo', isSuperUser: false, isAdmin: false } }));
    check('D3: ... in its narrow rows neither', s.figureRows.find((f) => f[0] === '63 days'), ['63 days', 'Certificate', false]);
    // the page with differing certificates: the soonest one's address
    s = await mounted(browser, scenario({}));
    check('D3: differing certificates: the soonest one\'s address', s.figures.find((f) => f[0] === 'Certificate'),
        ['Certificate', '41 days', 'www.example.com']);

    // item 7: a container larger than 4 MB has its own reason, without firewall text or the private-address link
    const big = target('ctr:Ab12Cd34', 'container', 'https://matomo.example.org/js/container_Ab12Cd34.js', 'not_checkable',
        { error: 'content', note: 'too_large' });
    s = await mounted(browser, scenario({ status: { 0: matomoTargets(), 1: [target(WEB, 'web', 'https://www.example.com/', 'up'), big] } }), 'why');
    check('7, D2: one address cannot be checked, by any server', s.nc, '1 address cannot be checked and does not count as an outage. Why?');
    check('D2, L3 (UI review of 5.3.0): its row says why in a few words, the brackets whole', s.rowTexts.indexOf('Too large to check (over\u00a04\u00a0MB)') >= 0, true);
    check('D4: the reason keeps "4 MB" together', s.why.indexOf('larger than 4\u00a0MB') > 0, true);
    check('7: its own reason only', s.why, 'The file of this Tag Manager container is larger than 4\u00a0MB and cannot be read whole, so its version cannot be checked. This is not counted as an outage.');
    check('7: no link to allow private addresses', s.allowPrivateLink, false);
    const hidden = target('web:intranet.example.com', 'web', 'https://intranet.example.com/', 'not_checkable', { error: 'connect' });
    s = await mounted(browser, scenario({ status: { 0: matomoTargets(), 1: [target(WEB, 'web', 'https://www.example.com/', 'up'), hidden, big] } }), 'why');
    check('D2: an unreachable one among them: from this server', s.nc.indexOf('2 addresses cannot be checked from this server') === 0, true);
    check('7: both reasons, each once, and the link for the unreachable one', [s.why.indexOf('firewall') > 0,
        s.why.indexOf('larger than 4\u00a0MB') > s.why.indexOf('firewall'), s.allowPrivateLink], [true, true, true]);
}

/**
 * Robustness release, part 1: the reasons for what cannot be checked when nothing was sent (Matomo's internet features
 * off, PHP functions disabled) or the address needs intl; Matomo stored as http behind a proxy; and NIT 2 of the 5.3.0
 * review without results from outside.
 */
async function robustness1(browser) {
    // NIT 2: without a source too, the worst line first by its own colour: a red line naming the website's address
    // before Matomo's amber count, though both groups are partly down
    const mixed = { 0: [target('ui', 'ui', MATOMO_URL + 'ui', 'down', { days: 63 }), target('tracker', 'tracker', MATOMO_URL + 'tracker', 'down', { days: 63 }),
        target('js', 'js', MATOMO_URL + 'js', 'up', { days: 63 })],
    1: [target(WEB, 'web', 'https://www.example.com/', 'up', { days: 41 }), target('web:shop.example.org', 'web', 'https://shop.example.org/', 'down', { days: 12 })] };
    let s = await mounted(browser, scenario({ status: mixed }));
    check('NIT 2 without a source: the red line first', [s.lines[0].cls, s.lines[0].text.indexOf('This website: ') === 0], ['is-down', true]);
    check('NIT 2 without a source: the amber count second', [s.lines[1].cls, s.lines[1].text.indexOf('Matomo: 2 of 3 addresses not reachable') === 0],
        ['is-partial', true]);

    // the server's PHP cannot send the checks (php_disabled): no "Why?" about firewalls and no "Allow private addresses",
    // as on the admin page
    const php = (note) => ({ 0: matomoTargets(), 1: [target(WEB, 'web', 'https://www.example.com/', 'not_checkable', { error: null, note })] });
    s = await mounted(browser, scenario({ status: php('php_disabled') }), 'why');
    check('php_disabled on the page: the line without Why? and without the link', [s.nc, s.whyButton, s.allowPrivateLink],
        ['1 address cannot be checked from this server and does not count as an outage.', false, false]);
    const both = { 0: matomoTargets(), 1: [target(WEB, 'web', 'https://www.example.com/', 'not_checkable', { error: null, note: 'php_disabled' }),
        target('web:intranet.example.com', 'web', 'https://intranet.example.com/', 'not_checkable', { error: 'connect' })] };
    s = await mounted(browser, scenario({ status: both }), 'why');
    check('php_disabled next to an unreachable one: Why? and the link for that one', [s.whyButton, s.allowPrivateLink, s.why.indexOf('firewall') > 0],
        [true, true, true]);

    // Matomo's internet features are off: the page says so, naming the setting; super users get the opt-in
    const off = { 0: ['ui', 'tracker', 'js'].map((k) => target(k, k, MATOMO_URL + k, 'not_checkable', { error: null, note: 'internet_off' })),
        1: [target(WEB, 'web', 'https://www.example.com/', 'not_checkable', { error: null, note: 'internet_off' })] };
    // UI review of 5.4.0, L1 (one voice for the server administrator) and L2 (the other way, what the opt-in allows,
    // and the Matomo server named as the side that sends nothing)
    const OFF = 'The Matomo server sends no checks: Matomo\'s internet features are switched off ([General] enable_internet_features = 0).';
    // P2: the admin page's hint ends with the line as a chip with Copy; since the quick UI review before 5.4.0 (L2) the
    // page's too
    const OPT_IN_ADMIN = 'For the server administrator: switch Matomo\'s internet features on, or let only these checks send requests '
        + 'while Matomo\'s other internet features stay off. For that, add this line to the section [FeinwerkUptimeMonitor] in '
        + 'config/config.ini.php (create the section if it is missing):';
    s = await mounted(browser, scenario({ status: off, config: { internetOff: true } }), 'why');
    check('internet off: the reason and the opt-in, once', s.internet, [OFF, OPT_IN_ADMIN]);
    check('internet off: no Why? and no link to allow private addresses', [s.whyButton, s.allowPrivateLink], [false, false]);
    // UI review of 5.4.0, L3 (L8 review of 5.4.0, NIT 9): only super users read the server's configuration
    const NEUTRAL = 'The checks are switched off on this Matomo server.';
    s = await mounted(browser, scenario({ status: off, config: { internetOff: true, isSuperUser: false, isAdmin: false } }));
    check('L3 internet off, a viewer: a neutral sentence, no setting named', s.internet, [NEUTRAL]);
    s = await mounted(browser, scenario({ status: off, config: { internetOff: true, isSuperUser: false, isAdmin: false, isAnonymous: true } }));
    check('L3 internet off, a public dashboard: the neutral sentence', s.internet, [NEUTRAL]);
    s = await mounted(browser, scenario({ status: off, config: { internetOff: true, embedded: true } }));
    check('L3 internet off, embedded (whoever reads it): the neutral sentence', s.internet, [NEUTRAL]);
    s = await mounted(browser, scenario({ width: 300, status: off, config: { internetOff: true, variant: 'site' } }));
    check('internet off, a dashboard widget: the reason, the opt-in only on the page', s.internet, [OFF]);
    // L4: the page itself as a dashboard widget shows the reason alone too
    s = await mounted(browser, scenario({ status: off, config: { internetOff: true, inWidget: true } }));
    check('L4 internet off, the page as a dashboard widget: the reason without the opt-in', s.internet, [OFF]);
    s = await mounted(browser, scenario({}));
    check('internet on: no such line', s.internet, []);
    check('B2 internet on: the check-now icon', s.checkTool, true);

    // B2: results that sent nothing are no check: no "checked ..." in the answer, and no check-now icon while the
    // internet features are off (a check would send nothing either)
    s = await mounted(browser, scenario({ status: off, config: { internetOff: true } }));
    check('B2 internet off: no "checked" in the answer', s.lines.filter((l) => /checked/.test(l.text)).map((l) => l.text), []);
    check('B2 internet off: no check-now icon', s.checkTool, false);
    const allPhp = { 0: ['ui', 'tracker', 'js'].map((k) => target(k, k, MATOMO_URL + k, 'not_checkable', { error: null, note: 'php_disabled' })),
        1: [target(WEB, 'web', 'https://www.example.com/', 'not_checkable', { error: null, note: 'php_disabled' })] };
    s = await mounted(browser, scenario({ status: allPhp }));
    check('B2 php_disabled everywhere: no "checked" in the answer', s.lines.filter((l) => /checked/.test(l.text)).map((l) => l.text), []);
    s = await mounted(browser, scenario({ status: php('php_disabled') }));
    check('B2 php_disabled for one address: Matomo\'s own checks still count', s.lines.some((l) => /checked 5 minutes ago/.test(l.text)), true);

    // B1: the server's PHP cannot send the checks: super users read why and what to do, as on the admin page; the
    // widgets the reason alone; nobody else the server's PHP configuration
    const PHP_LINE = 'The latest checks could not run: PHP on the Matomo server does not allow the outgoing requests they need. '
        + 'Missing PHP functions: curl_exec, curl_multi_exec.';
    const PHP_HINT = 'For the server administrator: remove these functions from disable_functions in php.ini.';
    const CURL_HINT = 'For the server administrator: install or enable PHP\'s curl extension on the Matomo server.';
    const missing = ['curl_exec', 'curl_multi_exec'];
    s = await mounted(browser, scenario({ status: php('php_disabled'), disabledPhpFunctions: missing }));
    check('B1 php_disabled, a super user: the reason and what to do', s.php, [PHP_LINE, PHP_HINT]);
    s = await mounted(browser, scenario({ status: php('php_disabled'), disabledPhpFunctions: missing, curlMissing: true }));
    check('L7 php_disabled without the curl extension: the extension named', s.php, [PHP_LINE, CURL_HINT]);
    s = await mounted(browser, scenario({ width: 300, status: php('php_disabled'), disabledPhpFunctions: missing, config: { variant: 'site' } }));
    check('B1 php_disabled, a dashboard widget: the reason alone', s.php, [PHP_LINE]);
    s = await mounted(browser, scenario({ status: php('php_disabled'), disabledPhpFunctions: missing, config: { isSuperUser: false } }));
    check('B1 php_disabled, a website admin: no server configuration', s.php, []);
    s = await mounted(browser, scenario({ status: php('php_disabled'), disabledPhpFunctions: missing, config: { embedded: true } }));
    check('B1 php_disabled, embedded: no server configuration', s.php, []);
    s = await mounted(browser, scenario({ disabledPhpFunctions: missing }));
    check('B1 no address with php_disabled: no such line', s.php, []);

    // B3: an international address as entered, its ASCII form in the tooltip
    const idn = { 0: matomoTargets(), 1: [target(WEB, 'web', 'https://\u043c\u0430\u0433\u0430\u0437\u0438\u043d.example/', 'up'),
        target('web:m', 'web', 'https://M\u00fcller.example:8443/shop?x=1#top', 'up')] };
    s = await mounted(browser, scenario({ status: idn }));
    check('B3: the addresses as entered, the ASCII form in the tooltip', s.labelTitles.filter(([label]) => /example/.test(label) && !/matomo/.test(label)).sort(), [
        ['\u043c\u0430\u0433\u0430\u0437\u0438\u043d.example', 'https://\u043c\u0430\u0433\u0430\u0437\u0438\u043d.example/ (xn--80aairftm.example)'],
        ['m\u00fcller.example:8443/shop', 'https://M\u00fcller.example:8443/shop?x=1#top (xn--mller-kva.example:8443)']].sort());
    check('B3: an ASCII address keeps its tooltip', s.labelTitles.find(([label]) => label === 'Interface'), ['Interface', MATOMO_URL + 'ui']);

    // a name only intl converts safely (needs_intl): its own reason, without firewall text or the link
    const intl = { 0: matomoTargets(), 1: [target(WEB, 'web', 'https://www.example.com/', 'up'),
        target('web:xn', 'web', 'https://\u65e5\u672c.example/', 'not_checkable', { error: null, note: 'needs_intl' })] };
    const NEEDS_INTL = 'This address contains characters, such as other scripts or full-width letters, that only PHP\'s intl extension on '
        + 'the Matomo server converts safely, so it is not checked. This is not counted as an outage.';
    s = await mounted(browser, scenario({ status: intl }), 'why');
    // UI review of 5.4.0, L5: super users also read what to do
    check('L5 needs_intl, a super user: its own reason and what to do', [s.why, s.allowPrivateLink], [NEEDS_INTL
        + ' For the server administrator: install or enable PHP\'s intl extension on the Matomo server to check it.', false]);
    s = await mounted(browser, scenario({ status: intl, config: { isSuperUser: false } }), 'why');
    check('L5 needs_intl, a website admin: its own reason only', s.why, NEEDS_INTL);

    // the admin page: the internet line above the table, the fold without Why? and Allow private addresses
    const site = (idSite, name, counts) => Object.assign({ idSite, name, timezone: 'UTC', targets: 1, off: 0, up: 0, down: 0,
        notCheckable: 0, stale: 0, lastCheckedAt: CHECKED, certificateDaysLeft: null, certificateLevel: null, containersDown: [] }, counts);
    const blocked = [site(0, 'Matomo', { targets: 3, notCheckable: 3 }), site(1, 'Shop', { notCheckable: 1 })];
    s = await admin(browser, { overview: blocked, config: { internetOff: true } });
    check('internet off, admin: the reason and the opt-in above the table', s.internet, [OFF, OPT_IN_ADMIN]);
    check('internet off, admin: the fold without Why? and the link', s.foldControls, ['Show']);
    // Matomo's address stored as http behind a proxy that handles https (audit D2)
    const up = [site(0, 'Matomo', { targets: 3, up: 3 })];
    s = await admin(browser, { overview: up, config: { httpsRedirect: true } });
    check('https redirect, admin: what happens and what to set', s.https, [
        'Matomo\'s address is stored with http, and the server redirects it to https. The checks of the tracker endpoint, the JavaScript tracker and the Tag Manager containers follow that redirect.',
        // UI review of 5.4.0, L1 and P2: the server administrator's line ends with a chip
        'For the server administrator: when Matomo runs behind a proxy that handles https, add this line to the section [General] in '
        + 'config/config.ini.php, so that all of these checks use the https address directly:',
        // L8 review of 5.4.0, NIT 7: the tracker address covers the tracker and matomo.js only; L6: named as the settings name it
        'The https address as the Tracker address in the settings covers only the tracker endpoint and the JavaScript tracker, since '
        + 'the Tag Manager containers always follow Matomo\'s own address.']);
    check('B4 https redirect, admin: an info row, not a warning', s.httpsClass, 'is-info');
    // L7: the admin page names a missing curl extension instead of disable_functions
    s = await admin(browser, { overview: blocked, config: { disabledPhpFunctions: ['curl_exec', 'curl_multi_exec'], curlMissing: true } });
    check('L7 admin: without the curl extension, the extension named', s.php, [PHP_LINE, CURL_HINT]);
    s = await admin(browser, { overview: up, config: { httpsRedirect: false } });
    check('https redirect, admin: without it no line', [s.https, s.internet], [[], []]);
}

/**
 * UI review of 5.4.0, the four design proposals P1 to P4 and the clear text items: P1 the short cause in the answer
 * line's detail slot, P3 each address's own cause in its Response cell, P4 a past day keeps the current state inside
 * the muted Now line, P2 the admin page's server rows in one list with the config lines as chips with Copy; L1 one
 * voice for the server administrator, L6 the tracker address field named and linked, L8 the cron row while nothing is
 * sent, L9 the target panel says why it finds nothing. The guards first: a normal instance without these states reads
 * as before.
 */
async function design540(browser) {
    const ACTIVE = { active: true, name: 'Outside checks', reachedAt: '2026-11-26T09:58:00Z', settingsUrl: null, alerts: false };
    const nc = (key, url, note, extra) => target(key, 'web', url, 'not_checkable', Object.assign({ error: note ? null : 'connect', note }, extra));
    const off = { 0: ['ui', 'tracker', 'js'].map((k) => target(k, k, MATOMO_URL + k, 'not_checkable', { error: null, note: 'internet_off' })),
        1: [target(WEB, 'web', 'https://www.example.com/', 'not_checkable', { error: null, note: 'internet_off' })] };
    const php = { 0: matomoTargets(), 1: [nc(WEB, 'https://www.example.com/', 'php_disabled')] };
    const generic = { 0: matomoTargets(), 1: [nc(WEB, 'https://www.example.com/', null)] };
    const IDN = 'web:xn';
    const intl = { 0: matomoTargets(), 1: [target(WEB, 'web', 'https://www.example.com/', 'up'), nc(IDN, 'https://日本.example/', 'needs_intl')] };
    const intlOnly = { 0: matomoTargets(), 1: [nc(IDN, 'https://日本.example/', 'needs_intl')] };
    const VIEWER = { isSuperUser: false, isAdmin: false };
    const ADMIN = { isSuperUser: false, isAdmin: true };
    const NC = 'Not checkable from this server';
    // quick UI review before 5.4.0, L4: a phrase, as the other short causes
    const CAUSE_OFF = '(Matomo\'s internet features off)';
    const texts = (s) => s.lines.map((l) => l.text);

    // guards: a normal instance today and on a past day, an address this server cannot reach for a general reason
    let s = await mounted(browser, scenario({}));
    check('540 guard today: the answer as before', s.lines, [{ cls: 'is-up', muted: false, text: 'Everything reachable checked 5 minutes ago' }]);
    check('540 guard today: no note lines', [s.nc, s.internet, s.php], [null, [], []]);
    s = await mounted(browser, scenario({ date: '2026-11-24' }));
    check('540 guard past day: the day, then the muted Now line as before', s.lines.map((l) => [l.muted, l.text]),
        [[false, 'Nov 24: no outage'], [true, 'Now: Everything reachable, checked 5 minutes ago']]);
    s = await mounted(browser, scenario({ status: generic }), 'why');
    check('540 guard: a general cause keeps its answer line without a detail', texts(s)[0], 'This website: ' + NC + ' checked 5 minutes ago');
    check('540 guard: a general cause keeps its cell and Why?', [s.rows[3][2], s.whyButton, s.allowPrivateLink], [NC, true, true]);
    s = await mounted(browser, scenario({ status: generic, width: 390 }));
    check('540 guard: a general cause in the narrow list as before', s.narrow.slice(-1), [['is-not_checkable', 'www.example.com Response: ' + NC + ' Uptime: 97.92%']]);

    // P1: the short cause in the answer line's detail slot (super users read the server's configuration; everyone else
    // the neutral words, as the internet line; L3)
    s = await mounted(browser, scenario({ status: off, config: { internetOff: true } }));
    check('P1 internet off, a super user: each group with the cause', texts(s),
        ['Matomo: ' + NC + ' ' + CAUSE_OFF, 'This website: ' + NC + ' ' + CAUSE_OFF]);
    s = await mounted(browser, scenario({ status: off, config: Object.assign({ internetOff: true }, VIEWER) }));
    check('P1 internet off, a viewer: the neutral cause', texts(s), ['Matomo: ' + NC + ' (checks switched off)', 'This website: ' + NC + ' (checks switched off)']);
    s = await mounted(browser, scenario({ status: off, config: { internetOff: true, embedded: true } }));
    check('P1 internet off, embedded: the neutral cause', texts(s)[1], 'This website: ' + NC + ' (checks switched off)');
    s = await mounted(browser, scenario({ width: 300, status: off, config: { internetOff: true, variant: 'site' } }));
    check('P1 internet off, the website widget: the cause too', texts(s), [NC + ' ' + CAUSE_OFF]);
    s = await mounted(browser, scenario({ width: 300, status: off, config: { internetOff: true, variant: 'matomo' } }));
    check('P1 internet off, the Matomo widget: the cause too', texts(s), [NC + ' ' + CAUSE_OFF]);
    s = await mounted(browser, scenario({ status: php }));
    check('P1 PHP functions missing, a super user: the cause', texts(s)[0], 'This website: ' + NC + ' (PHP functions disabled)');
    s = await mounted(browser, scenario({ status: php, config: ADMIN }));
    check('P1 PHP functions missing, a website admin: no server configuration', texts(s)[0], 'This website: ' + NC);
    s = await mounted(browser, scenario({ status: intlOnly, config: VIEWER }));
    check('P1 a name that needs intl: the cause for everyone (its reason is everyone\'s already)', texts(s)[0], 'This website: ' + NC + ' (needs PHP intl)');
    s = await mounted(browser, scenario({ status: { 0: matomoTargets(), 1: [nc(WEB, 'https://www.example.com/', 'php_disabled'),
        nc('web:intranet.example.com', 'https://intranet.example.com/', null)] } }));
    check('P1 causes that differ: no detail', texts(s)[0], 'This website: ' + NC + ' checked 5 minutes ago');

    // P3: each address names its own cause in its Response cell; the long reason stays behind Why? (L5)
    s = await mounted(browser, scenario({ status: intl }), 'why');
    check('P3 needs intl: the cell names the cause', s.rows.find((r) => /日/.test(r[1])).slice(0, 3), ['is-not_checkable', '日本.example', 'Not checkable: needs PHP intl']);
    check('P3 needs intl: Why? keeps the reason and what to do', /intl extension on the Matomo server to check it\.$/.test(s.why || ''), true);
    s = await mounted(browser, scenario({ status: intl, config: ADMIN }));
    check('P3 needs intl, a website admin: the cell names it too', s.rows.find((r) => /日/.test(r[1]))[2], 'Not checkable: needs PHP intl');
    // (internet off and PHP functions missing for a whole group: the answer line names the cause, the cells leave it to
    // it, see "polish" below)
    s = await mounted(browser, scenario({ status: php, config: ADMIN }));
    check('P3 PHP functions missing, a website admin: the general words', s.rows[3][2], NC);
    s = await mounted(browser, scenario({ status: intl, width: 390 }));
    check('P3 narrow list: the cause in the address\'s line', s.narrow.slice(-1), [['is-not_checkable', '日本.example Response: Not checkable: needs PHP intl']]);
    s = await mounted(browser, scenario({ width: 300, status: intl, config: { variant: 'site' } }));
    check('P3 the website widget: the same words', s.listShown.slice(-1), ['日本.example Not checkable: needs PHP intl']);
    // with results from outside the sides keep their rules (sides.ts sameAnswer compares the words without the cause)
    const twoSided = (outside) => scenario({ status: { 0: matomoTargets(), 1: [nc(IDN, 'https://日本.example/', 'needs_intl', outside)] },
        config: { external: ACTIVE } });
    s = await mounted(browser, twoSided({ outside: 'up' }));
    check('P3 two sides, the outside reaches it: the row splits as before, the server\'s sub-row with the cause',
        [s.rows[3].slice(0, 3), s.subRows], [['is-up', '日本.example', ''],
            [['Outside', '118 ms', '', ''], ['Matomo server', 'Not checkable: needs PHP intl', '', '']]]);
    s = await mounted(browser, twoSided({ outside: 'not_checkable', outsideError: 'blocked' }));
    check('P3 two sides, neither can check it: one line with the cause, no sub-rows', [s.rows[3][2], s.subRows],
        ['Not checkable: needs PHP intl', []]);
    s = await mounted(browser, Object.assign(twoSided({ outside: 'up' }), { width: 390 }));
    check('P3 two sides, narrow: the server\'s line names the cause', s.listShown.slice(-1),
        ['日本.example 118 ms from outside Not checkable: needs PHP intl from the Matomo server']);

    // Polish before 5.4.0: a group whose answer line names its one cause (P1) leaves it out of its cells, which say only
    // "Not checkable" with the cause in their tooltip (the words P3 gave the cell); where the causes differ, or the
    // answer line names none, each cell keeps its own (P3)
    const OFF_TITLE = 'Not checkable: Matomo\'s internet features off';
    s = await mounted(browser, scenario({ status: off, config: { internetOff: true } }));
    check('polish internet off, a super user: the cause in the answer, each cell only Not checkable, the cause in its tooltip',
        [texts(s), s.rows.map((r) => r[2]), s.cellTitles],
        [['Matomo: ' + NC + ' ' + CAUSE_OFF, 'This website: ' + NC + ' ' + CAUSE_OFF], Array(4).fill('Not checkable'), Array(4).fill(OFF_TITLE)]);
    s = await mounted(browser, scenario({ status: off, config: Object.assign({ internetOff: true }, VIEWER) }));
    check('polish internet off, a viewer: the neutral cause in the answer and in the tooltips', [texts(s), s.rows.map((r) => r[2]), s.cellTitles],
        [['Matomo: ' + NC + ' (checks switched off)', 'This website: ' + NC + ' (checks switched off)'], Array(4).fill('Not checkable'),
            Array(4).fill('Not checkable: checks switched off')]);
    s = await mounted(browser, scenario({ status: php }));
    check('polish PHP functions missing, a super user: the website\'s cell only Not checkable, Matomo\'s cells untouched',
        [texts(s)[0], s.rows.map((r) => r[2]), s.cellTitles],
        ['This website: ' + NC + ' (PHP functions disabled)', ['120 ms', '120 ms', '120 ms', 'Not checkable'],
            [null, null, null, 'Not checkable: PHP functions disabled']]);
    s = await mounted(browser, scenario({ status: intlOnly, config: VIEWER }));
    check('polish a name that needs intl, the group\'s only address: the cell only Not checkable',
        [texts(s)[0], s.rows[3][2], s.cellTitles[3]], ['This website: ' + NC + ' (needs PHP intl)', 'Not checkable', 'Not checkable: needs PHP intl']);
    s = await mounted(browser, scenario({ status: off, config: { internetOff: true }, width: 390 }));
    check('polish the narrow list: only Not checkable, the cause in the tooltip', [texts(s), s.narrow.slice(-1), s.listTitles],
        [['Matomo: ' + NC + ' ' + CAUSE_OFF, 'This website: ' + NC + ' ' + CAUSE_OFF],
            [['is-not_checkable', 'www.example.com Response: Not checkable Uptime: 97.92%']], Array(4).fill(OFF_TITLE)]);
    s = await mounted(browser, scenario({ width: 300, status: off, config: { internetOff: true, variant: 'site' } }));
    check('polish the website widget: the cause in the answer, the address only Not checkable', [texts(s), s.listShown, s.listTitles],
        [[NC + ' ' + CAUSE_OFF], ['www.example.com Not checkable 97.92%'], [OFF_TITLE]]);
    s = await mounted(browser, scenario({ width: 300, status: off, config: { internetOff: true, variant: 'matomo' } }));
    check('polish the Matomo widget: the same', [texts(s), s.listShown, s.listTitles],
        [[NC + ' ' + CAUSE_OFF], ['Interface Not checkable 100%', 'Tracker endpoint Not checkable 100%', 'JavaScript tracker Not checkable 100%'],
            Array(3).fill(OFF_TITLE)]);
    // with results from outside: Matomo's group has none, its answer names the server and the cause; the website the
    // outside reaches is no group the answer names a cause for, so its server sub-row keeps it
    const offOutside = scenario({ status: { 0: off[0], 1: [target(WEB, 'web', 'https://www.example.com/', 'not_checkable',
        { error: null, note: 'internet_off', outside: 'up' })] }, config: { internetOff: true, external: ACTIVE } });
    const SERVER_TITLE = 'Not checkable from the Matomo server: Matomo\'s internet features off';
    s = await mounted(browser, offOutside);
    check('polish two sides, Matomo without results from outside: the answer names the server and the cause, its cells only Not checkable',
        [texts(s)[0], s.rows.slice(0, 3).map((r) => r[2]), s.cellTitles.slice(0, 3)],
        ['Matomo: Not checkable from the Matomo server ' + CAUSE_OFF, Array(3).fill('Not checkable'), Array(3).fill(SERVER_TITLE)]);
    // quick UI review before 5.4.0, L1: Matomo's answer line names the cause for the screen, so the website the outside
    // reaches leaves it out of its server sub-row too, the cause in the tooltip
    check('polish two sides, L1: the website the outside reaches leaves the cause to the answer line', [s.subRows.map((r) => r.slice(0, 2)),
        s.subTitles.map((t) => (t === null ? null : t.split('\n')[0]))], [[['Outside', '118 ms'], ['Matomo server', 'Not checkable']],
        [SERVER_TITLE, SERVER_TITLE]]);
    s = await mounted(browser, Object.assign({}, offOutside, { width: 390 }));
    check('polish two sides, narrow, L1: Matomo\'s lines and the website\'s server line only Not checkable, the cause in the tooltips',
        [s.listShown, s.listTitles], [['Interface Not checkable 100%', 'Tracker endpoint Not checkable 100%', 'JavaScript tracker Not checkable 100%',
            'www.example.com 118 ms from outside Not checkable 97.92% from the Matomo server'], [SERVER_TITLE, SERVER_TITLE, SERVER_TITLE, null, SERVER_TITLE]]);
    // guards (as before): causes that differ within a group, a general cause
    s = await mounted(browser, scenario({ status: { 0: matomoTargets(), 1: [off[1][0], nc(IDN, 'https://日本.example/', 'needs_intl')] },
        config: { internetOff: true } }));
    check('polish guard: two causes in one group, no detail, each cell keeps its own, no tooltip',
        [texts(s)[0], s.rows.slice(3).map((r) => r[2]), s.cellTitles.slice(3)],
        ['This website: ' + NC, [OFF_TITLE, 'Not checkable: needs PHP intl'], [null, null]]);
    s = await mounted(browser, scenario({ status: { 0: matomoTargets(), 1: [nc(WEB, 'https://www.example.com/', 'php_disabled'),
        nc('web:intranet.example.com', 'https://intranet.example.com/', null)] } }));
    check('polish guard: a named cause next to a general one, each cell its own', [s.rows.slice(3).map((r) => r[2]), s.cellTitles.slice(3)],
        [[NC, 'Not checkable: PHP functions disabled'], [null, null]]);
    s = await mounted(browser, scenario({ status: generic }));
    check('polish guard: a general cause, the cell as before, no tooltip', [s.rows[3][2], s.cellTitles[3]], [NC, null]);

    // P4: on a past day the current state stays inside the muted Now line; the count line and the internet and PHP
    // lines show today only
    const PAST = '2026-11-25';
    s = await mounted(browser, scenario({ date: PAST, status: php, disabledPhpFunctions: ['curl_exec'] }));
    check('P4 a past day, the website not checkable: Matomo reachable, the count', s.lines[1], { cls: 'is-now', muted: true,
        text: 'Now: Matomo reachable, 1 address not checkable, checked 5 minutes ago' });
    check('P4 a past day: no count line, no PHP line', [s.nc, s.php], [null, []]);
    s = await mounted(browser, scenario({ date: PAST, status: generic }));
    check('P4 a past day, a general cause: the same Now line, no count line', [s.lines[1].text, s.nc],
        ['Now: Matomo reachable, 1 address not checkable, checked 5 minutes ago', null]);
    s = await mounted(browser, scenario({ date: PAST, status: intl }));
    check('P4 a past day, every group reachable: Reachable and the count', s.lines[1].text, 'Now: Reachable, 1 address not checkable, checked 5 minutes ago');
    const two = { 0: matomoTargets(), 1: [nc(WEB, 'https://www.example.com/', null), nc('web:b', 'https://b.example.com/', null)] };
    s = await mounted(browser, scenario({ date: PAST, status: two }));
    check('P4 a past day, two addresses: counted', s.lines[1].text, 'Now: Matomo reachable, 2 addresses not checkable, checked 5 minutes ago');
    s = await mounted(browser, scenario({ date: PAST, status: off, config: { internetOff: true } }));
    check('P4 a past day, internet off: the state with its cause, no count, no internet line', [s.lines[1].text, s.nc, s.internet],
        ['Now: ' + NC + ' ' + CAUSE_OFF, null, []]);
    s = await mounted(browser, scenario({ date: PAST, status: off, config: Object.assign({ internetOff: true }, VIEWER) }));
    check('P4 a past day, internet off, a viewer: the neutral cause', s.lines[1].text, 'Now: ' + NC + ' (checks switched off)');
    s = await mounted(browser, scenario({ status: php, disabledPhpFunctions: ['curl_exec'] }));
    check('P4 today: the count line and the PHP line stay', [s.nc, s.php.length], ['1 address cannot be checked from this server and does not count as an outage.', 2]);
    s = await mounted(browser, scenario({ status: off, config: { internetOff: true } }));
    check('P4 today: the internet line stays', s.internet.length, 2);

    // L9: the target panel says why it finds nothing while Matomo's internet features are off
    s = await mounted(browser, scenario({ status: off, config: { internetOff: true } }), 'panel');
    check('L9 the panel, a super user: the internet line', [s.panelOpen, s.panelNotice],
        [true, 'The Matomo server sends no checks: Matomo\'s internet features are switched off ([General] enable_internet_features = 0).']);
    s = await mounted(browser, scenario({ status: off, config: Object.assign({ internetOff: true }, ADMIN) }), 'panel');
    check('L9 the panel, a website admin: the neutral line', [s.panelOpen, s.panelNotice], [true, 'The checks are switched off on this Matomo server.']);
    s = await mounted(browser, scenario({}), 'panel');
    check('L9 guard: internet on, no notice in the panel', [s.panelOpen, s.panelNotice], [true, null]);
    // B2 (quick UI review of 5.7.0): the delete confirm puts Cancel first and gives it the focus
    s = await mounted(browser, scenario({ targets: { targets: [{ targetKey: 'web:1', kind: 'web', url: 'https://shop.example/',
        urlSource: 'manual', enabled: true, lastCheckedAt: null }], suggestions: [] } }), 'panelDelete');
    check('B2 the delete confirm: Cancel first and focused, Enter never deletes', [s.confirmButtons, s.focused],
        [['Cancel', 'Remove'], 'Cancel']);
    // W5 (quick UI review of 5.7.0): the panel's list could not be loaded: it says so of the addresses, and nothing is added
    // to a list nobody saw
    s = await mounted(browser, scenario({ fail: ['getTargets'] }), 'panel');
    check('W5 the panel\'s list failed: named, no add form', [s.panelFailed, s.panelAdd], ['The addresses could not be loaded.', false]);
    s = await mounted(browser, scenario({}), 'panel');
    check('W5 guard: the list loaded, the add form is there', [s.panelFailed, s.panelAdd], [null, true]);

    // P2, L6, L8: the admin page
    const site = (idSite, name, counts) => Object.assign({ idSite, name, timezone: 'UTC', targets: 1, off: 0, up: 0, down: 0,
        notCheckable: 0, stale: 0, lastCheckedAt: CHECKED, certificateDaysLeft: null, certificateLevel: null, containersDown: [] }, counts);
    const up = [site(0, 'Matomo', { targets: 3, up: 3 }), site(1, 'Shop', { up: 1 })];
    const all = { disabledPhpFunctions: ['curl_exec'], internetOff: true, httpsRedirect: true };
    s = await admin(browser, { overview: up });
    check('540 admin guard: no server rows, the cron row as before', [s.checksLists, s.serverOrder, s.cronRow],
        [1, [], ['is-ok', 'icon-ok', ['The checks run every minute (system cron).']]]);
    s = await admin(browser, { overview: up, config: all });
    check('P2 the server rows in one list, the PHP row first', [s.checksLists, s.serverOrder], [2, ['php', 'internet', 'https']]);
    check('P2 the config lines as chips with Copy', s.chips, [['internet', 'checkWithInternetFeaturesOff = 1', 'Copy'],
        ['https', 'assume_secure_protocol = 1', 'Copy']]);
    check('L6 the tracker address field named and linked to the settings', s.httpsLink,
        ['Tracker address', '?module=CoreAdminHome&action=generalSettings#/FeinwerkUptimeMonitor']);
    check('L8 while nothing is sent, the cron row is neutral and says so', s.cronRow, ['is-info', 'icon-info',
        ['The checks run every minute (system cron).', 'While Matomo\'s internet features are switched off, the checks send nothing.']]);
    s = await admin(browser, { overview: up, config: all }, 'copy:internet');
    check('P2 Copy copies the one line, and only its chip says Copied', [s.copiedText, s.copyButtons],
        ['checkWithInternetFeaturesOff = 1', ['Copied', 'Copy']]);
    s = await admin(browser, { overview: up, config: { httpsRedirect: true } }, 'copy:https');
    check('P2 the https chip copies its line, never a section header', [s.serverOrder, s.copiedText], [['https'], 'assume_secure_protocol = 1']);
    s = await admin(browser, { overview: up, config: { internetOff: true, cron: { active: false, intervalSeconds: 0 } } });
    check('L8 without a cron: the warning stays, with the same line', [s.cronRow[0], s.cronRow[2].slice(-1)],
        ['is-warn', ['While Matomo\'s internet features are switched off, the checks send nothing.']]);
    s = await admin(browser, { overview: up, config: { internetOff: true } }, 'panel');
    check('L9 the admin page\'s panel: the internet line', s.panelNotice,
        'The Matomo server sends no checks: Matomo\'s internet features are switched off ([General] enable_internet_features = 0).');
}

/** Review of the 5.4.0 fixes: the strip around a clock change */
async function fixes540(browser) {
    const BERLIN = { timezone: 'Europe/Berlin' };
    const hours = (from, count) => Array.from({ length: count }, (x, i) => new Date(Date.parse(from) + i * 3600000).toISOString().replace('.000Z', 'Z'));
    const days = (from, rest) => [from].concat(rest);
    const last = (s) => s.stripTexts.map((cells) => cells[cells.length - 1]);

    // SHOULD 1: Sunday, the last cell of Matomo's week, has 23 hours (29 March) or 25 (25 October) in Berlin; the cell's
    // measured share and the strip's follow the API's end, not 24 hours
    const spring = { grain: 'day', end: '2026-03-29T22:00:00Z', starts: days('2026-03-22T23:00:00Z', ['2026-03-23T23:00:00Z', '2026-03-24T23:00:00Z',
        '2026-03-25T23:00:00Z', '2026-03-26T23:00:00Z', '2026-03-27T23:00:00Z', '2026-03-28T23:00:00Z']) };
    let s = await mounted(browser, scenario({ period: 'week', date: '2026-03-23', config: BERLIN, cellsAt: spring }));
    check('SHOULD 1 the week of 23 to 29 March in Berlin: the 23 h Sunday fully measured', last(s),
        Array(2).fill('Mar 29: uptime 100%, measured 100% of the time'));
    check('SHOULD 1 the week of 23 to 29 March: the strips measured all of it', s.stripMeasured, Array(2).fill('measured 100% of the time'));
    const fall = { grain: 'day', end: '2026-10-25T23:00:00Z', gap: 3600, starts: days('2026-10-18T22:00:00Z', ['2026-10-19T22:00:00Z',
        '2026-10-20T22:00:00Z', '2026-10-21T22:00:00Z', '2026-10-22T22:00:00Z', '2026-10-23T22:00:00Z', '2026-10-24T22:00:00Z']) };
    s = await mounted(browser, scenario({ period: 'week', date: '2026-10-19', config: BERLIN, cellsAt: fall }));
    check('SHOULD 1 the week of 19 to 25 October in Berlin: the 25 h Sunday with an hour not measured', last(s),
        Array(2).fill('Oct 25: uptime 100%, measured 96% of the time'));
    check('SHOULD 1 the week of 19 to 25 October: the strips miss that hour', s.stripMeasured, Array(2).fill('measured 99% of the time'));

    // NIT 3: on a fall-back day the repeated hour names the zone in its tooltip, for screen readers and on the axis;
    // the other hours and a spring-forward day as before
    s = await mounted(browser, scenario({ date: '2026-10-25', config: BERLIN, cellsAt: { grain: 'hour', end: '2026-10-25T23:00:00Z',
        starts: hours('2026-10-24T22:00:00Z', 25) } }));
    check('NIT 3 Berlin, 25 October: 25 cells, the two 2:00 AM named by their zone', s.stripTexts.map((cells) => [cells.length].concat(cells.slice(1, 5))),
        Array(2).fill([25, '1:00 AM: uptime 100%, measured 100% of the time', '2:00 AM GMT+2: uptime 100%, measured 100% of the time',
            '2:00 AM GMT+1: uptime 100%, measured 100% of the time', '3:00 AM: uptime 100%, measured 100% of the time']));
    // NIT 4 (L8 review of 5.7.0): one axis with the marks under the last strip; on the 25 hour day 6, 12 and 18 o'clock once
    check('NIT 3 Berlin, 25 October: one axis, its marks at the local hours', s.stripAxes, [['12:00 AM', '6:00 AM', '12:00 PM', '6:00 PM', '11:00 PM']]);
    s = await mounted(browser, scenario({ date: '2026-03-29', config: BERLIN, cellsAt: { grain: 'hour', end: '2026-03-29T22:00:00Z',
        starts: hours('2026-03-28T23:00:00Z', 23) } }));
    check('NIT 3 guard Berlin, 29 March: 23 cells, no zone named', s.stripTexts.map((cells) => [cells.length].concat(cells.slice(1, 3))),
        Array(2).fill([23, '1:00 AM: uptime 100%, measured 100% of the time', '3:00 AM: uptime 100%, measured 100% of the time']));
    s = await mounted(browser, scenario({ date: '2026-11-01', config: { timezone: 'America/New_York' }, cellsAt: { grain: 'hour',
        end: '2026-11-02T05:00:00Z', starts: hours('2026-11-01T04:00:00Z', 25) } }));
    check('NIT 3 New York, 1 November: the two 1:00 AM named EDT and EST', s.stripTexts[1].slice(1, 3).map((t) => t.split(':').slice(0, 2).join(':')),
        ['1:00 AM EDT', '1:00 AM EST']);
}

/**
 * Last fixes before 5.4.0 (quick UI review): R1 a past day's address without measurements, Q1 an outage of one failed
 * check that the checks stopping ended there, L1 the server's cause once with results from outside, L2 the page's
 * opt-in line as the admin page's chip, L3 each Copy named and "Copied" announced, L4 the wording.
 */
async function final540(browser) {
    const ACTIVE = { active: true, name: 'Outside checks', reachedAt: '2026-11-26T09:58:00Z', settingsUrl: null, alerts: false };
    const PAST = '2026-11-25';
    const matomoUp = ['ui', 'tracker', 'js'].map((k) => uptimeRow(k, k, 100));
    const texts = (s) => s.lines.map((l) => l.text);
    const first = (title) => (title === null ? null : title.split('\n')[0]);

    // R1: on a past day an address without measurements reads "Not measured" in its Uptime cell and the narrow list, as
    // the two-sided cells do; a screen without any figure keeps no Uptime column (D4) and says nothing of it
    let s = await mounted(browser, scenario({ date: PAST, uptime: { 0: matomoUp, 1: [] } }));
    check('R1 a past day, an address without measurements: Not measured in its Uptime cell, the others their figure',
        s.rows.map((r) => r[2]), ['100%', '100%', '100%', 'Not measured']);
    s = await mounted(browser, scenario({ date: PAST, width: 390, uptime: { 0: matomoUp, 1: [] } }));
    check('R1 narrow: Not measured in the address\'s line', s.narrow.slice(-1), [['is-none', 'www.example.com Uptime: Not measured']]);
    check('R1 narrow: the measured lines as before', s.narrow[0], ['is-up', 'Interface Uptime: 100%']);
    s = await mounted(browser, scenario({ date: PAST, uptime: { 0: [], 1: [] } }));
    check('R1 guard: no figure on the screen, no Uptime column (D4) and no Not measured', [s.heads,
        s.rows.filter((r) => r.indexOf('Not measured') >= 0).length], [['Address', 'Certificate'], 0]);
    s = await mounted(browser, scenario({ date: PAST, width: 390, uptime: { 0: [], 1: [] } }));
    check('R1 guard narrow: no Not measured either', s.narrow.filter((n) => /Not measured/.test(n[1])).length, 0);
    s = await mounted(browser, scenario({ uptime: { 0: matomoUp, 1: [] } }));
    check('R1 guard today: an address without a figure yet leaves its cell empty', s.rows[3][3], '');

    // Q1: the checks stopped sending after one failed check, so the outage ended at that check (0 seconds); the day
    // still counts it, as the strip shows the failed check
    const blip = [{ idSite: 1, targetKey: WEB, kind: 'web', start: '2026-11-25T10:05:00Z', end: '2026-11-25T10:05:00Z', detail: 'HTTP 502',
        cause: 'http_status' }];
    s = await mounted(browser, scenario({ date: PAST, incidents: blip }));
    check('Q1 a past day: an outage of one failed check counts', [s.lines[0].text.indexOf('Nov 25: 1 outage, 1 min'), s.outages.length], [0, 1]);
    s = await mounted(browser, scenario({ date: PAST, incidents: [{ idSite: 1, targetKey: WEB, kind: 'web', start: '2026-11-24T23:00:00Z',
        end: '2026-11-25T00:00:00Z' }] }));
    check('Q1 guard: an outage that only touches the day stays out', [s.lines[0].text, s.outages.length], ['Nov 25: no outage', 0]);

    // L1: results from outside, Matomo's internet features off. The outside reaches the website and the container, so
    // the answer is "Everything reachable"; the count line names the one cause once, Matomo's cells say "Not checkable
    // from the Matomo server" and the sub-rows "Not checkable", the cause in their tooltips
    const CAUSE = 'Matomo\'s internet features off';
    const off = (key, kind, url, extra) => target(key, kind, url, 'not_checkable', Object.assign({ error: null, note: 'internet_off' }, extra));
    const CONTAINER = 'ctr:Ab12Cd34';
    const reached = (config, width) => scenario({
        width: width || 1000,
        status: { 0: ['ui', 'tracker', 'js'].map((k) => off(k, k, MATOMO_URL + k)),
            1: [off(WEB, 'web', 'https://www.example.com/', { outside: 'up' }),
                off(CONTAINER, 'container', 'https://matomo.example.org/js/container_Ab12Cd34.js', { outside: 'up' })] },
        config: Object.assign({ internetOff: true, external: ACTIVE }, config || {}),
    });
    // tooltips as written: the server's name with a no-break space (W8)
    const SERVER_CAUSE = 'Not checkable from the Matomo\u00a0server: ' + CAUSE;
    s = await mounted(browser, reached());
    check('L1 the answer: everything reachable', texts(s), ['Everything reachable checked 5 minutes ago']);
    check('L1 the count line names the cause once', s.nc,
        '3 addresses cannot be checked from the Matomo server (' + CAUSE + ') and do not count as outages.');
    check('L1 Matomo\'s cells: Not checkable from the Matomo server, the cause in the tooltip',
        [s.rows.slice(0, 3).map((r) => r[2]), s.cellTitles.slice(0, 3).map(first)], [Array(3).fill('Not checkable from the Matomo server'),
            Array(3).fill(SERVER_CAUSE)]);
    check('L1 the sub-rows: the server only Not checkable, the cause in the tooltip',
        [s.subRows.map((r) => r.slice(0, 2)), s.subTitles.map(first)],
        [[['Outside', '118 ms'], ['Matomo server', 'Not checkable'], ['Outside', '118 ms'], ['Matomo server', 'Not checkable']],
            Array(4).fill(SERVER_CAUSE)]);
    check('L1 the internet line stays', s.internet[0], 'The Matomo server sends no checks: Matomo\'s internet features are switched off ([General] enable_internet_features = 0).');
    s = await mounted(browser, reached({}, 390));
    check('L1 narrow: the same words, the cause in the tooltips', [s.listShown, s.listTitles],
        [['Interface Not checkable from the Matomo server 100%', 'Tracker endpoint Not checkable from the Matomo server 100%',
            'JavaScript tracker Not checkable from the Matomo server 100%',
            'Tag Manager container Ab12Cd34 118 ms from outside Not checkable from the Matomo server',
            'www.example.com 118 ms from outside Not checkable 97.92% from the Matomo server'],
        [SERVER_CAUSE, SERVER_CAUSE, SERVER_CAUSE, null, SERVER_CAUSE, null, SERVER_CAUSE]]);
    s = await mounted(browser, reached({ variant: 'matomo' }, 300));
    check('L1 the Matomo widget: the count line with the cause, the lines without it', [s.nc, s.listShown],
        ['3 addresses cannot be checked from the Matomo server (' + CAUSE + ') and do not count as outages.',
            ['Interface Not checkable from the Matomo server 100%', 'Tracker endpoint Not checkable from the Matomo server 100%',
                'JavaScript tracker Not checkable from the Matomo server 100%', 'Tag Manager container Ab12Cd34 118 ms from outside']]);
    check('L1 the Matomo widget: the cause in the server\'s tooltips, none on the line from outside (D3)', s.listTitles,
        [SERVER_CAUSE, SERVER_CAUSE, SERVER_CAUSE, null]);
    s = await mounted(browser, reached({ isSuperUser: false }));
    check('L1 a website admin: the neutral cause in the count line', s.nc,
        '3 addresses cannot be checked from the Matomo server (checks switched off) and do not count as outages.');
    // the answer line names the cause (Matomo without results from outside, no container: the common case): it is the
    // one place; the count line does not repeat it, the website's cells leave it out, also an address the outside has
    // no answer for (one line: "Not checkable from the Matomo server"). Guards: causes that differ; one side only (P3
    // keeps the cell's cause)
    s = await mounted(browser, scenario({ status: { 0: ['ui', 'tracker', 'js'].map((k) => off(k, k, MATOMO_URL + k)),
        1: [off(WEB, 'web', 'https://www.example.com/', { outside: 'up' })] }, config: { internetOff: true, external: ACTIVE } }));
    check('L1 the answer line names it: the count line not again, the sub-row only Not checkable',
        [texts(s)[0], s.nc, s.subRows.map((r) => r.slice(0, 2))], ['Matomo: Not checkable from the Matomo server (' + CAUSE + ')',
            '3 addresses cannot be checked from the Matomo server and do not count as outages.',
            [['Outside', '118 ms'], ['Matomo server', 'Not checkable']]]);
    s = await mounted(browser, scenario({ status: { 0: ['ui', 'tracker', 'js'].map((k) => off(k, k, MATOMO_URL + k)),
        1: [off(WEB, 'web', 'https://www.example.com/', { outside: 'up' }), off('web:a', 'web', 'https://a.example.com/', { outside: 'up' }),
            off('web:b', 'web', 'https://b.example.com/', { outside: 'up' }), off('web:c', 'web', 'https://c.example.com/')] },
    config: { internetOff: true, external: ACTIVE } }));
    const shownTexts = [].concat(s.rows.map((r) => r.join(' ')), s.subRows.map((r) => r.join(' ')));
    check('L1 the answer line names it: once on the screen, the count line not again, no cell repeats it',
        [texts(s).filter((t) => t.indexOf(CAUSE) >= 0).length, shownTexts.filter((t) => t.indexOf(CAUSE) >= 0).length, s.nc],
        [1, 0, '4 addresses cannot be checked from the Matomo server and do not count as outages.']);
    check('L1 the answer line names it: the website\'s server sub-rows Not checkable, its one-line cell names the server',
        [s.subRows.map((r) => r[1]).filter((t, i) => i % 2 === 1), s.rows.find((r) => /c\.example/.test(r[1]))[2],
            s.subTitles.map(first).filter((t, i) => i % 2 === 1)],
        [Array(3).fill('Not checkable'), 'Not checkable from the Matomo server', Array(3).fill(SERVER_CAUSE)]);
    const nc = (key, url, note, extra) => target(key, key, url, 'not_checkable', Object.assign({ error: note ? null : 'connect', note }, extra));
    s = await mounted(browser, scenario({ status: { 0: [nc('ui', MATOMO_URL + 'ui', 'php_disabled'), nc('tracker', MATOMO_URL + 'tracker', null),
        nc('js', MATOMO_URL + 'js', 'php_disabled')], 1: [target(WEB, 'web', 'https://www.example.com/', 'up', { outside: 'up' })] },
    config: { external: ACTIVE } }));
    check('L1 guard: causes that differ, the count line without a cause, each cell its own', [s.nc, s.rows.slice(0, 3).map((r) => r[2])],
        ['3 addresses cannot be checked from the Matomo server and do not count as outages. Why? Allow private addresses',
            ['Not checkable from the Matomo server: PHP functions disabled', 'Not checkable from the Matomo server',
                'Not checkable from the Matomo server: PHP functions disabled']]);
    const IDN = 'web:xn';
    s = await mounted(browser, scenario({ status: { 0: matomoTargets(), 1: [target(WEB, 'web', 'https://www.example.com/', 'up'),
        target(IDN, 'web', 'https://日本.example/', 'not_checkable', { error: null, note: 'needs_intl' })] } }));
    check('L1 guard: one side only, the cell keeps its cause (P3), the count line as before', [s.rows.find((r) => /日/.test(r[1]))[2], s.nc],
        ['Not checkable: needs PHP intl', '1 address cannot be checked from this server and does not count as an outage. Why?']);

    // L2: the page's opt-in line is the admin page's chip, for super users on the page only; L3 its Copy has its own
    // name and a polite region says Copied
    const allOff = { 0: ['ui', 'tracker', 'js'].map((k) => off(k, k, MATOMO_URL + k)), 1: [off(WEB, 'web', 'https://www.example.com/')] };
    s = await mounted(browser, scenario({ status: allOff, config: { internetOff: true } }));
    check('L2 the page: the hint ends with the line, then the chip', [s.internet, s.pageChips], [[
        'The Matomo server sends no checks: Matomo\'s internet features are switched off ([General] enable_internet_features = 0).',
        'For the server administrator: switch Matomo\'s internet features on, or let only these checks send requests while Matomo\'s other '
            + 'internet features stay off. For that, add this line to the section [FeinwerkUptimeMonitor] in config/config.ini.php (create the '
            + 'section if it is missing):'],
    [['checkWithInternetFeaturesOff = 1', 'Copy', 'Copy checkWithInternetFeaturesOff = 1']]]);
    check('L3 the page: an empty polite region before the click', s.pageLive, [['polite', '']]);
    s = await mounted(browser, scenario({ status: allOff, config: { internetOff: true } }), 'copy');
    check('L3 the page: Copy copies the line, its button and the region say Copied', [s.copiedText, (s.pageChips[0] || [])[1], s.pageLive],
        ['checkWithInternetFeaturesOff = 1', 'Copied', [['polite', 'Copied']]]);
    s = await mounted(browser, scenario({ status: allOff, config: { internetOff: true, isSuperUser: false } }));
    check('L2 guard: a website admin gets no chip', [s.internet.length, s.pageChips], [1, []]);
    s = await mounted(browser, scenario({ width: 300, status: allOff, config: { internetOff: true, variant: 'site' } }));
    check('L2 guard: no chip in a widget', s.pageChips, []);

    // L3 on the admin page: three chips, three names; Copied for the clicked one, announced again on a second click
    const site = (idSite, name, counts) => Object.assign({ idSite, name, timezone: 'UTC', targets: 1, off: 0, up: 0, down: 0,
        notCheckable: 0, stale: 0, lastCheckedAt: CHECKED, certificateDaysLeft: null, certificateLevel: null, containersDown: [] }, counts);
    const up = [site(0, 'Matomo', { targets: 3, up: 3 }), site(1, 'Shop', { up: 1 })];
    const every = { internetOff: true, httpsRedirect: true, cron: { active: false, intervalSeconds: 0 } };
    s = await admin(browser, { overview: up, config: every });
    check('L3 the admin page: each Copy named with its line', s.copyNames,
        ['Copy checkWithInternetFeaturesOff = 1', 'Copy assume_secure_protocol = 1', 'Copy * * * * * php console']);
    check('L3 the admin page: an empty polite region per chip before a click', s.copyLive, Array(3).fill(['polite', '']));
    s = await admin(browser, { overview: up, config: every }, 'copy:https');
    check('L3 the admin page: Copied for the https line only, announced', [s.copiedText, s.copyButtons, s.copyLive],
        ['assume_secure_protocol = 1', ['Copy', 'Copied', 'Copy'], [['polite', ''], ['polite', 'Copied'], ['polite', '']]]);
    s = await admin(browser, { overview: up, config: every }, 'copy2:internet');
    const seen = s.liveSeen || [];
    check('L3 a second click announces Copied again', [seen.slice(-1), seen.indexOf('') >= 0], [['Copied'], true]);

    // L4: the short cause a phrase as in the other languages; the cron hint in the server administrator's voice
    s = await mounted(browser, scenario({ status: allOff, config: { internetOff: true } }));
    check('L4 the short cause', texts(s)[0], 'Matomo: Not checkable from this server (' + CAUSE + ')');
    s = await admin(browser, { overview: up, config: { cron: { active: false, intervalSeconds: 0 } } });
    check('L4 the cron hint for the server administrator', s.cronRow[2][0], 'Without a cron of its own, the checks run at most '
        + 'hourly, with Matomo\'s scheduled tasks, and alerts can come two hours late or more. For the server administrator: for checks every minute, add this line to '
        + 'the cron of the Matomo server (as the user that runs Matomo\'s other cron jobs).');
}

/** a dashboard of frames as Matomo builds them; the apps mount into their .widgetContent */
const DASHBOARD = (ids) => '<div id="dashboardWidgetsArea"><div class="col">' + ids.map((id) => '<div class="sortable" widgetId="'
    + id + '"><div class="widget"><div class="widgetTop"></div><div class="widgetContent"></div></div></div>').join('')
    + '</div></div>';
const SMALL = 'widgetFeinwerkUptimeMonitorgetSiteStatusforceView1viewDataTableplugin';
const BIG = 'widgetFeinwerkUptimeMonitorgetUptimePageforceView1';
const PRO = 'widgetFeinwerkUptimeMonitorProgetOutsideChecks';

async function cronHints(browser) {
    // super users read one muted line under the answer while no system cron runs the checks, with the link to
    // Administration > Diagnostic > Uptime Monitor, where the cron line is to copy
    const NO_CRON = { cron: { active: false, intervalSeconds: null } };
    const HINT = 'The checks run at most hourly. For the server administrator: set up a cron for checks every minute.';
    const STALE = 'Some addresses have no recent check, likely because no cron runs the checks every minute. For the server administrator:'
        + ' set up a cron for checks every minute.';
    const ADMIN = '?module=FeinwerkUptimeMonitor&action=admin&idSite=1&period=day&date=today';
    let s = await mounted(browser, scenario({ config: NO_CRON }));
    check('cron hint: one muted line under the answer', s.cronNote, HINT);
    check('cron hint: its link goes to the cron row of the admin page', s.cronLink, ['set up a cron for checks every minute', ADMIN + '#/fwum-cron']);
    check('cron hint: a note right after the answer, no warning, no alert', s.cronPlace, ['P', 'fwum-note fwum-cron-note', 'fwum-answer', null]);
    check('cron hint: the answer stays as it was', s.lines.map((l) => l.text), ['Everything reachable checked 5 minutes ago']);
    s = await mounted(browser, scenario({ width: 390, config: NO_CRON }));
    check('cron hint: on a phone too', s.cronNote, HINT);

    // gaps: an address without a recent check names the missing cron as the likely reason, for either group
    const staleSite = { 0: matomoTargets(), 1: [target(WEB, 'web', 'https://www.example.com/', 'up', { days: 41, stale: true })] };
    s = await mounted(browser, scenario({ status: staleSite, config: NO_CRON }));
    check('cron hint: with gaps it names the missing cron', s.cronNote, STALE);
    check('cron hint: with gaps the same link', s.cronLink, ['set up a cron for checks every minute', ADMIN + '#/fwum-cron']);
    const staleMatomo = { 0: ['ui', 'tracker', 'js'].map((k) => target(k, k, MATOMO_URL + k, 'up', { days: 63, stale: k === 'js' })),
        1: [target(WEB, 'web', 'https://www.example.com/', 'up', { days: 41 })] };
    s = await mounted(browser, scenario({ status: staleMatomo, config: NO_CRON }));
    check('cron hint: a gap in Matomo\'s group counts too', s.cronNote, STALE);

    // nothing while a cron runs the checks, for other users, in widgets and embeds, while nothing is sent, on a past day
    s = await mounted(browser, scenario({ config: { cron: { active: true, intervalSeconds: 60 } } }));
    check('cron hint: none while a system cron runs the checks', s.cronNote, null);
    s = await mounted(browser, scenario({ status: staleSite, config: { cron: { active: true, intervalSeconds: 60 } } }));
    check('cron hint: none with gaps while a cron runs', s.cronNote, null);
    s = await mounted(browser, scenario({ config: { cron: null } }));
    check('cron hint: none without the server\'s cron state', s.cronNote, null);
    s = await mounted(browser, scenario({ config: Object.assign({ isSuperUser: false }, NO_CRON) }));
    check('cron hint: none for a website admin', s.cronNote, null);
    s = await mounted(browser, scenario({ config: Object.assign({ isSuperUser: false, isAdmin: false }, NO_CRON) }));
    check('cron hint: none for a viewer', s.cronNote, null);
    for (const variant of ['site', 'matomo']) {
        s = await mounted(browser, scenario({ width: 380, config: Object.assign({ variant }, NO_CRON) }));
        check('cron hint: none in the widget ' + variant, s.cronNote, null);
    }
    s = await mounted(browser, scenario({ config: Object.assign({ inWidget: true }, NO_CRON) }));
    check('cron hint: none for the page on a dashboard', s.cronNote, null);
    s = await mounted(browser, scenario({ config: Object.assign({ embedded: true, inWidget: true }, NO_CRON) }));
    check('cron hint: none in an embed', s.cronNote, null);
    s = await mounted(browser, scenario({ config: Object.assign({ internetOff: true }, NO_CRON) }));
    check('cron hint: none while Matomo\'s internet features are off (that line explains)', [s.cronNote, s.internet.length > 0], [null, true]);
    s = await mounted(browser, scenario({ date: '2026-11-25', config: NO_CRON }));
    check('cron hint: none on a past day (a current-state note)', s.cronNote, null);
    s = await mounted(browser, scenario({ status: { 0: [], 1: [target(WEB, 'web', 'https://www.example.com/', 'up', { unchecked: true })] },
        config: NO_CRON }));
    check('cron hint: none before the first check (no answer yet)', [s.cronNote, !!s.empty], [null, true]);
}

/**
 * Tracker processing time by the hour: the row under the strips, its grid, its scale, its texts, the key figure, and
 * what stays as it was.
 */
async function trackerHours(browser) {
    const ACTIVE = { active: true, name: 'Outside checks', reachedAt: '2026-11-26T09:58:00Z', settingsUrl: null };
    const iso = (ms) => new Date(ms).toISOString().replace('.000Z', 'Z');
    const point = (time, p50, p95, max, samples, source) => ({ time, source: source || 'local', samples: samples === undefined ? 12 : samples,
        p50Ms: p50, p95Ms: p95 === undefined ? p50 : p95, maxMs: max === undefined ? (p95 === undefined ? p50 : p95) : max, uptimePercent: null });
    /** points of consecutive hours; undefined: no row for that hour */
    const hourly = (from, values, p95) => values.map((v, i) => (v === undefined ? null
        : point(iso(Date.parse(from) + i * 3600000), v, v === null ? null : (p95 ? p95(v) : 2 * v)))).filter((v) => v);
    const daily = (from, values) => values.map((v, i) => (v === undefined ? null : point(iso(Date.parse(from) + i * 86400000), v, 2 * v)))
        .filter((v) => v);
    const starts = (from, count, step) => Array.from({ length: count }, (x, i) => iso(Date.parse(from) + i * step));
    const TODAY = '2026-11-26T00:00:00Z';
    const DAY_VALUES = [40, 42, 38, 45, 50, undefined, null, 30, 60, 48];
    const LAST_HOUR = { samples: 31, p50Ms: 43, p95Ms: 90, maxMs: 200, from: '2026-11-26T09:00:00Z', to: NOW };
    const day = (extra) => scenario(Object.assign({ processing: LAST_HOUR, series: { processing: hourly(TODAY, DAY_VALUES) } }, extra));

    // the row of today: the strips' 24 cells, the hours up to now
    let s = await mounted(browser, day());
    const t = s.tracker || { states: [], bars: [], texts: [], axis: [], tabStops: [] };
    check('tracker row: its name', t.name, 'Tracker processing time');
    check('tracker row: its list\'s name for screen readers', t.label, 'Tracker processing time per hour (median)');
    check('tracker row: the strips\' 24 cells', [t.times, s.stripCells.map((c) => c.length)], [24, [24, 24, 24]]);
    check('tracker row: the hours after now are future, as in the strips', [t.states.slice(8, 12), t.next], [['none', 'none', 'future', 'future'], 10]);
    check('tracker row: it comes last, before the legend', t.last, 'fwum-legend');
    check('tracker row: median relative to the highest, 95 % above it in its own band',
        t.bars.slice(0, 11), ['46.7%, p95 max(2px, 82.5%)', '49%, p95 max(2px, 84.6%)', '44.3%, p95 max(2px, 80.2%)', '52.5%, p95 max(2px, 87.5%)',
            '58.3%, p95 max(2px, 92.1%)', '', '', '35%, p95 max(2px, 70%)', '70%, p95 max(2px, 100%)', '56%, p95 max(2px, 90.3%)', '']);
    check('tracker row: no tracking, bulk requests only, the future: empty, never zero', [5, 6, 10, 23].map((i) => t.bars[i]), ['', '', '', '']);
    check('tracker row: each cell\'s text', [0, 5, 6, 8, 10].map((i) => t.texts[i]), [
        '12:00 AM to 1:00 AM: median 40 ms, 95% up to 80 ms, maximum 80 ms, 12 requests measured',
        '5:00 AM to 6:00 AM: no request measured', '6:00 AM to 7:00 AM: no request measured',
        '8:00 AM to 9:00 AM: median 60 ms, 95% up to 120 ms, maximum 120 ms, 12 requests measured', '10:00 AM: not yet']);
    check('tracker row: the highest median is written above its bar', t.max, ['60 ms', '35.42%', 'true']);
    check('tracker row: the bars are hidden from screen readers, the texts are not', t.hiddenPlots, true);
    check('tracker row: its end, the median of the hours shown (nearest rank, as the server)', t.end,
        ['Tracker processing time:', '42 ms', 'median of the hours shown']);
    check('tracker row: one time axis, under the row', [t.axis, s.axes], [['12:00 AM', '6:00 AM', '12:00 PM', '6:00 PM', '11:00 PM'], 1]);
    check('tracker row: one tab stop, the newest hour', t.tabStops, [9]);
    check('tracker row: the legend names bar and mark', s.legend, ['Reachable', 'Partly reachable', 'Not reachable', 'Not measured',
        'Tracker median', '95% below the line']);
    check('tracker row: the key figure is the last hour\'s, without a sparkline', [s.figures[0], s.sparks],
        [['Tracker processing time', '43 ms', 'median of the last hour'], 0]);
    check('tracker row: one request, with the strip\'s grain', s.seriesRequests,
        [{ idSite: 0, period: 'day', date: 'today', targetKey: 'processing', timezoneOf: 1, grain: 'timeline' }]);
    check('tracker row: the strips as before', [s.strips, s.stripUptimes, s.stripNames.slice(0, 2)],
        [['Matomo', 'This website', 'Tracker processing time'], [['100%', false], ['100%', false], ['42 ms', true]],
            ['Matomo: uptime per hour', 'This website: uptime per hour']]);
    s = await mounted(browser, day({ series: { processing: [point('2026-11-26T09:00:00Z', 40, 40, 40, 1)] } }));
    check('tracker row: one request, in the singular', s.tracker && s.tracker.texts[9],
        '9:00 AM to 10:00 AM: median 40 ms, 95% up to 40 ms, maximum 40 ms, 1 request measured');
    check('tracker row: a single value fills the height, its mark on top', s.tracker && s.tracker.bars[9], '100%, p95 max(2px, 100%)');
    s = await mounted(browser, day({ series: { processing: hourly(TODAY, [1200, 40], (v) => v) } }));
    check('tracker row: grouped digits', s.tracker && [s.tracker.max[0], s.tracker.texts[0]],
        ['1,200 ms', '12:00 AM to 1:00 AM: median 1,200 ms, 95% up to 1,200 ms, maximum 1,200 ms, 12 requests measured']);

    // the scale: one slow hour goes through it, the others keep their height; zero and tiny values stay bars
    s = await mounted(browser, day({ series: { processing: hourly(TODAY, [40, 42, 38, 45, 50, 41, 39, 44, 2000, 48], (v) => (v === 2000 ? 3000 : v + 30)) } }));
    check('tracker scale: one slow hour, its bar goes on above a gap up to the top', s.tracker && s.tracker.bars[8],
        'calc(70% - 2px), 30%@70%, p95 max(2px, 100%)');
    check('tracker scale: the usual hours keep their height and the usual 95 % marks their places', s.tracker && s.tracker.bars.slice(0, 5),
        ['56%, p95 max(2px, 91.5%)', '58.8%, p95 max(2px, 93.3%)', '53.2%, p95 max(2px, 89.6%)', '63%, p95 max(2px, 95.9%)', '70%, p95 max(2px, 100%)']);
    check('tracker scale: the slow hour is the labelled one', s.tracker && s.tracker.max.slice(0, 2), ['2,000 ms', '35.42%']);
    s = await mounted(browser, day({ series: { processing: hourly(TODAY, [40, 42, 38, 45, 50, 41, 39, 44, 2000, 48], (v) => v) } }));
    check('tracker scale: one slow hour with every 95 % like its median: the band all the same', s.tracker && [s.tracker.bars[8], s.tracker.bars[4]],
        ['calc(70% - 2px), 30%@70%, p95 max(2px, 100%)', '70%, p95 max(2px, 70%)']);
    s = await mounted(browser, day({ series: { processing: hourly(TODAY, [40, 40, 40, 160, 40, 40], (v) => (v === 160 ? 200 : 100)) } }));
    check('tracker scale: a hour somewhat slower than usual stays below the top', s.tracker && s.tracker.bars[3].split(',').slice(0, 2).join(','),
        'calc(70% - 2px), 25.8%@70%');
    s = await mounted(browser, day({ series: { processing: hourly(TODAY, [0, 0, 1, 3], (v) => v) } }));
    check('tracker scale: 0 ms is a bar too, without a band when nothing lies above', s.tracker && s.tracker.bars.slice(0, 5),
        ['0%, p95 max(2px, 0%)', '0%, p95 max(2px, 0%)', '33.3%, p95 max(2px, 33.3%)', '100%, p95 max(2px, 100%)', '']);
    s = await mounted(browser, day({ series: { processing: hourly(TODAY, [0, 0, 0], () => 0) } }));
    check('tracker scale: only 0 ms', s.tracker && [s.tracker.bars.slice(0, 2), s.tracker.max[0], s.tracker.end[1]],
        [['0%, p95 max(2px, 0%)', '0%, p95 max(2px, 0%)'], '0 ms', '0 ms']);
    s = await mounted(browser, day({ series: { processing: hourly(TODAY, [2, 9, 2, 2], (v) => v) } }));
    check('tracker scale: a few milliseconds more are no slow hour', s.tracker && s.tracker.bars[1], '100%, p95 max(2px, 100%)');

    // the keyboard, as the strips: one tab stop, arrows, Home and End up to now, the tooltip, Escape
    {
        const { page, context } = await open(browser, false);
        try {
            await page.evaluate((data) => window.fwumMount(data), day());
            const at = () => page.evaluate(() => Array.from(document.querySelectorAll('.fwum-strips__row--tracker .fwum-strip__cell')).indexOf(document.activeElement));
            const tip = () => page.evaluate(() => { const e = document.querySelector('.fwum-strips__row--tracker .fwum-strip__tip');
                return e ? e.textContent.replace(/\s+/g, ' ') : null; });
            const there = await page.evaluate(() => { const e = document.querySelector('.fwum-strips__row--tracker .fwum-strip__cell[tabindex="0"]');
                if (e) { e.focus(); } return !!e; });
            const steps = [];
            if (there) {
                steps.push([await at(), await tip()]);
                for (const key of ['ArrowRight', 'ArrowLeft', 'Home', 'ArrowRight', 'End', 'Escape']) {
                    await page.keyboard.press(key);
                    steps.push([await at(), ((await tip()) || '').split(': ')[0] || null]);
                }
            }
            check('tracker row, keyboard: starts at the newest hour with its tooltip', steps[0],
                [9, '9:00 AM to 10:00 AM: median 48 ms, 95% up to 96 ms, maximum 96 ms, 12 requests measured']);
            check('tracker row, keyboard: never past now; left, Home, End, Escape', steps.slice(1).map((x) => x[0]), [9, 8, 0, 1, 9, 9]);
            check('tracker row, keyboard: the tooltip follows and Escape hides it', steps.slice(1).map((x) => x[1]),
                ['9:00 AM to 10:00 AM', '8:00 AM to 9:00 AM', '12:00 AM to 1:00 AM', '1:00 AM to 2:00 AM', '9:00 AM to 10:00 AM', null]);
        } finally {
            await context.close();
        }
    }

    // day cells: the stored values of the UTC days, in the cell that holds their noon
    const WEEK = { grain: 'day', end: '2026-11-30T00:00:00Z', starts: starts('2026-11-23T00:00:00Z', 7, 86400000) };
    s = await mounted(browser, day({ period: 'week', date: '2026-11-26', cellsAt: WEEK,
        series: { processing: daily('2026-11-23T00:00:00Z', [40, undefined, 50, 45]) } }));
    check('tracker days: a UTC website, the week up to today', s.tracker && [s.tracker.label, s.tracker.texts.slice(0, 5)],
        ['Tracker processing time per day (median)', ['Nov 23: median 40 ms, 95% up to 80 ms, maximum 80 ms, 12 requests measured',
            'Nov 24: no request measured', 'Nov 25: median 50 ms, 95% up to 100 ms, maximum 100 ms, 12 requests measured',
            'Nov 26: median 45 ms, 95% up to 90 ms, maximum 90 ms, 12 requests measured', 'Nov 27: not yet']]);
    check('tracker days: the row\'s end, the median of the days', s.tracker && s.tracker.end, ['Tracker processing time:', '45 ms', 'median of the days shown']);
    check('tracker days: bars in their columns', s.tracker && s.tracker.bars.map((b) => b.split(',')[0]), ['56%', '', '70%', '63%', '', '', '']);
    const SPRING = { grain: 'day', end: '2026-03-29T22:00:00Z', starts: starts('2026-03-22T23:00:00Z', 7, 86400000) };
    const FALL = { grain: 'day', end: '2026-10-25T23:00:00Z', starts: starts('2026-10-18T22:00:00Z', 7, 86400000) };
    const WEST = { grain: 'day', end: '2026-11-02T08:00:00Z', starts: starts('2026-10-26T07:00:00Z', 7, 86400000) };
    const SOUTH = { grain: 'day', end: '2026-03-15T11:00:00Z', starts: starts('2026-03-08T11:00:00Z', 7, 86400000) };
    for (const [name, zone, date, cellsAt, first] of [
        ['Berlin, the week that ends with the 23 h Sunday', 'Europe/Berlin', '2026-03-23', SPRING, '2026-03-23'],
        ['Berlin, the week that ends with the 25 h Sunday', 'Europe/Berlin', '2026-10-19', FALL, '2026-10-19'],
        ['Los Angeles, the week that ends with the 25 h Sunday', 'America/Los_Angeles', '2026-10-26', WEST, '2026-10-26'],
        ['Auckland, ahead of UTC by 13 h: its day is mostly the UTC day before', 'Pacific/Auckland', '2026-03-09', SOUTH, '2026-03-08'],
    ]) {
        const from = first + 'T00:00:00Z';
        s = await mounted(browser, day({ period: 'week', date, config: { timezone: zone }, cellsAt, series: { processing: daily(from, [10, 20, 30, 40, 50, 60, 70]) } }));
        check('tracker days: ' + name + ': one value for each cell, in order', s.tracker && s.tracker.texts.map((x) => x.replace(/^.*median (\d+) ms.*$/, '$1')),
            ['10', '20', '30', '40', '50', '60', '70']);
        const label = new Intl.DateTimeFormat('en', { month: 'short', day: 'numeric', timeZone: 'UTC' });
        check('tracker days: ' + name + ': each names its UTC day', s.tracker && s.tracker.texts.map((x) => x.split(':')[0]),
            Array.from({ length: 7 }, (x, i) => label.format(new Date(Date.parse(from) + i * 86400000)) + ' (UTC day)'));
        if (zone === 'Europe/Berlin') {
            check('tracker days: ' + name + ': the strips name their own days as before', s.stripTexts[0][6].split(':')[0], first === '2026-03-23' ? 'Mar 29' : 'Oct 25');
        }
    }
    // 01:30 in Kolkata on 26 November: the local day runs, the UTC day it shows has not begun
    s = await mounted(browser, day({ period: 'week', date: '2026-11-26', clock: '2026-11-25T20:00:00Z', config: { timezone: 'Asia/Kolkata' },
        cellsAt: { grain: 'day', end: '2026-11-29T18:30:00Z', starts: starts('2026-11-22T18:30:00Z', 7, 86400000) },
        series: { processing: daily('2026-11-23T00:00:00Z', [40, 41, 42]) } }));
    check('tracker days: Kolkata at 1:30 AM: today\'s UTC day has not begun, it is no day without requests', s.tracker && s.tracker.texts.slice(2, 4),
        ['Nov 25 (UTC day): median 42 ms, 95% up to 84 ms, maximum 84 ms, 12 requests measured', 'Nov 26 (UTC day): not yet']);
    const YEAR = { grain: 'day', days: 'utc', end: '2027-01-01T00:00:00Z', starts: starts('2026-01-01T00:00:00Z', 365, 86400000) };
    s = await mounted(browser, day({ period: 'year', date: '2026-11-26', config: { timezone: 'Europe/Berlin' }, cellsAt: YEAR,
        series: { processing: daily('2026-01-01T00:00:00Z', Array(330).fill(40)) } }));
    check('tracker days: a year in UTC days: dense as the strips, the days named as theirs', s.tracker && [s.tracker.dense, s.tracker.times,
        s.tracker.texts[0].split(':')[0], s.tracker.texts[329].split(':')[0], s.tracker.texts[330]], [true, 365, 'Jan 1', 'Nov 26', 'Nov 27: not yet']);

    // hour cells in zones with half hours and around a clock change
    s = await mounted(browser, day({ date: '2026-03-14', config: { timezone: 'Asia/Kolkata' }, cellsAt: { grain: 'hour', end: '2026-03-14T18:30:00Z',
        starts: starts('2026-03-13T18:30:00Z', 24, 3600000) }, series: { processing: hourly('2026-03-13T18:00:00Z', Array.from({ length: 24 }, (x, i) => i + 10)) } }));
    check('tracker hours in Kolkata: one value for each cell, in order', s.tracker && s.tracker.texts.map((x) => Number(x.replace(/^.*median (\d+) ms.*$/, '$1'))),
        Array.from({ length: 24 }, (x, i) => i + 10));
    check('tracker hours in Kolkata: each names the UTC hour it stands for', s.tracker && [s.tracker.texts[0], s.tracker.texts[23]].map((x) => x.split(': ')[0]),
        ['11:30 PM to 12:30 AM', '10:30 PM to 11:30 PM']);
    s = await mounted(browser, day({ date: '2026-10-25', config: { timezone: 'Europe/Berlin' }, cellsAt: { grain: 'hour', end: '2026-10-25T23:00:00Z',
        starts: starts('2026-10-24T22:00:00Z', 25, 3600000) }, series: { processing: hourly('2026-10-24T22:00:00Z', [10, 20, 30, undefined].concat(Array(21).fill(40))) } }));
    check('tracker hours in Berlin, 25 October: 25 cells, the repeated hour named by its zone', s.tracker && s.tracker.texts.slice(0, 5).map((x) => x.split(': ')[0]),
        ['12:00 AM to 1:00 AM', '1:00 AM to 2:00 AM GMT+2', '2:00 AM GMT+2 to 2:00 AM GMT+1', '2:00 AM GMT+1 to 3:00 AM', '3:00 AM to 4:00 AM']);
    s = await mounted(browser, day({ date: '2026-04-05', config: { timezone: 'Australia/Lord_Howe' }, cellsAt: { grain: 'hour', end: '2026-04-05T13:30:00Z',
        starts: ['2026-04-04T13:00:00Z', '2026-04-04T14:00:00Z', '2026-04-04T15:00:00Z', '2026-04-04T15:30:00Z', '2026-04-04T16:30:00Z'] },
    series: { processing: hourly('2026-04-04T13:00:00Z', [10, 20, 30, 40]) } }));
    check('tracker hours on Lord Howe Island: the half hour holds no hour\'s middle, its value stands in the next cell', s.tracker && s.tracker.texts.slice(1, 5)
        .map((x) => x.replace(/ ms, 95.*$/, '')), ['1:00 AM to 1:30 AM GMT+10:30: median 20', '1:30 AM: counted in the next hour', '1:30 AM GMT+10:30 to 2:30 AM: median 30',
        '2:30 AM to 3:30 AM: median 40']);
    // NIT 4: the checks' row too; the strips above keep their own text
    s = await mounted(browser, day({ date: '2026-04-05', config: { timezone: 'Pacific/Chatham' }, cellsAt: { grain: 'hour', end: '2026-04-05T16:15:00Z',
        starts: ['2026-04-04T13:15:00Z', '2026-04-04T14:00:00Z', '2026-04-04T14:15:00Z', '2026-04-04T15:15:00Z'] }, processing: null,
    series: { processing: [], tracker: hourly('2026-04-04T13:00:00Z', [10, 20, 30]) } }));
    check('tracker hours on the Chatham Islands: the quarter hour that holds no hour\'s middle', s.tracker && [s.tracker.texts[1],
        s.tracker.texts[2].replace(/^.*median (\d+) ms.*$/, '$1'), s.stripTexts[0][1]], ['2:45 AM: counted in the next hour', '20',
        '2:45 AM: uptime 100%, measured 100% of the time']);
    // NIT 5: Antarctica/Troll moves by two hours: 1:00 AM and 2:00 AM come twice, two cells apart
    s = await mounted(browser, day({ date: '2026-10-25', config: { timezone: 'Antarctica/Troll' }, cellsAt: { grain: 'hour', end: '2026-10-26T00:00:00Z',
        starts: starts('2026-10-24T22:00:00Z', 26, 3600000) }, series: { processing: hourly('2026-10-24T22:00:00Z', Array(26).fill(40)) } }));
    check('tracker hours on Troll, 25 October: the two hours that repeat name their zone', s.tracker && s.tracker.texts.slice(0, 6).map((x) => x.split(': ')[0]),
        ['12:00 AM to 1:00 AM GMT+2', '1:00 AM GMT+2 to 2:00 AM GMT+2', '2:00 AM GMT+2 to 1:00 AM GMT', '1:00 AM GMT to 2:00 AM GMT',
            '2:00 AM GMT to 3:00 AM', '3:00 AM to 4:00 AM'].map((x) => (s.tracker.times > 25 ? 'Oct 25, ' : '') + x));
    check('hours on Troll, 25 October: and in the strips', s.stripTexts[0].slice(0, 6).map((x) => x.split(': ')[0].replace('Oct 25, ', '')),
        ['12:00 AM', '1:00 AM GMT+2', '2:00 AM GMT+2', '1:00 AM GMT', '2:00 AM GMT', '3:00 AM']);
    // SHOULD 4: two days in a zone with half hours: the day of the hour the text names, as the hours
    s = await mounted(browser, day({ period: 'range', date: '2026-03-14,2026-03-15', config: { timezone: 'Asia/Kolkata' }, cellsAt: { grain: 'hour',
        end: '2026-03-15T18:30:00Z', starts: starts('2026-03-13T18:30:00Z', 48, 3600000) },
    series: { processing: hourly('2026-03-13T18:00:00Z', Array.from({ length: 48 }, (x, i) => i + 10)) } }));
    check('tracker hours of two days in Kolkata: the first cell of each day names the day its hour begins on', s.tracker
        && [0, 1, 23, 24, 25, 47].map((i) => s.tracker.texts[i].replace(/ ms, 95.*$/, '')), ['Mar 13, 11:30 PM to 12:30 AM: median 10',
        'Mar 14, 12:30 AM to 1:30 AM: median 11', 'Mar 14, 10:30 PM to 11:30 PM: median 33', 'Mar 14, 11:30 PM to 12:30 AM: median 34',
        'Mar 15, 12:30 AM to 1:30 AM: median 35', 'Mar 15, 10:30 PM to 11:30 PM: median 57']);
    // SHOULD 5: a strip of UTC days in UTC+12; the values bring one day before its first cell, which lies in none
    s = await mounted(browser, day({ period: 'range', date: '2026-05-01,2026-06-30', config: { timezone: 'Pacific/Auckland' }, cellsAt: { grain: 'day', days: 'utc',
        end: '2026-07-01T00:00:00Z', starts: starts('2026-05-01T00:00:00Z', 61, 86400000) },
    series: { processing: daily('2026-04-30T00:00:00Z', Array.from({ length: 62 }, (x, i) => i + 10)) } }));
    check('tracker days in Auckland, UTC days: each cell its own, the last one too', s.tracker && [0, 59, 60].map((i) => s.tracker.texts[i].replace(/ ms, 95.*$/, '')),
        ['May 1: median 11', 'Jun 29: median 70', 'Jun 30: median 71']);
    s = await mounted(browser, day({ period: 'range', date: '2026-11-25,2026-11-26', cellsAt: { grain: 'hour', end: '2026-11-27T00:00:00Z',
        starts: starts('2026-11-25T00:00:00Z', 48, 3600000) }, series: { processing: hourly('2026-11-25T00:00:00Z', [10, 20]) } }));
    check('tracker hours of two days: each with its day', s.tracker && [s.tracker.texts[0], s.tracker.texts[2], s.tracker.texts[47]].map((x) => x.split(': ')[0]),
        ['Nov 25, 12:00 AM to 1:00 AM', 'Nov 25, 2:00 AM to 3:00 AM', 'Nov 26, 11:00 PM']);

    // L8 review of 5.6.0, part 2, NIT 3: each text asks for 14 times of day; the formatters are built once
    check('tracker hours of two days: the texts share their formatters (' + s.formatters + ')', s.formatters > 0 && s.formatters <= 20, true);

    // the key figure's three states, and none
    s = await mounted(browser, day({ processing: { samples: 0, p50Ms: null, p95Ms: null, maxMs: null, from: TODAY, to: NOW } }));
    check('tracker figure: no tracking in the last hour: the shown period\'s, with its own label', s.figures[0],
        ['Tracker processing time', '42 ms', 'median of the hours shown']);
    s = await mounted(browser, day({ processing: null, period: 'week', date: '2026-11-26', cellsAt: WEEK,
        series: { processing: daily('2026-11-23T00:00:00Z', [40, 41, 50, 45]) } }));
    check('tracker figure: a week: the median of the days is at the row\'s end, no key figure', [s.tracker && s.tracker.end.slice(1), s.figures],
        [['41 ms', 'median of the days shown'], []]);
    const CHECKS = { processing: [], tracker: hourly(TODAY, [20, 22, 21], (v) => v + 8).concat([point(TODAY, 999, 999, 999, 60, 'external')]) };
    s = await mounted(browser, day({ processing: null, series: CHECKS, config: { queuedTracking: true } }));
    check('tracker figure: no tracking in the period: the endpoint\'s, named as such', s.figures[0],
        ['Tracker endpoint response time', '21 ms', 'median of the hours shown']);
    check('tracker row: no tracking in the period: the checks\' response times, named as such', s.tracker && [s.tracker.name, s.tracker.label, s.tracker.end],
        ['Tracker response time of the checks', 'Tracker endpoint response time per hour (median)',
            ['Tracker endpoint response time:', '21 ms', 'median of the hours shown']]);
    check('tracker row: the checks from the Matomo server only, counted as checks', s.tracker && s.tracker.texts.slice(0, 4), [
        '12:00 AM to 1:00 AM: median 20 ms, 95% up to 28 ms, maximum 28 ms, 12 checks',
        '1:00 AM to 2:00 AM: median 22 ms, 95% up to 30 ms, maximum 30 ms, 12 checks',
        '2:00 AM to 3:00 AM: median 21 ms, 95% up to 29 ms, maximum 29 ms, 12 checks', '3:00 AM to 4:00 AM: not measured']);
    check('tracker row: both requests with the strip\'s grain', s.seriesRequests.map((r) => [r.targetKey, r.grain]),
        [['processing', 'timeline'], ['tracker', 'timeline']]);
    const QUEUED = 'QueuedTracking is active: this is the time until a request is queued, not until it is processed.';
    check('tracker row: the queued note never for the checks\' response times', s.notes.includes(QUEUED), false);
    // L8 review of 5.6.0, SHOULD 2 and NIT 7: what the checks of an hour without a value found, and how many gave the value
    const checked = (hour, up, samples, percent) => ({ time: `2026-11-26T0${hour}:00:00Z`, source: 'local', samples, upSamples: up,
        p50Ms: up ? 20 : null, p95Ms: up ? 28 : null, maxMs: up ? 30 : null, uptimePercent: percent });
    s = await mounted(browser, day({ processing: null, series: { processing: [], tracker: [checked(0, 6, 6, 100), checked(1, 0, 6, 0),
        checked(2, 1, 6, 16.667), checked(3, 0, 6, null), checked(4, 0, 6, 100), checked(5, 0, 0, 100), checked(7, 0, 6, 8.5), checked(8, 1, 1, 50)] } }));
    check('tracker row, checks: an hour in which none reached the tracker is no unmeasured hour', s.tracker && [1, 7].map((i) => s.tracker.texts[i]),
        ['1:00 AM to 2:00 AM: not reachable', '7:00 AM to 8:00 AM: not reachable']);
    check('tracker row, checks: it has no bar and no part in the scale or the median', s.tracker && [s.tracker.bars[1], s.tracker.bars[7], s.tracker.end[1]],
        ['', '', '20 ms']);
    check('tracker row, checks: none could be made, only the hour before\'s reaches in, no check, no row: not measured',
        s.tracker && [3, 4, 5, 6].map((i) => s.tracker.texts[i]), ['3:00 AM to 4:00 AM: not measured', '4:00 AM to 5:00 AM: not measured',
            '5:00 AM to 6:00 AM: not measured', '6:00 AM to 7:00 AM: not measured']);
    check('tracker row, checks: the values come from the checks that succeeded', s.tracker && [0, 2, 8].map((i) => s.tracker.texts[i].split(', ').slice(3).join(', ')),
        ['6 checks', '1 of 6 checks successful', '1 check']);
    s = await mounted(browser, day({ processing: null, period: 'week', date: '2026-11-26', cellsAt: WEEK, series: { processing: [], tracker: [
        Object.assign(checked(0, 0, 144, 0), { time: '2026-11-24T00:00:00Z' }), Object.assign(checked(0, 1440, 1441, 99.9), { time: '2026-11-25T00:00:00Z' })] } }));
    check('tracker row, checks: the same by the day, grouped digits', s.tracker && s.tracker.texts.slice(1, 3),
        ['Nov 24: not reachable', 'Nov 25: median 20 ms, 95% up to 28 ms, maximum 30 ms, 1,440 of 1,441 checks successful']);
    s = await mounted(browser, day({ series: { processing: [Object.assign(checked(0, 0, 3, 0), { p50Ms: null }), point('2026-11-26T01:00:00Z', 40)] } }));
    check('tracker row: the processing time never reads not reachable', s.tracker && s.tracker.texts[0], '12:00 AM to 1:00 AM: no request measured');
    s = await mounted(browser, day({ processing: null, config: { queuedTracking: true } }));
    check('tracker row: the queued note with the period\'s processing time', s.notes.includes(QUEUED), true);
    s = await mounted(browser, day({ config: { queuedTracking: true } }));
    check('tracker row: the queued note with the last hour\'s, as before', s.notes.includes(QUEUED), true);
    s = await mounted(browser, day({ series: CHECKS }));
    check('tracker figure: tracking in the last hour only (a past day without): the figure keeps it, the row names the checks',
        [s.figures[0], s.tracker && s.tracker.name], [['Tracker processing time', '43 ms', 'median of the last hour'], 'Tracker response time of the checks']);
    s = await mounted(browser, day({ series: { processing: [], tracker: daily('2026-11-23T00:00:00Z', [20, 22]) }, processing: null, period: 'week',
        date: '2026-11-26', cellsAt: WEEK }));
    check('tracker row: the checks by the day', s.tracker && [s.tracker.label, s.tracker.texts[0]], ['Tracker endpoint response time per day (median)',
        'Nov 23: median 20 ms, 95% up to 40 ms, maximum 40 ms, 12 checks']);
    s = await mounted(browser, day({ processing: null, series: {} }));
    check('tracker figure: nothing at all: no figure, no row, the strips with one axis under the last (NIT 4 of the L8 review of 5.7.0)',
        [s.figures.map((f) => f[0]), s.tracker, s.axes, s.axisStrips, s.legend.length], [['Certificate'], null, 1, [false, true], 4]);
    s = await mounted(browser, day({ processing: null, series: { processing: hourly(TODAY, [null, null]) } }));
    check('tracker row: only bulk requests in the period: no row', [s.tracker, s.seriesRequests.map((r) => r.targetKey)], [null, ['processing', 'tracker']]);

    // where it shows
    s = await mounted(browser, day({ config: { inWidget: true } }));
    check('tracker row: in the big Uptime widget', !!s.tracker, true);
    s = await mounted(browser, day({ config: { isAnonymous: true, isAdmin: false, isSuperUser: false } }));
    check('tracker row: nothing for anonymous viewers, no request', [s.tracker, s.seriesRequests, s.figures.map((f) => f[0])], [null, [], ['Certificate']]);
    s = await mounted(browser, day({ config: { isAdmin: false, isSuperUser: false } }));
    check('tracker row: for every viewer who reads the figure today', [!!s.tracker, s.figures[0][1]], [true, '43 ms']);
    s = await mounted(browser, day({ fail: ['getTimeline'] }));
    check('tracker row: no strips, no row; the figure stays', [s.tracker, s.hasStrips, s.figures.filter((f) => f[0].indexOf('Tracker') === 0)],
        [null, false, [['Tracker processing time', '43 ms', 'median of the last hour']]]);
    s = await mounted(browser, day({ fail: ['getTimeline'], processing: null }));
    check('tracker figure: no strips: the median of the period\'s values, of which nothing is shown', s.figures.filter((f) => f[0].indexOf('Tracker') === 0),
        [['Tracker processing time', '42 ms', 'median of the hours measured']]);
    s = await mounted(browser, day({ fail: ['getResponseTimes'] }));
    check('tracker row: the series fails: no row, the page answers', [s.tracker, s.figures[0][1], s.hasStrips], [null, '43 ms', true]);
    s = await mounted(browser, day({ date: '2026-11-20', measured: false, uptime: { 0: [], 1: [] }, series: { processing: hourly('2026-11-20T00:00:00Z', [40]) } }));
    check('tracker row: a period without measurement is its answer line alone (D3)', [s.tracker, s.hasStrips], [null, false]);
    // NIT 6: there the key figure is of hours (days) that nothing shows
    for (const [period, what] of [['day', 'hours'], ['week', 'days']]) {
        s = await mounted(browser, day({ period, date: '2026-11-19', measured: false, processing: null, uptime: { 0: [], 1: [] }, firstMeasured: '2026-11-23T08:00:00Z',
            series: { processing: period === 'day' ? hourly('2026-11-19T00:00:00Z', [40, 42, 41]) : daily('2026-11-17T00:00:00Z', [40, 42, 41]) } }));
        check('tracker figure: a ' + period + ' without checks but with tracking: it claims no hours or days shown',
            [s.tracker, s.hasStrips, s.figures.filter((f) => f[0].indexOf('Tracker') === 0)], [null, false, [['Tracker processing time', '41 ms', `median of the ${what} measured`]]]);
    }

    // narrow: the name above the bars, as the strips
    s = await mounted(browser, day({ width: 390 }));
    check('tracker row, narrow: a row of its own, one axis', [!!s.tracker, s.axes, s.stripLayout], [true, 1, ['row', 'row', 'row']]);
    const matomoBoth = ['ui', 'tracker', 'js'].map((k) => target(k, k, MATOMO_URL + k, 'up', { days: 63, outside: 'up' }));
    const bothUptime = ['ui', 'tracker', 'js'].map((k) => uptimeRow(k, k, 100)).concat(['ui', 'tracker', 'js'].map((k) => uptimeRow(k, k, 100, 100, 'external')));
    const both = (extra) => day(Object.assign({ status: { 0: matomoBoth, 1: [target(WEB, 'web', 'https://www.example.com/', 'up', { days: 41, outside: 'up' })] },
        uptime: { 0: bothUptime, 1: [uptimeRow(WEB, 'web', 100), uptimeRow(WEB, 'web', 100, 100, 'external')] }, outsideMeasured: true,
        config: { external: ACTIVE } }, extra));
    s = await mounted(browser, both({}));
    check('tracker row, results from outside: the row carries the one axis', [s.lanes, s.axes, s.tracker && s.tracker.axis.length], [2, 1, 5]);
    s = await mounted(browser, both({ width: 390 }));
    check('tracker row, results from outside, narrow: after both pairs, the axis under it', [s.stripLayout.map((x) => (Array.isArray(x) ? x.slice(-2) : x)), s.axes],
        [[['strip', 'lane'], ['strip', 'lane'], 'row'], 1]);

    // the small widgets as before: their figure, sparkline and requests (from 400 px on; below it the Matomo widget's
    // figures are rows, D2 of the quick UI review of 5.7.0)
    const widget = (extra, config) => day(Object.assign({ width: 420, config: Object.assign({ variant: 'matomo' }, config) }, extra));
    s = await mounted(browser, widget({}));
    check('small widget: figure and sparkline as before', [s.figures.filter((f) => f[0].indexOf('Tracker') === 0), s.sparks, s.sparkSizes, s.tracker, s.legend],
        [[['Tracker processing time', '43 ms', 'median of the last hour']], 1, [['120', '14']], null, []]);
    check('small widget: its request as before', s.seriesRequests, [{ idSite: 0, period: 'day', date: 'today', targetKey: 'processing', timezoneOf: 1 }]);
    s = await mounted(browser, widget({ processing: null }));
    check('small widget: no tracking in the last hour: the label and sparkline as before', [s.figures.filter((f) => f[0].indexOf('Tracker') === 0), s.sparks],
        [[['Tracker processing time per hour (median)']], 1]);
    s = await mounted(browser, widget({ processing: null, series: CHECKS }, { queuedTracking: true }));
    check('small widget: the checks\' response times as before, no queued note', [s.figures.filter((f) => f[0].indexOf('Tracker') === 0), s.sparks,
        s.seriesRequests.map((r) => [r.targetKey, 'grain' in r]), s.notes.includes(QUEUED)],
    [[['Tracker endpoint response time per hour (median)']], 1, [['processing', false], ['tracker', false]], false]);
    s = await mounted(browser, widget({ width: 380 }));
    check('small widget, narrow (D2): the same request, the figure as a row with its sparkline', [s.seriesRequests, s.figureRows[1]],
        [[{ idSite: 0, period: 'day', date: 'today', targetKey: 'processing', timezoneOf: 1 }], ['43 ms', 'Tracker, median of the last hour', true]]);
    s = await mounted(browser, widget({ width: 380, processing: null, series: CHECKS }, { queuedTracking: true }));
    check('small widget, narrow (D2): the checks\' response times as a row without a value, no queued note',
        [s.figureRows[1], s.notes.includes(QUEUED)], [[null, 'Tracker endpoint response time per hour (median)', true], false]);
    s = await mounted(browser, day({ width: 380, config: { variant: 'site' } }));
    check('small widget of the website: no series request, as before', [s.seriesRequests, s.tracker], [[], null]);
}

/**
 * List limit (found in the preparation of the 5.6.0 UI review): Matomo cuts every plain list at 100 rows over HTTP unless the
 * request names filter_limit, so a year of days, more than 100 websites and more than 100 outages were shown in part.
 */
async function listLimit(browser) {
    const iso = (ms) => new Date(ms).toISOString().replace('.000Z', 'Z');
    const startsOf = (from, count, step) => Array.from({ length: count }, (x, i) => iso(Date.parse(from) + i * step));
    const ACTIVE = { active: true, name: 'Outside checks', reachedAt: '2026-11-26T09:58:00Z', settingsUrl: null, sidesMargin: 120 };

    // a year: 330 UTC days, the first hundred at 20 ms, the others at 60 ms
    const days = startsOf('2026-01-01T00:00:00Z', 330, 86400000).map((time, i) => ({ time, source: 'local', samples: 12,
        p50Ms: i < 100 ? 20 : 60, p95Ms: i < 100 ? 30 : 90, maxMs: 120, uptimePercent: null }));
    let s = await mounted(browser, scenario({ period: 'year', date: '2026-11-26', processing: null, series: { processing: days },
        cellsAt: { grain: 'day', days: 'utc', end: '2027-01-01T00:00:00Z', starts: startsOf('2026-01-01T00:00:00Z', 365, 86400000) } }));
    check('list limit: a year of the tracker row: every day has its bar', s.tracker && [s.tracker.bars.filter((b) => b !== '').length, s.tracker.texts[329]],
        [330, 'Nov 26: median 60 ms, 95% up to 90 ms, maximum 120 ms, 12 requests measured']);
    check('list limit: ... its end is that of all days', s.tracker && s.tracker.end.slice(1), ['60 ms', 'median of the days shown']);

    // the outages of a day: 150 of them, one minute every four
    const outages = Array.from({ length: 150 }, (x, n) => ({ idSite: 1, targetKey: WEB, kind: 'web', start: iso(Date.parse('2026-11-25T01:00:00Z') + n * 240000),
        end: iso(Date.parse('2026-11-25T01:01:00Z') + n * 240000) }));
    s = await mounted(browser, scenario({ date: '2026-11-25', incidents: outages }), 'more');
    check('list limit: "Show more" reaches the last of 150 outages', [s.outages.length, (s.outages[149] || [])[0], s.hasMore],
        [150, 'Nov 25, 2026, 1:00 AM', false]);
    // the one-sided rule (5.3.0): the server's outage began before 150 newer ones of another address
    const CONTAINER = 'ctr:Ab12Cd34';
    const many = Array.from({ length: 150 }, (x, n) => ({ idSite: 1, targetKey: WEB, kind: 'web', start: iso(Date.parse('2026-11-26T09:21:00Z') + n * 2000),
        end: iso(Date.parse('2026-11-26T09:21:01Z') + n * 2000) }));
    s = await mounted(browser, scenario({ config: { external: ACTIVE }, outsideMeasured: true, status: { 0: matomoTargets(), 1: [
        target(WEB, 'web', 'https://www.example.com/', 'up', { days: 41, outside: 'up' }),
        target(CONTAINER, 'container', 'https://matomo.example.org/js/container_Ab12Cd34.js', 'down', { outside: 'up', outsideCheckedAt: '2026-11-26T09:25:00Z',
            checkedAt: '2026-11-26T09:55:00Z' })] },
    incidents: [{ idSite: 1, targetKey: CONTAINER, kind: 'container', start: '2026-11-26T09:20:00Z', end: null }].concat(many) }));
    check('list limit: the outages of the one-sided rule, all 151 (amber, only from the Matomo server)',
        [s.lines[0].cls, s.lines[0].text.indexOf('from the Matomo server since 9:20 AM') > 0], ['is-partial', true]);

    // more than 100 addresses: a website with 120 containers, the uptime of the last one
    const keys = Array.from({ length: 120 }, (x, n) => 'ctr:' + String(1000 + n));
    s = await mounted(browser, scenario({ date: '2026-11-25',
        status: { 0: matomoTargets(), 1: [target(WEB, 'web', 'https://www.example.com/', 'up')]
            .concat(keys.map((k) => target(k, 'container', 'https://matomo.example.org/js/container_' + k.slice(4) + '.js', 'up'))) },
        uptime: { 0: ['ui', 'tracker', 'js'].map((k) => uptimeRow(k, k, 100)), 1: keys.map((k) => uptimeRow(k, 'container', 98.5)).concat([uptimeRow(WEB, 'web', 97)]) } }));
    const withUptime = (percent) => s.rows.filter((r) => r.includes(percent)).length;
    check('list limit: the uptime of each of 121 addresses', [s.rows.length, withUptime('98.5%'), withUptime('97%')], [124, 120, 1]);

    // the admin page: 250 websites and Matomo
    const row = (idSite) => ({ idSite, name: idSite ? 'Website ' + idSite : 'Matomo', timezone: 'UTC', targets: 1, off: 0, up: 1, down: 0, notCheckable: 0,
        stale: 0, lastCheckedAt: CHECKED, certificateDaysLeft: null, certificateLevel: null, containersDown: [] });
    let a = await admin(browser, { overview: Array.from({ length: 251 }, (x, n) => row(n)) });
    check('list limit: the admin page lists all 250 websites and Matomo', [a.rows.length, a.rows.length ? a.rows[a.rows.length - 1][0] : null], [251, 'Website 250']);

    // every read names filter_limit -1, whichever screen asks
    const asked = {};
    const note = (requests) => requests.forEach(([method, limit]) => { asked[method] = [...new Set((asked[method] || []).concat([String(limit)]))]; });
    for (const config of [{ external: ACTIVE }, { external: null }, { external: ACTIVE, variant: 'matomo' }, { external: ACTIVE, variant: 'site' }]) {
        s = await mounted(browser, scenario({ config, processing: null, series: {} }), config.variant ? undefined : 'panel');
        note(s.allRequests);
    }
    a = await admin(browser, { overview: [row(0), row(1)] }, 'panel');
    note(a.allRequests);
    check('list limit: every read asks for all rows (filter_limit -1)', Object.keys(asked).sort().map((m) => [m, asked[m]]),
        ['getIncidents', 'getResponseTimes', 'getSitesOverview', 'getStatus', 'getTargets', 'getTimeline', 'getUptime'].map((m) => [m, ['-1']]));
}

/** UI review of 5.6.0 (full): L1, L3, L4, L6, L7, L11 (B1, L8 and the look of L7 are styles: the sandbox shots). */
async function review560(browser) {
    const iso = (ms) => new Date(ms).toISOString().replace('.000Z', 'Z');
    const startsOf = (from, count, step) => Array.from({ length: count }, (x, i) => iso(Date.parse(from) + i * step));
    const points = (from, count, step, ms) => startsOf(from, count, step).map((time) => ({ time, source: 'local', samples: 12, upSamples: 12, p50Ms: ms,
        p95Ms: 2 * ms, maxMs: 3 * ms, uptimePercent: 100 }));
    const TODAY = '2026-11-26T00:00:00Z';
    const LAST_HOUR = { samples: 31, p50Ms: 43, p95Ms: 90, maxMs: 200, from: '2026-11-26T09:00:00Z', to: NOW };
    const CHECKS = { processing: [], tracker: points(TODAY, 9, 3600000, 20) };
    const tracker = (s) => s.figures.filter((f) => f[0].indexOf('Tracker') === 0);

    // L1: the request for the processing time fails: that is no "no tracking in the period"
    let s = await mounted(browser, scenario({ processing: null, series: CHECKS, failSeries: ['processing'] }));
    check('L1 the processing time\'s request fails: no row, no figure, no request for the checks\' response times',
        [s.tracker, tracker(s), s.seriesRequests.map((r) => r.targetKey), s.hasStrips, s.lines[0].text], [null, [], ['processing'], true, 'Everything reachable checked 5 minutes ago']);
    s = await mounted(browser, scenario({ processing: LAST_HOUR, series: CHECKS, failSeries: ['processing'] }));
    check('L1 ... the last hour\'s figure stays, it is another answer', [s.tracker, tracker(s)], [null, [['Tracker processing time', '43 ms', 'median of the last hour']]]);
    s = await mounted(browser, scenario({ processing: null, series: CHECKS, failSeries: ['tracker'] }));
    check('L1 no tracking, and the checks\' request fails: no row, no figure', [s.tracker, tracker(s), s.seriesRequests.map((r) => r.targetKey)], [null, [], ['processing', 'tracker']]);
    s = await mounted(browser, scenario({ processing: null, series: CHECKS }));
    check('L1 no tracking in the period (a successful answer): the checks\' response times as before', [s.tracker && s.tracker.name, tracker(s)],
        ['Tracker response time of the checks', [['Tracker endpoint response time', '20 ms', 'median of the hours shown']]]);
    s = await mounted(browser, scenario({ width: 420, config: { variant: 'matomo' }, processing: null, series: CHECKS, failSeries: ['processing'] }));
    check('L1 the small widget: no figure of the checks either', [tracker(s), s.sparks, s.figures.length > 0], [[], 0, true]);
    s = await mounted(browser, scenario({ width: 380, config: { variant: 'matomo' }, processing: null, series: CHECKS, failSeries: ['processing'] }));
    check('L1 the small widget, narrow (D2 of the quick UI review of 5.7.0): no row of the checks either, no sparkline',
        [s.figureRows.filter((r) => r[1].indexOf('Tracker') === 0), s.figureRowSparkSizes, s.figureRows.length > 0], [[], [], true]);

    // L3: the cron hint's link leads to the cron row of the admin page, below its list, with the focus; only with that hash
    const row = (idSite) => ({ idSite, name: idSite ? 'Website ' + idSite : 'Matomo', timezone: 'UTC', targets: 1, off: 0, up: 1, down: 0, notCheckable: 0,
        stale: 0, lastCheckedAt: CHECKED, certificateDaysLeft: null, certificateLevel: null, containersDown: [] });
    for (const [name, hash, slow, fail] of [['with the hash', '#/fwum-cron', 0, false], ['with the hash, the list comes late', '#/fwum-cron', 400, false],
        ['with the hash, the list fails', '#/fwum-cron', 0, true], ['without it', '', 0, false], ['with another one', '#/fwum-other', 0, false]]) {
        const { page, context } = await open(browser, false);
        try {
            const at = await page.evaluate(async ({ hash, slow, fail, overview }) => {
                window.location.hash = hash;
                const fetch = window.CoreHome.AjaxHelper.fetch;
                window.CoreHome.AjaxHelper.fetch = (params) => new Promise((r) => setTimeout(r, slow)).then(() => fetch(params));
                await window.fwumMountAdmin({ overview, fail: fail ? ['getSitesOverview'] : [], config: { cron: { active: false, intervalSeconds: null } } });
                await new Promise((r) => setTimeout(r, 100));
                const li = document.getElementById('fwum-cron');
                const box = li.getBoundingClientRect();
                return [document.activeElement === li, window.scrollY > 0, box.top >= 0 && box.bottom <= window.innerHeight, li.className.indexOf('fwum-checks__cron') >= 0,
                    document.querySelectorAll('.fwum-admin__table tbody tr').length];
            }, { hash, slow, fail, overview: Array.from({ length: 60 }, (x, n) => row(n)) });
            const there = hash === '#/fwum-cron';
            check('L3 the cron row ' + name + ': focus, scrolled, in view', at, [there, there && !fail, there || fail, true, fail ? 0 : 60]);
        } finally {
            await context.close();
        }
    }

    // L4: a tooltip's values stay whole, the text breaks after a comma or the colon; room for them also in a narrow strip
    const NB = '\u00a0';
    s = await mounted(browser, scenario({ processing: LAST_HOUR, series: { processing: points(TODAY, 10, 3600000, 40) } }));
    check('L4 the parts of a bar\'s text have no-break spaces', s.tracker && s.tracker.rawTexts[0].replace(/\u202f/g, NB),
        ['12:00', 'AM to 1:00', 'AM: median', '40', 'ms, 95%', 'up', 'to', '80', 'ms, maximum', '120', 'ms, 12', 'requests', 'measured'].join(NB));
    {
        const { page, context } = await open(browser, false);
        try {
            const tips = await page.evaluate(async (data) => {
                const { root } = await window.fwumMount(data);
                const box = root.querySelector('.fwum-strips__row--tracker .fwum-strip');
                // the stylesheet is not there: the strip's box and its cells by hand
                box.style.cssText = 'position: relative; width: 230px; padding: 0';
                box.querySelector('ol').style.cssText = 'display: flex; list-style: none; margin: 0; padding: 0';
                const cells = Array.from(box.querySelectorAll('.fwum-strip__cell'));
                cells.forEach((c) => { c.style.cssText = 'flex: 1 1 0; min-width: 0'; });
                const out = [];
                for (const i of [0, 11, 12, 23]) {
                    cells[i].dispatchEvent(new Event('mouseenter'));
                    await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
                    const tip = box.querySelector('.fwum-strip__tip');
                    out.push([tip.style.left ? 'left' : 'right', parseFloat(tip.style.left || tip.style.right) + parseFloat(tip.style.maxWidth), parseFloat(tip.style.maxWidth) === 230]);
                }
                return out;
            }, scenario({ date: '2026-11-25', processing: LAST_HOUR, series: { processing: points('2026-11-25T00:00:00Z', 24, 3600000, 40) } }));
            check('L4 a tooltip in the middle of a strip of 230 px has all of it, and none leaves the strip', tips,
                [['left', 230, true], ['left', 230, true], ['right', 230, true], ['right', 230, true]]);
        } finally {
            await context.close();
        }
    }

    // L6: a host under the certificate figure only when every address has it
    const cert = (extra) => Object.assign({ date: 'today' }, extra);
    const own = (days, host) => [target(WEB, 'web', 'https://' + host + '/', 'up', { days })];
    const certFigure = (found) => found.figures.filter((f) => f[0] === 'Certificate')[0];
    s = await mounted(browser, scenario(cert({ status: { 0: matomoTargets(), 1: own(63, 'www.example.com') } })));
    check('L6 administrators, two hosts with the same certificate days: no host', certFigure(s), ['Certificate', '63 days']);
    s = await mounted(browser, scenario(cert({ status: { 0: matomoTargets(false), 1: own(63, 'www.example.com') }, config: { isSuperUser: false, isAdmin: false } })));
    check('L6 viewers, who get Matomo\'s addresses without their host: no host either', certFigure(s), ['Certificate', '63 days']);
    s = await mounted(browser, scenario(cert({ status: { 0: matomoTargets(), 1: own(63, 'matomo.example.org') } })));
    check('L6 one host for all of them: named', certFigure(s), ['Certificate', '63 days', 'matomo.example.org']);
    s = await mounted(browser, scenario(cert({ status: { 0: [], 1: own(63, 'www.example.com') }, config: { isAnonymous: true, isSuperUser: false, isAdmin: false } })));
    check('L6 anonymous visitors, the website\'s address only: its host', certFigure(s), ['Certificate', '63 days', 'www.example.com']);

    // L7: a dense row (a year) has its bars in one layer over the cells, a row of days in its cells
    const YEAR = { grain: 'day', days: 'utc', end: '2027-01-01T00:00:00Z', starts: startsOf('2026-01-01T00:00:00Z', 365, 86400000) };
    const year = points('2026-01-01T00:00:00Z', 330, 86400000, 40);
    year[200].p50Ms = 2000;
    year[200].p95Ms = 3000;
    s = await mounted(browser, scenario({ period: 'year', date: '2026-11-26', cellsAt: YEAR, series: { processing: year } }));
    check('L7 a year: one layer, no bar in a cell, each bar as wide as a cell', s.tracker && [s.tracker.layers, s.tracker.inCells, s.tracker.layerWidths], [1, 0, ['0.274%']]);
    check('L7 a year: the bars at their days, the mark in the cell, a slow day in two pieces', s.tracker && [s.tracker.bars.filter((b) => b !== '').length,
        s.tracker.bars[0], s.tracker.bars[200], s.tracker.bars[329], s.tracker.bars[330]],
    [330, '70%, p95 max(2px, 100%)', 'calc(70% - 2px), 30%@70%, p95 max(2px, 100%)', '70%, p95 max(2px, 100%)', '']);
    check('L7 a year: hidden from screen readers, its texts in the cells', s.tracker && [s.tracker.hiddenPlots, s.tracker.texts[0]],
        [true, 'Jan 1: median 40 ms, 95% up to 80 ms, maximum 120 ms, 12 requests measured']);
    const MONTHS = { grain: 'day', days: 'utc', end: '2026-11-27T00:00:00Z', starts: startsOf('2026-09-26T00:00:00Z', 62, 86400000) };
    s = await mounted(browser, scenario({ period: 'range', date: '2026-09-26,2026-11-26', cellsAt: MONTHS, series: { processing: points('2026-09-26T00:00:00Z', 62, 86400000, 40) } }));
    check('L7 62 days: the bars in their cells as before', s.tracker && [s.tracker.layers, s.tracker.inCells, s.tracker.dense], [0, 62, false]);

    // L11: "Measurements start on Jan 3" names the year when it is not the viewed period's (or today's)
    const unmeasured = (extra) => scenario(Object.assign({ measured: false, uptime: { 0: [], 1: [] } }, extra));
    const before = (from, count) => ({ grain: 'day', days: 'utc', end: iso(Date.parse(from) + count * 86400000), starts: startsOf(from, count, 86400000) });
    s = await mounted(browser, unmeasured({ period: 'month', date: '2025-12-10', cellsAt: before('2025-12-01T00:00:00Z', 31), measured: false, firstMeasured: '2026-01-03T08:00:00Z' }));
    check('L11 seen from the year before: the year too', s.answerLink && s.answerLink[0], 'Jan 3, 2026');
    s = await mounted(browser, unmeasured({ period: 'year', date: '2025-06-01', cellsAt: before('2025-01-01T00:00:00Z', 365), firstMeasured: '2026-01-03T08:00:00Z',
        config: { timezone: 'Pacific/Auckland' } }));
    check('L11 a year in UTC days, seen from a zone ahead of UTC: the year too', s.answerLink && s.answerLink[0], 'Jan 3, 2026');
    s = await mounted(browser, unmeasured({ date: '2026-11-20', firstMeasured: '2026-11-23T08:00:00Z' }));
    check('L11 the same year: without it, as before', s.answerLink && s.answerLink[0], 'Nov 23');
    s = await mounted(browser, unmeasured({ date: '2024-03-05', firstMeasured: '2024-03-09T08:00:00Z' }));
    check('L11 another year than today\'s: with it, as before', s.answerLink && s.answerLink[0], 'Mar 9, 2024');
}

/**
 * 5.7.0: P2 time marks on the one axis under the tracker row, P3 the broken bar only for outliers, P4 the tracker figure in
 * the warning colour (UI review of 5.6.0, section 5), and the house rule on buttons.
 */
async function release570(browser) {
    const iso = (ms) => new Date(ms).toISOString().replace('.000Z', 'Z');
    const starts = (from, count, step) => Array.from({ length: count }, (x, i) => iso(Date.parse(from) + i * step));
    const HOUR = 3600000;
    const DAY = 86400000;
    const point = (time, p50, p95) => ({ time, source: 'local', samples: 12, p50Ms: p50, p95Ms: p95 === undefined ? p50 : p95, maxMs: p95 === undefined ? p50 : p95,
        uptimePercent: null });
    const series = (from, values, step, p95) => ({ processing: values.map((v, i) => point(iso(Date.parse(from) + i * step), v, p95 ? p95(v) : 2 * v)) });
    const axis = async (extra) => {
        const found = await mounted(browser, scenario(Object.assign({ processing: null }, extra)));
        return found.tracker ? found.tracker.axis : null;
    };
    const day = (from, hours, extra) => Object.assign({ date: from.slice(0, 10), cellsAt: { grain: 'hour', end: iso(Date.parse(from) + hours * HOUR),
        starts: starts(from, hours, HOUR) }, series: series(from, Array(hours).fill(40), HOUR) }, extra);
    const days = (from, count, extra) => Object.assign({ date: '2026-11-26', cellsAt: { grain: 'day', days: 'utc', end: iso(Date.parse(from) + count * DAY),
        starts: starts(from, count, DAY) }, series: series(from, Array(Math.min(count, 10)).fill(40), DAY) }, extra);

    // P2: a day, in both clocks; only the row's axis has them
    const TODAY = '2026-11-26T00:00:00Z';
    let s = await mounted(browser, scenario(day(TODAY, 24, { date: 'today', processing: null })));
    check('P2 a day: 0, 6, 12, 18 and 23 o\'clock at their cells', [s.tracker && s.tracker.axis, s.tracker && s.tracker.axisPlaces],
        [['12:00 AM', '6:00 AM', '12:00 PM', '6:00 PM', '11:00 PM'], ['', '27.08%', '52.08%', '77.08%', '']]);
    check('P2 the axis stays one, hidden from screen readers, the cells\' texts unchanged', [s.axes, s.tracker && s.tracker.axisHidden, s.tracker && s.tracker.texts[6]],
        [1, 'true', '6:00 AM to 7:00 AM: median 40 ms, 95% up to 80 ms, maximum 80 ms, 12 requests measured']);
    check('P2 a day in German: 24 hours', await axis(day(TODAY, 24, { date: 'today', config: { language: 'de' } })), ['00:00', '06:00', '12:00', '18:00', '23:00']);
    check('P2 a day in French', await axis(day(TODAY, 24, { date: 'today', config: { language: 'fr' } })), ['00:00', '06:00', '12:00', '18:00', '23:00']);
    check('P2 a day at 390 px: every second label', await axis(day(TODAY, 24, { date: 'today', width: 390 })), ['12:00 AM', '12:00 PM', '11:00 PM']);
    // NIT 4 (L8 review of 5.7.0): without a tracker row the last strip carries the page's one axis with the same marks; it
    // used to give each strip its own axis with two labels
    s = await mounted(browser, scenario({ processing: null }));
    check('NIT 4: without a tracker row one axis, under the last strip, with the marks (no longer two labels per strip)', [s.axisStrips, s.stripAxes],
        [[false, true], [['12:00 AM', '6:00 AM', '12:00 PM', '6:00 PM', '11:00 PM']]]);
    s = await mounted(browser, scenario(day(TODAY, 24, { date: 'today', width: 380, config: { variant: 'matomo' } })));
    check('P2 guard: the small widget keeps its two labels', s.stripAxes, [['12:00 AM', '11:00 PM']]);

    // P2: the labels name the cells' own hours: a clock change, half hours, a day that begins at 1:00
    const BERLIN = { timezone: 'Europe/Berlin', language: 'de' };
    check('P2 Berlin, 25 hours: the cells of 6, 12 and 18 o\'clock, not the 7th, 13th, 19th', await axis(day('2026-10-24T22:00:00Z', 25, { date: '2026-10-25', config: BERLIN })),
        ['00:00', '06:00', '12:00', '18:00', '23:00']);
    s = await mounted(browser, scenario(day('2026-10-24T22:00:00Z', 25, { date: '2026-10-25', config: BERLIN, processing: null })));
    check('P2 Berlin, 25 hours: 6 o\'clock is the cell at 05:00 UTC', s.tracker && s.tracker.axisPlaces[1], '30%');
    check('P2 Berlin, 23 hours', await axis(day('2026-03-28T23:00:00Z', 23, { date: '2026-03-29', config: BERLIN })), ['00:00', '06:00', '12:00', '18:00', '23:00']);
    s = await mounted(browser, scenario(day('2026-03-28T23:00:00Z', 23, { date: '2026-03-29', config: BERLIN, processing: null })));
    check('P2 Berlin, 23 hours: 6 o\'clock is the cell at 04:00 UTC', s.tracker && s.tracker.axisPlaces[1], '23.91%');
    check('P2 Kolkata, half hours: the local hours of the cells', await axis(day('2026-03-13T18:30:00Z', 24, { date: '2026-03-14', config: { timezone: 'Asia/Kolkata', language: 'de' } })),
        ['00:00', '06:00', '12:00', '18:00', '23:00']);
    check('P2 a fixed offset (UTC-5.5)', await axis(day('2026-03-14T05:30:00Z', 24, { date: '2026-03-14', config: { timezone: 'UTC-5.5' } })),
        ['12:00 AM', '6:00 AM', '12:00 PM', '6:00 PM', '11:00 PM']);
    check('P2 Azores, midnight comes twice: marked once', await axis(day('2026-10-25T00:00:00Z', 25, { date: '2026-10-25', config: { timezone: 'Atlantic/Azores', language: 'de' } })),
        ['00:00 GMT+0', '06:00', '12:00', '18:00', '23:00']);

    // P2: longer periods
    const week = (extra) => axis(Object.assign({ period: 'week', date: '2026-11-26', cellsAt: { grain: 'day', end: '2026-11-30T00:00:00Z',
        starts: starts('2026-11-23T00:00:00Z', 7, DAY) }, series: series('2026-11-23T00:00:00Z', [40, 41, 42], DAY) }, extra));
    check('P2 a week: each day', await week({}), ['Nov 23', 'Nov 24', 'Nov 25', 'Nov 26', 'Nov 27', 'Nov 28', 'Nov 29']);
    // W4 (quick UI review of 5.7.0): when every day has its label, the ends sit under their cells like the days between
    {
        const placed = await mounted(browser, scenario({ processing: null, period: 'week', date: '2026-11-26', cellsAt: { grain: 'day', end: '2026-11-30T00:00:00Z',
            starts: starts('2026-11-23T00:00:00Z', 7, DAY) }, series: series('2026-11-23T00:00:00Z', [40, 41, 42], DAY) }));
        const ends = placed.tracker ? [placed.tracker.axisPlaces[0], placed.tracker.axisPlaces[placed.tracker.axisPlaces.length - 1]] : null;
        check('W4 a week: the first day moves in, the last moves in from the end', ends && [/^\d+(\.\d+)?px$/.test(ends[0]) && parseFloat(ends[0]) > 0,
            /^-\d+(\.\d+)?px$/.test(ends[1])], [true, true]);
        const month = await mounted(browser, scenario(days('2026-11-01T00:00:00Z', 30, { period: 'month', processing: null })));
        check('W4 guard: a month keeps its ends flush', month.tracker && [month.tracker.axisPlaces[0], month.tracker.axisPlaces[month.tracker.axisPlaces.length - 1]], ['', '']);
    }
    check('P2 a week at 390 px: every second day', await week({ width: 390 }), ['Nov 23', 'Nov 25', 'Nov 27', 'Nov 29']);
    check('P2 a week in Berlin with a clock change: its own days', await week({ date: '2026-10-19', config: { timezone: 'Europe/Berlin' }, cellsAt: { grain: 'day',
        end: '2026-10-25T23:00:00Z', starts: starts('2026-10-18T22:00:00Z', 7, DAY) }, series: series('2026-10-19T00:00:00Z', [40, 41, 42], DAY) }),
    ['Oct 19', 'Oct 20', 'Oct 21', 'Oct 22', 'Oct 23', 'Oct 24', 'Oct 25']);
    check('P2 a month: 1, 8, 15, 22 and the last day', await axis(days('2026-11-01T00:00:00Z', 30, { period: 'month' })), ['Nov 1', 'Nov 8', 'Nov 15', 'Nov 22', 'Nov 30']);
    check('P2 a month of 31 days: no 29 next to the 31', await axis(days('2026-10-01T00:00:00Z', 31, { period: 'month' })), ['Oct 1', 'Oct 8', 'Oct 15', 'Oct 22', 'Oct 31']);
    check('P2 a month of 28 days', await axis(days('2026-02-01T00:00:00Z', 28, { period: 'month' })), ['Feb 1', 'Feb 8', 'Feb 15', 'Feb 22', 'Feb 28']);
    check('P2 a month at 390 px: every second label', await axis(days('2026-11-01T00:00:00Z', 30, { period: 'month', width: 390 })), ['Nov 1', 'Nov 15', 'Nov 30']);
    check('P2 a month in German', await axis(days('2026-11-01T00:00:00Z', 30, { period: 'month', config: { language: 'de' } })), ['1. Nov.', '8. Nov.', '15. Nov.', '22. Nov.', '30. Nov.']);
    // W3 (quick UI review of 5.7.0): no "Dec" right before "Dec 31"
    const MONTHS = ['Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov'];
    check('P2 a year: the months between its two ends, the end\'s month not twice', await axis(days('2026-01-01T00:00:00Z', 365, { period: 'year' })), ['Jan 1'].concat(MONTHS, ['Dec 31']));
    s = await mounted(browser, scenario(days('2026-01-01T00:00:00Z', 365, { period: 'year', processing: null })));
    check('P2 a year: a month stands at its first day', s.tracker && s.tracker.axisPlaces.slice(0, 3), ['', '8.63%', '16.3%']);
    check('P2 a year at 390 px: every second month, none right before the end', await axis(days('2026-01-01T00:00:00Z', 365, { period: 'year', width: 390 })),
        ['Jan 1', 'Mar', 'May', 'Jul', 'Sep', 'Dec 31']);
    check('P2 a year in French', await axis(days('2026-01-01T00:00:00Z', 365, { period: 'year', config: { language: 'fr' } })),
        ['1 janv.', 'févr.', 'mars', 'avr.', 'mai', 'juin', 'juil.', 'août', 'sept.', 'oct.', 'nov.', '31 déc.']);
    check('W3 a range ending on the 15th: the end names its month, no mark for it', await axis(days('2026-07-16T00:00:00Z', 153, { period: 'range', date: '2026-07-16,2026-12-15' })),
        ['Jul 16', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec 15']);
    check('P2 a year in UTC days, seen from Los Angeles: the months of the UTC days', (await axis(days('2026-01-01T00:00:00Z', 365, { period: 'year', date: '2026-11-26',
        config: { timezone: 'America/Los_Angeles' } }))).slice(0, 2), ['Jan 1', 'Feb']);
    check('P2 a range of two days by the hour: its days with their date, the hours between alone', await axis(day('2026-11-25T00:00:00Z', 48, { period: 'range', date: '2026-11-25,2026-11-26',
        config: { language: 'de' } })), ['25. Nov., 00:00', '06:00', '12:00', '18:00', '26. Nov., 00:00', '06:00', '12:00', '18:00', '26. Nov., 23:00']);
    check('P2 ... at 300 px: what fits, the second day', await axis(day('2026-11-25T00:00:00Z', 48, { period: 'range', date: '2026-11-25,2026-11-26', width: 300,
        config: { language: 'de' } })), ['25. Nov., 00:00', '26. Nov., 00:00', '26. Nov., 23:00']);
    check('P2 a range of three days at 390 px: three labels stay three', await axis(days('2026-11-24T00:00:00Z', 3, { period: 'range', date: '2026-11-24,2026-11-26', width: 390 })),
        ['Nov 24', 'Nov 25', 'Nov 26']);
    // NIT 3 (L8 review of 5.7.0): four days on a narrow page kept only their ends
    check('NIT 3 a range of four days at 390 px: the days between stay', await axis(days('2026-11-23T00:00:00Z', 4, { period: 'range', date: '2026-11-23,2026-11-26', width: 390 })),
        ['Nov 23', 'Nov 24', 'Nov 25', 'Nov 26']);
    check('NIT 3 ... five days at 390 px: every second', await axis(days('2026-11-22T00:00:00Z', 5, { period: 'range', date: '2026-11-22,2026-11-26', width: 390 })),
        ['Nov 22', 'Nov 24', 'Nov 26']);
    check('P2 a range of 14 days: each day', (await axis(days('2026-11-13T00:00:00Z', 14, { period: 'range', date: '2026-11-13,2026-11-26' }))).length, 14);
    check('P2 ... at 390 px: every second day, none right before the last', await axis(days('2026-11-13T00:00:00Z', 14, { period: 'range', date: '2026-11-13,2026-11-26',
        width: 390 })), ['Nov 13', 'Nov 15', 'Nov 17', 'Nov 19', 'Nov 21', 'Nov 23', 'Nov 26']);
    check('P2 a range of 15 days: every seventh', await axis(days('2026-11-12T00:00:00Z', 15, { period: 'range', date: '2026-11-12,2026-11-26' })), ['Nov 12', 'Nov 19', 'Nov 26']);
    check('P2 62 days: every seventh', await axis(days('2026-09-26T00:00:00Z', 62, { period: 'range', date: '2026-09-26,2026-11-26' })),
        ['Sep 26', 'Oct 3', 'Oct 10', 'Oct 17', 'Oct 24', 'Oct 31', 'Nov 7', 'Nov 14', 'Nov 21', 'Nov 26']);
    check('P2 63 days: the months (the end names its own)', await axis(days('2026-09-25T00:00:00Z', 63, { period: 'range', date: '2026-09-25,2026-11-26' })), ['Sep 25', 'Oct', 'Nov 26']);
    check('P2 across the new year: January names its year', await axis(days('2025-10-15T00:00:00Z', 120, { period: 'range', date: '2025-10-15,2026-02-11' })),
        ['Oct 15', 'Nov', 'Dec', 'Jan 2026', 'Feb 11']);
    // SHOULD 1 (L8 review of 5.8.0): a range across the new year that ends in January keeps the mark that names the year (the
    // end label names none); only a mark without its year makes way for the end label's month
    check('SHOULD 1 across the new year, ending in January: January keeps its year', await axis(days('2025-10-23T00:00:00Z', 90, { period: 'range',
        date: '2025-10-23,2026-01-20' })), ['Oct 23', 'Nov', 'Dec', 'Jan 2026', 'Jan 20']);
    check('SHOULD 1 ... in German', await axis(days('2025-10-23T00:00:00Z', 90, { period: 'range', date: '2025-10-23,2026-01-20', config: { language: 'de' } })),
        ['23. Okt.', 'Nov', 'Dez', 'Jan. 2026', '20. Jan.']);
    check('SHOULD 1 ... three whole months ending on Jan 31', await axis(days('2025-11-01T00:00:00Z', 92, { period: 'range', date: '2025-11-01,2026-01-31' })),
        ['Nov 1', 'Dec', 'Jan 2026', 'Jan 31']);
    // never over each other: the labels of a narrow column, a window that gets narrow
    check('P2 a column of 120 px: only the two ends fit', await week({ width: 120 }), ['Nov 23', 'Nov 29']);
    {
        const { page, context } = await open(browser, false);
        try {
            const read = () => page.evaluate(() => Array.from(document.querySelectorAll('.fwum-strips__row--tracker .fwum-strip__axis span:not(.is-out)')).map((e) => e.textContent.trim()));
            await page.evaluate((data) => window.fwumMount(data).then((m) => { window.fwumHost = m.host; }), scenario(day(TODAY, 24, { date: 'today', processing: null, width: 1000 })));
            const wide = await read();
            const at = [];
            for (const width of [650, 390, 160, 1000]) {
                await page.evaluate((w) => { window.fwumHost.style.width = w + 'px'; }, width);
                await page.waitForTimeout(120);
                at.push(await read());
            }
            check('P2 the labels follow the row\'s own width: wide, 650, 390, 160 px and wide again', [wide.length].concat(at.map((x) => x.length)), [5, 5, 3, 2, 5]);
        } finally {
            await context.close();
        }
    }

    // P3: the review's two examples, a day like the seed's: one slow hour, and eleven hours twenty times slower
    const SEED = [33, 31, 36, 30, 34, 36, 39, 41, 44, 47, 50, 52, 51, 1240, 50, 49, 47, 46, 44, 42, 40, 37];
    const bars = async (values, p95, extra) => {
        const found = await mounted(browser, scenario(day(TODAY, values.length, Object.assign({ date: '2026-11-25', series: series('2026-11-25T00:00:00Z', values, HOUR, p95),
            cellsAt: { grain: 'hour', end: iso(Date.parse('2026-11-25T00:00:00Z') + values.length * HOUR), starts: starts('2026-11-25T00:00:00Z', values.length, HOUR) } }, extra))));
        return found.tracker ? found.tracker.bars : [];
    };
    const heights = (found) => found.map((b) => b.split(', p95')[0]);
    let b = heights(await bars(SEED, (v) => v));
    check('P3 one slow hour: the others keep their height up to 52 ms, it alone is broken', [b[11], b[0], b[13], b.filter((x) => x.indexOf('calc') === 0).length],
        ['70%', '44.4%', 'calc(70% - 2px), 30%@70%', 1]);
    const HALF = SEED.map((v, i) => (i > 10 ? 20 * v : v));
    b = heights(await bars(HALF, (v) => v));
    check('P3 half a day twenty times slower: its bars show it, only the 24,800 ms are broken', [b[11], b[12], b[21], b[0], b.filter((x) => x.indexOf('calc') === 0).length, b[13]],
        ['70%', '68.7%', '49.8%', '2.2%', 1, 'calc(70% - 2px), 30%@70%']);
    // the 95 % marks by the same rule: the highest usual one is the band's end
    const all = await bars(HALF, (v) => 2 * v);
    check('P3 the 95 % marks: the slow half\'s are usual, theirs end at the band\'s end', [all[11].split('p95 ')[1], all[12].split('p95 ')[1], all[13].split('p95 ')[1]],
        ['max(2px, 100%)', 'max(2px, 99.2%)', 'max(2px, 100%)']);
    // up to seven values the median, from eight on the upper quartile
    b = heights(await bars([40, 41, 42, 43, 900, 910, 920], (v) => v));
    check('P3 seven values, three of them slow: the median\'s rule as before, the three broken', b.filter((x) => x.indexOf('calc') === 0).length, 3);
    b = heights(await bars([40, 41, 42, 43, 44, 900, 910, 920], (v) => v));
    check('P3 eight values, three of them slow: none broken, the fast ones low', [b.filter((x) => x.indexOf('calc') === 0).length, b[7], b[0]], [0, '100%', '4.3%']);
    b = heights(await bars([40, 41, 42, 43, 44, 45, 910, 920], (v) => v));
    check('P3 eight values, two of them slow: the two broken, the others keep their height', [b.filter((x) => x.indexOf('calc') === 0).length, b[5]], [2, '70%']);
    b = heights(await bars([40, 41, 2000], (v) => v));
    check('P3 three values, one slow hour does not flatten the others', [b[1], b[2]], ['70%', 'calc(70% - 2px), 30%@70%']);
    b = heights(await bars([40, 41, 42, 43, 44, 45, 46, 2000], (v) => v));
    check('P3 eight values, one slow hour does not flatten the others', [b[6], b[7]], ['70%', 'calc(70% - 2px), 30%@70%']);

    // P4: the key figure in the warning colour when the server judges the last hour slow (getStatus processing.slow, the
    // rule of Sentinel's U04: from 20 requests on, above the limit; its boundaries are PHP's tests), with one line that
    // names the limit
    const hour = (p50, slow, limitMs) => ({ samples: 31, p50Ms: p50, p95Ms: 2 * p50, maxMs: 3 * p50, from: '2026-11-26T09:00:00Z', to: NOW,
        limitMs: limitMs === undefined ? 1000 : limitMs, slow });
    const figure = async (extra) => {
        const found = await mounted(browser, scenario(Object.assign({ series: { processing: series(TODAY, [40, 42, 41], HOUR).processing } }, extra)));
        const at = found.figures.findIndex((f) => f[0].indexOf('Tracker') === 0);
        return at < 0 ? null : [found.figures[at].slice(1), found.figureClasses[at]];
    };
    check('P4 slow: amber, and it names the limit (B1: no "your", most readers did not set it)', await figure({ processing: hour(1240, true) }),
        [['1,240 ms', 'median of the last hour', 'above the limit of 1,000 ms'], 'is-warning']);
    check('P4 not slow', await figure({ processing: hour(43, false) }), [['43 ms', 'median of the last hour'], '']);
    check('P4 the server\'s verdict counts, not the page\'s arithmetic (too few requests)', await figure({ processing: hour(1240, false) }),
        [['1,240 ms', 'median of the last hour'], '']);
    const older = hour(1240, true);
    delete older.slow;
    delete older.limitMs;
    const noLimit = hour(1240, true);
    delete noLimit.limitMs;
    check('P4 an older server part (no verdict, no limit) stays neutral', [await figure({ processing: older }), await figure({ processing: noLimit })],
        Array(2).fill([['1,240 ms', 'median of the last hour'], '']));
    check('P4 the limit in the page\'s language', (await figure({ processing: hour(50000, true, 12000), config: { language: 'de' } }))[0][2], 'above the limit of 12.000 ms');
    check('P4 no tracking in the last hour: the period\'s median stays neutral', await figure({ processing: null, series: { processing: series(TODAY, [4000, 4200, 4100], HOUR).processing } }),
        [['4,100 ms', 'median of the hours shown'], '']);
    check('P4 the checks\' response times stay neutral', await figure({ processing: null, series: { processing: [], tracker: series(TODAY, [4000, 4200, 4100], HOUR).processing } }),
        [['4,100 ms', 'median of the hours shown'], '']);
    check('P4 the Matomo widget has the same figure', await figure({ processing: hour(1240, true), width: 420, config: { variant: 'matomo' } }),
        [['1,240 ms', 'median of the last hour', 'above the limit of 1,000 ms'], 'is-warning']);
    s = await mounted(browser, scenario({ processing: hour(1240, true), series: { processing: series(TODAY, [40, 42, 2400], HOUR).processing } }));
    check('P4 the bars and the row\'s end stay neutral', [s.stripUptimes[2], s.tracker && s.tracker.states.slice(0, 3)], [['42 ms', true], ['none', 'none', 'none']]);

    // house rule: secondary actions are outlined buttons
    const outages = Array.from({ length: 30 }, (x, n) => ({ idSite: 1, targetKey: WEB, kind: 'web', start: iso(Date.parse('2026-11-25T01:00:00Z') + n * 900000),
        end: iso(Date.parse('2026-11-25T01:01:00Z') + n * 900000) }));
    s = await mounted(browser, scenario({ date: '2026-11-25', incidents: outages }));
    check('buttons: Show more is outlined', s.buttons, [['Show more', 'btn btn-outline btn-small fwum-more']]);
    s = await mounted(browser, scenario({ fail: ['getStatus'] }));
    check('buttons: Try again is outlined', s.buttons, [['Try again', 'btn btn-outline']]);
    s = await mounted(browser, scenario({ status: { 0: [], 1: [target(WEB, 'web', 'https://www.example.com/', 'up', { unchecked: true })] } }));
    check('buttons: before the first check one filled, the other outlined', s.buttons, [['Check now', 'btn fwum-primary'], ['Edit check targets', 'btn btn-outline fwum-icon-button']]);
}

/**
 * Quick UI review of 5.7.0, approved: D1 how long the tracker was above the limit (a line under the row's median), D2 the
 * narrow "Uptime: Matomo" widget's figures as rows like Matomo's sparkline rows, D3 the limit as a link to the settings
 * for super users; NIT 4 of the L8 review of 5.7.0: without a tracker row the last strip carries the page's one axis with
 * its marks.
 */
async function design570(browser) {
    const ACTIVE = { active: true, name: 'Outside checks', reachedAt: '2026-11-26T09:58:00Z', settingsUrl: null };
    const iso = (ms) => new Date(ms).toISOString().replace('.000Z', 'Z');
    const starts = (from, count, step) => Array.from({ length: count }, (x, i) => iso(Date.parse(from) + i * step));
    const HOUR = 3600000;
    const DAY = 86400000;
    const TODAY = '2026-11-26T00:00:00Z';
    const SETTINGS = '?module=CoreAdminHome&action=generalSettings#/FeinwerkUptimeMonitor';
    const SETTINGS_TITLE = 'Slow tracker from (ms)';
    /** the last hour as getStatus sends it: the limit and the server's verdict */
    const hour = (p50, slow, limitMs) => ({ samples: 31, p50Ms: p50, p95Ms: 2 * p50, maxMs: 3 * p50, from: '2026-11-26T09:00:00Z', to: NOW,
        limitMs: limitMs === undefined ? 1000 : limitMs, slow });
    /**
     * points of consecutive hours or days as getResponseTimes with a grain sends them for processing: [p50, samples, slow]
     * each, the server's verdict per point (Thresholds::processingSlow(), from 20 requests on and above the limit)
     */
    const flagged = (from, step, values) => values.map(([p50, samples, slow], i) => ({ time: iso(Date.parse(from) + i * step), source: 'local',
        samples, p50Ms: p50, p95Ms: 2 * p50, maxMs: 3 * p50, uptimePercent: null, upSamples: samples, slow }));
    const FAST = [40, 30, false];
    const SLOW = [1500, 30, true];
    // three slow hours; an hour as slow with 19 requests and one exactly at the limit, which the server does not count
    const DAY_HOURS = [FAST, FAST, SLOW, [1600, 30, true], [1700, 30, true], [1500, 19, false], [1000, 40, false], FAST, FAST, FAST];
    const today = (values, extra) => scenario(Object.assign({ processing: hour(43, false), series: { processing: flagged(TODAY, HOUR, values) } }, extra));
    const week = (values, extra) => scenario(Object.assign({ period: 'week', date: '2026-11-26', processing: hour(43, false),
        cellsAt: { grain: 'day', days: 'utc', end: '2026-11-30T00:00:00Z', starts: starts('2026-11-23T00:00:00Z', 7, DAY) },
        series: { processing: flagged('2026-11-23T00:00:00Z', DAY, values) } }, extra));

    // D1: the row's end says how long the tracker was above the limit, under the median
    let s = await mounted(browser, today(DAY_HOURS));
    check('D1 a day: the hours the server judges slow, under the median', s.tracker && [s.tracker.end, s.tracker.slow],
        [['Tracker processing time:', '40 ms', 'median of the hours shown'], '3 hours above 1,000 ms']);
    check('D1 ... a line of its own in the row\'s end, after the median\'s words', s.tracker && s.tracker.endParts,
        ['fwum-sr', 'fwum-strips__figure', 'fwum-strips__measured', 'fwum-strips__slow']);
    check('D1 ... the bars stay neutral', s.tracker && s.tracker.states.slice(0, 10), Array(10).fill('none'));
    s = await mounted(browser, today([FAST, SLOW, FAST]));
    check('D1 one hour: singular', s.tracker && s.tracker.slow, '1 hour above 1,000 ms');
    s = await mounted(browser, today([FAST, [1500, 19, false], [1000, 40, false], FAST]));
    check('D1 no hour the server judges slow (19 requests, exactly the limit): no line', s.tracker && [s.tracker.slow, s.tracker.endParts.length], [null, 3]);
    s = await mounted(browser, today([FAST, [1500, 30], FAST]));
    check('D1 a point without the server\'s verdict (an older server) counts as not slow', s.tracker && s.tracker.slow, null);
    s = await mounted(browser, today(DAY_HOURS, { processing: hour(43, false, 2000) }));
    check('D1 the limit as the setting says, in the page\'s numbers', s.tracker && s.tracker.slow, '3 hours above 2,000 ms');
    const noLimit = hour(43, false);
    delete noLimit.limitMs;
    s = await mounted(browser, today(DAY_HOURS, { processing: noLimit }));
    check('D1 without the limit (an older server): no line', s.tracker && s.tracker.slow, null);
    s = await mounted(browser, today(DAY_HOURS, { processing: hour(43, false), config: { isSuperUser: false, isAdmin: false } }));
    check('D1 viewers read it too, as the figure\'s limit', s.tracker && s.tracker.slow, '3 hours above 1,000 ms');
    s = await mounted(browser, week([FAST, SLOW, [1400, 200, true], FAST]));
    check('D1 a week: the days', s.tracker && s.tracker.slow, '2 days above 1,000 ms');
    s = await mounted(browser, week([FAST, SLOW, FAST]));
    check('D1 one day: singular', s.tracker && s.tracker.slow, '1 day above 1,000 ms');
    s = await mounted(browser, scenario({ period: 'range', date: '2026-11-25,2026-11-26', processing: hour(43, false),
        cellsAt: { grain: 'hour', end: '2026-11-27T00:00:00Z', starts: starts('2026-11-25T00:00:00Z', 48, HOUR) },
        series: { processing: flagged('2026-11-25T00:00:00Z', HOUR, [FAST, SLOW, FAST, SLOW, FAST]) } }));
    check('D1 two days by the hour: hours', s.tracker && s.tracker.slow, '2 hours above 1,000 ms');
    s = await mounted(browser, scenario({ processing: hour(43, false), series: { processing: [], tracker: flagged(TODAY, HOUR, [SLOW, SLOW, FAST]) } }));
    check('D1 the checks\' response times: no line (the limit is the processing time\'s)', s.tracker && [s.tracker.name, s.tracker.slow],
        ['Tracker response time of the checks', null]);
    s = await mounted(browser, today(DAY_HOURS, { width: 390 }));
    check('D1 narrow: the same line', s.tracker && s.tracker.slow, '3 hours above 1,000 ms');

    // P2: longer periods count the slow hours of their days, also of a day whose own median is fine; once the hourly values
    // of a day are gone, the days whose own median is slow
    const withHours = (data, hours) => { data.series.processing.forEach((p, i) => { p.slowHours = hours[i]; }); return data; };
    s = await mounted(browser, withHours(week([FAST, SLOW, FAST, FAST]), [2, 9, 0, 1]));
    check('P2 a week: the slow hours of its days', s.tracker && s.tracker.slow, '12 hours above 1,000 ms');
    s = await mounted(browser, withHours(week([FAST, FAST]), [0, 1]));
    check('P2 one slow hour in a week whose days are all fine', s.tracker && s.tracker.slow, '1 hour above 1,000 ms');
    s = await mounted(browser, withHours(week([FAST, FAST]), [0, 0]));
    check('P2 no slow hour: no line', s.tracker && s.tracker.slow, null);
    s = await mounted(browser, withHours(week([SLOW, FAST, SLOW]), [null, 3, 4]));
    check('P2 hourly values gone for one of the days: the days with a slow hour or median', s.tracker && s.tracker.slow, 'on 3 days at times above 1,000 ms');
    s = await mounted(browser, withHours(week([SLOW, FAST, FAST]), [null, 0, 0]));
    check('P2 ... one day', s.tracker && s.tracker.slow, 'on 1 day at times above 1,000 ms');
    s = await mounted(browser, withHours(week([SLOW, FAST, SLOW]), [null, null, null]));
    check('P2 ... all hourly values gone: the days whose median is slow', s.tracker && s.tracker.slow, '2 days above 1,000 ms');

    // W1: a counted cell's text says so; W4: the limit stays with its word; W5: which hour the key figure stands for
    const cellTexts = async (data) => {
        const { page, context } = await open(browser, false);
        try {
            return await page.evaluate(async (d) => {
                const { root } = await window.fwumMount(d);
                return {
                    cells: Array.from(root.querySelectorAll('.fwum-strips__row--tracker [role="listitem"], .fwum-strips__row--tracker li'))
                        .map((e) => (e.getAttribute('aria-label') || e.textContent).replace(/\s+/g, ' ').trim()),
                    slow: (root.querySelector('.fwum-strips__slow') || {}).textContent,
                    sub: Array.from(root.querySelectorAll('.fwum-figures__sub[title]')).map((e) => [e.textContent.trim(), e.getAttribute('title').replace(/\s/g, ' ')]),
                };
            }, data);
        } finally {
            await context.close();
        }
    };
    const seen = await cellTexts(today([FAST, SLOW]));
    check('W1 a slow hour names the limit, the others do not', seen.cells.slice(0, 2).map((t) => /median 1,500 ms \(above the limit of 1,000 ms\), 95%/.test(t)), [false, true]);
    const days = await cellTexts(withHours(week([FAST, SLOW]), [5, 1]));
    check('W1 a day names its slow hours, also when its median is fine', [/, 5 hours above 1,000 ms$/.test(days.cells[0]), /, 1 hour above 1,000 ms$/.test(days.cells[1])], [true, true]);
    check('W4 "above 1,000 ms" stays in one piece', seen.slow.trim(), '1\u00a0hour above\u00a01,000\u00a0ms');
    check('W5 the key figure\'s hour as its tooltip', seen.sub, [['median of the last hour', '9:00 AM to 10:00 AM']]);

    // P1: the page of a past period answers for that period: no key figures of now, the tracker's last hour in the Now line
    const past = async (processing, extra) => {
        const { page, context } = await open(browser, false);
        try {
            return await page.evaluate(async (d) => {
                const { root } = await window.fwumMount(d);
                const now = root.querySelector('.fwum-answer__now') || root.querySelector('.fwum-answer__text > p');
                const tracker = root.querySelector('.fwum-answer__extra');
                return [Array.from(root.querySelectorAll('.fwum-figures > div > dt')).map((e) => e.textContent.trim()),
                    now ? now.innerText.replace(/\s+/g, ' ').trim() : null,
                    tracker ? [tracker.classList.contains('is-warning'), tracker.getAttribute('title').replace(/\s/g, ' ')] : null];
            }, today([FAST, FAST], Object.assign({ date: '2026-11-25', processing,
                cellsAt: { grain: 'hour', end: '2026-11-26T00:00:00Z', starts: starts('2026-11-25T00:00:00Z', 24, HOUR) },
                series: { processing: flagged('2026-11-25T00:00:00Z', HOUR, [FAST, FAST]) } }, extra)));
        } finally {
            await context.close();
        }
    };
    check('P1 a past day: no key figures, the tracker in the Now line', await past(hour(43, false)),
        [[], 'Now: Everything reachable, tracker 43 ms in the last hour, checked 5 minutes ago', [false, '9:00 AM to 10:00 AM']]);
    check('P1 ... slow: in the warning colour, with the limit', await past(hour(1240, true)),
        [[], 'Now: Everything reachable, tracker 1,240 ms in the last hour, above the limit of 1,000 ms, checked 5 minutes ago', [true, '9:00 AM to 10:00 AM']]);
    check('P1 ... no tracking in the last hour: the state alone', (await past(null)).slice(0, 3), [[], 'Now: Everything reachable, checked 5 minutes ago', null]);

    // D3: for super users the limit in the slow note links to the setting; everyone else reads it as text
    const slowNote = (config, extra) => scenario(Object.assign({ processing: hour(1240, true), series: { processing: flagged(TODAY, HOUR, [FAST, FAST]) },
        config }, extra));
    const noteOf = (found) => { const f = found.figures.find((x) => x[0].indexOf('Tracker') === 0); return f ? f[f.length - 1] : null; };
    s = await mounted(browser, slowNote({}));
    check('D3 super user: the limit links to the setting, the note reads as before', [s.limitLinks, noteOf(s)],
        [[['1,000 ms', SETTINGS, SETTINGS_TITLE]], 'above the limit of 1,000 ms']);
    for (const [who, config] of [['website administrator', { isSuperUser: false, isAdmin: true }], ['viewer', { isSuperUser: false, isAdmin: false }],
        ['super user, embedded', { embedded: true }]]) {
        s = await mounted(browser, slowNote(config));
        check('D3 ' + who + ': plain text', [s.limitLinks, noteOf(s)], [[], 'above the limit of 1,000 ms']);
    }
    s = await mounted(browser, slowNote({ variant: 'matomo' }, { width: 420 }));
    check('D3 the Matomo widget, super user: the link too', s.limitLinks, [['1,000 ms', SETTINGS, SETTINGS_TITLE]]);
    s = await mounted(browser, today(DAY_HOURS, { processing: hour(43, false) }));
    check('D3 the D1 line names the limit as text, also for super users', [s.tracker && s.tracker.slow, s.limitLinks], ['3 hours above 1,000 ms', []]);

    // D2: the "Uptime: Matomo" widget below 400 px: one row per figure, the tracker first with its sparkline, the value, the
    // label and the rest as one muted clause
    const matomoWidget = (width, extra, config) => scenario(Object.assign({ width, processing: hour(1240, true),
        series: { processing: flagged(TODAY, HOUR, [FAST, FAST, FAST]) }, config: Object.assign({ variant: 'matomo' }, config) }, extra));
    const ROWS = [['100%', 'Uptime', false], ['1,240 ms', 'Tracker, median of the last hour, above the limit of 1,000 ms', true],
        ['63 days', 'Certificate', false]];
    s = await mounted(browser, matomoWidget(380));
    check('D2 380 px: the figures as rows, the uptime first', [s.figureRows, s.figures], [ROWS, []]);
    check('D2 ... the tracker\'s value in the warning colour, the others without (is-ok has no colour, as in the figures)', s.figureRowValueClasses,
        ['fwum-figrows__value', 'fwum-figrows__value is-warning', 'fwum-figrows__value is-ok']);
    check('D2 ... a small sparkline in front of the tracker row only', [s.figureRowSparkSizes, s.sparks], [[['60', '16']], 0]);
    check('D2 ... screen readers hear the measured share as before', [s.figureRowsHeard[0], s.figureRowsHeard[2]], ['100% Uptime, measured 100% of the time', 'Certificate 63 days']);
    check('D2 ... the limit links for super users (D3)', s.limitLinks, [['1,000 ms', SETTINGS, SETTINGS_TITLE]]);
    s = await mounted(browser, matomoWidget(300, {}, { isSuperUser: false, isAdmin: false }));
    check('D2 300 px, a viewer: the same rows, the limit as text', [s.figureRows, s.limitLinks], [ROWS, []]);
    s = await mounted(browser, matomoWidget(420));
    check('D2 420 px: the figures as before, no rows', [s.figureRows, s.figures.map((f) => f.slice(0, 2)), s.sparks],
        [[], [['Uptime', '100%'], ['Tracker processing time', '1,240 ms'], ['Certificate', '63 days']], 1]);
    s = await mounted(browser, matomoWidget(380, { processing: null }));
    check('D2 no tracking in the last hour: the sparkline\'s row without a value', s.figureRows[1], [null, 'Tracker processing time per hour (median)', true]);
    s = await mounted(browser, matomoWidget(380, { processing: null, series: {} }));
    check('D2 no sparkline at all', [s.figureRows.map((r) => r[0]), s.figureRowSparkSizes], [['100%', '63 days'], []]);
    s = await mounted(browser, matomoWidget(380, { processing: hour(43, false) }));
    check('D2 not slow: no clause about the limit', [s.figureRows[1], s.figureRowValueClasses[1]],
        [['43 ms', 'Tracker, median of the last hour', true], 'fwum-figrows__value']);
    s = await mounted(browser, scenario({ width: 300, processing: hour(1240, true), config: { variant: 'site' } }));
    check('D2 the website widget stays as it is', [s.figureRows, s.figures.map((f) => f[0])], [[], ['Uptime', 'Certificate']]);
    s = await mounted(browser, scenario({ width: 380, processing: hour(1240, true), series: { processing: flagged(TODAY, HOUR, [FAST, FAST]) } }));
    check('D2 the page stays as it is', [s.figureRows, s.figures.map((f) => f[0])], [[], ['Tracker processing time', 'Certificate']]);
    {
        const { page, context } = await open(browser, false);
        try {
            const read = () => page.evaluate(() => [document.querySelectorAll('ul.fwum-figrows > li').length,
                document.querySelectorAll('dl.fwum-figures > div').length]);
            await page.evaluate((data) => window.fwumMount(data).then((m) => { window.fwumHost = m.host; }), matomoWidget(1000));
            const at = [await read()];
            for (const width of [380, 1000]) {
                await page.evaluate((w) => { window.fwumHost.style.width = w + 'px'; }, width);
                await page.waitForTimeout(120);
                at.push(await read());
            }
            check('D2 the rows follow the widget\'s own width: wide, 380 px, wide again', at, [[0, 3], [3, 0], [0, 3]]);
        } finally {
            await context.close();
        }
    }

    // NIT 4: without a tracker row the page's last strip carries the one axis, with the marks and the narrow rule of the
    // tracker row's axis; with a tracker row nothing changes; the widgets keep their two labels
    const MARKS = ['12:00 AM', '6:00 AM', '12:00 PM', '6:00 PM', '11:00 PM'];
    s = await mounted(browser, scenario({}));
    check('NIT 4 no tracker row: one axis under the last strip, the marks of the tracker row\'s axis', [s.tracker, s.axisStrips, s.stripAxes],
        [null, [false, true], [MARKS]]);
    check('NIT 4 ... the axis that holds marks has their class (positioned for them)', s.axisClasses, ['fwum-strip__axis fwum-strip__axis--marks']);
    s = await mounted(browser, scenario({ width: 390 }));
    check('NIT 4 narrow: every second mark', [s.axisStrips, s.stripAxes], [[false, true], [['12:00 AM', '12:00 PM', '11:00 PM']]]);
    s = await mounted(browser, scenario({ config: { isAnonymous: true, isAdmin: false, isSuperUser: false } }));
    check('NIT 4 anonymous viewers (no tracker row, the website\'s strip only): its axis with the marks', [s.tracker, s.axisStrips, s.stripAxes],
        [null, [true], [MARKS]]);
    s = await mounted(browser, scenario({ period: 'week', date: '2026-11-26',
        cellsAt: { grain: 'day', days: 'utc', end: '2026-11-30T00:00:00Z', starts: starts('2026-11-23T00:00:00Z', 7, DAY) } }));
    check('NIT 4 a week: each day under the last strip', [s.axisStrips, s.stripAxes],
        [[false, true], [['Nov 23', 'Nov 24', 'Nov 25', 'Nov 26', 'Nov 27', 'Nov 28', 'Nov 29']]]);
    s = await mounted(browser, today([FAST, FAST]));
    check('NIT 4 with a tracker row: unchanged, the row carries the one axis', [s.axisStrips, s.tracker && s.tracker.axis],
        [[false, false, true], MARKS]);
    const matomoBoth = ['ui', 'tracker', 'js'].map((k) => target(k, k, MATOMO_URL + k, 'up', { days: 63, outside: 'up' }));
    const bothUptime = ['ui', 'tracker', 'js'].map((k) => uptimeRow(k, k, 100)).concat(['ui', 'tracker', 'js'].map((k) => uptimeRow(k, k, 100, 100, 'external')));
    const both = (extra) => scenario(Object.assign({ status: { 0: matomoBoth, 1: [target(WEB, 'web', 'https://www.example.com/', 'up', { days: 41, outside: 'up' })] },
        uptime: { 0: bothUptime, 1: [uptimeRow(WEB, 'web', 100), uptimeRow(WEB, 'web', 100, 100, 'external')] }, outsideMeasured: true,
        config: { external: ACTIVE } }, extra));
    s = await mounted(browser, both({}));
    check('NIT 4 with results from outside: the last lane carries the axis with the marks', [s.lanes, s.axisStrips, s.stripAxes],
        [2, [false, false, false, true], [MARKS]]);
    s = await mounted(browser, both({ width: 390 }));
    check('NIT 4 ... narrow: under the last lane, every second mark', [s.stripLayout, s.stripAxes],
        [[['Matomo 100%', 'from outside 100%', 'strip', 'lane'], ['This website 100%', 'from outside 100%', 'strip', 'lane+axis']],
            [['12:00 AM', '12:00 PM', '11:00 PM']]]);
    s = await mounted(browser, scenario({ width: 380, config: { variant: 'matomo' } }));
    check('NIT 4 the small widgets keep their two labels', [s.stripAxes, s.axisClasses], [[['12:00 AM', '11:00 PM']], ['fwum-strip__axis']]);
}

/**
 * Hints under an address that can be reached: one broken IP address, a website that works only with https. Today only, in
 * the table, the narrow list and the widget; never for a result that no longer counts.
 */
async function hints590(browser) {
    const read = async (data) => {
        const { page, context } = await open(browser, false);
        try {
            return await page.evaluate(async (d) => {
                const { root } = await window.fwumMount(d);
                const line = root.querySelector('.fwum-answer__now') || root.querySelector('.fwum-answer__line');
                return {
                    hints: Array.from(root.querySelectorAll('.fwum-targets__hint')).map((e) => [e.textContent.replace(/\s+/g, ' ').trim(),
                        e.querySelector('a') ? e.querySelector('a').getAttribute('href') : null]),
                    line: line ? line.textContent.replace(/\s+/g, ' ').trim() : null,
                    links: Array.from(root.querySelectorAll('.fwum-answer__extra a')).map((a) => [a.textContent.trim(), /date=today/.test(a.getAttribute('href'))]),
                };
            }, data);
        } finally {
            await context.close();
        }
    };
    const web = (more) => ({ status: { 0: matomoTargets(), 1: [target(WEB, 'web', 'https://www.example.com/', 'up', Object.assign({ days: 41 }, more))] } });
    const of = (more, extra) => read(scenario(Object.assign(web(more), extra)));
    const BROKEN = [['Not reachable for everyone: one IPv6 address does not work (TLS certificate error)', null]];
    const HTTPS = 'Works only with https, but is stored with http.';
    check('hint: the table says what a broken address means', (await of({ note: 'ipv6_tls' })).hints, BROKEN);
    check('hint: the narrow list too', (await of({ note: 'ipv6_tls' }, { width: 360 })).hints, BROKEN);
    check('hint: the website widget too', (await of({ note: 'ipv6_tls' }, { width: 300, config: { variant: 'site' } })).hints, BROKEN);
    check('hint: IPv4 without a usable answer', (await of({ note: 'ipv4_connect' })).hints[0][0],
        'Not reachable for everyone: one IPv4 address does not work (no usable answer)');
    const [text, href] = (await of({ note: 'https_only' })).hints[0];
    check('hint: only https works, an admin gets the way to the website\'s URL', [text, /module=SitesManager&action=index/.test(href)], [`${HTTPS} Change the address`, true]);
    check('hint: ... a viewer reads it without the link', (await of({ note: 'https_only' }, { config: { isSuperUser: false, isAdmin: false } })).hints, [[HTTPS, null]]);
    check('hint: ... nor does an embed', (await of({ note: 'https_only' }, { config: { embedded: true } })).hints, [[HTTPS, null]]);
    check('hint: none for an old result', (await of({ note: 'ipv6_tls', stale: true })).hints, []);
    check('hint: none for another note', (await of({ note: 'protected' })).hints, []);
    let s = await of({ note: 'ipv6_tls' }, { date: '2026-11-25' });
    check('hint: a past day keeps its rows clean, its "Now" line counts it, with the way to today', [s.hints, s.line, s.links],
        [[], 'Now: Everything reachable, 1 hint, checked 5 minutes ago', [['1 hint', true]]]);
    s = await of({ note: 'ipv6_tls' }, { date: '2026-11-25', config: { embedded: true } });
    check('hint: ... in an embed without the link', [/, 1 hint, /.test(s.line), s.links], [true, []]);
    s = await read(scenario({ date: '2026-11-25', processing: { samples: 31, p50Ms: 43, p95Ms: 86, maxMs: 129, from: '2026-11-26T09:00:00Z', to: NOW, limitMs: 1000, slow: false },
        status: { 0: matomoTargets(), 1: [target(WEB, 'web', 'https://www.example.com/', 'up', { note: 'ipv6_tls' }),
            target('web:shop', 'web', 'https://shop.example.com/', 'down', {})] } }));
    check('a past day while something is down now: the parts of the line stay apart', [/ 1 hint tracker 43 ms in the last hour checked 5 minutes ago/.test(s.line), s.line], [true, s.line]);
}

/**
 * Mounts a scenario with the plugin's real stylesheet (uptime.less, CSS) and measures each row of the address list: the
 * text as seen, whether its values stay inside the row and the row inside the box, whether the response text shows
 * whole, which values sit on each line, and how far each line ends from the row's right edge (px).
 */
async function listLayout(browser, data) {
    const { page, context } = await open(browser, false);
    try {
        await page.addStyleTag({ content: CSS + '\nbody { margin: 0; font: 13px Arial, Helvetica, sans-serif; }' });
        return await page.evaluate(async (data) => {
            const { root, host } = await window.fwumMount(data);
            const box = host.getBoundingClientRect();
            const inside = (r, outer) => r.left >= outer.left - 0.5 && r.right <= outer.right + 0.5;
            const seen = (e) => {
                const copy = e.cloneNode(true);
                copy.querySelectorAll('.fwum-sr').forEach((x) => x.remove());
                return copy.textContent.replace(/[\s ]+/g, ' ').replace(/‑/g, '-').trim();
            };
            return Array.from(root.querySelectorAll('ul.fwum-targets:not(.fwum-outages__list) li')).map((li) => {
                const row = li.getBoundingClientRect();
                const values = li.querySelector('.fwum-targets__values');
                const parts = values ? Array.from(values.children) : [];
                const rects = parts.map((p) => p.getBoundingClientRect());
                const text = li.querySelector('.fwum-targets__text');
                const tops = [...new Set(rects.map((r) => Math.round(r.top)))];
                return {
                    seen: seen(li),
                    text: text ? seen(text) : null,
                    parts: parts.map((p) => p.className.split(' ')[0]),
                    inRow: rects.every((r) => inside(r, row)),
                    rowInBox: inside(row, box),
                    whole: text ? text.scrollWidth <= text.clientWidth + 1 : null,
                    lines: tops.map((t) => parts.filter((x, n) => Math.round(rects[n].top) === t).map((x) => x.className.split(' ')[0])),
                    rightEnds: tops.map((t) => Math.round(row.right - Math.max(...rects.filter((r) => Math.round(r.top) === t).map((r) => r.right)))),
                    // the text's lines in units of the uptime's single line (same font, never wraps)
                    textLines: text && li.querySelector('.fwum-targets__uptime') ? Math.round(text.getBoundingClientRect().height
                        / li.querySelector('.fwum-targets__uptime').getBoundingClientRect().height) : null,
                };
            });
        }, data);
    } finally {
        await context.close();
    }
}

/** Opens the target panel, clicks "Try again" after the list failed, and reads the panel after the click and after the answer. */
async function panelRetry(browser, data) {
    const { page, context } = await open(browser, false);
    try {
        return await page.evaluate(async (data) => {
            const tick = (ms) => new Promise((r) => setTimeout(r, ms));
            const { root } = await window.fwumMount(data);
            const state = () => {
                const panel = document.querySelector('.fwum-panel');
                const busy = panel.querySelector('p[aria-busy="true"]');
                const failed = panel.querySelector('.fwum-panel__failed p');
                const e = document.activeElement;
                let focus = e ? e.tagName.toLowerCase() + ': ' + e.textContent.trim() : null;
                if (!e || e === document.body) {
                    focus = 'body';
                } else if (e === panel) {
                    focus = 'panel';
                } else if (e.dataset.fwumFocus) {
                    focus = e.dataset.fwumFocus + ': ' + e.getAttribute('aria-label');
                }
                return {
                    loading: busy ? busy.textContent.trim() : null, failed: failed ? failed.textContent.trim() : null,
                    add: !!panel.querySelector('.fwum-add'), list: panel.querySelectorAll('.fwum-edit-list > li').length, focus,
                };
            };
            root.querySelector('.fwum-tool[aria-label="Edit check targets"]').click();
            await tick(50);
            const failed = state();
            const retry = document.querySelector('.fwum-panel__failed button');
            retry.focus();
            retry.click();
            await tick(50);
            const asking = state();
            if (window.fwumRelease) {
                window.fwumRelease();
            }
            await tick(50);
            return { failed, asking, answered: state() };
        }, data);
    } finally {
        await context.close();
    }
}

/** UI review of 5.8.0: B1 a status with its own certificate in a narrow list, B3 "Try again" in the target panel */
async function release580(browser) {
    // B1: an http_status row whose certificate differs from the other address's, so the row names its own
    const B2B = 'web:b2b.example.com';
    const statusRow = (language, extra) => scenario(Object.assign({
        texts: language, config: { variant: 'site', language },
        status: { 0: matomoTargets(), 1: [target(WEB, 'web', 'https://www.example.com/', 'down', { error: 'http_status', httpStatus: 503, days: 41 }),
            target(B2B, 'web', 'https://b2b.example.com/', 'up', { days: 120 })] },
        uptime: { 0: ['ui', 'tracker', 'js'].map((k) => uptimeRow(k, k, 100)), 1: [uptimeRow(WEB, 'web', 97.917), uptimeRow(B2B, 'web', 100)] },
        incidents: [{ idSite: 1, targetKey: WEB, kind: 'web', start: '2026-11-26T09:20:00Z', end: null, cause: 'http_status', detail: 'HTTP 503' }],
    }, extra));
    const fits = (row) => row && [row.parts, row.inRow, row.rowInBox, row.whole, row.rightEnds.every((d) => Math.abs(d) <= 1)];
    const FITS = [['fwum-targets__text', 'fwum-targets__uptime', 'fwum-targets__cert'], true, true, true, true];
    for (const [language, status] of [['en', 'HTTP status 503'], ['de', 'HTTP-Status 503'], ['fr', 'statut HTTP 503']]) {
        const rows = await listLayout(browser, statusRow(language, { width: 247 }));
        const row = rows.find((r) => r.text === status);
        check(`B1 ${language}, the website widget at 247 px: "${status}" with its own certificate stays inside the row and the widget, whole, `
            + 'the values at the right edge', fits(row), FITS);
    }
    {
        const rows = await listLayout(browser, statusRow('de', { width: 320, config: { variant: 'page', language: 'de' } }));
        check('B1 guard de, Visitors > Uptime at 320 px: the status row fits as before', fits(rows.find((r) => r.text === 'HTTP-Status 503')), FITS);
    }
    // guards: the other rows of the list at 247 px stay on one line at the right edge; a state text that does not fit
    // beside the uptime and its own certificate takes its own line, and both follow on the next line, at the right edge
    // too (in 5.7.0 it wrapped into a narrow column beside them)
    {
        const rows = await listLayout(browser, scenario({ width: 247, texts: 'de', config: { variant: 'page', language: 'de' },
            status: { 0: matomoTargets(), 1: [target(WEB, 'web', 'https://www.example.com/', 'up', { stale: true, days: 41 }),
                target(B2B, 'web', 'https://b2b.example.com/', 'up', { days: 120 })] },
            uptime: { 0: ['ui', 'tracker', 'js'].map((k) => uptimeRow(k, k, 100)), 1: [uptimeRow(WEB, 'web', 97.917), uptimeRow(B2B, 'web', 100)] } }));
        const TEXT = 'fwum-targets__text';
        const UPTIME = 'fwum-targets__uptime';
        const CERT = 'fwum-targets__cert';
        check('B1 guard de, 247 px: every row inside, its lines at the right edge, a long state text on a line of its own',
            rows.map((r) => [r.seen, r.inRow, r.rowInBox, r.whole, r.lines, r.rightEnds]), [
                ['Oberfläche120 ms100 %', true, true, true, [[TEXT, UPTIME]], [0]],
                ['Tracker-Endpunkt120 ms100 %', true, true, true, [[TEXT, UPTIME]], [0]],
                ['JavaScript-Tracker120 ms100 %', true, true, true, [[TEXT, UPTIME]], [0]],
                ['b2b.example.com120 ms100 %Zertifikat 120 Tage', true, true, true, [[TEXT, UPTIME, CERT]], [0]],
                ['www.example.comKeine aktuelle Prüfung (zuletzt: 25.11.2026, 08:00)97,92 %Zertifikat 41 Tage', true, true, true, [[TEXT], [UPTIME, CERT]],
                    [0, 0]]]);
    }
    // re-review of 5.8.0, SHOULD 1: a stale row with only the uptime beside it (every row of "Uptime: Matomo", whose key
    // figure names the certificate) keeps the text beside the uptime in two lines, as in 5.7.0, instead of a third line
    const STALE_EN = 'No recent check (last: Nov 25, 2026, 8:00 AM)';
    for (const [language, width, stale, lines] of [['en', 247, STALE_EN, 2], ['de', 247, 'Keine aktuelle Prüfung (zuletzt: 25.11.2026, 08:00)', 2],
        ['en', 210, STALE_EN, 2], ['fr', 320, 'Aucune vérification récente (dernière : 25 nov. 2026, 08:00)', 2]]) {
        const rows = await listLayout(browser, scenario({ width, texts: language, config: { variant: 'matomo', language },
            status: { 0: ['ui', 'tracker', 'js'].map((k) => target(k, k, MATOMO_URL + k, 'up', { days: 63, stale: true })),
                1: [target(WEB, 'web', 'https://www.example.com/', 'up', { days: 41 })] } }));
        check(`SHOULD 1 ${language}, "Uptime: Matomo" at ${width} px: each stale row keeps its text beside the uptime, in ${lines} lines, `
            + 'at the right edge, inside the row', rows.map((r) => [r.text, r.lines, r.rightEnds, r.textLines, r.inRow, r.rowInBox, r.whole]),
        rows.map(() => [stale, [['fwum-targets__text', 'fwum-targets__uptime']], [0], lines, true, true, true]));
    }

    // B3: "Try again" shows the loading line instead of the form until the list is there; then the first switch has the focus
    const ONE = { targets: [{ targetKey: 'web:1', kind: 'web', url: 'https://shop.example/', urlSource: 'manual', enabled: true, lastCheckedAt: null }],
        suggestions: [] };
    let p = await panelRetry(browser, scenario({ targets: ONE, targetsTurns: ['fail', 'hold'] }));
    check('B3 the list failed: named, no form', [p.failed.failed, p.failed.add, p.failed.list], ['The addresses could not be loaded.', false, 0]);
    check('B3 Try again: the loading line, no form, no failure, the focus stays in the panel', p.asking,
        { loading: 'Loading', failed: null, add: false, list: 0, focus: 'panel' });
    check('B3 ... the list arrives: the list and the form, the focus on its first switch', p.answered,
        { loading: null, failed: null, add: true, list: 1, focus: 'toggle: Check https://shop.example/' });
    p = await panelRetry(browser, scenario({ targets: ONE, targetsTurns: ['fail', 'fail'] }));
    check('B3 Try again fails again: the failure, no form, the focus on Try again', p.answered,
        { loading: null, failed: 'The addresses could not be loaded.', add: false, list: 0, focus: 'button: Try again' });
}

async function card(browser) {
    const { page, context } = await open(browser, true);
    try {
        const result = await page.evaluate(async ({ html, ids, promoCard }) => {
            const frame = () => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
            document.body.insertAdjacentHTML('beforeend', html);
            const content = (id) => document.querySelector('[widgetId="' + id + '"] .widgetContent');
            const out = {};
            const base = (variant, fail) => ({ width: 380, config: { variant, promoCard }, fail,
                status: { 0: [], 1: [] }, uptime: { 0: [], 1: [] }, incidents: [] });
            // the Pro widget comes first, then the small website widget (whose first load fails), then the big one
            await window.fwumMount(base('site', ['getStatus']), content(ids.small));
            await window.fwumMount(base('page'), content(ids.big));
            await frame();
            const slots = () => [ids.pro, ids.small, ids.big].map((id) => !!content(id).querySelector('.fwum-promo-card-slot'));
            const shown = () => Array.from(document.querySelectorAll('[data-fwpromo-ready]'))
                .map((e) => e.closest('[widgetId]').getAttribute('widgetId'));
            out.failed = !!content(ids.small).querySelector('.fwum-error');
            out.start = slots();
            out.startShown = shown();
            // minimised: the small widget takes the card
            document.querySelector('[widgetId="' + ids.big + '"] .widget').classList.add('hiddenContent');
            await frame();
            await frame();
            out.minimised = slots();
            out.minimisedShown = shown();
            // restored: back to the big one, never two
            document.querySelector('[widgetId="' + ids.big + '"] .widget').classList.remove('hiddenContent');
            await frame();
            await frame();
            out.restored = slots();
            out.restoredShown = shown();
            // removed: the small one again
            document.querySelector('[widgetId="' + ids.big + '"]').remove();
            await frame();
            await frame();
            out.removed = [ids.pro, ids.small].map((id) => !!content(id).querySelector('.fwum-promo-card-slot'));
            out.removedShown = shown();
            return out;
        }, { html: DASHBOARD([PRO, SMALL, BIG]), ids: { pro: PRO, small: SMALL, big: BIG }, promoCard: CARD('c1-card') });
        check('card: the small widget failed to load (its card below shows anyway)', result.failed, true);
        check('card: the big widget owns it, the Pro widget never counts as ours', result.start, [false, false, true]);
        check('card: the kit shows it once, in the big widget', result.startShown, [BIG]);
        check('card: a minimised owner hands it to the first visible widget', result.minimised, [false, true, false]);
        check('card: shown once, in the small widget', result.minimisedShown, [SMALL]);
        check('card: restored, the big widget takes it back', result.restored, [false, false, true]);
        check('card: never two', result.restoredShown, [BIG]);
        check('card: the big widget removed, the small one owns it', result.removed, [false, true]);
        check('card: and shows it', result.removedShown, [SMALL]);
    } finally {
        await context.close();
    }
}

async function cardItself(browser) {
    // PromoCard without the kit: the group and its inert template as the kit expects them; rebuilt when the card changes
    const { page, context } = await open(browser, false);
    try {
        const result = await page.evaluate(async ({ html, id, card, demo, script }) => {
            document.body.insertAdjacentHTML('beforeend', html);
            const host = document.querySelector('.widgetContent');
            const data = { width: 380, config: { variant: 'site', promoCard: card }, status: { 0: [], 1: [] }, uptime: { 0: [], 1: [] }, incidents: [] };
            const { config, root } = await window.fwumMount(data, host);
            const read = () => {
                const group = root.querySelector('.fwum-promo-card-slot > div');
                if (!group) {
                    return null;
                }
                const item = group.querySelector('template').content.querySelector('.fwpromo-card');
                const link = item.querySelector('a');
                const close = item.querySelector('.fwpromo-card__close');
                return {
                    group: ['data-fwpromo-pausable', 'data-fwpromo-pause', 'data-fwpromo-pause-days', 'data-fwpromo-rotation',
                        'data-fwpromo-only-in'].map((a) => group.getAttribute(a)),
                    item: [item.getAttribute('data-fwpromo-id'), item.getAttribute('data-fwpromo-days'), item.getAttribute('data-fwpromo-demo')],
                    name: item.querySelector('strong').textContent,
                    link: [link.getAttribute('href'), link.getAttribute('target'), link.getAttribute('rel'), link.getAttribute('title'), link.textContent],
                    close: [close.getAttribute('aria-label'), close.hasAttribute('data-fwpromo-close')],
                    html: item.querySelector('img, script') === null,
                };
            };
            const frame = () => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
            const out = { first: read() };
            config.promoCard = demo;
            await frame();
            out.demo = read();
            config.promoCard = Object.assign({}, demo, { id: 'x-card', url: script, name: '<img src=x onerror=alert(1)>' });
            await frame();
            out.script = read();
            config.promoCard = null;
            await frame();
            out.none = read();
            return out;
        }, {
            html: DASHBOARD([SMALL]), id: SMALL, card: CARD('c1-card'),
            demo: Object.assign(CARD('d1-card'), { days: 0, pauseDays: 0, demo: true }), script: 'javascript:alert(1)',
        });
        check('PromoCard: a pausable place, only on dashboards', result.first.group, ['card', 'card', '30', null, 'dashboard']);
        check('PromoCard: the card waits in the template with its id and days', result.first.item, ['c1-card', '90', null]);
        check('PromoCard: name, link out in a new tab, close button', [result.first.name, result.first.link, result.first.close], [
            'Conversions for your ad accounts',
            ['https://plugins.feinwerk.io/en/plugins/FeinwerkConversionsApi', '_blank', 'noopener', 'Feinwerk Conversions API', 'Learn more'],
            ['Hide this tip for 30 days', true]]);
        check('PromoCard: demo mode is a plain rotation, hidden for the session', [result.demo.group, result.demo.item],
            [[null, null, null, 'card', 'dashboard'], ['d1-card', '0', '1']]);
        check('PromoCard: a script URL gets no href, markup stays text', [result.script.link[0], result.script.name, result.script.html],
            [null, '<img src=x onerror=alert(1)>', true]);
        check('PromoCard: no card, no slot', result.none, null);
    } finally {
        await context.close();
    }
}

(async () => {
    const args = process.env.FW_BROWSER_NO_SANDBOX === '1' ? ['--no-sandbox'] : [];
    const browser = await chromium.launch({ executablePath: process.env.FW_BROWSER_CHROME, args });
    try {
        await answers(browser);
        await outsideResults(browser);
        await review520(browser);
        await nextRelease(browser);
        await followUps(browser);
        await review530(browser);
        await design530(browser);
        await final530(browser);
        await adminPage(browser);
        await figuresAndReasons(browser);
        await robustness1(browser);
        await design540(browser);
        await fixes540(browser);
        await final540(browser);
        await cronHints(browser);
        await trackerHours(browser);
        await listLimit(browser);
        await review560(browser);
        await release570(browser);
        await design570(browser);
        await release580(browser);
        await hints590(browser);
        await card(browser);
        await cardItself(browser);
    } catch (e) {
        failures++;
        console.log('FAIL ' + (e && e.stack ? e.stack : e));
    } finally {
        await browser.close();
    }
    console.log(failures ? failures + ' check(s) failed' : 'all checks passed');
    process.exit(failures ? 1 : 0);
})();
