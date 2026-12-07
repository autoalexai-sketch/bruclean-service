import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { parse } from 'parse5';
import { registry, renderSite, section } from './realizacje.mjs';

const origin = 'https://brucleanservice.pl';
const review = renderSite(undefined, { review: true });
const release = renderSite();
const draftPaths = registry.filter(entry => entry.publicationStatus === 'draft')
  .map(entry => section + entry.slug + '.html');
const jekyll = readFileSync('_config.yml', 'utf8');
assert.match(jekyll, /^exclude:\s*\n(?:[ \t]+- [^\n]+\n)*[ \t]+- content(?:\n|$)/m);
if (!release.size) assert(!existsSync('realizacje/index.html'), 'Catalog without approved releases');
for (const path of draftPaths) assert(review.has(path));
for (const entry of registry.filter(item => item.publicationStatus !== 'approved')) {
  const path = section + entry.slug + '.html';
  assert(!release.has(path) && !existsSync('.' + path), 'Unapproved case published: ' + path);
  for (const file of ['index.html', 'sitemap.xml', 'llms.txt']) {
    assert(!readFileSync(file, 'utf8').includes(path), 'Unapproved case linked from ' + file);
  }
}
assert.equal(review.size, draftPaths.length + registry.filter(entry => entry.publicationStatus === 'approved').length + 1);

function inspect(pages, reviewMode) {
  const links = [];
  const anchors = new Map();
  for (const [path, html] of pages) {
    const ids = new Set();
    anchors.set(path, ids);
    const errors = [];
    const elements = [];
    const document = parse(html, { onParseError: error => errors.push(error.code) });
    assert.deepEqual(errors, [], path);
    function walk(node) {
      if (node.tagName) elements.push(node);
      for (const child of node.childNodes ?? []) walk(child);
    }
    walk(document);
    assert.equal(elements.filter(node => node.tagName === 'h1').length, 1, path);
    const graph = [];
    let photos = 0;
    for (const node of elements) {
      const attrs = Object.fromEntries(node.attrs.map(({ name, value }) => [name, value]));
      if (node.tagName === 'img') assert(attrs.alt?.trim(), path + ': missing ALT');
      if (node.tagName === 'figcaption') {
        assert(node.childNodes.some(child => child.value?.trim()));
        photos++;
      }
      if (attrs.id) ids.add(attrs.id);
      for (const target of [attrs.href, attrs.src]) {
        if (target) links.push([path, new URL(target, origin + path)]);
      }
      if (node.tagName === 'script') {
        assert.equal(attrs.type, 'application/ld+json');
        graph.push(...JSON.parse(node.childNodes[0].value)['@graph']);
      }
    }
    const types = graph.map(item => item['@type']);
    if (path !== section) assert(photos > 0, path + ': missing photo captions');
    if (reviewMode) {
      assert.match(html, /name="robots" content="noindex, nofollow"/);
      assert.equal(graph.length, 0);
      assert(!html.includes('rel="canonical"'));
    } else {
      assert(html.includes('rel="canonical" href="' + origin + path + '"'));
      for (const key of ['og:url', 'og:title', 'og:description', 'og:image', 'og:image:alt']) {
        assert(html.includes('property="' + key + '"'));
      }
      assert(types.includes('BreadcrumbList'));
      const article = graph.find(item => item['@type'] === 'Article');
      if (path === section) {
        const collection = graph.find(item => item['@type'] === 'CollectionPage');
        assert.equal(collection?.mainEntity?.['@type'], 'ItemList');
        assert.equal(collection.mainEntity.itemListElement.length, pages.size - 1);
      } else {
        assert.equal(article?.mainEntityOfPage, origin + path);
        assert(article.image.every(item => item['@type'] === 'ImageObject'));
      }
    }
  }
  for (const [path, target] of links) {
    if (target.origin !== origin) continue;
    if (target.pathname.startsWith(section)) {
      assert(pages.has(target.pathname), path + ': missing ' + target.pathname);
    } else {
      const file = target.pathname === '/' ? 'index.html' : '.' + target.pathname;
      assert(existsSync(file), path + ': missing ' + target.pathname);
    }
    if (target.hash) {
      const hash = target.hash.slice(1);
      const ids = anchors.get(target.pathname);
      if (ids) assert(ids.has(hash), path + ': missing ' + target.hash);
      if (target.pathname === '/') assert(readFileSync('index.html', 'utf8').includes('id="' + hash + '"'));
    }
  }
}
inspect(review, true);
inspect(release, false);

// Exercise release metadata and the publication gate without approving any real case.
const sample = { ...registry.find(entry => entry.beforeImage), publicationStatus: 'approved',
  verificationStatus: 'verified', summary: 'Opis próbny.' };
inspect(renderSite([sample]), false);
assert.throws(() => renderSite([{ ...sample, verificationStatus: 'pending' }]));
assert.throws(() => renderSite([{ ...sample, summary: null }]));

console.log(registry.length + ' registry entries, ' + review.size + ' review pages, ' +
  release.size + ' release pages: HTML, links, photos, publication gate and JSON-LD validated.');
