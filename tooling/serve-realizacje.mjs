import { createServer } from 'node:http';
import { createReadStream, statSync } from 'node:fs';
import { extname, resolve, sep } from 'node:path';
import { section } from './realizacje.mjs';
import { buildSection } from './realizacje-integration.mjs';

const pages = buildSection(undefined, { review: true });
const types = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg',
  '.woff2': 'font/woff2', '.js': 'text/javascript; charset=utf-8',
};
const root = process.cwd();
const port = Number(process.env.REALIZACJE_PORT ?? '8766');

createServer((request, response) => {
  const pathname = new URL(request.url, 'http://127.0.0.1').pathname;
  const path = pathname.endsWith('/index.html') ? pathname.slice(0, -'index.html'.length) : pathname;
  response.setHeader('X-Robots-Tag', 'noindex, nofollow');
  if (request.method !== 'GET' && request.method !== 'HEAD') {
    response.writeHead(405).end();
    return;
  }
  if (pages.has(path)) {
    response.writeHead(200, { 'Content-Type': types['.html'] });
    response.end(request.method === 'HEAD' ? undefined : pages.get(path));
    return;
  }
  // Serve the live site's assets and linked pages from the checkout.
  const allowed = /^\/(?:index\.html|o-firmie\.html|jak-pracujemy\.html)$/.test(path) ||
    /^\/(?:uslugi|lokalizacje|blog|images|css)\/[a-zA-Z0-9._/-]+$/.test(path) ||
    path === '/image_34e979.png' || path === '/blog/' || path === '/';
  const file = resolve(root, '.' + (path.endsWith('/') ? path + 'index.html' : path));
  const type = types[extname(file)];
  if (allowed && file.startsWith(root + sep) && type && statSync(file, { throwIfNoEntry: false })?.isFile()) {
    response.writeHead(200, { 'Content-Type': type });
    if (request.method === 'HEAD') response.end();
    else createReadStream(file).pipe(response);
    return;
  }
  response.writeHead(404).end();
}).listen(port, '127.0.0.1', () => {
  console.log('Review: http://127.0.0.1:' + port + section);
});
