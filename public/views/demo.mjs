// The demo player: an app running for real (its frozen copy in demo/) on
// today's data (shim.js `live`, Jay 12-14: "always real data"; with the proxy out
// of reach, 再試一次 or 免費開始用 over it, never a recording), and its guided tour.
// On a phone the app fills the screen as itself, under a slim, quiet bar
// (close, the app's name, start over), and the tour is a small coach mark:
// a bubble that points at what to tap, in the app's own colour, gone the
// moment it's tapped. While the tour runs, only the step's target answers a
// tap (Jay 2026-11-14: a tap on another tab broke the tour); scrolling stays
// free, and 結束 or the tour's end frees the whole app.
// On a computer the app sits in a device's frame with the tour beside it: a
// phone, a tablet or a computer, picked in the head (Jay 2026-11-14), the
// app laid out for that screen as it is on one.
// The browser's back closes the demo once the app has nothing left to go
// back to.
import { h, t, ico, appImg, en, reduced, framed } from '../shell.mjs';
import { DOMAIN } from '#kit/domain.mjs';
import { DEMOS, TOURS } from '../lib/demos.mjs';

// Where a new person makes a pass at once (main.mjs's 免費開始用).
const JOIN = `https://orbit.${DOMAIN}/app/?join`;

// The screens a computer can show the app on (a phone shows it on itself).
const DEVICES = {
  phone: { w: 390, h: 844, short: 667, label: ['手機', 'Phone'], icon: 'phone' },
  tablet: { w: 820, h: 1180, short: 1180, label: ['平板', 'Tablet'], icon: 'tablet' },
  computer: { w: 1280, h: 800, short: 800, label: ['電腦', 'Computer'], icon: 'computer' }
};
let device = 'phone';
const svg = d => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
const DEV_ICONS = {
  phone: svg('<rect x="7" y="2.5" width="10" height="19" rx="2.5"/><path d="M11 18.5h2"/>'),
  tablet: svg('<rect x="4.5" y="2.5" width="15" height="19" rx="2.5"/><path d="M11 18.5h2"/>'),
  computer: svg('<rect x="2.5" y="4" width="19" height="12.5" rx="2"/><path d="M8.5 20h7M12 16.5V20"/>')
};
let open = null;
const LOST_MS = 6000; // a step's target this long not on screen: the bubble and 下一步 on a phone
const QUIET_MS = 1500; // the reader's hands this long still: a target they scrolled away or under a bar is brought back

export const hasDemo = id => Boolean(DEMOS[id]);

export function openDemo(app, title) {
  open?.close();
  const demo = DEMOS[app.id];
  const TOUR = TOURS[app.id] || [];
  // (no showcase pass came: the proxy out of reach. Never a recording in its place.)
  let full_up = false;
  const tour = TOUR;
  const src = `./demo/${demo.repo}/?lang=${en ? 'en' : 'zh'}`;
  const full = !framed();
  let frame = null;
  let at = -1;
  let ahead = true; // (the last step change went forward: only then is a step already done passed over)
  let passed = 0; // (steps passed over, out of the count)
  let ring = null;
  let watch = 0;
  let unhook = null;
  let accent = '';
  let fade = 0;
  let moving = false; // (the step's tap is in, its next step on the way)
  let unhands = null; // (stops noticing the reader's own touches and scrolls, the step's)
  let felt = null; // (tells the step the reader touched the app)

  const body = h('div', { class: 'sc-player-body' });
  const stage = h('div', { class: 'sc-player-stage' });
  const screen = h('div', { class: 'sc-player-screen' });
  if (full) stage.append(screen);
  else stage.append(h('div', { class: 'sc-player-phone' }, [screen]));
  const shell = stage.firstChild;

  // A phone: the coach mark. A computer: the card beside the phone.
  const say = h('p', { class: full ? 'sc-coach-say' : 'sc-player-say', 'aria-live': 'polite' });
  const n = h('span', { class: full ? 'sc-coach-n' : 'sc-player-n' });
  // (結束, not 略過: it ends the tour, not the step, Jay 11-20)
  const skip = h('button', { class: 'sc-coach-skip', type: 'button', onclick: () => finish() }, [t(['結束', 'End'])]);
  const next = h('button', { class: full ? 'sc-coach-next' : 'sc-btn sc-btn-main', type: 'button' }); // (its onclick is set by each step)
  const back = h('button', { class: 'sc-btn sc-icon sc-player-back', type: 'button', 'aria-label': t(['上一步', 'Back']), onclick: () => step(at - 1) }, [ico('chevron')]);
  // (each holds the same pieces, so only the one in use is made)
  const coach = full ? h('div', { class: 'sc-coach', hidden: true }, [say, h('div', { class: 'sc-coach-foot' }, [n, h('span', { class: 'sc-coach-acts' }, [skip, next])]), h('span', { class: 'sc-coach-tip', 'aria-hidden': 'true' })]) : h('div', { hidden: true });
  const card = full ? null : h('div', { class: 'sc-player-card' }, [n, say, h('div', { class: 'sc-player-btns' }, [back, next])]);

  const close = () => {
    cancelAnimationFrame(watch);
    clearTimeout(fade);
    unhook?.();
    box.classList.remove('in');
    document.documentElement.classList.remove('sc-playing');
    setTimeout(() => box.remove(), reduced() ? 0 : 220);
    sized.disconnect();
    removeEventListener('keydown', key);
    removeEventListener('message', heard);
    removeEventListener('popstate', popped);
    // the entry the demo added stays as an ordinary one: back from here is a no-op
    if (history.state?.scDemo) history.replaceState(null, '', location.href);
    open = null;
  };
  const key = e => e.key === 'Escape' && close();
  // The phone's back gesture: the app goes back inside itself first; once
  // there is nothing left, back leaves the demo.
  const popped = () => open && close();
  // (A phone's slim head has room for a short line beside ↻: the long one was cut with … at 320, 11-12.)
  const L = (long, short) => t(full ? short : long);
  const label = h('small', { text: demo.sample ? L(['試玩 · 範例資料，什麼都不會存', 'Demo · sample data, nothing kept'], ['範例資料，不會存', 'Sample data, not kept']) : L(['試玩 · 今天的真實資料，什麼都不會存', 'Demo · today’s real data, nothing kept'], ['今天的真實資料', 'Today’s real data']) });
  // (the sandbox says whether today's data came. No cap on visitors (Jay 12-14: "No need to limit
  // it cause we already allow account creation"), so none came only when the proxy can't be
  // reached: 再試一次, or the real app, free; never a recording in its place.)
  const heard = e => {
    if (e.source !== frame?.contentWindow || e.data?.scDemo !== 'live' || e.data.ok || full_up) return;
    full_up = true;
    label.textContent = L(['試玩 · 現在連不上', 'Demo · can’t connect now'], ['現在連不上', 'Can’t connect']);
    cancelAnimationFrame(watch);
    unhook?.();
    coach.hidden = true;
    if (ring) ring.hidden = true;
    if (card) card.hidden = true;
    stage.append(
      h('div', { class: 'sc-player-out', role: 'alert' }, [
        h('strong', { text: t(['現在連不上今天的資料', 'Can’t reach today’s data']) }),
        h('p', { text: t(['等一下再試，或免費建立 Orbit Pass 用真的 App。', 'Try again soon, or make a free Orbit Pass and use the real app.']) }),
        h('a', { class: 'sc-cta', href: JOIN, target: '_blank', rel: 'noopener' }, [t(['免費開始用', 'Start free'])]),
        h('button', { class: 'q-more sc-player-retry', type: 'button', onclick: () => ((full_up = false), box.querySelector('.sc-player-out')?.remove(), card && (card.hidden = false), load()) }, [t(['再試一次', 'Try again'])])
      ])
    );
  };
  addEventListener('message', heard);
  // (a computer: which screen the app is shown on)
  const sizes = full
    ? null
    : h(
        'div',
        { class: 'sc-player-sizes', role: 'group', 'aria-label': t(['螢幕大小', 'Screen size']) },
        Object.entries(DEVICES).map(([id, d]) =>
          h('button', { type: 'button', 'data-device': id, 'aria-pressed': String(id === device), onclick: () => pick(id) }, [h('span', { class: 'sc-dev-ico', 'aria-hidden': 'true', html: DEV_ICONS[id] }), h('span', { text: t(d.label) })])
        )
      );
  function pick(id) {
    if (id === device) return;
    device = id;
    for (const b of sizes.children) b.setAttribute('aria-pressed', String(b.dataset.device === id));
    load();
  }
  const head = full
    ? h('header', { class: 'sc-player-head slim' }, [
        h('button', { class: 'sc-player-x', type: 'button', 'aria-label': t(['結束試玩', 'Close the demo']), onclick: close }, [ico('x')]),
        h('div', { class: 'sc-player-name' }, [h('strong', { text: title }), label]),
        h('button', { class: 'sc-player-x', type: 'button', 'aria-label': t(['從頭開始', 'Start over']), onclick: () => load() }, [ico('history')])
      ])
    : h('header', { class: 'sc-player-head' }, [
        appImg(app.brand, 34),
        h('div', {}, [h('strong', { text: title }), label]),
        sizes,
        h('button', { class: 'sc-btn', type: 'button', 'aria-label': t(['重來', 'Restart']), onclick: () => load() }, [ico('history'), h('span', { class: 'sc-player-again', text: t(['重來', 'Restart']) })]),
        h('button', { class: 'sc-btn sc-icon', type: 'button', 'aria-label': t(['關閉', 'Close']), onclick: close }, [ico('x')])
      ]);
  const freeSay = h('p', { class: 'sc-player-say', text: t(['自由點點看：每個按鈕都是真的。', 'Tap around: every button is real.']) });
  const freeCard = h('div', { class: 'sc-player-card' }, [freeSay]);
  const box = h('div', { class: `sc-player${full ? ' full' : ''}`, role: 'dialog', 'aria-modal': 'true', 'aria-label': t(['試玩', 'Try it']) }, [
    head,
    (body.append(...(full ? [stage] : [stage, tour.length ? card : freeCard])), body)
  ]);
  if (full) stage.append(coach);

  // A computer: the app at a phone's width (390), scaled up to fill the
  // window's height, as big as a real phone or bigger; on a short window the
  // phone gets shorter (down to an iPhone SE's 667) before its text gets
  // smaller. The phone and the tour card sit side by side, centred together.
  // A phone: the app at the screen's own size.
  function fit() {
    if (!frame) return;
    if (full) {
      const room = stage.getBoundingClientRect();
      Object.assign(screen.style, { width: `${room.width}px`, height: `${room.height}px` });
      Object.assign(frame.style, { width: `${room.width}px`, height: `${room.height}px`, transform: 'none' });
      return;
    }
    const cs = getComputedStyle(body);
    const px = k => parseFloat(cs[k]) || 0;
    // (less the phone's 6 px rim on each side, and the card and the gap beside it)
    const { w: W, h: H, short: SHORT } = DEVICES[device];
    shell.dataset.device = device;
    const rim = { phone: 12, tablet: 20, computer: 16 }[device] + 8;
    const tall = body.clientHeight - px('paddingTop') - px('paddingBottom') - rim;
    const across = Math.min(body.clientWidth, document.documentElement.clientWidth) - px('paddingLeft') - px('paddingRight') - (body.children[1]?.offsetWidth || 0) - px('columnGap') - rim;
    const k = Math.min(across / W, device === 'phone' ? 1.3 : 1, Math.max(tall / H, Math.min(1, tall / SHORT)));
    const high = Math.min(H, Math.max(SHORT, tall / k));
    screen.style.width = `${W * k}px`;
    screen.style.height = `${high * k}px`;
    Object.assign(frame.style, { width: `${W}px`, height: `${high}px`, transform: `scale(${k})` });
  }

  function load() {
    unhook?.();
    cancelAnimationFrame(watch);
    clearTimeout(fade);
    coach.hidden = true;
    const d = full ? DEVICES.phone : DEVICES[device];
    frame = h('iframe', { class: 'sc-player-frame', src: `${src}&live`, title, width: String(d.w), height: String(d.h), loading: 'eager' });
    screen.replaceChildren(frame);
    fit();
    frame.addEventListener('load', () => {
      const doc = frame.contentDocument;
      if (!doc) return;
      // A tap on the step's target moves the tour on (never on its loading placeholder: tapping
      // a grey card does nothing in the app, and the next step would wait for a page never opened).
      const onTap = e => {
        const s = tour[at];
        const hit = s?.tap ? e.target.closest?.(s.tap) : null;
        if (s?.tap && !moving && hit && !real(hit)) return;
        if (s?.tap && !moving && hit) {
          moving = true;
          coach.hidden = true;
          if (ring) ring.hidden = true;
          cancelAnimationFrame(watch);
          const typing = s.type ? typeInto(e.target.closest(s.tap), s.type) : 0;
          setTimeout(() => step(at + 1), typing + (s.after || 350));
        }
      };
      // (a box to type in counts once it has the focus: a phone's tap there may never make a click)
      const onFocus = e => tour[at]?.type && onTap(e);
      // While the tour runs, a tap anywhere but the step's target is held back
      // (the app never hears it) and the step's ring and bubble nudge instead;
      // scrolling is the browser's own, so it stays free.
      const win = frame.contentWindow;
      // (Between a step's tap and the next step too, all but the rest of that tap: a tap elsewhere there broke the tour, 11-19.)
      // (A finger lifted on the target with no click after it, the target drawn again under the
      // finger: the tap is made again, once, so a tap never needs two; the app's guide alike, 11-20.)
      let pressed = null;
      const gate = e => {
        if (at < 0 || at >= tour.length) return;
        const s = tour[at];
        if (s?.tap && e.target.closest?.(s.tap)) {
          if (e.type === 'pointerdown') pressed = { x: e.clientX, y: e.clientY, clicked: false };
          else if (e.type === 'click' && pressed) pressed.clicked = true;
          else if (e.type === 'pointerup' && pressed && !moving && Math.hypot(e.clientX - pressed.x, e.clientY - pressed.y) < 12) {
            const p = pressed;
            const was = at;
            setTimeout(() => {
              if (p.clicked || at !== was || moving || frame?.contentDocument !== doc) return;
              const el = doc.elementFromPoint(p.x, p.y)?.closest?.(s.tap);
              if (el && real(el)) el.click();
            }, 450);
          }
          return;
        }
        if (e.type === 'touchstart' || e.type === 'pointerdown') felt?.();
        e.stopPropagation();
        if (e.type === 'click' || e.type === 'mousedown') e.preventDefault();
        if (e.type === 'click') nudge();
      };
      // (The moves of a drag too: an app's drag code that heard them without their start could take
      // the next real tap for a drag's end and drop its click.)
      const GATED = ['pointerdown', 'pointermove', 'pointerup', 'mousedown', 'mousemove', 'mouseup', 'touchstart', 'touchmove', 'touchend', 'click', 'dblclick', 'contextmenu'];
      for (const ev of GATED) win.addEventListener(ev, gate, true);
      doc.addEventListener('click', onTap, true);
      doc.addEventListener('focusin', onFocus, true);
      unhook = () => (GATED.forEach(ev => win.removeEventListener(ev, gate, true)), doc.removeEventListener('click', onTap, true), doc.removeEventListener('focusin', onFocus, true));
      ring = null;
      // the app's own colour (its styles are in by its load), and the first step at once
      // (Jay 12-14: the ring came late; the tour's words show while its target loads)
      accent = getComputedStyle(doc.body).getPropertyValue('--q-accent').trim() || getComputedStyle(doc.documentElement).getPropertyValue('--q-accent').trim();
      if (accent) box.style.setProperty('--app', accent);
      step(tour.length ? 0 : -1);
    });
  }

  // A step with words to type (`type`): once its box is tapped, the words go
  // in one letter at a time, as if typed (the app hears them once, whole, as
  // recorded); returns how long that takes.
  function typeInto(el, text) {
    const box = el?.matches?.('input, textarea') ? el : el?.querySelector?.('input, textarea');
    if (!box) return 0;
    const win = frame.contentWindow;
    const set = Object.getOwnPropertyDescriptor(win.HTMLInputElement.prototype, 'value').set;
    [...text].forEach((c, i) =>
      setTimeout(() => {
        set.call(box, box.value + c);
        if (i === text.length - 1) box.dispatchEvent(new win.Event('input', { bubbles: true }));
      }, 250 + i * 160)
    );
    return 250 + text.length * 160;
  }

  // A tap held back: the ring and the words say where to tap instead.
  function nudge() {
    if (reduced()) return;
    const pulse = [{ transform: 'scale(1)' }, { transform: 'scale(1.04)' }, { transform: 'scale(1)' }];
    if (ring && !ring.hidden) ring.animate?.(pulse, { duration: 360, easing: 'ease-out' });
    const words = full ? coach : card;
    if (words && !words.hidden) words.animate?.([{ transform: 'translateX(0)' }, { transform: 'translateX(-5px)' }, { transform: 'translateX(5px)' }, { transform: 'translateX(0)' }], { duration: 300, easing: 'ease-out' });
  }

  // The bubble beside the target, its tip pointing at it; above the target
  // when it's low on the screen, below when it's high; no target, it sits low.
  function place(r) {
    if (!full) return;
    const room = stage.getBoundingClientRect();
    const bw = coach.offsetWidth;
    const bh = coach.offsetHeight;
    const gap = 14;
    if (!r) {
      coach.classList.remove('up', 'down');
      Object.assign(coach.style, { left: `${(room.width - bw) / 2}px`, top: `${room.height - bh - 96}px` });
      return;
    }
    const cx = r.left + r.width / 2;
    const above = r.top + r.height / 2 > room.height / 2;
    let top = above ? r.top - 4 - gap - bh : r.bottom + 4 + gap;
    top = Math.max(8, Math.min(room.height - bh - 8, top));
    const left = Math.max(12, Math.min(room.width - bw - 12, cx - bw / 2));
    coach.classList.toggle('up', above);
    coach.classList.toggle('down', !above);
    Object.assign(coach.style, { left: `${left}px`, top: `${top}px` });
    coach.style.setProperty('--tip', `${Math.max(18, Math.min(bw - 18, cx - left))}px`);
  }

  // The app's boot cover (the kit's boot.js .q-boot) still over the page.
  const booting = doc => [...doc.querySelectorAll('.q-boot')].some(b => b.getClientRects().length && getComputedStyle(b).visibility !== 'hidden' && Number(getComputedStyle(b).opacity) > 0.1);
  // Whether what's at the target's middle is something else laid over it (the ring itself lets taps through).
  // (A target still a loading placeholder, the kit's .q-skel, isn't the thing yet.)
  const real = el => !el.closest('.q-skel');

  function hidden(el, r) {
    const top = frame.contentDocument.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
    // (nothing there: its middle is just past the screen's edge, half of it showing: 11-19, Weather's rain card)
    return !top || (top !== el && !el.contains(top) && !top.contains(el));
  }
  // The ring around the step's target, inside the app, kept on it while it moves.
  function track() {
    cancelAnimationFrame(watch);
    const s = tour[at];
    const doc = frame?.contentDocument;
    if (!doc) return;
    if (!s?.tap) {
      if (ring) ring.hidden = true;
      return place(null);
    }
    const c = accent || '#5e5ce6';
    if (!ring || !ring.isConnected) {
      ring = doc.createElement('div');
      ring.className = 'sc-demo-ring';
      ring.hidden = true;
      ring.setAttribute('style', `position:fixed;z-index:2147483647;pointer-events:none;border-radius:14px;box-shadow:0 0 0 2.5px ${c},0 0 0 8px color-mix(in srgb, ${c} 22%, transparent);transition:width .25s ease,height .25s ease;`);
      ring.animate?.([{ opacity: 1 }, { opacity: 0.7 }, { opacity: 1 }], { duration: 2400, iterations: Infinity });
      doc.body.append(ring);
    }
    // Light on the app: the target is looked up again only once it's gone,
    // the ring moved only when the target has, and a target off screen (or
    // under something) is brought into view, looked at again every 0.7 s
    // (the app may still be laying out), but not while the reader touches or
    // scrolls the app: never pulled back while they scroll, and brought back
    // once they've stopped a moment (11-19: scrolled with the ring on a
    // station chip under Beats' floating tab bar, the tap hit the tab).
    let el = null;
    let last = '';
    let shown = false;
    let brought = 0;
    let touched = 0; // (the reader's hands last: a touch, or a scroll still moving from one)
    let hand = 0; // (their finger, wheel or key last)
    // (When the target went: its sheet closed some other way moves the tour on; anything
    // else, after a while, shows the bubble with 下一步 on a phone, so it's never stuck.)
    let missing = performance.now();
    let seen = false; // (the target was on screen once this step)
    unhands?.();
    const hands = () => (hand = touched = performance.now());
    felt = hands;
    // (a scroll still moving after the finger is gone counts as theirs: not one the tour began,
    // nor one the app makes by itself, a playing song's row)
    // (only from a finger in the last 3 s: else an app nudging its own scroll kept the tour waiting for good)
    const rolls = () => performance.now() - hand < 3000 && performance.now() - brought > 1000 && (touched = performance.now());
    const opts = { capture: true, passive: true };
    for (const ev of ['pointerdown', 'wheel', 'touchstart', 'keydown']) doc.addEventListener(ev, hands, opts);
    doc.addEventListener('scroll', rolls, opts);
    unhands = () => (['pointerdown', 'wheel', 'touchstart', 'keydown'].forEach(ev => doc.removeEventListener(ev, hands, opts)), doc.removeEventListener('scroll', rolls, opts));
    const loop = () => {
      // (The app still under the kit's boot cover: its target may be drawn beneath it already,
      // and a ring there pointed at the loading screen, 12-14. Words low until it's up.)
      if (booting(doc)) {
        if (shown) (shown = false), (ring.hidden = true), full && place(null);
        missing = performance.now();
        watch = requestAnimationFrame(loop);
        return;
      }
      if (!el?.isConnected || !el.getClientRects().length) el = [...doc.querySelectorAll(s.tap)].find(x => x.getClientRects().length && real(x)) || null;
      // (Already as the step asks, 台股 already chosen: never asked for, on to the next, Jay 11-20.)
      if (el && !seen && !moving && ahead && el.closest('[aria-selected="true"], [aria-pressed="true"], [aria-current]:not([aria-current="false"])')) return (passed++, step(at + 1));
      if (el) missing = 0;
      else if (!moving) {
        const now = performance.now();
        missing ||= now;
        // (A step there only some of the year, F1's 已結束 switch once the season's over: passed by.)
        if (s.optional && !seen && now - missing > 1500) return step(at + 1);
        const closed = seen && /^(dialog\[open\] )?\.q-close$/.test(s.tap) && !doc.querySelector('dialog[open]');
        if (closed && now - missing > 1200) return step(at + 1);
        if (full && now - missing > LOST_MS && next.hidden) {
          coach.hidden = false;
          next.hidden = false;
          place(null);
        }
      }
      if (el) {
        // A sheet sits in the top layer, over anything in the page: the ring goes in with it.
        const home = el.closest('dialog[open], [popover]') || doc.body;
        if (ring.parentNode !== home) (home.append(ring), (last = ''));
        const r = el.getBoundingClientRect();
        const at = `${r.left}|${r.top}|${r.width}|${r.height}`;
        // (and wherever the ring isn't on it: what holds it can still be sliding in, a page's
        // entrance, and a ring measured then sat 2,000 px off, 12-14: "the frame comes out late")
        const o = ring.hidden ? null : ring.getBoundingClientRect();
        const off = o && (Math.abs(o.left - (r.left - 4)) > 1 || Math.abs(o.top - (r.top - 4)) > 1);
        if (at !== last || !shown || off) {
          last = at;
          shown = true;
          // Where the ring lands depends on what holds it (a sliding sheet moves
          // its own origin): measured, then put right on the target.
          ring.hidden = false;
          const o = ring.getBoundingClientRect();
          const x = parseFloat(ring.style.left) || 0;
          const y = parseFloat(ring.style.top) || 0;
          Object.assign(ring.style, { left: `${x + r.left - 4 - o.left}px`, top: `${y + r.top - 4 - o.top}px`, width: `${r.width + 8}px`, height: `${r.height + 8}px` });
          seen = true;
          if (full) {
            coach.hidden = false;
            next.hidden = true;
            place(r);
          }
        }
        // (Off screen, off the side of a row that scrolls, or under something of the app's own such as
        // its floating tab bar: a tap on the ring would miss it, so the target is brought to the middle.)
        const now = performance.now();
        if (now - touched > QUIET_MS && now - brought > 700) {
          const win = frame.contentWindow;
          const cx = r.left + r.width / 2;
          const cy = r.top + r.height / 2;
          if (cx < 0 || cx > win.innerWidth || cy < 0 || cy > win.innerHeight || hidden(el, r)) el.scrollIntoView({ block: 'center', inline: 'center', behavior: brought ? 'auto' : 'smooth' });
          brought = now;
        }
      } else if (shown) {
        shown = false;
        ring.hidden = true;
        if (full) (coach.hidden = true), (next.hidden = true);
      }
      watch = requestAnimationFrame(loop);
    };
    loop();
  }

  // The tour's end: a phone says so for a moment and gets out of the way.
  function finish() {
    at = tour.length;
    cancelAnimationFrame(watch);
    if (ring) ring.hidden = true;
    if (!full) return step(tour.length);
    say.textContent = t(['好了，自由點點看。', 'That’s it. Tap around.']);
    n.textContent = '';
    skip.hidden = true;
    next.hidden = true;
    coach.hidden = false;
    coach.classList.add('done');
    place(null);
    clearTimeout(fade);
    fade = setTimeout(() => (coach.hidden = true), 2200);
  }

  function step(i) {
    moving = false;
    if (i <= 0) passed = 0;
    ahead = i > at;
    at = Math.max(-1, Math.min(i, tour.length));
    back.disabled = at <= 0;
    coach.classList.remove('done');
    if (at >= tour.length || at < 0) {
      if (full) return tour.length && at >= 0 ? finish() : (coach.hidden = true);
      n.textContent = tour.length ? t(['導覽結束', 'Tour done']) : '';
      say.textContent = t(['接下來自由點點看：每個按鈕都是真的。', 'Now tap around: every button is real.']);
      next.replaceChildren(t(['再看一次導覽', 'Tour again']));
      next.onclick = () => load();
      cancelAnimationFrame(watch);
      if (ring) ring.hidden = true;
      return;
    }
    const s = tour[at];
    const k = at + 1 - passed;
    const of = tour.length - passed;
    n.textContent = full ? `${k}/${of}` : t([`第 ${k} 步，共 ${of} 步`, `Step ${k} of ${of}`]);
    say.textContent = t(s.say);
    skip.hidden = false;
    if (full) {
      // Every step is a tap: its words show at once, low on the screen, and move beside the
      // ring once its target is there (Jay 12-14: the ring came late, the words alone confused);
      // 下一步 only for a target long lost.
      next.hidden = true;
      next.replaceChildren(t(['下一步', 'Next']));
      coach.hidden = false;
      place(null);
    } else next.replaceChildren(t(s.tap ? ['跳過', 'Skip'] : ['下一步', 'Next']), ico('chevron'));
    next.onclick = () => step(at + 1);
    track();
  }

  document.body.append(box);
  document.documentElement.classList.add('sc-playing');
  requestAnimationFrame(() => box.classList.add('in'));
  const sized = new ResizeObserver(fit);
  sized.observe(full ? stage : body);
  addEventListener('keydown', key);
  history.pushState({ scDemo: true }, '', location.href);
  addEventListener('popstate', popped);
  load();
  open = { close };
}
