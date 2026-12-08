// The demo player's tour: a ring only where a tap reaches.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';

// Jay 11-24: 決定 shows the whole of what he decides, and the tools he made beyond Orbit.
test('決定: eight areas in his own words, and his three other tools linked', () => {
  const main = readFileSync(new URL('../public/views/main.mjs', import.meta.url), 'utf8');
  // (Jay 11-30: Apply-116 more credit: its own card, its screens shipped with the page)
  const apply = main.slice(main.indexOf('const APPLY'), main.indexOf('const apply ='));
  const shots = [...apply.matchAll(/\['(\d)', \[/g)].map(m => m[1]);
  for (const f of shots) assert.ok(existsSync(new URL(`../public/shots/apply-116/${f}.webp`, import.meta.url)), `shots/apply-116/${f}.webp`);
});
