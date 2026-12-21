// Katalog usług (content/services.json) jest jedynym źródłem listy usług.
// Sprawdza, czy formularz, strony usług, sitemap i wiedza agenta są z nim zgodne.
import fs from 'node:fs';

const services = JSON.parse(fs.readFileSync('content/services.json', 'utf8'));
const index = fs.readFileSync('index.html', 'utf8');
const sitemap = fs.readFileSync('sitemap.xml', 'utf8');
const agent = fs.readFileSync('content/business-agent-v1.3-draft.md', 'utf8');

let fail = 0;
const ok = (condition, message) => { if (!condition) { fail++; console.log('FAIL', message); } };

// Formularz: te same pozycje, w tej samej kolejności, z tą samą wartością i nazwą.
const options = [...index.matchAll(/<option value="([^"]*)" data-usluga="([^"]*)">([^<]*)<\/option>/g)]
  .map(([, value, id, name]) => [id, value, name]);
const expected = services.map(s => [s.id, s.formValue, s.name]);
ok(JSON.stringify(options) === JSON.stringify(expected), 'pozycje formularza w index.html różnią się od content/services.json');

for (const s of services) {
  if (!s.url) continue;
  const file = s.url.slice(1) + (s.url.endsWith('/') ? 'index.html' : '');
  ok(fs.existsSync(file), `${s.id}: brak pliku ${file}`);
  ok(sitemap.includes(`<loc>https://brucleanservice.pl${s.url}</loc>`), `${s.id}: ${s.url} brak w sitemap.xml`);
  if (fs.existsSync(file)) {
    const html = fs.readFileSync(file, 'utf8');
    ok(html.includes(`href="/?usluga=${s.id}#kontakt"`), `${s.id}: ${file} nie linkuje do /?usluga=${s.id}#kontakt`);
  }
  ok(agent.includes(`(https://brucleanservice.pl${s.url})`), `${s.id}: brak linku ${s.url} w wiedzy agenta`);
}

console.log(fail ? `check:services FAILED (${fail})` : `check:services OK (${services.length} usług)`);
process.exit(fail ? 1 : 0);
