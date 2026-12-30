// Opens the built page in Chromium and plays a little: talk to a candidate,
// hire them, run at top speed, pause, and follow two cats. Fails on any page error.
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
  await shoot('2-first-choice');
  assert.equal(await text('#confidence'), '50');
  assert.equal(await page.locator('#cat .cats button').count(), 36, 'every cat is listed');
  assert.equal(await page.locator('#tags span').count(), 0, 'no cat is followed to begin with');
  const before = await text('#date');
  await page.waitForTimeout(400);
  assert.match(before, /day 1 of 40/);
  assert.ok(await page.locator('#paused').isVisible(), 'the game starts paused');

  // one question takes a day, and the game stops to ask what is next
  await page.locator('#speed8').click();
  await page.locator('#pause').click();
  await page.locator('[data-do=ask]').first().click();
  assert.ok(await page.locator('[data-do=feed]').isDisabled(), 'one thing at a time');
  await page.locator('.report').waitFor({ timeout: 60000 });
  assert.match(await text('.report'), /You talked with/);
  assert.ok(await page.locator('#paused').isVisible(), 'the game stops when you are free');
  await shoot('3-free-again');
  await page.locator('[data-do=hire]').first().click();
  assert.equal(await text('#money'), '$402');
  await page.locator('[data-do=letGo]').waitFor();

  await page.locator('#speed8').click();
  await page.waitForFunction(
    () => /day 4/.test(document.getElementById('date').textContent),
    null,
    { timeout: 60000 },
  );
  await shoot('4-running');
  await page.locator('#pause').click();
  // the space bar pauses and plays, also right after a button was clicked
  await page.locator('#speed8').click();
  await page.keyboard.press('Space');
  assert.ok(await page.locator('#paused').isVisible(), 'the space bar pauses');
  await page.keyboard.press('Space');
  assert.ok(await page.locator('#paused').isHidden(), 'the space bar plays');
  await page.keyboard.press('Space');
  await page.locator('#catsTab').click();
  // following is optional, and for as many cats as you like
  for (const row of [0, 2]) {
    await page.locator('#cat .cats button').nth(row).click();
    await page.locator('#follow').click();
    if (row) await shoot('5-cat');
    await page.locator('#back').click();
  }
  await page.waitForFunction(() => document.querySelectorAll('#tags span').length === 2);
  await shoot('6-following');
  assert.ok((await page.locator('#news li').count()) > 0, 'there is news');
  assert.deepEqual(errors, []);
  console.log('smoke test passed:', await text('#date'), '|', await text('#count'));
} finally {
  await browser.close();
}
