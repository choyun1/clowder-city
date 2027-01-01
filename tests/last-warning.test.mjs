// The last warning and the sums at the end of a game. Run with: npm test
import test from 'node:test';
import assert from 'node:assert/strict';
import * as colony from '../src/colony.js';
import { isMet, warningAfter, WARNING } from '../src/last-warning.js';
import * as say from '../src/messages.js';
import { createProgram, RULES } from '../src/program.js';
import { catSums, sumsOf, toRemember } from '../src/review.js';
import { createStories } from '../src/stories.js';

const loss = (cause, amount, day = 20, count = 1) => ({ cause, amount, day, count, reason: cause }),
  when = { today: 20, firstDay: 21, yearDays: 56, permit: false },
  calm = { today: 27, manyThin: false, close: 0, lastComplaint: -Infinity, overdue: 0 };

test('a warning is about what cost the most in the last two weeks', () => {
  const warning = warningAfter(
    [
      loss('complaint', -5),
      loss('empty', -3, 19),
      loss('empty', -3, 18),
      loss('catsTaken', -8, 15, 2),
    ],
    when,
  );
  assert.equal(warning.need, 'neighbors');
  assert.deepEqual(warning.counts, { complaint: 1, catsTaken: 2 });
  assert.deepEqual([warning.firstDay, warning.until], [21, 27]);
  const late = warningAfter([loss('empty', -3), loss('complaint', -5, 6)], when);
  assert.equal(late.need, 'food', 'what is longer ago does not count');
});

test('only three kinds of losses lead to a warning', () => {
  const before = [loss('complaint', -5, 19)];
  for (const cause of ['council', 'bankrupt', 'inspectorIgnored', 'debt'])
    assert.equal(warningAfter([loss(cause, -10), ...before], when), null, cause);
  assert.equal(warningAfter([loss('askedNeighbors', 3), ...before], when), null, 'not a gain');
});

test('there is time for it before the year ends, and more with a permit', () => {
  const from = (firstDay, permit) =>
    warningAfter([loss('empty', -3)], { ...when, firstDay, permit });
  assert.equal(from(50, false).until, 56);
  assert.equal(from(51, false), null);
  assert.equal(from(21, true).until, 20 + WARNING.permitDays);
  assert.equal(from(50, true).until, 56, 'the 7 days where 9 would not fit');
  assert.equal(from(21, false).dismisses, true);
  assert.equal(from(50, false).dismisses, false);
});

test('what it takes to pass', () => {
  const food = { need: 'food', fed: [true, true, false, true, true, false] };
  assert.equal(isMet(food, calm), false);
  food.fed.push(true);
  assert.equal(isMet(food, calm), true);
  assert.equal(isMet(food, { ...calm, manyThin: true }), false);
  const neighbors = { need: 'neighbors', fed: [] };
  assert.equal(isMet(neighbors, calm), true);
  assert.equal(isMet(neighbors, { ...calm, close: 1 }), false);
  assert.equal(isMet(neighbors, { ...calm, lastComplaint: 25 }), false);
  assert.equal(isMet(neighbors, { ...calm, lastComplaint: 24 }), true);
  assert.equal(isMet({ need: 'loans', fed: [] }, { ...calm, overdue: 1 }), false);
});

test('every warning is told in whole sentences', () => {
  const counts = {
    food: { empty: 3, thin: 2, inspectorDispleased: 1 },
    neighbors: { complaint: 2, catsTaken: 1, askedNeighbors: 1 },
    loans: { lateLoan: 1 },
  };
  for (const need of ['food', 'neighbors', 'loans'])
    for (const dismisses of [true, false]) {
      const warning = { need, counts: counts[need], firstDay: 21, until: 27, dismisses, fed: [] },
        { happened, asks, stakes } = say.LAST_WARNING;
      for (const text of [happened(warning), asks(warning, WARNING), stakes(warning, WARNING)]) {
        assert.match(text, /^[A-Z].*\.$/);
        assert.doesNotMatch(text, /undefined|NaN/);
      }
    }
});

const SEED = 1002;
function untilWarned() {
  colony.startColony(SEED);
  const program = createProgram(SEED);
  while (!program.warning && !program.dismissed) program.step();
  return program;
}
function play(program, isDone) {
  while (!isDone()) program.step();
}

test('with nothing done, the city waits out its warning and then dismisses you', () => {
  const program = untilWarned(),
    { warning } = program;
  assert.ok(program.confidence < RULES.worried);
  assert.equal(warning.need, 'food');
  assert.equal(program.visitDay, 0);
  const money = program.money;
  program.askCouncil();
  assert.equal(program.money, money, 'no emergency money now');
  play(program, () => program.confidence === 0 || program.dismissed);
  assert.equal(program.dismissed, false, 'not at 0, but when the time is up');
  play(program, () => program.dismissed);
  assert.equal(colony.today(), warning.until + 1);
  assert.equal(warning.fed.length, WARNING.days);
  assert.ok(program.failedWarning);
});

test('feeding the cats passes a warning about food', () => {
  const program = untilWarned();
  play(program, () => {
    if (!program.task) program.begin('feed');
    return !program.warning;
  });
  assert.equal(program.dismissed, false);
  const passed = program.changes.find(({ cause }) => cause === 'warningPassed');
  assert.equal(passed.amount, WARNING.passed);
});

test('the sums of a game add up', () => {
  const program = untilWarned(),
    { helped, hurt } = sumsOf(program.changes),
    sum = list => list.reduce((total, { amount }) => total + amount, 0);
  assert.equal(sum(helped) + sum(hurt), sum(program.changes));
  for (const { cause } of [...helped, ...hurt]) assert.ok(say.SUMS[cause], cause);

  colony.startColony(SEED);
  const game = createProgram(SEED),
    stories = createStories(SEED);
  for (let i = 0; i < 12 * colony.STEPS_PER_DAY; i++) {
    game.step();
    stories.look(game.onlookers());
  }
  const sums = catSums(stories.allLives());
  assert.equal(sums.now, colony.livingCats().length);
  assert.equal(
    sums.start + sums.born + sums.came - sums.died - sums.left - sums.homes - sums.taken,
    sums.now,
  );
  const [first, second, third, ...more] = toRemember(stories.allLives());
  assert.equal(more.length, 0);
  assert.ok(first.story.length >= second.story.length && second.story.length >= third.story.length);
});
