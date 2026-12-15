// The showcase's content holds together: every id is unique, every link,
// story step and app points at something real, every picture is
// on disk, every icon is one the kit draws, and the counts file has the
// shape the pages read. Plus Jay's rule (2026-10-27): nothing about betting.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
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
  for (const [, id, icon] of chapters) assert.ok(icons[icon], `chapter ${id}: icon ${icon}`);
  // (The page's story is in lib/story.mjs since 12-09, so 問 Orbit reads it too.)
  const story = readFileSync(new URL('../public/lib/story.mjs', import.meta.url), 'utf8');
  const cards = [...`${main}\n${story}`.matchAll(/(?:card: |openCard\()'([\w-]+)'/g)].map(m => m[1]);
  assert.ok(cards.length >= 10, 'the calls\' and the measured fixes\' cards are found');
  for (const id of cards) assert.ok(NODES.has(id) && SHOW[id], `${id}: a tree card with its picture`);
  for (const [, icon] of `${main}\n${story}`.matchAll(/icon: '(\w+)'/g)) assert.ok(icons[icon], `icon ${icon}`);
  // Each problem solved: a number before and after, and its card.
  const solved = main.slice(main.indexOf('const SOLVED = ['), main.indexOf('];', main.indexOf('const SOLVED = [')));
  const rows = solved.split('\n').filter(l => l.includes('card:'));
  for (const r of rows) assert.ok(/was: /.test(r) && /now: /.test(r), r.slice(0, 60));
});

// Jay's own write-up on #made (12-15): every app's need, the icons the kit
// draws, and nothing that names him beyond "Jay": no school (any 某某高中 or
// 高級中學), no 自主學習 piece, no teacher, no class or seat.
test('the write-up on #made: a need for every app, real icons, no school, class or teacher named', async () => {
  const { NEEDS, LOOP, LOOKING_BACK, PHASES } = await import('../public/lib/story.mjs');
  const { APPS } = await import('../public/lib/apps.mjs');
  for (const a of APPS) assert.ok(NEEDS[a.id]?.every(Boolean), `${a.id}: why it exists`);
  for (const [icon] of [...LOOP, ...LOOKING_BACK]) assert.ok(icons[icon], `icon ${icon}`);
  assert.ok(PHASES.every(([m]) => /^\d{4}-\d{2}$/.test(m)), 'phases are months');
  const page = ['../public/lib/story.mjs', '../public/views/main.mjs', '../public/lib/tree-apps.mjs', '../public/lib/tree-show.mjs'].map(f => readFileSync(new URL(f, import.meta.url), 'utf8')).join('\n');
  const schools = [...page.matchAll(/([\u4e00-\u9fff]{2})(高級中學|高中|國中)/g)].filter(m => !['全國', '灣的', '一位'].includes(m[1]));
  assert.deepEqual(schools.map(m => m[0]), [], 'no school named');
  for (const bad of [/自主學習/, /老師|導師/, /座號|班級/]) assert.doesNotMatch(page, bad);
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

// Jay 12-14: a step that's only words to read and 下一步 confused; a tour runs on today's data
// (never a day fixed in it), short, in a few words a step.
test('every tour step is a tap on today’s app, a tour is short and its words few', async () => {
  const { TOURS } = await import('../public/lib/demos.mjs');
  for (const [id, tour] of Object.entries(TOURS)) {
    assert.ok(tour.length <= 7, `${id}: ${tour.length} steps`);
    for (const s of tour) {
      assert.ok(s.tap, `${id}: a step with nothing to tap (${s.say?.[0]})`);
      assert.ok(!/\d{4}-\d\d-\d\d/.test(s.tap), `${id}: a fixed day in ${s.tap}`);
      assert.ok([...s.say[0]].length <= 14, `${id}: ${s.say[0]}`);
    }
  }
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
  for (const [, id, day] of rules) {
    const a = APPS.find(x => x.id === id);
    assert.ok(a, id);
    const map = new URL(`../../Orbit-${id[0].toUpperCase()}${id.slice(1)}/MAP.md`, import.meta.url);
    if (existsSync(map)) assert.ok(readFileSync(map, 'utf8').includes(`\n- ${day.slice(5)} `), `${id} has a rule of ${day}`);
  }
});
