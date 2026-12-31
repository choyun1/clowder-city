// The clock, the seasons, and how far staff get in a day. Run with: npm test
import test from 'node:test';
import assert from 'node:assert/strict';
import * as colony from '../src/colony.js';
import { rattle } from '../src/rattle.js';
import * as say from '../src/messages.js';
import { createProgram, RULES } from '../src/program.js';
import { S } from '../vendor/cat-colony-sim/src/sim/shared-state.js';

RULES.sickChance = 0; // nobody is sick in these tests

const SEED = 1002;

test('the clock never jumps, and winter days are short but not dark by three', () => {
  colony.startColony(SEED);
  const days = [];
  let before = colony.clockNow();
  for (let step = 0; step < colony.YEAR_DAYS * colony.STEPS_PER_DAY; step++) {
    if (step % colony.STEPS_PER_DAY === 0) days.push(colony.daylight());
    colony.runStep();
    const now = colony.clockNow(),
      minutes = (now - before) * 60;
    assert.ok(minutes > 0 && minutes < 15, `${minutes} minutes in one step, day ${days.length}`);
    before = now;
  }
  const lengths = days.map(([first, last]) => last - first),
    longest = days[lengths.indexOf(Math.max(...lengths))],
    shortest = days[lengths.indexOf(Math.min(...lengths))];
  assert.ok(longest[0] < 5 && longest[1] > 20, String(longest));
  assert.ok(shortest[0] > 7 && shortest[1] > 16.5 && shortest[1] < 17.5, String(shortest));
});

test('everyone has one shift a day, whatever the hour it starts', () => {
  for (const from of [9, 5, 22]) {
    colony.startColony(SEED);
    const program = createProgram(SEED),
      [applicant] = program.applicants;
    program.hire(applicant);
    const employee = program.staff[0];
    Object.assign(employee, { from });
    Object.assign(employee.truth, { overlooks: 0 });
    const starts = [],
      gaps = [];
    let was = false;
    for (let step = 0; step < 10 * colony.STEPS_PER_DAY; step++) {
      program.step();
      const now = program.attendance(employee) === 'working';
      if (now && !was) starts.push(colony.clockNow());
      was = now;
    }
    assert.ok(starts.length >= 7, `${starts.length} shifts from ${from}`);
    for (const start of starts)
      assert.ok(Math.abs((start % 24) - from) < 0.3, `started at ${start % 24}, not ${from}`);
    for (let i = 1; i < starts.length; i++) gaps.push(Math.round((starts[i] - starts[i - 1]) / 24));
    assert.deepEqual([...new Set(gaps)].sort(), [1, 2], 'one a day, apart from the day off');
    assert.equal(gaps.filter(gap => gap === 2).length, 1);
  }
});

test('a shift that starts about when the day changes still has one line a day', () => {
  colony.startColony(SEED);
  const program = createProgram(SEED),
    [applicant] = program.applicants;
  program.hire(applicant);
  const [employee] = program.staff;
  Object.assign(employee, { from: 6 });
  Object.assign(employee.truth, { overlooks: 0 });
  // the day change passes 6 in the morning on day 3
  for (let step = 0; step < 8 * colony.STEPS_PER_DAY; step++) program.step();
  const days = employee.history.map(({ day }) => day);
  assert.ok(days.length >= 6);
  days.forEach((day, i) => assert.equal(day, days[0] + i, String(days)));
});

test('one person can fill both bowls and check on several cats in a day', () => {
  colony.startColony(SEED);
  const program = createProgram(SEED),
    [applicant] = program.applicants;
  Object.assign(applicant.truth, { overlooks: 0 });
  program.hire(applicant);
  let checks = 0;
  const filled = new Set();
  for (let step = 0; step < 4 * colony.STEPS_PER_DAY; step++) {
    program.step();
    checks += program.collectChecked().length;
    for (const bowl of colony.bowlsOut()) if (colony.lastFilled(bowl) > 0) filled.add(bowl);
  }
  assert.equal(filled.size, colony.bowlsOut().length);
  assert.ok(checks >= 30, `${checks} checks in 3 shifts`);
});

test("staff walk at a person's pace, and still get round to most cats", () => {
  colony.startColony(SEED);
  const program = createProgram(SEED),
    [applicant] = program.applicants;
  Object.assign(applicant.truth, { overlooks: 0 });
  program.hire(applicant);
  const { person } = program.staff[0],
    checked = new Set(),
    cats = colony.livingCats().length;
  let before = null;
  for (let step = 0; step < 8 * colony.STEPS_PER_DAY; step++) {
    if (step % 100 === 0 && program.stock < 640 && !program.ordered) program.orderFood(1);
    program.step();
    for (const { cat } of program.collectChecked()) checked.add(cat);
    const at = colony.isOut(person) ? { ...colony.positionOf(person) } : null;
    if (at && before) assert.ok(Math.hypot(at.x - before.x, at.y - before.y) < 6.5);
    before = at;
  }
  assert.ok(checked.size > cats * 0.7, `${checked.size} of ${cats} cats checked in a week`);
});

test('a cat is checked once a day, and only people who like cats play with them', () => {
  const plays = {};
  for (const likes of [-1, 1]) {
    colony.startColony(SEED);
    const program = createProgram(SEED),
      [applicant] = program.applicants;
    Object.assign(applicant.truth, { overlooks: 0 });
    Object.assign(applicant.truth, { likes });
    program.hire(applicant);
    plays[likes] = 0;
    const checkedAt = new Map();
    for (let step = 0; step < 6 * colony.STEPS_PER_DAY; step++) {
      if (step % 100 === 0 && program.stock < 640 && !program.ordered) program.orderFood(1);
      program.step();
      plays[likes] += program.collectPlayed().length;
      for (const { cat } of program.collectChecked()) {
        assert.ok(!(step - checkedAt.get(cat) < 16 * colony.STEPS_PER_HOUR), 'once a day');
        checkedAt.set(cat, step);
      }
    }
  }
  assert.equal(plays[-1], 0);
  assert.ok(plays[1] >= 4, `${plays[1]} times in 5 shifts`);
});

test('drawing between two steps leaves everyone where they were', () => {
  colony.startColony(SEED);
  for (let i = 0; i < 300; i++) {
    colony.rememberPlaces();
    colony.runStep();
  }
  const places = () => colony.livingCats().map(cat => ({ ...colony.positionOf(cat) })),
    real = places();
  let halfway;
  colony.drawBetween(0.5, () => (halfway = places()));
  assert.deepEqual(places(), real);
  assert.notDeepEqual(halfway, real);
});

test('a cat in a trap is shaken while it is drawn, and only then', () => {
  colony.startColony(SEED);
  colony.rememberPlaces();
  const [cat] = colony.livingCats(),
    trap = colony.openTrap([cat.x, cat.y], colony.STEPS_PER_HOUR);
  Object.assign(cat, { inTrap: trap });
  const { x } = cat;
  let shaken;
  colony.drawBetween(
    0.5,
    () => (shaken = cat.x - x),
    each => (each === trap ? 3 : 0),
  );
  assert.equal(shaken, 3);
  assert.equal(cat.x, x);
});

test('a trap rattles in bouts, never far, with a rest between them', () => {
  const moves = Array.from({ length: 660 }, (_, i) => rattle(i / 100, 1));
  assert.deepEqual(rattle(-0.5, 1), { x: 0, tilt: 0 }, 'not before it begins');
  assert.ok(moves.some(({ x }) => Math.abs(x) > 1));
  assert.ok(moves.every(({ x, tilt }) => Math.abs(x) <= 3 && Math.abs(tilt) <= 5));
  assert.ok(moves.filter(({ x, tilt }) => !x && !tilt).length > 200, 'it rests');
});

test('cars and prey are drawn between two steps too', () => {
  colony.startColony(SEED);
  const moved = { cars: 0, prey: 0 },
    kinds = Object.keys(moved),
    placesOf = kind => S[kind].map(({ x, y, hx, hy }) => [x, y, hx, hy]);
  // from midnight to noon, when there is traffic
  for (let i = 0; i < colony.STEPS_PER_DAY / 2; i++) {
    const before = new Map(kinds.flatMap(kind => S[kind].map(each => [each, [each.x, each.y]])));
    colony.rememberPlaces();
    colony.runStep();
    const real = kinds.map(placesOf);
    colony.drawBetween(0.5, () => {
      kinds.forEach((kind, k) =>
        S[kind].forEach((each, n) => {
          const [x, y] = real[k][n],
            [oldX, oldY] = before.get(each) ?? [x, y],
            far = Math.hypot(x - oldX, y - oldY);
          if (!far || far > 50) return;
          assert.ok(Math.abs(each.x - (x + oldX) / 2) < 1e-6, `${kind} halfway`);
          assert.ok(Math.abs(each.y - (y + oldY) / 2) < 1e-6, `${kind} halfway`);
          moved[kind]++;
        }),
      );
    });
    assert.deepEqual(kinds.map(placesOf), real);
  }
  for (const kind of kinds) assert.ok(moved[kind] > 0, `${kind} moved`);
});

test('the time is told to ten minutes', () => {
  for (const [hour, text] of [
    [0, '12:00 am'],
    [9, '9:00 am'],
    [12.5, '12:30 pm'],
    [14.99, '2:50 pm'],
    [23.999, '11:50 pm'],
  ])
    assert.equal(say.time(hour), text);
});
