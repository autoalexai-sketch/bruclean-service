import { createHash } from 'node:crypto';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative, resolve } from 'node:path';
import { Script } from 'node:vm';
import { DOMParser } from '@xmldom/xmldom';
import { parse } from 'parse5';

const origin = 'https://brucleanservice.pl';
const root = process.cwd();
const problems = [];
const pages = new Map();
const entityIds = {
  organization: origin + '/#organization',
  business: origin + '/#business',
  website: origin + '/#website',
};
const companyNodes = new Map();
const contactLinks = [];
const sitemapNamespace = 'http://www.sitemaps.org/schemas/sitemap/0.9';
const verification = /^google[0-9a-f]+\.html$/;
const canonicalAliases = new Set(['/index.html', '/blog/index.html']);
const siteHosts = new Set(['brucleanservice.pl', 'www.brucleanservice.pl']);

function report(path, message) {
  problems.push(path + ': ' + message);
}

function isCanonicalAlias(url) {
  if (siteHosts.has(url.hostname)) {
    return canonicalAliases.has(decodeURIComponent(url.pathname));
  }
  if (url.hostname !== 'autoalexai-sketch.github.io') return false;

  const pathname = decodeURIComponent(url.pathname);
  const projectPrefix = '/bruclean-service';
  return pathname.startsWith(projectPrefix + '/') &&
    canonicalAliases.has(pathname.slice(projectPrefix.length));
}

// Run these cases in the source and Pages checks without adding test links to HTML.
for (const [href, expected] of [
  ['/index.html', true],
  ['/blog/index.html', true],
  ['https://brucleanservice.pl/index.html', true],
  ['https://brucleanservice.pl/blog/index.html', true],
  ['https://autoalexai-sketch.github.io/bruclean-service/index.html', true],
  ['https://autoalexai-sketch.github.io/bruclean-service/blog/index.html', true],
  ['//autoalexai-sketch.github.io/bruclean-service/index.html?ref=test#section', true],
  ['//autoalexai-sketch.github.io/bruclean-service/blog/index.html?ref=test#section', true],
  ['https://brucleanservice.pl/blog/index.html?ref=test#section', true],
  ['/', false],
  ['/blog/?ref=test#section', false],
  ['//autoalexai-sketch.github.io/bruclean-service/', false],
  ['//autoalexai-sketch.github.io/bruclean-service/blog/', false],
  ['//autoalexai-sketch.github.io/other-project/index.html', false],
  ['//autoalexai-sketch.github.io/bruclean-service-other/blog/index.html', false],
  ['https://example.com/bruclean-service/blog/index.html?ref=test#section', false],
  ['https://autoalexai-sketch.github.io.example.com/bruclean-service/index.html', false],
]) {
  if (isCanonicalAlias(new URL(href, origin)) !== expected) {
    report('canonical alias regression', 'unexpected result for ' + href);
  }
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

// Keep the source gate independent from the browser's network assertions.
const trackerPattern = /googletagmanager\.com|google-analytics\.com|analytics\.google\.com|googleadservices\.com|doubleclick\.net|googlesyndication\.com|connect\.facebook\.net|facebook\.com\/tr\b|\b(?:fbq|gtag|loadTrackers)\s*\(|\b(?:GTM-THM8WPJ3|G-BNDQVY39R1|GT-PZ6DR22W|AW-18248577496|1792681042143896)\b/i;

function checkPrivacyMarkup(path, source) {
  if (trackerPattern.test(source)) report(path, 'optional tracking markup or loader detected');
  const document = parse(source, { scriptingEnabled: false });
  let modules = 0;
  let styles = 0;
  let settings = 0;
  walk(document, node => {
    const attrs = Object.fromEntries(node.attrs.map(({ name, value }) => [name, value]));
    if (node.tagName === 'script' && attrs.src === '/js/consent.js' && Object.hasOwn(attrs, 'defer')) modules++;
    if (node.tagName === 'link' && attrs.rel === 'stylesheet' && attrs.href === '/css/consent.css') styles++;
    if (node.tagName === 'button' && Object.hasOwn(attrs, 'data-cookie-settings')) {
      for (let ancestor = node.parentNode; ancestor; ancestor = ancestor.parentNode) {
        if (ancestor.tagName === 'footer') {
          settings++;
          break;
        }
      }
    }
  });
  if (modules !== 1 || styles !== 1 || settings !== 1) {
    report(path, 'expected one deferred consent module, stylesheet and footer control');
  }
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

function checkEntityReferences(path, data) {
  if (Array.isArray(data)) {
    for (const item of data) checkEntityReferences(path, item);
    return;
  }
  if (!data || typeof data !== 'object') return;

  if (Object.values(entityIds).includes(data['@id']) && data['@type']) {
    if (path !== 'index.html' || companyNodes.has(data['@id'])) {
      report(path, 'duplicate company entity ' + data['@id']);
    }
    companyNodes.set(data['@id'], data);
  }
  if (data['@type'] === 'Service' && data.provider?.['@id'] !== entityIds.business) {
    report(path, 'Service.provider must reference ' + entityIds.business);
  }
  if (['WebSite', 'BlogPosting', 'Article'].includes(data['@type']) &&
      data.publisher?.['@id'] !== entityIds.organization) {
    report(path, 'publisher must reference ' + entityIds.organization);
  }

  for (const value of Object.values(data)) checkEntityReferences(path, value);
}

function checkCompany() {
  const org = companyNodes.get(entityIds.organization);
  const business = companyNodes.get(entityIds.business);
  const website = companyNodes.get(entityIds.website);
  if (org?.['@type'] !== 'Organization' || business?.['@type'] !== 'HomeAndConstructionBusiness' ||
      website?.['@type'] !== 'WebSite' || business.parentOrganization?.['@id'] !== entityIds.organization) {
    report('index.html', 'missing or inconsistent canonical company entities');
    return;
  }
  // The operating entity represents a service-area business without a walk-in office.
  if (['address', 'geo', 'hasMap', 'openingHours', 'openingHoursSpecification'].some(key => key in business)) {
    report('index.html', 'service-area entity must not expose premises or office hours');
  }
  if (!org.telephone || !org.email || org.telephone !== business.telephone || org.email !== business.email ||
      [org, business, website].some(node => node.url !== origin + '/') ||
      business.contactPoint?.telephone !== org.telephone ||
      business.contactPoint?.hoursAvailable?.['@type'] !== 'OpeningHoursSpecification') {
    report('index.html', 'inconsistent company contact data');
  }
  for (const [path, href] of contactLinks) {
    const expected = href.startsWith('tel:') ? 'tel:' + org.telephone : 'mailto:' + org.email;
    if (href !== expected) report(path, 'contact link differs from company entity: ' + href);
  }

  // The registry is present in the checkout and deliberately excluded from Pages.
  const path = 'content/company-entity.json';
  if (!existsSync(path)) return;
  try {
    const registry = JSON.parse(readFileSync(path, 'utf8'));
    const expected = {
      brand: org.name, legalName: org.legalName, telephone: org.telephone, email: org.email,
      website: org.url, organizationId: org['@id'], businessId: business['@id'], websiteId: website['@id'],
    };
    for (const { propertyID, value } of org.identifier ?? []) expected[propertyID.toLowerCase()] = value;
    for (const [key, value] of Object.entries(expected)) {
      if (registry[key]?.value !== value) report(path, 'value differs from company entity: ' + key);
    }
    const { scope, timeZone, ...hours } = registry.contactHours.value;
    const publishedHours = business.contactPoint?.hoursAvailable;
    for (const key of ['opens', 'closes', 'dayOfWeek']) {
      if (JSON.stringify(hours[key]) !== JSON.stringify(publishedHours?.[key])) {
        report(path, 'telephone contact hours differ from company entity: ' + key);
      }
    }
  } catch (error) {
    report(path, error.message);
  }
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

function checkFaviconFiles() {
  const png = readFileSync('images/favicon.png');
  const ico = readFileSync('favicon.ico');
  const sizes = [16, 32, 48, 64];
  const signature = Buffer.from('89504e470d0a1a0a', 'hex');
  const directoryLength = 6 + 16 * sizes.length;
  if (ico.length < directoryLength || ico.readUInt16LE(0) !== 0 ||
      ico.readUInt16LE(2) !== 1 || ico.readUInt16LE(4) !== sizes.length) {
    throw new Error('expected an ICO directory with four image sizes');
  }
  let offset = directoryLength;
  for (const [index, size] of sizes.entries()) {
    const entry = 6 + index * 16;
    const length = ico.readUInt32LE(entry + 8);
    if (ico[entry] !== size || ico[entry + 1] !== size || ico.readUInt16LE(entry + 6) !== 32 ||
        ico.readUInt32LE(entry + 12) !== offset || length < 24 || offset + length > ico.length) {
      throw new Error('invalid ICO entry at ' + size + ' pixels');
    }
    const image = ico.subarray(offset, offset + length);
    if (!image.subarray(0, 8).equals(signature) || image.toString('ascii', 12, 16) !== 'IHDR' ||
        image.readUInt32BE(16) !== size || image.readUInt32BE(20) !== size ||
        (size === 64 && !image.equals(png))) {
      throw new Error('invalid favicon PNG payload at ' + size + ' pixels');
    }
    offset += length;
  }
  if (offset !== ico.length) throw new Error('unexpected bytes after favicon images');
}

for (const path of htmlFiles('.')) {
  const source = readFileSync(path, 'utf8');
  if (verification.test(path)) {
    if (source.trim() !== 'google-site-verification: ' + path) report(path, 'invalid verification file');
    continue;
  }

  checkCommercialClaims(path, source);
  checkPrivacyMarkup(path, source);
  const page = { ids: new Set(), links: [], anchors: [], canonicals: [], icons: [], titles: 0, descriptions: 0 };
  pages.set(path, page);
  const document = parse(source, {
    scriptingEnabled: false,
    onParseError(error) {
      report(path, 'HTML line ' + error.startLine + ' ' + error.code);
    },
  });

  walk(document, node => {
    const attrs = Object.fromEntries(node.attrs.map(({ name, value }) => [name, value]));
    const tag = node.tagName;
    if (attrs.id) page.ids.add(attrs.id);
    if (tag === 'a' && attrs.name) page.ids.add(attrs.name);
    if (tag === 'a' && attrs.href) page.anchors.push(attrs.href);
    if (tag === 'a' && /^(tel|mailto):/.test(attrs.href ?? '')) contactLinks.push([path, attrs.href]);
    if (tag === 'title' && node.childNodes.some(child => child.value?.trim())) page.titles++;
    if (tag === 'meta' && attrs.name === 'description' && attrs.content?.trim()) page.descriptions++;
    if (tag === 'link' && attrs.rel === 'canonical') page.canonicals.push(attrs.href);
    if (tag === 'link' && attrs.rel?.toLowerCase().split(/\s+/).includes('icon')) page.icons.push(attrs);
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
        if (attrs.type === 'application/ld+json') checkEntityReferences(path, JSON.parse(code));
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

  const [icon] = page.icons;
  if (page.icons.length !== 1 || icon.rel !== 'icon' || icon.href !== '/images/favicon.png' ||
      icon.type !== 'image/png' || icon.sizes !== '64x64') {
    report(path, 'expected one 64x64 PNG favicon declaration at /images/favicon.png');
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

checkCompany();
try {
  checkFaviconFiles();
} catch (error) {
  report('favicon.ico', error.message);
}
if (pages.size !== 59) report('site', 'expected 59 canonical pages');
try {
  const sha = createHash('sha256').update(readFileSync('analytics.txt')).digest('hex');
  if (sha !== '287c0cf583b9a13764befa634b4062db2c74a43ad615224952d14066a1f8f0c2') {
    report('analytics.txt', 'GA4 ownership verification bytes differ from approved baseline');
  }
  const module = readFileSync('js/consent.js', 'utf8');
  new Script(module, { filename: 'js/consent.js' });
  // GA4 G-51PNVH2740 is the only approved loader (owner decision 13.12.2026), gated by analytics consent.
  const moduleWithoutGa4 = module
    .replace(/'https:\/\/www\.googletagmanager\.com\/gtag\/js\?id='/g, '')
    .replace(/\bwindow\.gtag\s*\(/g, 'ga4(');
  if (trackerPattern.test(moduleWithoutGa4)) report('js/consent.js', 'unapproved tracking loader detected');
  const ids = module.match(/\b(?:G|GT|GTM|AW)-[A-Z0-9]{6,}\b/g) ?? [];
  if (ids.some(id => id !== 'G-51PNVH2740')) report('js/consent.js', 'unapproved measurement ID');
  if (!/const allowed = validPreference\(preference\) && preference\.analytics;/.test(module)) {
    report('js/consent.js', 'GA4 must stay gated by analytics consent');
  }
} catch (error) {
  report('consent', error.message);
}

for (const [path, page] of pages) {
  for (const link of new Set(page.links)) {
    try {
      const url = new URL(link, siteUrl(path));
      if (!['https:', 'http:'].includes(url.protocol)) continue;
      if (isCanonicalAlias(url)) {
        report(path, 'noncanonical internal URL: ' + link);
      }
      if (url.origin !== origin) continue;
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

// The map and evidence registry are checked at source, outside the Pages artifact.
if (existsSync('content')) {
  const mapPath = 'content/semantic-content-map.json';
  try {
    const map = JSON.parse(readFileSync(mapPath, 'utf8'));
    const byPath = new Map(map.map(entry => [entry.path, entry]));
    const clusters = new Set(['Cleaning', 'Rope Access', 'Property Maintenance']);
    if (map.length !== pages.size || byPath.size !== pages.size ||
        [...pages.keys()].some(path => !byPath.has(siteUrl(path).pathname))) {
      report(mapPath, 'expected one entry per canonical page');
    }

    const textFields = ['pageType', 'primaryTopic', 'primarySearchIntent', 'targetAudience',
      'geographicRelevance', 'evidenceBoundaries'];
    const topicFields = ['secondaryTopics', 'relatedServices', 'relatedArticles',
      'relatedCaseStudies', 'relatedB2BPages'];
    for (const entry of map) {
      const blank = value => typeof value !== 'string' || !value.trim();
      const incomplete = textFields.some(key => blank(entry[key])) || entry.primarySearchIntent !== entry.intent ||
        topicFields.some(key => !Array.isArray(entry[key]) || entry[key].some(blank) ||
          (!entry[key].length && blank(entry.emptyFieldReason?.[key])));
      const route = entry.primaryConversionPath;
      if (incomplete || !Array.isArray(route) || route.length < 2 || route[0] !== entry.path ||
          route.at(-1) !== '/#kontakt') {
        report(mapPath, 'incomplete semantic coverage or conversion path: ' + entry.path);
      }
      const current = new URL(entry.path, origin);
      const page = pages.get(localTarget(current));
      if (!page || !entry.question?.trim() || !entry.intent?.trim() || !entry.cluster?.length ||
          entry.cluster.some(cluster => !clusters.has(cluster))) {
        report(mapPath, 'invalid page, intent or cluster: ' + entry.path);
        continue;
      }

      const anchors = new Set();
      for (const href of page.anchors) {
        const url = new URL(href, current);
        const destination = url.origin === origin && pages.get(localTarget(url));
        if (destination) anchors.add(destination.canonicals[0] + url.hash);
      }
      for (const target of [...entry.next, ...(entry.evidence ?? [])]) {
        const url = new URL(target, origin);
        if (!byPath.has(url.pathname) || !anchors.has(url.href)) {
          report(mapPath, entry.path + ' is missing contextual destination ' + target);
        }
      }
    }

    const evidence = JSON.parse(readFileSync('content/realizacje.json', 'utf8'));
    for (const entry of evidence) {
      const casePath = '/realizacje/' + entry.slug + '.html';
      if (!byPath.has(casePath)) continue;
      if (!byPath.get(entry.service)?.evidence?.includes(casePath) ||
          !byPath.get(casePath).next.includes(entry.service)) {
        report(mapPath, 'missing approved case-to-service relationship: ' + casePath);
      }
    }
  } catch (error) {
    report(mapPath, error.message);
  }
}

if (problems.length) {
  for (const problem of new Set(problems)) console.error(problem);
  process.exitCode = 1;
} else {
  console.log('Validated ' + pages.size + ' pages, local links and images, ALT, JSON-LD, canonicals, favicon and sitemap.xml.');
}
