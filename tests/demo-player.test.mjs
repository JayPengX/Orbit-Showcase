// The demo player (views/demo.mjs), Jay 12-14: "make showcase always real data", "sometimes the
// frame of the button come out late", "sometimes it's just a text for you to read". A demo opens
// on today's data (no 即時 to press); the first step's words show at once, low while the app's boot
// cover is up, with no ring on the loading screen; and the ring lands on its target even when the
// app's page is still coming in (a ring measured then sat 2,000 px off and never came back).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { createRequire } from 'node:module';
import { extname, join, normalize } from 'node:path';

let chromium = null;
try {
  ({ chromium } = createRequire(import.meta.url)('playwright'));
} catch {}
const root = new URL('..', import.meta.url).pathname;

// Weather's demo as a made-up app: its boot cover for 0.6 s, then its page, scrolled down, still
// held by its entrance's transform until 1.4 s (while it is, a fixed ring is placed against the
// page, not the screen: once it goes, a ring measured then is off by the scroll).
const APP = `<!doctype html><html><head><style>
:root{--q-accent:#5e5ce6} html,body{margin:0;background:#000} body{height:4000px}
body.entering{transform:translateZ(0)}
.q-boot{position:fixed;inset:0;background:#111;z-index:5}
.ot-hero{margin:2120px 16px 0;height:200px;background:#246;border-radius:20px}
</style></head><body class="entering"><div class="loading q-boot"></div><div class="ot-hero"></div>
<script>scrollTo(0, 2000); setTimeout(() => document.querySelector('.q-boot').remove(), 600); setTimeout(() => document.body.classList.remove('entering'), 1400)</script></body></html>`;
// News's demo as a made-up app whose showcase pass never comes (the proxy out of reach): the sandbox says so.
const FULL = `<!doctype html><html><body><div class="nw-card">story</div>
<script>setTimeout(() => parent.postMessage({ scDemo: 'live', ok: false }, location.origin), 300)</script></body></html>`;
const TYPES = { '.html': 'text/html; charset=utf-8', '.mjs': 'text/javascript', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.png': 'image/png', '.webmanifest': 'application/manifest+json' };
const serve = () =>
  new Promise(done => {
    const srv = createServer(async (req, res) => {
      let p = decodeURIComponent(new URL(req.url, 'http://x').pathname);
      if (p.startsWith('/Orbit-Showcase/demo/Orbit-Weather/')) return res.writeHead(200, { 'content-type': TYPES['.html'] }).end(APP);
      if (p.startsWith('/Orbit-Showcase/demo/Orbit-News/')) return res.writeHead(200, { 'content-type': TYPES['.html'] }).end(FULL);
      if (p.endsWith('/')) p += 'index.html';
      const file = p.startsWith('/Orbit-Showcase/') ? join(root, 'public', normalize(p.slice(16))) : p.startsWith('/Orbit-Core/kit/') ? join(root, '.kit', normalize(p.slice(16))) : '';
      try {
        const body = await readFile(file);
        res.writeHead(200, { 'content-type': TYPES[extname(file)] || 'application/octet-stream', 'cache-control': 'no-store' }).end(body);
      } catch {
        res.writeHead(404).end();
      }
    });
    srv.listen(0, '127.0.0.1', () => done({ srv, url: `http://127.0.0.1:${srv.address().port}/Orbit-Showcase/` }));
  });

test('a demo opens on today’s data, its words at once, its ring on the target once the app is up', async t => {
  if (!chromium || !existsSync(chromium.executablePath()) || !existsSync(join(root, '.kit', 'ui.mjs'))) return t.skip('no Chromium or no kit here');
  const { srv, url } = await serve();
  const browser = await chromium.launch();
  try {
    const page = await (await browser.newContext({ viewport: { width: 390, height: 844 }, locale: 'zh-TW', isMobile: true, hasTouch: true })).newPage();
    await page.route(u => !u.href.startsWith(url.slice(0, url.indexOf('/Orbit-Showcase/'))), r => r.abort());
    await page.goto(url);
    await page.locator('.sc-poster:has(a[href="#apps/weather"]) .sc-trypill').click();
    const frame = page.locator('.sc-player-frame');
    assert.match(await frame.getAttribute('src'), /[?&]live\b/, 'today’s data from the start');
    assert.equal(await page.locator('.sc-player-live').count(), 0, 'no 即時 to press');
    const look = () =>
      page.evaluate(() => {
        const d = document.querySelector('.sc-player-frame')?.contentDocument;
        const ring = d?.querySelector('.sc-demo-ring');
        const hero = d?.querySelector('.ot-hero')?.getBoundingClientRect();
        const r = ring && !ring.hidden ? ring.getBoundingClientRect() : null;
        return { boot: Boolean(d?.querySelector('.q-boot')), coach: !document.querySelector('.sc-coach')?.hidden, say: document.querySelector('.sc-coach-say')?.textContent, ring: r && { x: r.left, y: r.top }, hero: hero && { x: hero.left - 4, y: hero.top - 4 } };
      });
    await page.waitForFunction(() => document.querySelector('.sc-player-frame')?.contentDocument?.querySelector('.q-boot'));
    await page.waitForTimeout(200);
    const early = await look();
    assert.ok(early.boot, 'still booting');
    assert.ok(early.coach && early.say === '今天每小時的天氣', `the words at once: ${JSON.stringify(early)}`);
    assert.equal(early.ring, null, 'no ring on the loading screen');
    await page.waitForTimeout(2200);
    const up = await look();
    assert.ok(up.ring, 'the ring, once the app is up');
    assert.ok(Math.abs(up.ring.x - up.hero.x) < 2 && Math.abs(up.ring.y - up.hero.y) < 2, `on its target: ${JSON.stringify(up)}`);
  } finally {
    await browser.close();
    srv.close();
  }
});

// Jay 12-14: no cap on visitors ("why should we limit it"): a pass that doesn't come means the proxy
// is out of reach; the demo says so, with 再試一次 and a free pass over it, never a recording.
test('no showcase pass: 連不上, 再試一次 and 免費開始用 over the demo, never a recording', async t => {
  if (!chromium || !existsSync(chromium.executablePath()) || !existsSync(join(root, '.kit', 'ui.mjs'))) return t.skip('no Chromium or no kit here');
  const { srv, url } = await serve();
  const browser = await chromium.launch();
  try {
    const page = await (await browser.newContext({ viewport: { width: 390, height: 844 }, locale: 'zh-TW', isMobile: true, hasTouch: true })).newPage();
    await page.route(u => !u.href.startsWith(url.slice(0, url.indexOf('/Orbit-Showcase/'))), r => r.abort());
    const asked = [];
    page.on('request', r => r.url().includes('/demo/Orbit-News/') && asked.push(r.url()));
    await page.goto(url);
    await page.locator('.sc-poster:has(a[href="#apps/news"]) .sc-trypill').click();
    await page.waitForSelector('.sc-player-out', { timeout: 5000 });
    assert.match(await page.textContent('.sc-player-out'), /現在連不上今天的資料.*免費建立 Orbit Pass.*再試一次/);
    assert.match(await page.getAttribute('.sc-player-out a', 'href'), /^https:\/\/orbit\.[^/]+\/app\/\?join$/);
    await page.waitForTimeout(800);
    assert.ok(asked.length && asked.every(u => /[?&]live\b/.test(u)), `never the recording: ${asked}`);
    assert.equal(await page.locator('.sc-coach:not([hidden])').count(), 0, 'no tour over it');
    const before = asked.length;
    await page.click('.sc-player-retry');
    await page.waitForTimeout(600);
    assert.ok(asked.length > before && asked.slice(before).every(u => /[?&]live\b/.test(u)), '再試一次: the app again, on today’s data');
  } finally {
    await browser.close();
    srv.close();
  }
});
