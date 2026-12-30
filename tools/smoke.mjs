// Opens the built page in Chromium and plays a little: choose a cat, run,
// pause, look at another cat, and run at top speed. Fails on any page error.
// Needs Playwright (npm install --no-save playwright).
//
//   npm run smoke [-- <folder for screenshots>]
import { createRequire } from 'node:module';
import { join, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import assert from 'node:assert/strict';

const { chromium } = createRequire(import.meta.url)('playwright');
const page$ = join(dirname(fileURLToPath(import.meta.url)), '..', 'dist', 'clowder-city.html'),
  shots = process.argv[2];
const browser = await chromium.launch();
try {
  const page = await browser.newPage({ viewport: { width: 1280, height: 760 } }),
    errors = [];
  page.on('pageerror', error => errors.push(String(error)));
  await page.route(/fonts\.g/, route => route.abort()); // the page must work offline
  const shoot = async name => shots && page.screenshot({ path: join(shots, `${name}.png`) });
  const text = id => page.locator(id).innerText();

  await page.goto(pathToFileURL(page$).href);
  assert.equal(await page.locator('.choices button').count(), 5, 'five cats are introduced');
  await shoot('1-opening');
  await page.locator('.choices button').first().click();
  const before = await text('#date');
  await page.waitForTimeout(400);
  assert.match(before, /day 1 of 40/);
  assert.ok(await page.locator('#paused').isVisible(), 'the game starts paused');

  await page.locator('#speed8').click();
  await page.waitForFunction(() => /day 4/.test(document.getElementById('date').textContent) || document.getElementById('card').open, null, { timeout: 60000 });
  await shoot('2-running');
  if (!(await page.locator('#card').isVisible())) await page.locator('#pause').click();
  else await page.locator('#card button').click();
  assert.ok((await page.locator('#news li').count()) > 0, 'there is news');
  assert.deepEqual(errors, []);
  console.log('smoke test passed:', await text('#date'), '|', await text('#count'));
} finally {
  await browser.close();
}
