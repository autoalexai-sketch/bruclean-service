import { mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { buildSection } from './realizacje-integration.mjs';

const review = process.argv.includes('--review');
const directory = review ? '.build/realizacje-review' : '.build/realizacje-release';
const pages = buildSection(undefined, { review });
rmSync(directory, { recursive: true, force: true });
for (const [url, contents] of pages) {
  const path = join(directory, url.endsWith('/') ? url + 'index.html' : url);
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, contents);
}
console.log(pages.size + ' artifacts written to ' + directory);
