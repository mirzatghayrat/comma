// The displays sleep and wake: however often, exactly one frame is waiting afterwards.
//   node test/rest.mjs build/Comma.app/Contents/Resources/desk.html
import { chromium } from 'playwright-core';
import path from 'node:path';

const b = await chromium.launch({ channel: 'chrome', headless: true, args: ['--use-angle=metal', '--enable-gpu'] });
const p = await b.newPage();
// frames wait here until the test lets them run
await p.addInitScript(() => {
  window.wait = new Map();
  let id = 0;
  window.requestAnimationFrame = (f) => (wait.set(++id, f), id);
  window.cancelAnimationFrame = (i) => wait.delete(i);
  window.go = () => {
    const fs = [...wait.values()];
    wait.clear();
    for (const f of fs) f(performance.now());
  };
});
await p.goto('file://' + path.resolve(process.argv[2]));
const [before, asleep, after] = await p.evaluate(() => {
  go();
  const before = wait.size;
  let asleep = 0;
  for (let i = 0; i < 4; i++) {
    rest(true); // the frames had stopped before he was told: one is still waiting
    asleep = Math.max(asleep, wait.size);
    rest(false);
  }
  go();
  return [before, asleep, wait.size];
});
await b.close();
console.log({ before, asleep, after });
if (before !== 1 || asleep !== 0 || after !== 1) process.exit(1);
