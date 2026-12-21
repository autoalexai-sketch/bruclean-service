// Generated route map for the browser: content/services.json is not published by Pages.
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { resolve } from 'node:path';

const root = fileURLToPath(new URL('../', import.meta.url));
const markerStart = '  // BEGIN GENERATED SERVICE PATHS (content/services.json)';
const markerEnd = '  // END GENERATED SERVICE PATHS';

export function renderServicePaths(services) {
  if (!Array.isArray(services) || !services.length) throw Error('Empty service catalog');
  const ids = new Set();
  const lines = services.map(service => {
    const { id, url } = service;
    if (typeof id !== 'string' || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(id) || ids.has(id)) throw Error('Invalid or duplicate service id: ' + id);
    ids.add(id);
    if (url !== null && (typeof url !== 'string' || !/^\/(?:[a-z0-9-]+\/)*(?:[a-z0-9-]+\.html)?$/.test(url) || url === '/')) throw Error('Invalid service URL: ' + id);
    return '    ' + JSON.stringify(id) + ': ' + JSON.stringify(url ?? '/#oferta');
  });
  return [markerStart, '  const paths = Object.freeze({', lines.join(',\n'), '  });', markerEnd].join('\n');
}

export function syncServicePaths(code, services) {
  const pattern = /^  \/\/ BEGIN GENERATED SERVICE PATHS \(content\/services\.json\)\r?\n[\s\S]*?^  \/\/ END GENERATED SERVICE PATHS$/gm;
  const blocks = [...code.matchAll(pattern)];
  if (blocks.length !== 1) throw Error('Expected exactly one generated service path block');
  return code.replace(pattern, renderServicePaths(services));
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2);
  if (args.length > 1 || (args.length && args[0] !== '--check')) throw Error('Usage: build-webmcp-catalog.mjs [--check]');
  const path = resolve(root, 'js/webmcp.js');
  const code = readFileSync(path, 'utf8');
  const services = JSON.parse(readFileSync(resolve(root, 'content/services.json'), 'utf8'));
  const expected = syncServicePaths(code, services);
  if (args[0] === '--check') {
    if (code !== expected) {
      console.error('WebMCP catalog differs from content/services.json; run npm run build:webmcp-catalog');
      process.exitCode = 1;
    } else console.log('WebMCP catalog OK (' + services.length + ' services)');
  } else {
    if (code !== expected) writeFileSync(path, expected, 'utf8');
    console.log('WebMCP catalog generated (' + services.length + ' services)');
  }
}
