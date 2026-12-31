import { test } from 'node:test';
import assert from 'node:assert/strict';
import { swellAt } from '../src/swell.js';
import { bowlSign } from '../src/bowl-sign.js';
import { trapSign } from '../src/trap-sign.js';

test('a sign rests at its largest and smallest, and glides between', () => {
  const sizes = Array.from({ length: 2200 }, (_, i) => swellAt(i / 1000)),
    nearTheEnds = sizes.filter(size => Math.abs(size - 1) > 0.08).length / sizes.length,
    largestStep = Math.max(...sizes.slice(1).map((size, i) => Math.abs(size - sizes[i])));
  assert.ok(Math.max(...sizes) < 1.101 && Math.min(...sizes) > 0.899);
  assert.ok(nearTheEnds > 0.6, 'a plain sine wave would be there 41% of the time');
  assert.ok(
    largestStep < 0.001,
    'it never jumps: less than a thousandth in a thousandth of a second',
  );
});

test('only the signs that ask for something move', () => {
  const moves = html => html.includes('class="swell"');
  assert.ok(moves(bowlSign({ x: 0, y: 0 }, 0)));
  assert.ok(!moves(bowlSign({ x: 0, y: 0 }, 0.5)));
  assert.ok(moves(trapSign([0, 0], 1, 'nobody', 1)));
  for (const kind of ['open', 'caught']) assert.ok(!moves(trapSign([0, 0], 1, kind, 1)));
});
