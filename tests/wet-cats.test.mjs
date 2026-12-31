// Which cats are shown as wet, and the drops that run off them. Run with: npm test
import test from 'node:test';
import assert from 'node:assert/strict';
import * as colony from '../src/colony.js';
import { dropsAt } from '../src/wet-cats.js';

test('a cat is shown as wet when its coat is, but not in the nest or at the clinic', () => {
  colony.startColony(1002);
  const [cat] = colony.livingCats();
  assert.equal(colony.isWetCat(cat), false, 'the game starts dry');
  cat.wc = 0.9;
  assert.equal(colony.isWetCat(cat), true);
  assert.equal(colony.isWetCat({ ...cat, nest: true }), false);
  assert.equal(colony.isWetCat({ ...cat, held: true }), false);
});

test('rain makes some cats wet, and they are dry again later', () => {
  colony.startColony(1002);
  const wet = new Set(),
    dried = new Set();
  for (let step = 0; step < 15 * colony.STEPS_PER_DAY && !dried.size; step++) {
    colony.runStep();
    for (const cat of colony.livingCats())
      if (colony.isWetCat(cat)) wet.add(cat.id);
      else if (wet.has(cat.id)) dried.add(cat.id);
  }
  assert.ok(wet.size, 'some got wet');
  assert.ok(dried.size, 'and one of them dried');
});

test('drops fall, fade, and start again', () => {
  const [early] = dropsAt(0.1, 0),
    [later] = dropsAt(0.9, 0),
    [ending] = dropsAt(1.35, 0),
    [again] = dropsAt(1.5, 0);
  assert.ok(later.y > early.y);
  assert.ok(ending.clear < 0.2);
  assert.ok(again.y < later.y);
  assert.notEqual(dropsAt(0, 1)[0].y, dropsAt(0, 2)[0].y, 'not all cats at once');
});
