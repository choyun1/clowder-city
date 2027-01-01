// Opens the built page in Chromium and plays a little: interview someone, hire
// them, change their hours and jobs, run at top speed, pause, and follow a cat. Fails on any page error.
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
  // counts every sound that starts, and every frame the page asks for
  await page.addInitScript(() => {
    window.asked = 0;
    const ask = requestAnimationFrame;
    window.requestAnimationFrame = draw => {
      window.asked++;
      return ask(draw);
    };
    window.started = 0;
    const { start } = AudioScheduledSourceNode.prototype,
      ofBuffer = AudioBufferSourceNode.prototype.start;
    AudioScheduledSourceNode.prototype.start = function (...when) {
      window.started++;
      return start.apply(this, when);
    };
    AudioBufferSourceNode.prototype.start = function (...when) {
      window.started++;
      return ofBuffer.apply(this, when);
    };
  });
  page.on('pageerror', error => errors.push(String(error)));
  await page.route(/fonts\.g/, route => route.abort()); // the page must work offline
  const shoot = async name => shots && page.screenshot({ path: join(shots, `${name}.png`) });
  const text = id => page.locator(id).innerText();
  // Plays until the clock is between these hours, and pauses there. Not at the highest speed,
  // at which a busy computer can miss those hours.
  const playUntil = async (from, to) => {
    await page.locator('#faster').click();
    await page.waitForFunction(
      ([from, to]) => {
        const [, hour, half] = /^(\d+):\d+ (am|pm)$/.exec(
            document.getElementById('time').textContent,
          ),
          now = (Number(hour) % 12) + (half === 'pm' ? 12 : 0);
        if (now < from || now >= to) return false;
        document.getElementById('pause').click();
        return true;
      },
      [from, to],
    );
  };

  await page.goto(`${pathToFileURL(page$).href}?hurry=3&seed=77`);
  // typing a seed changes the street behind the card; anything else is refused
  const picture = () => page.evaluate(() => document.getElementById('map').toDataURL()),
    seed = page.locator('#seed'),
    first = await picture();
  assert.equal(await seed.inputValue(), '77', 'the address can name the seed');
  await seed.fill('street');
  await seed.press('Tab');
  assert.equal(await seed.inputValue(), '77');
  // the rest of the test always plays this game
  await seed.fill('1002');
  await seed.press('Tab');
  await page.waitForFunction(old => document.getElementById('map').toDataURL() !== old, first);
  await shoot('1-opening');
  assert.ok(await page.locator('#balanced').isChecked());
  await page.locator('#card .main').click();
  await shoot('2-first-choice');
  assert.equal(await text('#confidence'), '50');
  assert.ok(await page.locator('#window').isHidden(), 'nothing covers the map to begin with');
  // a paused map is left alone, so that laptops stay cool, until the player does something
  const asked = () => page.evaluate(() => window.asked),
    framesIn = async ms => {
      const before = await asked();
      await page.waitForTimeout(ms);
      return (await asked()) - before;
    },
    untilStill = async () => {
      for (let tries = 0; (await framesIn(300)) > 0; tries++)
        assert.ok(tries < 40, 'the map comes to rest at a pause');
    };
  await untilStill();
  assert.equal(await framesIn(700), 0, 'nothing is drawn while paused');
  await page.mouse.move(600, 400);
  assert.ok((await framesIn(500)) > 0, 'the map is drawn again under the mouse');
  const drawn = (await picture()).length;
  await untilStill();
  await page.setViewportSize({ width: 1100, height: 760 });
  assert.ok((await framesIn(500)) > 0, 'and at a new size');
  await page.setViewportSize({ width: 1280, height: 760 });
  await untilStill();
  assert.ok((await picture()).length > drawn / 2, 'and it does not come to rest empty');

  // the click on the card starts the sound; M, the button, and another tab stop it
  const sound = state => page.waitForSelector(`#sound[data-state=${state}]`),
    startedIn = async ms => {
      const before = await page.evaluate(() => window.started);
      await page.waitForTimeout(ms);
      return (await page.evaluate(() => window.started)) - before;
    },
    hide = hidden =>
      page.evaluate(value => {
        Object.defineProperty(document, 'hidden', { configurable: true, value });
        document.dispatchEvent(new Event('visibilitychange'));
      }, hidden);
  await sound('running');
  assert.ok((await startedIn(3000)) > 0, 'the background plays');
  await page.keyboard.press('m');
  await sound('suspended');
  await page.locator('#showCity').click({ clickCount: 2 }); // opens and closes a window
  assert.equal(await startedIn(1500), 0, 'nothing plays while muted');
  await page.locator('#mute').click();
  await sound('running');
  await hide(true);
  await sound('suspended');
  assert.equal(await startedIn(1000), 0, 'nothing plays in a hidden tab');
  await hide(false);
  await sound('running');
  await page.locator('#backgroundVolume').fill('20');
  await shoot('2-volumes');
  const volumes = await page.evaluate(() => JSON.parse(localStorage.getItem('clowder-city-sound')));
  assert.deepEqual(volumes, { muted: false, background: 20, effects: 70 });
  await page.mouse.move(640, 300);
  await page.evaluate(() => document.activeElement.blur());

  const inWindow = page.locator('#content'),
    openWindow = async (name, tab) => {
      const button = page.locator(`#dock [data-window=${name}]`);
      if ((await button.getAttribute('aria-pressed')) !== 'true') await button.click();
      if (tab) await page.locator(`[data-tab="${tab}"]`).click();
    },
    says = async pattern => assert.match(await inWindow.innerText(), pattern);
  await openWindow('cats');
  assert.equal(await page.locator('#content .cats button').count(), 36, 'every cat is listed');
  assert.equal(await page.locator('#tags span').count(), 0, 'no cat is followed to begin with');
  await says(/(Female|Male), (young|adult|old)/);
  // a button that is replaced while the mouse is down never gets its click
  const row = page.locator('#content .cats button').nth(3);
  await row.evaluate(button => (button.dataset.kept = 'yes'));
  await page.waitForTimeout(700);
  assert.equal(await row.getAttribute('data-kept'), 'yes', 'the list is left alone while paused');
  await page.keyboard.press('c');
  assert.ok(await page.locator('#window').isHidden(), 'C closes the list of cats');
  await page.keyboard.press('5');
  assert.equal(await page.locator('#content .cats button').count(), 36, 'and 5 opens it');
  await page.keyboard.press('h');
  await says(/This is street 1002|On the street/);
  const before = await text('#date');
  await page.waitForTimeout(400);
  assert.match(before, /day 1 of 56/);
  assert.ok(await page.locator('#paused').isVisible(), 'the game starts paused');
  // the bar and what opens above it fit in the window
  const bars = await page.locator('#bar').evaluate(bar => bar.scrollWidth - bar.clientWidth);
  assert.equal(bars, 0, 'the bar is not wider than the window');
  await page.locator('#showCity').click();
  await says(/What the city noticed/);

  // a ? opens the guide at its subject, over the tray
  await openWindow('money');
  await page.locator('#content [data-guide=loans]').first().click();
  const guide = page.locator('#guide');
  assert.match(await guide.locator('article').innerText(), /with 3% on top/);
  await shoot('2-guide');
  const subjects = await guide.locator('nav button').count();
  for (let i = 0; i < subjects; i++) {
    await guide.locator('nav button').nth(i).click();
    const text = await guide.locator('article').innerText();
    assert.ok(text.length > 80 && !/undefined|NaN|\[object/.test(text), text);
  }
  await page.keyboard.press('Escape');
  assert.ok(await guide.isHidden());
  await page.keyboard.press('?');
  assert.ok(await guide.isVisible());
  await guide.locator('[data-shut]').click();
  assert.ok(await page.locator('#paused').isVisible(), 'the guide does not start the clock');
  await page.keyboard.press('Escape');

  // a sign shows where each bowl is and that it is empty, and a click on it opens the bowls
  const signs = page.locator('#marks .bowlSign');
  assert.equal(await signs.count(), 2);
  assert.equal(await signs.first().getAttribute('data-food'), '0');
  // it swells and shrinks, and is always less wide than its bowl, about 17 of the map's 1000 px
  const widths = await page.evaluate(async () => {
    const seen = [];
    for (let i = 0; i < 26; i++) {
      const sign = document.querySelector('#marks .bowlSign .mapSign').getBoundingClientRect();
      seen.push((1000 * sign.width) / document.getElementById('map').getBoundingClientRect().width);
      await new Promise(done => setTimeout(done, 90));
    }
    return seen;
  });
  assert.ok(Math.max(...widths) < 16.8, `the sign is ${Math.max(...widths)} px wide`);
  assert.ok(Math.max(...widths) - Math.min(...widths) > 1, 'the sign swells and shrinks');
  const sign = await signs.first().boundingBox();
  await page.mouse.click(sign.x + sign.width / 2, sign.y + 5);
  assert.equal(await page.locator('[data-do=bowl]').count(), 1);

  // an interview can begin at noon and takes 4 hours, and the game goes on when it is over
  assert.match(await text('#time'), /^\d+:\d0 am$/, 'the time of day is shown');
  await page.keyboard.press('Escape'); // the tray may lie over the office
  // a cat rests on the office's roof in this game: a click picks it, and the bare roof opens the office
  const roof = await page.evaluate(() => {
    const map = document.getElementById('map').getBoundingClientRect(),
      sign = document.getElementById('officeSign').getBoundingClientRect(),
      px = map.width / 1000; // of the window, for each px of the map
    return { x: sign.x + sign.width / 2, y: sign.y + sign.height / 2 - 56 * px, px };
  });
  const onRoof = page.locator('#pointed'),
    bare = [];
  let catSpot = null;
  for (let y = -30; y <= 20; y += 10)
    for (let x = -40; x <= 40; x += 10) {
      const spot = [roof.x + x * roof.px, roof.y + y * roof.px];
      await page.mouse.move(...spot);
      await page.waitForTimeout(60); // the name appears with the next picture
      if (await onRoof.isHidden()) bare.push(spot);
      else catSpot ??= spot;
    }
  assert.ok(catSpot, 'the cat on the roof can be pointed at');
  assert.ok(bare.length > 27, 'most of the roof is still the office');
  await page.mouse.move(...catSpot);
  await onRoof.waitFor();
  const roofCat = (await onRoof.innerText()).replace(/ \+\d+$/, '');
  await page.mouse.click(...catSpot);
  await page.locator('#content h2', { hasText: roofCat }).waitFor();
  await shoot('2-cat-on-the-office');
  await page.keyboard.press('Escape');
  await page.mouse.click(...bare[0]);
  assert.equal(await page.locator('[data-ask]').count(), 3, 'the bare roof opens the office');
  await page.keyboard.press('Escape');
  await page.locator('#officeSign').click();
  assert.equal(await page.locator('[data-ask]').count(), 3, 'the office lists the applicants');
  assert.ok(await page.locator('[data-do=interview]').first().isDisabled(), 'not before noon');
  assert.match(await text('#content [data-do=interview]'), /4 hours, from noon/);
  await page.locator('#you').click();
  await shoot('3-your-time-before-work');
  await page.locator('#content [data-do=fundraiser]').click();
  assert.match(await text('#content'), /From 8 am/, 'it waits for the morning');
  await playUntil(9, 11);
  assert.match(await text('#yourTask'), /fundraiser/i);
  await playUntil(13, 15);
  await page.locator('#content [data-do=stop]').click();
  assert.match(await text('#content [data-do=fundraiser]'), /hours left/);
  assert.equal(await page.locator('#content [data-do=fundraiser] .fill').count(), 1);
  await shoot('3-your-time');
  await page.keyboard.press('Escape');
  await page.locator('#officeSign').click();
  await page.locator('[data-do=interview]').first().click();
  assert.ok(await page.locator('[data-do=interview]').first().isDisabled(), 'one thing at a time');
  assert.match(await text('#yourTask'), /interview/i);
  await page.locator('#fastest').click();
  await page.locator('#news button', { hasText: 'You finished interviewing' }).waitFor();
  assert.ok(await page.locator('#paused').isHidden(), 'the game goes on when you are free');
  await openWindow('cats');
  await page.locator('#news button', { hasText: 'You finished interviewing' }).click();
  assert.equal(
    await page.locator('[data-ask]').count(),
    3,
    'a click on the news opens the applicant',
  );
  await page.locator('#you.free').waitFor({ timeout: 20000 }); // a sign says that you are free
  assert.equal(await page.locator('#content .range:not(.unknown)').count(), 4);
  // No days pass from here on. The window is drawn anew when an interview becomes possible or
  // stops being so, which happens every second or two at this speed and clears the hint.
  await page.locator('#pause').click();
  const means = () => page.locator('#content .means').textContent();
  assert.match(await means(), /stripes/, 'the stripes are explained');
  await page.locator('#content .trait').first().hover();
  assert.match(await means(), /overlook/i, 'a trait under the mouse is told in a sentence');
  await shoot('3-interviewed');
  // a job ad brings more people tomorrow
  await page.locator('[data-do=ad]').click();
  await says(/3 people will come tomorrow/);
  await page.locator('[data-do=hire]').first().click();
  await page.locator('[data-do=dismiss]').first().click();
  assert.equal(await text('#waiting'), '1');
  // however many people work here, their faces stay clear of the word in the middle and the news
  const reach = await page.evaluate(() => {
    const staff = document.getElementById('staff'),
      extra = Array.from({ length: 24 }, () => staff.firstElementChild.cloneNode(true));
    staff.append(...extra);
    const right = Math.max(...extra.map(each => each.getBoundingClientRect().right));
    for (const each of extra) each.remove();
    return right - document.getElementById('paused').getBoundingClientRect().left;
  });
  assert.ok(reach < 0, `25 faces reach ${reach} px too far`);
  await page.locator('#staff button').click();
  await page.locator('[data-do=hours][data-by="1"]').click();
  await says(/9 hours/);
  await says(/\$142 a day/); // the ninth hour is overtime
  // the day off is Sunday until another day is picked
  const dayOff = page.locator('.days [aria-pressed=true]');
  assert.equal(await dayOff.getAttribute('aria-label'), 'Sunday');
  await page.locator('.days button', { hasText: 'Fr' }).click();
  assert.equal(await dayOff.getAttribute('aria-label'), 'Friday');
  // any job can be dropped, added, and dragged to any place
  const jobs = () =>
      page.locator('#jobs li').evaluateAll(cards => cards.map(({ dataset }) => dataset.card)),
    drag = async (job, target, below = 0) => {
      const from = await page.locator(`[data-card=${job}] span`).boundingBox(),
        to = await page.locator(target).boundingBox();
      await page.mouse.move(from.x + 5, from.y + from.height / 2);
      await page.mouse.down();
      await page.mouse.move(from.x + 5, from.y + 20);
      await page.mouse.move(to.x + 60, to.y + to.height / 2 + below, { steps: 5 });
      if (job === 'trap') await shoot('4-dragging-a-job');
      await page.mouse.up();
    };
  assert.deepEqual(await jobs(), ['feed', 'watch', 'guard']);
  await page.locator('[data-do=dropJob][data-job=feed]').click();
  assert.deepEqual(await jobs(), ['watch', 'guard']);
  await drag('trap', '[data-card=watch]', -8);
  assert.deepEqual(await jobs(), ['trap', 'watch', 'guard']);
  await drag('trap', '[data-card=guard]', 8);
  assert.deepEqual(await jobs(), ['watch', 'guard', 'trap']);
  await drag('guard', '.jobs.off');
  assert.deepEqual(await jobs(), ['watch', 'trap']);
  await page.locator('[data-do=addJob][data-job=feed]').click();
  await page.locator('[data-do=raise][data-job=feed]').click();
  assert.deepEqual(await jobs(), ['watch', 'feed', 'trap']);
  // cleaning up would never be reached at the end of the list, so it starts at the top
  await page.locator('[data-do=addJob][data-job=clean]').click();
  assert.deepEqual(await jobs(), ['clean', 'watch', 'feed', 'trap']);
  await shoot('4-jobs');
  // food: order a bag and ask for more a cat
  await openWindow('food');
  await page.locator('[data-do=order]').first().click();
  await page.locator('[data-do=portion][data-by="1"]').click();
  await says(/1 bag coming/);
  await says(/1\.75 oz/);
  await shoot('4-food');
  // place a trap and move a bowl, by clicking the map until a spot will do
  const bar = await page.locator('#bar').boundingBox(),
    map = { x: 0, y: 0, width: bar.width, height: bar.y }; // the part above the bar
  const clickUntil = async done => {
    for (let x = 0.2; x < 0.95; x += 0.03)
      for (let y = 0.96; y > 0.2; y -= 0.05) {
        await page.mouse.click(map.x + map.width * x, map.y + map.height * y);
        if (await done()) return;
      }
    assert.fail('no spot on the map would do');
  };
  const placing = page.locator('#placing');
  await openWindow('traps');
  assert.equal(await page.locator('[data-do=place]').count(), 0, 'no trap at the start');
  await shoot('4-no-traps-yet');
  await page.locator('[data-do=buyTrap]').click();
  assert.match(await placing.innerText(), /where the trap should go/);
  await page.mouse.move(map.width * 0.5, map.height * 0.5);
  assert.match(await placing.innerText(), /spot/, 'it says how good the spot under the pointer is');
  assert.ok(await page.locator('#crew').isHidden(), 'nothing lies over the map meanwhile');
  await shoot('4-placing-a-trap');
  await clickUntil(() => placing.isHidden());
  await says(/Trap 1\. \w+ starts at 9 am/);
  assert.equal(await page.locator('[data-do=place]').count(), 1);
  await shoot('4-trap-bought');
  await page.locator('[data-do=bowl]').click();
  await clickUntil(async () => /inside the circle/.test(await placing.innerText()));
  await shoot('4-moving-a-bowl');
  await clickUntil(() => placing.isHidden());
  await says(/Moves at the next filling/);
  await page.locator('[data-do=bowl]').click();
  await page.keyboard.press('Escape');
  assert.ok(await placing.isHidden(), 'Escape stops placing');
  // buy another bowl; its sign appears where it was put
  const bowlsBefore = await signs.count();
  await page.locator('[data-do=buyBowl]').click();
  assert.match(await placing.innerText(), /where the new bowl should go/);
  await page.mouse.move(map.width * 0.5, map.height * 0.5);
  await shoot('4-buying-a-bowl');
  await clickUntil(() => placing.isHidden());
  assert.equal(await signs.count(), bowlsBefore + 1);
  await says(/3 bowls for about \d+ cats/);
  await shoot('4-bowl-bought');
  await openWindow('neighbors');
  assert.ok((await page.locator('[data-home]').count()) > 3, 'every neighbor is listed');
  await page.locator('[data-home]').first().click();
  assert.equal(await page.locator('[data-do=talk]').count(), 1);
  await shoot('4-neighbors');
  // the button in the bar asks for a plan; choosing one takes two clicks, and help is a task
  assert.ok(await page.locator('#plansButton.free').isVisible(), 'no plan is under way');
  await openWindow('plans');
  assert.equal(await page.locator('[data-plan]').count(), 8);
  assert.ok(await page.locator('[data-plan=foster]').isDisabled(), 'the second steps come later');
  await page.locator('[data-plan=houses]').click();
  await shoot('4-plans');
  await page.locator('[data-do=startPlan]').click();
  assert.equal(await page.locator('#plansButton.free').count(), 1, 'nobody works on it yet');
  assert.equal(await text('#planSymbol'), '🏠');
  assert.match(await text('.plansSide'), /It waits until someone does/);
  await playUntil(9, 16); // in the player's working day
  await page.locator('[data-do=help]').click();
  assert.match(await text('#yourTask'), /Working on the plan/);
  assert.match(await text('.plansSide'), /Speed 100%/);
  await page.locator('[data-do=planner]').first().click();
  assert.match(await text('.plansSide'), /Speed 130%/);
  await page.locator('[data-do=planner]').first().click(); // back to the cats for now
  assert.equal(await page.locator('#plansButton.helped').count(), 1);
  await shoot('4-plan-under-way');
  await page.locator('#you').click();
  await page.locator('[data-do=stop]').click();
  // borrow from the one lender who asks no questions, and pay it back
  await openWindow('money');
  const money = async () => Number((await text('#money')).replace(/\D/g, ''));
  const before$ = await money();
  await page.locator('[data-lender=quick][data-amount="1000"]').click();
  assert.ok((await money()) >= before$ + 999);
  await says(/\$1,250 due on day/);
  await page.locator('[data-do=repay]').scrollIntoViewIfNeeded();
  await shoot('4-loans');
  await page.locator('[data-do=repay]').click();
  assert.equal(await page.locator('[data-do=repay]').count(), 0);
  await page.locator('#fastest').click();

  // staff have faces, and a click on them on the map opens their card
  const pauseAtWork = async () => {
    await page.locator('#fastest').click();
    // their face lights up at work; a workday is short at this speed, so the page itself pauses then
    await page.waitForFunction(() => {
      const atWork = document.querySelector('#staff .chip:not(.off)');
      if (atWork) document.getElementById('pause').click();
      return Boolean(atWork);
    });
  };
  await pauseAtWork();
  // the list says what they are doing
  await page
    .locator('#staff small', { hasNotText: 'Starts at' })
    .waitFor({ state: 'attached', timeout: 5000 });
  await page.locator('#close').click();
  assert.ok(await page.locator('#window').isHidden());
  const spots = [],
    door = await page.locator('#officeSign').boundingBox();
  // below the faces and the news, which lie over the top of the map
  for (let x = 10; x < map.width; x += 20)
    for (let y = 170; y < map.height; y += 20) spots.push([map.x + x, map.y + y]);
  spots.sort(
    (a, b) => Math.hypot(a[0] - door.x, a[1] - door.y) - Math.hypot(b[0] - door.x, b[1] - door.y),
  );
  // the tray lies over part of the map, so it is closed before each try
  const clickMap = async spot => {
    if (await page.locator('#window').isVisible()) await page.keyboard.press('Escape');
    await page.mouse.click(...spot);
  };
  const card = page.locator('[data-person]');
  // they may be going home by now, or stand under the faces, so it plays on and tries again
  for (let tries = 0; tries < 6 && !(await card.count()); tries++) {
    if (tries) {
      await page.locator('#fastest').click();
      await page.waitForTimeout(400);
      await pauseAtWork();
    }
    for (const spot of spots) {
      await clickMap(spot);
      if (await card.count()) break;
    }
  }
  assert.ok(await card.isVisible(), 'a click on someone opens their card');
  await page.locator('[data-tab=Work]').click();
  await says(/Their work so far/);
  await shoot('5-staff');
  await page.locator('#fastest').click();
  await page.waitForFunction(
    () => Number(/day (\d+)/.exec(document.getElementById('date').textContent)[1]) > 3,
    null,
    { timeout: 60000 },
  );
  await shoot('5-running');
  await page.locator('#pause').click();
  // every other animal has a card too, and those that come back are listed beside the cats
  const animal = page.locator('#content h2', {
    hasText: /^(Rat|Rabbit|Bird|Hawk|Owl) ?\?$/,
  });
  const isAnimal = async () =>
    (await animal.count()) || (await page.locator('[data-animal=all]').count());
  let found = false;
  for (const spot of spots) {
    await clickMap(spot);
    if ((found = Boolean(await isAnimal()))) break;
  }
  assert.ok(found, 'a click on an animal opens its card');
  await shoot('5-animal');
  await page.locator('#count').click();
  await page.locator('[data-tab="Other animals"]').click();
  await says(/None seen yet|Other animals/);
  await shoot('5-animals');
  await page.locator('[data-tab=All]').click();
  // the space bar pauses and plays, also right after a button was clicked
  await page.locator('#fastest').click();
  await page.keyboard.press('Space');
  assert.ok(await page.locator('#paused').isVisible(), 'the space bar pauses');
  await page.keyboard.press('Space');
  assert.ok(await page.locator('#paused').isHidden(), 'the space bar plays');
  // Shift + < and Shift + > change the speed one step, and stop at either end
  const inUse = () => page.locator('[data-speed][aria-pressed=true]').getAttribute('id');
  await page.keyboard.press('Shift+>');
  assert.equal(await inUse(), 'fastest', 'nothing is faster than the fastest speed');
  for (const slower of ['faster', 'fast', 'normal', 'normal']) {
    await page.keyboard.press('Shift+<');
    assert.equal(await inUse(), slower);
  }
  await page.keyboard.press('Shift+>');
  assert.equal(await inUse(), 'fast');
  await page.keyboard.press('Space');
  await page.keyboard.press('Shift+>');
  assert.ok(await page.locator('#paused').isVisible(), 'changing the speed does not end a pause');
  assert.equal(await page.locator('[data-speed].next').getAttribute('id'), 'faster');
  assert.equal(
    await page.evaluate(() => document.activeElement.id),
    'faster',
    'one speed is ringed',
  );
  await shoot('5-speed-while-paused');
  await openWindow('cats');
  if (await page.locator('#back').isVisible()) await page.locator('#back').click(); // a cat clicked above
  // following is optional, and only for one cat at a time
  for (const row of [0, 2]) {
    await page.locator('#content .cats button').nth(row).click();
    await page.locator('#follow').click();
    if (row) await shoot('6-cat');
    await page.locator('#back').click();
  }
  await page.waitForFunction(() => document.querySelectorAll('#tags span').length === 1);
  await shoot('7-following');
  // put cats up for adoption, and spend two days finding them homes
  const isCat = page.locator('#content .cats button');
  for (const row of [1, 3, 4]) {
    await isCat.nth(row).click();
    const list = page.locator('[data-do=list]');
    if (await list.isEnabled()) await list.click();
    if (row === 4) await shoot('7-put-up-for-adoption');
    await page.locator('#back').click();
  }
  await page.locator('[data-tab=Adoption]').click();
  assert.ok((await isCat.count()) > 0, 'the cats that are up for adoption are listed');
  await shoot('7-adoption');
  await playUntil(9, 16); // in the player's working day
  await page.locator('[data-do=adoption]').click();
  assert.match(await text('#yourTask'), /adoption day/i);
  await page.keyboard.press('x'); // older news would leave no room for the news of the day
  await page.locator('#fastest').click();
  await page.locator('#news button', { hasText: /adoption day/i }).waitFor({ timeout: 60000 });
  // on a quiet day that is the only news, and the corner is tried with more than one
  await page.locator('#news .notice:not(.leaving)').nth(1).waitFor({ timeout: 30000 });
  await page.locator('#pause').click();
  await says(/Next one in \d+ days/);
  await shoot('7-after-adoption-day');
  // the corner has the newest news on top; dismissing it leaves all of it one click away
  const corner = page.locator('#news .notice:not(.leaving)');
  await page.locator('#history').click(); // brings the corner up to date too
  const shown = await corner.count();
  const inSight = await page.locator('#news .notice:not(.leaving):not([hidden])').count();
  assert.ok(shown > 1 && inSight <= 7, `a few notifications are up: ${inSight}`);
  const newest = await corner.first().locator('.full').textContent();
  // news of a cat that is followed is a whole sentence, which is cut off on the map
  const words = corner.first().locator('b'),
    wide = () => words.evaluate(each => each.offsetWidth); // however much it bounces
  assert.ok((await wide()) <= 221, 'in a few words');
  const few = await words.textContent();
  await words.evaluate(
    each => (each.textContent = 'Fluffy drove a much larger cat away. '.repeat(3)),
  );
  assert.ok((await wide()) <= 221, 'a long sentence is cut off');
  await words.evaluate((each, text) => (each.textContent = text), few);
  const history = page.locator('#content .log li'),
    kept = await history.count(),
    plain = text => text.replace(/\s+/g, '');
  assert.ok(plain(await history.first().innerText()).endsWith(plain(newest)), 'newest on top');
  await corner.first().click({ button: 'right' });
  assert.equal(await corner.count(), shown - 1, 'a right click dismisses one');
  await page.keyboard.press('x');
  await page.waitForTimeout(600); // they leave one after the other
  assert.equal(await corner.count(), 0, 'the corner is empty');
  assert.ok(await page.locator('#clear').isHidden());
  await shoot('7-news-dismissed');
  await page.locator('#close').click();
  await page.locator('#history').click();
  assert.equal(await history.count(), kept, 'the news is still there');
  // the mouse shows whom a click will pick, and clicking again goes through a pile
  await page.locator('#close').click();
  const pointed = page.locator('#pointed'),
    opened = page.locator('#content h2').first();
  let pile = null;
  for (const [x, y] of spots) {
    await page.mouse.move(x, y);
    // the page may skip one picture on a slow computer, but not two
    await page.evaluate(
      () =>
        new Promise(done =>
          requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(done, 25))),
        ),
    );
    const isPile = async () =>
      (await pointed.isVisible()) && /\+\d/.test(await pointed.innerText());
    if (!(await isPile())) continue;
    await page.waitForTimeout(150); // on a busy computer the name may still be of the last spot
    if (await isPile()) {
      pile = [x, y];
      break;
    }
  }
  assert.ok(pile, 'some cats are close together');
  await shoot('7-pile');
  const picks = [];
  for (let i = 0; i < 2; i++) {
    const name = (await pointed.innerText()).replace(/ \+\d+$/, '');
    await page.mouse.click(...pile);
    const card = await opened.innerText();
    assert.ok(card.startsWith(name), `a click picks the one shown: ${name}, not ${card}`);
    picks.push(name);
    await page.keyboard.press('Escape'); // the tray may lie over the pile
    await page.mouse.move(pile[0], pile[1]);
    // the name of the next one appears with the next picture
    await page.waitForFunction(
      old => !document.getElementById('pointed').textContent.startsWith(old),
      name,
    );
  }
  assert.notEqual(picks[0], picks[1], 'a second click picks the next one');
  // the news of a finished plan leads to what it made available, here cat houses
  const note = page.locator('.notice', { hasText: 'You can buy cat houses' });
  await openWindow('plans');
  await page.locator('[data-do=planner]').first().click();
  // the player works on it too, unless busy with something else
  if (await page.locator('[data-do=help]').isEnabled())
    await page.locator('[data-do=help]').click();
  await page.keyboard.press('Escape');
  await page.locator('#fastest').click();
  await note.waitFor({ timeout: 120000 }); // several days, and longer on a busy computer
  await page.locator('#pause').click();
  await page.waitForTimeout(800); // it has stopped bouncing
  await shoot('7-plan-finished');
  const before2 = await money();
  await note.locator('.read').click();
  await shoot('7-buy-a-cat-house');
  await page.locator('#content [data-do=buyHouse]').click();
  assert.match(await placing.innerText(), /where the cat house should go/);
  await clickUntil(() => placing.isHidden());
  assert.equal(await money(), before2 - 100, 'a cat house is paid for once it stands');
  assert.equal(await page.locator('[data-do=house]').count(), 1);
  await shoot('7-cat-houses');
  await page.locator('#close').click();
  // the map gets closer with the wheel, and a drag moves it without opening anything
  const sheet = () => page.locator('#sheet').boundingBox(),
    far = await sheet();
  await page.mouse.move(640, 380);
  await page.mouse.wheel(0, -400);
  const close = await sheet();
  assert.ok(close.width > far.width * 1.3, 'the wheel zooms');
  await page.mouse.down();
  await page.mouse.move(540, 340, { steps: 4 });
  await page.mouse.up();
  const moved = await sheet();
  assert.ok(Math.abs(moved.x - close.x + 100) < 2, 'a drag moves the map');
  assert.ok(await page.locator('#window').isHidden());
  await page.waitForTimeout(400); // drawn again at the new size
  await shoot('8-closer');
  // an event waits for a choice, and boxes for the frost are placed on the map
  await page.goto(`${pathToFileURL(page$).href}?hurry=10&seed=1002&event=frost`);
  await page.locator('#card .main').click();
  await page.locator('#fastest').click();
  await page.locator('#card h2', { hasText: 'A hard frost' }).waitFor({ timeout: 90000 });
  await shoot('9-event');
  await page.locator('[data-option=boxes]').click();
  assert.ok(await page.locator('#placing').isVisible());
  for (let y = 200; y < 600 && (await page.locator('#placing').isVisible()); y += 60)
    for (let x = 200; x < 1100 && (await page.locator('#placing').isVisible()); x += 90)
      await page.mouse.click(x, y);
  assert.ok(await page.locator('#placing').isHidden(), 'both boxes stand');
  await page.locator('#dock [data-window=you]').click();
  assert.match(await text('#content'), /Hard frost, day 6 to 10/);
  // with nothing done, the game waits for the last warning, and ends with the review
  await page.goto(`${pathToFileURL(page$).href}?hurry=40&seed=1002`);
  await page.locator('#card .main').click();
  await page.keyboard.press('m');
  await page.locator('#fastest').click(); // which also starts the clock
  const title = words => page.locator('#card h2', { hasText: words }).waitFor({ timeout: 90000 });
  await title('A last warning');
  await shoot('9-last-warning');
  assert.ok(await page.locator('#paused').isVisible());
  await page.locator('#card .main').click();
  assert.match(await page.locator('#content h2').first().innerText(), /^Food/);
  await page.locator('#showCity').click();
  assert.equal(await page.locator('.week i').count(), 7);
  assert.ok(await page.locator('[data-do=council]').isDisabled());
  await shoot('9-what-the-city-asks');
  await page.keyboard.press('Space');
  await title('You have been dismissed');
  await page.locator('.remembered summary').first().click();
  assert.ok((await page.locator('.remembered[open] .log li').count()) > 2, 'the story of a cat');
  await shoot('9-review');
  assert.deepEqual(errors, []);
  console.log('smoke test passed:', await text('#date'), '|', await text('#count'));
} catch (error) {
  // a picture of what went wrong
  const page = browser.contexts()[0]?.pages()[0];
  if (shots) await page?.screenshot({ path: join(shots, 'failed.png') });
  throw error;
} finally {
  await browser.close();
}
