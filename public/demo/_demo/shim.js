// The demo's sandbox, run before anything else in a frozen app copy
// (scripts/demo/build.mjs puts it first in each demo's index.html, after
// the demo's data, window.__DEMO). The app runs as recorded and can't reach
// or change anything outside the demo:
// - its clock starts at the moment it was recorded;
// - local and session storage live in memory only, never in the browser
//   (the real Orbit apps share this address: their sign-in and data are
//   never read or touched), and so do caches; no service worker, no
//   BroadcastChannel (the family's one-session rule never hears it), no
//   notifications;
// - the phone is where it was recorded, and chance plays out the same way
//   each time (Math.random from a fixed seed, as while recording);
// - every call outside the site is answered from the recording (nothing
//   goes out live), and pictures from outside come from the copies kept;
//   the one exception is a map like the real app's (D.liveMap: Transit's
//   Google map, its key asked of the proxy and its tiles from Google, live),
//   NLSC's recorded map whenever that isn't given.
// Live (?live in the address: the player always asks it, Jay 12-14 "always real
// data"): the app runs on today's data instead. The clock and chance are real;
// the proxy's reads go out with a showcase pass (Orbit-Core showcase.js: short,
// reads only, its own limits) in place of the app's made-up one, the app's own
// data files are its live site's, and other sites' public reads go out as they are. Everything else stays as above: storage in
// memory, the recorded place, no writes (a POST is answered from the
// recording). Any read refused or failed is answered from the recording,
// and with no pass at all the showcase says it can't connect (Jay 12-14: no cap on visitors).
// Not recorded (Jay 12-07: "make showcase work exactly like the real app"),
// either way: a file the copy doesn't hold (a law's text, a pack) is read
// from the live app on orbit.<domain>, and a call to the proxy that wasn't
// recorded goes out with a showcase pass, as live's do: the reads it opens,
// /law-live, and the AI (each demo's AI box, 問法律) out of the showcase's
// own day for everyone (Orbit-Core showcase.js SHOW_DAY). Writes still never
// leave the demo.
(() => {
  const D = window.__DEMO;
  if (!D) return;
  const noop = () => {};
  // ---- Either way up ----
  // A frozen app's kit turns a phone's page back upright when the phone is
  // on its side. In the player the app's screen is the player's own (a
  // phone on its side: a wide, short frame), so it never turns: it lays out
  // the way up it's seen.
  document.documentElement.dataset.qTurnOn = '1';
  // (where the showcase pass comes from, and the proxy's own address)
  const LIVE = { pass: 'https://api.jaypengx.com/showcase/pass', api: 'api.jaypengx.com', site: 'https://orbit.jaypengx.com/' };
  let live = false;
  try {
    live = new URLSearchParams(location.search).has('live');
  } catch {}

  // ---- The clock ----
  const RealDate = Date;
  // An app that reads the phone's own clock hands (Class: the bells are
  // local times) sees Taiwan's, wherever the visitor is.
  const away = D.wall ? (new RealDate(D.at).getTimezoneOffset() + 480) * 60_000 : 0;
  const shift = live ? 0 : D.at + away - RealDate.now();
  class DemoDate extends RealDate {
    constructor(...a) {
      if (a.length) super(...a);
      else super(RealDate.now() + shift);
    }
    static now() {
      return RealDate.now() + shift;
    }
  }
  window.Date = DemoDate;

  // ---- The same luck every time (record.mjs seeds it the same) ----
  let luck = 20261027;
  if (!live) Math.random = () => {
    luck = (luck + 0x6d2b79f5) | 0;
    let x = Math.imul(luck ^ (luck >>> 15), 1 | luck);
    x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x;
    return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
  };

  // ---- Storage in memory ----
  const memory = seed => {
    const m = new Map(seed);
    const s = {
      getItem: k => (m.has(String(k)) ? m.get(String(k)) : null),
      setItem: (k, v) => void m.set(String(k), String(v)),
      removeItem: k => void m.delete(String(k)),
      clear: () => m.clear(),
      key: i => [...m.keys()][i] ?? null,
      get length() {
        return m.size;
      }
    };
    return s;
  };
  let lang = 'zh';
  try {
    lang = new URLSearchParams(location.search).get('lang') === 'en' ? 'en' : 'zh';
  } catch {}
  const seed = [['orbit.refresh', D.token], ['orbit.account', '0123456789abcdef'], ['orbit.lang', lang], ...(D.stores || [])];
  const local = memory(seed);
  const session = memory([]);
  const define = (obj, name, value) => {
    try {
      Object.defineProperty(obj, name, { value, configurable: true, writable: true });
    } catch {}
  };
  define(window, 'localStorage', local);
  define(window, 'sessionStorage', session);
  const store = new Map();
  const cache = name => ({
    match: async req => store.get(`${name}|${typeof req === 'string' ? req : req.url}`)?.clone(),
    put: async (req, res) => void store.set(`${name}|${typeof req === 'string' ? req : req.url}`, res.clone()),
    add: async noopReq => undefined,
    addAll: async () => undefined,
    delete: async req => store.delete(`${name}|${typeof req === 'string' ? req : req.url}`),
    keys: async () => []
  });
  define(window, 'caches', { open: async name => cache(name), match: async () => undefined, has: async () => false, delete: async () => true, keys: async () => [] });

  // ---- No service worker, channel or notifications ----
  const reg = { update: async () => {}, unregister: async () => true, addEventListener: noop, removeEventListener: noop, installing: null, waiting: null, active: null, scope: location.href };
  const sw = { register: async () => reg, getRegistration: async () => undefined, getRegistrations: async () => [], ready: new Promise(noop), controller: null, addEventListener: noop, removeEventListener: noop, startMessages: noop };
  define(Navigator.prototype, 'serviceWorker', sw);
  define(navigator, 'serviceWorker', sw);
  class Channel {
    constructor(name) {
      this.name = name;
      this.onmessage = null;
    }
    postMessage() {}
    close() {}
    addEventListener() {}
    removeEventListener() {}
  }
  define(window, 'BroadcastChannel', Channel);
  define(window, 'Notification', Object.assign(function Notification() {}, { permission: 'default', requestPermission: async () => 'denied' }));
  define(window, 'PushManager', undefined);

  // ---- On the home screen, where it was recorded ----
  define(Navigator.prototype, 'standalone', true);
  // An app that checks for a phone by its name (Class's phones-only screen) is told it's on one.
  if (D.ua) {
    define(Navigator.prototype, 'userAgent', D.ua);
    define(Navigator.prototype, 'maxTouchPoints', 5);
  }
  const where = () => ({ coords: { latitude: D.geo[0], longitude: D.geo[1], accuracy: 20, altitude: null, altitudeAccuracy: null, heading: null, speed: null }, timestamp: DemoDate.now() });
  define(navigator, 'geolocation', {
    getCurrentPosition: ok => setTimeout(() => ok(where()), 120),
    watchPosition: ok => (setTimeout(() => ok(where()), 120), 1),
    clearWatch: noop
  });
  if (navigator.permissions) {
    const query = navigator.permissions.query.bind(navigator.permissions);
    define(navigator.permissions, 'query', d => (d && (d.name === 'geolocation' || d.name === 'notifications') ? Promise.resolve({ state: d.name === 'geolocation' ? 'granted' : 'prompt', addEventListener: noop, onchange: null }) : query(d)));
  }

  // ---- A phone's screen: touch, no hover (pull to refresh, not a button) ----
  const mm = window.matchMedia.bind(window);
  const phone = { '(pointer: coarse)': true, '(pointer:coarse)': true, '(any-pointer: coarse)': true, '(pointer: fine)': false, '(pointer:fine)': false, '(hover: hover)': false, '(hover:hover)': false, '(display-mode: standalone)': true };
  window.matchMedia = q => {
    const m = mm(q);
    const key = String(q).trim().toLowerCase();
    if (!(key in phone)) return m;
    return { matches: phone[key], media: q, onchange: null, addListener: noop, removeListener: noop, addEventListener: noop, removeEventListener: noop, dispatchEvent: () => false };
  };

  // ---- No Orbit Pass button (no sign-out or pass sheet in a demo) ----
  // Nor the account's quiet asks (the privacy notice, add an email, try
  // Orbit, turn on notices: Jay 11-15, "demo has notice like Privacy Policy,
  // add email… it shouldn't"); the kit's quietTip also stands down for __DEMO.
  document.addEventListener('DOMContentLoaded', () => {
    const style = document.createElement('style');
    style.textContent = '.q-account,.q-orbit-tip,.q-banner-ask{display:none!important}';
    document.head.append(style);
  });

  // ---- Nothing leaves the demo: outside links and new windows stay shut ----
  window.open = () => null;
  document.addEventListener(
    'click',
    e => {
      const a = e.target.closest?.('a[href]');
      if (!a) return;
      const url = new URL(a.getAttribute('href'), location.href);
      if (url.origin !== location.origin || !url.pathname.startsWith(location.pathname.replace(/[^/]*$/, ''))) e.preventDefault();
    },
    true
  );

  // ---- Every outside call answered from the recording ----
  // Matched as plain text, however many times it was escaped (a recorded
  // address can come back decoded once), without its cache-busting stamp.
  const clean = u => {
    let x = new URL(u, location.href).href;
    for (let i = 0; i < 3; i++) {
      let y = x;
      try {
        y = decodeURIComponent(x);
      } catch {}
      if (y === x) break;
      x = y;
    }
    // (a cache-buster, the pass's token and a search's session token change
    // between the recording and a viewing, so none of them names an answer)
    return x.replace(/([?&])(?:t|_)=\d+(?=&|$)/g, '$1').replace(/([?&])(?:qt|s)=[\w.-]*(?=&|$)/g, '$1').replace(/[?&]+$/, '').replace(/&&+/g, '&');
  };
  const byKey = new Map();
  const byUrl = new Map();
  for (const [method, url, body, status, type, file] of D.answers) {
    const k = `${method} ${clean(url)}`;
    byKey.set(`${k}\n${body}`, [status, type, file]);
    if (!byUrl.has(k)) byUrl.set(k, [status, type, file]);
  }
  const here = new URL('.', document.currentScript?.src || location.href).href;
  const realFetch = window.fetch.bind(window);
  const answer = async ([status, type, file]) => {
    const res = await realFetch(new URL(file, here).href);
    return new Response(status === 204 || status === 304 ? null : await res.arrayBuffer(), { status, headers: { 'content-type': type } });
  };
  // The recorded settings, with the map the proxy gives the showcase now
  // (a short wait at most; the recorded one on any failure).
  const withMap = async hit => {
    const res = await answer(hit);
    const cfg = await res.json().catch(() => null);
    if (!cfg) return answer(hit);
    // (once Google has turned the map down here, the recorded one: see gm_authFailure below)
    if (/[?&]nogmap\b/.test(location.search)) return answer(hit);
    const live = await Promise.race([realFetch(D.liveMap).then(r => (r.ok ? r.json() : null)), new Promise(r => setTimeout(r, 3000, null))]).catch(() => null);
    if (live?.map?.provider === 'google' && live.map.key) cfg.map = live.map;
    return new Response(JSON.stringify(cfg), { status: res.status, headers: { 'content-type': 'application/json' } });
  };
  // Google turning the map down (a key not allowed here): the page again,
  // on the recorded map.
  if (D.liveMap) window.gm_authFailure = () => location.replace(`${location.pathname}${location.search ? `${location.search}&` : '?'}nogmap${location.hash}`);
  // ---- Live: the showcase pass, and which reads go out ----
  // (one pass at a time, a new one a minute before it runs out; null once refused)
  let pass = null;
  let refused = false;
  const tell = ok => {
    try {
      parent.postMessage({ scDemo: 'live', ok }, location.origin);
    } catch {}
  };
  const passNow = async () => {
    if (refused) return null;
    if (pass && (await pass)?.e > RealDate.now() + 60_000) return pass;
    pass = realFetch(LIVE.pass, { method: 'POST' })
      .then(r => (r.ok ? r.json() : null))
      .catch(() => null)
      .then(p => {
        if (p?.qt) live && tell(true);
        else giveUp();
        return p?.qt ? p : null;
      });
    return pass;
  };
  // No pass, or one turned down twice: the player says it can't connect and offers
  // 再試一次 and a free pass over the app (Jay 12-14), never a recording in its place.
  // (Playing the recording already, one call not recorded turned down: only that call.)
  const giveUp = () => {
    if (refused) return;
    refused = true;
    if (live) tell(false);
  };
  // The proxy's reads a showcase pass may make (Orbit-Core showcase.js), and what it may ask.
  const isProxy = u => u.hostname.endsWith('.workers.dev') || u.hostname === LIVE.api;
  const openRead = u => /^\/(sports-proxy|sports-today|transit\/|weather(\/|$)|data\/|config$|law-live$)/.test(u.pathname);
  const openAsk = u => /^\/(ai|law-chat)$/.test(u.pathname);
  // (one call, refused once: a new pass and once more)
  const withPass = async (url, init, method) => {
    for (let i = 0; i < 2; i++) {
      const p = await passNow();
      if (!p) return null;
      const out = new URL(url.href);
      out.searchParams.set('qt', p.qt);
      const res = await realFetch(out.href, method === 'GET' ? { headers: init.headers, signal: init.signal } : { method, headers: init.headers, body: init.body, signal: init.signal });
      if (res.status !== 401 && res.status !== 403) return res;
      pass = null;
    }
    return null;
  };
  const goLive = async (input, init, url, method) => {
    if (!live || refused || method !== 'GET') return null;
    try {
      if (isProxy(url)) {
        if (!openRead(url)) return null;
        const res = await withPass(url, init, method);
        if (res?.ok) return res;
        // (refused twice: the recording; a read that failed: this one's recording)
        if (!res) giveUp();
        return null;
      }
      if (url.protocol !== 'https:') return null;
      const res = await realFetch(input, init);
      return res.ok ? res : null;
    } catch {
      return null;
    }
  };
  if (live) passNow();

  // ---- Not recorded: the real app's answer ----
  // A file this copy doesn't hold: the live app's (its data through the
  // kit's own pack reader, as the app reads its site; the demo copy keeps
  // only the files its recording read).
  const demoRoot = new URL('../', here).pathname;
  const readers = new Map();
  // (the files each copy holds, as its build listed them: _demo/<slug>.files.json; none listed, asked as before)
  const lists = new Map();
  const notHeld = async url => {
    const rel = url.pathname.startsWith(demoRoot) ? url.pathname.slice(demoRoot.length) : '';
    const repo = rel.match(/^(Orbit-[A-Za-z]+)\/data\//)?.[1];
    if (!repo || repo === 'Orbit-Core') return false;
    if (!lists.has(repo))
      lists.set(
        repo,
        realFetch(new URL(`${repo.slice(6).toLowerCase()}.files.json`, here).href)
          .then(r => (r.ok ? r.json() : null))
          .then(a => (Array.isArray(a) ? new Set(a) : null))
          .catch(() => null)
      );
    const held = await lists.get(repo);
    return Boolean(held) && !held.has(rel);
  };
  // (`raw`: the file itself, as the app's own reader asks it: Law's pack list and packs)
  const liveFile = async (url, raw = false) => {
    const m = url.pathname.startsWith(demoRoot) && url.pathname.slice(demoRoot.length).match(/^(Orbit-[A-Za-z]+)\/(.+)$/);
    if (!m) return null;
    const base = `${LIVE.site}${m[1] === 'Orbit-Core' ? m[1] : m[1].slice(6).toLowerCase()}/`;
    try {
      const d = !raw && m[2].match(/^data\/(.+\.json)$/);
      if (d) {
        if (!readers.has(base))
          readers.set(
            base,
            import(new URL('../Orbit-Core/kit/data-pack.mjs', here).href).then(k =>
              k.packReader((p, o) => realFetch(`${base}data/${p}`, o?.fresh ? { cache: 'no-store' } : undefined).then(r => (r.status === 404 ? null : r.ok ? r.json() : Promise.reject(new Error(String(r.status))))))
            )
          );
        const j = await (await readers.get(base))(d[1]);
        return j == null ? null : new Response(JSON.stringify(j), { headers: { 'content-type': 'application/json' } });
      }
      const res = await realFetch(base + m[2] + url.search);
      return res.ok ? res : null;
    } catch {
      return null;
    }
  };
  const ownData = url => /^Orbit-(?!Core\/)[A-Za-z]+\/data\//.test(url.pathname.startsWith(demoRoot) ? url.pathname.slice(demoRoot.length) : '');
  // A call to the proxy the recording doesn't hold: out with a showcase pass
  // (the reads it opens, and the AI), past its limits the answer it gives
  // (a 429 the app shows as it would its own day's cap).
  const liveCall = async (url, init, method) => {
    if (!isProxy(url) || !(method === 'GET' ? openRead(url) : method === 'POST' && openAsk(url))) return null;
    try {
      return await withPass(url, init, method);
    } catch {
      return null;
    }
  };

  window.fetch = async (input, init = {}) => {
    const url = new URL(typeof input === 'string' || input instanceof URL ? String(input) : input.url, location.href);
    const method = String(init.method || (typeof input === 'object' && input.method) || 'GET').toUpperCase();
    if (url.origin === location.origin) {
      if (/\/version\.json$/.test(url.pathname)) {
        // The built demo's own (the app's and the kit's, as their deploys write
        // them: nothing newer, so nothing reloads); an unbuilt copy's made up.
        const own = await realFetch(input, init).catch(() => null);
        if (own?.ok) return own;
        const kit = /\/Orbit-Core\/kit\//.test(url.pathname);
        const v = kit ? 'local' : document.querySelector('meta[name="build-version"]')?.content || 'dev';
        return new Response(JSON.stringify({ version: v }), { headers: { 'content-type': 'application/json' } });
      }
      // Live: the app's own data as its live site has it now (Law's laws and bills of
      // today, Jay 12-14: "always real data"); this copy's when that fails.
      if (method === 'GET' && live && !refused && ownData(url)) {
        const got = await liveFile(url, true);
        if (got) return got;
      }
      // (a file the build's list says this copy doesn't hold: straight to the live app's)
      if (method === 'GET' && (await notHeld(url))) {
        const got = await liveFile(url);
        if (got) return got;
      }
      const own = await realFetch(input, init);
      if (own.status !== 404 || method !== 'GET') return own;
      return (await liveFile(url)) || own;
    }
    const fresh = await goLive(input, init, url, method);
    if (fresh) return fresh;
    // The proxy's reads, one by one, however the app batches them this time:
    // a batch is answered a line each ({ i, s, b }); one not kept answers 504,
    // and the app asks for it alone, as it does with the real proxy.
    if (/\/sports-proxy$/.test(url.pathname) && method === 'GET') {
      const one = u => (D.items?.[u] ? realFetch(new URL(D.items[u], here).href).then(r => r.text()) : null);
      if (url.searchParams.has('batch')) {
        const lines = await Promise.all(url.searchParams.getAll('u').map(async (u, i) => {
          const b = await one(u);
          return b ? `{"i":${i},"s":200,"b":${b}}` : `{"i":${i},"s":504}`;
        }));
        return new Response(`${lines.join('\n')}\n`, { headers: { 'content-type': 'application/json' } });
      }
      const target = url.searchParams.get('url');
      const trim = url.searchParams.get('trim');
      const b = target && (await one(trim ? `${trim}!${target}` : target));
      if (b) return new Response(b, { headers: { 'content-type': 'application/json' } });
    }
    if (D.liveMap && /^maps\.(googleapis|gstatic)\.com$/.test(url.hostname)) return realFetch(input, init);
    const body = typeof init.body === 'string' ? init.body : '';
    const k = `${method} ${clean(url.href)}`;
    const hit = byKey.get(`${k}\n${body}`) || byUrl.get(k);
    if (hit && D.liveMap && /\/transit\/config$/.test(url.pathname)) return withMap(hit);
    if (hit) return answer(hit);
    const out = await liveCall(url, init, method);
    if (out) return out;
    console.warn('[demo] not recorded:', method, url.href);
    return new Response('{}', { status: 503, headers: { 'content-type': 'application/json' } });
  };
  define(navigator, 'sendBeacon', () => true);

  // ---- Outside pictures, scripts and stylesheets from the kept copies ----
  const pics = new Map(Object.entries(D.pics || {}));
  const kept = u => {
    if (typeof u !== 'string' || !/^https?:/.test(u)) return u;
    const f = pics.get(u);
    return f ? new URL(f, here).href : u;
  };
  // (and outside scripts and stylesheets an app adds, like Transit's map library)
  const swap = (proto, prop) => {
    const d = Object.getOwnPropertyDescriptor(proto, prop);
    Object.defineProperty(proto, prop, { configurable: true, get() { return d.get.call(this); }, set(v) { d.set.call(this, kept(v)); } });
  };
  swap(HTMLImageElement.prototype, 'src');
  swap(HTMLScriptElement.prototype, 'src');
  swap(HTMLLinkElement.prototype, 'href');
  const setAttr = Element.prototype.setAttribute;
  const linked = (el, name) => (el instanceof HTMLImageElement || el instanceof HTMLScriptElement ? name === 'src' : el instanceof HTMLLinkElement && name === 'href');
  Element.prototype.setAttribute = function (name, value) {
    return setAttr.call(this, name, linked(this, String(name).toLowerCase()) ? kept(value) : value);
  };
  new MutationObserver(list => {
    for (const m of list) for (const n of m.addedNodes) if (n.nodeType === 1) for (const img of n.tagName === 'IMG' ? [n] : n.querySelectorAll?.('img') || []) { const a = img.getAttribute('src'); const b = kept(a); if (b !== a) setAttr.call(img, 'src', b); }
  }).observe(document.documentElement, { childList: true, subtree: true });
})();
