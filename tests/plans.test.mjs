// The tree of plans, and what each one changes, without a page. Run with: npm test
import test from 'node:test';
import assert from 'node:assert/strict';
import * as colony from '../src/colony.js';
import * as say from '../src/messages.js';
import { createProgram, RULES } from '../src/program.js';
import { createPlans, planSpeed, PLANS, BRANCHES, EFFECTS, WORK_DAY } from '../src/plans.js';
import { createStories } from '../src/stories.js';
import { COLLECTORS } from '../src/loans.js';
import { TRAPS } from '../src/traps.js';
import { untilHour } from './hours.mjs';

const SEED = 1002,
  DAY = colony.STEPS_PER_DAY;
function newGame() {
  colony.startColony(SEED);
  return createProgram(SEED);
}
function runSteps(program, steps) {
  for (let step = 0; step < steps; step++) program.step();
}
// finishes a plan at once
function finish(program, id) {
  program.plans.start(id);
  program.plans.advance(PLANS[id].days * WORK_DAY);
  assert.ok(program.plans.has(id));
}
// someone works here whom this cat trusts, standing beside it
function trustedHelper(program, cat) {
  program.hire(program.applicants[0]);
  const [employee] = program.staff;
  employee.person.mem.set(cat.id, { tr: 0.9 });
  return employee;
}
const grown = () =>
  colony
    .livingCats()
    .filter(cat => !colony.isKitten(cat) && !colony.isNeutered(cat) && !colony.kittensInNest(cat));

test('every plan is in one branch and has its words', () => {
  const listed = BRANCHES.flatMap(({ steps }) => steps);
  assert.deepEqual([...listed].sort(), Object.keys(PLANS).sort());
  assert.deepEqual([...listed].sort(), Object.keys(say.PLANS_TEXT.plans).sort());
});

test('a plan moves only while someone works on it, and each one more adds less', () => {
  assert.deepEqual([0, 1, 2, 3, 4, 5].map(planSpeed), [0, 1, 1.3, 1.5, 1.6, 1.7]);
  const program = newGame();
  program.startPlan('permit');
  const worked = () => program.plans.progress('permit') * PLANS.permit.days; // work days
  runSteps(program, DAY);
  assert.equal(worked(), 0, 'nobody works on it');
  program.begin('help');
  runSteps(program, DAY);
  assert.ok(Math.abs(worked() - 10 / 8) < 0.02, 'an hour of the player is an hour of work');
});

test('staff work on the plan at the office if it is on their list', () => {
  const program = newGame();
  for (let i = 0; i < 2; i++) program.hire(program.applicants[0]);
  const [first, second] = program.staff;
  program.togglePlanning(first);
  assert.equal(program.planners, 1);
  assert.deepEqual(first.jobs, ['feed', 'plan', 'watch', 'guard'], 'the bowls come first');
  program.startPlan('vet');
  let atDesk = 0,
    before = 0;
  for (let step = 0; step < 4 * DAY; step++) {
    program.step();
    const now = program.plans.progress('vet'),
      busy = first.doing?.job === 'plan' && !colony.isOnTheWay(first.person);
    assert.notEqual(second.doing?.job, 'plan');
    if (now > before) atDesk++;
    if (now > before) assert.ok(busy || first.doing?.job !== 'plan', 'only from the office');
    before = now;
  }
  assert.ok(Math.abs(before * PLANS.vet.days * WORK_DAY - atDesk) < 1e-6);
  assert.ok(atDesk > WORK_DAY, 'more than one work day in 4 days');
  assert.ok(first.history.some(({ plan }) => plan > 0));
  assert.match(say.PANEL.workDay({ came: true, plan: 3 }), /Worked on plans for 3 hours/);
  program.togglePlanning(first);
  assert.ok(!first.jobs.includes('plan'));
  assert.equal(program.planners, 0);
});

test('help needs a plan, keeps its work if stopped, and ends with the plan', () => {
  const program = newGame();
  program.begin('help');
  assert.equal(program.task, null, 'there is nothing to help with');
  program.startPlan('vet');
  untilHour(program, 9);
  program.begin('help');
  runSteps(program, 100);
  program.cancel();
  assert.ok(Math.abs(program.plans.progress('vet') * PLANS.vet.days * WORK_DAY - 100) < 1e-6);
  program.plans.advance(PLANS.vet.days * WORK_DAY - 150);
  program.begin('help');
  runSteps(program, 60);
  assert.ok(program.plans.has('vet'));
  assert.equal(program.task, null, 'the player is free again');
  const done = program.collectNews().filter(({ text }) => /^Plan finished/.test(text));
  assert.deepEqual(
    done.map(({ short }) => short),
    ['Vet partner: ready'],
  );
});

test('one plan at a time; a plan that waits keeps its progress and is paid for once', () => {
  const program = newGame();
  program.startPlan('vet');
  assert.equal(program.money, RULES.money - PLANS.vet.price);
  runSteps(program, 50);
  program.startPlan('records');
  assert.equal(program.plans.current, 'records');
  const before = program.plans.progress('vet');
  runSteps(program, 50);
  assert.equal(program.plans.progress('vet'), before);
  const money = program.money;
  program.startPlan('vet');
  assert.equal(program.money, money);
  assert.equal(program.plans.current, 'vet');
});

test('a plan is refused without money, once done, and if it is not built yet', () => {
  const plans = createPlans();
  assert.equal(plans.refusal('vet', PLANS.vet.price - 1), 'money');
  assert.equal(plans.refusal('vet', PLANS.vet.price), null);
  assert.equal(plans.refusal('foster', 1e6), 'soon');
  plans.start('vet');
  assert.equal(plans.refusal('vet', 1e6), 'current');
  assert.equal(plans.advance(PLANS.vet.days * WORK_DAY), 'vet');
  assert.equal(plans.refusal('vet', 1e6), 'done');
  assert.equal(plans.advance(1), null);
});

test('a feeding permit makes complaints cost less and empty bowls more', () => {
  const lost = permit => {
    const program = newGame();
    if (permit) finish(program, 'permit');
    const [resident] = program.neighbors.residents;
    // nobody feeds the cats on day 1, and one neighbor has had enough
    program.neighbors.look = () => ({ close: [], complaints: [resident], controlAt: null });
    runSteps(program, DAY);
    const amount = reason => program.changes.find(change => change.reason === reason)?.amount;
    return [amount(say.REASONS.complaint(resident.name)), amount(say.REASONS.empty)];
  };
  assert.deepEqual(lost(false), [RULES.complaint, RULES.emptyDay]);
  assert.deepEqual(lost(true), [EFFECTS.complaint, EFFECTS.emptyDay]);
});

test('with cat records each check teaches twice as much', () => {
  const eyes = records => {
    const program = newGame();
    if (records) finish(program, 'records');
    program.begin('watch');
    let checked = [];
    for (let step = 0; step < DAY / 2 && !checked.length; step++) {
      program.step();
      checked = program.collectChecked();
    }
    return checked[0].eye;
  };
  assert.equal(eyes(false), RULES.yourEye);
  assert.equal(eyes(true), RULES.yourEye * EFFECTS.recordsLearning);
});

test('staff take a cat that trusts them to the vet, and it comes back neutered', () => {
  const program = newGame(),
    stories = createStories(SEED),
    [cat] = grown();
  trustedHelper(program, cat);
  assert.equal(program.vetRefusal(cat, 'neuter'), 'plan');
  assert.equal(program.tripPrice('neuter'), TRAPS.surgery);
  finish(program, 'vet');
  assert.equal(program.tripPrice('neuter'), EFFECTS.surgery);
  assert.equal(program.vetRefusal(cat, 'neuter'), null);
  program.sendToVet(cat, 'neuter');
  assert.equal(program.vetTripOf(cat), 'neuter');
  let taken = [];
  for (let step = 0; step < 3 * DAY && !taken.length; step++) {
    program.staff[0].person.mem.get(cat.id).tr = 0.9;
    program.step();
    taken = program.collectVetted();
  }
  assert.equal(taken[0]?.cat, cat);
  assert.ok(colony.isNeutered(cat));
  assert.equal(program.vetTripOf(cat), null);
  assert.equal(program.neutered, 1);
  assert.equal(program.vetRefusal(cat, 'treat'), 'away');
  stories.takenToVet(cat, taken[0].name, 'neuter');
  assert.match(stories.lifeOf(cat.id).story.at(-1).text, / took (her|him) to the vet\./);
  for (let step = 0; step < DAY; step++) {
    program.step();
    stories.look();
  }
  assert.match(
    stories
      .lifeOf(cat.id)
      .story.map(({ text }) => text)
      .join(),
    /back from the vet, neutered/,
  );
  assert.ok(colony.livingCats().includes(cat));
  assert.ok(!cat.held, 'it is back within a day');
});

test('the vet treats wounds, and refuses cats that trust nobody or cannot be neutered', () => {
  const program = newGame(),
    [cat, shy] = grown();
  const { person } = trustedHelper(program, cat);
  finish(program, 'vet');
  assert.equal(program.vetRefusal(shy, 'treat'), 'trust');
  cat.litter = [{ age: 0, dead: null, mom: cat }];
  assert.equal(program.vetRefusal(cat, 'neuter'), 'nursing');
  assert.equal(program.vetRefusal(cat, 'treat'), null);
  Object.assign(cat, { wound: 0.8, abscess: true });
  colony.takeToVet(cat, person, 'treat');
  assert.equal(colony.woundOf(cat), null);
  assert.ok(person.mem.get(cat.id).tr < 0.9, 'it trusts them a little less');
});

test('what a check finds wrong with a cat is marked, and the vet clears it', () => {
  newGame();
  const stories = createStories(SEED),
    [cat] = grown(),
    life = stories.lifeOf(cat.id);
  Object.assign(cat, { wound: 0, abscess: false, uri: 500 });
  assert.equal(say.troubleOf(life), null, 'nobody has noticed yet');
  stories.checkedOn(cat, 0.5);
  assert.equal(say.troubleOf(life).text, 'cat flu');
  cat.wound = 0.8;
  stories.checkedOn(cat, 0.5);
  assert.equal(say.VET.heals(say.troubleOf(life).text), 'Heals a deep wound');
  stories.takenToVet(cat, 'Anna', 'treat');
  assert.equal(say.troubleOf(life), null);
});

test('cat houses are placed on open ground, and cats sleep in them', () => {
  const program = newGame();
  finish(program, 'houses');
  assert.equal(program.houses.length, 0, 'the plan brings none by itself');
  const office = colony.officeAt(),
    { money } = program;
  assert.equal(program.buyHouse([office.x, office.y]), false);
  assert.equal(program.money, money, 'nothing is paid for a house that does not fit');
  const [bowl] = colony.bowlsOut();
  let spot = null;
  for (let i = 0; i < 300 && !spot; i++) {
    const angle = i * 2.4,
      far = 40 + i / 2,
      at = [bowl.x + Math.cos(angle) * far, bowl.y + Math.sin(angle) * far];
    if (colony.canPutHouse(at)) spot = at;
  }
  assert.ok(program.buyHouse(spot));
  assert.equal(program.money, money - EFFECTS.housePrice);
  assert.equal(program.buyHouse(spot), false, 'two cannot stand in one place');
  const [house] = program.houses;
  assert.equal(program.moveHouse(house, [office.x, office.y]), false);
  assert.deepEqual(house.spot, spot);
  let most = 0;
  for (let hour = 0; hour < 5 * 24; hour++) {
    runSteps(program, DAY / 24);
    most = Math.max(most, colony.catsInHouse(house.spot));
  }
  assert.ok(most > 0, 'cats use it');
});

test('collectors sell cat houses for half their price', () => {
  const program = newGame();
  finish(program, 'houses');
  for (let x = 60; x < 900; x += 20) program.buyHouse([x, 300]);
  assert.equal(program.houses.length, EFFECTS.mostHouses);
  assert.equal(program.houseRefusal(), 'full');
  program.loans.borrow('quick', 5000, colony.today());
  const [loan] = program.loans.open;
  Object.assign(loan, { due: colony.today(), missed: 2 });
  program.orderFood(20); // little money is left
  program.orderFood(5);
  runSteps(program, DAY);
  assert.ok(program.loans.collectors);
  assert.equal(program.houses.length, 0);
  const sold = program.collectNews().map(({ text }) => text);
  assert.ok(
    sold.includes(
      say.PROGRAM.housesSold(
        EFFECTS.mostHouses,
        EFFECTS.mostHouses * EFFECTS.housePrice * COLLECTORS.resale,
      ).text,
    ),
  );
});

test('the same seed and choices give the same game with plans', () => {
  const play = () => {
    const program = newGame();
    program.hire(program.applicants[0]);
    for (const id of ['vet', 'houses']) finish(program, id);
    for (let x = 60; x < 900 && !program.houses.length; x += 20) program.buyHouse([x, 300]);
    assert.equal(program.houses.length, 1);
    runSteps(program, 3 * DAY);
    return JSON.stringify([
      program.money,
      program.confidence,
      colony.livingCats().map(({ id, x, y }) => [id, x, y]),
    ]);
  };
  assert.equal(play(), play());
});

test('a trap waits for money only below the price of the vet partner', () => {
  const program = newGame(),
    trap = program.buyTrap([400, 400]);
  program.hire(program.applicants[0]);
  program.setJobs(program.staff[0], ['trap']);
  program.startPlan('permit');
  program.startPlan('vet');
  program.startPlan('houses');
  // leaves $50, between the two prices; the last bag is a part of one
  program.orderFood((program.money - 50) / RULES.bagPrice);
  assert.ok(Math.abs(program.money - 50) < 0.01);
  assert.equal(program.trapState(trap).kind, 'money');
  finish(program, 'vet');
  assert.notEqual(program.trapState(trap).kind, 'money');
});
