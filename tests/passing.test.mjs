// Who comes in and goes off at the edge of the map: run with `npm test`.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as colony from '../src/colony.js';
import { createPassing } from '../src/passing.js';
import { S } from '../vendor/cat-colony-sim/src/sim/shared-state.js';

const ALWAYS = { hasLeft: () => true, cameIn: () => true },
  passingOn = roads => createPassing({ width: 1000, height: 650 }, roads);

test('an animal that appears at the edge is drawn walking in from outside', () => {
  const passing = passingOn([]),
    cat = { x: 8, y: 300 },
    now = new Map([[cat, 'cat']]);
  passing.animalsStep(now, ALWAYS);
  assert.ok(passing.isComingIn(cat));
  const places = [];
  for (let i = 0; i < 60; i++) {
    places.push(...passing.animals(1));
    passing.animalsStep(now, ALWAYS);
  }
  assert.ok(places[0].x < -40 && places[0].opacity < 0.5, 'far out and faint at first');
  assert.ok(
    places.every(({ x }, i) => !i || x >= places[i - 1].x),
    'always inward',
  );
  assert.ok(Math.abs(places.at(-1).x - 8) < 2, 'and then where it really is');
  assert.ok(!passing.isComingIn(cat));
  assert.deepEqual([cat.x, cat.y], [8, 300], 'it was never moved');
});

test('one that appears in the middle, or was there from the start, does not', () => {
  const passing = passingOn([]),
    [inWoods, before] = [
      { x: 400, y: 300 },
      { x: 5, y: 300 },
    ];
  passing.know([before]);
  passing.animalsStep(new Map([inWoods, before].map(cat => [cat, 'cat'])), ALWAYS);
  assert.equal(passing.animals(1).length, 0);
});

test('an animal that leaves goes on from where it was, and fades', () => {
  const passing = passingOn([]),
    cat = { x: 500, y: 636 };
  passing.know([cat]);
  passing.animalsStep(new Map([[cat, 'cat']]), ALWAYS);
  passing.animalsStep(new Map(), ALWAYS);
  const [first] = passing.animals(1);
  assert.deepEqual([first.x, first.y, first.opacity, first.isGone], [500, 636, 1, true]);
  let last = first;
  for (let i = 0; i < 100 && passing.animals(1).length; i++) {
    [last] = passing.animals(1);
    passing.animalsStep(new Map(), ALWAYS);
  }
  assert.ok(last.y > 700 && last.opacity < 0.1);
  assert.equal(passing.animals(1).length, 0);
});

test('a car drives on past the edge after the simulator has taken it away', () => {
  const passing = passingOn([{ from: 60, to: 1060 }]),
    car = { ri: 0, s: 1040, dir: 1, col: '#fff' },
    pasts = [];
  for (; car.s < 1130; car.s += 22) {
    passing.carsStep([car]);
    pasts.push(passing.cars(1)[0].past);
  }
  for (let i = 0; i < 5; i++) {
    passing.carsStep([]);
    pasts.push(passing.cars(1)[0].past);
  }
  assert.ok(pasts.every((past, i) => !i || Math.abs(past - pasts[i - 1] - 22) < 1e-9));
  passing.forgetCar(car);
  assert.equal(passing.cars(1).length, 0);
});

test('drawing those who cross the edge leaves the colony as it was', () => {
  colony.startColony(1002);
  colony.runStep(); // one who leaves in the very first step has not been seen here yet
  const leaver = S.cats.find(cat => cat.age > 2000 && !cat.nest);
  Object.assign(leaver, {
    x: 12,
    y: 200,
    leaving: true,
    leaveX: 2,
    leaveY: 200,
    tgt: null,
    dec: 0,
  });
  let crossed = 0;
  const everyone = () =>
    JSON.stringify(
      [...S.cats, ...S.wild, ...S.cars].map(({ x, y, head, h, moving, sleep, dead }) => [
        ...[x, y, head, h],
        ...[moving, sleep, dead],
      ]),
    );
  for (let i = 0; i < 1500; i++) {
    colony.rememberPlaces();
    colony.runStep();
    const before = everyone(),
      count = S.cats.length;
    colony.drawBetween(0.5, passers => {
      crossed += passers.length;
      assert.equal(S.cats.length + S.wild.length >= count, true);
    });
    assert.equal(everyone(), before);
  }
  assert.ok(crossed > 0, 'someone crossed');
  assert.ok(!S.cats.includes(leaver));
});
