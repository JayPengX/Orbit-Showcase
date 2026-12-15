// 問 Orbit (public/lib/ask.mjs): the cards for a question, picked by code from the structure tree.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { cardsFor, cardOf, wordsOf } from '../public/lib/ask.mjs';

test('ask: a question finds the cards that share its words, best first', () => {
  assert.equal(cardsFor('怎麼做到不花錢')[0].id, 'cheap');
  assert.equal(cardsFor('Jay 會寫程式嗎')[0].id, 'team');
  assert.ok(cardsFor('how does it stay free', { en: true }).length > 0);
  assert.deepEqual(cardsFor('？？'), []);
});

test('ask: a card as the AI reads it: plain words first, how it is built after', () => {
  const c = cardOf('kit');
  assert.ok(c.title && c.text);
  const [plain, how] = c.text.split(' (How: ');
  assert.ok(!/orbit\.css|import map|\.mjs/.test(plain));
  assert.ok(/import map/.test(how), 'the 技術細節 too: 問 Orbit knows how it is built');
  assert.ok(wordsOf('AI 做了什麼').has('ai'));
});

test('ask: a plural meets its singular, the same form on both sides', () => {
  const one = w => [...wordsOf(w)][0];
  for (const [a, b] of [['buses', 'bus'], ['stories', 'story'], ['times', 'time'], ['phones', 'phone'], ['games', 'game'], ['classes', 'class'], ['matches', 'match'], ['statuses', 'status']]) assert.equal(one(a), one(b), `${a} / ${b}`);
  assert.equal(wordsOf('what was it').size, 0);
  assert.ok(wordsOf('單').has('單'));
  assert.equal(cardsFor('how do the buses work', { en: true })[0].id.startsWith('transit'), true);
});

test('ask: what the repos say (features, Jay\'s rules, the numbers) is found beside the tree (Jay 11-15: "deeper than myself")', async () => {
  const { knowOf, plainLine, bullets } = await import('../scripts/know.mjs');
  assert.equal(plainLine('Read marks: a story opened is dimmed — `public/lib/reading.mjs`: `export function markRead`'), 'Read marks: a story opened is dimmed');
  assert.deepEqual(bullets('# x\n## Rules\n- 11-15 one\n  more\n- 11-14 two\n## Next\n- no', 'Rules'), ['11-15 one more', '11-14 two']);
  const know = knowOf(new URL('../..', import.meta.url).pathname, { at: '2026-11-15', commits: 9000, claude: 8800, days: { '2026-11-14': 400 }, first: '2026-08-26', lines: 1, added: 1, removed: 1, reverts: 1, tests: 1, rules: 1, repos: [] });
  const facts = know.cards.find(c => c.id === 'facts');
  assert.match(facts.text, /9000 commits/);
  const more = [...know.cards, { id: 'r:x', kind: 'rule', app: 'Weather', title: 'Weather rule, 2026-11-01', text: '11-01 颱風假的機率 shown per county' }];
  assert.ok(cardsFor('颱風假的機率', { more, most: 12 }).some(c => c.id === 'r:x'));
});

// (Jay 12-07: "how can I use the apps" got "not written in the books": it reads how to start every
// time, and each app's own help, in the reader's language, from Orbit-Core kit/help.mjs.)
test('ask: how to start is read every time, and the apps’ own help is found, in the reader’s language', async () => {
  const { askCards, START } = await import('../public/lib/ask.mjs');
  const { knowOf, readmeLead } = await import('../scripts/know.mjs');
  const { HELP } = await import('#kit/help.mjs');
  for (const en of [false, true]) {
    const c = askCards('how can I use the apps', { en });
    assert.equal(c[0].id, 'start');
    assert.match(c[0].text, /orbit\.jaypengx\.com\/app\//);
    assert.match(c[0].text, en ? /Make a new Orbit Pass/ : /建立新的 Orbit Pass/);
    // (12-07: an answer said every app has 試玩; it's this page's, beside each app.)
    assert.match(c[0].text, en ? /on this showcase page \(not inside the apps\)/ : /在這個展示頁（不是 App 裡）/);
  }
  assert.ok(START.text[0].length < 1500 && START.text[1].length < 1500, 'whole, under what the AI takes a card');
  const know = knowOf(new URL('../..', import.meta.url).pathname, null, { help: HELP });
  const install = know.cards.find(c => c.id === 'h:pass:install:zh');
  assert.match(install.text, /加入主畫面/);
  assert.equal(install.lang, 'zh');
  assert.ok(know.cards.some(c => c.id === 'h:pass:install:en'));
  const cards = askCards('要怎麼加入主畫面', { more: know.cards });
  assert.ok(cards.some(c => c.id === 'h:pass:install:zh'), 'the help is found');
  assert.ok(!cards.some(c => c.id.endsWith(':en')), 'in the reader’s language only');
  assert.ok(cards.length <= 24);
  assert.equal(readmeLead('<p>logo</p>\n\nOne forecast for where you are.\n\n> Best'), 'One forecast for where you are.');
});

// (12-09, Jay: "showcase's ai is super stupid": the answers came from a few cards picked by shared words,
// "這是誰做的？" got Weather's pins. Now the AI reads all of know.json, and know.json holds what the page
// itself says: the start, the whole tree, Jay's own story, his mistakes.)
test('know.json holds all the AI reads: the start card, every tree card and the page\'s own story, in both languages', async () => {
  const { knowOf } = await import('../scripts/know.mjs');
  const { NODES } = await import('../public/lib/tree.mjs');
  const { MISTAKES, CALLS } = await import('../public/lib/story.mjs');
  const { cards } = knowOf(new URL('../..', import.meta.url).pathname, { first: '2026-08-26', days: {}, repos: [] });
  const ids = new Set(cards.map(c => `${c.id}|${c.lang || ''}`));
  for (const lang of ['zh', 'en']) {
    assert.ok(ids.has(`start:${lang}|${lang}`));
    assert.ok(ids.has(`p:made:${lang}|${lang}`), 'who made it, in his words');
    MISTAKES.forEach((_, i) => assert.ok(ids.has(`p:oops${i}:${lang}|${lang}`)));
    CALLS.forEach((_, i) => assert.ok(ids.has(`p:call${i}:${lang}|${lang}`)));
    for (const k of ['needs', 'loop', 'phases', 'back']) assert.ok(ids.has(`p:${k}:${lang}|${lang}`), `the write-up's ${k}, ${lang}`);
    for (const [id, { depth }] of NODES) if (depth) assert.ok(ids.has(`${id}|${lang}`), `tree ${id} ${lang}`);
  }
  // (A rule or a feature is its whole sentences up to 260 or 160 characters: all of it must fit the
  // AI's one cached read under Haiku's 100k-token price step, 12-09. One long sentence stays whole.)
  const many = t => (t.match(/[.;。；](?=\s)/g) || []).length > 0;
  for (const c of cards.filter(c => c.kind === 'rule')) assert.ok(c.text.length <= 260 || !many(c.text), `rule ${c.id}: ${c.text.length}`);
  for (const c of cards.filter(c => c.kind === 'feature')) assert.ok(c.text.length <= 160 || !many(c.text), `feature ${c.id}: ${c.text.length}`);
  assert.match(cards.find(c => c.id === 'p:oops0:zh').text, /21,927/);
  assert.match(cards.find(c => c.id === 'start:zh').text, /每天還有一點免費的 Orbit AI/, 'the 12-08 free AI a day, not "no AI"');
});

test('every bare call that opens a line in the ask sheet names something the file defines or imports', () => {
  // (12-09: the phone's know.json fetch went to the Worker, and a leftover knowNow() would have
  // thrown as the sheet opened, before the question was sent.)
  const src = readFileSync(new URL('../public/views/ask.mjs', import.meta.url), 'utf8');
  const known = new Set(['setTimeout', 'clearTimeout', 'matchMedia', 'fetch', 'requestAnimationFrame', 'addEventListener', 'queueMicrotask', 'h', 't', 'if', 'for', 'while', 'switch', 'return', 'await', 'catch']);
  for (const m of src.matchAll(/\b(?:function|const|let|var|class)\s+([A-Za-z_$][\w$]*)|import\s*\{([^}]*)\}|import\s+([A-Za-z_$][\w$]*)/g)) {
    if (m[1]) known.add(m[1]);
    if (m[3]) known.add(m[3]);
    for (const n of (m[2] || '').split(',')) known.add(n.trim().split(/\s+as\s+/).pop());
  }
  for (const m of src.matchAll(/^\s*(?:await\s+)?([A-Za-z_$][\w$]*)\(.*$/gm))
    if (!/\)\s*\{\s*$/.test(m[0])) assert.ok(known.has(m[1]) || m[1] in globalThis, `${m[1]}() is called but never defined`); // (a method's own head is no call)
});
