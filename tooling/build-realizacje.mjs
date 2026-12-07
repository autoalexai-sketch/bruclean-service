import { mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { renderSite } from './realizacje.mjs';

const review = process.argv.includes('--review');
const directory = review ? '.build/realizacje-review' : '.build/realizacje-release';
const pages = renderSite(undefined, { review });
rmSync(directory, { recursive: true, force: true });
for (const [url, contents] of pages) {
  const path = join(directory, url.endsWith('/') ? url + 'index.html' : url);
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, contents);
}
console.log(pages.size + ' pages rendered in ' + directory);
