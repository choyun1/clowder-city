// The office and the homes on the street, and how they are drawn.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as colony from '../src/colony.js';
import { LY } from '../vendor/cat-colony-sim/src/sim/map/tiles.js';

// the drawing files ask for the page's map when they load, and these tests draw nothing
globalThis.document = { getElementById: () => ({ getContext: () => null }) };
const { buildingsOn, roofLift } = await import('../vendor/cat-colony-sim/src/ui/buildings.js');

const SEEDS = [1001, 1002, 1039, 2009],
  partsOf = building => building.parts ?? [building];

test('the office is about as large as a home, and homes differ in size', () => {
  for (const seed of SEEDS) {
    colony.startColony(seed);
    const areas = LY[0].sheds.filter(({ k }) => k === 'house').map(({ w, h }) => w * h),
      { w, h } = colony.officeBox();
    assert.ok(w * h < 1.1 * 106 * 70, 'no larger than a large home');
    assert.ok(Math.max(...areas) > 1.2 * Math.min(...areas));
  }
});

test('the parts of a building stay on its ground and do not overlap', () => {
  for (const seed of SEEDS) {
    colony.startColony(seed);
    for (const building of buildingsOn(LY[0])) {
      const parts = partsOf(building);
      parts.forEach((a, i) => {
        assert.ok(a.x > building.x - 0.01 && a.x + a.w < building.x + building.w + 0.01);
        assert.ok(a.y > building.y - 0.01 && a.y + a.h < building.y + building.h + 0.01);
        for (const b of parts.slice(i + 1)) {
          const across = Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x),
            down = Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y);
          assert.ok(across < 0.01 || down < 0.01, 'two parts overlap');
        }
      });
    }
  }
});

test('a cat that rests on a building is drawn above its front wall', () => {
  colony.startColony(SEEDS[1]);
  for (const part of buildingsOn(LY[0]).flatMap(partsOf)) {
    if (part.look.patio || part.look.roof === 'porch') continue;
    const wallTop = part.y + part.h - part.look.wall;
    for (const across of [0.2, 0.5, 0.8])
      for (const down of [0.1, 0.5, 0.9]) {
        const x = part.x + across * part.w,
          y = part.y + down * part.h;
        assert.ok(y - roofLift({ x, y, moving: false }) <= wallTop + 0.01);
      }
  }
});

test('a cat house is among the buildings as soon as it is put down, until it is taken away', () => {
  colony.startColony(SEEDS[1]);
  const before = buildingsOn(LY[0]).length,
    house = colony.putHouse([500, 560]);
  assert.equal(buildingsOn(LY[0]).length, before + 1);
  colony.removeHouse(house);
  assert.equal(buildingsOn(LY[0]).length, before);
});
