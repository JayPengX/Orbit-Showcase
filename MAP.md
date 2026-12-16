# Orbit Showcase: the map

Orbit explained for anyone, in what a page does better than a PDF: the structure, the numbers
and the apps themselves, running.
Jay's showcase of the Orbit project. Live at https://jaypengx.com/showcase/.
The hero keeps Orbit’s ring visible. Its ten icons open their guided demos directly, with focus and reduced-motion support.


Open to everyone: no Orbit Pass and no Add to Home Screen step. It works on phones and on
computers, either way up, in Safari and Chrome. The page lays itself out by its own width
(`.page` is a CSS container): one column on a phone upright, the wide arrangements from 560 px of
page (a phone on its side, a tablet, a computer).

## Rules

Jay's, dated (Taiwan day), newest wins; the family's are in Orbit-Core `docs/RULEBOOK.md`.

- 10-27 Open to all (no Pass, no Add to Home Screen step; an exception to the family) and a real desktop layout besides the phone one: its own bar along the top in place of the kit's rail (12-08: no side bar; the kit's computer gutter set to 0); pages lay out by the page's width (`@container page`, wide from 560 px), never the screen's. Check WebKit and Chromium on every screen.
- 10-27 Only structure, numbers and demos; plain everyday words for readers who know no tech (problem → idea → result; technical names only inside the 技術細節 fold); Chinese first, English second. The story of how it was made is kept privately for Jay, never in a repo.
- 10-27 Honest framing: Jay sets the direction, the standards and the judgement calls; Claude does the typing. Every number comes from git (`scripts/stats.mjs`), never estimated; "on GitHub since", never "began on".
- 10-27 No betting anywhere (`tests/content.test.mjs`).
- 10-30 Demos may run the real apps on live data, read-only behind a short showcase pass (`showcase.js`: from the showcase's address only, per-address and daily caps; 12-14 no cap on visitors, Jay: "No need to limit it cause we already allow account creation why should we limit it": only the AI's day and Transit's paid map share stay; the proxy out of reach, 再試一次 and a free pass over the demo, never a recording); full screen on phones, bug-free, small coach-mark tours. 12-07 Jay: "make showcase work exactly like the real app and give showcase daily limit of server request and AI request shared by all and prevent abuse": what a recording doesn't hold is the real app's (a file from the live app, a read or an AI ask, 問法律 too, out with the pass), within a day's reads and AI for everyone and AI per address (`showcase.js` `SHOW_DAY`); writes never leave the demo (`shim.js`, `tests/demo-unrecorded.test.mjs`).
- 11-04 One page read top to bottom; keep the demos and screenshots.
- 12-14 Jay: "make showcase always real data, no more recorded ones and make sure they all work": every demo opens on today's data (the player always asks `?live`, no 即時 to press; the app's own data files from its live site); the recording is only the copy the deploy walks to check each tour and what fills a read today's data didn't answer. Tours: every step a tap, never words to read and 下一步 ("sometimes it's just a text for you to read and you get confused"), at most seven steps, a few words each, nothing tied to a fixed day (`tests/content.test.mjs`); the words show at once, the ring once the app is up and always on its target ("the frame of the button come out late"; `tests/demo-player.test.mjs`).
- 12-14 Jay's friend: "too much text and he got bored". Few words a block: one line where there was a paragraph; the timeline one tap away.
- Content changes only when Jay says "catch up the showcase" (or asks for a change himself, as 12-14's less text); the deploy recounts the numbers and re-records the demos daily by itself.
- 11-14 A showcase of the Orbit project, never named a school or 自主學習 piece; no language switch (the browser's language picks it, as on the homepage and the Pass site).
- 11-14 It is Jay's representative piece: the design bar is high, still quick to scan for a professor with minutes. 問 Orbit is everywhere on the page (a pill along the bottom asking about what's on screen), lean on AI (asked only when sent, an answer kept on the device). Demos run in a phone, tablet or computer frame on a computer; while a guided tour runs only its step's target answers a tap, also between a tap and the next step (scrolling stays free); a tour is never stuck: its sheet closed some other way moves it on, a target long gone shows 下一步 (11-19).
- 11-17 What's impressive, never our plumbing. AI is shown as what it does for you, never as a cost rule ("AI only on a tap" is not a selling point). Screenshots and demos sell one clear point each.
- 12-08 For someone who has never heard of Orbit (Jay: the page "really isn't helpful" to them, "look ugly (doesn't even match the quality of orbit itself)", "the Chinese tone is weird"; replaces 11-18's professor-first claim). It answers in the order they ask: what Orbit is (Orbit's own ring, one line, 免費開始用 to orbit.jaypengx.com/app/?join), the ten apps (their posters, each to try), why use it, how to start (three steps; a QR code on a wide page), then how it was made in Jay's own voice (我, never "Jay 決定" about himself; the reader is 你). Natural Taiwanese Chinese written first, never translated; one point per block, the accent only on the one action, Orbit's own look (graphite cards, light big numbers); no claim of what the apps no longer do (the cross-app helps Jay cut 11-24, the last one, Weather's rain for Transit, 12-15). Mistakes told whole, short and factual. Still never names a school or 自主學習 piece.
- 12-15 Jay's own write-up of the work (his report and slides, given to the session, never committed) is on `#made`, in his words cut short: why each app exists (`NEEDS`), the loop of a day's work (`LOOP`, `LOOP_TIPS`), the four stretches by month over git's real changes (`PHASES`), the privacy mistake, and looking back (`LOOKING_BACK`; the share of code taken out again from git). Never his name, school, class, teacher, what he paid or the piece's framing. Each block rises in as it scrolls into view (`rise`); a button is at least 40 px, a 更多 row 44 (Jay: buttons "too small causing people to just miss or ignore it").

## One page, then one tap deeper

Built for someone who has never heard of Orbit (Jay 2026-12-08): one page read top to bottom,
nothing to figure out first; every way deeper one tap away.

| Where | What it shows | Code, data |
| --- | --- | --- |
| `#home` the top | What Orbit is in one line (ten apps for life in Taiwan, one account, free, no ads), Orbit's own mark with the ten circling it (the kit's `orbitRing`, the sign-in's), 免費開始用 (Orbit, making a pass at once: `?join`), 先試玩 (the apps), and who made it (to `#made`) | `views/main.mjs` `top` |
| `#apps` | The ten apps in the family's order, each its first poster (the README's own), its question and 試玩 (the real app at once); a row to swipe on a phone, two rows of five on a computer | `views/main.mjs` `apps`, `poster`; `views/demo.mjs`, `lib/demos.mjs`, `public/demo/` |
| `#why` | Why use it, four cards: one account for ten apps; your data unreadable even to us, the lock done for real in the page (PBKDF2-SHA256 600,000 rounds, AES-256-GCM, a sample pass, nothing sent); free and with no ads (three zeros); made for Taiwan | `views/main.mjs` `why`, `lockDemo` |
| `#start` | Three steps to start (open, add to the home screen, make a pass), 打開 Orbit, and on a wide page a QR code of Orbit's address (the kit's `qrSvg`, drawn once on screen); not a chapter in the bar, whose 免費開始用 is the way | `views/main.mjs` `start` |
| `#made` | In Jay's own words: who he is and how it went (no school named), three numbers from git (days, changes, tests); the need behind each app (`NEEDS`, each to its poster); how he works with the AI (`LOOP`, a light walking round four steps, and two tips); four stretches, each month's changes from git as a bar (`phases`); three of his calls, each question → what he did → what it became (`CALLS`, each opening its tree card); what got better, measured (the trip-planning wait felt: two bars over the measured times; then each before → after, the ones he raised carrying his day, two behind 再看; `SOLVED`, `race`); things he got wrong, each in a line with the rule it became (`MISTAKES`); three of his dated rules as written (`RULES`, each that app's MAP.md rule of that day; a row to swipe on a phone); looking back (`LOOKING_BACK`); day one to today, one tap away (`timeline`, `milestones`: each app's first day and Claude's, from git, his calls' days) | `views/main.mjs` `made`; `lib/tree-show.mjs` |
| `#more` | What else he made, every fact from that tool's own README: Apply-116 first and big (Jay 11-30; four screens of the live site on made-up scores, `shots/apply-116/`, retaken by hand), then Folder-Link and Per-User-Display | `views/main.mjs` `more`, `APPLY`, `TOOLS` |
| `#system` the end | 問 Orbit's box, the way to the whole system (`#how/map`), the small print | `views/main.mjs` `end`, `views/ask.mjs` |
| `#apps/<app>` | An app's page: its question, 試玩, its screens (swipe; the README's own posters, each URL stamped by `scripts/shot-versions.mjs` so no phone shows a kept old one), why it exists, its clever parts (the tree's leaves), day one beside today, the next app | `views/apps.mjs`, `lib/apps.mjs` |
| `#how`, `#how/<node>`, `#how/map[-<story>]` | The whole system: the structure tree (each card a small picture first, then problem → idea → result, technical names folded away) and the journeys (opening Orbit, one for every app, a fix) | `views/how.mjs`, `lib/tree.mjs`, `tree-apps.mjs`, `tree-show.mjs`, `stories.mjs` |

The frame (`app.mjs`): one bar along the top on every screen, with Orbit's mark, share, 免費開始用
(the page's one accent button besides the top's) and the page's three chapters (App, 特色, 怎麼做的;
lit as you scroll; on a phone the brand row scrolls away and the chapters stay; under 360 wide a
chapter's short name where it has one; on a computer its ends on the page's edges).
On an app's page or the system's, the bar's second row is the way back, where you are and 試玩.
A link to a chapter on the page scrolls there; back and forward return to where the reader was.
A browser too old for the page (no import maps: Safari before 16.4) reads a line saying so,
from a plain script in `index.html`; a page that didn't draw for any other reason (one of its
scripts failed, or 10 s with nothing more arriving: something this browser kept gone bad) forgets
what the site kept (storage, caches, the service worker) and loads again once a session, then
says so with 重新載入, never a blank page (Jay 12-14; `tests/too-old.test.mjs`). The apps' pages need import maps
too and have no such line: there that Safari still sees a blank page.

Jay's own homepage lives here too: `public/home/index.html`, one self-contained file (no kit,
no betting, open to all) that the `orbit-home` Worker serves at https://jaypengx.com/ (published to Cloudflare by `deploy/cf-site.mjs`).
Jay 12-08: "jaypengx.com is my site and everything I got, Orbit is the branding of my system". So: who
(the orbit, the name, 打開 Orbit and 大學選系, the numbers), then Orbit, the system (its ten apps, each
opening its own, and the Orbit Pass), then the tools beside Orbit (大學選系), then how it was made (the
numbers read live from `/showcase/data/stats.json`, the showcase, GitHub, hello@). The icons are
Orbit-Core's (`/Orbit-Core/brand/`, same site); everything else is in the file
(`tests/narrow.test.mjs`: it fits at 320). 大學選系 (the Apply-116 repo, not an Orbit app) is put at https://jaypengx.com/apply/
by the deploy, from its main (`.github/workflows/deploy.yml`; the hourly look deploys again when its
main moves on: `scripts/demo/stale.mjs`).

The views are `public/views/*.mjs`; `public/shell.mjs` holds what they share (language, icons, app titles, screenshot addresses, a card's problem → idea → result). The look is the kit's
(`Orbit-Core/kit`), with the showcase's own `public/showcase.css`.

## 問 Orbit

A reader's question about how Orbit was made (the AI plan, 2026-11-11), asked from anywhere
(2026-11-14): a pill along the bottom (`askDock`) names a question about what's on screen
(`setAskContext`: the chapter, an app's page, the system; every tree card ends on its own ask) and
opens the conversation in a sheet. On a short screen it waits until the first screen's numbers and
button have scrolled above it (11-17: it covered them on a 320 phone and one on its side). One AI call, `showcase-ask` (Orbit-Core
`ai-features.js`: Haiku, Luna next), on the showcase's own pass (`/showcase/pass`, as the demos
take theirs; 20 a day an address), drawn by the kit's `aiAnswer` (rows open the card). What it
reads (Jay 12-07: "how can I use the apps" got "not written in the books"; "make it super … smart,
like it knows every details"; 12-09: a few cards guessed from the question's words missed most
asks): the phone sends only the question, the reader's language and the cards on screen
(`at`); the Worker (Orbit-Core `showcase-know.js`) reads all of `data/know.json` once an hour
and gives the model the whole of it in that language, a prefix the model keeps an hour, so each
ask pays for the question alone. `scripts/know.mjs` builds it: `START` (what Orbit is and how to
begin, `lib/ask.mjs`, by hand from the apps' help and RULEBOOK), every tree card, the page's own
story (`lib/story.mjs`: how it was made, Jay's calls, fixes, mistakes, rules, tools), every app's
in-app help (Orbit-Core `kit/help.mjs`), each README's opening, FEATURES, Jay's dated rules (a rule or a feature in its whole sentences up
to 260 or 160 characters: all of it stays under Haiku's 100k-token price step) and the numbers
from git. Its numbers must be in what it read; the rows it names are tree cards.
Without the AI, `cardsAbout` lists the tree cards sharing the question's words. The showcase's AI
day for everyone and each address's (Orbit-Core `showcase.js` `SHOW_DAY`) holds it; past it the
line says so. An answer once given is kept on the device (localStorage `orbitShowcase.asked4`, 40
at most) and never asked again.

## Keeping it true

- **The demos are the apps as they are today.** The deploy (every push, and daily at 10:17 Taipei)
  records every demo again from each app's main and builds it the way the app's own deploy does
  (`scripts/demo/refresh.mjs` → `record.mjs --strict` → `build.mjs`: minified, hashed, the kit's
  files preloaded). A demo whose walk (`scripts/demo/walk.mjs`) fails (a step not there within 20 s, or a tour screen saying its data didn't come; a step marked `optional`, there only some of the year, is passed by in the walk and the player) keeps the copy the site serves now (each build lists a demo's files in `_demo/<id>.files.json`), else the one committed in `public/demo/`; every
  demo and their kit stay as live when the deploy runs outside 08:00–22:00 in Taiwan (before 08:00, Taiwan's date isn't
  UTC's, and a recording played in another time zone asks for other days). A demo's kit is addressed by its build, not
  file by file, so a copy kept from an older day still runs beside a rebuilt kit. Nobody catches the demos up by hand: every hour from 08:22 to 21:22 Taipei the proxy Worker starts the deploy
  with look=true (Orbit-Core `ops.js` `startShowcaseLook`; GitHub's own hourly timer ran 2 or 3 of 14 a day) and it looks
  (`scripts/demo/stale.mjs`) and records again once an app's main or the kit is newer than what the live demos were recorded
  from (`_demo/heads.json`, written by `refresh.mjs`; 11-21); a tour step that no
  longer matches the app (`lib/demos.mjs` `TOURS`) fails the app's own push first (`scripts/demo/check.mjs`, run by Orbit-Core `tools/push.sh`: the tour, then the app's guide, on the demo's recorded answers, nothing from the network; a step whose screen read what the recording lacks is "not checked", not gone), and shows as that demo's warning in the deploy, and `heads.json`'s
  `failing` keeps since when: a demo failing a whole day reaches Jay's alert mail (Orbit-Core `tools/free-watch.mjs`;
  Sports had failed unseen 11-26 to 11-30 after its first screen changed).
- **The numbers refresh by themselves.** The deploy runs on every push and daily at 10:17 Taipei.
  It clones every family repo and recounts commits, lines, tests and days with `scripts/stats.mjs`.
  Nothing in the pages is typed in.
- **Everything else changes only when Jay says "catch up the showcase".** At that point, update the
  data files above from the repos' own history, with real dates.
- Screenshots use public or sample data only, never anyone's own. The pre-GitHub versions were drawn from
  Jay's saved copies with a sample timetable.
- **The data sources and news outlets are counted too** (`scripts/stats.mjs` `countSources`: the kit's
  `sources.mjs` without the AI makers, the tools and the markets; `countOutlets`: `news-outlets.mjs`
  without the sports desks).
- **A before → after** on `#made` is a measurement around a change, written on its tree card
  (`lib/tree-show.mjs` `pairs`, with where it was measured in a comment); a new one goes on its card
  first.
- Nothing about betting appears anywhere. A test enforces it.

## Run it

```sh
npm test
TZ=Asia/Taipei node scripts/stats.mjs <folder with the family repos> > public/data/stats.json
```

To preview, serve a folder that holds `Orbit-Showcase -> public` and `Orbit-Core` side by side,
then open `/Orbit-Showcase/`.
