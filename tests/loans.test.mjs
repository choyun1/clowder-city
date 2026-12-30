// Loans on their own, without a colony. Run with: npm test
import test from 'node:test';
import assert from 'node:assert/strict';
import { YEAR_DAYS } from '../src/colony.js';
import { createLoans, toPayBack, LENDERS, LATE, COLLECTORS } from '../src/loans.js';

test('no loan is free, and none is due after the year', () => {
  for (const [id, { amounts, days }] of Object.entries(LENDERS)) {
    for (const amount of amounts) assert.ok(toPayBack(id, amount) > amount);
    const loans = createLoans();
    assert.equal(loans.refusal(id, YEAR_DAYS - days, 100), null);
    assert.equal(loans.refusal(id, YEAR_DAYS - days + 1, 100), 'year');
  }
});

test('each lender has its own conditions', () => {
  const loans = createLoans();
  assert.equal(loans.refusal('fund', 1, 39), 'confidence');
  assert.equal(loans.refusal('bank', 1, 59), 'confidence');
  assert.equal(loans.refusal('quick', 1, 1), null);
  loans.borrow('quick', 1000, 1);
  assert.equal(loans.refusal('quick', 1, 100), 'open');
  assert.equal(loans.refusal('bank', 1, 100), 'other');
  assert.equal(loans.refusal('fund', 1, 100), null);
});

test('falling behind costs more, then takes half of what comes in', () => {
  const loans = createLoans();
  loans.borrow('quick', 1000, 1);
  assert.deepEqual(loans.collect(14, 5000).results, []);
  const first = loans.collect(15, 250);
  assert.equal(first.taken, 250);
  assert.equal(first.results[0].paid, false);
  assert.equal(loans.owed(), 1100);
  assert.equal(loans.open[0].due, 15 + LATE.days);
  assert.equal(loans.claim(400), 0, 'not yet');
  loans.collect(22, 0);
  assert.equal(loans.owed(), 1210);
  assert.equal(loans.claim(400), 200);
  assert.equal(loans.claim(4000), 1010, 'no more than is owed');
  assert.equal(loans.open.length, 0);
});

test('at the end of the year lenders take what they can, and the rest costs confidence', () => {
  const loans = createLoans();
  assert.equal(loans.pointsLost(), 0);
  loans.borrow('quick', 1000, 42);
  assert.equal(loans.collectAll(1000), 1000);
  assert.equal(loans.owed(), 250);
  assert.equal(loans.pointsLost(), 3);
  assert.equal(loans.collectAll(400), 250);
  assert.equal(loans.pointsLost(), 0);
});

test('a third missed payment brings collectors, who take everything until it is paid', () => {
  const loans = createLoans();
  loans.borrow('quick', 1000, 1);
  for (const day of [15, 22]) loans.collect(day, 0);
  const third = loans.collect(29, 13);
  assert.equal(third.results[0].loan.missed, 3);
  assert.equal(loans.owed(), 1500); // 1,250 and twice 10%, rounded, less 13
  loans.sendCollectors(30);
  assert.equal(loans.open.length, 0);
  assert.equal(loans.owed(), 1500 * (1 + COLLECTORS.fee));
  assert.equal(loans.collectors.until, 36);
  assert.equal(loans.refusal('quick', 30, 100), 'collectors');
  assert.equal(loans.seize(800), 800);
  assert.equal(loans.seize(5000), 1075, 'no more than is owed');
  assert.equal(loans.collectors, null);
});
