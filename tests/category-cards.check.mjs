// Browser regression check: the eight "Shop by category" cards on / must share one height.
// Usage: node tests/category-cards.check.mjs [url]   (default http://localhost:5173/)
// Requires a running dev server and a Chromium that playwright-core can launch.
import { chromium } from 'playwright-core';

const url = process.argv[2] || 'http://localhost:5173/';
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH || '/usr/bin/chromium',
});
let exitCode = 0;
try {
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  await page.goto(url, { waitUntil: 'networkidle' });
  await page.waitForSelector('.cat-grid .cat-card');
  await page.evaluate(() => document.fonts.ready);
  await page.evaluate(() =>
    Promise.all(Array.from(document.images).map((img) => (img.complete ? null : new Promise((r) => { img.onload = img.onerror = r; })))),
  );

  const heights = await page.$$eval('.cat-grid .cat-card', (els) =>
    els.map((el) => Math.round(el.getBoundingClientRect().height * 10) / 10),
  );
  console.log('Category card heights:', heights.join(', '));

  if (heights.length !== 8) {
    console.error(`FAIL: expected 8 category cards, found ${heights.length}`);
    exitCode = 1;
  } else if (new Set(heights).size !== 1) {
    console.error('FAIL: category cards have different heights');
    exitCode = 1;
  } else {
    console.log('PASS: all 8 category cards share the same height');
  }
} catch (err) {
  console.error('FAIL: check could not run:', err instanceof Error ? err.message : String(err));
  exitCode = 1;
} finally {
  await browser.close();
}
console.log(exitCode === 0 ? 'RESULT: PASS' : 'RESULT: FAIL');
process.exitCode = exitCode;
