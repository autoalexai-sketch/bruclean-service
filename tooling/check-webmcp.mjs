import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';
import { renderServicePaths, syncServicePaths } from './build-webmcp-catalog.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const html = readFileSync(join(root, 'index.html'), 'utf8');
const code = readFileSync(join(root, 'js/webmcp.js'), 'utf8');
const catalog = JSON.parse(readFileSync(join(root, 'content/services.json'), 'utf8'));
const scripts = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map(m => ({ textContent: m[1] }));
const options = [...html.matchAll(/<option[^>]*data-usluga="([^"]+)"[^>]*>([^<]+)<\/option>/g)]
  .map(m => ({ dataset: { usluga: m[1] }, textContent: m[2] }));
async function setup({ mode = 'document', opts = options, metadata = scripts, reject = false } = {}) {
  const calls = [];
  const context = { registerTool: async tool => { calls.push(tool); if (reject) throw Error('unsupported'); } };
  const doc = { querySelectorAll: selector => {
    if (selector === 'script[type="application/ld+json"]') return metadata;
    if (selector === '#service-type option[data-usluga]') return opts;
    throw Error('unexpected DOM access');
  } };
  const nav = {};
  if (mode === 'document') doc.modelContext = context;
  if (mode === 'navigator') nav.modelContext = context;
  runInNewContext(code, { document: doc, navigator: nav });
  await new Promise(resolve => setImmediate(resolve));
  return Object.fromEntries(calls.map(tool => [tool.name, tool]));
}
const clone = value => JSON.parse(JSON.stringify(value));

test('homepage loads one deferred script; existing form remains unchanged', () => {
  assert.equal((html.match(/<script defer src="\/js\/webmcp\.js"><\/script>/g) || []).length, 1);
  assert.match(html, /new URLSearchParams\(location.search\).get\('usluga'\)/);
  assert.match(html, /id="kontakt"/);
});
test('current API exposes exactly four read-only tools and all current service options', async () => {
  const tools = await setup();
  assert.deepEqual(Object.keys(tools), ['bruclean_list_services', 'bruclean_get_service', 'bruclean_get_service_area', 'bruclean_get_contact']);
  assert.ok(Object.values(tools).every(tool => tool.annotations.readOnlyHint === true));
  const list = clone(await tools.bruclean_list_services.execute({}));
  assert.equal(list.services.length, options.length);
  assert.deepEqual(list.services.map(x => x.service_id), options.map(x => x.dataset.usluga));
  assert.equal(new Set(list.services.map(x => x.service_id)).size, options.length);
  assert.deepEqual(list.services.map(s => [s.service_id, s.name, s.information_url]),
    catalog.map(s => [s.id, s.name, 'https://brucleanservice.pl' + (s.url ?? '/#oferta')]));
  assert.match(html, /id="oferta"/);
  for (const service of list.services) {
    const dest = new URL(service.information_url);
    assert.equal(dest.origin, 'https://brucleanservice.pl');
    assert.ok(existsSync(join(root, dest.pathname.endsWith('/') ? dest.pathname.slice(1) + 'index.html' : dest.pathname.slice(1))));
    const quote = new URL(service.quote_url);
    assert.equal(quote.origin, dest.origin);
    assert.equal(quote.searchParams.get('usluga'), service.service_id);
    assert.equal(quote.hash, '#kontakt');
    assert.equal((await tools.bruclean_get_service.execute({ service_id: service.service_id })).name, service.name);
  }
  assert.equal((await tools.bruclean_get_service.execute({service_id:'ptaki'})).information_url, 'https://brucleanservice.pl/uslugi/zabezpieczenie-przed-ptakami.html');
});
test('contact and area match reviewed public company metadata', async () => {
  const tools = await setup();
  const entity = JSON.parse(readFileSync(join(root, 'content/company-entity.json'), 'utf8'));
  const contact = clone(await tools.bruclean_get_contact.execute({}));
  assert.equal(contact.telephone, entity.telephone.value);
  assert.equal(contact.source_url, "https://brucleanservice.pl/");
  assert.equal(contact.email, entity.email.value);
  assert.equal(contact.telephone_hours.opens, entity.contactHours.value.opens);
  assert.equal(contact.telephone_hours.closes, entity.contactHours.value.closes);
  assert.deepEqual(contact.telephone_hours.days, entity.contactHours.value.dayOfWeek);
  const area = clone(await tools.bruclean_get_service_area.execute({}));
  assert.deepEqual(area.named_areas, entity.areaServed.value.map(x => x.name));
  assert.equal(area.source_url, "https://brucleanservice.pl/");
  assert.match(area.description, /100 km/);
});
test('invalid, unknown or personal-data inputs rejected; results not mutable', async () => {
  const tools = await setup();
  for (const args of [null, [], {}, {service_id:'__proto__'}, {service_id:'https://example.com'}, {service_id:'rynny',phone:'123'}, {service_id:5}]) {
    assert.ok((await tools.bruclean_get_service.execute(args)).error);
  }
  for (const name of ['bruclean_list_services','bruclean_get_service_area','bruclean_get_contact']) {
    assert.ok((await tools[name].execute({phone:'123'})).error);
  }
  const list = await tools.bruclean_list_services.execute({});
  list.services[0].name = 'changed';
  assert.notEqual((await tools.bruclean_list_services.execute({})).services[0].name, 'changed');
});
test('legacy API supported; unsupported browsers and stale catalogs fail closed', async () => {
  assert.equal(Object.keys(await setup({mode:'navigator'})).length, 4);
  assert.equal(Object.keys(await setup({mode:'none'})).length, 0);
  assert.equal(Object.keys(await setup({opts:options.slice(1)})).length, 0);
  assert.equal(Object.keys(await setup({opts:[...options,{dataset:{usluga:'unknown'},textContent:'x'}]})).length, 0);
  assert.equal(Object.keys(await setup({metadata:[]})).length, 0);
  assert.equal(Object.keys(await setup({reject:true})).length, 4);
});

function metadataWithChange(change) {
  return scripts.map(script => {
    const data = JSON.parse(script.textContent);
    const business = data["@graph"]?.find(node => node["@id"] === "https://brucleanservice.pl/#business");
    if (business) change(business);
    return { textContent: JSON.stringify(data) };
  });
}
const malformedMetadata = [
  ["missing company name", business => delete business.name],
  ["blank company name", business => { business.name = " "; }],
  ["missing telephone", business => delete business.telephone],
  ["empty telephone", business => { business.telephone = ""; }],
  ["invalid telephone", business => { business.telephone = "not-a-phone"; }],
  ["empty email", business => { business.email = " "; }],
  ["invalid email", business => { business.email = "not-an-email"; }],
  ["blank description", business => { business.description = " "; }],
  ["empty service area", business => { business.areaServed = []; }],
  ["null service area item", business => { business.areaServed = [null]; }],
  ["missing service area name", business => { business.areaServed = [{}]; }],
  ["blank service area name", business => { business.areaServed[0].name = " "; }],
  ["nonstring service area name", business => { business.areaServed[0].name = 123; }],
  ["missing contact hours", business => delete business.contactPoint.hoursAvailable],
  ["empty hours object", business => { business.contactPoint.hoursAvailable = {}; }],
  ["missing days", business => delete business.contactPoint.hoursAvailable.dayOfWeek],
  ["empty days", business => { business.contactPoint.hoursAvailable.dayOfWeek = []; }],
  ["invalid day", business => { business.contactPoint.hoursAvailable.dayOfWeek = ["Monday", "Funday"]; }],
  ["duplicate day", business => { business.contactPoint.hoursAvailable.dayOfWeek = ["Monday", "Monday"]; }],
  ["missing opening", business => delete business.contactPoint.hoursAvailable.opens],
  ["invalid time", business => { business.contactPoint.hoursAvailable.opens = "25:00"; }],
  ["missing closing", business => delete business.contactPoint.hoursAvailable.closes],
  ["invalid closing", business => { business.contactPoint.hoursAvailable.closes = "20:99"; }],
  ["reversed same-day hours", business => { business.contactPoint.hoursAvailable.opens = "22:00"; }]
];
for (const [label, change] of malformedMetadata) {
  test("invalid public metadata prevents all registrations: " + label, async () => {
    const tools = await setup({ metadata: metadataWithChange(change) });
    assert.equal(Object.keys(tools).length, 0);
  });
}


test('generated browser routes exactly match the canonical catalog', () => {
  assert.equal(syncServicePaths(code, catalog), code);
  const expanded = [...catalog, { id: 'new-service', name: 'Test only', formValue: 'inne', url: null }];
  const regenerated = syncServicePaths(code, expanded);
  assert.notEqual(regenerated, code);
  assert.ok(regenerated.includes('"new-service": "/#oferta"'));
  assert.equal(syncServicePaths(regenerated, expanded), regenerated);
  const changedRoute = catalog.map((s, i) => i === 0 ? { ...s, url: '/uslugi/other.html' } : s);
  assert.notEqual(syncServicePaths(code, changedRoute), code);
  assert.throws(() => renderServicePaths([...catalog, catalog[0]]), /duplicate/);
  assert.throws(() => renderServicePaths([{id: '__proto__', url: null}]), /Invalid/);
  assert.throws(() => renderServicePaths([{id: 'bad-link', url: '//example.com/'}]), /Invalid/);
  assert.throws(() => syncServicePaths('missing markers', catalog), /exactly one/);
});
