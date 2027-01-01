// The player's working day: when tasks begin, working late, and long tasks that lose progress. Run with: npm test
import test from 'node:test';
import assert from 'node:assert/strict';
import * as colony from '../src/colony.js';
import { createProgram, RULES } from '../src/program.js';
import { TASK_HOURS, YOUR_DAY } from '../src/your-day.js';
import { PLANS, WORK_DAY } from '../src/plans.js';
import { untilHour } from './hours.mjs';

const SEED = 1002,
  HOUR = colony.STEPS_PER_HOUR;
function newGame() {
  colony.startColony(SEED);
  return createProgram(SEED);
}
function runHours(program, hours) {
  for (let step = 0; step < hours * HOUR; step++) program.step();
}
const near = (a, b, by = 0.05) => assert.ok(Math.abs(a - b) <= by, `${a} is not about ${b}`);

test('on the first day there is time to fill the bowls and hold an interview', () => {
  const program = newGame(),
    [first, second] = program.applicants;
  program.begin('feed');
  assert.equal(program.task, null, 'it waits for the day to begin');
  assert.equal(program.waiting, 'feed');
  untilHour(program, 8.05);
  assert.equal(program.task.kind, 'feed');
  program.begin('interview', first);
  assert.equal(program.task.kind, 'feed', 'too early, and not before the bowls are done');
  while (program.task) program.step();
  near(colony.hourNow(), 12, 0.6);
  assert.equal(colony.bowlsToFill().length, 0);
  untilHour(program, 12.5);
  program.begin('interview', first);
  while (program.task) program.step();
  near(colony.hourNow(), 16.5);
  assert.equal(first.interviews, 1);
  // the second runs late, and the next day begins that much later
  program.begin('interview', second);
  while (program.task) program.step();
  near(colony.hourNow(), 20.5);
  assert.equal(second.interviews, 1);
  near(program.yourDay.begins, 10.5, 0.1);
  program.begin('feed');
  untilHour(program, 10.3);
  assert.equal(program.task, null);
  untilHour(program, 10.6);
  assert.equal(program.task.kind, 'feed');
  untilHour(program, 18.5);
  near(program.yourDay.begins, YOUR_DAY.from, 1e-6);
});

test('some tasks can only begin at certain times, and nothing new begins after 6', () => {
  const program = newGame(),
    [applicant] = program.applicants,
    [resident] = program.neighbors.residents,
    begins = (kind, who, whom) => {
      program.begin(kind, who, whom);
      const began = program.task?.kind === kind;
      program.cancel();
      return began;
    };
  untilHour(program, 11.9);
  assert.ok(!begins('interview', applicant));
  assert.ok(!begins('talk', undefined, resident));
  assert.deepEqual(program.yourDay.next('interview'), { hour: 12, tomorrow: false });
  untilHour(program, 12.1);
  assert.ok(begins('interview', applicant));
  untilHour(program, 17.1);
  assert.ok(!begins('interview', applicant));
  assert.deepEqual(program.yourDay.next('interview'), { hour: 12, tomorrow: true });
  assert.ok(begins('talk', undefined, resident));
  assert.ok(begins('trap'));
  untilHour(program, 18.1);
  assert.ok(!begins('talk', undefined, resident));
  assert.equal(program.waiting, null, 'a talk cannot wait for the morning');
  assert.ok(!begins('trap'));
  program.begin('trap');
  assert.equal(program.waiting, 'trap');
  program.cancel();
  assert.equal(program.waiting, null);
});

test('a fundraiser takes three working days and goes on by itself each morning', () => {
  const program = newGame();
  program.begin('fundraiser');
  const { money } = program;
  for (const done of [10, 20]) {
    untilHour(program, 18.1);
    assert.equal(program.task, null);
    assert.equal(program.waiting, 'fundraiser');
    near(program.yourDay.done('fundraiser') / HOUR, done, 0.2);
  }
  untilHour(program, 17.5);
  assert.equal(program.task.kind, 'fundraiser');
  assert.ok(program.money < money + RULES.fundraiser);
  const came = [];
  while (colony.hourNow() < 18.2) {
    program.step();
    came.push(...program.collectIncome());
  }
  untilHour(program, 8.3, () => came.push(...program.collectIncome()));
  assert.deepEqual(came, [RULES.fundraiser]);
  assert.equal(program.task, null);
  assert.equal(program.yourDay.done('fundraiser'), 0);
});

test('a long task that is left alone for more than a day loses progress until nothing is left', () => {
  const program = newGame(),
    done = () => program.yourDay.done('fundraiser') / HOUR;
  untilHour(program, 8.1);
  program.begin('fundraiser');
  runHours(program, 9);
  program.begin('trap'); // put down for something else
  assert.equal(program.task.kind, 'trap');
  program.cancel();
  near(done(), 9);
  runHours(program, YOUR_DAY.grace);
  near(done(), 9);
  assert.ok(program.yourDay.isFading('fundraiser'));
  runHours(program, 24);
  near(done(), 9 - YOUR_DAY.fade);
  // a moment of work does not stop it, and 2 hours do
  untilHour(program, 9);
  const before = done();
  program.begin('fundraiser');
  runHours(program, 0.2);
  program.cancel();
  runHours(program, 2);
  assert.ok(done() < before + 0.2 - 0.3, 'it goes on fading');
  program.begin('fundraiser');
  near(program.hoursLeft('fundraiser'), TASK_HOURS.fundraiser - done());
  runHours(program, 2);
  program.cancel();
  assert.ok(!program.yourDay.isFading('fundraiser'));
  runHours(program, YOUR_DAY.grace + 5 * 24);
  assert.equal(done(), 0);
});

test('stopping a short task loses it, and a plan never fades', () => {
  const program = newGame();
  program.startPlan('vet');
  untilHour(program, 8.1);
  program.begin('feed');
  runHours(program, 1);
  program.begin('help');
  assert.equal(program.task.kind, 'feed', 'the bowls cannot be put down for it');
  program.cancel();
  near(program.hoursLeft('feed'), TASK_HOURS.feed, 1e-9);
  program.begin('help');
  runHours(program, 3);
  program.cancel();
  runHours(program, 72);
  near(program.plans.progress('vet') * PLANS.vet.days * WORK_DAY, 3 * HOUR, 1e-6);
});

test('checking on cats ends with the day', () => {
  const program = newGame();
  untilHour(program, 16);
  program.begin('watch');
  untilHour(program, 18.1);
  assert.equal(program.task, null);
  assert.equal(program.waiting, null);
  near(program.yourDay.begins, YOUR_DAY.from, 1e-6);
});
