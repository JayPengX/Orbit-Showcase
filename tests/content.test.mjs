// The showcase's content holds together: every id is unique, every link,
// story step and app points at something real, every picture is
// on disk, every icon is one the kit draws, and the counts file has the
// shape the pages read. Plus Jay's rule (2026-10-27): nothing about betting.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { icons } from '#kit/ui.mjs';
import { ROOT, NODES } from '../public/lib/tree.mjs';
import { APPS } from '../public/lib/apps.mjs';
import { ROWS, STORIES } from '../public/lib/stories.mjs';
import { SHOW } from '../public/lib/tree-show.mjs';
import { OFF } from '../scripts/know.mjs';

const shot = f => new URL(`../public/shots/${f}.webp`, import.meta.url);
const pair = x => Array.isArray(x) && x.length === 2 && x.every(s => typeof s === 'string' && s.trim());

test('tree: ids unique, links real, every text in both languages, icons drawn', () => {
  const seen = new Set();
  (function walk(n) {
    assert.ok(!seen.has(n.id), `duplicate id ${n.id}`);
    seen.add(n.id);
    assert.ok(pair(n.title) && pair(n.line), `${n.id}: title and line in zh and en`);
    for (const k of ['p', 'i', 'r', 'tech']) if (n[k]) assert.ok(pair(n[k]), `${n.id}.${k}`);
    for (const l of n.links || []) assert.ok(NODES.has(l), `${n.id} links to missing ${l}`);
    assert.ok(icons[n.icon], `${n.id}: icon ${n.icon}`);
    (n.kids || []).forEach(walk);
  })(ROOT);
  assert.equal(seen.size, NODES.size);
});

test('apps: a tree branch, screenshots on disk, captions in both languages', () => {
  assert.equal(APPS.length, 10);
  for (const a of APPS) {
    assert.ok(NODES.has(a.id), a.id);
    assert.ok(pair(a.q), `${a.id}.q`);
    // (day one beside today: both pictures, each in both languages, both said in both)
    const then = a.then ? [[a.then.day1, a.then.was], [a.then.now, a.then.is]] : [];
    for (const [f, c] of [...a.shots, ...then]) {
      assert.ok(existsSync(shot(f)), `${f}.webp`);
      if (a.zh) assert.ok(existsSync(shot(`${f}.zh`)), `${f}.zh.webp`);
      assert.ok(pair(c), `${f} caption`);
    }
  }
});

test('map: every step at a spot on the map, every spot opens a tree node', () => {
  const spots = new Set(ROWS.flatMap(r => r.nodes.map(n => (n.tree && assert.ok(NODES.has(n.tree), n.tree), assert.ok(icons[n.icon], n.icon), n.id))));
  for (const s of STORIES) {
    assert.ok(pair(s.title));
    for (const [at, text] of s.steps) {
      assert.ok(spots.has(at), `${s.id}: ${at}`);
      assert.ok(pair(text));
    }
  }
});

test('tree cards: every picture on a real node, both languages, icons drawn', () => {
  const said = x => typeof x === 'string' ? x.trim() : pair(x);
  for (const [id, s] of Object.entries(SHOW)) {
    assert.ok(NODES.has(id), `picture for missing node ${id}`);
    for (const [icon, label] of [...(s.flow || []), ...(s.tags || [])]) assert.ok(icons[icon] && said(label), `${id}: ${icon}`);
    for (const [v, label] of s.nums || []) assert.ok(said(v) && pair(label), `${id} number`);
    for (const [a, b] of s.pairs || []) assert.ok(pair(a) && pair(b), `${id} pair`);
    for (const r of s.rules || []) assert.ok(pair(r), `${id} rule`);
    assert.ok((s.nums || []).length <= 3, `${id}: three numbers at most`);
  }
  for (const [id, { node }] of NODES) if (!node.kids?.length) assert.ok(SHOW[id], `${id}: a leaf card needs a picture`);
});

// The page's chapters, Jay's decisions and what got better (views/main.mjs,
// read as text: it draws on import): icons the kit draws, every card a block
// opens a real tree card with its picture, and each app's special part on its
// row (Jay 11-14: any per-app list covers all ten).
test('the chapters draw their icons; every block opens a real card; every app has its best part', () => {
  const main = readFileSync(new URL('../public/views/main.mjs', import.meta.url), 'utf8');
  const chapters = [...main.matchAll(/\{ id: '(\w+)', icon: '(\w+)', label:/g)];
  assert.ok(chapters.length >= 3, `${chapters.length} chapters`);
  for (const [, id, icon] of chapters) assert.ok(icons[icon], `chapter ${id}: icon ${icon}`);
  const cards = [...main.matchAll(/(?:card: |openCard\()'([\w-]+)'/g)].map(m => m[1]);
  assert.ok(cards.length >= 8, `${cards.length} cards`);
  for (const id of cards) assert.ok(NODES.has(id) && SHOW[id], `${id}: a tree card with its picture`);
  for (const [, icon] of main.matchAll(/icon: '(\w+)'/g)) assert.ok(icons[icon], `icon ${icon}`);
  const best = main.slice(main.indexOf('const BEST = {'), main.indexOf('};', main.indexOf('const BEST = {')));
  assert.deepEqual([...best.matchAll(/^ {2}(\w+): \[/gm)].map(m => m[1]).sort(), APPS.map(a => a.id).sort());
  // Each problem solved: a number before and after, and its card.
  const solved = main.slice(main.indexOf('const SOLVED = ['), main.indexOf('];', main.indexOf('const SOLVED = [')));
  const rows = solved.split('\n').filter(l => l.includes('card:'));
  assert.ok(rows.length >= 6, `${rows.length} problems`);
  for (const r of rows) assert.ok(/was: /.test(r) && /now: /.test(r), r.slice(0, 60));
});

test('stats.json has what the pages read', () => {
  const s = JSON.parse(readFileSync(new URL('../public/data/stats.json', import.meta.url), 'utf8'));
  for (const k of ['apps', 'commits', 'claude', 'copilot', 'lines', 'tests', 'rules', 'added', 'removed', 'reverts', 'sources', 'outlets']) assert.ok(Number.isInteger(s[k]) && s[k] >= 0, k);
  assert.ok(s.claude <= s.commits);
  assert.ok(s.removed <= s.added);
  assert.match(s.first, /^\d{4}-\d\d-\d\d$/);
  assert.equal(s.hours.length, 24);
  assert.ok(Object.keys(s.days).length > 0);
  assert.ok(s.repos.every(r => typeof r.repo === 'string'));
});

// Jay 2026-10-27: betting is his personal thing and stays out of the showcase
// (and out of his homepage, public/home/).
test('nothing about betting anywhere in the showcase', () => {
  const BANNED = /longshot|sportsbook|betting|\bbets?\b|\bodds\b|lottery|polymarket|kambi|draftkings|運彩|彩券|樂透|刮刮樂|賠率|盤口|下注|投注|博弈/i;
  const files = ['public/app.mjs', 'public/shell.mjs', 'public/index.html', 'public/home/index.html', 'public/demo/Orbit-Core/kit/help.mjs', ...['public/lib', 'public/views'].flatMap(d => readdirSync(new URL(`../${d}/`, import.meta.url)).map(f => `${d}/${f}`))];
  for (const f of files) {
    const text = readFileSync(new URL(`../${f}`, import.meta.url), 'utf8');
    assert.doesNotMatch(text, BANNED, f);
    // (The win chance neither: its prices come from betting markets, so the demos hide it too.)
    if (!f.startsWith('public/demo/')) assert.doesNotMatch(text, /勝率|win chance|win[- ]prob/i, f);
  }
  // What 問 Orbit knows, read from the repos (scripts/know.mjs leaves those lines out).
  for (const c of JSON.parse(readFileSync(new URL('../public/data/know.json', import.meta.url), 'utf8')).cards) assert.doesNotMatch(c.text, OFF, c.id);
});

test('every demo is a frozen copy behind the sandbox, with a tour that says both languages', async () => {
  const { DEMOS, TOURS } = await import('../public/lib/demos.mjs');
  for (const [id, d] of Object.entries(DEMOS)) {
    const html = readFileSync(new URL(`../public/demo/${d.repo}/index.html`, import.meta.url), 'utf8');
    assert.ok(html.indexOf(`../_demo/${id}.js`) > 0 && html.indexOf('../_demo/shim.js') > html.indexOf(`../_demo/${id}.js`), `${id}: the sandbox comes first`);
    assert.ok(html.indexOf('../_demo/shim.js') < html.search(/<script(?![^>]*_demo)/), `${id}: before any of the app's scripts`);
    assert.ok(existsSync(new URL(`../public/demo/_demo/${id}.js`, import.meta.url)), `${id}: its recorded answers`);
    assert.ok(!existsSync(new URL(`../public/demo/${d.repo}/sw.js`, import.meta.url)), `${id}: no service worker of its own`);
    for (const s of TOURS[id] || []) assert.ok(s.say?.length === 2 && s.say.every(Boolean), `${id}: ${s.tap}`);
  }
});

// The web manifest says how many apps there are (it can't read APPS): it says what APPS holds.
test('the manifest counts the apps there are', () => {
  const words = ['零', '一', '二', '三', '四', '五', '六', '七', '八', '九', '十', '十一', '十二', '十三', '十四', '十五'];
  const { description } = JSON.parse(readFileSync(new URL('../public/manifest.webmanifest', import.meta.url), 'utf8'));
  assert.match(description, new RegExp(`的${words[APPS.length]}個 App`), `manifest: ${description}`);
});

test("Jay's homepage: the wide screen's bigger sky comes after the sky's own rule (before it, it never applied)", () => {
  const page = readFileSync(new URL('../public/home/index.html', import.meta.url), 'utf8');
  const base = page.indexOf('  .sky { position: relative; height: 200px;');
  const wide = page.indexOf('@media (min-width: 900px) { h1 { font-size: 56px; }');
  assert.ok(base > 0 && wide > base, 'the 900 px rule follows .sky');
});

// English mode reads all English: no Chinese name left inside a card's English
// line (2026-11-12: 31 lines quoted 人事行政總處, 高鐵, 問法律 and the like).
test('every card line in English is English', async () => {
  const { NODES } = await import('../public/lib/tree.mjs');
  const left = [];
  const walk = (o, at) => {
    if (Array.isArray(o) && o.length === 2 && typeof o[0] === 'string' && typeof o[1] === 'string') return void (/[㐀-鿿]/.test(o[1]) && left.push(`${at}: ${o[1]}`));
    if (o && typeof o === 'object') for (const [k, v] of Object.entries(o)) if (k !== 'kids') walk(v, `${at}.${k}`);
  };
  for (const [id, { node }] of NODES) walk(node, id);
  assert.deepEqual(left, []);
});

test('every screenshot URL carries its current content stamp', () => {
  const r = spawnSync(process.execPath, [new URL('../scripts/shot-versions.mjs', import.meta.url).pathname, '--check'], { encoding: 'utf8' });
  assert.equal(r.status, 0, r.stderr);
});

// Jay 12-07 ("only fancy but lack depth"): the rules themselves, not only their count; each one
// that app's own dated rule (its MAP.md), and the page's counts said once, not over and over.
test('a few of Jay’s rules as written, each that app’s rule of that day; a count not repeated', () => {
  const main = readFileSync(new URL('../public/views/main.mjs', import.meta.url), 'utf8');
  const block = main.slice(main.indexOf('const RULES = ['), main.indexOf('];', main.indexOf('const RULES = [')));
  const rules = [...block.matchAll(/^ {2}\['(\w+)', '(2026-\d\d-\d\d)'/gm)];
  assert.ok(rules.length >= 5, `${rules.length} rules`);
  for (const [, id, day] of rules) {
    const a = APPS.find(x => x.id === id);
    assert.ok(a, id);
    const map = new URL(`../../Orbit-${id[0].toUpperCase()}${id.slice(1)}/MAP.md`, import.meta.url);
    if (existsSync(map)) assert.ok(readFileSync(map, 'utf8').includes(`\n- ${day.slice(5)} `), `${id} has a rule of ${day}`);
  }
  assert.ok((main.match(/\[stats\.tests,/g) || []).length <= 2, 'the checks counted once in the top, once for Jay');
  assert.ok(!main.includes('sc-lessons-sum'));
});
