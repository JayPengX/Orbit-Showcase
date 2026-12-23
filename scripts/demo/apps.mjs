// Each demo: the app (preview.mjs's name), its repo, the clock it is
// frozen at, where the phone is, and the steps walked while recording:
// `tour` (the guided tour the showcase shows, in public/lib/demos.mjs) and
// `explore` (more of the app, so taps off the tour still have answers), and
// `payload`, a script that writes the made-up saved data it opens on; `skip`,
// big folders left out but for what the recording read, and `keep`, files from
// them it needs anyway; `built`, files the app's deploy makes, from its live
// site; `css`, rules put into the copy; `ua`, the phone's name for an app
// that asks for it; `stores`, what the app finds saved on the phone; `wall`,
// an app on the phone's own clock hands (shown Taiwan's time anywhere);
// `linkPictures`, another site's pictures asked of that site, never copied.
// A step: { tap: selector } | { hash: '#…' } | { type: [selector, text] } | { back: true }, with an optional wait (ms).
import { TOURS } from '../../public/lib/demos.mjs';
import { timetable } from './class-timetable.mjs';

const IPHONE = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_6 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.6 Mobile/15E148 Safari/604.1';
const steps = id => (TOURS[id] || []).map(s => ({ tap: s.tap, hash: s.hash, type: s.type && [s.tap, s.type], wait: s.wait, optional: s.optional }));

export const DEMOS = {
  // Today's real forecast (--live: the preview's own sample is 10-02's, with no hours left on today's clock, 12-14).
  weather: { app: 'weather', repo: 'Orbit-Weather', clock: 'now', geo: [25.034, 121.565], serve: ['--live'], tour: steps('weather'), explore: [
    { tap: '#tab-now' }, { tap: '.ot-g[data-metric="uv"]' }, { tap: 'dialog[open] .q-close' }, { tap: '.ot-g[data-metric="air"]' }, { tap: 'dialog[open] .q-close' },
    { tap: '.ot-hr >> nth=3' }, { tap: 'dialog[open] .q-close' }, { tap: '.ot-hr >> nth=20' }, { tap: 'dialog[open] .q-close' },
    { tap: '#tab-places' }, { tap: '#tab-now' }
  ] },
  money: { app: 'money', repo: 'Orbit-Money', clock: 'now', geo: [25.034, 121.565], payload: 'scripts/demo/money-books.mjs', tour: steps('money'), explore: [
    { tap: '#tab-tools' }, { tap: '#tab-cal' }, { tap: '.mn-row' }
  ] },
  words: { app: 'words', repo: 'Orbit-Words', clock: 'now', geo: [25.034, 121.565], skip: ['data'], keep: ['fare', 'hit', 'how', 'military'].map(w => `data/audio/${w}.mp3`), tour: steps('words'), explore: [{ tap: '#tab-list' }, { tap: '#tab-today' }, { tap: '.wotd' }] },
  sports: { app: 'sports', repo: 'Orbit-Sports', clock: 'now', geo: [25.034, 121.565], tour: steps('sports'), explore: [], settle: 9000,
    built: { 'nba-elta.json': 'https://orbit.jaypengx.com/sports/nba-elta.json' },
    // No betting anywhere in the showcase (Jay): the win chance cards come from betting prices, so they stay hidden.
    css: '.q-card:has(.wp){display:none!important}' },
  securities: { app: 'securities', repo: 'Orbit-Securities', clock: 'now', geo: [25.034, 121.565], tour: steps('securities'), explore: [{ tap: '.q-close' }, { tap: '.q-tab[data-tab="history"]' }, { tap: '[data-action="hview"][data-view="orders"]' }, { tap: '.q-tab[data-tab="markets"]' }, { tap: '.q-tab[data-tab="portfolio"]' }, { tap: '.q-tab[data-tab="home"]' }, { tap: '[data-action="go-product"][data-id="tw"]' }], settle: 9000 },
  class: { app: 'orbit', repo: 'Orbit-Class', dist: 'dist', ua: IPHONE, wall: true, clock: '2026-10-28T09:20:00+08:00', geo: [25.034, 121.565], stores: [['classFocusData', JSON.stringify(timetable)]], tour: steps('class'), explore: [] },
  beats: { app: 'beats', repo: 'Orbit-Beats', clock: 'now', geo: [25.034, 121.565], tour: steps('beats'), explore: [] },
  // Today's real laws, rulings and bills (the live site's data, as recorded); 問法律 needs a Pass, so it stays out.
  law: { app: 'law', repo: 'Orbit-Law', clock: 'now', geo: [25.034, 121.565], tour: steps('law'), explore: [{ tap: '#tab-laws', wait: 3000 }, { tap: '.lw-side [data-id="rulings"]', wait: 4000 }, { tap: '#tab-home', wait: 2000 }], settle: 8000 },
  // Today's real buses, trains and bikes (--live), on Google's map in the showcase like the real app (liveMap).
  transit: { app: 'transit', repo: 'Orbit-Transit', clock: 'now', geo: [24.8016, 120.9716], serve: ['--live'], liveMap: true, tour: steps('transit'), explore: [], settle: 9000 },
  // Today's real stories (the live builder's), as recorded; the outlets' pictures stay theirs (linked, never copied).
  news: { app: 'news', repo: 'Orbit-News', clock: 'now', linkPictures: true, geo: [25.034, 121.565], tour: steps('news'), explore: [{ hash: '#intl', wait: 3000 }, { hash: '#top', wait: 2000 }], settle: 9000 }
};
