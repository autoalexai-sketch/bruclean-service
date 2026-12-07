import { execFileSync } from 'node:child_process';
import { mkdirSync, readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import assert from 'node:assert/strict';
import postcss from 'postcss';

const require = createRequire(import.meta.url);
const bundles = [
  {
    name: 'home.css',
    compiler: 'tailwind-home',
    version: '3.4.17',
    content: 'index.html',
  },
  {
    name: 'tailwind.min.css',
    compiler: 'tailwind-pages',
    version: '3.4.19',
    content: 'o-firmie.html,jak-pracujemy.html,blog/**/*.html,lokalizacje/**/*.html,uslugi/**/*.html',
  },
];

function build(bundle, directory) {
  mkdirSync(directory, { recursive: true });
  const output = directory + '/' + bundle.name;
  execFileSync(process.execPath, [
    require.resolve(bundle.compiler + '/lib/cli.js'),
    '--config', 'tailwind.config.cjs',
    '--content', bundle.content,
    '--input', 'tooling/tailwind.css',
    '--output', output,
    '--minify',
  ], { stdio: 'inherit' });
  return readFileSync(output, 'utf8');
}

for (const bundle of bundles) {
  assert.equal(require(bundle.compiler + '/package.json').version, bundle.version);
  const css = build(bundle, '.build/css');
  if (process.argv.includes('--check')) {
    assert.equal(build(bundle, '.build/css-repeat'), css, bundle.name + ' is not reproducible');
    const ast = postcss.parse(css);
    const rules = new Map();
    ast.walkRules(rule => rules.set(rule.selector, rule));
    for (const [selector, property, value] of [
      ['.inset-x-0', 'left', '0'],
      ['.top-20', 'top', '5rem'],
      ['.overscroll-contain', 'overscroll-behavior', 'contain'],
      ['.z-\\[60\\]', 'z-index', '60'],
      ['.hidden', 'display', 'none'],
      ['.flex', 'display', 'flex'],
      ['.opacity-0', 'opacity', '0'],
      ['.translate-y-full', '--tw-translate-y', '100%'],
    ]) {
      assert(rules.get(selector)?.nodes.some(node => node.prop === property && node.value === value),
        bundle.name + ' is missing ' + selector + ' / ' + property);
    }
    const breakpoint = bundle.name === 'home.css' ? ['lg', 1024] : ['md', 768];
    const desktop = rules.get('.' + breakpoint[0] + '\\:hidden');
    assert.equal(desktop?.parent.params.replace(/\s/g, ''), '(min-width:' + breakpoint[1] + 'px)');
  }
}
