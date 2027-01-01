// Checks when sounds play, and that they change nothing in the game. Run with: npm test
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import * as colony from '../src/colony.js';
import { createStories } from '../src/stories.js';
import { createProgram } from '../src/program.js';
import { createSoundscape, mixAt } from '../src/soundscape.js';

const SEED = 1002,
  FRESH = { moments: [], followed: null },
  QUIET = {
    collectIncome: () => [],
    isPlayedWith: () => false,
    traps: { newlyShut: () => false },
  };
const listener = () => {
  const heard = [];
  return { heard, scape: createSoundscape(SEED, sound => heard.push(sound)) };
};

// hires someone, opens a trap where cats walk, follows a cat, and plays for some days
function play({ withSound, days = 10 }) {
  colony.startColony(SEED);
  const stories = createStories(SEED),
    program = createProgram(SEED),
    { heard, scape } = listener(),
    caughtAt = [],
    trapAt = [];
  program.hire(program.applicants[0]);
  stories.follow(stories.allLives()[0]);
  const trap = program.traps.add([0, 0]);
  let full = false;
  for (let step = 0; step < days * colony.STEPS_PER_DAY; step++) {
    if (step % colony.STEPS_PER_DAY === 200) {
      const { x, y } = colony.livingCats()[3];
      program.traps.put(trap, [x, y]);
      program.traps.open(trap, colony.today());
    }
    program.step();
    stories.look(program.onlookers());
    const now = Boolean(trap.open?.caught);
    if (now && !full) caughtAt.push(step);
    full = now;
    if (withSound) {
      const before = heard.length;
      scape.listen({ stories, program }, step / colony.STEPS_PER_SECOND, 1);
      scape.background(step / colony.STEPS_PER_SECOND, 1, true);
      if (heard.slice(before).includes('trap')) trapAt.push(step);
    }
  }
  return {
    caughtAt,
    trapAt,
    heard,
    game: JSON.stringify([
      colony.livingCats().map(cat => [cat.id, colony.positionOf(cat)]),
      stories.news,
      program.money,
      program.confidence,
    ]),
  };
}
const loud = play({ withSound: true }),
  silent = play({ withSound: false });

test('sound changes nothing in the game', () => assert.equal(loud.game, silent.game));

test('a trap is heard in the step a cat walks in', () => {
  assert.ok(loud.caughtAt.length > 0, 'a cat walked into the trap');
  assert.deepEqual(loud.trapAt, loud.caughtAt);
});

test('the followed cat is heard at most once in 30 seconds, and not at high speeds', () => {
  colony.startColony(SEED);
  const { heard, scape } = listener(),
    hungry = { ...FRESH, moments: ['hungry'] },
    hear = (now, speed) => scape.listen({ stories: hungry, program: QUIET }, now, speed);
  for (let now = 0; now < 65; now++) hear(now, 1);
  assert.deepEqual(heard, ['asking', 'asking', 'asking']); // at 0, 30, and 60
  for (let now = 100; now < 200; now++) hear(now, 3);
  assert.equal(heard.length, 3);
});

test('a purr is heard once, when someone starts to play with the followed cat', () => {
  colony.startColony(SEED);
  const { heard, scape } = listener(),
    stories = { moments: [], followed: { cat: colony.livingCats()[0] } };
  for (let now = 0; now < 100; now++)
    scape.listen({ stories, program: { ...QUIET, isPlayedWith: () => now > 10 } }, now, 1);
  assert.deepEqual(heard, ['purr']);
});

test('coins are heard when a loan arrives, and not for daily donations', () => {
  colony.startColony(SEED);
  const program = createProgram(SEED);
  let coins = 0;
  const run = steps => {
    for (let i = 0; i < steps; i++) {
      program.step();
      coins += program.collectIncome().length;
    }
  };
  run(2 * colony.STEPS_PER_DAY);
  assert.equal(coins, 0);
  program.borrow('quick', 1000); // comes at once
  run(1);
  assert.equal(coins, 1);
});

test('snow muffles the background, and winter has no rain', () => {
  const light = [7, 17],
    at = (season, weather, howls) => mixAt({ season, hour: 12, light, weather, howls });
  assert.ok(at(3, 'snow').muffled);
  assert.ok(!at(3, 'clear').muffled);
  assert.equal(at(3, 'snow').rain, 0);
  assert.ok(at(0, 'rain').rain > 0);
  assert.ok(!at(0, 'rain').muffled);
  assert.equal(at(3, 'snow').howl, 0);
  assert.equal(at(3, 'snow', true).howl, 1);
  assert.equal(at(3, 'storm').howl, 1);
  assert.ok(at(1, 'storm').thunder > at(0, 'storm').thunder);
});

test('every recording is in the list of authors and licenses', () => {
  const folder = new URL('../src/recordings/', import.meta.url),
    list = readFileSync(new URL('README.md', folder), 'utf8');
  for (const file of readdirSync(folder).filter(name => name.endsWith('.mp3')))
    assert.ok(list.includes(file), `${file} is not in the list`);
});
