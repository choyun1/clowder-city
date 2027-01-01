// The land past the edges of the map: run with `npm test`.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as colony from '../src/colony.js';
import { planSurroundings, MARGIN } from '../src/surroundings.js';

const planOf = seed => {
  colony.startColony(seed);
  const land = colony.landOfMap();
  return { land, plan: planSurroundings(land, colony.randomFrom(seed)) };
};
const SEEDS = [5, 6, 7, 77, 1002, 2009];

test('the same street always has the same land around it', () => {
  assert.deepEqual(planOf(77).plan, planOf(77).plan);
});

test('roads and streams run on past the land that can be seen', () => {
  for (const seed of SEEDS) {
    const { land, plan } = planOf(seed),
      isOut = ([x, y]) =>
        x < -MARGIN.x || y < -MARGIN.y || x > land.width + MARGIN.x || y > land.height + MARGIN.y,
      isOnMap = ([x, y]) => x >= 0 && y >= 0 && x <= land.width && y <= land.height;
    assert.equal(plan.roads.length, land.roads.length);
    for (const { points } of [...plan.roads, ...plan.streams]) {
      assert.ok(isOut(points[0]) && isOut(points.at(-1)), `seed ${seed}`);
      const onMap = points.map(isOnMap),
        stretch = onMap.slice(onMap.indexOf(true), onMap.lastIndexOf(true) + 1);
      assert.ok(stretch.every(Boolean), `seed ${seed}: none comes back to the map`);
    }
  }
});

test('the houses and trees around the map are off it, and apart from each other', () => {
  for (const seed of SEEDS) {
    const { land, plan } = planOf(seed),
      touch = (a, b) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h,
      map = { x: 0, y: 0, w: land.width, h: land.height };
    assert.ok(plan.houses.length && plan.trees.length, `seed ${seed}`);
    plan.houses.forEach((house, i) => {
      assert.ok(!touch(house, map), `seed ${seed}`);
      assert.ok(!plan.houses.slice(0, i).some(other => touch(house, other)), `seed ${seed}`);
    });
    for (const [x, y] of plan.trees)
      assert.ok(![map, ...plan.houses].some(box => touch(box, { x, y, w: 0, h: 0 })));
  }
});
