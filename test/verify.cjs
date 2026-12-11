'use strict';
/* ReleaseForge self-check: package fields, module syntax, changelog logic, CJK 0,
   banned words 0, JSON-LD parse. Run: node test/verify.cjs */
const fs = require('fs');
const path = require('path');
const root = path.resolve(__dirname, '..');

let pass = 0, fail = 0;
function ok(name, cond, extra) {
  if (cond) { pass += 1; console.log('PASS ' + name); }
  else { fail += 1; console.log('FAIL ' + name + (extra ? ' :: ' + extra : '')); }
}
function walk(d) {
  const out = [];
  for (const e of fs.readdirSync(d, { withFileTypes: true })) {
    if (['node_modules', '.git'].includes(e.name)) continue;
    const fp = path.join(d, e.name);
    if (e.isDirectory()) out.push(...walk(fp));
    else out.push(fp);
  }
  return out;
}
const textExt = ['.js', '.md', '.html', '.json'];
const textFiles = walk(root).filter((f) => textExt.includes(path.extname(f)));

let cjkHits = [];
for (const f of textFiles) {
  const s = fs.readFileSync(f, 'utf8');
  const re = /[\u4e00-\u9fff]/g;
  let m; while ((m = re.exec(s))) cjkHits.push(path.relative(root, f));
}
ok('CJK=0', cjkHits.length === 0, cjkHits.slice(0, 5).join('; '));

{
  const banned = ['photos never leave', 'data never leaves', 'tax deduction', 'tax savings', 'file your taxes', 'accounting-grade'];
  let hits = [];
  for (const f of textFiles) {
    const s = fs.readFileSync(f, 'utf8').toLowerCase();
    for (const b of banned) if (s.includes(b)) hits.push(path.relative(root, f) + ':' + b);
  }
  ok('banned words = 0', hits.length === 0, hits.join('; '));
}

try {
  const pkg = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'));
  ok('pkg name', pkg.name === 'releaseforge-lx');
  ok('pkg publisher', pkg.publisher === 'LxStudio');
  ok('pkg main', pkg.main === './extension.js');
  ok('pkg engines vscode', /^(\^|~)?1\./.test(pkg.engines.vscode));
  ok('pkg mcp script', pkg.scripts && pkg.scripts.mcp === 'node ./mcp/server.js');
  ok('pkg has generate cmd', pkg.contributes.commands.some((c) => c.command === 'releaseforge.generate'));
  ok('pkg buyoutLink has real priceId', JSON.stringify(pkg).includes('priceId=pri_01m9h8nc585mqg41ay8ptj6qwh'));
  ok('pkg icon exists', fs.existsSync(path.join(root, pkg.icon || 'icon.png')));
} catch (e) { ok('pkg fields', false, e.message); }

// Module syntax + changelog logic
try {
  const ch = require('../lib/changelog');
  const fixture = [
    { hash: 'a'.repeat(40), subject: 'feat: add release notes generator', body: '' },
    { hash: 'b'.repeat(40), subject: 'fix(parser): handle empty commit body', body: '' },
    { hash: 'c'.repeat(40), subject: 'chore: bump deps', body: '' },
    { hash: 'd'.repeat(40), subject: 'docs: update README', body: '' },
    { hash: 'e'.repeat(40), subject: 'random message', body: '' }
  ];
  ok('classify feat', ch.classify('feat: x') === 'features');
  ok('classify fix', ch.classify('fix(scope): y') === 'fixes');
  ok('classify chore', ch.classify('chore: z') === 'chores');
  ok('classify other', ch.classify('random') === 'other');
  const md = ch.generateMarkdown(fixture, { version: '1.0.0', repoName: 'ReleaseForge' });
  ok('md has version', md.includes('Release 1.0.0'));
  ok('md has Features group', md.includes('## Features') && md.includes('add release notes generator'));
  ok('md has Fixes group', md.includes('## Fixes') && md.includes('handle empty commit body'));
  ok('md has Chores group', md.includes('## Chores') && md.includes('bump deps'));
  ok('md has Docs group', md.includes('## Docs'));
  ok('md has Other group', md.includes('## Other') && md.includes('- random message'));
  const empty = ch.generateMarkdown([], { version: '0.1' });
  ok('md empty fallback', empty.includes('No conventional commits'));
  const groups = ch.parseCommits(fixture);
  ok('parseCommits counts', groups.features.length === 1 && groups.other.length === 1);
} catch (e) { ok('changelog logic', false, e.message); }

for (const f of ['extension.js', 'lib/changelog.js', 'lib/license.js', 'mcp/server.js']) {
  try {
    const src = fs.readFileSync(path.join(root, f), 'utf8').replace(/^#!.*\n/, '');
    new Function(src); // syntax parse only (extension/mcp need vscode + stdin at runtime)
    ok('parse ' + f, true);
  }
  catch (e) { ok('parse ' + f, false, e.message); }
}

// README JSON-LD (the block that parses to a schema.org object, not the MCP config)
try {
  const readme = fs.readFileSync(path.join(root, 'README.md'), 'utf8');
  const blocks = readme.match(/```json\n([\s\S]*?)```/g) || [];
  let ld = null;
  for (const b of blocks) {
    try {
      const cand = JSON.parse(b.replace(/^```json\n/, '').replace(/```$/, ''));
      if (cand && cand['@type']) { ld = cand; break; }
    } catch (e) { /* not the JSON-LD block */ }
  }
  ok('README has JSON-LD block', !!ld, 'blocks=' + blocks.length);
  if (ld) {
    ok('JSON-LD valid', ld['@type'] === 'SoftwareApplication' && ld.name === 'ReleaseForge', ld.name);
    ok('JSON-LD offer $9', ld.offers && ld.offers.price === '9');
  }
} catch (e) { ok('README JSON-LD', false, e.message); }

// Required files
for (const f of ['README.md', 'CHANGELOG.md', 'LICENSE.md', 'privacy-policy.html', 'terms.html', 'refund.html', '.vscodeignore', 'mcp/server.js']) {
  ok('file ' + f, fs.existsSync(path.join(root, f)));
}

console.log('\nRESULT: ' + pass + ' passed, ' + fail + ' failed');
process.exit(fail ? 1 : 0);
