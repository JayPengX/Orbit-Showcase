// The Sports demo's recording failed every hour from 12-07 (Jay's alert mails, 12-10): its tour
// tapped a game's list row while the day's first game was the top card, and F1's 接下來 / 已結束
// switch once the season was over and the page had none. The tour walked, as the deploy walks it,
// over a page shaped as Sports in December.
import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { DEMOS } from '../scripts/demo/apps.mjs';
import { walk } from '../scripts/demo/walk.mjs';

const pw = (() => {
  try {
    return createRequire(import.meta.url)('playwright');
  } catch {
    return null;
  }
})();

const PAGE = `<!doctype html><body>
<div id="home">
  <div class="q-card list sport-list">
    <div><button class="sp-row">籃球</button></div><div><button class="sp-row">足球</button></div><div><button class="sp-row">賽車</button></div>
  </div>
  <button class="sp-done">完成</button>
  <div class="q-hero-card q-press hero-game" role="button" tabindex="0">湖人 vs 勇士</div>
  <button class="event-row wide">F1 阿布達比 正賽</button>
</div>
<dialog id="game"><div class="match-tabs"><div class="q-seg"><button>摘要</button><button>排名</button></div></div><button class="q-close">關</button></dialog>
<nav><button id="tab-matches">賽事</button><button id="tab-live">轉播</button></nav>
<div id="matches" hidden><button data-league="f1">F1</button></div>
<div id="f1" hidden><div class="wk-cards"><button class="wk-card">阿布達比</button></div></div>
<dialog id="wk"><div class="lb-views"><button class="q-chip">成績</button><button class="q-chip">輪胎</button><button class="q-chip">圈速</button></div><button class="q-close">關</button></dialog>
<script>
  const $ = s => document.querySelector(s);
  document.querySelector('.hero-game').onclick = () => $('#game').showModal();
  document.querySelectorAll('.q-close').forEach(b => (b.onclick = () => b.closest('dialog').close()));
  $('#tab-matches').onclick = () => (($('#home').hidden = true), ($('#matches').hidden = false));
  $('[data-league="f1"]').onclick = () => (($('#matches').hidden = true), ($('#f1').hidden = false));
  $('.wk-card').onclick = () => $('#wk').showModal();
</script>`;

test('the Sports tour walks in December: the top game card taps, F1 with no 已結束 switch passes by', { skip: !pw && 'no playwright' }, async () => {
  const browser = await pw.chromium.launch();
  try {
    const page = await browser.newPage();
    await page.setContent(PAGE);
    const said = [];
    const tour = DEMOS.sports.tour.map(s => ({ ...s, wait: 50 }));
    const broke = await walk(page, { tour, log: (...a) => said.push(a.join(' ')), timeout: 1500 });
    assert.deepEqual(said.filter(l => l.startsWith('step failed')), []);
    assert.equal(broke, 0);
  } finally {
    await browser.close();
  }
});
