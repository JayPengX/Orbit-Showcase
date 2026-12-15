// The page's own story of how Orbit was made, in Jay's words (views/main.mjs
// draws it): kept as data so 問 Orbit reads exactly what the page says
// (scripts/know.mjs puts every line of it in data/know.json; 12-09: "Jay 犯過什麼錯？"
// was answered without the page's own 做錯過的事). Each pair is [zh, en].

// Who Jay is and how it went (the #made intro), from git's first day ('2026-08-26').
export const MADE_WORDS = first => {
  const [y, m] = String(first || '2026-08-26').split('-').map(Number);
  return [
    [
            `我是 Jay，台灣的高中生。${y} 年 ${m} 月，我老是記不住課表，就先用 ChatGPT 做成一個網頁；後來它長大了，搬上 GitHub 交給 Claude。現在有十個 App。`,
            `I’m Jay, a high-school student in Taiwan. In ${new Date(Date.UTC(y, m - 1, 15)).toLocaleDateString('en-GB', { month: 'long', year: 'numeric' })} I kept forgetting my timetable, so I made it a web page with ChatGPT; when it outgrew the chat it moved to GitHub and Claude. Now there are ten apps.`
    ],
    [
            '程式是 AI（Claude）寫的；做什麼、做到多好由我決定。我每天在 iPhone 上用，挑出毛病再叫它改。',
            'An AI, Claude, writes the code; what to build and how good it must be are my calls. I use it on my iPhone every day and send back what’s wrong.'
    ]
  ];
};

// Why each app exists: the need Jay had before it (his 12-15 write-up). In
// the order the page lists the apps.
export const NEEDS = {
  class: ['老是記不住課表', 'I kept forgetting my timetable'],
  words: ['要準備英文單字比賽', 'A spelling contest to train for'],
  sports: ['比賽資訊散在各處', 'Game info was scattered everywhere'],
  securities: ['18 歲前先搞懂股市', 'Learn the market before I turn 18'],
  transit: ['導航不太會排大眾運輸', 'Maps were bad at buses and trains'],
  weather: ['氣象署和 Google 常說不一樣', 'The CWA and Google often disagreed'],
  law: ['法律很分散，立法院也想跟', 'Laws are scattered; I wanted to follow the legislature'],
  money: ['別的記帳 App 不合我的習慣', 'Other money apps didn’t fit my habits'],
  news: ['想比較各方怎麼報', 'I wanted to compare each side'],
  beats: ['想玩玩音樂和節奏', 'I wanted to play with music and rhythm']
};

// How a day of work goes (the loop in Jay's 12-15 write-up), and what he
// learned about asking.
export const LOOP = [
  ['chat', ['我說要什麼', 'I say what I want'], ['用例子說，不寫程式', 'With examples, no code']],
  ['spark', ['Claude 寫程式', 'Claude writes it'], ['我先去做別的事', 'I go do something else']],
  ['phone', ['我在 iPhone 上試', 'I try it on my iPhone'], ['每天自己用', 'I use it every day']],
  ['check', ['錯了就寫成規則', 'A mistake becomes a rule'], ['下次照規則做', 'Next time follows it']]
];
export const LOOP_TIPS = [
  ['說得太細，AI 想不出更好的做法；太模糊，它會誤會。我舉幾個例子，請它找共同點。', 'Too exact and the AI finds nothing better; too vague and it misreads. I give examples and ask for the common thread.'],
  ['AI 一次看不完全部的程式，就像大海撈針：問得模糊，它會改錯地方。所以規則要寫清楚。', 'The AI can’t see all the code at once, a needle in a haystack: ask vaguely and it fixes the wrong place. So the rules are written down.']
];

// The four stretches of the work, by month (Jay's write-up); the page draws
// each month's real number of changes from git under them.
export const PHASES = [
  ['2026-08', ['起點', 'Start'], ['課表搬上 GitHub', 'The timetable moves to GitHub']],
  ['2026-09', ['整合', 'Together'], ['共用零件、雲端小幫手', 'Shared parts, a helper in the cloud']],
  ['2026-10', ['高峰', 'Peak'], ['一天最多 {peak} 次修改', 'Up to {peak} changes a day']],
  ['2026-11', ['收斂', 'Steady'], ['停止加新功能，只修好', 'No new features, only fixes']]
];
// (a month after the last one is 維護)
export const LATER = [['維護', 'Upkeep'], ['每天用，壞了就修', 'Used daily, fixed when it breaks']];

// Looking back (the end of Jay's write-up). {gone} is the share of every line
// ever written that was taken out again, from git.
export const LOOKING_BACK = [
  ['book', ['看懂最重要', 'Understanding matters most'], ['AI 寫得很快，但做什麼、為什麼，要我自己懂。', 'The AI writes fast; knowing what to build, and why, is on me.']],
  ['shield', ['穩定比功能多重要', 'Steady beats more features'], ['寫過的程式，有 {gone} 後來刪掉或改寫。', '{gone} of all code ever written was later taken out or rewritten.']],
  ['history', ['如果重來', 'If I started over'], ['第一天就定規則、做共用零件，多用現成的工具。', 'Rules and shared parts from day one, and more ready-made tools.']],
  ['flag', ['下一步', 'Next'], ['學好基本的程式，讓更多人用、聽更多意見。', 'Learn programming basics, and get more people using it and talking back.']]
];

// Three of his calls, each from its tree card (the question, what he did, what
// it became).
export const CALLS = [
  {
    card: 'law-ai',
    day: '2026-11-11',
    q: ['哪個 AI 最會回答法律問題？', 'Which AI answers legal questions best?'],
    did: ['五個 AI 遮住名字，答同樣十個真實問題，挑最好的。', 'Five AIs, names hidden, the same ten real questions: the best one won.']
  },
  {
    card: 'transit-calls',
    day: '2026-11-03',
    q: ['時刻表和即時預估，要信哪一個？', 'Timetable or live estimate: which to trust?'],
    did: ['我自己去搭公車比對：即時預估準，時刻表常差很多，所以照即時的排。', 'I rode the buses: the live estimate was right, the timetable often off. So trips use live data.']
  },
  {
    card: 'team-jay',
    day: null,
    q: ['繼續加功能，還是先求穩？', 'Keep adding, or make it steady?'],
    did: ['截止前停止加功能：測了 4,018 項，修好 419 個問題。', 'Before my deadline I stopped adding: 4,018 items tested, 419 problems fixed.']
  }
];

// What got better, each a number measured before and after its change, as its
// tree card states it (lib/tree-show.mjs); the ones Jay found himself carry his day.
export const SOLVED = [
  { card: 'transit-fast', app: 'transit', what: ['在台北規劃一趟路', 'Planning a trip in Taipei'], was: ['7–10 秒', '7–10 s'], now: ['1–2 秒', '1–2 s'] },
  { card: 'sports-push', app: 'sports', what: ['比賽結束，到手機收到比分', 'Final whistle to the score on your phone'], was: ['15 分鐘以上', '15+ min'], now: ['約 2 分鐘', '~2 min'], jay: '2026-10-22' },
  { card: 'weather-blend', app: 'weather', what: ['6 小時後的氣溫預報，平均誤差', 'Temperature 6+ hours ahead, average error'], was: '0.86°', now: '0.59°' },
  { card: 'cheap', app: null, what: ['主機和交通資料，一個月的費用', 'Hosting and transit data, a month'], was: ['約 NT$390', '~NT$390'], now: 'NT$0', jay: '2026-11-06' },
  { card: 'law-ai', app: 'law', what: ['問法律，到回答開始出現', 'Ask the Law, until the answer starts'], was: ['10–12 秒', '10–12 s'], now: ['3–4 秒', '3–4 s'], jay: '2026-10-30' },
  { card: 'fast-lift', app: 'weather', what: ['打開天氣，到看見預報', 'Opening Weather to the forecast'], was: ['1.6 秒', '1.6 s'], now: ['0.09 秒', '0.09 s'] },
  { card: 'fast', app: null, what: ['在慢網路上，九個 App 各用一輪', 'Nine apps used once each, on a slow network'], was: '24.8 MB', now: '15.2 MB', jay: '2026-11-05' }
];
// (The first is the wait felt; four rows follow, two more behind 「再看」.)
export const LEAD = 5;

// What went wrong, each told whole: what happened, and the rule it became
// (the tree's team-lessons; the days and facts from the repos' history: Law
// d5d505b 10-21, RULEBOOK 10-31, Sports 10-05).
export const MISTAKES = [
  {
    day: '2026-10-21',
    what: ['一次上傳，蓋掉了法院判決', 'One upload wiped the court rulings'],
    story: ['舊副本蓋掉 21,927 筆判決，當天救回。現在上傳前一定先同步、先過測試。', 'An old copy overwrote 21,927 rulings, back the same day. Now every upload syncs and passes the tests first.']
  },
  {
    day: '2026-10-31',
    what: ['只顧了手機', 'Built for phones only'],
    story: ['在平板和電腦上只剩窄窄一條。現在每種尺寸都截圖檢查才上線。', 'On tablets and computers it was a narrow strip. Now every size is checked in screenshots first.']
  },
  {
    day: '2026-11-15',
    what: ['管理後台看得到每個人的資料', 'The admin page could see everyone’s data'],
    story: ['記帳和地點，我都看得到。現在資料先鎖好，資料庫和後台只看得到鎖住的內容。', 'Books and places, all in plain sight. Now data is locked first: the database and the admin page see only locked data.']
  },
  {
    day: '2026-10-05',
    what: ['讀不到，被當成「沒有」', 'A failed read taken for “nothing”'],
    story: ['比分沒讀到，卻說「今天沒有比賽」。現在讀不到就直說。', 'Scores failed to load and it said “no games today”. Now a failed read says so.']
  }
];

// A few of Jay's dated rules as they are written (Jay 12-07: the rules
// themselves show the thinking, not their count). Each one is that app's
// MAP.md rule of that day, in plain words.
export const RULES = [
  ['words', '2026-10-31', ['每個選項的字一樣大，不會為了塞進去而縮小：縮小的那一個，常常就是答案。', 'Every answer option the same text size, never shrunk to fit: the shrunk one would give the answer away.']],
  ['money', '2026-10-27', ['退款不是收入，要從原本那筆支出扣掉。幫朋友墊的錢也一樣，等對方還你才算。', 'A refund is never income: it comes off what it refunds. Money lent to a friend too: it counts once they pay you back.']],
  ['weather', '2026-10-22', ['颱風假的機率，每個縣市只給一個數字；政府一宣布就照政府的，低於 5% 就不顯示。', 'The chance of a typhoon day off: one number per county; the official word wins once given, and under 5% it isn’t shown.']],
];

// The milestones the timeline adds to each app's first day: Jay's calls.
export const DATED = [
  ['2026-11-03', ['自己搭公車，驗證路線', 'Rode the bus to check the trips'], 'bus'],
  ['2026-11-11', ['用盲測選 AI', 'A blind test picked the AI'], 'target'],
  ['2026-11-15', ['資料先在手機上鎖好', 'Data locked on the phone'], 'lock']
];

// Apply-116, his biggest tool outside Orbit (Jay 11-30: "give it a bit more
// credit as it's growing into a much bigger thing"): its README's own words and
// numbers, and four screens of the live site on made-up scores
// (shots/apply-116, taken 11-30). Then his two Windows tools, each from its
// own README.
export const APPLY = {
  name: ['116 大學選系', 'Apply-116'],
  tag: ['申請和分發，兩條路一起看', 'Both admission routes, side by side'],
  p: ['輸入級分，2,240 個校系的申請和分發落點一起列出，還有 67 份考古題。成績只存在你的瀏覽器。', 'Enter your scores: 2,240 departments, both routes side by side, and 67 past papers. Your scores stay in your browser.'],
  shots: [
    ['1', ['在答案卡上塗級分', 'Scores filled in like an answer sheet']],
    ['2', ['有機會的系有幾個、下一步做什麼', 'How many departments are within reach']],
    ['3', ['每個系，申請和分發各一列', 'Every department, one line per route']],
    ['4', ['考古題：錯的自動進錯題本', 'Past papers, with a review list']]
  ],
  go: [
    ['https://jaypengx.github.io/Apply-116/', ['打開', 'Open it']],
    ['https://github.com/JayPengX/Apply-116', ['GitHub', 'GitHub']]
  ]
};
export const TOOLS = [
  {
    name: 'Folder-Link',
    icon: 'wrench',
    tag: ['Windows 小工具', 'A Windows tool'],
    p: ['把資料夾搬到別的磁碟，原處留一個連結，捷徑、設定和程式都不會壞。', 'Move a folder to another drive and leave a link behind, so shortcuts, settings and programs keep working.'],
    go: [['https://github.com/JayPengX/Folder-Link', ['GitHub', 'GitHub']]]
  },
  {
    name: 'Per-User-Display',
    icon: 'user',
    tag: ['Windows 小工具', 'A Windows tool'],
    p: ['家裡共用一台電腦，每個人登入時，自動換回自己的解析度和更新率。', 'On a shared family PC, each person gets their own resolution and refresh rate back when they sign in.'],
    go: [['https://github.com/JayPengX/Per-User-Display', ['GitHub', 'GitHub']]]
  }
];
