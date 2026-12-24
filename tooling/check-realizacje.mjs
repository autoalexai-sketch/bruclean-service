import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { parse } from 'parse5';
import { buildSection } from './realizacje-integration.mjs';
import { existingMedia, pathOf, registry, renderSite, section } from './realizacje.mjs';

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
  const titles = new Set();
  const descriptions = new Set();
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
      if (node.tagName === 'title') {
        const title = node.childNodes[0]?.value;
        assert(title && !titles.has(title));
        titles.add(title);
      }
      if (node.tagName === 'meta' && attrs.name === 'description') {
        assert(attrs.content && !descriptions.has(attrs.content));
        descriptions.add(attrs.content);
      }
      if (node.tagName === 'img') assert(attrs.alt?.trim(), path + ': missing ALT');
      if (node.tagName === 'figcaption') {
        assert(node.childNodes.some(child => child.value?.trim()));
        photos++;
      }
      if (attrs.id) ids.add(attrs.id);
      for (const target of [attrs.href, attrs.src]) {
        if (target) links.push([path, new URL(target, origin + path)]);
      }
      if (node.tagName === 'script' && ['/js/consent.js', '/js/stats.js'].includes(attrs.src)) {
        assert(Object.hasOwn(attrs, 'defer'));
      } else if (node.tagName === 'script') {
        assert.equal(attrs.type, 'application/ld+json');
        graph.push(...JSON.parse(node.childNodes[0].value)['@graph']);
      }
    }
    const types = graph.map(item => item['@type']);
    if (path !== section) assert(photos > 0, path + ': missing photo captions');
    if (reviewMode) {
      assert.match(html, /name="robots" content="noindex, nofollow"/);
    } else {
      assert(!html.includes('noindex, nofollow'));
    }
    {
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
if (release.size) {
  const html = release.get(section);
  const comparisons = registry.filter(entry => entry.publicationStatus === 'approved' && entry.beforeImage && entry.afterImage);
  assert.equal((html.match(/aria-label="Porównanie zdjęć przed i po"/g) ?? []).length, comparisons.length);
  for (const entry of comparisons) {
    assert(html.includes('src="' + entry.beforeImage.path + '"'));
    assert(html.includes('src="' + entry.afterImage.path + '"'));
  }
  const videos = [...html.matchAll(/<video\b[^>]*>/g)].map(match => match[0]);
  assert.equal(videos.length, existingMedia.videos.length);
  for (const video of videos) {
    assert.match(video, /\bcontrols\b/);
    assert.match(video, /\bpreload="none"/);
    assert.doesNotMatch(video, /\bautoplay\b/);
  }
  for (const video of existingMedia.videos) assert(html.includes('src="' + video.src + '"'));
  for (const photo of existingMedia.photoShowcase.photos) assert(html.includes('src="' + photo.path + '"'));
}
for (const [path, html] of release) {
  const file = '.' + (path.endsWith('/') ? path + 'index.html' : path);
  assert.equal(readFileSync(file, 'utf8'), html, 'Stale release file: ' + file);
}

// Exercise release metadata and the publication gate without approving any real case.
const simulated = registry.map(entry => ({ ...entry, publicationStatus: 'approved',
  verificationStatus: 'verified', photoPublicationRightsConfirmed: true, photoAssignmentConfirmed: true,
  summary: entry.draftText }));
const sample = simulated[0];
inspect(renderSite([sample]), false);
assert.throws(() => renderSite([{ ...sample, verificationStatus: 'pending' }]));
assert.throws(() => renderSite([{ ...sample, summary: null }]));
assert.throws(() => renderSite([{ ...sample, photoPublicationRightsConfirmed: false }]));
assert.throws(() => renderSite([{ ...sample, ownerPhotoAuthorshipConfirmed: false }]));
assert.throws(() => renderSite([{ ...sample, photoPrivacyReviewed: false }]));
assert.throws(() => renderSite([{ ...sample, publicationScope: 'attributed', photoAssignmentConfirmed: false }]));

if (!release.size) assert.equal(buildSection().size, 0, 'An empty release must not modify existing pages');
const preview = buildSection(undefined, { review: true });
assert(!preview.has('/sitemap.xml') && !preview.has('/llms.txt'));
assert.match(preview.get('/') ?? readFileSync('index.html', 'utf8'), /id="realizacje"/);
assert.match(preview.get('/') ?? readFileSync('index.html', 'utf8'), /Zobacz wszystkie realizacje/);
const full = buildSection(simulated);
const gallery = readFileSync('index.html', 'utf8').match(/<section id="realizacje"[^>]*>[\s\S]*?<\/section>/)?.[0];
assert(gallery && !/Małopolska|Kraków|Skawina|Wieliczka|Myślenice/.test(gallery));
assert.equal((gallery.match(/class="ba-item /g) ?? []).length, 13);
const urls = [...full.get('/sitemap.xml').matchAll(/<loc>(.*?)<\/loc>/g)].map(match => match[1]);
assert.equal(urls.filter(url => url.includes('/realizacje/')).length, 15);
assert.equal(urls.length, 60);
assert.equal(new Set(urls).size, urls.length);
const single = buildSection([sample, ...registry.slice(1).map(entry => ({
  ...entry, publicationStatus: 'draft', verificationStatus: 'pending', summary: null,
}))]);
for (const entry of simulated) {
  const path = pathOf(entry);
  assert(full.get('/llms.txt').includes(origin + path));
  assert(urls.includes(origin + path));
  assert((full.get(entry.service) ?? readFileSync('.' + entry.service, 'utf8')).includes('href="' + path + '"'));
  assert.equal(single.get('/sitemap.xml').includes(origin + path + '</loc>'), entry.id === sample.id);
  assert.equal(single.get('/llms.txt').includes(origin + path + ')'), entry.id === sample.id);
}
inspect(renderSite(simulated), false);

console.log(registry.length + ' registry entries, ' + review.size + ' review pages, ' +
  release.size + ' release pages: HTML, links, photos, publication gate and JSON-LD validated.');
