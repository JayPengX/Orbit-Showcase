// The recording's walk (record.mjs): each step tapped, typed or gone back,
// then a look at the screen. A tour step must work; an explore step is
// extra; an `optional` one is there only some of the year (F1's 接下來 /
// 已結束 switch: none once the season's last race is run, 12-07), looked for
// a moment and passed by when it isn't. Returns how many tour steps broke.
// The apps' words for data that didn't come (each app's own, kept short).
const DOWN = /暫時沒有回應|暫時無法取得|暫時查不到|讀取失敗|讀不到|連不上網路/;
const OPTIONAL_MS = 3000;

export async function walk(page, { tour = [], explore = [], snap = async () => {}, log = console.log, timeout = 20000, down: checkDown = true } = {}) {
  let broke = 0;
  for (const step of [...tour, ...explore]) {
    const must = tour.includes(step);
    try {
      if (step.hash) await page.evaluate(h => (location.hash = h), step.hash);
      if (step.tap) {
        const target = page.locator(step.tap).locator('visible=true').first();
        if (step.optional && !(await target.waitFor({ timeout: OPTIONAL_MS }).then(() => true, () => false))) {
          log('step not there (optional):', JSON.stringify(step.tap));
          continue;
        }
        // (a tour step waits as long as a slow answer can take, 20 s: the trip plan came late, 11-18)
        await target.click({ timeout: must ? timeout : 5000 });
      }
      // (A guide's `show`: the ring round it, no tap (kit coach.mjs): there, on screen.)
      if (step.show) await page.locator(step.show).locator('visible=true').first().waitFor({ timeout: must ? timeout : 5000 });
      if (step.type) await page.locator(step.type[0]).first().fill(step.type[1]);
      if (step.back) await page.goBack();
      await page.waitForTimeout(step.wait || 1500);
      await snap(String(step.tap || step.show || step.hash || step.type?.[0] || 'back').replace(/[^\w-]+/g, '_').slice(0, 40));
      // A tour screen saying its data didn't come is a broken recording (Transit's bus sheet, 11-18): tried again.
      const down = must && checkDown && (await page.locator('body').innerText().catch(() => '')).match(DOWN);
      if (down) throw new Error(`the screen says: ${down[0]}`);
    } catch (e) {
      if (must) broke++;
      log('step failed:', JSON.stringify(step), e.message.split('\n')[0]);
    }
  }
  return broke;
}
