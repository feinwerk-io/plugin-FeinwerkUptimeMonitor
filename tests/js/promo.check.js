// Browser check of javascripts/promo.js (kit version 4) with the oldest version 2 still shipped
// (tests/js/fixtures/promo-v2.js), in every load order: one notice per placement, the compact logo on a narrow tip line,
// 30-day hiding, and session-only hiding in demo mode. Run it with tests/js/run-promo-check.sh, which puts in V2, V3, CSS
// and LOGO and starts it through the devtools' browser runner (fw_browser_run). Exit 1 on a failure.
const { chromium } = require(process.env.FW_SANDBOX_PLAYWRIGHT);

const ORIGIN = 'http://fwpromo.test/';
const line = (id, demo) => '<div class="fwpromo-line" data-fwpromo-id="' + id + '" data-fwpromo-placement="line" data-fwpromo-days="'
    + (demo ? '0" data-fwpromo-demo="1"' : '30"') + '>' + LOGO
    + '<span class="fwpromo-line__text">Exklusive Plugins for Matomo von Feinwerk, kostenlos, Freemium und Premium:</span>'
    + '<a class="fwpromo-line__link" href="#">Feinwerk Connector im Matomo Marketplace installieren</a>'
    + '<button type="button" class="fwpromo-line__dismiss fwpromo-dismiss">x</button></div>';
const page = (width, lines) => '<!doctype html><html><head><style>' + CSS + '</style></head><body>'
    + '<div id="report" style="width:' + width + 'px">' + lines + '</div></body></html>';

let failures = 0;
function check(name, actual, expected) {
    const ok = JSON.stringify(actual) === JSON.stringify(expected);
    if (!ok) {
        failures++;
    }
    console.log((ok ? 'ok   ' : 'FAIL ') + name + (ok ? '' : ': ' + JSON.stringify(actual) + ' != ' + JSON.stringify(expected)));
}

async function load(page, order) {
    for (const version of order) {
        await page.addScriptTag({ content: version === 2 ? V2 : ({ old3: OLD3, old4: OLD4, old5: OLD5 }[version] || V3) });
    }
    await page.waitForTimeout(200);
}

async function open(context, html, order) {
    const page = await context.newPage();
    await page.route(ORIGIN + '**', (route) => route.fulfill({ status: 200, contentType: 'text/html', body: html }));
    await page.goto(ORIGIN);
    await load(page, order);
    return page;
}

const shown = (page) => page.evaluate(() => Array.from(document.querySelectorAll('.fwpromo-line[data-fwpromo-ready]'))
    .map((e) => e.getAttribute('data-fwpromo-id')));
const compact = (page) => page.evaluate(() => Array.from(document.querySelectorAll('.fwpromo-line'))
    .map((e) => e.classList.contains('fwpromo-line--compact')));

(async () => {
    // Chrome's sandbox on (house rule, devtools docs/browser.md): Playwright's default chromiumSandbox false would add
    // --no-sandbox itself; only the runner's emergency root mode sets FW_BROWSER_NO_SANDBOX=1
    const NO_SANDBOX = process.env.FW_BROWSER_NO_SANDBOX === '1';
    const browser = await chromium.launch({
        executablePath: process.env.FW_BROWSER_CHROME,
        chromiumSandbox: !NO_SANDBOX,
        args: NO_SANDBOX ? ['--no-sandbox'] : [],
    });
    try {
        for (const order of [[3], [2, 3], [3, 2]]) {
            const label = 'order ' + order.join(' then ') + ': ';
            let context = await browser.newContext();

            // one line per page; the narrow one gets only the round mark
            let p = await open(context, page(420, line('a', false) + line('b', false)), order);
            check(label + 'one line per page', await shown(p), ['a']);
            check(label + 'a narrow line shows only the round mark', await compact(p), [true]);
            await p.click('.fwpromo-line__dismiss');
            await p.waitForTimeout(100);
            check(label + 'x keeps it away for 30 days', await p.evaluate(() => Object.keys(window.localStorage)), ['fwpromo:a:dismissed']);
            await p.close();
            p = await open(context, page(1300, line('a', false)), order);
            check(label + 'hidden on the next page', await shown(p), []);
            await context.close();

            // a wide line keeps the word mark
            context = await browser.newContext();
            p = await open(context, page(1300, line('w', false)), order);
            check(label + 'a wide line keeps the word mark', await compact(p), [false]);
            await context.close();

            // demo: hidden for the session only, also when version 2 came first
            context = await browser.newContext();
            p = await open(context, page(1300, line('d', true)), order);
            check(label + 'demo: the line shows', await shown(p), ['d']);
            await p.click('.fwpromo-line__dismiss');
            await p.waitForTimeout(100);
            check(label + 'demo: x keeps nothing for 30 days', await p.evaluate(() => Object.keys(window.localStorage)), []);
            check(label + 'demo: x keeps it for the session', await p.evaluate(() => Object.keys(window.sessionStorage)), ['fwpromo:d:dismissed']);
            await p.reload();
            await load(p, order);
            check(label + 'demo: still hidden after a reload in the session', await shown(p), []);
            await context.close();
            context = await browser.newContext();
            p = await open(context, page(1300, line('d', true)), order);
            check(label + 'demo: back in a new session', await shown(p), ['d']);
            await context.close();

            // version 4 (also when version 2 came first): too short for the sentence, it goes entirely, the link stays
            // whole (compact: logo, link, x); 232 px = a dashboard column at 768 px
            if (order.indexOf(3) !== -1) {
                context = await browser.newContext();
                p = await open(context, page(232, line('n', false)), order);
                const narrow = await p.evaluate(() => {
                    const l = document.querySelector('.fwpromo-line[data-fwpromo-ready]');
                    const text = l.querySelector('.fwpromo-line__text');
                    const link = l.querySelector('.fwpromo-line__link');
                    return {
                        bare: l.classList.contains('fwpromo-line--bare'),
                        sentence: getComputedStyle(text).display,
                        linkCut: link.scrollWidth > link.clientWidth + 1,
                    };
                });
                check(label + 'a very narrow line drops the sentence, the link stays whole', narrow, { bare: true, sentence: 'none', linkCut: false });
                await context.close();

                context = await browser.newContext();
                p = await open(context, page(1300, line('m', false)), order);
                check(label + 'a wide line keeps its sentence', await p.evaluate(() => document.querySelector('.fwpromo-line').classList.contains('fwpromo-line--bare')), false);
                // after the x the focus moves on to the next control
                await p.evaluate(() => document.getElementById('report').insertAdjacentHTML('afterend', '<a id="next" href="#">next</a>'));
                await p.focus('.fwpromo-line__dismiss');
                await p.keyboard.press('Enter');
                await p.waitForTimeout(100);
                check(label + 'after the x the focus moves to the next control', await p.evaluate(() => document.activeElement && document.activeElement.id), 'next');
                await context.close();

                // the admin home banner moves below Matomo's notices, right before #content
                context = await browser.newContext();
                const admin = '<!doctype html><html><head><style>' + CSS + '</style></head><body>'
                    + '<aside class="fwpromo-box fwpromo-box--banner" data-fwpromo-id="bn" data-fwpromo-placement="adminHome" data-fwpromo-days="30">Banner</aside>'
                    + '<div id="notificationContainer"><div class="notification">HTTPS warning</div></div>'
                    + '<div id="content">Admin home</div></body></html>';
                p = await open(context, admin, order);
                check(label + 'the admin home banner sits below the notices', await p.evaluate(() => {
                    const b = document.querySelector('.fwpromo-box');
                    return [b.nextElementSibling && b.nextElementSibling.id, b.previousElementSibling && b.previousElementSibling.id];
                }), ['content', 'notificationContainer']);
                await context.close();
            }
        }

        // the released version 3 (still in other plugins) loaded first: version 4 adds no error and loses no focus
        {
            const context = await browser.newContext();
            const p = await open(context, page(1300, line('o', false)), ['old3', 3]);
            const errors = [];
            p.on('pageerror', (e) => errors.push(String(e.message || e)));
            await p.evaluate(() => document.getElementById('report').insertAdjacentHTML('afterend', '<a id="next" href="#">next</a>'));
            await p.click('.fwpromo-line__dismiss');
            await p.waitForTimeout(150);
            check('order old 3 then 4: x hides the line without an error', [await shown(p), errors], [[], []]);
            await context.close();
        }
        // many active plugins carry the kit, in different versions. 20 copies of versions 2, old 3 and 4 behave like
        // one: one line, x hides it without an error and keeps it away
        {
            const many = Array.from({ length: 20 }, (_, i) => [2, 'old3', 3][i % 3]);
            const context = await browser.newContext();
            const p = await open(context, page(1300, line('m', false) + line('n', false)), many);
            const errors = [];
            p.on('pageerror', (e) => errors.push(String(e.message || e)));
            check('20 copies (2, old 3, 4): one line per page', await shown(p), ['m']);
            await p.click('.fwpromo-line__dismiss');
            await p.waitForTimeout(150);
            check('20 copies (2, old 3, 4): x hides it without an error and keeps it away',
                [await shown(p), errors, await p.evaluate(() => Object.keys(window.localStorage).filter((k) => k.indexOf('fwpromo:') === 0))],
                [[], [], ['fwpromo:m:dismissed']]);
            await context.close();
        }
        // version 5 (Conversions API's UI review): on a phone the compact line keeps no cut sentence, also next to the
        // released version 4 in either order and among 20 mixed copies; nothing after the x: the control before it
        const many = Array.from({ length: 20 }, (_, i) => [2, 'old3', 'old4', 3][i % 4]);
        for (const order of [[3], ['old4', 3], [3, 'old4'], [2, 3], ['old3', 3], many]) {
            const label = (order.length > 4 ? '20 copies (2, old 3, old 4, 5)' : 'order ' + order.join(' then ')) + ': ';
            // every width from 300 to 760 px: a compact line never shows a cut sentence, the link is never cut (the
            // review saw it at 390 px, where the sentence box was about 137 px, above the 120 px of version 4)
            {
                const context = await browser.newContext();
                const p = await open(context, page(760, line('f', false)), order);
                const bad = [];
                for (let width = 300; width <= 760; width += 10) {
                    await p.evaluate((w) => { document.getElementById('report').style.width = w + 'px'; }, width);
                    await p.waitForTimeout(60);
                    const state = await p.evaluate(() => {
                        const l = document.querySelector('.fwpromo-line[data-fwpromo-ready]');
                        const text = l.querySelector('.fwpromo-line__text');
                        const link = l.querySelector('.fwpromo-line__link');
                        const shown = getComputedStyle(text).display !== 'none';
                        return {
                            compactCut: l.classList.contains('fwpromo-line--compact') && shown && text.scrollWidth > text.clientWidth + 1,
                            linkCut: link.scrollWidth > link.clientWidth + 1,
                        };
                    });
                    if (state.compactCut || state.linkCut) {
                        bad.push(width + (state.compactCut ? ' cut sentence' : '') + (state.linkCut ? ' cut link' : ''));
                    }
                }
                check(label + '300 to 760 px: no compact line with a cut sentence, no cut link', bad, []);
                await context.close();
            }
            if (order[0] === 3) {
                const context = await browser.newContext();
                const p = await open(context, page(1300, line('z', false)), order);
                await p.evaluate(() => document.getElementById('report').insertAdjacentHTML('beforebegin', '<a id="prev" href="#">prev</a>'));
                await p.focus('.fwpromo-line__dismiss');
                await p.keyboard.press('Enter');
                await p.waitForTimeout(100);
                check(label + 'nothing after the x: the focus goes to the control before it',
                    await p.evaluate(() => document.activeElement && document.activeElement.id), 'prev');
                await context.close();
            }
        }
        // version 6 (Campaign Manager's UI review: a short link text): every tip link of every language (lang/*.json)
        // keeps the line inside its place on a phone; the connector link takes its short form there and keeps the full
        // one on a wide line; also next to the released versions 4 and 5 and among 20 mixed copies
        const PAIRS = [['PromoCampaignsText', 'PromoCampaignsLink'], ['PromoCampaignsInstallText', 'PromoCampaignsInstallLink'],
            ['PromoCampaignsInstallText', 'PromoCampaignsStoreLink'], ['PromoCampaignsOpenText', 'PromoCampaignsOpenLink'],
            ['PromoHostingText', 'PromoHostingLink'], ['PromoCapiText', 'PromoCapiLink'], ['PromoSentinelText', 'PromoSentinelLink'],
            ['PromoConnectorText', 'PromoConnectorLink', 'PromoConnectorLinkShort']];
        const realLine = (id, text, link, short) => '<div class="fwpromo-line" data-fwpromo-id="' + id + '" data-fwpromo-placement="line" data-fwpromo-days="30">'
            + LOGO + '<span class="fwpromo-line__text">' + text + '</span><a class="fwpromo-line__link" href="#">'
            + (short ? '<span class="fwpromo-line__link-full">' + link + '</span><span class="fwpromo-line__link-short">' + short + '</span>' : link)
            + '</a><button type="button" class="fwpromo-line__dismiss fwpromo-dismiss">x</button></div>';
        const many6 = Array.from({ length: 20 }, (_, i) => [2, 'old3', 'old4', 'old5', 3][i % 5]);
        for (const order of [[3], ['old5', 3], [3, 'old5'], ['old4', 3], many6]) {
            const label = (order.length > 5 ? '20 copies (2, old 3, old 4, old 5, 6)' : 'order ' + order.join(' then ')) + ': ';
            const context = await browser.newContext();
            const p = await open(context, page(390, ''), order);
            const bad = [];
            let n = 0;
            for (const lang of ['en', 'de', 'fr', 'es', 'it']) {
                const t = LANG[lang].FeinwerkUptimeMonitor;
                for (const [textKey, linkKey, shortKey] of PAIRS) {
                    n++;
                    await p.evaluate((html) => { document.getElementById('report').innerHTML = html; }, realLine('r' + n, t[textKey], t[linkKey], shortKey ? t[shortKey] : ''));
                    for (const width of [300, 320, 360, 390, 1000]) {
                        await p.evaluate((w) => { document.getElementById('report').style.width = w + 'px'; }, width);
                        await p.waitForTimeout(50);
                        const st = await p.evaluate(() => {
                            const l = document.querySelector('.fwpromo-line[data-fwpromo-ready]');
                            if (!l) return { missing: true };
                            const link = l.querySelector('.fwpromo-line__link');
                            const x = l.querySelector('.fwpromo-line__dismiss').getBoundingClientRect();
                            const box = l.getBoundingClientRect();
                            return {
                                overflow: l.scrollWidth > l.clientWidth + 1 || x.right > box.right + 1,
                                linkCut: link.scrollWidth > link.clientWidth + 1,
                                short: l.classList.contains('fwpromo-line--short'),
                            };
                        });
                        if (st.missing || st.overflow || st.linkCut || (width === 1000 && st.short)) {
                            bad.push(lang + ' ' + linkKey + ' ' + width + ' ' + JSON.stringify(st));
                        }
                    }
                }
            }
            check(label + 'every tip link in five languages fits 300 to 390 px, full link at 1000 px', bad, []);
            await context.close();
        }
    } finally {
        await browser.close();
    }
    console.log(failures === 0 ? 'promo check: all passed' : 'promo check: ' + failures + ' failed');
    process.exit(failures === 0 ? 0 : 1);
})().catch((e) => {
    console.error(String(e && e.stack || e).slice(0, 500));
    process.exit(1);
});
