// T-019: sprawdza ścieżki kontaktu (tel na pierwszym ekranie, wybór usługi, wysyłka z mockiem).
// Uruchom: npm run check:contact [katalog-na-zrzuty]. Nie wysyła żadnych prawdziwych zgłoszeń:
// żądania do Workera są przechwytywane, a serwer testowy słucha tylko na 127.0.0.1.
import { chromium } from 'playwright';
import fs from 'node:fs';
import http from 'node:http';
import { extname, isAbsolute, join, relative, resolve } from 'node:path';

const root = resolve(process.cwd());
const outDir = process.argv[2];
const phone = 'tel:+48797584863';

// Strony z kluczem usługi, którą formularz ma wybrać po kliknięciu „Wycena” / „Kontakt”.
const pageKeys = {
  'uslugi/mycie-kostki-brukowej.html': 'kostka',
  'uslugi/mycie-elewacji.html': 'elewacje',
  'uslugi/mycie-dachow.html': 'dachy',
  'uslugi/prace-wysokosciowe.html': 'wysokosciowe',
  'uslugi/czyszczenie-rynien.html': 'rynny',
  'uslugi/czyszczenie-przemyslowe.html': 'przemyslowe',
  'uslugi/malowanie-impregnacja.html': 'malowanie',
  'uslugi/sprzatanie-pomieszczen.html': 'sprzatanie',
  'uslugi/pranie-tapicerki.html': 'tapicerka',
  'uslugi/montaz-plotkow-sniegowych.html': 'plotki',
  'uslugi/odsniezanie-dachow.html': 'odsniezanie',
  'uslugi/mycie-okien.html': 'okna',
  'uslugi/lokalizacja-nieszczelnosci-dachow.html': 'nieszczelnosci',
  'uslugi/naprawa-uszczelnianie-dachow.html': 'naprawa-dachu',
  'uslugi/naprawa-elewacji.html': 'naprawa-elewacji',
  'uslugi/zabezpieczenie-przed-ptakami.html': 'ptaki',
  'lokalizacje/mycie-dachow-skawina.html': 'dachy',
  'lokalizacje/mycie-dachow-wieliczka.html': 'dachy',
  'lokalizacje/mycie-elewacji-skawina.html': 'elewacje',
  'lokalizacje/mycie-elewacji-wieliczka.html': 'elewacje',
  'lokalizacje/mycie-kostki-brukowej-skawina.html': 'kostka',
  'lokalizacje/mycie-kostki-brukowej-wieliczka.html': 'kostka',
  'dla-biznesu/index.html': 'obsluga',
  'dla-biznesu/wspolnoty-mieszkaniowe.html': 'obsluga',
  'dla-biznesu/zarzadcy-nieruchomosci.html': 'obsluga',
  'dla-biznesu/obiekty-komercyjne-i-przemyslowe.html': 'obsluga',
};

// Oczekiwana pozycja formularza: [wartość service-type wysyłana do Workera, nazwa usługi].
// Źródło: content/services.json (jedyny katalog usług).
const options = Object.fromEntries(JSON.parse(fs.readFileSync(join(root, 'content/services.json'), 'utf8'))
  .map(s => [s.id, [s.formValue, s.name]]));

// Strony, na których telefon ma być widoczny bez przewijania.
const firstScreen = ['/', '/o-firmie.html', '/jak-pracujemy.html', '/dla-biznesu/', '/dla-biznesu/wspolnoty-mieszkaniowe.html',
  '/dla-biznesu/zarzadcy-nieruchomosci.html', '/dla-biznesu/obiekty-komercyjne-i-przemyslowe.html',
  '/uslugi/lokalizacja-nieszczelnosci-dachow.html', '/uslugi/naprawa-uszczelnianie-dachow.html',
  '/uslugi/naprawa-elewacji.html',
  ...Object.keys(pageKeys).filter(file => /^(uslugi|lokalizacje)\//.test(file) && !/naprawa|nieszczelnosci/.test(file)).map(file => '/' + file),
  ...fs.readdirSync(join(root, 'blog')).filter(file => file.endsWith('.html')).map(file => '/blog/' + file)];
const viewports = [[320, 640], [360, 740], [390, 844], [768, 1024], [800, 768], [800, 800], [1023, 768], [1024, 768], [1100, 800], [1199, 800], [1200, 800], [1279, 800], [1440, 900]];

let fail = 0;
const ok = (condition, message) => { if (!condition) { fail++; console.log('FAIL', message); } };

// Statyczne źródła: każda strona z listy linkuje do formularza wyłącznie właściwym kluczem.
for (const [file, key] of Object.entries(pageKeys)) {
  const html = fs.readFileSync(join(root, file), 'utf8');
  const links = [...html.matchAll(/href="([^"]*#kontakt)"/g)].map(m => m[1]);
  ok(links.length > 0, `${file}: brak linku do formularza`);
  ok(links.every(href => href === `/?usluga=${key}#kontakt`), `${file}: linki ${[...new Set(links)].join(', ')} zamiast /?usluga=${key}#kontakt`);
}

const types = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript',
  '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.json': 'application/json' };
const server = http.createServer((req, res) => {
  let path = decodeURIComponent(new URL(req.url, 'http://127.0.0.1').pathname);
  if (path.endsWith('/')) path += 'index.html';
  const file = resolve(root, '.' + path);
  const inside = relative(root, file);
  if (!inside || inside.startsWith('..') || isAbsolute(inside) || !fs.existsSync(file) || !fs.statSync(file).isFile()) {
    res.writeHead(404); return res.end();
  }
  res.writeHead(200, { 'content-type': types[extname(file)] || 'application/octet-stream' });
  fs.createReadStream(file).pipe(res);
});
await new Promise(done => server.listen(0, '127.0.0.1', done));
const base = 'http://127.0.0.1:' + server.address().port;

const browser = await chromium.launch({ executablePath: process.env.CONTACT_CHROMIUM || process.env.CONSENT_CHROMIUM || undefined });
const realWorker = [];
const blockExternal = async context => {
  await context.route(/workers\.dev/, route => { realWorker.push(route.request().url()); route.abort(); });
  await context.route(/fonts\.g|google/, route => route.abort());
};

for (const [width, height] of viewports) {
  const context = await browser.newContext({ viewport: { width, height } });
  await blockExternal(context);
  for (const path of firstScreen) {
    const page = await context.newPage();
    await page.goto(base + path, { waitUntil: 'domcontentloaded' });
    const result = await page.evaluate(() => {
      const visible = a => { const r = a.getBoundingClientRect(), s = getComputedStyle(a);
        return r.width > 0 && r.height > 0 && r.top >= 0 && r.bottom <= innerHeight && s.visibility !== 'hidden'; };
      const tel = [...document.querySelectorAll('a[href^="tel:"]')].filter(visible);
      // Nagłówek (zmieniany w T-019) nie może wychodzić poza ekran ani przewijać się w poziomie.
      const header = document.querySelector('header');
      const shown = [...header.querySelectorAll('a, button, img, span')]
        .filter(e => e.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true }));
      // Pierwsza wizyta: baner prywatności jest otwarty i nie może zasłaniać kontaktu.
      const onTop = a => { const r = a.getBoundingClientRect(); return a.contains(document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2)); };
      const banner = !!document.querySelector('.privacy-banner')?.checkVisibility();
      const telOnTop = shown.some(e => e.matches('a[href^="tel:"]') && onTop(e));
      const formOnTop = [...document.querySelectorAll('main a[href*="#kontakt"]')].filter(visible).some(onTop);
      const headerTel = shown.filter(e => e.matches('a[href^="tel:"]')).length;
      const logo = header.querySelector('img').getBoundingClientRect();
      const headerOverflow = Math.max(0, ...shown.map(e => Math.round(e.getBoundingClientRect().right - innerWidth)));
      // Treść wychodząca poza prawą krawędź ekranu (body ma overflow-x: hidden, więc scrollWidth tego nie pokaże).
      // Pomijamy elementy przycinane celowo przez kontener węższy niż ekran (np. slider).
      const clippedByContainer = e => { for (let p = e.parentElement; p && p !== document.body; p = p.parentElement) {
        if (getComputedStyle(p).overflowX !== 'visible' && p.getBoundingClientRect().right <= innerWidth + 1) return true; } return false; };
      const outside = [...document.querySelectorAll('main *, section *')]
        .filter(e => !e.children.length && e.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true }) &&
          getComputedStyle(e).position !== 'fixed' && e.getBoundingClientRect().right > innerWidth + 1 && !clippedByContainer(e))
        .map(e => e.tagName + ':' + (e.textContent || e.className || '').trim().slice(0, 30));
      // Tekst szerszy niż własny blok (np. whitespace-nowrap w wąskiej karcie) — widoczny jako ucięty.
      for (const e of document.querySelectorAll('main p, main h1, main h2, main h3, section p, section h2, section h3')) {
        if (e.clientWidth && e.scrollWidth > e.clientWidth + 1 && e.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true })) {
          outside.push(e.tagName + ' szerszy o ' + (e.scrollWidth - e.clientWidth) + 'px: ' + e.textContent.trim().slice(0, 30));
        }
      }
      return { hrefs: tel.map(a => a.getAttribute('href')), overflow: document.documentElement.scrollWidth - innerWidth, headerOverflow, banner, telOnTop, formOnTop, headerTel, logoRatio: logo.width / logo.height, outside };
    });
    ok(result.hrefs.length >= 1, `${width} ${path}: brak telefonu na pierwszym ekranie`);
    ok(result.hrefs.every(href => href === phone), `${width} ${path}: inny numer ${result.hrefs}`);
    ok(result.banner, `${width} ${path}: brak banera prywatności, sprawdzenie zasłaniania nic nie znaczy`);
    ok(result.telOnTop, `${width} ${path}: telefon w nagłówku zasłonięty`);
    if (path.startsWith('/dla-biznesu/') && width < 1024 && height >= 740) ok(result.formOnTop, `${width} ${path}: przycisk wyceny niewidoczny na pierwszym ekranie`);
    ok(result.headerTel === 1, `${width} ${path}: przycisków telefonu w nagłówku: ${result.headerTel}, ma być 1`);
    ok(result.logoRatio > 2, `${width} ${path}: ściśnięte logo (proporcja ${result.logoRatio.toFixed(2)})`);
    // T-036: przy pełnym menu logo ma swoją szerokość, a numer i pozycje menu mieszczą się w jednym wierszu.
    if (width >= 1024 && await page.$('header nav.gap-8')) {
      const row = await page.evaluate(() => { const box = e => e.getBoundingClientRect();
        const nav = document.querySelector('header nav.gap-8'), tel = [...document.querySelectorAll('header a[href^="tel:"]')].find(e => e.checkVisibility());
        return { logo: box(document.querySelector('header img')).width, tel: box(tel).height,
          wrapped: [...nav.querySelectorAll(':scope > a')].filter(e => box(e).height > 24).map(e => e.textContent.trim()) }; });
      ok(row.logo >= 127 && row.tel <= 44 && !row.wrapped.length, `${width} ${path}: ciasny nagłówek, logo ${row.logo}px, telefon ${row.tel}px, menu w dwóch wierszach: ${row.wrapped}`);
    }
    // T-036: rozwinięte „Usługi” w całości mieści się między krawędziami ekranu.
    if (width >= 1024 && await page.$('header nav .group > .top-full')) {
      await page.hover('header nav .group > button, header nav .group > a');
      const panel = await page.evaluate(() => { const e = document.querySelector('header nav .group > .top-full'), r = e.getBoundingClientRect();
        return { left: r.left, right: innerWidth - r.right, open: getComputedStyle(e).visibility === 'visible' }; });
      ok(panel.open && panel.left >= 0 && panel.right >= 0, `${width} ${path}: menu „Usługi” poza ekranem lub zamknięte: ${JSON.stringify(panel)}`);
      await page.mouse.move(0, height - 1);
    }
    ok(result.headerOverflow <= 0, `${width} ${path}: nagłówek wychodzi poza ekran o ${result.headerOverflow}px`);
    ok(result.overflow <= 0, `${width} ${path}: przewijanie w poziomie ${result.overflow}px`);
    ok(!result.outside.length, `${width} ${path}: treść poza ekranem: ${result.outside.slice(0, 3).join(' | ')}`);
    // T-035: blog ma w nagłówku telefon i wycenę obok siebie.
    if (path.startsWith('/blog/')) {
      const row = await page.$$eval('header a[href^="tel:"], header a[href*="#kontakt"]', list => list.map(a => { const b = a.getBoundingClientRect();
        return { top: b.top + b.height / 2, height: b.height, onTop: a.contains(document.elementFromPoint(b.left + b.width / 2, b.top + b.height / 2)) }; }));
      ok(row.length === 2 && row.every(b => b.onTop && b.height >= 40) && Math.abs(row[0].top - row[1].top) <= 1, `${width} ${path}: telefon i wycena nie stoją w jednym rzędzie nagłówka`);
    }
    // Otwarte menu mobilne: każdy link musi być klikalny, także przy otwartym banerze prywatności.
    if (width < 1024 && await page.locator('#mobile-menu-btn').count()) {
      await page.click('#mobile-menu-btn');
      const covered = await page.evaluate(() => [...document.querySelectorAll('#mobile-menu a')]
        .filter(a => a.checkVisibility()).filter(a => {
          a.scrollIntoView({ block: 'nearest' });
          const r = a.getBoundingClientRect();
          return !a.contains(document.elementFromPoint(r.left + Math.min(r.width / 2, 60), r.top + r.height / 2));
        }).map(a => a.textContent.trim().slice(0, 25)));
      ok(!covered.length, `${width} ${path}: zasłonięte linki w menu: ${covered.join(' | ')}`);
      // T-035: ikona składa się w krzyżyk i wraca; stan zna też czytnik ekranu.
      const icon = () => page.$eval('#mobile-menu-btn', b => { const s = b.querySelector('.menu-icon');
        if (!s) return 'brak ikony';
        return [b.getAttribute('aria-expanded'), getComputedStyle(s).backgroundColor === 'rgba(0, 0, 0, 0)', getComputedStyle(s, '::before').transform.startsWith('matrix(0.707')].join(); });
      await page.waitForTimeout(250);
      const opened = await icon();
      await page.click('#mobile-menu-btn'); await page.waitForTimeout(250);
      ok(opened === 'true,true,true' && await icon() === 'false,false,false', `${width} ${path}: ikona menu ${opened} / ${await icon()}`);
    }
    console.log(width, path, 'tel=' + result.hrefs.length, 'overflow=' + result.overflow, 'header=' + result.headerOverflow);
    if (outDir && width <= 390) await page.screenshot({ path: `${outDir}/${width}${path.replace(/\W+/g, '_')}.png` });
    await page.close();
  }
  await context.close();
}

const context = await browser.newContext({ viewport: { width: 390, height: 844 } });
const posted = [];
await context.route(/workers\.dev\/lead/, async route => {
  posted.push(route.request().postData() || '');
  await route.fulfill({ status: 200, contentType: 'application/json', body: '{"ok":true}' });
});
await context.route(/workers\.dev\/(?!lead)/, route => { realWorker.push(route.request().url()); route.abort(); });
await context.route(/fonts\.g|google/, route => route.abort());
const page = await context.newPage();
const field = (body, name) => body.match(new RegExp(`name="${name}"\\r\\n\\r\\n([\\s\\S]*?)\\r\\n--`))?.[1];

// Formularz zawiera dokładnie oczekiwane pozycje.
await page.goto(base + '/', { waitUntil: 'domcontentloaded' });
const listed = await page.$$eval('#service-type option', list => list.map(o => [o.dataset.usluga, o.value, o.textContent.trim()]));
ok(JSON.stringify(listed) === JSON.stringify(Object.entries(options).map(([k, [v, t]]) => [k, v, t])), 'lista pozycji formularza różni się od oczekiwanej');

// Każdy klucz: wybór, podsumowanie i wysłana wiadomość (mock).
for (const [key, [value, label]] of Object.entries(options)) {
  await page.goto(`${base}/?usluga=${key}#kontakt`, { waitUntil: 'domcontentloaded' });
  const state = await page.$eval('#service-type', s => ({ key: s.selectedOptions[0].dataset.usluga, summary: document.getElementById('sum-service').textContent }));
  ok(state.key === key, `?usluga=${key}: wybrano ${state.key}`);
  ok(state.summary === label, `?usluga=${key}: podsumowanie „${state.summary}”`);
  await page.fill('#name', 'TEST T-019 (mock)');
  await page.fill('#phone', '000000000'); await page.fill('#location', 'Zabierzów');
  const before = posted.length;
  await page.click('#contact-form [type=submit]');
  for (let i = 0; i < 20 && posted.length === before; i++) await page.waitForTimeout(50);
  const body = posted[before] || '';
  ok(field(body, 'service-type') === value, `?usluga=${key}: service-type=${field(body, 'service-type')} zamiast ${value}`);
  ok((field(body, 'message') || '').split(/\r?\n/)[0] === 'Usługa: ' + label, `?usluga=${key}: pierwsza linia wiadomości „${(field(body, 'message') || '').split(/\r?\n/)[0]}”`);
}
ok(await page.locator('#form-success').waitFor({ state: 'visible', timeout: 3000 }).then(() => true, () => false), 'brak komunikatu sukcesu po odpowiedzi 200 (mock)');

for (const url of ['/?usluga=nieznana#kontakt', '/#kontakt', '/']) {
  await page.goto(base + url, { waitUntil: 'domcontentloaded' });
  ok(await page.$eval('#service-type', s => s.selectedIndex) === 0, `${url}: zmieniono pozycję domyślną`);
}

// T-033: krótki formularz. Oczekiwane dodatki i metraż dla każdej usługi, niezależnie od data-uslugi w HTML.
const I = 'Impregnacja', O = 'Usuwanie plam z oleju', B = 'Preparat biobójczy', W = 'Prace na wysokości';
const expectedExtras = { kostka: [I, O, B], elewacje: [I, B, W], dachy: [I, B, W], okna: [W], rynny: [W], nieszczelnosci: [W],
  'naprawa-dachu': [W], 'naprawa-elewacji': [W], renowacja: [I, B, W], wysokosciowe: [], malowanie: [I, B, W], piaskowanie: [I, W],
  przemyslowe: [O, W], sprzatanie: [], tapicerka: [], obsluga: [I, O, B, W], ptaki: [W], plotki: [W], odsniezanie: [W], inne: [I, O, B, W] };
const withoutArea = ['rynny', 'nieszczelnosci', 'ptaki', 'plotki', 'tapicerka'];
const setSlider = value => page.$eval('#area', (el, v) => { el.value = v; el.dispatchEvent(new Event('input', { bubbles: true })); }, value);
const submit = async () => {
  const count = posted.length;
  await page.click('#contact-form [type=submit]');
  for (let i = 0; i < 20 && posted.length === count; i++) await page.waitForTimeout(50);
  return posted.length > count ? (field(posted[count], 'message') || '').split(/\r?\n/) : null;
};
for (const width of [320, 390, 768, 800, 1024, 1440]) {
  await page.setViewportSize({ width, height: 844 });
  await page.goto(base + '/', { waitUntil: 'domcontentloaded' });
  const box = await page.evaluate(() => {
    const form = document.getElementById('contact-form');
    return { open: document.getElementById('form-details').open, overflow: document.documentElement.scrollWidth - innerWidth,
      height: form.querySelector('[type=submit]').getBoundingClientRect().bottom - form.getBoundingClientRect().top };
  });
  ok(!box.open, `${width}: szczegóły powinny być zwinięte`);
  ok(box.height <= 700, `${width}: do końca przycisku ${Math.round(box.height)} px zamiast najwyżej 700`);
  await page.focus('#form-details summary'); await page.keyboard.press('Enter');
  ok(await page.locator('#message').isVisible(), `${width}: szczegóły nie otwierają się z klawiatury`);
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
  ok(box.overflow <= 0 && overflow <= 0, `${width}: poziome przewijanie`);
}
await page.setViewportSize({ width: 390, height: 844 });
for (const key of Object.keys(options)) {
  await page.goto(`${base}/?usluga=${key}#kontakt`, { waitUntil: 'domcontentloaded' });
  await page.click('#form-details summary');
  const shown = await page.$$eval('input[name="extras"]', list => list.filter(e => e.checkVisibility()).map(e => e.value));
  ok(JSON.stringify(shown) === JSON.stringify(expectedExtras[key]), `?usluga=${key}: dodatki ${shown.join(', ')}`);
  ok(await page.locator('#area').isVisible() === !withoutArea.includes(key), `?usluga=${key}: widoczność metrażu`);
}

// Metraż trafia do wiadomości tylko wtedy, gdy podał go klient.
await page.goto(base + '/', { waitUntil: 'domcontentloaded' });
ok(await page.textContent('#sum-area') === 'nie podano' && !(await page.textContent('#sum-price')).includes('ok.'), 'podsumowanie zakłada metraż, którego klient nie podał');
await page.fill('#name', 'TEST'); await page.fill('#phone', '000000000'); await page.fill('#location', 'Zabierzów');
let lines = await submit();
ok(lines?.[1] === 'Powierzchnia: nie podano', `bez suwaka: „${lines?.[1]}”`);
await page.click('#form-details summary');
await page.fill('#name', 'TEST'); await page.fill('#phone', '000000000'); await page.fill('#location', 'Zabierzów');
await setSlider(200);
await page.check('input[value="Usuwanie plam z oleju"]'); await page.check('input[value="Preparat biobójczy"]');
ok((await page.textContent('#sum-price')).startsWith('ok. '), 'brak kwoty po podaniu metrażu');
await page.selectOption('#service-type', { index: Object.keys(options).indexOf('dachy') });
lines = await submit();
ok(lines?.[1] === 'Powierzchnia: ok. 200 m²', `suwak 200: „${lines?.[1]}”`);
ok(lines?.[2] === 'Dodatkowo: Preparat biobójczy', `niepasujący dodatek po zmianie usługi: „${lines?.[2]}”`);
await page.waitForTimeout(100);
ok(await page.textContent('#sum-area') === 'nie podano' && await page.textContent('#area-out') === 'nie podano', 'podsumowanie nie wróciło do stanu początkowego po wysłaniu');
await page.fill('#name', 'TEST'); await page.fill('#phone', '000000000'); await page.fill('#location', 'Zabierzów');
await page.check('#area-unknown');
lines = await submit();
ok(lines?.[1] === 'Powierzchnia: do oceny na miejscu', `„nie wiem”: „${lines?.[1]}”`);

// Błędny e-mail w zwiniętych szczegółach: blok się otwiera, pole dostaje fokus, nic nie wychodzi.
await page.goto(base + '/?usluga=dachy#kontakt', { waitUntil: 'domcontentloaded' });
await page.fill('#name', 'TEST'); await page.fill('#phone', '000000000'); await page.fill('#location', 'Zabierzów');
await page.click('#form-details summary'); await page.fill('#email', 'zly'); await page.click('#form-details summary');
ok(!await page.$eval('#form-details', d => d.open), 'szczegóły nie zwinęły się przed testem e-maila');
ok(await submit() === null, 'wysłano formularz z błędnym e-mailem');
ok(await page.evaluate(() => document.getElementById('form-details').open && document.activeElement.id === 'email'), 'błąd e-maila w zwiniętym bloku jest niewidoczny');

// Miejscowość jest obowiązkowa: puste pole i same spacje nie przechodzą, podana trafia do wiadomości.
for (const value of ['', '   ']) {
  await page.goto(base + '/#kontakt', { waitUntil: 'domcontentloaded' });
  await page.fill('#name', 'TEST'); await page.fill('#phone', '000000000'); await page.fill('#location', value);
  ok(await submit() === null, `wysłano formularz bez miejscowości („${value}”)`);
  ok(await page.evaluate(() => document.activeElement.id) === 'location', `brak fokusu na miejscowości („${value}”)`);
}
await page.fill('#location', ' Zabierzów ');
ok((await submit())?.includes('Miejscowość: Zabierzów'), 'miejscowość nie trafiła do wiadomości');

// Opinie są tekstem w HTML, a nie obrazkami.
ok(await page.locator('#opinie blockquote').count() === 6 && await page.locator('#opinie img').count() === 0, 'opinie nie są tekstem');

// Honeypot nadal blokuje wysyłkę.
const sent = posted.length;
await page.goto(base + '/#kontakt', { waitUntil: 'domcontentloaded' });
await page.evaluate(() => { document.getElementById('website').value = 'bot'; });
await page.fill('#name', 'x'); await page.fill('#phone', '1'); await page.fill('#location', 'Zabierzów');
await page.click('#contact-form [type=submit]'); await page.waitForTimeout(300);
ok(posted.length === sent, 'honeypot nie zablokował wysyłki');

// T-035: pływające przyciski WhatsApp i czatu nie zasłaniają przycisków pierwszego ekranu strony głównej.
for (const [width, height] of [[320, 568], [320, 720], [360, 640], [360, 740], [390, 664], [390, 740], [390, 844], [430, 740], [430, 932], [639, 740]]) {
  await page.setViewportSize({ width, height });
  await page.goto(base + '/', { waitUntil: 'domcontentloaded' });
  const hit = await page.evaluate(() => {
    const floating = [...document.querySelectorAll('#bc-widget-btn, a[aria-label="Napisz do nas na WhatsApp"]')].map(e => e.getBoundingClientRect());
    const left = Math.min(...floating.map(b => b.left));
    return { floating: floating.length, covered: [...document.querySelectorAll('#hero a')].filter(a => a.getBoundingClientRect().right > left).map(a => a.textContent.trim()),
      overflow: [...document.querySelectorAll('#hero a')].filter(a => a.scrollWidth > a.clientWidth + 1).length };
  });
  ok(hit.floating === 2 && !hit.covered.length && !hit.overflow, `${width}x${height}: pływające przyciski ${hit.floating}, zasłonięte: ${hit.covered.join(' | ')}, ucięte: ${hit.overflow}`);
}
await page.setViewportSize({ width: 390, height: 844 });

// Przycisk telefonu dostępny z klawiatury na telefonie.
await page.goto(base + '/', { waitUntil: 'domcontentloaded' });
let focused = false;
for (let i = 0; i < 6 && !focused; i++) {
  await page.keyboard.press('Tab');
  focused = await page.evaluate(() => document.activeElement?.getAttribute('aria-label') === 'Zadzwoń: +48 797 584 863');
}
ok(focused, 'przycisk „Zadzwoń” niedostępny z klawiatury');

ok(realWorker.length === 0, `prawdziwe żądania do Workera: ${realWorker.length}`);
console.log(`strony: ${Object.keys(pageKeys).length}, pozycje: ${Object.keys(options).length}, wysyłki mock: ${posted.length}, prawdziwe żądania: ${realWorker.length}`);
console.log(fail ? `${fail} FAILED` : 'ALL PASS');
await browser.close();
server.close();
process.exit(fail ? 1 : 0);
