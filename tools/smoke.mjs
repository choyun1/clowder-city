// Opens the built page in Chromium and plays a little: run at top speed,
// pause, and follow two cats. Fails on any page error.
// Needs a Chromium for Playwright (npx playwright install chromium).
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
  await shoot('1-opening');
  await page.locator('#card button').click();
  assert.equal(await page.locator('.cats button').count(), 36, 'every cat is listed');
  assert.equal(await page.locator('#tags span').count(), 0, 'no cat is followed to begin with');
  const before = await text('#date');
  await page.waitForTimeout(400);
  assert.match(before, /day 1 of 40/);
  assert.ok(await page.locator('#paused').isVisible(), 'the game starts paused');

  await page.locator('#speed8').click();
  await page.waitForFunction(
    () => /day 4/.test(document.getElementById('date').textContent),
    null,
    { timeout: 60000 },
  );
  await shoot('2-running');
  await page.locator('#pause').click();
  // following is optional, and for as many cats as you like
  for (const row of [0, 2]) {
    await page.locator('.cats button').nth(row).click();
    await page.locator('#follow').click();
    if (row) await shoot('3-cat');
    await page.locator('#back').click();
  }
  await page.waitForFunction(() => document.querySelectorAll('#tags span').length === 2);
  await shoot('4-following');
  assert.ok((await page.locator('#news li').count()) > 0, 'there is news');
  assert.deepEqual(errors, []);
  console.log('smoke test passed:', await text('#date'), '|', await text('#count'));
} finally {
  await browser.close();
}
