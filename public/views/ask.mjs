// ---- 問 Orbit (the AI plan): a reader asks how Orbit was made ----
// Everywhere on the page (Jay 2026-11-14: "a feature that is everywhere you
// scroll"): a pill along the bottom names a question about what's on screen
// (setAskContext: the chapter, an app's page, a card of the tree); a tap opens
// the conversation in a sheet, those questions ready to tap. The 整個系統
// chapter ends on the same box, inline.
// One AI call (`showcase-ask`, the showcase's own pass, as the demos take
// theirs) with the question and what's on screen: the Worker reads everything
// the showcase knows (data/know.json, all of it; 12-09: code's guess of a few
// cards by shared words was why the answers were "super stupid") and says the
// answer in a line, its points and the tree's cards to open; drawn by the kit
// as every Orbit AI answer is. Lean (the AI spend rule, 11-14): nothing is
// asked until the reader sends; an answer once given is kept on the device and
// never asked again; no pass, the day's answers spent, offline: the tree's
// cards that share the question's words (lib/ask.mjs), as they are.
import { aiBar, aiAnswer, aiAnswerWait } from '#kit/ai.mjs';
import * as kitUI from '#kit/ui.mjs';
import { h, t, ico, en } from '../shell.mjs';
import { askCards } from '../lib/ask.mjs';
import { NODES } from '../lib/tree.mjs';
import { openCard } from './how.mjs';

const API = 'https://api.jaypengx.com';

// What a reader is likely to wonder, by what's on screen.
const CONTEXTS = {
  home: { ids: ['orbit', 'team'], qs: [['Orbit 是什麼？', 'What is Orbit?'], ['要怎麼開始用？', 'How do I start using it?'], ['Jay 自己寫程式嗎？', 'Does Jay write the code?'], ['怎麼做到不花錢？', 'How does it stay free?']] },
  apps: { ids: ['apps', 'kit', 'pass'], qs: [['要怎麼試玩？', 'How do I try one?'], ['資料從哪裡來？', 'Where does the data come from?'], ['為什麼打開很快？', 'Why does it open so fast?']] },
  why: { ids: ['pass', 'pass-vault', 'cheap'], qs: [['我的資料怎麼上鎖？', 'How is my data locked?'], ['真的完全免費嗎？', 'Is it really free?'], ['一個帳號怎麼通用十個 App？', 'How does one account work for ten apps?']] },
  made: { ids: ['team', 'team-lessons', 'law-ai'], qs: [['Jay 自己寫程式嗎？', 'Does Jay write the code?'], ['AI 是怎麼盲測選出來的？', 'How was the AI picked in a blind test?'], ['一個問題怎麼從發現到修好？', 'How does a problem get fixed?']] },
  system: { ids: ['cloud', 'store', 'ship'], qs: [['資料放在哪裡？', 'Where is the data kept?'], ['改好之後怎麼到手機？', 'How does a fix reach the phone?'], ['公車時間從哪裡來？', 'Where do the bus times come from?']] }
};
let ctx = CONTEXTS.home;

// An app's page, a card of the tree: questions about that one thing.
export function askContextFor(kind, id) {
  if (CONTEXTS[kind]) return CONTEXTS[kind];
  const node = NODES.get(id)?.node;
  if (!node) return CONTEXTS.home;
  const name = t(node.title);
  // (An app by its own name, as the bar above shows it: Securities, not Orbit Securities.)
  const app = name.replace(/^Orbit\s+/, '');
  if (kind === 'app')
    return {
      ids: [id, ...(node.kids || []).slice(0, 2).map(k => k.id)],
      qs: [
        [`${app} 最聰明的地方是什麼？`, `What’s cleverest about ${app}?`],
        [`${app} 的資料從哪裡來？`, `Where does ${app} get its data?`],
        [`${app} 用到 AI 嗎？`, `Does ${app} use AI?`]
      ]
    };
  return { ids: [id], qs: [[`「${name}」是怎麼做到的？`, `How does “${name}” work?`], ['為什麼要這樣做？', 'Why do it this way?']] };
}
export function setAskContext(c) {
  ctx = c || CONTEXTS.home;
  dock?.update();
}

// ---- The answer: code's cards, then one AI line (kept once given) ----
let pass = null;
// (Never a wait for ever on a stuck connection: past these, the cards code picked, as they are.)
const within = ms => ({ signal: AbortSignal.timeout?.(ms) });
async function passNow() {
  if (pass && pass.e - Date.now() > 60_000) return pass.qt;
  const r = await fetch(`${API}/showcase/pass`, { method: 'POST', ...within(10_000) });
  if (!r.ok) throw new Error('pass');
  pass = await r.json();
  return pass.qt;
}
// (asked4: the answers from a few guessed cards, before 12-09, are never shown again)
const KEPT = 'orbitShowcase.asked4';
const keyOf = (q, at) => `${en ? 'en' : 'zh'}|${q.trim().toLowerCase()}|${at.join(',')}`;
function kept(k) {
  try {
    return JSON.parse(localStorage.getItem(KEPT) || '{}')[k] || null;
  } catch {
    return null;
  }
}
function keep(k, v) {
  try {
    const all = JSON.parse(localStorage.getItem(KEPT) || '{}');
    all[k] = v;
    const ks = Object.keys(all);
    for (const old of ks.slice(0, Math.max(0, ks.length - 40))) delete all[old];
    localStorage.setItem(KEPT, JSON.stringify(all));
  } catch {}
}
// at: the tree's cards of what's on screen (a question's 這個 / this).
async function askAi(q, at) {
  const k = keyOf(q, at);
  const had = kept(k);
  if (had) return had;
  const qt = await passNow();
  const r = await fetch(`${API}/ai?qt=${encodeURIComponent(qt)}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ feature: 'showcase-ask', input: { q, at, lang: en ? 'en' : 'zh' } }),
    ...within(45_000)
  });
  const j = await r.json().catch(() => null);
  const out = r.ok && j?.out ? j.out : null;
  if (out) keep(k, out);
  // (Turned away for the day's limit: which one, so the answer can say so. Orbit-Core showcase.js showAi.)
  if (!out && ['used', 'cap'].includes(j?.error)) throw Object.assign(new Error('limit'), { limit: j.error });
  return out;
}
// The tree's cards for a question when the AI can't answer (lib/ask.mjs askCards: those sharing
// its words, then what's on screen).
export const cardsAbout = (q, ids = []) => askCards(q, { en, ids });

const rowOf = id => {
  const n = NODES.get(id)?.node;
  return n ? { lead: ico(n.icon || 'spark'), label: t(n.title), sub: t(n.line), onTap: () => (closeAsk(), openCard(id)) } : null;
};

// Why the AI said no (Orbit-Core showcase.js, Jay 12-08: the free AI a day follows the AI money left).
const LIMIT = {
  used: ['你今天問 AI 的次數用完了，明天再來問。', 'You’ve used today’s AI questions. Ask again tomorrow.'],
  cap: ['今天大家共用的 AI 額度用完了，明天再來問。', 'Today’s shared AI allowance is used up. Ask again tomorrow.']
};

// One question and its answer, as the conversation shows it.
function exchange(q, ids) {
  const out = h('div', { class: 'sc-ask-a', 'aria-live': 'polite' });
  const box = h('div', { class: 'sc-ask-x' }, [h('p', { class: 'sc-ask-q', text: q }), out]);
  out.replaceChildren(aiAnswerWait({ rows: 3, pics: true, text: t(['翻一下 Orbit 的說明…', 'Looking through Orbit’s story…']) }));
  const done = (async () => {
    const cards = cardsAbout(q, ids);
    let ans = null;
    let limit = '';
    try {
      ans = await askAi(q, ids.filter(id => NODES.has(id)));
    } catch (e) {
      limit = e?.limit || '';
    }
    // (Only the tree's cards open: the repos' are what the answer was read from.)
    const tree = cards.filter(c => NODES.has(c.id));
    const picked = ans?.ids?.length ? ans.ids.filter(id => NODES.has(id)) : ans ? [] : tree.slice(0, 3).map(c => c.id);
    const rows = picked.map(rowOf).filter(Boolean);
    // (A limit hit: said plainly, whatever cards may answer it below.)
    const line = ans?.line || (limit ? t(LIMIT[limit]) : rows.length ? t([ans ? '這幾張卡片可能有答案：' : '現在問不到 AI，這幾張卡片可能有答案：', ans ? 'These cards may answer it:' : 'The AI can’t be reached; these cards may answer it:']) : ans ? t(['這個我在 Orbit 的資料裡找不到。換個問法試試？', 'I can’t find that in what I know about Orbit. Try asking another way?']) : t(LIMIT[limit] || ['現在問不到 AI，等一下再問一次。', 'The AI can’t be reached right now. Please try again in a moment.']));

    // (What else it knows that answers it: a point a row, before the cards to open.)
    const points = (ans?.points || []).filter(Boolean).map(p => ({ lead: ico('spark'), label: p }));
    out.replaceChildren(aiAnswer({ line, sections: [...(points.length ? [{ rows: points }] : []), ...(rows.length ? [{ title: t(['打開來看', 'Read more']), rows }] : [])] }));
  })();
  return { box, done };
}

// ---- The conversation, in a sheet ----
const thread = [];
let open = null;
function closeAsk() {
  open?.close();
}
export function openAsk(q = '') {
  if (open) open.close();
  const list = h('div', { class: 'sc-ask-thread' }, thread.map(x => x.box));
  const chips = h('div', { class: 'sc-ask-chips' });
  const drawChips = () =>
    chips.replaceChildren(
      ...ctx.qs
        .map(t)
        .filter(s => !thread.some(x => x.q === s))
        .map(s => h('button', { type: 'button', class: 'q-chip q-press', text: s, onclick: () => send(s) }))
    );
  const hello = h('div', { class: 'sc-ask-hello' }, [
    h('p', { text: t(['問什麼都可以：怎麼開始用、每個 App 能做什麼、Orbit 是怎麼做出來的。答案只從 Orbit 自己的說明、App 裡的說明和紀錄裡找。', 'Ask anything: how to start, what each app does, how Orbit was made. Answers come only from Orbit’s own notes, the apps’ help and their records.']) })
  ]);
  const bar = aiBar({ placeholder: t(['問 Orbit…', 'Ask Orbit…']), label: t(['問 Orbit', 'Ask Orbit']), max: 200, onSend: s => send(s) });
  async function send(s) {
    const x = exchange(s, ctx.ids);
    thread.push({ q: s, box: x.box });
    list.append(x.box);
    hello.hidden = true;
    bar.clear();
    bar.busy(true);
    drawChips();
    log?.asked(x.box);
    await x.done;
    log?.answered();
    bar.busy(false);
  }
  hello.hidden = thread.length > 0;
  drawChips();
  const foot = h('div', { class: 'q-sheet-foot sc-ask-foot' }, [bar]);
  // (As small as its words until the first question, then full: never a tall empty sheet, Jay 12-29. An older kit: full from the start.)
  const log = kitUI.chatLog?.(list, { foot });
  open = kitUI.sheet({
    title: t(['問 Orbit', 'Ask Orbit']),
    lead: h('span', { class: 'sc-ask-mark', 'aria-hidden': 'true' }, [ico('ai')]),
    body: [h('div', { class: 'sc-ask-body' }, [hello, list, chips])],
    foot,
    cls: 'sc-asksheet',
    detent: log && !thread.length ? '' : 'large',
    closeLabel: t(['關閉', 'Close']),
    onClose: () => {
      open = null;
      dock?.update();
    }
  });
  dock?.update();
  // (Its pass, fetched while the reader types: the answer waits only on the AI.)
  passNow().catch(() => {});
  if (q) send(q);
  else if (matchMedia('(hover: hover)').matches) setTimeout(() => bar.input.focus(), 300);
}

// ---- The pill along the bottom ----
let dock = null;
export function askDock() {
  if (dock) return dock;
  const say = h('span', { class: 'sc-dock-q' });
  const el = h('button', { class: 'sc-dock', type: 'button', onclick: () => openAsk() }, [
    h('span', { class: 'sc-dock-mark', 'aria-hidden': 'true' }, [ico('ai')]),
    h('span', { class: 'sc-dock-t' }, [h('strong', { text: t(['問 Orbit', 'Ask Orbit']) }), say]),
    h('span', { class: 'sc-dock-go', 'aria-hidden': 'true' }, [ico('send')])
  ]);
  let away = 0; // reasons it steps aside: the first screen's numbers or button under it, the inline box
  let turn = 0;
  let timer = 0;
  let frame = 0;
  const show = () => {
    const hidden = Boolean(away) || Boolean(open);
    el.classList.toggle('away', hidden);
    el.inert = hidden;
  };
  // A short screen (a small phone, one on its side) has the first screen's numbers and its button where the
  // pill sits: it waits until they have scrolled above it (11-17: it covered the first screen's numbers; 12-08 its buttons).
  const clear = () => {
    frame = 0;
    const top = innerHeight - el.offsetHeight - 28;
    const under = [...document.querySelectorAll('.sc-examples, .sc-hero-go, .sc-hero-by')].some(x => {
      const r = x.getBoundingClientRect();
      return r.height > 0 && r.bottom > top && r.top < innerHeight;
    });
    dock.hide(under, AWAY.top);
  };
  const soon = () => (frame ||= requestAnimationFrame(clear));
  addEventListener('scroll', soon, { passive: true });
  addEventListener('resize', soon, { passive: true });
  // WebKit can finish sizing the hero after the dock's initial measurement.
  document.fonts?.ready.then(soon);
  addEventListener('load', soon, { once: true });
  dock = {
    el,
    hide(on, why) {
      away = on ? away | why : away & ~why;
      show();
    },
    update() {
      const qs = ctx.qs.map(t);
      turn = 0;
      say.textContent = qs[0] || '';
      clearInterval(timer);
      // (the questions take turns while it sits there: each one a reason to tap)
      if (qs.length > 1 && !matchMedia('(prefers-reduced-motion: reduce)').matches)
        timer = setInterval(() => {
          turn = (turn + 1) % qs.length;
          say.animate?.([{ opacity: 1 }, { opacity: 0 }], { duration: 180 }).finished?.then(() => {
            say.textContent = qs[turn];
            say.animate?.([{ opacity: 0, transform: 'translateY(4px)' }, { opacity: 1, transform: 'none' }], { duration: 220 });
          });
        }, 4200);
      show();
      soon();
    }
  };
  document.body.append(el);
  dock.update();
  return dock;
}
export const AWAY = { top: 1, inline: 2, view: 4 };

// ---- The box inline, where the page ends ----
export function askOrbit() {
  const bar = aiBar({ placeholder: t(['問 Orbit：怎麼做到不花錢？', 'Ask Orbit: how does it stay free?']), label: t(['問 Orbit', 'Ask Orbit']), max: 200, onSend: q => (bar.clear(), openAsk(q)) });
  const chips = h(
    'div',
    { class: 'sc-ask-chips' },
    CONTEXTS.home.qs.concat(CONTEXTS.system.qs.slice(0, 2)).map(s => h('button', { type: 'button', class: 'q-chip q-press', text: t(s), onclick: () => openAsk(t(s)) }))
  );
  const box = h('div', { class: 'sc-ask', id: 'ask' }, [
    h('div', { class: 'sc-ask-head' }, [h('span', { class: 'sc-ask-mark', 'aria-hidden': 'true' }, [ico('ai')]), h('span', {}, [h('strong', { text: t(['還想知道什麼？問 Orbit', 'Anything else? Ask Orbit']) }), h('small', { text: t(['答案只從 Orbit 自己的說明裡找', 'Answers come only from Orbit’s own story']) })])]),
    bar,
    chips
  ]);
  if (typeof IntersectionObserver !== 'undefined') new IntersectionObserver(([e]) => dock?.hide(e.isIntersecting, AWAY.inline)).observe(box);
  return box;
}
