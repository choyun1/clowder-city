// Plays the player's side of the game without a page. Run with: npm test
import test from 'node:test';
import assert from 'node:assert/strict';
import * as colony from '../src/colony.js';
import { createProgram, RULES, TASK_DAYS } from '../src/program.js';

const SEED = 1002;
function newGame() {
  colony.startColony(SEED);
  return createProgram(SEED);
}
function runDays(program, days) {
  const reports = [];
  for (let step = 0; step < days * colony.STEPS_PER_DAY; step++) {
    const report = program.step();
    if (report) reports.push(report);
  }
  return reports;
}

test('doing nothing gets you dismissed before the year is out', () => {
  const program = newGame();
  let days = 0;
  while (!program.dismissed && days < colony.YEAR_DAYS) {
    runDays(program, 1);
    days++;
  }
  assert.ok(program.dismissed);
  assert.ok(days > 8, `dismissed after only ${days} days`);
});

test('you can do only one thing at a time', () => {
  const program = newGame(),
    [candidate] = program.candidates;
  program.begin('interview', { candidate, question: 'reliability' });
  program.begin('feed');
  assert.equal(program.task.kind, 'interview');
  assert.deepEqual(candidate.known, []);
  const reports = runDays(program, TASK_DAYS.interview);
  assert.equal(reports.length, 1);
  assert.deepEqual(candidate.known, ['reliability']);
  assert.equal(program.task, null);
});

test('filling the bowls feeds the cats and costs money', () => {
  const program = newGame();
  program.begin('feed');
  runDays(program, 1);
  assert.ok(program.money < RULES.money - 5, `$${program.money} left`);
  assert.equal(program.changes.length, 0, 'the city saw full bowls');
});

test('food never costs more than there is', () => {
  const program = newGame();
  program.hire(program.candidates[0]);
  while (program.money > 20) runDays(program, 1);
  runDays(program, 2);
  assert.ok(program.money >= 0);
});

test('a new caretaker costs money and starts the next morning', () => {
  const program = newGame(),
    [candidate, other] = program.candidates;
  program.hire(candidate);
  assert.equal(program.money, RULES.money - RULES.hireCost);
  runDays(program, 1);
  assert.equal(program.caretaker.fed + program.caretaker.missed, 0);
  runDays(program, 3);
  assert.equal(program.caretaker.fed + program.caretaker.missed, 3);
  program.hire(other);
  assert.equal(program.caretaker.name, other.name);
});

test('the same choices give the same game', () => {
  const play = () => {
    const program = newGame();
    program.begin('feed');
    runDays(program, 1);
    program.hire(program.candidates[1]);
    runDays(program, 4);
    return JSON.stringify([
      program.money,
      program.confidence,
      colony.livingCats().map(cat => [cat.id, colony.positionOf(cat)]),
    ]);
  };
  assert.equal(play(), play());
});
