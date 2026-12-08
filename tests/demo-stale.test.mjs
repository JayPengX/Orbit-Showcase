// The demos catch up by themselves (Jay 11-21: "make sure demo catch up the newest
// version"): the deploy looks every hour and records again only when an app's main
// or the kit is newer than what the live demos were recorded from.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { stale } from '../scripts/demo/stale.mjs';
import { DEMOS } from '../scripts/demo/apps.mjs';

const heads = Object.fromEntries([...Object.keys(DEMOS).map(id => [id, `${id}-sha`]), ['kit', 'kit-sha']]);
const mainOf = repo => `${Object.entries(DEMOS).find(([, d]) => d.repo === repo)[0]}-sha`;

test('nothing newer: no recording; an app or the kit newer, or the list unreadable: recorded again', async () => {
  assert.deepEqual(await stale({ live: heads, mainOf, kitNow: 'kit-sha' }), { go: false, why: [] });
  const app = await stale({ live: heads, mainOf: r => (r === 'Orbit-Money' ? 'money-new' : mainOf(r)), kitNow: 'kit-sha' });
  assert.equal(app.go, true);
  assert.match(app.why.join(), /money/);
  assert.equal((await stale({ live: heads, mainOf, kitNow: 'kit-new' })).go, true);
  assert.equal((await stale({ live: { ...heads, sports: undefined }, mainOf, kitNow: 'kit-sha' })).go, true, 'a demo kept from git is recorded again');
  assert.equal((await stale({ live: heads, mainOf: () => { throw new Error('down'); }, kitNow: 'kit-sha' })).go, true, 'an app that can’t be read: recorded, never left behind');
});

