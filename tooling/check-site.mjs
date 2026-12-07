import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative, resolve } from 'node:path';
import { Script } from 'node:vm';
import { DOMParser } from '@xmldom/xmldom';
import { parse } from 'parse5';

const origin = 'https://brucleanservice.pl';
const root = process.cwd();
const problems = [];
const pages = new Map();
const sitemapNamespace = 'http://www.sitemaps.org/schemas/sitemap/0.9';
const verification = /^google[0-9a-f]+\.html$/;

function report(path, message) {
  problems.push(path + ': ' + message);
}

// Match explicit slogans and timed response promises. Editorial review covers
// paraphrases; conditional discussions of access and work duration are valid.
const unsupportedClaim = /(?<![\p{L}\p{N}])(?:(?:odpowied[źz]|odpowiadamy|oddzwaniamy|kontaktujemy się)\s+(?:w\s+(?:ciągu\s+)?|do\s+)(?:2\s*(?:h|godzin\p{L}*)|dwóch\s+godzin)|gwarantowany czas reakcji|gwarancj[aeęąi] jakości|realizacja bez przestojów|zawsze bez rusztowań|100\s*%\s*bezpieczeństwa|pogotowie\s+24\s*\/\s*7)(?![\p{L}\p{N}])/iu;

function checkCommercialClaims(path, source) {
  const searchable = source.replace(/<\/?(?:strong|em|b|i|span)\b[^>]*>/gi, '')
    .replace(/&nbsp;|&#160;|&#xA0;/gi, ' ').replace(/\s+/gu, ' ');
  const match = searchable.match(unsupportedClaim);
  if (match) report(path, 'unsupported commercial claim: ' + match[0]);
}

function htmlFiles(directory) {
  return readdirSync(directory, { withFileTypes: true })
    .filter(entry => !entry.name.startsWith('.') && entry.name !== 'node_modules')
    .flatMap(entry => {
      const path = join(directory, entry.name);
      if (entry.isDirectory()) return htmlFiles(path);
      return path.endsWith('.html') ? [path] : [];
    });
}

function walk(node, visit) {
  if (node.tagName) visit(node);
  for (const child of node.childNodes ?? []) walk(child, visit);
  if (node.content) walk(node.content, visit);
}

function siteUrl(path) {
  return new URL('/' + path.replace(/(^|\/)index\.html$/, '$1'), origin);
}

function localTarget(url) {
  const absolute = resolve(root, '.' + decodeURIComponent(url.pathname));
  const path = existsSync(absolute) && statSync(absolute).isDirectory()
    ? join(absolute, 'index.html') : absolute;
  const name = relative(root, path);
  return name.startsWith('..') ? null : name;
}

for (const path of htmlFiles('.')) {
  const source = readFileSync(path, 'utf8');
  if (verification.test(path)) {
    if (source.trim() !== 'google-site-verification: ' + path) report(path, 'invalid verification file');
    continue;
  }

  checkCommercialClaims(path, source);
  const page = { ids: new Set(), links: [], canonicals: [], titles: 0, descriptions: 0 };
  pages.set(path, page);
  const document = parse(source, {
    scriptingEnabled: false,
    onParseError(error) {
      // Keep the existing tracking markup in place. Allow this one known
      // parser diagnostic only at the Meta Pixel fallback inside <head>.
      const remaining = source.slice(error.startOffset);
      if (error.code === 'disallowed-content-in-noscript-in-head' &&
          /^<img height="1" width="1" style="display:none" alt=""\s+src="https:\/\/www\.facebook\.com\/tr\?/.test(remaining)) return;
      report(path, 'HTML line ' + error.startLine + ' ' + error.code);
    },
  });

  walk(document, node => {
    const attrs = Object.fromEntries(node.attrs.map(({ name, value }) => [name, value]));
    const tag = node.tagName;
    if (attrs.id) page.ids.add(attrs.id);
    if (tag === 'a' && attrs.name) page.ids.add(attrs.name);
    if (tag === 'title' && node.childNodes.some(child => child.value?.trim())) page.titles++;
    if (tag === 'meta' && attrs.name === 'description' && attrs.content?.trim()) page.descriptions++;
    if (tag === 'link' && attrs.rel === 'canonical') page.canonicals.push(attrs.href);
    if (tag === 'meta' && ['og:image', 'twitter:image'].includes(attrs.property ?? attrs.name)
        && attrs.content) page.links.push(attrs.content);
    if (tag === 'img' && (!Object.hasOwn(attrs, 'alt') || !attrs.src?.trim() && !attrs.srcset?.trim())) {
      report(path, 'image missing alt or source: ' + (attrs.src ?? attrs.srcset ?? '(none)'));
    }

    for (const attr of ['href', 'src', 'poster', 'data-src', 'action']) {
      if (attrs[attr]) page.links.push(attrs[attr]);
    }
    // Current srcsets use local filenames (or ordinary HTTP URLs), not data URIs.
    if (attrs.srcset && !attrs.srcset.startsWith('data:')) {
      for (const candidate of attrs.srcset.split(',')) {
        page.links.push(candidate.trim().split(/\s+/)[0]);
      }
    }

    if (tag === 'script' && !attrs.src) {
      const code = node.childNodes.map(child => child.value ?? '').join('');
      try {
        if (attrs.type === 'application/ld+json') JSON.parse(code);
        if (!attrs.type || attrs.type === 'text/javascript') new Script(code, { filename: path });
      } catch (error) {
        report(path, (attrs.type ?? 'JavaScript') + ': ' + error.message);
      }
    }
  });

  if (path === 'index.html') {
    for (const [, image] of source.matchAll(/\{ img: '([a-z0-9-]+)',/g)) {
      for (const view of ['przed', 'po']) {
        page.links.push('images/realizacje/ba/' + image + '-' + view + '.webp');
      }
    }
  }

  if (page.titles !== 1 || page.descriptions !== 1) report(path, 'expected one title and one meta description');
  if (page.canonicals.length !== 1 || page.canonicals[0] !== siteUrl(path).href) {
    report(path, 'canonical must be ' + siteUrl(path).href);
  }
  if (source.includes('bc-widget-photopreview') &&
      !/const imgPreview = document\.createElement\("img"\);\s*imgPreview\.alt = "[^"\s][^"]*";/.test(source)) {
    report(path, 'chat attachment preview needs alternative text');
  }
}

for (const [path, page] of pages) {
  for (const link of new Set(page.links)) {
    try {
      const url = new URL(link, siteUrl(path));
      if (url.origin !== origin || !['https:', 'http:'].includes(url.protocol)) continue;
      const target = localTarget(url);
      if (!target || !existsSync(target)) report(path, 'missing local target ' + link);
      const destination = pages.get(target);
      if (url.hash && destination && !destination.ids.has(decodeURIComponent(url.hash.slice(1)))) {
        report(path, 'missing fragment target ' + link);
      }
    } catch (error) {
      report(path, 'invalid link ' + link + ' (' + error.message + ')');
    }
  }
}

try {
  const xml = new DOMParser({ onError(level, message) { throw new Error(level + ': ' + message); } })
    .parseFromString(readFileSync('sitemap.xml', 'utf8'), 'application/xml');
  const root = xml.documentElement;
  if (root.localName !== 'urlset' || root.namespaceURI !== sitemapNamespace) {
    throw new Error('expected sitemap urlset and namespace');
  }

  const urls = new Set();
  for (const entry of Array.from(root.childNodes).filter(node => node.nodeType === 1)) {
    const locs = entry.getElementsByTagNameNS(sitemapNamespace, 'loc');
    if (entry.localName !== 'url' || entry.namespaceURI !== sitemapNamespace || locs.length !== 1) {
      throw new Error('expected exactly one loc per url');
    }
    const href = locs[0].textContent.trim();
    const url = new URL(href);
    if (url.origin !== origin || url.hash || url.search || urls.has(href)) {
      report('sitemap.xml', 'invalid or duplicate URL ' + href);
    }
    if (!pages.get(localTarget(url))?.canonicals.includes(href)) {
      report('sitemap.xml', 'URL does not match a page canonical ' + href);
    }
    urls.add(href);
  }
  for (const path of pages.keys()) {
    if (!urls.has(siteUrl(path).href)) report('sitemap.xml', 'missing ' + siteUrl(path).href);
  }
} catch (error) {
  report('sitemap.xml', error.message);
}

try {
  const llms = readFileSync('llms.txt', 'utf8');
  checkCommercialClaims('llms.txt', llms);
  const links = Array.from(llms.matchAll(/\]\((https:\/\/brucleanservice\.pl\/[^)\s]*)\)/g), match => match[1]);
  const canonicalUrls = new Set(Array.from(pages.keys(), path => siteUrl(path).href));
  if (links.length !== canonicalUrls.size || new Set(links).size !== canonicalUrls.size ||
      links.some(link => !canonicalUrls.has(link))) {
    report('llms.txt', 'expected one link per canonical page');
  }
} catch (error) {
  report('llms.txt', error.message);
}

if (problems.length) {
  for (const problem of new Set(problems)) console.error(problem);
  process.exitCode = 1;
} else {
  console.log('Validated ' + pages.size + ' pages, local links and images, ALT, JSON-LD, canonicals and sitemap.xml.');
}
