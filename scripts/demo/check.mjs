// Walks a demo's tour, then the app's own guide (kit coach.mjs GUIDES, 帶我走一遍),
// on the app as it is in its checkout now, answered from the demo's recording
// (public/demo/_demo/<id>.js through shim.js, as the showcase plays it: nothing
// reaches the network), so an app change that takes a step's target away fails
// before it's pushed (Orbit-Core tools/push.sh), not an hour later in the
// showcase's deploy or on a person's first open (Jay 12-14: the Sports demo
// broke by an app change, and the guide was never checked at all).
//   node scripts/demo/check.mjs <id | Repo> [--repos dir]
// Exits 1 when a step of either is gone; 0 for an app with no demo.
import { createRequire } from 'node:module';
import { existsSync, readFileSync } from 'node:fs';
import { extname, join, resolve } from 'node:path';
import { DEMOS } from './apps.mjs';
import { walk } from './walk.mjs';

const args = process.argv.slice(2);
const r = args.indexOf('--repos');
const repos = resolve(r < 0 ? new URL('../../..', import.meta.url).pathname : args.splice(r, 2)[1]);
const id = Object.keys(DEMOS).find(k => k === args[0] || DEMOS[k].repo === args[0]);
if (!id) {
  console.log(`check: no demo for ${args[0]}`);
  process.exit(0);
}
const demo = DEMOS[id];
const site = new URL('../../public/demo/', import.meta.url).pathname;
const appDir = join(repos, demo.repo, demo.dist || 'public');
if (!existsSync(join(site, '_demo', `${id}.js`)) || !existsSync(appDir)) {
  console.log(`check: ${id} has no recording or no checkout here`);
  process.exit(0);
}

const { chromium } = (() => {
  try {
    return createRequire(import.meta.url)('playwright');
  } catch {
    return createRequire(import.meta.url)('/opt/node22/lib/node_modules/playwright');
  }
})();
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.mp3': 'audio/mpeg', '.wav': 'audio/wav', '.webmanifest': 'application/manifest+json', '.woff2': 'font/woff2' };
const HOST = 'http://demo.test';
// Reads the recording doesn't hold (shim.js answers them 504, a batch's line too), counted.
const MISSES = `{const f=window.fetch;window.__miss=0;window.fetch=async(...a)=>{const r=await f(...a);try{if(r.status>=500)window.__miss++;else if(/[?&]batch=/.test(String(a[0]&&a[0].url||a[0]))&&/"s":504/.test(await r.clone().text()))window.__miss++}catch(e){}return r}}`;
const fileOf = path => {
  if (path.startsWith('/__demo/')) return join(site, path.slice('/__demo/'.length));
  if (path.startsWith('/Orbit-Core/kit/')) return join(repos, 'Orbit-Core/kit', path.slice('/Orbit-Core/kit/'.length));
  if (path.startsWith(`/${demo.repo}/`)) return join(appDir, path.slice(demo.repo.length + 2) || 'index.html');
  return null;
};

const browser = await chromium.launch();
const context = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, ...(demo.ua ? { userAgent: demo.ua } : {}), locale: 'zh-TW', timezoneId: 'Asia/Taipei', serviceWorkers: 'block' });
// Nothing leaves: the app's and the kit's files from the checkouts, the rest the recording's (shim.js).
await context.route('**/*', route => {
  const url = new URL(route.request().url());
  if (url.origin !== HOST) return route.abort();
  let file = fileOf(decodeURIComponent(url.pathname));
  if (file && file.endsWith('/')) file += 'index.html';
  // (A file the checkout doesn't hold (Law's data, never committed): the demo's copy of it.)
  if (file && !existsSync(file) && url.pathname.startsWith(`/${demo.repo}/`)) file = join(site, decodeURIComponent(url.pathname));
  if (!file || !existsSync(file)) return route.fulfill({ status: 404, body: '' });
  let body = readFileSync(file);
  if (file === join(appDir, 'index.html')) {
    const style = demo.css ? `<style>${demo.css}</style>` : '';
    body = String(body).replace(/<head>/i, `<head><script src="/__demo/_demo/${id}.js"></script><script src="/__demo/_demo/shim.js"></script><script>${MISSES}</script>${style}`);
  }
  return route.fulfill({ status: 200, contentType: TYPES[extname(file)] || 'application/octet-stream', body });
});
const page = await context.newPage();
const errors = [];
page.on('pageerror', e => errors.push(e.message));
// (A sheet the app opens on by itself for what the recording holds (Money's 分類更新了 for books
// recorded before its categories moved) is the recording's age, not a step: closed first.)
const open = async () => {
  await page.goto(`${HOST}/${demo.repo}/${demo.hash || ''}`);
  await page.waitForTimeout(Math.min(demo.settle || 4000, 5000));
  // (An app that reloads itself on its first open (Class, a fresh install's refresh): settled again.)
  for (let i = 0; i < 3; i++) {
    await page.waitForLoadState('load');
    if (await page.evaluate(() => document.querySelectorAll('dialog[open]').forEach(d => d.close())).then(() => true, () => false)) break;
    await page.waitForTimeout(2000);
  }
  await page.waitForTimeout(300);
};
// (A screen saying its data didn't come is the recording's age here, not the app's change: only the targets count.)
const quiet = s => ({ ...s, wait: Math.min(s.wait || 800, 1500) });
const gone = [];
const unchecked = [];
const shots = process.env.CHECK_SHOTS;
const misses = () => page.evaluate(() => window.__miss || 0).catch(() => 0);
// Step by step: one whose target didn't come while the recording lacked a read since the step
// before it began (Sports' game sheet, its details read after the recording was made) is the
// recording's age, not checked; any other is gone.
async function steps(list, name) {
  let since = await misses();
  for (const step of list) {
    const at = await misses();
    let failed = '';
    await walk(page, { tour: [step], log: (...a) => /failed/.test(a[0]) && (failed = a.slice(1).join(' ')), timeout: 4000, down: false });
    if (failed && (await misses()) > since) unchecked.push(`${name}: ${failed}`);
    else if (failed) {
      gone.push(`${name}: ${failed}`);
      if (shots) await page.screenshot({ path: `${shots}/${id}-${gone.length}.png` }).catch(() => {});
    }
    since = at;
  }
}
await open();
await steps(demo.tour.map(quiet), 'showcase tour');
await open();
const { GUIDES } = await import(join(repos, 'Orbit-Core/kit/coach.mjs'));
const app = await page.evaluate(() => document.documentElement.dataset.app);
const guide = (GUIDES[app] || []).filter(s => s.tap || s.show).map(s => quiet({ tap: s.tap, show: s.show, wait: s.wait, optional: s.optional }));
await steps(guide, `guide (${app})`);
await browser.close();
for (const e of errors) gone.push(`page error: ${e}`);
if (unchecked.length) console.log(`check: ${id}: not checked (the demo's recording lacks what they read; it's re-recorded by the showcase's deploy):\n  ${unchecked.join('\n  ')}`);
console.log(gone.length ? `check: ${id}: ${gone.length} gone\n  ${gone.join('\n  ')}` : `check: ${id}: the showcase tour (${demo.tour.length}) and the guide (${guide.length}) walk`);
process.exit(gone.length ? 1 : 0);
