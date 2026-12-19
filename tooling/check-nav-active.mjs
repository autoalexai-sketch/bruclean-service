// Na stronach usług w menu (desktop i mobilnym) wyróżniona jest dokładnie jedna pozycja: bieżąca strona.
import { readdirSync, readFileSync } from 'node:fs';
import { basename } from 'node:path';

const desktop = /<a href="([^"]+)" class="flex items-center gap-3 px-4 py-3 rounded-xl bg-white\/10 transition-colors"/g;
const mobile = /<a href="([^"]+)" class="mobile-link block py-1\.5 text-sm text-brand-orange font-bold/g;
const problems = [];
for (const file of readdirSync('uslugi').filter(name => name.endsWith('.html'))) {
  const html = readFileSync('uslugi/' + file, 'utf8');
  for (const [menu, pattern] of [['desktop', desktop], ['mobile', mobile]]) {
    const active = [...html.matchAll(pattern)].map(match => basename(match[1]));
    if (active.length !== 1 || active[0] !== file) {
      problems.push(`uslugi/${file}: ${menu} menu highlights ${active.join(', ') || 'nothing'}`);
    }
  }
}
if (problems.length) {
  problems.forEach(problem => console.error(problem));
  process.exitCode = 1;
} else {
  console.log('Active menu item matches the page on every service page.');
}
