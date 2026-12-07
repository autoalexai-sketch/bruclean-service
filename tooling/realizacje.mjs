import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';

export const origin = 'https://brucleanservice.pl';
export const section = '/realizacje/';
const categories = {
  nawierzchnie: 'Kostka brukowa i tarasy',
  elewacje: 'Elewacje',
  'dachy-i-rynny': 'Dachy i rynny',
  'prace-wysokosciowe': 'Prace wysokościowe i mycie okien',
};
const objectGroups = { commercial: 'Obiekty komercyjne', multifamily: 'Budynki wielorodzinne' };
const services = {
  '/uslugi/mycie-kostki-brukowej.html': 'Mycie kostki brukowej',
  '/uslugi/mycie-elewacji.html': 'Mycie elewacji',
  '/uslugi/czyszczenie-rynien.html': 'Czyszczenie i naprawa rynien',
  '/uslugi/mycie-okien.html': 'Mycie okien',
};
const layout = readFileSync(new URL('../content/realizacje-layout.html.tpl', import.meta.url), 'utf8');
export const registry = JSON.parse(readFileSync(new URL('../content/realizacje.json', import.meta.url), 'utf8'));

const idPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const imagePath = /^\/images\/[a-z0-9/_-]+\.(?:webp|jpg|png)$/;
const fields = ['objectType', 'location', 'completionDate', 'scopeOfWork', 'method', 'result'];
const nonempty = value => typeof value === 'string' && value.trim().length > 0;
const photos = entry => [entry.beforeImage, entry.afterImage, ...entry.processImages].filter(Boolean);
export const pathOf = entry => section + entry.slug + '.html';

export function validateRegistry(entries) {
  const ids = new Set();
  const slugs = new Set();
  for (const entry of entries) {
    for (const [value, used] of [[entry.id, ids], [entry.slug, slugs]]) {
      assert(typeof value === 'string' && idPattern.test(value) && !used.has(value), 'Invalid or duplicate ID/slug: ' + value);
      used.add(value);
    }
    assert(nonempty(entry.title));
    assert(Object.hasOwn(categories, entry.category));
    assert(Object.hasOwn(services, entry.service) && existsSync('.' + entry.service));
    assert(fields.every(field => entry[field] === null || nonempty(entry[field])));
    assert(entry.beforeImage !== undefined && entry.afterImage !== undefined);
    assert.equal(Boolean(entry.beforeImage), Boolean(entry.afterImage), 'A comparison requires both images');
    assert(Array.isArray(entry.processImages));
    assert(photos(entry).length > 0, 'No images for ' + entry.id);
    for (const photo of photos(entry)) {
      assert(imagePath.test(photo.path) && existsSync('.' + photo.path), 'Missing image: ' + photo.path);
      assert(nonempty(photo.alt) && nonempty(photo.caption), 'Missing ALT or caption: ' + photo.path);
    }
    assert(Array.isArray(entry.evidence) && entry.evidence.length > 0);
    for (const evidence of entry.evidence) {
      assert(/^(?:[a-z0-9-]+\/)*[a-z0-9-]+\.html(?:#[a-z0-9-]+)?$/.test(evidence.source));
      assert(existsSync(evidence.source.split('#')[0]) && nonempty(evidence.note));
    }
    assert(['draft', 'candidate', 'approved'].includes(entry.publicationStatus));
    assert(['pending', 'verified'].includes(entry.verificationStatus));
    assert(entry.summary === null || nonempty(entry.summary));
    assert.equal(entry.verificationStatus === 'verified', entry.publicationStatus === 'approved');
    assert(entry.objectGroup === null || Object.hasOwn(objectGroups, entry.objectGroup));
    assert(['ownerVisualConfirmation', 'ownerPhotoAuthorshipConfirmed', 'photoPublicationRightsConfirmed',
      'photoPrivacyReviewed', 'photoAssignmentConfirmed']
      .every(field => typeof entry[field] === 'boolean'));
    assert([entry.beforeText, entry.visibleEffect].every(value => value === null || nonempty(value)));
    assert(['anonymous', 'attributed'].includes(entry.publicationScope));
    if (entry.publicationStatus === 'approved') {
      assert(entry.publicationScope === 'anonymous' || entry.photoAssignmentConfirmed,
        'Attributed release requires confirmed assignment');
      assert(entry.ownerVisualConfirmation && entry.ownerPhotoAuthorshipConfirmed &&
        entry.photoPublicationRightsConfirmed && entry.photoPrivacyReviewed && nonempty(entry.summary),
      'Approved case requires owner confirmation, rights, privacy review and summary');
    }
    if (entry.publicationStatus === 'draft') assert(nonempty(entry.draftText), 'Draft case needs preview copy');
  }
}

const escape = value => String(value).replace(/[&<>"']/g, char => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
})[char]);

function metadata({ title, description, path, cover, graph, review }) {
  const base = `<title>${escape(title)} | BruClean Service</title>
  <meta name="description" content="${escape(description)}">`;
  const robots = review ? '\n  <meta name="robots" content="noindex, nofollow">' : '';
  const url = origin + path;
  return base + robots + `
  <link rel="canonical" href="${url}">
  <meta property="og:title" content="${escape(title)}">
  <meta property="og:description" content="${escape(description)}">
  <meta property="og:type" content="${path === section ? 'website' : 'article'}">
  <meta property="og:locale" content="pl_PL">
  <meta property="og:url" content="${url}">
  <meta property="og:image" content="${origin + cover.path}">
  <meta property="og:image:alt" content="${escape(cover.alt)}">
  <script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }).replace(/</g, '\\u003c')}</script>`;
}

function breadcrumbs(crumbs) {
  return crumbs.map(({ name, path }, index) => index === crumbs.length - 1
    ? `<span aria-current="page">${escape(name)}</span>`
    : `<a href="${path}">${escape(name)}</a>`).join(' <span aria-hidden="true">/</span> ');
}

function crumbSchema(crumbs) {
  return {
    '@type': 'BreadcrumbList',
    itemListElement: crumbs.map(({ name, path }, index) => ({
      '@type': 'ListItem', position: index + 1, name, item: origin + path,
    })),
  };
}

function renderPage(meta, crumbs, body) {
  return layout.replace(/\{\{(head|breadcrumbs|body)\}\}/g, (_, key) => ({
    head: () => metadata(meta),
    breadcrumbs: () => breadcrumbs(crumbs),
    body: () => body,
  })[key]()).replace(/^[ \t]+$/gm, '');
}

function image(photo) {
  const dimensions = photo.path.startsWith('/images/realizacje/ba/')
    ? ' width="800" height="800"'
    : '';
  return `<img src="${photo.path}" alt="${escape(photo.alt)}"${dimensions} class="block w-full rounded-xl" loading="lazy" decoding="async">`;
}

function coverOf(entry) {
  return entry.afterImage ?? entry.processImages[0];
}

function descriptionOf(entry) {
  return entry.publicationStatus === 'approved' ? entry.summary : entry.draftText;
}

function cards(entries) {
  return Object.entries(categories).flatMap(([id, label]) => {
    const group = entries.filter(entry => entry.category === id);
    if (!group.length) return [];
    return `<section id="${id}" class="space-y-4">
      <h2 class="text-2xl font-bold">${label}</h2>
      <ul class="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        ${group.map(entry => `<li class="bg-white rounded-2xl border border-gray-200 p-6 space-y-3">
          ${image(coverOf(entry))}
          <p class="text-sm text-brand-gray">${label}${entry.objectGroup ? ' · ' + objectGroups[entry.objectGroup] : ''}</p>
          <h3 class="text-xl font-bold">${escape(entry.title)}</h3>
          <p class="text-brand-gray">${escape(descriptionOf(entry))}</p>
          <a class="block" href="${pathOf(entry)}" aria-label="Zobacz realizację: ${escape(entry.title)}">Zobacz realizację</a>
        </li>`).join('\n')}
      </ul>
    </section>`;
  }).join('\n');
}

function catalog(entries, review) {
  const title = 'Realizacje';
  const description = 'Zobacz wykonane prace BruClean Service, zdjęcia oraz zakres usług dla poszczególnych obiektów.';
  const crumbs = [{ name: 'Strona główna', path: '/' }, { name: title, path: section }];
  const ordered = Object.keys(categories).flatMap(category => entries.filter(entry => entry.category === category));
  const graph = [{
    '@type': 'CollectionPage', name: title, description, url: origin + section,
    mainEntity: {
      '@type': 'ItemList',
      itemListElement: ordered.map((entry, index) => ({
        '@type': 'ListItem', position: index + 1, name: entry.title, url: origin + pathOf(entry),
      })),
    },
  }, crumbSchema(crumbs)];
  const currentCategories = Object.entries(categories).filter(([id]) => entries.some(entry => entry.category === id));
  const body = `<div class="space-y-4">
    <h1 class="text-3xl sm:text-5xl font-extrabold">Realizacje BruClean Service</h1>
    ${review ? '<p class="text-sm text-brand-gray">Podgląd do akceptacji.</p>' : ''}
    <p class="text-lg text-brand-gray">${description}</p>
    <nav aria-label="Kategorie realizacji" class="flex flex-wrap gap-4 text-sm">
      ${currentCategories.map(([id, label]) => `<a href="#${id}">${label}</a>`).join('\n')}
    </nav>
  </div>
  ${cards(ordered)}
  <a href="/#kontakt">Zapytaj o wycenę</a>`;
  return renderPage({ title, description, path: section, cover: coverOf(entries[0]), graph, review }, crumbs, body);
}

function textSection(heading, text) {
  return text ? `<section class="space-y-3">
      <h2 class="text-2xl font-bold">${heading}</h2><p>${escape(text)}</p>
    </section>` : '';
}

const businessCases = {
  'elewacja-wspolnota': ['wspolnoty-mieszkaniowe', 'Zobacz ofertę dla wspólnot mieszkaniowych'],
  'rynny': ['wspolnoty-mieszkaniowe', 'Zobacz ofertę dla wspólnot mieszkaniowych'],
  'okna-na-wysokosci': ['zarzadcy-nieruchomosci', 'Zobacz ofertę dla zarządców nieruchomości'],
  'elewacja-budynek': ['obiekty-komercyjne-i-przemyslowe', 'Zobacz ofertę dla obiektów komercyjnych i przemysłowych'],
};

function casePage(entry, review) {
  const { title } = entry;
  const path = pathOf(entry);
  const description = descriptionOf(entry);
  const crumbs = [{ name: 'Strona główna', path: '/' }, { name: 'Realizacje', path: section }, { name: title, path }];
  const cover = coverOf(entry);
  const business = businessCases[entry.id];
  const graph = [{
    '@type': 'Article', headline: title, description,
    mainEntityOfPage: origin + path,
    publisher: { '@id': origin + '/#organization' },
    image: photos(entry).map(photo => ({
      '@type': 'ImageObject', contentUrl: origin + photo.path, caption: photo.caption,
    })),
  }, crumbSchema(crumbs)];
  const facts = [
    ['Typ obiektu', entry.objectType],
    ...(!review ? [['Miejscowość', entry.location], ['Termin realizacji', entry.completionDate],
      ['Metoda', entry.method], ['Wynik', entry.result]] : []),
  ].filter(([, value]) => value);
  const body = `<article class="space-y-8">
    <header class="space-y-4">
      ${review ? '<p class="text-sm font-bold text-brand-gray">Wersja robocza do weryfikacji</p>' : ''}
      <h1 class="text-3xl sm:text-5xl font-extrabold">${escape(title)}</h1>
    </header>
    ${textSection('Krótko o realizacji', description)}
    ${textSection('Stan przed pracami', entry.beforeText)}
    <section class="bg-white border border-gray-200 rounded-2xl p-6 space-y-4">
      <h2 class="text-2xl font-bold">Zakres prac</h2>
      <p>${escape(entry.scopeOfWork)}</p>
      ${facts.length ? `<dl class="grid sm:grid-cols-2 gap-4">
        ${facts.map(([label, value]) => `<div><dt class="font-bold">${label}</dt><dd>${escape(value)}</dd></div>`).join('\n')}
      </dl>` : ''}
    </section>
    ${textSection('Efekt widoczny na zdjęciach', entry.visibleEffect)}
    <section class="space-y-4">
      <h2 class="text-2xl font-bold">Zdjęcia z realizacji</h2>
      <div class="grid sm:grid-cols-2 gap-6">
        ${photos(entry).map(photo => `<figure class="space-y-2">${image(photo)}
          <figcaption class="text-sm text-brand-gray">${escape(photo.caption)}</figcaption></figure>`).join('\n')}
      </div>
    </section>
    <section class="space-y-3">
      <h2 class="text-2xl font-bold">Powiązana usługa</h2>
      <p><a href="${entry.service}">${services[entry.service]}</a></p>
      <p><a href="${section}">Zobacz inne realizacje</a></p>
      ${business ? `<p><a href="/dla-biznesu/${business[0]}.html">${business[1]}</a></p>` : ''}
    </section>
    <p><a class="inline-flex bg-brand-dark text-white rounded-xl px-6 py-3 font-bold" href="/#kontakt">Zapytaj o wycenę podobnej realizacji</a></p>
  </article>`;
  return renderPage({ title, description, path, cover, graph, review }, crumbs, body);
}

export function renderSite(entries = registry, { review = false } = {}) {
  validateRegistry(entries);
  const selected = entries.filter(entry => entry.publicationStatus === 'approved' ||
    (review && entry.publicationStatus === 'draft'));
  if (!selected.length) return new Map();
  return new Map([[section, catalog(selected, review)],
    ...selected.map(entry => [pathOf(entry), casePage(entry, review)])]);
}
