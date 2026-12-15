// Turns the recordings (record.mjs) into the demos under public/demo/, each
// the app as its own deploy builds it today:
//   demo/<Repo>/            the app's own files (its whole site folder, but
//                           for big media folders: only the files the
//                           recording used), minified and addressed by
//                           their content like the real app's deploy
//                           (Orbit-Core kit/stamp-app.mjs), index.html with
//                           the demo's data and sandbox put first
//   demo/Orbit-Core/kit/    the kit, built the way the kit's own deploy
//                           builds it (kit/stamp.mjs: minified, hashed)
//   demo/_x/                every outside answer and picture, one file each
//   demo/_demo/<id>.js      the demo's data: its clock, place and answers
//   demo/_demo/shim.js      the sandbox (written by hand, not built)
// The deploy records and builds every demo again from each repo's main
// (scripts/demo/refresh.mjs), so a demo is the app as it is today.
// Nothing in a demo reaches outside the showcase or changes the live apps.
//   node scripts/demo/build.mjs [id…] [--repos dir]
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, relative, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { DEMOS } from './apps.mjs';

const args = process.argv.slice(2);
const r = args.indexOf('--repos');
const repos = resolve(r < 0 ? new URL('../../..', import.meta.url).pathname : args.splice(r, 2)[1]);
// Outside recording hours the demo branch can still build its new UI
// against the last successful walk. The player continues to request live data.
const reuse = args.includes('--reuse-walk');
if (reuse) args.splice(args.indexOf('--reuse-walk'), 1);
const ids = args.length ? args : Object.keys(DEMOS);
const site = new URL('../../public/demo/', import.meta.url).pathname;
const TOKEN = 'eyJkIjoiMDEyMzQ1Njc4OWFiY2RlZjAxMjM0NTY3ODlhYmNkZWYifQ.preview';
// (A file is served by its name's type: a script kept as .bin is refused by the browser (nosniff), as
// Transit's map library was (application/javascript), 11-17.)
const EXT = { 'image/png': 'png', 'image/jpeg': 'jpg', 'image/webp': 'webp', 'image/avif': 'avif', 'image/svg+xml': 'svg', 'image/gif': 'gif', 'application/json': 'json', 'text/javascript': 'js', 'application/javascript': 'js', 'application/x-javascript': 'js', 'text/css': 'css', 'audio/mpeg': 'mp3', 'audio/wav': 'wav', 'audio/x-wav': 'wav' };

// The kit, once, from the same repos the recordings were made with: its
// source with the demo's two changes, then built as its own deploy builds it.
const kitSrc = join(mkdtempSync(join(tmpdir(), 'demo-kit-')), 'kit');
cpSync(join(repos, 'Orbit-Core/kit'), kitSrc, { recursive: true, filter: p => !/\/(tests?|node_modules)(\/|$)|\.md$/.test(p) });
// The demos run on the proxy's own addresses (workers.dev, as recorded), wherever the
// showcase is served: the page counts as off the domain.
const domain = join(kitSrc, 'domain.mjs');
const domainSrc = readFileSync(domain, 'utf8');
const offDomain = domainSrc.replace('const here = homes(DOMAIN, globalThis.location?.hostname);', "const here = homes(DOMAIN, 'demo.invalid');");
if (offDomain === domainSrc) throw new Error('kit/domain.mjs changed: the demos need its `here` taken off the domain');
writeFileSync(domain, offDomain);
rmSync(join(site, 'Orbit-Core'), { recursive: true, force: true });
const stamp = (() => {
  try {
    return execFileSync('git', ['-C', join(repos, 'Orbit-Core'), 'rev-parse', '--short', 'HEAD'], { encoding: 'utf8' }).trim();
  } catch {
    return 'local';
  }
})();
execFileSync(process.execPath, [join(kitSrc, 'stamp.mjs'), join(site, 'Orbit-Core'), stamp], { stdio: 'inherit' });
const kitBuilt = JSON.parse(readFileSync(join(site, 'Orbit-Core/kit/version.json'), 'utf8'));
const { stampApp } = await import(pathToFileURL(join(kitSrc, 'stamp-app.mjs')).href);
mkdirSync(join(site, '_x'), { recursive: true });
const walk = d => readdirSync(d, { withFileTypes: true }).flatMap(e => (e.isDirectory() ? walk(join(d, e.name)) : [join(d, e.name)]));
// (the demos' kit listed too: a night's deploy keeps the live one beside the live demos, refresh.mjs)
writeFileSync(join(site, '_demo', 'kit.files.json'), `${JSON.stringify(walk(join(site, 'Orbit-Core')).map(f => relative(site, f)))}\n`);

for (const id of ids) {
  const demo = DEMOS[id];
  const rec = reuse ? null : JSON.parse(readFileSync(join(repos, '.demo-records', `${id}.json`), 'utf8'));
  const from = join(repos, demo.repo, demo.dist || 'public');
  const to = join(site, demo.repo);
  // Preserve assets loaded by the walk (Words' dictionary, Law's packs).
  if (reuse && existsSync(to)) {
    for (const child of readdirSync(to)) {
      if (child !== 'data') rmSync(join(to, child), { recursive: true, force: true });
    }
  } else rmSync(to, { recursive: true, force: true });
  const skip = demo.skip || [];
  cpSync(from, to, { recursive: true, filter: p => !skip.some(s => p.startsWith(join(from, s))) && !/\/sw\.js$/.test(p) });
  // Files the app's deploy builds (not in the repo), from the live site.
  for (const [f, url] of Object.entries(demo.built || {})) {
    const res = await fetch(url);
    if (res.ok) writeFileSync(join(to, f), Buffer.from(await res.arrayBuffer()));
  }
  // Files from a skipped folder the demo needs though the recording didn't ask for them.
  for (const f of demo.keep || []) (mkdirSync(dirname(join(to, f)), { recursive: true }), cpSync(join(from, f), join(to, f)));
  const answers = [];
  const items = {};
  const pics = {};
  const origin = rec && new URL(rec.base).origin;
  for (const g of rec?.got || []) {
    const body = Buffer.from(g.body, 'base64');
    const type = g.type.split(/[;,]/)[0].trim(); // (some send theirs twice: 'application/json, application/json')
    let url = g.url;
    if (url.startsWith(origin)) {
      const path = new URL(url).pathname;
      if (path === '/__ext') url = new URL(url).searchParams.get('u');
      else {
        // The app's and kit's own files: a big folder's file the recording used.
        const file = path.startsWith('/Orbit-Core/') ? join(site, path) : join(to, path.replace(/^\/[^/]+\//, ''));
        if (!existsSync(file) && g.status === 200) (mkdirSync(dirname(file), { recursive: true }), writeFileSync(file, body));
        continue;
      }
    }
    if (g.status >= 300 && g.status < 400) continue;
    // A batch through the proxy: kept item by item, since the app groups its
    // reads into batches by timing, never the same way twice.
    if (/\/sports-proxy$/.test(new URL(url).pathname) && new URL(url).searchParams.has('batch')) {
      const us = new URL(url).searchParams.getAll('u');
      // (A line each, { i, s, b }, or whole, { r: [{ s, b }…] }, as the preview answers.)
      const text = body.toString('utf8');
      const all = text.startsWith('{"r":') ? JSON.parse(text).r.map((x, i) => ({ ...x, i })) : text.split('\n').filter(l => l.trim()).map(l => JSON.parse(l));
      for (const got of all) {
        if (got.s !== 200 || !us[got.i]) continue;
        const text = JSON.stringify(got.b);
        const name = `${createHash('sha1').update(text).digest('hex').slice(0, 16)}.json`;
        if (!existsSync(join(site, '_x', name))) writeFileSync(join(site, '_x', name), text);
        items[us[got.i]] = `../_x/${name}`;
      }
      continue;
    }
    // (linkPictures: another site's picture is never copied, the page asks that site as the app does; Orbit News keeps no picture.)
    if (demo.linkPictures && /^image\//.test(type)) continue;
    const name = `${createHash('sha1').update(body).digest('hex').slice(0, 16)}.${EXT[type] || 'bin'}`;
    if (!existsSync(join(site, '_x', name))) writeFileSync(join(site, '_x', name), body);
    if (/^image\/|^text\/css|javascript/.test(type) && g.method === 'GET') pics[url] = `../_x/${name}`;
    answers.push([g.method, url, g.post || '', g.status, g.type, `../_x/${name}`]);
    const single = new URL(url);
    if (g.status === 200 && /\/sports-proxy$/.test(single.pathname) && single.searchParams.get('url')) {
      const trim = single.searchParams.get('trim');
      items[trim ? `${trim}!${single.searchParams.get('url')}` : single.searchParams.get('url')] ??= `../_x/${name}`;
    }
  }
  // (liveMap: the map the real app shows, asked of the proxy when the demo opens; shim.js)
  if (rec) {
    const data = { at: rec.at, geo: demo.geo, ua: demo.ua, wall: demo.wall, token: TOKEN, stores: demo.stores || [], answers, items, pics, ...(demo.liveMap ? { liveMap: 'https://api.jaypengx.com/transit/showcase-map' } : {}) };
    writeFileSync(join(site, '_demo', `${id}.js`), `window.__DEMO=${JSON.stringify(data)};\n`);
  }
  // Minified and addressed by content like the real app's deploy, its kit's
  // files listed for modulepreload: the demo opens as fast as the app.
  const version = rec ? `demo-${rec.at}` : `demo-${execFileSync('git', ['-C', join(repos, demo.repo), 'rev-parse', 'HEAD'], { encoding: 'utf8' }).trim()}`;
  await stampApp({ root: to, version, kitDir: kitSrc, kit: { version: kitBuilt.version, files: {} } });
  const index = join(to, 'index.html');
  const html = readFileSync(index, 'utf8');
  // (the page's version and version.json the same, whatever the app's build wrote: never "a newer deploy", never a reload)
  const built = html.match(/<meta name="build-version" content="([^"]*)"/)?.[1];
  if (built) writeFileSync(join(to, 'version.json'), `${JSON.stringify({ version: built })}\n`);
  const style = demo.css ? `<style>${demo.css}</style>` : '';
  writeFileSync(index, html.replace(/<head>/i, `<head><script src="../_demo/${id}.js"></script><script src="../_demo/shim.js"></script><meta name="robots" content="noindex">${style}`));
  // Every file this demo is, listed: a later deploy whose recording fails takes
  // these from the live site, so the demo stays today's, never git's older copy (refresh.mjs).
  const files = [...walk(to).map(f => relative(site, f)), `_demo/${id}.js`, ...new Set(readFileSync(join(site, '_demo', `${id}.js`), 'utf8').match(/_x\/[\w.]+/g) || [])];
  writeFileSync(join(site, '_demo', `${id}.files.json`), `${JSON.stringify(files)}\n`);
  console.log(reuse ? `${id}: last successful walk, new app code` : `${id}: ${answers.length} answers, ${Object.keys(items).length} proxy reads, ${Object.keys(pics).length} pictures`);
}

// Answers no demo uses any more (an earlier recording's) go.
const used = new Set(readdirSync(join(site, '_demo')).flatMap(f => readFileSync(join(site, '_demo', f), 'utf8').match(/_x\/[\w.]+/g) || []).map(x => x.slice(3)));
for (const f of readdirSync(join(site, '_x'))) if (!used.has(f)) rmSync(join(site, '_x', f));
