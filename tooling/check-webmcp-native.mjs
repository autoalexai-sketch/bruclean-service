// Opt-in local Chromium native WebMCP smoke; never navigates to live production.
import { chromium } from 'playwright';
import assert from 'node:assert/strict';
import { readFileSync, existsSync, statSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { resolve, sep } from 'node:path';
const root = fileURLToPath(new URL('../', import.meta.url));
const origin = 'https://brucleanservice.pl';
const catalog = JSON.parse(readFileSync(resolve(root, 'content/services.json'), 'utf8'));
const headers = { 'content-type': 'text/html; charset=utf-8' };
async function run(enabled) {
  const browser = await chromium.launch({
    executablePath: process.env.WEBMCP_CHROMIUM || undefined,
    args: enabled ? ['--enable-features=WebMCP,WebMCPTesting', '--enable-blink-features=WebMCP,WebMCPTesting'] : []
  });
  const page = await browser.newPage({ serviceWorkers: 'block' });
  let calls = 0;
  let external = 0;
  const errors = [];
  page.on('pageerror', err => errors.push(err.message));
  await page.route('**/*', async route => {
    const url = new URL(route.request().url());
    if (url.origin !== origin || route.request().method() !== 'GET') {
      external++;
      return route.abort();
    }
    calls++;
    const pathname = url.pathname.endsWith('/') ? url.pathname + 'index.html' : url.pathname;
    const target = resolve(root, '.' + pathname);
    if (!target.startsWith(resolve(root) + sep) || !existsSync(target) || !statSync(target).isFile()) return route.abort();
    const contentType = pathname.endsWith('.html') ? headers['content-type'] :
      pathname.endsWith('.js') ? 'application/javascript; charset=utf-8' :
      pathname.endsWith('.css') ? 'text/css; charset=utf-8' : undefined;
    return route.fulfill({ path: target, ...(contentType ? { contentType } : {}) });
  });
  try {
    await page.goto(origin + '/', { waitUntil: 'load' });
    await page.waitForTimeout(500);
    const support = await page.evaluate(() => typeof document.modelContext?.getTools === 'function');
    assert.equal(await page.locator('#contact-form').count(), 1);
    if (!enabled) {
      console.log(JSON.stringify({enabled, browser: browser.version(), nativeApiPresent: support, formPresent:true, errors}));
      return;
    }
    assert.ok(support, 'Native WebMCP getTools unavailable; verify the testing flag and Chromium version.');
    const before = {calls, external};
    const result = await page.evaluate(async () => {
      const ctx = document.modelContext;
      const tools = await ctx.getTools();
      const names = tools.map(t => t.name).sort();
      const runTool = async (name, args) => {
        const tool = tools.find(t => t.name === name);
        const value = await ctx.executeTool(tool, args);
        return typeof value === 'string' ? JSON.parse(value) : value;
      };
      const list = await runTool('bruclean_list_services', {});
      const service = await runTool('bruclean_get_service', {service_id:'ptaki'});
      const area = await runTool('bruclean_get_service_area', {});
      const contact = await runTool('bruclean_get_contact', {});
      return { names, list, service, area, contact };
    });
    assert.deepEqual(result.names, ['bruclean_get_contact','bruclean_get_service','bruclean_get_service_area','bruclean_list_services']);
    assert.deepEqual(result.list.services.map(s => [s.service_id, s.name, s.information_url]),
      catalog.map(s => [s.id, s.name, origin + (s.url ?? '/#oferta')]));
    assert.equal(result.service.quote_url, origin + '/?usluga=ptaki#kontakt');
    assert.ok(result.area.named_areas.includes('Kraków'));
    assert.equal(result.contact.telephone,'+48797584863');
    assert.deepEqual({calls, external}, before, 'Tool executions must make no network requests');
    assert.equal(page.url(), origin + '/');
    await page.goto(result.service.quote_url, { waitUntil:'load' });
    assert.equal(await page.locator('#service-type option:checked').getAttribute('data-usluga'), 'ptaki');
    console.log(JSON.stringify({enabled, browser:browser.version(), tools:result.names, serviceCount:result.list.services.length, quotePreselection:'ptaki', toolNetworkRequests:0, errors}));
  } finally { await browser.close(); }
}
await run(false);
await run(true);
