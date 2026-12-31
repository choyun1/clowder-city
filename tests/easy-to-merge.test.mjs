// src/main.js is changed by many pull requests at once. These two habits keep
// them from meeting on the same line.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const lines = readFileSync(new URL('../src/main.js', import.meta.url), 'utf8').split('\n');

test('the imports of the page are in the order of their file names', () => {
  const files = lines.map(line => /^(?:import|\}) .*from '(.*)';$/.exec(line)?.[1]).filter(Boolean),
    ours = files.filter(name => name.startsWith('./')),
    copied = files.filter(name => name.startsWith('../'));
  assert.ok(ours.length > 10);
  assert.deepEqual(files, [...ours.toSorted(), ...copied.toSorted()]);
});

test('no line of HTML in the page is very long', () => {
  // 200 is a guess at where a line holds more than one person would change at a time
  const long = lines.flatMap((line, i) => (line.length > 200 && /<\w/.test(line) ? [i + 1] : []));
  assert.deepEqual(long, [], 'write these with markup, one element to a line');
});
