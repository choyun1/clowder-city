// How people's steps and pouring are drawn, and that drawing never changes the game.
// Run with: npm test
import test from 'node:test';
import assert from 'node:assert/strict';
import * as colony from '../src/colony.js';
import { createProgram } from '../src/program.js';
import { walkOf } from '../src/people-walk.js';
import { S } from '../vendor/cat-colony-sim/src/sim/shared-state.js';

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
