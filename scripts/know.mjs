// What 問 Orbit knows besides the structure tree (Jay 11-15: "it should know
// the project deeply, deeper than myself"; 12-07: "how can I use the apps"
// got "not written in the books"): every app's own in-app help, in both
// languages (Orbit-Core kit/help.mjs: how to add Orbit, sign in, each tab),
// each app's public page (its README's opening and features), every feature
// each repo's FEATURES.md lists, every rule Jay set (Orbit-Core
// docs/RULEBOOK.md and each repo's MAP.md "Rules", dated, his words quoted),
// and the numbers from git (stats.json). Read from the repos themselves, never typed in; the deploy
// writes it beside stats.json, daily too. The page reads it only when someone
// asks (views/ask.mjs), and code picks the cards a question needs
// (lib/ask.mjs); the AI answers from those alone.
//   node scripts/know.mjs [folder holding the repos] [stats.json] > public/data/know.json
import { existsSync, readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { REPOS } from './stats.mjs';
import { NODES } from '../public/lib/tree.mjs';
import { cardOf, START } from '../public/lib/ask.mjs';
import { MADE_WORDS, CALLS, SOLVED, MISTAKES, RULES, APPLY, TOOLS, NEEDS, LOOP, LOOP_TIPS, PHASES, LOOKING_BACK } from '../public/lib/story.mjs';

const NAME = { 'Orbit-Core': 'Orbit (shared)', 'Orbit-Showcase': 'Showcase' };
const nameOf = repo => NAME[repo] || repo.replace('Orbit-', '');
const MAX = 700;
// Nothing about betting (Jay 10-27), the win chance included (its prices come
// from betting markets): those lines stay out of what it knows.
export const OFF = /sportsbook|betting|\bbets?\b|\bodds\b|lottery|polymarket|kambi|draftkings|運彩|彩券|樂透|刮刮樂|賠率|盤口|下注|投注|博弈|勝率|win chance|win[- ]prob/i;
// A line as a reader takes it: no code marks, no file lists after " — ".
export const plainLine = (s, max = MAX) =>
  String(s || '')
    .replace(/\s+—\s+(`[^`]*`[,:\s]*)+.*$/s, '')
    .replace(/\s+\((?:`[^`]*`[,;\s]*)+\)/g, '')
    .replace(/`([^`]*)`/g, '$1')
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, max);

// Each "- " bullet of a markdown part (its continuation lines joined), under `## head`.
export function bullets(md, head = null) {
  let text = md;
  if (head) {
    const at = md.search(new RegExp(`^##\\s+${head}\\b`, 'm'));
    if (at < 0) return [];
    const rest = md.slice(at).split('\n').slice(1).join('\n');
    const end = rest.search(/^##\s/m);
    text = end < 0 ? rest : rest.slice(0, end);
  }
  const out = [];
  for (const line of text.split('\n')) {
    if (/^- /.test(line)) out.push(line.slice(2));
    else if (out.length && /^\s+\S/.test(line)) out[out.length - 1] += ` ${line.trim()}`;
    else if (!line.trim() && out.length) out.push(null);
  }
  return out.filter(Boolean);
}

// The help's apps by their names (kit/help.mjs HELP is keyed by the brands' ids).
const HELP_NAME = { pass: 'Orbit Pass', match: 'Sports', transit: 'Transit', weather: 'Weather', orbit: 'Class', money: 'Money', news: 'News', vocab: 'Words', beats: 'Beats', law: 'Law', stock: 'Securities' };
// A README's opening, as a reader meets it: its first paragraph of prose
// (after the logo, the name and the badges).
export const readmeLead = md =>
  String(md || '')
    .split(/\n\s*\n/)
    .map(p => p.trim())
    .find(p => /^[A-Z“"]/.test(p) && !/^<|^\|/.test(p)) || '';

// `help`: Orbit-Core kit/help.mjs's HELP (the deploy reads it beside the repos).
export function knowOf(dir, stats = null, { help = null } = {}) {
  const cards = [];
  // (Its whole sentences up to n characters: a rule or a feature past its first point says how,
  // which a visitor seldom asks; 12-09, so all of it fits under Haiku's 100k-token price step.)
  const upTo = (t, n) => {
    if (t.length <= n) return t;
    const all = t.match(/[^.;。；]+[.;。；]+(?=\s|$)|[^.;。；]+$/g) || [t];
    let out = '';
    for (const p of all) {
      if ((out + p).length > n) break;
      out += p;
    }
    return (out || all[0]).trim();
  };
  const add = (id, kind, app, title, text, extra = {}, max = MAX) => text && !OFF.test(text) && cards.push({ id, kind, app, title, text: plainLine(text, max), ...extra });
  for (const [key, langs] of Object.entries(help || {}))
    for (const lang of ['zh', 'en'])
      for (const [topic, title, paras] of langs?.[lang] || []) add(`h:${key}:${topic}:${lang}`, 'help', HELP_NAME[key] || key, `${HELP_NAME[key] || key}: ${title}`, (paras || []).join(' '), { lang }, 1400);
  for (const { repo } of REPOS) {
    const at = join(dir, repo);
    if (!existsSync(at)) continue;
    const read = f => (existsSync(join(at, f)) ? readFileSync(join(at, f), 'utf8') : '');
    const name = nameOf(repo);
    // (Its public page: what it is, in its own opening words, and the features it lists.)
    const readme = read('README.md');
    add(`a:${repo}`, 'about', name, `${name}: what it is`, readmeLead(readme), {}, 1000);
    // (Its README's feature bullets are FEATURES.md's again in other words: left out, 12-09, so
    // the whole of what it knows fits one cached read under Haiku's 100k-token price step.)
    bullets(read('FEATURES.md')).forEach((b, i) => add(`f:${repo}:${i}`, 'feature', name, `${name} feature`, upTo(b, 160)));
    // (The rules: Orbit-Core's family book before its "Replaced" part, each repo's own.)
    const book = repo === 'Orbit-Core' ? read('docs/RULEBOOK.md').split(/^##\s+Replaced/m)[0] : '';
    const rules = [...bullets(book).filter(b => /^\d{2}-\d{2}\b/.test(b)), ...bullets(read('MAP.md'), 'Rules').filter(b => /^\d{2}-\d{2}\b/.test(b))];
    rules.forEach((b, i) => add(`r:${repo}:${i}`, 'rule', name, `${name} rule, 2026-${b.slice(0, 5)}`, upTo(b, 260)));
  }
  // (What Orbit is and how to start, the structure tree's every card and the page's own story,
  // in each language: 12-09, the AI now reads all of this, not code's guess of a few cards.)
  for (const [lang, en] of [['zh', false], ['en', true]]) {
    const two = pair => (Array.isArray(pair) ? pair[en ? 1 : 0] : pair || '');
    add(`start:${lang}`, 'start', 'Orbit', two(START.title), two(START.text), { lang }, 4000);
    for (const [id, { depth }] of NODES) {
      const c = depth ? cardOf(id, en) : null;
      if (c) add(id, 'tree', 'Orbit', c.title, c.text, { lang }, 2000);
    }
    const said = (id, title, text) => add(id, 'page', 'Jay', title, text, { lang }, 1200);
    const words = MADE_WORDS(stats?.first);
    said(`p:made:${lang}`, en ? 'Who made Orbit (Jay, in his own words)' : '誰做的（Jay 自己說）', `${two(words[0])} ${two(words[1])}`);
    said(`p:needs:${lang}`, en ? 'Why each app exists (the need Jay had first)' : '每個 App 為什麼做（Jay 先有的需要）', Object.entries(NEEDS).map(([app, x]) => `${app}: ${two(x)}`).join('; '));
    said(`p:loop:${lang}`, en ? 'How Jay works with the AI' : 'Jay 怎麼和 AI 一起做', `${LOOP.map(([, a, b]) => `${two(a)} (${two(b)})`).join(' → ')}. ${LOOP_TIPS.map(two).join(' ')}`);
    said(`p:phases:${lang}`, en ? 'The four stretches of the work, by month' : '做的四個時期（按月）', PHASES.map(([m, a, b]) => `${m} ${two(a)}: ${two(b).replace('{peak}', Math.max(0, ...Object.values(stats?.days || {})))}`).join('; '));
    said(`p:back:${lang}`, en ? 'Looking back (Jay)' : '回頭看（Jay）', LOOKING_BACK.map(([, a, b]) => `${two(a)}: ${two(b).replace('{gone}', stats?.added ? `${Math.round((stats.removed / stats.added) * 100)}%` : '?')}`).join(' '));
    CALLS.forEach((c, i) => said(`p:call${i}:${lang}`, `${en ? 'A call Jay made' : 'Jay 做的決定'}${c.day ? `, ${c.day}` : ''}: ${two(c.q)}`, two(c.did)));
    SOLVED.forEach((x, i) => said(`p:fix${i}:${lang}`, `${en ? 'Measured before and after' : '改之前和改之後'}: ${two(x.what)}`, `${two(x.was)} → ${two(x.now)}${x.jay ? (en ? ` (Jay raised it ${x.jay})` : `（Jay ${x.jay} 提出）`) : ''}`));
    MISTAKES.forEach((x, i) => said(`p:oops${i}:${lang}`, `${en ? 'Something Jay got wrong' : 'Jay 做錯過的事'}, ${x.day}: ${two(x.what)}`, two(x.story)));
    RULES.forEach(([app, day, say], i) => said(`p:rule${i}:${lang}`, `${en ? 'One of Jay’s rules shown on the page' : '頁面上的 Jay 的規則'} (${app}, ${day})`, two(say)));
    said(`p:apply:${lang}`, `${two(APPLY.name)}: ${two(APPLY.tag)}`, `${two(APPLY.p)} ${APPLY.go.map(([href]) => href).join(' ')}`);
    TOOLS.forEach(x => said(`p:tool:${x.name}:${lang}`, `${x.name}: ${two(x.tag)}`, `${two(x.p)} ${x.go.map(([href]) => href).join(' ')}`));
  }
  if (stats) {
    const days = Object.keys(stats.days || {}).length;
    const busiest = Object.entries(stats.days || {}).sort((a, b) => b[1] - a[1])[0];
    const repos = (stats.repos || []).map(r => `${nameOf(r.repo)} ${r.commits} commits${r.first ? ` since ${r.first}` : ''}`).join('; ');
    add(
      'facts',
      'facts',
      'Orbit',
      'Orbit in numbers (counted from git)',
      `As of ${String(stats.at || '').slice(0, 10)}: ${stats.commits} commits (${stats.claude} co-written by Claude) on ${days} days since ${stats.first}; the busiest day ${busiest?.[0]} with ${busiest?.[1]} commits; ${stats.lines} lines of code, ${stats.added} written and ${stats.removed} taken out again, ${stats.reverts} updates undone; ${stats.tests} tests; ${stats.rules} rules Jay set. ${repos}`
    );
  }
  return { at: new Date().toISOString(), cards };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const dir = resolve(process.argv[2] || '..');
  const statsFile = process.argv[3] || new URL('../public/data/stats.json', import.meta.url).pathname;
  const stats = existsSync(statsFile) ? JSON.parse(readFileSync(statsFile, 'utf8')) : null;
  const helpFile = join(dir, 'Orbit-Core', 'kit', 'help.mjs');
  const help = existsSync(helpFile) ? (await import(pathToFileURL(helpFile).href)).HELP : null;
  process.stdout.write(`${JSON.stringify(knowOf(dir, stats, { help }))}\n`);
}
