// The check before an app's push (scripts/demo/check.mjs, Orbit-Core tools/push.sh): an app
// change that takes away a target of its showcase tour or its own guide fails it (Jay 12-14: the
// Sports demo broke by an app change, and the in-app guide was never checked). Weather as it is
// walks; a copy whose 地點 tab is gone doesn't, and says which step.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { cpSync, existsSync, mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync, mkdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const repos = new URL('../../', import.meta.url).pathname;
const check = new URL('../scripts/demo/check.mjs', import.meta.url).pathname;
const pw = (() => {
  try {
    return createRequire(import.meta.url)('playwright');
  } catch {
    return null;
  }
})();
const ready = pw && existsSync(join(repos, 'Orbit-Weather/public/app.mjs')) && existsSync(join(repos, 'Orbit-Core/kit/coach.mjs'));
const run = dir => spawnSync(process.execPath, [check, 'Orbit-Weather', '--repos', dir], { encoding: 'utf8', timeout: 180_000 });

test("an app change that takes away a step of its tour or its guide fails the check before it's pushed", { skip: !ready && 'no playwright or no Weather checkout beside', timeout: 400_000 }, () => {
  const dir = mkdtempSync(join(tmpdir(), 'demo-check-'));
  try {
    symlinkSync(join(repos, 'Orbit-Core'), join(dir, 'Orbit-Core'));
    mkdirSync(join(dir, 'Orbit-Weather'));
    cpSync(join(repos, 'Orbit-Weather/public'), join(dir, 'Orbit-Weather/public'), { recursive: true });
    const ok = run(dir);
    assert.equal(ok.status, 0, ok.stdout + ok.stderr);
    assert.match(ok.stdout, /the showcase tour \(\d+\) and the guide \(\d+\) walk/);
    // 地點 renamed away: the tour's last step and the guide's are gone.
    const app = join(dir, 'Orbit-Weather/public/app.mjs');
    const src = readFileSync(app, 'utf8');
    assert.ok(src.includes("{ id: 'places', label"));
    writeFileSync(app, src.replace("{ id: 'places', label", "{ id: 'spots', label"));
    const broke = run(dir);
    assert.equal(broke.status, 1, broke.stdout + broke.stderr);
    assert.match(broke.stdout, /showcase tour: .*#tab-places/);
    assert.match(broke.stdout, /guide \(weather\): .*#tab-places/);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});
