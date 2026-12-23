// The apps that run for real inside the showcase (frozen copies under
// demo/, scripts/demo/), and each one's guided tour: a step points at what
// to tap in the app (`tap`, a selector inside it) and says why in a few
// words; `type`, words typed into the box once it's tapped; `optional`, a
// tap there only some of the year, passed by when it isn't. The recording
// walks the same steps, so every tap has its answers.
// Every demo runs on today's data (Jay 12-14: "make showcase always real data,
// no more recorded ones"): the real clock, the proxy's reads with a showcase
// pass (Orbit-Core showcase.js); the recording only past the pass's limits.
// `sample`: the app's own saved data is made up (books, a timetable), never anyone's.
// Every step is a tap, never words to read and 下一步 (Jay 12-14: "sometimes it's
// just a text for you to read and you get confused"), and a tour is short.
export const DEMOS = {
  weather: { repo: 'Orbit-Weather' },
  money: { repo: 'Orbit-Money', sample: true },
  words: { repo: 'Orbit-Words' },
  sports: { repo: 'Orbit-Sports' },
  securities: { repo: 'Orbit-Securities' },
  class: { repo: 'Orbit-Class', sample: true },
  beats: { repo: 'Orbit-Beats' },
  law: { repo: 'Orbit-Law' },
  transit: { repo: 'Orbit-Transit' },
  news: { repo: 'Orbit-News' }
};

export const TOURS = {
  news: [
    { tap: '.nw-card', say: ['點一則：各家怎麼報同一件事', 'Tap one: how each outlet tells it'] },
    { tap: 'dialog[open] .q-close', say: ['關掉', 'Close it'] },
    { tap: '#tab-outlets', say: ['每家媒體偏哪邊', 'Where each outlet leans'] },
    { tap: '.nw-place-tiles .q-tcard', say: ['點一家，看為什麼', 'Tap one to see why'] }
  ],
  law: [
    { tap: '.nv-topic', wait: 2500, say: ['依生活的事找：勞動', 'Find by topic: work'] },
    { tap: '.lw-quick-q:nth-child(3)', wait: 3500, say: ['問：特休有幾天？', 'Ask: how many days of leave?'] },
    { tap: '.lw-find-card', wait: 3500, say: ['答案在這一條', 'The article that answers it'] },
    { tap: '#a-38 .lw-rul', wait: 3500, say: ['法院怎麼判', 'How courts ruled'] },
    { tap: 'dialog[open] .q-close', say: ['關掉', 'Close it'] },
    { tap: '#tab-bills', wait: 4000, say: ['立法院的法案走到哪', 'Every bill and how far it’s got'] }
  ],
  beats: [
    { tap: '.bt-now .bt-play', wait: 4000, say: ['播放：手機當場做的歌', 'Play: a song made on the phone'] },
    { tap: '.bt-now .bt-ctl .bt-btn:last-child', wait: 3000, say: ['下一首，又是全新的', 'Skip: another brand-new one'] },
    { tap: '#tab-create', say: ['自己做音樂', 'Make your own'] },
    { tap: '.cr-jam-open', wait: 2500, say: ['16 個打擊墊', '16 pads'] },
    { tap: '.jam-play', wait: 3000, say: ['按開始', 'Start the beat'] },
    { tap: '.jam-tiles button:nth-of-type(4)', wait: 2500, say: ['加上旋律', 'Add a melody'] }
  ],
  transit: [
    { tap: '#q', type: '台北101', after: 1200, wait: 8000, say: ['搜尋要去的地方', 'Search for a place'] },
    { tap: '.ot-res', wait: 3000, say: ['選台北 101', 'Pick Taipei 101'] },
    { tap: '[data-card="go"]', after: 1500, wait: 12000, say: ['規劃怎麼去', 'Plan the trip'] },
    { tap: '.ot-plan[data-plan="0"]', wait: 5000, say: ['最好的走法排第一', 'The best way, first'] },
    { tap: '#tab-times', wait: 3000, say: ['查時刻', 'Timetables'] },
    { tap: '[data-view="bus"]', wait: 7000, say: ['附近每一站的公車', 'Buses at every stop nearby'] }
  ],
  class: [
    // (the day after today's chip: the tour runs on the real day, Jay 12-14)
    { tap: '.q-chip.day.is-today + .q-chip.day', say: ['看下一天的課', 'The next school day'] },
    { tap: '.q-tab[data-tab="week"]', say: ['整週課表', 'The whole week'] },
    { tap: '.q-tab[data-tab="tools"]', say: ['改課表、考試倒數', 'Edit it, exam countdowns'] }
  ],
  securities: [
    { tap: '[data-action="mover-group"][data-v="tw"]', say: ['台股今天的漲跌', 'Today’s Taiwan movers'] },
    { tap: '.sc-movers .sc-row', say: ['點漲最多的', 'Tap the top gainer'] },
    { tap: '.q-btn.trade.buy', say: ['用練習資金買', 'Buy with practice money'] },
    { tap: '[data-action="qty"][data-qty="1"]', say: ['買 1 股', 'Just 1 share'] },
    { tap: '[data-action="otype"][data-otype="limit"]', say: ['零股掛限價', 'Odd lots: a limit order'] },
    { tap: '[data-action="place"]', say: ['手續費和稅算好了，送出', 'Fees and tax included: send'] },
    { tap: '.q-ask-actions .q-btn.primary', say: ['確認', 'Confirm'] }
  ],
  sports: [
    { tap: '.sport-list > :nth-child(1) > .sp-row', say: ['選你看的運動', 'Pick a sport you watch'] },
    { tap: '.sport-list > :nth-child(2) > .sp-row', say: ['再選一個', 'And another'] },
    { tap: '.sp-done', wait: 6000, say: ['今天台灣看得到的比賽', 'Today’s games you can watch'] },
    // (The day's first game may be the top card: a list row only was tapped and the recording failed from 12-07.)
    { tap: 'button.event-row:not(.wide), .hero-game, .score-card', wait: 5000, say: ['點一場比賽', 'Tap a game'] },
    { tap: '.match-tabs .q-seg button:last-child', wait: 3000, say: ['兩隊排第幾', 'Where both sides stand'] },
    { tap: '.q-close', say: ['關掉', 'Close it'] },
    { tap: '#tab-live', wait: 5000, say: ['哪一台在播', 'Which channel shows it'] }
  ],
  words: [
    { tap: '.q-hc-btn', say: ['開始今天的字', 'Start today’s words'] },
    { tap: '.choice', say: ['選一個意思', 'Pick a meaning'] },
    { tap: '.q-btn.primary', say: ['下一題', 'Next'] },
    { tap: '.q-close', say: ['先結束', 'Stop here'] },
    { tap: '#tab-progress', say: ['你記住了多少', 'How many you know'] }
  ],
  money: [
    { tap: '.q-tab-action', say: ['記一筆', 'Add an entry'] },
    { tap: '.mn-cat[data-cat="food"]', say: ['選餐飲', 'Pick Food'] },
    { tap: '.mn-subchip[data-sub="food:drink"]', say: ['細項：飲料', 'Then Drinks'] },
    { tap: '.mn-amount-in', type: '65', say: ['輸入金額', 'Type the amount'] },
    { tap: '.q-sheet-foot .q-btn.primary', say: ['儲存', 'Save'] },
    { tap: '#tab-stats', say: ['錢花到哪', 'Where it went'] }
  ],
  weather: [
    { tap: '.ot-hero', say: ['今天每小時的天氣', 'Today, hour by hour'] },
    { tap: 'dialog[open] .q-close', say: ['關掉', 'Close it'] },
    { tap: '.ot-g[data-metric="rain"]', say: ['會不會下雨？', 'Will it rain?'] },
    { tap: '[data-range="rain:10d"]', say: ['十天內哪天下雨', 'Rain in the next ten days'] },
    { tap: 'dialog[open] .q-close', say: ['關掉', 'Close it'] },
    { tap: '#tab-places', say: ['存好家和學校', 'Save home and school'] }
  ]
};
