// How people's steps and pouring are drawn, and that drawing never changes the game.
// Run with: npm test
import test from 'node:test';
import assert from 'node:assert/strict';
import * as colony from '../src/colony.js';
import { createProgram, RULES } from '../src/program.js';
import { walkOf } from '../src/people-walk.js';
import { jobShown } from '../src/people-jobs.js';
import { S } from '../vendor/cat-colony-sim/src/sim/shared-state.js';

RULES.sickChance = 0; // nobody is sick in these tests

const FRAME = 1 / 60;

// Feeds the cats yourself for a day, and calls draw() several times after each step, as
// the page does.
function feedForADay(draw) {
  colony.startColony(1002);
  const program = createProgram(1002);
  program.begin('feed');
  for (let step = 0; step < colony.STEPS_PER_DAY; step++) {
    colony.rememberPlaces();
    program.step();
    if (draw) for (const share of [0, 0.5, 1]) colony.drawBetween(share, () => draw(step));
  }
  return JSON.stringify([
    S.cats.map(({ id, x, y, E }) => [id, x, y, E]),
    S.stn.map(({ stock }) => stock),
  ]);
}

test('a bowl fills up while someone pours, and drawing changes nothing', () => {
  const you = colony.yourself,
    pours = new Map(); // the food shown in each bowl while you pour into it
  const drawn = feedForADay(() => {
    const bowl = colony.isOut(you()) && colony.poursInto(you());
    if (bowl) pours.set(bowl, [...(pours.get(bowl) ?? []), bowl.stock]);
  });
  assert.equal(pours.size, colony.bowlCount(), 'you pour food into every bowl');
  for (const shown of pours.values()) {
    assert.ok(shown[0] < shown.at(-1) / 4, 'it starts almost empty');
    assert.ok(new Set(shown).size > 10, 'and fills little by little');
  }
  assert.equal(drawn, feedForADay(null));
});

test('people step as they walk, and stand still while the game is paused', () => {
  const person = {},
    nowhere = { pouring: null, beside: null },
    at = { x: 100, y: 100, facing: 0 },
    walk = seconds => ({ ...walkOf(person, at, nowhere, seconds, 1).motion });
  for (let i = 0; i < 60; i++) {
    at.x += 80 * FRAME;
    walk(FRAME);
  }
  const { step, gait } = walk(0);
  assert.equal(gait, 1);
  assert.ok(step > 1.5 && step <= 2.7, `${step} strides in a second`);
  assert.deepEqual(walk(0), walk(0));
  for (let i = 0; i < 60; i++) walk(FRAME);
  assert.equal(walk(0).gait, 0, 'they stop when they arrive');
});

test('people turn the short way, and reach the bowl they pour into', () => {
  const person = {},
    bowl = { x: 178, y: 106 },
    at = { x: 200, y: 100, facing: 3 },
    look = pouring => walkOf(person, at, { pouring, beside: bowl }, FRAME, 1);
  look(null);
  at.facing = -3;
  const turned = look(null).facing;
  assert.ok(
    turned > 3 && turned < 2 * Math.PI - 3,
    `from 3 past pi, not back through 0: ${turned}`,
  );
  let shown;
  for (let i = 0; i < 60; i++) shown = look(bowl);
  assert.ok(Math.hypot(shown.x - bowl.x, shown.y - bowl.y) < 15.5, 'they are drawn beside it');
  assert.ok(shown.motion.pour > 0.99);
  const off = Math.atan2(bowl.y - at.y, bowl.x - at.x) - shown.facing;
  assert.ok(Math.abs(Math.sin(off)) < 0.01 && Math.cos(off) > 0, 'and face it');
});

// Two people work for 5 days, one of them with traps, which is long enough for several plays. look() sees everyone at work
// several times after each step, as the page does.
function workForDays(look) {
  colony.startColony(1002);
  const program = createProgram(1002);
  for (let i = 0; i < 2; i++) program.hire(program.applicants[0]);
  for (const { truth } of program.staff) truth.overlooks = 0;
  program.toggleTrapping(program.staff[0]);
  const [bowl] = colony.bowlsOut();
  program.traps.put(program.traps.places[0], colony.placeNear([bowl.x, bowl.y], 35));
  for (let step = 0; step < 5 * colony.STEPS_PER_DAY; step++) {
    colony.rememberPlaces();
    program.step();
    if (look)
      for (const share of [0.5, 1])
        colony.drawBetween(share, () => {
          for (const helper of program.helpers)
            if (colony.isOut(helper.person)) look(helper, jobShown(helper, share));
        });
  }
  return JSON.stringify([
    program.money,
    program.confidence,
    S.cats.map(({ id, x, y, E }) => [id, x, y, E]),
    program.staff.map(({ person }) => [person.x, person.y]),
  ]);
}

test('people are shown at work close by, and showing them changes nothing', () => {
  const kinds = new Set(),
    apart = [];
  const shown = workForDays((helper, job) => {
    const { person, doing } = helper,
      at = { ...colony.positionOf(person), facing: colony.facingOf(person) },
      toy = job?.kind === 'play' && job.isThere ? colony.toyOf(doing.cat) : null,
      { motion } = walkOf(person, at, { pouring: null, beside: null, job, toy }, FRAME, 1);
    if (!job?.isThere) return;
    kinds.add(job.kind);
    assert.ok(job.done >= 0 && job.done <= 1);
    assert.equal(motion.act.kind, job.kind);
    if (job.kind === 'play') apart.push(Math.hypot(at.x - job.target.x, at.y - job.target.y));
  });
  for (const kind of ['trap', 'check', 'play']) assert.ok(kinds.has(kind), kind);
  apart.sort((a, b) => a - b);
  const middle = apart[Math.floor(apart.length / 2)];
  assert.ok(middle < 24, `people play close to the cat: ${middle} px`);
  assert.equal(shown, workForDays(null));
});

test('people stop beside a dead cat, take up a pose, and give it up again', () => {
  const person = {},
    target = { x: 200, y: 100 },
    at = { x: 150, y: 100, facing: 0 },
    look = job => walkOf(person, at, { pouring: null, beside: null, job }, FRAME, 1),
    job = { kind: 'bury', target, apart: 25, isThere: false, done: 0 };
  while (at.x < target.x) {
    look(job);
    at.x += 1;
  }
  let shown;
  for (let i = 0; i < 60; i++) shown = look({ ...job, isThere: true, done: i / 60 });
  assert.ok(Math.abs(shown.x - 175) < 0.1, `on the side they came from, not on it: ${shown.x}`);
  assert.ok(shown.motion.act.much > 0.99);
  assert.ok(shown.motion.gait < 0.01, 'they stand still');
  for (let i = 0; i < 60; i++) shown = look(null);
  assert.equal(shown.motion.act, null);
});

test('cats stand at the bowl while they eat, for 1.2 seconds at Normal speed at most', () => {
  colony.startColony(1002);
  const program = createProgram(1002);
  const lasted = new Map(); // how many steps each cat has been eating
  let longest = 0,
    walkedOff = 0;
  for (let step = 0; step < 3 * colony.STEPS_PER_DAY; step++) {
    if (!program.task) program.begin('feed');
    const before = new Map(S.cats.map(cat => [cat, cat.meal]));
    program.step();
    for (const cat of S.cats) {
      const eats = cat.meal && cat.meal.left < colony.MEAL_STEPS;
      lasted.set(cat, eats ? (lasted.get(cat) ?? 0) + 1 : 0);
      if (eats && before.get(cat) === cat.meal && cat.moving) walkedOff++;
      longest = Math.max(longest, lasted.get(cat));
    }
  }
  assert.equal(longest, colony.MEAL_STEPS - 1, 'the last step of a meal ends it');
  assert.equal(walkedOff, 0);
});
