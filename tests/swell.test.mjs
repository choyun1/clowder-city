import { test } from 'node:test';
import assert from 'node:assert/strict';
import { swellAt } from '../src/swell.js';
import { bowlSign } from '../src/bowl-sign.js';
import { trapSign, annoyedSign } from '../src/trap-sign.js';

const SHADOW = { x: 3, y: 3, strength: 0.3 },
  NAMES = ['bowl 100 200', 'bowl 300 200', 'trap 1', 'trap 2', 'trap 3', 'neighbor Ada'];

test('a sign rests at its largest and smallest, and glides between', () => {
  for (const name of NAMES) {
    const sizes = Array.from({ length: 10000 }, (_, i) => swellAt(i / 1000, name)),
      nearTheEnds = sizes.filter(size => Math.abs(size - 1) > 0.08).length / sizes.length,
      largestStep = Math.max(...sizes.slice(1).map((size, i) => Math.abs(size - sizes[i])));
    assert.ok(Math.max(...sizes) < 1.101 && Math.min(...sizes) > 0.899);
    assert.ok(nearTheEnds > 0.55, 'a plain sine wave would be there 41% of the time');
    assert.ok(largestStep < 0.001, 'it never jumps');
  }
});

test('each sign keeps its own rhythm', () => {
  // how long a sign takes to come back to the middle, going up
  const swell = name => {
    const ups = [];
    for (let i = 1; ups.length < 2; i++)
      if (swellAt((i - 1) / 1000, name) < 1 && swellAt(i / 1000, name) >= 1) ups.push(i / 1000);
    return ups;
  };
  for (const [i, name] of NAMES.entries())
    for (const other of NAMES.slice(i + 1)) {
      const [start, end] = swell(name),
        [otherStart, otherEnd] = swell(other),
        apart = Math.abs(start - otherStart) + Math.abs(end - otherEnd);
      assert.ok(apart > 0.03, `${name} and ${other} move together: ${apart}`);
    }
});

test('all signs are the same size, and only those that ask for something move', () => {
  const signs = [
      bowlSign({ x: 0, y: 0 }, 0),
      trapSign([0, 0], 1, 'nobody', SHADOW),
      annoyedSign([0, 0], 'Ada "the cook"'),
    ],
    scaleOf = html => html.match(/scale\(([\d.]+)\)"><g class="mapSign"/)[1];
  assert.equal(new Set(signs.map(scaleOf)).size, 1);
  for (const sign of signs) assert.match(sign, /class="mapSign" data-swell="[^"]+">/);
  assert.doesNotMatch(bowlSign({ x: 0, y: 0 }, 0.5), /data-swell/);
  for (const kind of ['open', 'caught'])
    assert.doesNotMatch(trapSign([0, 0], 1, kind, SHADOW), /mapSign/);
});
