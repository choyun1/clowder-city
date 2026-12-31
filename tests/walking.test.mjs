// How people get about: round the water, straight across roads, and out of the way of cars. Run with: npm test
import test from 'node:test';
import assert from 'node:assert/strict';
import * as colony from '../src/colony.js';
import { createProgram, RULES } from '../src/program.js';
import { S } from '../vendor/cat-colony-sim/src/sim/shared-state.js';
import { inRoad } from '../vendor/cat-colony-sim/src/sim/routing.js';
import { createWays } from '../src/ways.js';

RULES.sickChance = 0; // nobody is sick in these tests

// Runs someone's days of checking on cats, and calls look() after each step they are out.
function checkOnCats(seed, days, who, look) {
  colony.startColony(seed);
  const program = createProgram(seed);
  if (who === 'staff') {
    const [applicant] = program.applicants;
    Object.assign(applicant.truth, { overlooks: 0 });
    program.hire(applicant);
  }
  for (let step = 0; step < days * colony.STEPS_PER_DAY; step++) {
    if (who === 'you' && !program.task) program.begin('watch');
    program.step();
    const person = who === 'you' ? colony.yourself() : program.staff[0].person;
    look(colony.isOut(person) ? person : null, step);
  }
}

for (const who of ['you', 'staff'])
  test(`nobody gets stuck at the water (${who})`, () => {
    let path = [],
      stop = [0, 0],
      walked = 0;
    checkOnCats(1002, 10, who, (person, step) => {
      if (!person || person.wait > 0 || !colony.isOnTheWay(person)) return (path = []);
      const [x, y] = person.route[0];
      if (Math.hypot(x - stop[0], y - stop[1]) > 60) path = []; // off to someone else, perhaps back the way they came
      stop = [x, y];
      path.push(colony.positionOf(person));
      walked++;
      if (path.length < 50) return;
      // 50 steps are an hour, in which people walk several hundred px. What counts is
      // how far apart the places they passed are, since a way round the water can lead
      // back to near where it began.
      const span = axis =>
          Math.max(...path.map(at => at[axis])) - Math.min(...path.map(at => at[axis])),
        reach = Math.hypot(span('x'), span('y'));
      path.shift();
      assert.ok(reach > 100, `stayed within ${reach} px for an hour, at step ${step}`);
    });
    assert.ok(walked > 500);
  });

test('nobody waits in the road or in the water, or is run through while waiting', () => {
  let waited = 0;
  checkOnCats(1003, 6, 'you', (person, step) => {
    if (!person || person.wait <= 0) return;
    waited++;
    const { x, y } = colony.positionOf(person);
    assert.ok(colony.canStandAt([x, y]), `waits at ${x}, ${y} at step ${step}`);
    for (const car of S.cars) {
      const dx = x - car.x,
        dy = y - car.y,
        along = Math.abs(dx * car.hx + dy * car.hy),
        beside = Math.abs(dy * car.hx - dx * car.hy);
      assert.ok(along > 22 || beside > 9, `a car drives through them at step ${step}`); // half a car's length and width
    }
  });
  assert.ok(waited > 800); // enough steps to have met a car or the water
});

test('cats come up to people at bowls, and not to those who only stop for a moment', () => {
  const comings = { bowl: 0, elsewhere: 0 };
  let stops = 0;
  colony.startColony(1002);
  const program = createProgram(1002),
    [applicant] = program.applicants;
  Object.assign(applicant.truth, { overlooks: 0 });
  program.hire(applicant);
  const [employee] = program.staff;
  for (let step = 0; step < 4 * colony.STEPS_PER_DAY; step++) {
    const { doing, person } = employee,
      wait = person.wait;
    program.step();
    const atBowl = Boolean(doing?.fills || doing?.guards);
    if (doing && !atBowl && wait > 1 && person.wait > 0) {
      stops++;
      assert.equal(person.wait, wait - 1, `the stop is as long as before, at step ${step}`);
    }
    comings[atBowl ? 'bowl' : 'elsewhere'] += S.cats.filter(cat => cat.fl === 'care').length;
  }
  assert.ok(stops > 100, `${stops} steps of stops`);
  assert.ok(comings.bowl > 0);
  assert.equal(comings.elsewhere, 0);
});

test('people cross a road straight, and do not walk along it', () => {
  let crossings = 0,
    visit = null,
    last = null;
  for (const seed of [1001, 1003])
    checkOnCats(seed, 5, 'you', (person, step) => {
      const at = person && colony.positionOf(person);
      if (at && last && inRoad(at.x, at.y)) {
        visit ??= { from: last, walked: 0 };
        visit.walked += Math.hypot(at.x - last.x, at.y - last.y);
      } else if (visit) {
        // roads are up to 40 px wide, and about 80 px across where two meet; the rest is for a bend, for
        // stepping back from a car, or for following a cat that moves
        assert.ok(visit.walked < 100, `walked ${visit.walked} px on a road, at step ${step}`);
        crossings++;
        visit = null;
      }
      last = at;
    });
  assert.ok(crossings > 10, `${crossings} crossings`);
});

// a map of 300 by 200 px, with a road down the middle and a creek with one bridge
const smallMap = createWays({
  width: 300,
  height: 200,
  square: 10,
  price: (x, y) => (y > 140 && y < 160 && x > 40 ? Infinity : x > 130 && x < 170 ? 6 : 1),
});
test('a planned way goes straight across a road and round the water', () => {
  assert.deepEqual(smallMap.plan([20, 20], [100, 90]), []); // nothing in between
  const along = smallMap.plan([125, 10], [175, 130]);
  assert.ok(along.length > 0);
  // going straight there would mean 96 px on the road, for a road 40 px wide
  const stops = [[125, 10], ...along, [175, 130]],
    price = stops.slice(1).reduce((sum, to, i) => sum + smallMap.priceOfLine(stops[i], to), 0);
  assert.ok(price < smallMap.priceOfLine([125, 10], [175, 130]) * 0.75);
  const round = smallMap.plan([250, 100], [250, 190]);
  assert.ok(round.some(([x]) => x < 40));
});
test('there is no planned way to where nobody can get', () => {
  const island = createWays({
    width: 100,
    height: 100,
    square: 10,
    price: x => (x > 40 && x < 60 ? Infinity : 1),
  });
  assert.equal(island.plan([10, 50], [90, 50]), null);
});

for (const who of ['you', 'staff'])
  test(`people walk around buildings (${who})`, () => {
    for (const seed of [1002, 1004, 1017])
      checkOnCats(seed, 5, who, (person, step) => {
        if (!person) return;
        const { x, y } = colony.positionOf(person);
        assert.ok(!colony.isInBuilding(x, y, -1), `in a building at ${x}, ${y}, step ${step}`);
      });
  });

test('nothing can be put on a building, and a cat in one is looked at from outside', () => {
  colony.startColony(1001);
  const { x, y } = colony.officeAt();
  assert.ok(!colony.canStandAt([x, y]));
  assert.ok(colony.canStandAt(colony.placeToSee({ x, y })));
});
