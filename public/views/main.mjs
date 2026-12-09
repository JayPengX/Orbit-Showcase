// The showcase's one page, for someone who has never heard of Orbit (Jay
// 2026-12-08: the page "really isn't helpful" to them, looked worse than Orbit
// itself, and its Chinese read as translated). Read top to bottom, it answers
// in the order such a reader asks:
//   #home   what Orbit is: ten apps for life in Taiwan in one, free; Orbit's
//           own mark (the sign-in's ring), try it or start
//   #apps   the ten apps as their posters (the README's own), each to try
//   #why    why use it: one account, your data unreadable even to us, free with
//           no ads, made for Taiwan
//   #start  how to get it, in three steps (a QR code on a computer)
//   #made   how it was made, in Jay's own words: three calls, what got better
//           (measured), what went wrong, his rules, day one to today
//   #more   what else he made; then 問 Orbit and the whole system
// Each app's page and the whole system are one tap deeper; every figure is
// one the code, its history or a tree card states (none made up).
import { moreToggle, evenGrid } from '#kit/ui.mjs';
import { orbitRing } from '#kit/orbit.mjs';
import { DOMAIN } from '#kit/domain.mjs';
import { h, t, ico, appImg, num, shotUrl, appTitle, daysBetween, twToday, fmtDay, en, reduced } from '../shell.mjs';
import { APPS, phrases } from '../lib/apps.mjs';
import { hasDemo, openDemo } from './demo.mjs';
import { openCard } from './how.mjs';
import { askOrbit } from './ask.mjs';
import { CALLS, SOLVED, LEAD, MISTAKES, RULES, DATED, APPLY, TOOLS, MADE_WORDS } from '../lib/story.mjs';

// The page's chapters, as the bar along the top names them.
// (short: the name on a phone under 360 wide, where four don't fit one row)
export const CHAPTERS = [
  { id: 'apps', icon: 'grid', label: ['App', 'Apps'] },
  { id: 'why', icon: 'star', label: ['特色', 'Why Orbit'], short: ['特色', 'Why'] },
  { id: 'made', icon: 'pencil', label: ['怎麼做的', 'How it’s made'], short: ['怎麼做', 'Made'] }
];

// Orbit itself, where a new person makes a pass (`?join` opens 建立 at once).
export const ORBIT = `https://orbit.${DOMAIN}/app/`;
const ORBIT_JOIN = `${ORBIT}?join`;

const appName = a => appTitle(a).replace(/^Orbit /, '');
const appOf = id => APPS.find(a => a.id === id);
export const tryApp = a => openDemo(a, appTitle(a));

// A headline line; in Chinese it breaks only between its phrases (| marks
// them; '| ' keeps a space there).
const line = pair => {
  const s = t(pair);
  if (!s.includes('|')) return h('span', {}, [s]);
  return h('span', {}, s.split('|').flatMap((p, i) => [i && p.startsWith(' ') ? ' ' : null, h('span', { class: 'sc-ph', text: p.trim() })]));
};
// A line that breaks only after its own commas and question marks, never
// mid-word (lib/apps.mjs phrases).
const phrased = s => (en ? [s.replace(/\|/g, '')] : phrases(s).map(p => h('span', { class: 'sc-ph', text: p })));

// A chapter's head: its title (a claim, not a topic) and one plain line.
const head = (title, sub) => h('header', { class: 'sc-sechead' }, [h('h2', {}, [line(title)]), sub ? h('p', { text: t(sub) }) : null]);

// The quiet way into a tree card (the kit's more bar, never accent text).
const howLink = (id, label = ['怎麼做到的', 'How it works']) => h('button', { class: 'q-more sc-howgo', type: 'button', onclick: () => openCard(id) }, [h('span', { text: t(label) }), ico('chevron')]);

// ---- The top: what Orbit is ----
function top() {
  return h('section', { class: 'sc-hero', id: 'home' }, [
    h('div', { class: 'sc-hero-ring' }, [orbitRing()]),
    h('div', { class: 'sc-hero-text' }, [
      h('h1', { class: 'sc-hero-h' }, [line(['台灣生活用得到的，|都在一個 App 裡。', 'Life in Taiwan, all in one app.'])]),
      h('p', { class: 'sc-hero-sub' }, [line(['公車、天氣、課表、|記帳、單字、比賽，|十個 App 用同一個帳號，|免費，沒有廣告。', 'Buses, weather, classes, money, words, games: ten apps, one account, free and with no ads.'])]),
      h('div', { class: 'sc-hero-go' }, [
        h('a', { class: 'sc-cta', href: ORBIT_JOIN, target: '_blank', rel: 'noopener' }, [t(['免費開始用', 'Start free'])]),
        h('a', { class: 'sc-cta2', href: '#apps', 'data-jump': 'apps' }, [ico('play'), t(['先試玩', 'Try it first'])])
      ]),
      h('a', { class: 'sc-hero-by', href: '#made', 'data-jump': 'made' }, [
        h('span', { text: t(['一位高中生和 AI 一起做的', 'Made by a high-school student with an AI']) }),
        ico('chevron')
      ])
    ])
  ]);
}

// ---- The ten apps, as their posters ----
// Each one's first poster (the README's own: what the app is for, on its
// colour, the whole phone), its name and question, and 試玩: the real app.
function poster(a) {
  const [file, say] = a.shots[0];
  return h('li', { class: 'sc-poster', 'data-brand': a.brand }, [
    h('a', { class: 'sc-poster-img', href: `#apps/${a.id}`, 'aria-label': appTitle(a) }, [
      h('img', { src: shotUrl(file, Boolean(a.zh)), alt: t(say), width: 900, height: 1770, loading: 'lazy', decoding: 'async' })
    ]),
    h('div', { class: 'sc-poster-foot' }, [
      h('a', { class: 'sc-poster-name', href: `#apps/${a.id}` }, [h('strong', { text: appName(a) }), h('span', {}, phrased(t(a.q)))]),
      hasDemo(a.id)
        ? h('button', { class: 'sc-trypill', type: 'button', 'aria-label': `${t(['試玩', 'Try'])} ${appTitle(a)}`, onclick: () => tryApp(a) }, [ico('play'), h('span', { text: t(['試玩', 'Try']) })])
        : null
    ])
  ]);
}

function apps() {
  return h('section', { class: 'sc-sec', id: 'apps' }, [
    head(['十個 App，|各做好一件事', 'Ten apps, each good at one thing'], ['每一個都能在這裡直接試玩：真的 App、真的資料，不用註冊。', 'Try any of them right here: the real app, on real data, no sign-up.']),
    h('ul', { class: 'sc-posters', tabindex: '0', 'aria-label': t(['十個 App', 'The ten apps']) }, APPS.map(poster))
  ]);
}

// ---- Why use it ----
// Each point is what the apps do today (their FEATURES.md, RULEBOOK): the one
// way the apps still help each other is Weather's rain for Transit's trips
// (kit family.mjs; Jay 11-24 cut the rest).
function why() {
  const icons = evenGrid(
    h(
      'div',
      { class: 'sc-why-apps' },
      APPS.map(a => h('a', { class: 'sc-why-app', href: `#apps/${a.id}` }, [appImg(a.brand, 52), h('span', { text: appName(a) })]))
    ),
    { min: 44, max: 5 }
  );
  const one = h('article', { class: 'sc-why sc-why-one' }, [
    h('h3', { text: t(['一個帳號，十個 App', 'One account, ten apps']) }),
    h('p', { text: t(['一個 Orbit Pass 登入全部。在 Orbit 裡切換 App 不用重新載入，正在搭的車也一直跟著你。', 'One Orbit Pass signs you in to all of them. Switching apps inside Orbit never reloads, and a trip you’re on stays with you.']) }),
    icons,
    h('p', { class: 'sc-why-pair' }, [
      appImg(appOf('weather').brand, 22),
      ico('chevron', 'sc-why-arrow'),
      appImg(appOf('transit').brand, 22),
      h('span', { text: t(['天氣知道等一下會下雨，交通就不叫你騎 YouBike。', 'When Weather knows rain is coming, Transit stops suggesting a YouBike.']) })
    ])
  ]);
  const lockIt = h('article', { class: 'sc-why sc-why-lock' }, [
    h('h3', { text: t(['你的資料，連我們都看不到', 'Your data, unreadable even to us']) }),
    h('p', { text: t(['帳本、課表這些資料，先在你的手機上鎖好才上傳。我們的資料庫和備份，存到的只是一串亂碼。', 'Your books and timetable are locked on your phone before they leave it. Our database and its backups only ever hold scrambled text.']) }),
    lockDemo(),
    howLink('pass-vault')
  ]);
  const free = h('article', { class: 'sc-why sc-why-free' }, [
    h('h3', { text: t(['免費，沒有廣告', 'Free, with no ads']) }),
    h('p', { text: t(['不收錢，也不靠廣告或賣資料賺錢：雲端費用省到每個月 NT$0，只付網域的錢。', 'No fee, and no ads or data sold to pay for it: the cloud costs NT$0 a month; only the domain is paid for.']) }),
    h(
      'ul',
      { class: 'sc-zeros' },
      [
        ['NT$0', ['會員費', 'to join']],
        ['0', ['則廣告', 'ads']],
        ['0', ['個第三方追蹤', 'third-party trackers']]
      ].map(([v, say]) => h('li', {}, [h('strong', { text: v }), h('span', { text: t(say) })]))
    )
  ]);
  const taiwan = h('article', { class: 'sc-why sc-why-tw' }, [
    h('h3', { text: t(['為台灣的生活做的', 'Made for life in Taiwan']) }),
    h(
      'ul',
      { class: 'sc-tw' },
      [
        ['sports', ['只列在台灣看得到的轉播，告訴你在哪一台', 'Only games you can watch in Taiwan, with the channel']],
        ['transit', ['公車、捷運、台鐵、高鐵和 YouBike，排進同一趟路', 'Bus, metro, rail, high-speed rail and YouBike in one trip']],
        ['weather', ['颱風假一宣布，每個 App 都當放假日', 'A typhoon day off counts as a holiday in every app']],
        ['words', ['大考中心的單字表，算好你哪天該複習', 'The college-exam word list, each word reviewed on the right day']]
      ].map(([id, say]) => h('li', {}, [appImg(appOf(id).brand, 26), h('span', { text: t(say) })]))
    )
  ]);
  return h('section', { class: 'sc-sec', id: 'why' }, [
    head(['為什麼用 Orbit', 'Why Orbit'], null),
    h('div', { class: 'sc-whys' }, [one, lockIt, free, taiwan])
  ]);
}

// The data lock, done for real in this page: what you type is locked the way
// Orbit locks an account's data (a key made from a pass with PBKDF2-SHA256 at
// 600,000 rounds, then AES-256-GCM: kit vault.mjs), and the page shows what the
// cloud would keep. Here the pass is a sample one; nothing leaves the page.
const SAMPLE_PASS = 'orbit-showcase-sample';
async function lock(text) {
  const enc = new TextEncoder();
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const base = await crypto.subtle.importKey('raw', enc.encode(SAMPLE_PASS), 'PBKDF2', false, ['deriveKey']);
  const key = await crypto.subtle.deriveKey({ name: 'PBKDF2', hash: 'SHA-256', salt, iterations: 600_000 }, base, { name: 'AES-GCM', length: 256 }, false, ['encrypt']);
  const sealed = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, enc.encode(text)));
  return btoa(String.fromCharCode(...salt, ...iv, ...sealed));
}

function lockDemo() {
  if (!globalThis.crypto?.subtle) return null;
  const field = h('input', { class: 'q-field sc-lock-in', type: 'text', maxlength: 80, value: t(['午餐 120 元，跟小明分', 'Lunch NT$120, split with Ming']), 'aria-label': t(['要上鎖的內容', 'What to lock']), autocomplete: 'off', enterkeyhint: 'done' });
  const out = h('code', { class: 'sc-lock-out', 'aria-live': 'polite', text: t(['按「上鎖」，看雲端收到的是什麼。', 'Tap Lock to see what the cloud would get.']) });
  const btn = h('button', { class: 'q-btn sc-lock-go', type: 'button' }, [ico('lock'), t(['上鎖', 'Lock'])]);
  let n = 0;
  const go = async () => {
    const mine = ++n;
    const text = field.value.trim();
    if (!text) return;
    btn.disabled = true;
    out.classList.add('busy');
    out.textContent = t(['正在做鑰匙：要算 600,000 次……', 'Making the key: 600,000 rounds…']);
    try {
      const sealed = await lock(text);
      if (mine === n) out.textContent = sealed;
    } catch {
      if (mine === n) out.textContent = t(['這個瀏覽器做不到，換一個試試。', 'This browser can’t do it; try another.']);
    }
    if (mine === n) {
      out.classList.remove('busy', 'idle');
      btn.disabled = false;
    }
  };
  out.classList.add('idle');
  btn.addEventListener('click', go);
  field.addEventListener('keydown', e => e.key === 'Enter' && (e.preventDefault(), go()));
  return h('div', { class: 'sc-lock' }, [
    h('div', { class: 'sc-lock-row' }, [field, btn]),
    out,
    h('p', { class: 'sc-lock-note', text: t(['用跟 Orbit 一樣的方法，在這個頁面上鎖（範例密碼），什麼都不會送出。', 'Locked right here the way Orbit does it (a sample pass); nothing is sent.']) })
  ]);
}

// ---- How to get it ----
function start() {
  const STEPS = [
    [
      ['打開 Orbit', 'Open Orbit'],
      ['在手機的瀏覽器輸入 orbit.jaypengx.com，或按下面的按鈕。', 'On your phone, go to orbit.jaypengx.com, or tap the button below.'],
      ['在手機的瀏覽器輸入 orbit.jaypengx.com，或用手機掃右邊的 QR code。', 'On your phone, go to orbit.jaypengx.com, or scan the QR code with it.']
    ],
    [['加到主畫面', 'Add it to your home screen'], ['iPhone：Safari 的分享 › 加入主畫面。Android：Chrome 的選單 › 加到主畫面。', 'iPhone: Safari’s Share › Add to Home Screen. Android: Chrome’s menu › Add to Home screen.']],
    [['建立 Orbit Pass', 'Make your Orbit Pass'], ['輸入 Email，填上收到的驗證碼，十個 App 就都能用了。', 'Enter your email and the code it gets, and all ten apps are yours.']]
  ];
  const qr = h('div', { class: 'sc-qr', 'aria-hidden': 'true' });
  // (The QR code drawn by the kit's share sheet, read only once a wide page shows it.)
  const drawQr = () =>
    import('#kit/share.mjs')
      .then(({ qrSvg }) => (qr.innerHTML = qrSvg(ORBIT_JOIN, { fg: '#000000', bg: '#ffffff', dots: 'round', corners: 'round', margin: 2 }).svg))
      .catch(() => qr.remove());
  if (typeof IntersectionObserver === 'function')
    new IntersectionObserver((es, io) => es.some(e => e.isIntersecting) && (io.disconnect(), drawQr())).observe(qr);
  else drawQr();
  return h('section', { class: 'sc-sec', id: 'start' }, [
    head(['三步，|開始用 Orbit', 'Start in three steps'], null),
    h('div', { class: 'sc-start' }, [
      h(
        'ol',
        { class: 'sc-steps' },
        STEPS.map(([title, say, wide], i) =>
          h('li', {}, [
            h('span', { class: 'sc-start-n', text: String(i + 1) }),
            h('div', {}, [
              h('strong', { text: t(title) }),
              h('p', { class: wide ? 'sc-narrow-only' : null, text: t(say) }),
              wide ? h('p', { class: 'sc-wide-only', text: t(wide) }) : null
            ])
          ])
        )
      ),
      h('div', { class: 'sc-start-go' }, [
        qr,
        h('a', { class: 'sc-cta', href: ORBIT_JOIN, target: '_blank', rel: 'noopener' }, [t(['打開 Orbit', 'Open Orbit'])]),
        h('p', { class: 'sc-start-note', text: t(['新帳號可以用全部的 App；AI 功能目前只開放給部分帳號。', 'A new account gets every app; the AI features are open to some accounts only, for now.']) })
      ])
    ])
  ]);
}

function call(c) {
  return h('article', { class: 'sc-call' }, [
    c.day ? h('small', { class: 'sc-call-day', text: fmtDay(c.day) }) : null,
    h('h4', {}, phrased(t(c.q))),
    h('p', { text: t(c.did) }),
    howLink(c.card)
  ]);
}

const fix = s => {
  const a = s.app ? appOf(s.app) : null;
  return h('button', { class: 'sc-fix', type: 'button', onclick: () => openCard(s.card) }, [
    h('span', { class: 'sc-fix-what' }, [appImg(a?.brand || null, 24), h('span', { text: t(s.what) })]),
    h('span', { class: 'sc-fix-nums' }, [h('s', { class: 'sc-fix-was', text: t(s.was) }), h('span', { class: 'sc-fix-arrow', 'aria-label': t(['變成', 'to']) }, [ico('chevron')]), h('strong', { class: 'sc-fix-now', text: t(s.now) })]),
    s.jay ? h('small', { class: 'sc-fix-jay', text: t([`我發現的 · ${fmtDay(s.jay)}`, `Spotted by me · ${fmtDay(s.jay)}`]) }) : null
  ]);
};

// The trip-planning wait, felt: two bars filling side by side, each over its
// measured time (the middle of each range: 8.5 s before, 1.5 s now).
const RACE = [
  ['was', ['以前', 'Before'], 8.5, ['7–10 秒', '7–10 s']],
  ['now', ['現在', 'Now'], 1.5, ['1–2 秒', '1–2 s']]
];
function race() {
  const rows = RACE.map(([k, label, secs, said]) => {
    const bar = h('span', { class: 'sc-race-bar' }, [h('span', { class: 'sc-race-fill', style: `--s:${secs}s` })]);
    const row = h('div', { class: `sc-race-row ${k}` }, [h('span', { class: 'sc-race-label', text: t(label) }), bar, h('span', { class: 'sc-race-end', text: t(said) })]);
    return { row, secs };
  });
  const box = h('div', { class: 'sc-race' });
  let timers = [];
  const play = () => {
    timers.forEach(clearTimeout);
    box.classList.remove('go');
    rows.forEach(r => r.row.classList.remove('done'));
    void box.offsetWidth; // (back to empty before they fill again)
    box.classList.add('go');
    timers = rows.map(r => setTimeout(() => r.row.classList.add('done'), reduced() ? 0 : r.secs * 1000));
  };
  const btn = h('button', { class: 'q-btn sc-race-go', type: 'button', onclick: play }, [ico('play'), t(['比比看', 'Feel it'])]);
  box.append(
    h('div', { class: 'sc-race-head' }, [h('span', { class: 'sc-fix-what' }, [appImg(appOf('transit').brand, 24), h('span', { text: t(['在台北規劃一趟路', 'Planning a trip in Taipei']) })]), btn]),
    ...rows.map(r => r.row)
  );
  return box;
}

function milestones(stats) {
  const byBrand = new Map(APPS.map(a => [a.brand, a]));
  const rows = [
    stats.firstClaude && [stats.firstClaude, null, ['Claude 開始寫程式', 'Claude starts writing the code'], 'spark'],
    ...(stats.repos || [])
      .filter(r => r.first && byBrand.has(r.app))
      .map(r => {
        const n = appName(byBrand.get(r.app));
        const its = n.endsWith('s') ? `${n}’` : `${n}’s`; // (Words’ first day, not Words’s)
        return [r.first, byBrand.get(r.app), r.first === stats.first ? [`第一個 App：${n}`, `The first app: ${n}`] : [`${n} 的第一天`, `${its} first day`]];
      }),
    ...(stats.repos || []).filter(r => r.repo === 'Orbit-Core' && r.first).map(r => [r.first, null, ['十個 App 共用的零件庫', 'The parts all ten apps share'], 'grid']),
    ...DATED.map(([day, say, icon]) => [day, null, say, icon, true])
  ]
    .filter(Boolean)
    .sort((a, b) => a[0].localeCompare(b[0]));
  return h(
    'ol',
    { class: 'sc-tl' },
    rows.map(([day, app, say, icon, mine]) =>
      h('li', { class: mine ? 'sc-tl-call' : null }, [
        h('time', { datetime: day, text: fmtDay(day) }),
        h('span', { class: 'sc-tl-mark' }, [app ? appImg(app.brand, 22) : ico(icon)]),
        h('span', { class: 'sc-tl-say', text: t(say) })
      ])
    )
  );
}

function made(stats) {
  const first = stats?.first || '2026-08-26';
  const days = stats ? daysBetween(stats.first, twToday(Date.parse(stats.at))) + 1 : null;
  const figs = stats
    ? [
        [days, ['天', 'days'], ['從第一天到今天', 'from day one to today']],
        [stats.commits, ['次修改', 'changes'], ['每一次都留有紀錄', 'every one on record']],
        [stats.tests, ['個自動測試', 'automatic tests'], ['每次上線前都要全部通過', 'all passed before anything goes live']]
      ].filter(([v]) => v != null)
    : [];
  const rest = h('div', { class: 'sc-fixes sc-fixes-more', hidden: true }, SOLVED.slice(LEAD).map(fix));
  return h('section', { class: 'sc-sec', id: 'made' }, [
    head(['這是怎麼|做出來的', 'How it was made'], null),
    h('div', { class: 'sc-made-intro' }, [
      h('div', { class: 'sc-made-words' }, [
        h('p', {
          text: t(MADE_WORDS(first)[0])
        }),
        h('p', {
          text: t(MADE_WORDS(first)[1])
        })
      ]),
      figs.length
        ? h(
            'ul',
            { class: 'sc-figs' },
            figs.map(([v, unit, say]) => h('li', {}, [h('strong', {}, [num(v), h('span', { text: t(unit) })]), h('small', { text: t(say) })]))
          )
        : null
    ]),

    h('h3', { class: 'sc-subhead', text: t(['我做的三個決定', 'Three calls I made']) }),
    h('div', { class: 'sc-calls' }, CALLS.map(call)),

    h('h3', { class: 'sc-subhead', text: t(['改了之後，差多少', 'What changed, measured']) }),
    h('p', { class: 'sc-subline', text: t(['每個數字都是改之前和改之後量的。點一列看怎麼做到的。', 'Each number was measured before and after the change. Tap one to see how.']) }),
    h('div', { class: 'sc-fixbox' }, [
      race(),
      h('div', { class: 'sc-fixes' }, SOLVED.slice(1, LEAD).map(fix)),
      rest,
      moreToggle({ more: t([`再看 ${SOLVED.length - LEAD} 個`, `${SOLVED.length - LEAD} more`]), less: t(['收起', 'Show less']), onToggle: open => (rest.hidden = !open) })
    ]),

    h('h3', { class: 'sc-subhead', text: t(['做錯過的事', 'Things I got wrong']) }),
    h(
      'ol',
      { class: 'sc-oops' },
      MISTAKES.map(x => h('li', {}, [h('time', { datetime: x.day, text: fmtDay(x.day) }), h('div', {}, [h('strong', { text: t(x.what) }), h('p', { text: t(x.story) })])]))
    ),

    h('h3', { class: 'sc-subhead', text: t(['我定的規則', 'Rules I set']) }),
    h('p', {
      class: 'sc-subline',
      text: t(
        stats?.rules
          ? [`每發現一個問題，我就定一條規則、寫上日期，之後每次修改都要遵守。現在有 ${num(stats.rules)} 條，這是其中六條：`, `Each problem becomes a dated rule that every later change must keep. There are ${num(stats.rules)} now; here are six:`]
          : ['每發現一個問題，我就定一條規則、寫上日期，之後每次修改都要遵守。這是其中六條：', 'Each problem becomes a dated rule that every later change must keep. Here are six:']
      )
    }),
    h(
      'ul',
      { class: 'sc-myrules', tabindex: '0' },
      RULES.map(([id, day, say]) => {
        const a = appOf(id);
        return h('li', {}, [h('span', { class: 'sc-rule-at' }, [appImg(a.brand, 20), h('span', { text: `${appName(a)} · ${fmtDay(day)}` })]), h('p', { text: t(say) })]);
      })
    ),

    stats?.repos ? h('h3', { class: 'sc-subhead', text: t(['從第一天到今天', 'From day one to today']) }) : null,
    stats?.repos ? milestones(stats) : null
  ]);
}

// ---- What else Jay made ----
const links = go => h('div', { class: 'sc-tool-go' }, go.map(([href, label]) => h('a', { class: 'q-more', href, target: '_blank', rel: 'noopener' }, [h('span', { text: t(label) }), ico('chevron')])));

const apply = x =>
  h('article', { class: 'sc-tool sc-tool-big' }, [
    h('div', { class: 'sc-tool-text' }, [
      h('header', { class: 'sc-tool-head' }, [h('span', { class: 'sc-tool-i' }, [ico('school')]), h('span', {}, [h('h4', { text: t(x.name) }), h('small', { text: t(x.tag) })])]),
      h('p', { text: t(x.p) }),
      links(x.go)
    ]),
    // (the site speaks Chinese only: one set of screens for both pages)
    h(
      'ul',
      { class: 'sc-tool-shots', tabindex: '0', 'aria-label': t(['截圖', 'Screens']) },
      x.shots.map(([f, c]) => h('li', {}, [h('img', { src: shotUrl(`apply-116/${f}`, false), alt: t(c), loading: 'lazy', decoding: 'async', width: 780, height: 1536 }), h('span', { text: t(c) })]))
    )
  ]);

const tool = x =>
  h('article', { class: 'sc-tool' }, [
    h('header', { class: 'sc-tool-head' }, [h('span', { class: 'sc-tool-i' }, [ico(x.icon)]), h('span', {}, [h('h4', { text: x.name }), h('small', { text: t(x.tag) })])]),
    h('p', { text: t(x.p) }),
    links(x.go)
  ]);

function more() {
  return h('section', { class: 'sc-sec', id: 'more' }, [
    head(['Orbit 以外，|我也做了這些', 'Beyond Orbit, I also made'], null),
    apply(APPLY),
    h('div', { class: 'sc-tools' }, TOOLS.map(tool))
  ]);
}

// ---- Where the page ends: 問 Orbit, the whole system, the small print ----
function end() {
  return h('section', { class: 'sc-sec sc-end', id: 'system' }, [
    askOrbit(),
    h('a', { class: 'sc-deeper', href: '#how/map' }, [
      h('span', {}, [h('strong', { text: t(['整個系統怎麼運作', 'How the whole system works']) }), h('small', { text: t(['給好奇的人：按下一個按鈕之後，背後發生了什麼', 'For the curious: what happens behind one tap']) })]),
      ico('chevron')
    ]),
    h('footer', { class: 'sc-foot' }, [
      h('p', {}, [appImg(null, 22), h('span', { text: t(['Orbit，Jay 和 Claude 一起做的。', 'Orbit, made by Jay with Claude.']) })]),
      h('p', {
        class: 'sc-foot-small',
        text: t(['截圖和試玩用的是公開資料或範例帳號，不是任何人真正的資料。數字每天從程式碼重新算過。', 'Screens and demos use public data or sample accounts, never anyone’s own. The numbers are recounted from the code every day.'])
      })
    ])
  ]);
}

export function renderMain(box, stats) {
  box.replaceChildren(top(), apps(), why(), start(), made(stats), more(), end());
}
