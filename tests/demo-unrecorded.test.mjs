// What a demo's recording doesn't hold (Jay 12-07: "make showcase work exactly like the real
// app"): a file the copy doesn't have comes from the live app (its data through the kit's pack
// reader), a proxy call not recorded goes out with a showcase pass (a read it opens, the AI),
// and a write still never leaves the demo (shim.js).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { createRequire } from 'node:module';
import { join } from 'node:path';

let chromium = null;
try {
  ({ chromium } = createRequire(import.meta.url)('playwright'));
} catch {}
const root = new URL('..', import.meta.url).pathname;
const DEMO = { at: Date.parse('2026-11-20T02:00:00Z'), geo: [25.03, 121.56], token: 'x.preview', stores: [], answers: [] };
const FILES = {
  '/showcase/demo/_demo/law.js': `window.__DEMO=${JSON.stringify(DEMO)};`,
  '/showcase/demo/_demo/shim.js': () => readFileSync(join(root, 'public/demo/_demo/shim.js')),
  '/showcase/demo/_demo/law.files.json': JSON.stringify(['Orbit-Law/index.html', 'Orbit-Law/data/kept.json']),
  '/showcase/demo/Orbit-Core/kit/data-pack.mjs': () => readFileSync(join(root, '.kit/data-pack.mjs')),
  '/showcase/demo/Orbit-Law/index.html': '<!doctype html><html><head><script src="../_demo/law.js"></script><script src="../_demo/shim.js"></script></head><body>law</body></html>',
  '/showcase/demo/Orbit-Law/data/kept.json': '{"kept":true}'
};
const TYPES = { html: 'text/html', js: 'text/javascript', mjs: 'text/javascript', json: 'application/json' };

test('a demo: a file not copied from the live app, an unrecorded read and AI ask with a showcase pass, a write kept in', async t => {
  if (!chromium || !existsSync(chromium.executablePath()) || !existsSync(join(root, '.kit', 'data-pack.mjs'))) return t.skip('no Chromium or no kit here');
  const srv = createServer((req, res) => {
    const p = new URL(req.url, 'http://x').pathname;
    const f = FILES[p];
    if (!f) return res.writeHead(404).end();
    res.writeHead(200, { 'content-type': TYPES[p.split('.').pop()] || 'text/plain' }).end(typeof f === 'function' ? f() : f);
  });
  await new Promise(done => srv.listen(0, '127.0.0.1', done));
  const browser = await chromium.launch();
  try {
    const page = await (await browser.newContext()).newPage();
    const out = [];
    // The live app's data (a pack list naming none: the file read loose), the pass, the proxy.
    await page.route('https://orbit.jaypengx.com/**', r => {
      const u = r.request().url();
      out.push(`site ${new URL(u).pathname}`);
      if (u.endsWith('/law/data/_packs.json')) return r.fulfill({ json: {} });
      if (u.endsWith('/law/data/text/1699.json')) return r.fulfill({ json: { text: '押金' } });
      return r.fulfill({ status: 404 });
    });
    await page.route('https://api.jaypengx.com/**', r => {
      const u = new URL(r.request().url());
      out.push(`${r.request().method()} ${u.pathname} qt=${u.searchParams.get('qt')}`);
      return r.fulfill({ json: u.pathname === '/ai' ? { out: { line: '明天下午有雨' } } : { live: [] } });
    });
    // (Registered last, so it answers before the catch-all above: Playwright tries the newest route first.)
    await page.route('https://api.jaypengx.com/showcase/pass', r => r.fulfill({ json: { qt: 'SHOWPASS', e: Date.now() + 1_800_000 } }));
    await page.goto(`http://127.0.0.1:${srv.address().port}/showcase/demo/Orbit-Law/index.html`);
    const got = await page.evaluate(async () => {
      const api = 'https://api.jaypengx.com';
      const j = r => r.json().catch(() => null);
      return {
        kept: await fetch('./data/kept.json').then(j),
        text: await fetch('./data/text/1699.json').then(j),
        live: await fetch(`${api}/law-live`).then(r => r.status),
        ai: await fetch(`${api}/ai?v=1&qt=made-up`, { method: 'POST', body: '{"feature":"weather-ask"}' }).then(j),
        write: await fetch(`${api}/eco?app=law`, { method: 'POST', body: '{"op":"write"}' }).then(r => r.status)
      };
    });
    assert.deepEqual(got.kept, { kept: true }, 'a file the copy holds: its own');
    assert.deepEqual(got.text, { text: '押金' }, 'a file it doesn’t: the live app’s');
    assert.ok(!out.includes('site /law/data/kept.json'), 'never the live app’s for a file it holds');
    assert.equal(got.live, 200, 'an unrecorded read the pass opens: out');
    assert.ok(out.includes('GET /law-live qt=SHOWPASS'));
    assert.deepEqual(got.ai, { out: { line: '明天下午有雨' } }, 'an unrecorded AI ask: out, with the pass');
    assert.ok(out.includes('POST /ai qt=SHOWPASS'));
    assert.equal(got.write, 503, 'a write: kept in the demo');
    assert.ok(!out.some(x => x.startsWith('POST /eco')));
  } finally {
    await browser.close();
    srv.close();
  }
});

// Live (the player always asks it, Jay 12-14 "always real data"): the app's own data is its live
// site's now, the copy's only when the live site fails.
test('a demo live: its own data from the live site, the copy when that fails', async t => {
  if (!chromium || !existsSync(chromium.executablePath()) || !existsSync(join(root, '.kit', 'data-pack.mjs'))) return t.skip('no Chromium or no kit here');
  const srv = createServer((req, res) => {
    const p = new URL(req.url, 'http://x').pathname;
    const f = FILES[p];
    if (!f) return res.writeHead(404).end();
    res.writeHead(200, { 'content-type': TYPES[p.split('.').pop()] || 'text/plain' }).end(typeof f === 'function' ? f() : f);
  });
  await new Promise(done => srv.listen(0, '127.0.0.1', done));
  const browser = await chromium.launch();
  try {
    const page = await (await browser.newContext()).newPage();
    await page.route('https://orbit.jaypengx.com/**', r => {
      const u = r.request().url();
      if (u.endsWith('/law/data/kept.json')) return r.fulfill({ json: { today: true } });
      if (u.endsWith('/law/data/_packs.json')) return r.fulfill({ json: { law: { n: 1, h: ['abc'], loose: '' } } });
      return r.fulfill({ status: 503 });
    });
    await page.route('https://api.jaypengx.com/showcase/pass', r => r.fulfill({ json: { qt: 'SHOWPASS', e: Date.now() + 1_800_000 } }));
    FILES['/showcase/demo/Orbit-Law/data/old.json'] = '{"old":true}';
    FILES['/showcase/demo/Orbit-Law/data/_packs.json'] = '{"law":{"n":1,"h":["old"],"loose":""}}';
    await page.goto(`http://127.0.0.1:${srv.address().port}/showcase/demo/Orbit-Law/index.html?live`);
    const got = await page.evaluate(async () => {
      const j = r => r.json().catch(() => null);
      return { kept: await fetch('./data/kept.json').then(j), list: await fetch('./data/_packs.json').then(j), down: await fetch('./data/old.json').then(j) };
    });
    assert.deepEqual(got.kept, { today: true }, 'a file the copy holds: the live site’s now');
    assert.deepEqual(got.list, { law: { n: 1, h: ['abc'], loose: '' } }, 'the pack list as it is, for the app’s own reader');
    assert.deepEqual(got.down, { old: true }, 'the live site failing: the copy’s');
  } finally {
    await browser.close();
    srv.close();
  }
});
