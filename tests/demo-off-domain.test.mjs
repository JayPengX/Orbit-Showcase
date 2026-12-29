// The demos' build takes the kit off the domain (scripts/demo/off-domain.mjs): checked on the
// kit as it is, since a change there stopped every demo catching up from 12-23 to 12-30.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { offDomain } from '../scripts/demo/off-domain.mjs';

const kit = new URL('../.kit/domain.mjs', import.meta.url);
test('the kit’s domain.mjs can still be taken off the domain for the demos', { skip: !existsSync(kit) && 'no kit beside' }, async () => {
  const src = offDomain(readFileSync(kit, 'utf8'));
  assert.doesNotMatch(src, /^const here = .*location/m);
  // (Even on the showcase's own host its page counts as off the domain.)
  const was = globalThis.location;
  globalThis.location = { hostname: 'jaypengx.com', pathname: '/showcase/demo/', href: 'https://jaypengx.com/showcase/demo/' };
  try {
    const m = await import(`data:text/javascript,${encodeURIComponent(src)}`);
    assert.equal(m.onDomain, false);
    assert.equal(m.API, m.WORKERS_DEV);
  } finally {
    if (was === undefined) delete globalThis.location; else globalThis.location = was;
  }
  assert.throws(() => offDomain('export const x = 1;'), /domain\.mjs changed/);
});
