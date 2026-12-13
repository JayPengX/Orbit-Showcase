// The Money demo's made-up books open with nothing to move: from 12-12 they were still
// in the old categories, the app opened 分類更新了 over the page, every tap of the tour
// missed and no recording passed (Jay's alert mail, 12-14). Built as the deploy builds
// them, read with Money's own code.
import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

const repos = new URL('../..', import.meta.url).pathname;
const money = `${repos}/Orbit-Money/public/lib`;

test('the Money demo books: every entry in the current categories, nothing for 分類更新了 to show', async t => {
  if (!existsSync(money)) return t.skip('no Orbit-Money beside this repo');
  const payload = execFileSync('node', ['scripts/demo/money-books.mjs', repos, '2026-10-27T20:30:00+08:00'], { encoding: 'utf8' });
  const { decodeBooks, live } = await import(pathToFileURL(`${money}/books.mjs`).href);
  const { needsUpgrade, catOf, subOf, useCats } = await import(pathToFileURL(`${money}/cats.mjs`).href);
  const b = await decodeBooks(payload);
  useCats(b.cats || {});
  assert.equal(needsUpgrade(b), false, 'nothing to upgrade');
  const r = b.opt?.recat || {};
  assert.ok(!r.groups?.length && !r.loose?.length && !r.budgets?.length, `nothing moved: ${JSON.stringify(r)}`);
  for (const e of live(b.entries)) {
    assert.equal(catOf(e.cat)?.id, e.cat, `${e.note}: ${e.cat}`);
    if (e.sub) assert.ok(subOf(e.sub), `${e.note}: ${e.sub}`);
  }
  // The tour's 記一筆 picks 餐飲 › 飲料: still there.
  assert.ok(subOf('food:drink'));
});
