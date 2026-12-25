// Anonimowe liczniki: strona działa pod prawdziwą domeną, ale cały ruch jest przechwycony. Nic nie wychodzi do sieci.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { extname, join } from 'node:path';
import { chromium } from 'playwright';

const types = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.webp': 'image/webp' };
const browser = await chromium.launch({ executablePath: process.env.CONTACT_CHROMIUM || process.env.CONSENT_CHROMIUM || undefined });
async function open(path, { init = '', referer, statsDown } = {}) {
  const context = await browser.newContext({ viewport: { width: 390, height: 844 } });
  await context.addInitScript(`Object.defineProperty(navigator,'webdriver',{get:()=>false});${init}`);
  const sent = [];
  await context.route('**/*', route => {
    const url = new URL(route.request().url());
    if (url.hostname === 'bruclean-stats.autoalexai.workers.dev') {
      sent.push({ body: JSON.parse(route.request().postData()), headers: route.request().headers() });
      return statsDown ? route.abort() : route.fulfill({ status: 204 });
    }
    if (url.pathname === '/lead') return route.fulfill({ status: 200, headers: { 'Access-Control-Allow-Origin': 'https://brucleanservice.pl' }, json: { ok: true } });
    if (url.hostname !== 'brucleanservice.pl') return route.abort();
    const file = join('.', url.pathname.endsWith('/') ? url.pathname + 'index.html' : url.pathname);
    return fs.existsSync(file) ? route.fulfill({ body: fs.readFileSync(file), contentType: types[extname(file)] || 'application/octet-stream' }) : route.fulfill({ status: 404 });
  });
  const page = await context.newPage();
  await page.goto('https://brucleanservice.pl' + path, { referer });
  await page.waitForTimeout(200);
  return { page, context, sent, kinds: () => sent.map(s => s.body.t) };
}

let s = await open('/?usluga=dachy&phone=600000000', { referer: 'https://chatgpt.com/c/tajne' });
assert.deepEqual(s.sent.map(x => x.body), [{ t: 'view', p: '/', d: 'm' }, { t: 'visit', p: '/', d: 'm', r: 'chatgpt.com' }]);
assert(s.sent.every(x => !x.headers.cookie && !x.headers.referer));
assert.equal(await s.page.evaluate(() => document.cookie + localStorage.length + sessionStorage.length), '00');
await s.page.evaluate(() => {
  document.addEventListener('click', e => { if (e.target.closest('a')) e.preventDefault(); });
  for (const q of ['a[href^="tel:"]', 'a[href^="mailto:"]', 'a[href^="https://wa.me/"]', '#bc-widget-btn']) document.querySelector(q).click();
});
await s.page.fill('#name', 'TEST'); await s.page.fill('#phone', '000000000'); await s.page.fill('#location', 'Kraków');
await s.page.evaluate(() => document.querySelector('#contact-form').requestSubmit());
await s.page.waitForTimeout(300);
assert.deepEqual(s.kinds().slice(2).filter(t => !['section', 'form_seen'].includes(t)), ['tel', 'email', 'whatsapp', 'chat_open', 'form_start', 'form_sent']);
assert(!/TEST|000000000|Kraków/.test(JSON.stringify(s.sent.map(x => x.body))), 'dane klienta w statystyce');
await s.context.close();

s = await open('/uslugi/mycie-dachow.html', { referer: 'https://brucleanservice.pl/' });
assert.deepEqual(s.kinds(), ['view'], 'przejście wewnętrzne to nie nowe wejście'); await s.context.close();
for (const init of ["Object.defineProperty(navigator,'globalPrivacyControl',{get:()=>true})", "Object.defineProperty(navigator,'doNotTrack',{get:()=>'1'})"]) {
  s = await open('/', { init }); assert.deepEqual(s.kinds(), []); await s.context.close();
}
s = await open('/', { statsDown: true });
await s.page.fill('#name', 'TEST'); await s.page.fill('#phone', '000000000'); await s.page.fill('#location', 'Kraków');
await s.page.evaluate(() => document.querySelector('#contact-form').requestSubmit());
await s.page.locator('#form-success').waitFor({ state: 'visible', timeout: 3000 });
await s.context.close();

// Obejrzane części: tylko po sekundzie na ekranie, raz na otwarcie, bez treści formularza.
s = await open('/');
const parts = () => s.sent.filter(x => x.body.t === 'section').map(x => x.body.s);
const show = selector => s.page.evaluate(q => document.querySelector(q).scrollIntoView({ behavior: 'instant' }), selector);
await s.page.waitForTimeout(1300);
assert.deepEqual(s.kinds(), ['view', 'visit'], 'bez przewijania nic nie jest obejrzane');
await show('#opinie'); await s.page.waitForTimeout(300); await show('#hero'); await s.page.waitForTimeout(1200);
assert.deepEqual(parts(), [], 'szybkie przewinięcie się nie liczy');
for (const id of ['#opinie', '#faq', '#opinie', '#kontakt']) { await show(id); await s.page.waitForTimeout(1300); }
assert.deepEqual([...new Set(parts())].length, parts().length, 'część liczona raz');
assert(parts().includes('opinie') && parts().includes('pytania'));
assert.equal(s.kinds().filter(t => t === 'form_seen').length, 1); assert(!s.kinds().includes('form_start'));
await s.page.locator('#name').pressSequentially('Tajne'); await s.page.locator('#phone').pressSequentially('600');
await s.page.waitForTimeout(100);
assert.equal(s.kinds().filter(t => t === 'form_start').length, 1);
assert(s.sent.every(x => Object.keys(x.body).every(k => ['t', 'p', 'd', 'r', 's'].includes(k))) && !JSON.stringify(s.sent.map(x => x.body)).includes('Tajne'));
await s.context.close();
s = await open('/uslugi/mycie-dachow.html');
await s.page.evaluate(() => [...document.querySelectorAll('h2')].find(h => h.textContent.includes('Ile kosztuje')).scrollIntoView({ behavior: 'instant' }));
await s.page.waitForTimeout(1300); assert(parts().includes('cena')); await s.context.close();
await browser.close();
console.log('ALL PASS');
