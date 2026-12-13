// The made-up books the Money demo opens on: a few accounts and a month of
// everyday spending up to the demo's day, written with Money's own code
// (its tools/sample-books.mjs, with cash that doesn't run below zero).
// Never real data. Run by record.mjs:
//   node scripts/demo/money-books.mjs <repos> <clock>
import { pathToFileURL } from 'node:url';

const [repos, clock] = process.argv.slice(2);
const { emptyBooks, put, encodeBooks } = await import(pathToFileURL(`${repos}/Orbit-Money/public/lib/books.mjs`).href);
const { addDays } = await import(pathToFileURL(`${repos}/Orbit-Core/kit/format.mjs`).href);
const { useCats } = await import(pathToFileURL(`${repos}/Orbit-Money/public/lib/cats.mjs`).href);
const { upgradeAll } = await import(pathToFileURL(`${repos}/Orbit-Money/public/lib/upgrade.mjs`).href);

const b = emptyBooks();
const now = Date.parse(clock);
const day = new Date(now + 8 * 3_600_000).toISOString().slice(0, 10);
const acct = (id, name, kind, open, more = {}) => put(b, 'accts', { id, name, kind, open, inTotal: true, order: Object.keys(b.accts).length, ...more }, now);
acct('cash', '現金', 'cash', 9000);
acct('a1', '玉山 薪轉', 'bank', 86000, { brand: 'esun' });
acct('a2', '悠遊卡', 'ticket', 1500, { brand: 'easycard' });
acct('a3', '國泰 CUBE 卡', 'credit', 0, { brand: 'cathay', pay: 'a1', close: 5, due: 20 });
acct('a4', '台新 Richart', 'bank', 120000, { brand: 'taishin', inTotal: false });
acct('a5', 'LINE Pay', 'wallet', 0, { brand: 'linepay' });
put(b, 'cards', { id: 'c1', acct: 'a1', name: '玉山 Debit', last4: '4821' }, now);
const spend = [['food', 120, '早餐', 'food:breakfast'], ['food', 65, '路易莎', 'food:drink'], ['transport', 30, '捷運', 'transport:ride'], ['food', 180, '午餐', 'food:lunch'], ['food', 420, '全聯', 'food:grocery'], ['look', 990, 'Uniqlo', 'look:clothes'], ['fun', 320, '威秀', 'fun:leisure']];
let n = 0;
for (let i = 0; i < 26; i++) {
  const d = addDays(day, -i);
  for (let j = 0; j < (i % 3) + 1; j++) {
    const [cat, amt, note, sub] = spend[(i + j) % spend.length];
    const a = cat === 'transport' ? 'a2' : ['cash', 'a3', 'cash', 'a1'][(i + j) % 4];
    put(b, 'entries', { id: `e${n++}`, d, k: 'out', amt: amt + ((i * 7) % 40), cat, sub, note, a, via: a === 'a1' ? 'c1' : '', to: '', t: now - i * 86_400_000 + j }, now);
  }
}
put(b, 'entries', { id: 'e-sal', d: addDays(day, -20), k: 'in', amt: 52000, cat: 'salary', sub: 'salary:pay', note: '十月薪水', a: 'a1', via: '', to: '', t: now }, now);
put(b, 'budgets', { id: 'b-all', cat: '', amt: 20000 }, now);
put(b, 'budgets', { id: 'b-food', cat: 'food', amt: 6000 }, now);
// The books as the app leaves them after its upgrades: nothing to move, no 分類更新了
// over the page (12-12 to 12-14 it covered every tap and no recording passed).
useCats({});
upgradeAll(b, now);
b.opt.recat = { ...b.opt.recat, seen: now };
process.stdout.write(await encodeBooks(b));
