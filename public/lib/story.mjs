// The page's own story of how Orbit was made, in Jay's words (views/main.mjs
// draws it): kept as data so 問 Orbit reads exactly what the page says
// (scripts/know.mjs puts every line of it in data/know.json; 12-09: "Jay 犯過什麼錯？"
// was answered without the page's own 做錯過的事). Each pair is [zh, en].

// Who Jay is and how it went (the #made intro), from git's first day ('2026-08-26').
export const MADE_WORDS = first => {
  const [y, m] = String(first || '2026-08-26').split('-').map(Number);
  return [
    [
            `我是 Jay，台灣的高中生。${y} 年 ${m} 月，我想要一個好用的課表，就自己做了一個；之後每遇到一件生活上的麻煩事，就再做一個，到現在是十個。`,
            `I’m Jay, a high-school student in Taiwan. In ${new Date(Date.UTC(y, m - 1, 15)).toLocaleDateString('en-GB', { month: 'long', year: 'numeric' })} I wanted a better class timetable, so I made one. Every everyday hassle since became another app; now there are ten.`
    ],
    [
            '程式是 AI（Claude）寫的。要做什麼、做到多好、錢怎麼花、資料怎麼保護、什麼時候該停下來，是我決定的。我每天在自己的 iPhone 上用，發現不對就要它改，改完再檢查一次。',
            'An AI, Claude, writes the code. What to build, how good it has to be, what it may cost, how your data is kept and when to stop: those are my calls. I use it on my own iPhone every day, send back what’s wrong, and check the fix.'
    ]
  ];
};

// Three of his calls, each from its tree card (the question, what he did, what
// it became).
export const CALLS = [
  {
    card: 'law-ai',
    day: '2026-11-11',
    q: ['哪個 AI 最會回答法律問題？', 'Which AI answers legal questions best?'],
    did: ['我把五個 AI 的名字遮起來，讓它們回答同樣十個真實的法律問題，再挑答得最好的。現在「問法律」用的就是它。', 'I hid the names of five AIs, gave them the same ten real legal questions, and picked the best answers. That’s the one Ask the Law uses now.']
  },
  {
    card: 'transit-calls',
    day: '2026-11-03',
    q: ['時刻表和即時預估，要信哪一個？', 'Timetable or live estimate: which to trust?'],
    did: ['我自己去搭公車比對：即時預估很準，紙本時刻表常常差很多。所以 Transit 排路線，照的是即時資料。', 'I rode the bus and compared: the live estimate was right, the printed timetable often far off. So Transit plans trips on the live data.']
  },
  {
    card: 'team-jay',
    day: null,
    q: ['繼續加功能，還是先求穩？', 'Keep adding, or make it steady?'],
    did: ['截止前我決定不再加新功能：4,018 個項目一項一項測，修好 419 個問題，還不夠穩的功能整個拿掉。', 'Before my deadline I stopped adding features: 4,018 items tested one by one, 419 problems fixed, and features not yet steady taken out whole.']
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
    story: ['有一次從舊的副本上傳，把剛做好的「裁判」頁和 21,927 筆最高法院裁判蓋掉了。當天就救了回來。從那天起，上傳前一定先同步最新版本，測試沒過就不能上傳。', 'An upload from an old copy overwrote the new Rulings tab and its 21,927 Supreme Court rulings. They were back the same day. Since then every upload syncs with the newest version first, and nothing goes out unless the tests pass.']
  },
  {
    day: '2026-10-31',
    what: ['只顧了手機', 'Built for phones only'],
    story: ['一開始只照手機做，在平板和電腦上打開，只剩中間窄窄的一條。從那天起，每個畫面都要在手機直拿、橫拿、平板和電腦上排好，上線前每種尺寸都截圖檢查。', 'At first everything was made for phones; on a tablet or a computer the app was a narrow strip down the middle. Since then every screen is laid out for a phone either way up, a tablet and a computer, and checked in screenshots at every size before it goes live.']
  },
  {
    day: '2026-10-05',
    what: ['讀不到，被當成「沒有」', 'A failed read taken for “nothing”'],
    story: ['有一次比分讀取失敗，Sports 卻說「今天沒有比賽」，還把這個錯的結果存了下來。現在讀不到就直說讀不到，也絕不蓋掉手機上原本對的資料。', 'Once the scores failed to load, and Sports said there were no games today, then kept that wrong answer. Now a failed read says so, and never replaces the good copy on your phone.']
  }
];

// A few of Jay's dated rules as they are written (Jay 12-07: the rules
// themselves show the thinking, not their count). Each one is that app's
// MAP.md rule of that day, in plain words.
export const RULES = [
  ['transit', '2026-11-03', ['公車會早到也會晚到，火車通常準時：所以叫你在公車表定時間前 5 分鐘到站（看得到公車在哪就 2 分鐘），火車照時刻就好；真的趕不上的那班，不會叫你「快一點」。', 'Buses run early or late, trains on time: be at a bus stop 5 minutes before its timetable time (2 once the bus is seen live), and catch a train as timed; never “hurry” for one you can’t make.']],
  ['words', '2026-10-31', ['每個選項的字一樣大，不會為了塞進去而縮小：縮小的那一個，常常就是答案。', 'Every answer option the same text size, never shrunk to fit: the shrunk one would give the answer away.']],
  ['words', '2026-10-31', ['你會不會這個字，只看你答得怎麼樣，由記憶模型決定；沒有「我會了」的按鈕。', 'Only the memory model decides you know a word, from your answers; there is no “I know it” button.']],
  ['money', '2026-10-27', ['退款不是收入，要從原本那筆支出扣掉。幫朋友墊的錢也一樣，等對方還你才算。', 'A refund is never income: it comes off what it refunds. Money lent to a friend too: it counts once they pay you back.']],
  ['weather', '2026-10-22', ['颱風假的機率，每個縣市只給一個數字；政府一宣布就照政府的，低於 5% 就不顯示。', 'The chance of a typhoon day off: one number per county; the official word wins once given, and under 5% it isn’t shown.']],
  ['sports', '2026-11-17', ['還沒開打的愛爾達轉播，按下去打開的是節目表，不是頻道：比賽開始前，那個頻道還在播別的節目。', 'An ELTA game still to come opens ELTA’s timetable, not the channel, which shows something else until then.']]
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
  p: ['輸入級分，每個系的申請和分發落點一起列出來：對照 64 校、2,240 個校系的門檻，還能練 67 份考古題。11 月 20 日開始做，十天就長成一整套。成績只存在你的瀏覽器，沒有帳號，也沒有伺服器。', 'Enter your scores and every department shows where you stand on both routes, checked against the cut-offs of 2,240 departments in 64 universities, with 67 past papers to practise. Started on 20 November, it was a full set within ten days. Your scores stay in your browser: no account, no server.'],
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
