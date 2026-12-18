// T-019: sprawdza ścieżki kontaktu (tel na pierwszym ekranie, wybór usługi, wysyłka z mockiem).
// Uruchom: npm run check:contact [katalog-na-zrzuty]. Nie wysyła żadnych prawdziwych zgłoszeń.
import { chromium } from 'playwright';
import fs from 'node:fs';
import http from 'node:http';
import { join, extname } from 'node:path';
import { execSync } from 'node:child_process';
const root = process.cwd();
const types = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml', '.json': 'application/json' };
const server = http.createServer((req, res) => {
  let p = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  if (p.endsWith('/')) p += 'index.html';
  const f = join(root, p);
  if (!f.startsWith(root) || !fs.existsSync(f)) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { 'content-type': types[extname(f)] || 'application/octet-stream' });
  fs.createReadStream(f).pipe(res);
}).listen(0);
const base = 'http://localhost:' + server.address().port;
const outDir = process.argv[2];
const target = ['/', '/dla-biznesu/', '/dla-biznesu/wspolnoty-mieszkaniowe.html', '/dla-biznesu/zarzadcy-nieruchomosci.html', '/dla-biznesu/obiekty-komercyjne-i-przemyslowe.html', '/uslugi/lokalizacja-nieszczelnosci-dachow.html', '/uslugi/naprawa-uszczelnianie-dachow.html', '/uslugi/naprawa-elewacji.html'];
let fail = 0; const ok = (c, m) => { if (!c) { fail++; console.log('FAIL', m); } };
  const b = await chromium.launch({ executablePath: process.env.CONTACT_CHROMIUM || process.env.CONSENT_CHROMIUM || undefined });
  const real = [];
  for (const [w, h] of [[360, 740], [390, 844], [1440, 900]]) {
    const ctx = await b.newContext({ viewport: { width: w, height: h } });
    await ctx.route(/workers\.dev/, r => { real.push(r.request().url()); r.abort(); });
    await ctx.route(/fonts\.g|google/, r => r.abort());
    for (const p of target) {
      const pg = await ctx.newPage();
      await pg.goto(base + p, { waitUntil: 'domcontentloaded' });
      const r = await pg.evaluate(() => {
        const vis = a => { const r = a.getBoundingClientRect(), s = getComputedStyle(a); return r.width > 0 && r.height > 0 && r.top >= 0 && r.bottom <= innerHeight && s.visibility !== 'hidden'; };
        const tel = [...document.querySelectorAll('a[href^="tel:"]')].filter(vis);
        return { tel: tel.length, telHref: tel.map(a => a.getAttribute('href')), overflow: document.documentElement.scrollWidth - innerWidth, telH: tel.map(a => Math.round(a.getBoundingClientRect().height)) };
      });
      ok(r.tel >= 1, `${w} ${p} tel in first screen`);
      ok(r.telHref.every(x => x === 'tel:+48797584863'), `${w} ${p} tel number`);
      ok(r.overflow <= 0, `${w} ${p} horizontal overflow ${r.overflow}`);
      console.log(w, p, 'tel_first_screen=' + r.tel, 'heights=' + r.telH.join(','), 'overflow=' + r.overflow);
      if (outDir && w !== 1440) await pg.screenshot({ path: `${outDir}/${w}${p.replace(/\W+/g, '_')}.png` });
      await pg.close();
    }
    await ctx.close();
  }
  // Preselect: every ?usluga= link on the site maps to an option
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 } });
  const posted = [];
  await ctx.route(/workers\.dev\/lead/, async r => { posted.push(r.request().postData()); await r.fulfill({ status: 200, contentType: 'application/json', body: '{"ok":true}' }); });
  await ctx.route(/workers\.dev\/(?!lead)|fonts\.g|google/, r => r.abort());
  const keys = new Map();
  for (const f of execSync('git ls-files "*.html"', { cwd: root }).toString().trim().split('\n')) {
    for (const m of fs.readFileSync(join(root, f), 'utf8').matchAll(/href="\/\?usluga=([^"#]+)#kontakt"/g)) keys.set(m[1], f);
  }
  const pg = await ctx.newPage();
  for (const [k, f] of keys) {
    await pg.goto(`${base}/?usluga=${k}#kontakt`, { waitUntil: 'domcontentloaded' });
    const sel = await pg.$eval('#service-type', s => ({ key: s.selectedOptions[0].dataset.usluga, val: s.value, sum: document.getElementById('sum-service').textContent }));
    ok(sel.key === k, `preselect ${k} (from ${f}) got ${sel.key}`);
    console.log('preselect', k, '→', sel.val, '|', sel.sum);
  }
  await pg.goto(`${base}/?usluga=nieznana#kontakt`); ok(await pg.$eval('#service-type', s => s.selectedIndex) === 0, 'unknown key keeps default');
  await pg.goto(`${base}/#kontakt`); ok(await pg.$eval('#service-type', s => s.selectedIndex) === 0, 'no key keeps default');
  // Mocked submission
  await pg.goto(`${base}/?usluga=rynny#kontakt`);
  await pg.fill('#name', 'TEST T-019 (mock)'); await pg.fill('#phone', '000000000');
  await pg.click('#contact-form [type=submit]');
  await pg.waitForTimeout(500);
  const body = posted[0] || '';
  ok(/name="service-type"\r\n\r\ninne\r\n/.test(body), 'service-type stays compatible (inne)');
  ok(/Usługa: Czyszczenie i naprawa rynien/.test(body), 'message carries service name');
  ok(await pg.isVisible('#form-success'), 'success message shown on mocked 200');
  await pg.goto(`${base}/?usluga=dachy#kontakt`);
  await pg.fill('#name', 'TEST'); await pg.fill('#phone', '000000000'); await pg.click('#contact-form [type=submit]'); await pg.waitForTimeout(400);
  ok(/name="service-type"\r\n\r\ndachy\r\n/.test(posted[1] || ''), 'legacy value unchanged (dachy)');
  // honeypot
  await pg.goto(`${base}/#kontakt`); await pg.evaluate(() => document.getElementById('website').value = 'bot');
  await pg.fill('#name', 'x'); await pg.fill('#phone', '1'); await pg.click('#contact-form [type=submit]'); await pg.waitForTimeout(300);
  ok(posted.length === 2, 'honeypot blocks submit');
  // keyboard: call button reachable by Tab on mobile home
  await pg.goto(`${base}/`); let found = false;
  for (let i = 0; i < 6 && !found; i++) { await pg.keyboard.press('Tab'); found = await pg.evaluate(() => document.activeElement?.getAttribute('aria-label') === 'Zadzwoń: +48 797 584 863'); }
  ok(found, 'call button reachable by keyboard');
  console.log('mock posts:', posted.length, 'real worker requests:', real.length, 'keys:', keys.size);
  ok(real.length === 0, 'no real worker requests');
  console.log(fail ? `${fail} FAILED` : 'ALL PASS');
  await b.close(); server.close(); process.exit(fail ? 1 : 0);
