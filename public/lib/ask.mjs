// 問 Orbit on the showcase (views/ask.mjs): the cards a question needs,
// picked by code (no AI): the structure tree's (its plain words and its 技術細節)
// and what scripts/know.mjs read from the repos (every feature, every dated
// rule of Jay's, the numbers from git: data/know.json), matched by CJK pairs
// of characters and English words, rare words counting more and a title
// double. The AI (`showcase-ask`) answers only from the cards picked here;
// without it, the tree's among them are the answer.
import { NODES } from './tree.mjs';

const pick = (pair, en) => (Array.isArray(pair) ? pair[en ? 1 : 0] : pair || '');
// A text's words: each pair of Chinese characters, each English word of 2+ letters.
const STOP = new Set(['is', 'it', 'to', 'of', 'in', 'on', 'do', 'an', 'or', 'be', 'by', 'at', 'so', 'my', 'me', 'we', 'he', 'the', 'and', 'how', 'what', 'why', 'does', 'did', 'for', 'you', 'are', 'was', 'with', 'can', 'orbit', '怎麼', '什麼', '為什', '麼要', '如何', '可以', '是不', '不是', '一個', '這個', '那個', '有沒', '沒有']);
export function wordsOf(text) {
  const s = String(text || '').toLowerCase();
  const out = new Set();
  for (const run of s.match(/[一-鿿]+/g) || []) {
    if (run.length === 1) out.add(run);
    for (let i = 0; i < run.length - 1; i++) out.add(run.slice(i, i + 2));
  }
  for (const w of [...out]) if (STOP.has(w)) out.delete(w);
  for (const w of s.match(/[a-z][a-z0-9]+/g) || []) if (!STOP.has(w)) out.add(stem(w));
  return out;
}
// One form for a word and its plural, the same on both sides (it cut every
// -es, so times/phones/games never met time/phone/game, 11-12): stories → story,
// buses/classes/matches → bus/class/match, then a last -s and -e go (times,
// time → tim; class, bus, status keep theirs).
function stem(w) {
  if (w.length > 4 && w.endsWith('ies')) return w.slice(0, -3) + 'y';
  if (/(ss|sh|ch|x|z|us)es$/.test(w)) return w.slice(0, -2);
  if (/[^su]s$/.test(w)) w = w.slice(0, -1);
  return w.length > 2 && w.endsWith('e') ? w.slice(0, -1) : w;
}

// A card as the AI reads it: { id, title, text } (problem, idea, result, then
// how it's built: the AI words that plainly, views/ask.mjs).
export function cardOf(id, en = false) {
  const n = NODES.get(id)?.node;
  if (!n) return null;
  const parts = [n.line, n.p, n.i, n.r].map(x => pick(x, en)).filter(Boolean);
  const tech = pick(n.tech, en);
  return { id, title: pick(n.title, en), text: `${parts.join(' ')}${tech ? ` (How: ${tech})` : ''}` };
}

// The cards for a question, best first: [{ id, title, text, score }].
// `more`: know.json's cards ({ id, kind, app, title, text }). A word in many
// cards says little (log of how rare it is), a title's counts double, a long
// card a little less.
export function cardsFor(q, { en = false, most = 6, more = [] } = {}) {
  const want = wordsOf(q);
  if (!want.size) return [];
  const all = [];
  for (const [id, { depth }] of NODES) {
    if (!depth) continue;
    const c = cardOf(id, en) || cardOf(id, !en);
    const other = cardOf(id, !en);
    all.push({ ...c, tree: true, head: wordsOf(c.title), body: wordsOf(`${c.text} ${other?.title || ''} ${other?.text || ''}`) });
  }
  for (const k of more) if (k?.id && k.text) all.push({ id: k.id, title: k.title, text: k.text, head: wordsOf(`${k.app} ${k.title}`), body: wordsOf(k.text) });
  const df = new Map();
  for (const c of all) for (const w of new Set([...c.head, ...c.body])) if (want.has(w)) df.set(w, (df.get(w) || 0) + 1);
  const out = [];
  for (const c of all) {
    let score = 0;
    for (const w of want) {
      const idf = Math.log(1 + all.length / (df.get(w) || 1));
      score += c.head.has(w) ? 2 * idf : c.body.has(w) ? idf : 0;
    }
    if (score > 0) out.push({ id: c.id, title: c.title, text: c.text, tree: Boolean(c.tree), score: score / Math.sqrt(1 + c.body.size / 60) });
  }
  return out.sort((a, b) => b.score - a.score).slice(0, most);
}

// What Orbit is and how to begin, said once by hand (Jay 12-07: "how can I use
// the apps" got "not written in the books"; "you personally writing the details
// for it"): every answer reads it first. Its facts are the apps' own: the add
// page and the Pass's help (Orbit-Core kit/help.mjs), RULEBOOK 11-14 (anyone
// makes a pass; 12-08: 基本 a free AI a day, shared; Jay's 完整 no count of its own), the guide (kit/coach.mjs).
export const START = {
  id: 'start',
  title: ['怎麼開始用 Orbit', 'How to start using Orbit'],
  text: [
    'Orbit 是十個給台灣日常用的手機 App：Sports（看比賽）、Transit（公車、火車、YouBike）、Weather（天氣）、Class（課表）、Money（記帳）、News（新聞）、Words（背英文單字）、Beats（做音樂）、Law（法律）、Securities（用遊戲幣練習投資）。它們放在同一個主畫面 App「Orbit」裡，用一張 Orbit Pass 登入全部，不用到 App Store 下載，也不用付錢。開始用：一、用手機的瀏覽器打開 orbit.jaypengx.com/app/（iPhone、iPad 用 Safari）。二、照頁面上的步驟加入主畫面，之後都從主畫面的圖示打開；電腦不用安裝，直接用瀏覽器開。三、第一次打開會請你登入：沒有 Orbit Pass 就按「建立新的 Orbit Pass」，用 email 收驗證碼就建好了；資料存在 Pass 裡，換手機也還在。四、每個 App 第一次打開會帶你走一遍導覽，可以略過，之後在右上角頭像的「說明」再看。自己建立的 Pass 是「基本」：每個 App 都能用，每天還有一點免費的 Orbit AI（大家一起分，多少看當天剩下的 AI 預算，用完隔天再來）；Jay 發的「完整」Pass，Orbit AI 沒有自己的每日次數。只想先看看：在這個展示頁（不是 App 裡）每個 App 旁邊都有「試玩」按鈕，直接開真的 App，不用登入，什麼都不會留下。有問題或想法：在 App 裡右上角頭像的「聯絡 Orbit」，或寫信到 hello@jaypengx.com。',
    'Orbit is ten phone apps for everyday life in Taiwan: Sports (games), Transit (buses, trains, YouBike), Weather, Class (timetable), Money (your own books), News, Words (English vocabulary), Beats (make music), Law, and Securities (investing practice with play money). They live in one home-screen app, Orbit, signed into with one Orbit Pass: nothing to download from an app store, and nothing to pay. To start: 1. Open orbit.jaypengx.com/app/ in your phone’s browser (Safari on an iPhone or iPad). 2. Follow the steps on the page to add it to your home screen, then always open it from that icon; on a computer, just use the browser. 3. The first time, it asks you to sign in: with no Orbit Pass yet, tap “Make a new Orbit Pass” and prove your email with a code. Your data is kept on the pass, so it follows you to a new phone. 4. Each app shows a short guide the first time it opens; skip it if you like and find it again under Help on the avatar at the top right. A pass you make yourself is Basic: every app works, with a little free Orbit AI each day (shared by everyone and sized by what is left of the day’s AI budget; used up, it is back tomorrow); a Full pass that Jay issues has no daily count of its own for Orbit AI. Just looking: on this showcase page (not inside the apps), every app has a Try it button beside it that runs the real app, with no sign-in and nothing kept. Questions or ideas: Contact Orbit on the avatar at the top right in any app, or write to hello@jaypengx.com.'
  ]
};
const startCard = en => ({ id: START.id, title: START.title[en ? 1 : 0], text: START.text[en ? 1 : 0] });

// The cards for a question (Jay 11-15: "make it smarter … it should know the
// project deeply"; 12-07: "like it knows every details"): how to start, always;
// those sharing its words (the apps' help in the reader's language, their pages,
// the tree's, the repos' features and rules); those of what's on screen, and
// Orbit's numbers: two dozen at most (Haiku reads them in a couple of seconds).
export function askCards(q, { en = false, ids = [], more = [] } = {}) {
  const mine = more.filter(c => !c.lang || c.lang === (en ? 'en' : 'zh'));
  const found = cardsFor(q, { en, more: mine, most: 20 });
  const seen = new Set(found.map(c => c.id));
  const near = ids.filter(id => !seen.has(id)).map(id => cardOf(id, en)).filter(Boolean);
  const facts = mine.find(c => c.id === 'facts');
  return [startCard(en), ...found, ...near.slice(0, 2), ...(facts && !seen.has('facts') ? [facts] : [])].slice(0, 24).map(({ id, title, text }) => ({ id, title, text }));
}
