import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { origin, pathOf, registry, renderSite, section } from './realizacje.mjs';

const related = {
  'blog/czyszczenie-rynien-jesienia.html': ['rynny'],
  'blog/mycie-elewacji-krakow.html': ['elewacja-budynek', 'elewacja-dom', 'elewacja-wspolnota', 'elewacja-wielorodzinny'],
  'blog/piaskowanie-czy-mycie-cisnieniowe-kostki-brukowej.html': ['kostka-kolo', 'kostka-podjazd', 'taras-plyty'],
  'uslugi/prace-wysokosciowe.html': ['okna-na-wysokosci'],
};
const homepageHeading = 'Przesuń suwak, żeby zobaczyć różnicę. To zdjęcia z naszych realizacji.</p>';
const escape = value => String(value).replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[c]);

function insertBefore(html, marker, snippet) {
  const offset = html.lastIndexOf(marker);
  assert(offset >= 0, 'Missing integration marker ' + marker);
  return html.slice(0, offset) + snippet + html.slice(offset);
}

function siteFiles() {
  const folders = ['blog', 'lokalizacje', 'uslugi'];
  return ['index.html', 'o-firmie.html', 'jak-pracujemy.html', ...folders.flatMap(folder =>
    readdirSync(folder).filter(file => file.endsWith('.html')).map(file => folder + '/' + file))];
}

function navigation(file, html, entries) {
  let next = html.replace(/href="(?:\.\.\/|\.\/|\/)?(?:index\.html)?#realizacje"/g, 'href="/realizacje/"');
  if (file === 'index.html' && !next.includes('>Zobacz wszystkie realizacje</a>')) {
    assert(next.includes(homepageHeading));
    next = next.replace(homepageHeading, homepageHeading +
      '\n                <a class="inline-flex text-brand-orange font-bold" href="/realizacje/">Zobacz wszystkie realizacje</a>');
  }

  const links = entries.filter(entry => entry.service === '/' + file || related[file]?.includes(entry.id));
  next = next.replace(/<section class="max-w-7xl mx-auto px-4 py-10" aria-label="Powiązane realizacje">[\s\S]*?<\/section>\n    /g, '');
  if (links.length) {
    const snippet = `<section class="max-w-7xl mx-auto px-4 py-10" aria-label="Powiązane realizacje">
      <h2 class="text-2xl font-bold mb-4">Zobacz realizacje tej usługi</h2>
      <ul class="space-y-2">${links.map(entry => `<li><a class="text-brand-dark font-bold hover:text-brand-orange" href="${pathOf(entry)}">${escape(entry.title)}</a></li>`).join('')}</ul>
    </section>
    `;
    next = insertBefore(next, file.startsWith('blog/') ? '</article>' : '<footer', snippet);
  }
  return next;
}

export function buildSection(entries = registry, { review = false } = {}) {
  const pages = renderSite(entries, { review });
  if (!pages.size) return pages;
  const included = entries.filter(entry => pages.has(pathOf(entry)));
  for (const file of siteFiles()) {
    const original = readFileSync(file, 'utf8');
    const changed = navigation(file, original, included);
    if (changed !== original) pages.set('/' + file.replace(/(^|\/)index\.html$/, '$1'), changed);
  }
  if (!review) {
    const sitemap = readFileSync('sitemap.xml', 'utf8')
      .replace(/^  <url><loc>https:\/\/brucleanservice\.pl\/realizacje\/[^<]*<\/loc><\/url>\n/gm, '');
    const urls = [section, ...included.map(pathOf)];
    const items = urls.filter(path => !sitemap.includes('<loc>' + origin + path + '</loc>'))
      .map(path => '  <url><loc>' + origin + path + '</loc></url>\n').join('');
    pages.set('/sitemap.xml', insertBefore(sitemap, '</urlset>', items));
    const llms = readFileSync('llms.txt', 'utf8');
    const discovery = [
      '## Realizacje', '',
      `- [Realizacje BruClean Service](${origin + section}): Katalog wykonanych prac.`,
      ...included.map(entry => `- [${entry.title}](${origin + pathOf(entry)}): ${entry.summary}`), '',
    ].join('\n');
    const base = llms.replace(/(?:^|\n)## Realizacje\n[\s\S]*?(?=\n## |$)/, '\n').trimEnd();
    pages.set('/llms.txt', base + '\n\n' + discovery);
  }
  return pages;
}
