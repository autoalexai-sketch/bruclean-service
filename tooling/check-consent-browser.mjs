import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { mkdir, readFile, stat, writeFile } from 'node:fs/promises';
import { extname, resolve, sep } from 'node:path';
import { chromium } from 'playwright';

const root = resolve(process.env.CONSENT_SITE_ROOT ?? '.');
const evidence = resolve(process.env.CONSENT_EVIDENCE_DIR ?? '.build/consent-evidence');
const key = 'bruclean_consent_v2';
const oldKey = 'bruclean_consent_v1';
const legacyKey = 'bruclean_cookie_consent';
const worker = 'bruclean-chat-proxy.autoalexai.workers.dev';
const tracker = /(^|\.)(googletagmanager\.com|google-analytics\.com|analytics\.google\.com|googleadservices\.com|doubleclick\.net|googlesyndication\.com|facebook\.net|facebook\.com|googleapis\.com)$/;
const resources = {
  '.html': 'text/html; charset=utf-8', '.js': 'application/javascript', '.css': 'text/css',
  '.svg': 'image/svg+xml', '.png': 'image/png', '.webp': 'image/webp', '.ico': 'image/vnd.microsoft.icon',
  '.jpg': 'image/jpeg', '.woff2': 'font/woff2', '.mp4': 'video/mp4', '.webm': 'video/webm',
};
const deny = {
  analytics_storage: 'denied', ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied',
};
const xml = await readFile(resolve(root, 'sitemap.xml'), 'utf8');
const paths = [...xml.matchAll(/<loc>https:\/\/brucleanservice\.pl([^<]*)<\/loc>/g)].map(match => match[1]);
assert.equal(new Set(paths).size, 59);
assert.equal(paths.length, 59);
const representatives = [
  '/', '/uslugi/mycie-dachow.html', '/lokalizacje/mycie-dachow-skawina.html',
  '/blog/', '/blog/mycie-dachu-z-mchu.html',
  '/dla-biznesu/', '/dla-biznesu/wspolnoty-mieszkaniowe.html',
  '/realizacje/', '/realizacje/mycie-okien-na-wysokosci.html', '/o-firmie.html',
];
assert(representatives.every(path => paths.includes(path)));
const server = createServer(async (req, res) => {
  try {
    let path = resolve(root, '.' + decodeURIComponent(new URL(req.url, 'http://localhost').pathname));
    if (path !== root && !path.startsWith(root + sep)) throw new Error('Outside site root');
    if ((await stat(path)).isDirectory()) path = resolve(path, 'index.html');
    res.setHeader('Content-Type', resources[extname(path)] ?? 'application/octet-stream');
    res.end(await readFile(path));
  } catch {
    res.writeHead(404).end();
  }
});
await new Promise(ready => server.listen(0, '127.0.0.1', ready));
const site = 'http://127.0.0.1:' + server.address().port;
const records = { optionalAttempted: [], unexpected: [], optionalCompleted: [], fontAttemptsBlocked: 0, mockedWorkers: {}, gtagLoads: 0, collects: 0 };
const gtagLoader = 'www.googletagmanager.com/gtag/js';
// Any hit the loaded tag sends: GA4 collection and the Google tag's own diagnostics endpoint.
const isCollect = url => (/(^|\.)google-analytics\.com$|^analytics\.google\.com$/.test(url.hostname) && url.pathname.endsWith('/collect')) ||
  (url.hostname === 'www.googletagmanager.com' && url.pathname === '/td') ||
  (url.hostname === 'www.google.com' && url.pathname === '/g/collect');
const screenshots = [];
const visits = { cleanAndReject: 0, noJavaScript: 0, representativeStates: 0 };

function isTracking(url) {
  return url.hostname !== 'fonts.googleapis.com' && tracker.test(url.hostname);
}

async function setup(browser, width, { skipMedia = false, gtagDelay = 0, ...options } = {}) {
  const context = await browser.newContext({
    viewport: { width, height: width === 390 ? 844 : 960 },
    serviceWorkers: 'block', ...options,
  });
  const errors = [];
  const attempts = [];
  const collects = [];
  let workerStatus = 200;
  await context.route('**/*', async route => {
    const req = route.request();
    const url = new URL(req.url());
    if (url.origin === site && req.method() === 'GET') {
      if (skipMedia && ['image', 'media'].includes(req.resourceType())) return route.abort();
      return route.continue();
    }
    if (url.hostname === worker && req.method() === 'POST' && ['/lead', '/chat'].includes(url.pathname)) {
      records.mockedWorkers[url.pathname] = (records.mockedWorkers[url.pathname] ?? 0) + 1;
      const body = req.postData() ?? '';
      if (url.pathname === '/lead') assert(body.includes('privacy-fixture-lead'));
      else assert(body.includes('privacy-fixture-chat'));
      return route.fulfill({
        status: workerStatus, headers: { 'Access-Control-Allow-Origin': site },
        json: { reply: 'Odpowiedź testowa z atrapy' },
      });
    }
    // The real GA4 loader runs; collection hits are recorded with their payload and never leave the test.
    if (url.hostname + url.pathname === gtagLoader) {
      attempts.push(gtagLoader);
      records.gtagLoads++;
      if (gtagDelay) await new Promise(done => setTimeout(done, gtagDelay));
      return route.continue();
    }
    if (isCollect(url)) {
      collects.push(req.url() + ' ' + (req.postData() ?? ''));
      records.collects++;
      return route.abort();
    }
    if (isTracking(url)) {
      records.optionalAttempted.push(url.hostname + url.pathname);
      attempts.push(url.hostname + url.pathname);
    }
    else if (['fonts.googleapis.com', 'fonts.gstatic.com'].includes(url.hostname)) records.fontAttemptsBlocked++;
    else records.unexpected.push(req.method() + ' ' + url.origin + url.pathname);
    return route.abort();
  });
  context.on('response', response => {
    const url = new URL(response.url());
    if (isTracking(url) && url.hostname + url.pathname !== gtagLoader) records.optionalCompleted.push(response.url());
  });
  context.on('page', child => child.on('pageerror', error => errors.push(error.message)));
  return { context, errors, attempts, collects, setFailure: () => { workerStatus = 500; } };
}

async function visit(page, path) {
  const response = await page.goto(site + path, { waitUntil: 'domcontentloaded' });
  assert.equal(response.status(), 200, path);
}

async function assertState(page, { analytics = false, marketing = false, stored = true } = {}) {
  const state = await page.evaluate(key => ({
    cookies: document.cookie, local: localStorage.getItem(key),
    mode: window.brucleanConsent?.getConsentMode(),
    registry: window.brucleanConsent?.integrations,
    ga4: typeof window.gtag === 'function' && Array.isArray(window.dataLayer),
    ga4Disabled: window['ga-disable-G-51PNVH2740'] === true,
    others: !window.fbq,
    gtm: Boolean(window.google_tag_manager),
    modules: document.querySelectorAll('script[src="/js/consent.js"]').length,
    panels: document.querySelectorAll('.privacy-banner').length,
    iframes: document.querySelectorAll('iframe').length,
  }), key);
  assert.deepEqual(state.mode, { ...deny, analytics_storage: analytics ? 'granted' : 'denied' });
  assert.deepEqual(state.registry, { gtm: false, ga4: true, googleTag: false, googleAds: false, metaPixel: false });
  // GA4 runs only with analytics consent; without it either nothing is loaded or the disable flag is set.
  if (analytics) assert(state.ga4 && !state.ga4Disabled);
  else assert((!state.ga4 && !state.gtm) || state.ga4Disabled);
  assert(state.others && state.modules === 1 && state.panels === 1 && state.iframes === 0);
  assert(!/(?:^|;\s*)(?:_gcl_[^=]+|_fbp|_fbc)=/.test(state.cookies));
  if (!analytics) assert(!/(?:^|;\s*)_ga(?:_[^=]+)?=/.test(state.cookies));
  if (stored) {
    const value = JSON.parse(state.local);
    assert(value?.version === 2 && value.analytics === analytics && value.marketing === marketing);
    assert(new Date(value.updatedAt).toISOString() === value.updatedAt);
  } else assert.equal(state.local, null);
}

const banner = page => page.locator('.privacy-banner');
const dialog = page => page.locator('.privacy-dialog');
const footer = page => page.locator('footer [data-cookie-settings]');
const choose = (parent, name) => parent.getByRole('button', { name, exact: true }).click();
const reject = parent => choose(parent, 'Odrzuć opcjonalne');
const accept = parent => choose(parent, 'Zaakceptuj wszystkie');

async function settings(page) {
  await choose(footer(page).locator('..'), 'Ustawienia cookies');
  await dialog(page).waitFor({ state: 'visible' });
}

async function save(page, analytics, marketing) {
  await settings(page);
  await dialog(page).getByRole('checkbox', { name: 'Analityczne' }).setChecked(analytics);
  await dialog(page).getByRole('checkbox', { name: 'Marketingowe' }).setChecked(marketing);
  await choose(dialog(page), 'Zapisz ustawienia');
  await assertState(page, { analytics, marketing });
}

async function noOverflow(page) {
  assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), page.url());
}

async function screen(page, name) {
  const path = resolve(evidence, name + '.png');
  await page.screenshot({ path, animations: 'disabled' });
  screenshots.push(name + '.png');
}

const browser = await chromium.launch({
  executablePath: process.env.CONSENT_CHROMIUM || undefined,
  args: ['--disable-background-networking'],
});

try {
  await mkdir(evidence, { recursive: true });
  for (const [path, type] of [['/favicon.ico', 'image/vnd.microsoft.icon'], ['/images/favicon.png', 'image/png']]) {
    const response = await fetch(site + path, { redirect: 'manual' });
    assert.equal(response.status, 200, path);
    assert.equal(response.headers.get('content-type'), type, path);
    await response.arrayBuffer();
  }
  console.log('Favicon HTTP checks passed for the ICO and the declared PNG.');
  for (const width of [390, 1440]) {
    // Independent contexts prevent another tab's rejection affecting the clean state.
    let cursor = 0;
    await Promise.all(Array.from({ length: 4 }, async () => {
      while (cursor < paths.length) {
        const path = paths[cursor++];
        const { context, errors, attempts } = await setup(browser, width, { skipMedia: true });
        const page = await context.newPage();
        await visit(page, path);
        await banner(page).waitFor({ state: 'visible' });
        await assertState(page, { stored: false });
        assert(await footer(page).isVisible());
        await reject(banner(page));
        await assertState(page);
        await noOverflow(page);
        assert.deepEqual(errors, []);
        assert.deepEqual(attempts, [], 'no analytics request without consent: ' + path);
        visits.cleanAndReject++;
        await context.close();
      }
    }));

    console.log(width + 'px clean/rejection sweep complete');
    const jsOff = await setup(browser, width, { javaScriptEnabled: false, skipMedia: true });
    const staticPage = await jsOff.context.newPage();
    for (const path of paths) {
      await visit(staticPage, path);
      assert(await staticPage.locator('h1').first().isVisible());
      assert.equal(await staticPage.locator('.privacy-banner, iframe').count(), 0);
      visits.noJavaScript++;
    }
    assert.deepEqual(jsOff.attempts, []);
    await jsOff.context.close();
    console.log(width + 'px no-JavaScript sweep complete');

    const cases = await setup(browser, width);
    const page = await cases.context.newPage();
    // Idle beyond the obsolete fallback delay. User activity must not store a preference.
    await visit(page, '/?consent=accept&gclid=synthetic-fixture');
    await banner(page).waitFor({ state: 'visible' });
    await page.waitForTimeout(3800);
    assert(await page.locator('#bc-widget-btn').isVisible());
    assert(!await page.locator('#bc-widget-hint').isVisible());
    await page.mouse.wheel(0, 500);
    await page.mouse.move(10, 10);
    await page.keyboard.press('Tab');
    await page.mouse.click(10, 10);
    await assertState(page, { stored: false });
    const module = await page.addScriptTag({ url: site + '/js/consent.js' });
    await module.evaluate(element => element.remove());
    await assertState(page, { stored: false });
    await choose(banner(page), 'Zamknij bez zapisu');
    await assertState(page, { stored: false });
    await page.reload({ waitUntil: 'domcontentloaded' });
    await banner(page).waitFor({ state: 'visible' });
    await screen(page, 'banner-' + width);
    await reject(banner(page));
    await page.reload({ waitUntil: 'domcontentloaded' });
    await assertState(page);
    assert(!await banner(page).isVisible());
    await save(page, true, false);
    await save(page, false, true);
    await settings(page);
    await accept(dialog(page));
    await page.reload({ waitUntil: 'domcontentloaded' });
    await assertState(page, { analytics: true, marketing: true });
    // Events carry only their name, no form or contact data.
    const events = await page.evaluate(() => {
      window.addEventListener('click', event => event.preventDefault());
      document.querySelector('a[href^="tel:"]').click();
      document.querySelector('a[href^="https://wa.me/"]').click();
      window.dispatchEvent(new Event('bruclean:lead'));
      return window.dataLayer.filter(entry => entry[0] === 'event' && entry[1] !== 'page_view').map(entry => Array.from(entry));
    });
    assert.deepEqual(events, [['event', 'click_phone'], ['event', 'click_whatsapp'], ['event', 'generate_lead']]);
    // Real gtag.js: hits are sent after consent and carry no URL parameters or form data.
    for (let waited = 0; !cases.collects.length && waited < 20000; waited += 250) await page.waitForTimeout(250);
    assert(cases.collects.length > 0, 'GA4 must send after consent');

    for (const path of representatives) {
      await visit(page, path);
      await assertState(page, { analytics: true, marketing: true });
      await settings(page);
      await accept(dialog(page));
      await assertState(page, { analytics: true, marketing: true });
      await noOverflow(page);
      visits.representativeStates++;
    }
    await settings(page);
    await screen(page, 'settings-' + width);
    await page.keyboard.press('Escape');
    assert(await footer(page).evaluate(el => el === document.activeElement));
    await save(page, true, false);
    const other = await cases.context.newPage();
    await visit(other, '/blog/');
    await assertState(other, { analytics: true });
    await cases.context.addCookies([
      { url: site, name: '_ga', value: 'synthetic' },
      { url: site, name: 'essential-fixture', value: 'retained' },
    ]);
    await page.evaluate(() => sessionStorage.setItem('form-fixture', 'retained'));
    await settings(page);
    await reject(dialog(page));
    await other.waitForFunction(() => window.brucleanConsent?.getConsentMode().analytics_storage === 'denied');
    const afterRevoke = await page.evaluate(() => {
      const before = window.dataLayer.length;
      window.dispatchEvent(new Event('bruclean:lead'));
      return window.dataLayer.length - before;
    });
    assert.equal(afterRevoke, 0, 'no events after consent is withdrawn');
    const sentBeforeRevoke = cases.collects.length;
    for (const tab of [page, other]) {
      await tab.evaluate(() => {
        window.addEventListener('click', event => event.preventDefault());
        document.querySelector('a[href^="tel:"]')?.click();
        window.dispatchEvent(new Event('bruclean:lead'));
      });
    }
    await page.waitForTimeout(4000);
    assert.equal(cases.collects.length, sentBeforeRevoke, 'no GA4 hits after withdrawal, including the other tab');
    assert(cases.collects.every(hit => !/gclid|synthetic-fixture|privacy-fixture|000000000|example\.invalid/.test(hit)),
      'GA4 payloads must not contain URL parameters or form data: ' + cases.collects.filter(hit => /gclid|synthetic-fixture|privacy-fixture|000000000|example\.invalid/.test(hit)).map(h => decodeURIComponent(h).slice(0, 900)).join(' ## '));
    await assertState(other);
    await assertState(page);
    assert.deepEqual((await cases.context.cookies()).map(c => c.name), ['essential-fixture']);
    assert.equal(await page.evaluate(() => sessionStorage.getItem('form-fixture')), 'retained');
    assert.deepEqual(cases.errors, []);
    await cases.context.close();

    for (const raw of ['{corrupt', JSON.stringify({
      version: 2, analytics: true, marketing: true,
      updatedAt: new Date(Date.now() - 181 * 86400000).toISOString(),
    }), 'legacy', 'v1']) {
      const fixture = await setup(browser, width);
      const page = await fixture.context.newPage();
      await page.addInitScript(({ key, legacyKey, raw }) => {
        if (raw === 'legacy') localStorage.setItem(legacyKey, 'accepted');
        else if (raw === 'v1') localStorage.setItem(oldKey, JSON.stringify({ version: 1, analytics: true, marketing: true, updatedAt: new Date().toISOString() }));
        else localStorage.setItem(key, raw);
      }, { key, legacyKey, oldKey, raw });
      await visit(page, '/');
      await banner(page).waitFor({ state: 'visible' });
      assert.deepEqual(await page.evaluate(() => window.brucleanConsent.getConsentMode()), deny);
      assert.equal(await page.evaluate(key => localStorage.getItem(key), legacyKey), null);
      assert.equal(await page.evaluate(key => localStorage.getItem(key), oldKey), null, 'v1 consent is not migrated');
      assert.deepEqual(fixture.attempts, [], 'expired or legacy consent must not load analytics');
      await fixture.context.close();
    }

    const race = await setup(browser, width, { gtagDelay: 3000 });
    const racePage = await race.context.newPage();
    await visit(racePage, '/');
    await banner(racePage).waitFor({ state: 'visible' });
    await accept(banner(racePage));
    await settings(racePage);
    await reject(dialog(racePage));
    await racePage.waitForTimeout(6000);
    assert.deepEqual(race.collects, [], 'withdrawal during loading must prevent all hits');
    await race.context.close();

    const noStorage = await setup(browser, width);
    const restricted = await noStorage.context.newPage();
    await restricted.addInitScript(() => {
      Object.defineProperty(window, 'localStorage', { get() { throw new DOMException('Denied', 'SecurityError'); } });
    });
    await visit(restricted, '/');
    await banner(restricted).waitFor({ state: 'visible' });
    await accept(banner(restricted));
    assert.equal(await restricted.evaluate(() => window.brucleanConsent.getConsentMode().analytics_storage), 'granted');
    await restricted.reload({ waitUntil: 'domcontentloaded' });
    await banner(restricted).waitFor({ state: 'visible' });
    assert.deepEqual(await restricted.evaluate(() => window.brucleanConsent.getConsentMode()), deny);
    assert.deepEqual(noStorage.errors, []);
    await noStorage.context.close();

    const leads = await setup(browser, width);
    const form = await leads.context.newPage();
    await visit(form, '/');
    for (const [selector, value] of [['#name', 'Privacy Fixture'], ['#phone', '000000000'],
      ['#email', 'privacy-fixture@example.invalid'], ['#message', 'privacy-fixture-lead']]) {
      await form.locator(selector).fill(value);
    }
    await form.locator('#contact-form button[type=submit]').click();
    await form.locator('#form-success').waitFor({ state: 'visible' });
    assert.equal(await form.locator('#name').inputValue(), '');
    leads.setFailure();
    await form.locator('#name').fill('Privacy Fixture');
    await form.locator('#phone').fill('000000000');
    await form.locator('#message').fill('privacy-fixture-lead');
    const handledAlert = form.waitForEvent('dialog').then(async alert => {
      assert.match(alert.message(), /Nie udało się/);
      await alert.dismiss();
    });
    await Promise.all([handledAlert, form.locator('#contact-form button[type=submit]').click()]);
    await assertState(form, { stored: false });
    assert.equal(await form.locator('#name').inputValue(), 'Privacy Fixture');
    await leads.context.close();

    const chat = await setup(browser, width);
    const chatPage = await chat.context.newPage();
    await visit(chatPage, '/');
    await chatPage.locator('#bc-widget-btn').click();
    await chatPage.locator('#bc-widget-input').fill('privacy-fixture-chat');
    await chatPage.locator('#bc-widget-send').click();
    await chatPage.getByText('Odpowiedź testowa z atrapy').waitFor({ state: 'visible' });
    await assertState(chatPage, { stored: false });
    await chat.context.close();

    const keyboard = await setup(browser, width);
    const kb = await keyboard.context.newPage();
    await visit(kb, '/');
    await footer(kb).focus();
    await kb.keyboard.press('Enter');
    const option = dialog(kb).getByRole('checkbox', { name: 'Analityczne' });
    assert(await option.evaluate(el => el === document.activeElement && el.matches(':focus-visible')));
    await kb.keyboard.press('Space');
    assert(await option.isChecked());
    await kb.keyboard.press('Escape');
    assert(await footer(kb).evaluate(el => el === document.activeElement));
    await assertState(kb, { stored: false });
    await keyboard.context.close();
  }
  assert.equal(visits.cleanAndReject, 118);
  assert.equal(visits.noJavaScript, 118);
  assert.deepEqual(records.mockedWorkers, { '/lead': 4, '/chat': 2 });
  // Apart from the GA4 loader and its intercepted hits, no optional request is allowed.
  assert.deepEqual(records.optionalAttempted, [], 'unexpected tracking attempt');
  assert(records.gtagLoads > 0 && records.collects > 0);
  assert.deepEqual(records.optionalCompleted, []);
  assert.deepEqual(records.unexpected, []);
  console.log('Consent verified:', JSON.stringify({ visits, ...records, screenshots }));
} finally {
  await writeFile(resolve(evidence, 'network-evidence.json'), JSON.stringify({ visits, ...records, screenshots }, null, 2) + '\n');
  await browser.close();
  await new Promise(done => server.close(done));
}
