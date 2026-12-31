// How people get about: round the water, and out of the way of cars. Run with: npm test
import test from 'node:test';
import assert from 'node:assert/strict';
import * as colony from '../src/colony.js';
import { createProgram } from '../src/program.js';
import { S } from '../vendor/cat-colony-sim/src/sim/shared-state.js';

// Runs someone's days of checking on cats, and calls look() after each step they are out.
function checkOnCats(seed, days, who, look) {
  colony.startColony(seed);
  const program = createProgram(seed);
  if (who === 'staff') {
    const [applicant] = program.applicants;
    Object.assign(applicant.person, { rel: 1, hardy: 1 }); // never stays home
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
  Object.assign(applicant.person, { rel: 1, hardy: 1 });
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
