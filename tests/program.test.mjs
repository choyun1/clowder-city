// Plays the player's side of the game without a page. Run with: npm test
import test from 'node:test';
import assert from 'node:assert/strict';
import * as colony from '../src/colony.js';
import * as say from '../src/messages.js';
import { throughLayers } from '../src/people-looks.js';
import { createProgram, wageFor, RULES, SCALES, BALANCE } from '../src/program.js';
import { untilHour } from './hours.mjs';

const SEED = 1002;
function newGame() {
  colony.startColony(SEED);
  return createProgram(SEED);
}
function runDays(program, days, each = () => {}) {
  for (let step = 0; step < days * colony.STEPS_PER_DAY; step++) {
    program.step();
    each();
  }
}
// someone hired who is never sick and overlooks no bowl
function hireSteady(program, changes = {}) {
  const [applicant] = program.applicants;
  RULES.sickChance = 0;
  Object.assign(applicant.truth, { overlooks: 0, food: 0, eye: 1, likes: 0, ...changes });
  program.hire(applicant);
  return program.staff.at(-1);
}

test('doing nothing gets you dismissed before the year is out', () => {
  const program = newGame();
  let days = 0,
    warned = false;
  while (!program.dismissed && days < colony.YEAR_DAYS) {
    runDays(program, 1);
    warned ||= program.collectNews().some(({ text }) => /sending an inspector/.test(text));
    days++;
  }
  assert.ok(program.dismissed);
  assert.ok(days > 8, `dismissed after only ${days} days`);
  assert.ok(warned, 'an inspector came first');
  assert.ok(program.changes.some(({ reason }) => reason === say.REASONS.inspectorIgnored));
});

test('you can do only one thing at a time', () => {
  const program = newGame(),
    [applicant] = program.applicants;
  untilHour(program, 13);
  program.begin('interview', applicant);
  program.begin('feed');
  assert.equal(program.task.kind, 'interview');
  runDays(program, 1);
  assert.equal(program.task, null);
  assert.equal(applicant.interviews, 1);
});

test('what an interview shows always holds the truth, and a second one narrows it', () => {
  // the interview itself is quick to test: give it many people
  for (let seed = 1; seed <= 6; seed++) {
    colony.startColony(SEED);
    const program = createProgram(seed),
      [applicant] = program.applicants;
    let before = SCALES;
    untilHour(program, 13);
    for (let round = 0; round < 2; round++) {
      program.begin('interview', applicant);
      program.task.ends = program.task.began + 1;
      runDays(program, 2 / colony.STEPS_PER_DAY);
      for (const trait of say.TRAITS) {
        const [low, high] = applicant.known[trait],
          truth = applicant.truth[trait];
        assert.ok(low <= truth + 1e-9 && truth <= high + 1e-9, `${trait} ${low} ${truth} ${high}`);
        assert.ok(low >= before[trait][0] - 1e-9 && high <= before[trait][1] + 1e-9);
        assert.match(say.describeTrait(trait, [low, high]), /\.$/);
        assert.doesNotMatch(say.describeTrait(trait, [low, high]), /undefined|NaN/);
      }
      before = applicant.known;
    }
  }
});

test('night hours and overtime cost more', () => {
  assert.equal(wageFor(9, 8), 8 * 15);
  assert.equal(wageFor(22, 8), 8 * 15 * 1.2);
  assert.equal(wageFor(9, 10), 8 * 15 + 2 * 15 * 1.5);
  assert.equal(wageFor(22, 9), 8 * 15 * 1.2 + 15 * 1.5); // the ninth hour starts at 6 am
});

test('staff start the next day, keep their hours, fill the bowls, and are paid', () => {
  const program = newGame(),
    gloria = hireSteady(program);
  program.setHours(gloria, 22, 8);
  assert.equal(program.money, RULES.money - RULES.hireCost);
  runDays(program, 1);
  assert.equal(gloria.came, 0);
  const hours = new Set();
  runDays(program, 1, () => gloria.working && hours.add(Math.floor(colony.hourNow() + 1e-6)));
  assert.deepEqual([...hours], [22, 23, 0, 1, 2, 3, 4, 5]);
  runDays(program, 1 / 24);
  assert.equal(gloria.came, 1);
  assert.ok(Math.abs(program.money - (RULES.money - RULES.hireCost - 144 + 25)) < 3);
  assert.ok(program.stock < RULES.bag, 'food was put out');
});

test('someone beside an empty bowl fills it even if cats come first on their list', () => {
  const program = newGame(),
    amir = hireSteady(program);
  program.raiseJob(amir, 'watch');
  assert.deepEqual(amir.jobs, ['watch', 'feed', 'guard']);
  runDays(program, 1.13); // to just after 9 am, when Amir begins
  assert.equal(amir.doing.job, 'watch');
  // put them beside a bowl, with nothing on hand
  const [{ place }] = colony.bowlsToFill();
  [amir.person.x, amir.person.y] = place;
  amir.doing = null;
  colony.standStill(amir.person, 0);
  program.step();
  assert.equal(amir.doing.job, 'feed');
  assert.equal(amir.doing.why, 'near');
});

test('staff put out more when asked, by how generous they are', () => {
  const out = (portion, food) => {
    const program = newGame();
    program.setPortion(portion);
    hireSteady(program, { food });
    runDays(program, 2);
    return program.foodYesterday.out;
  };
  const usual = out(1, 0);
  assert.ok(Math.abs(usual - 36) < 2, `${usual} ounces for 36 cats`);
  assert.ok(Math.abs(out(1.5, 0) / usual - 1.5) < 0.05);
  assert.ok(Math.abs(out(1, -30) / usual - 0.7) < 0.05);
});

test('an empty storeroom feeds nobody, and orders come the next morning', () => {
  const program = newGame();
  hireSteady(program);
  program.setPortion(4);
  while (program.stock > 1) runDays(program, 1);
  runDays(program, 1);
  assert.ok(program.stock >= 0);
  assert.ok(program.collectNews().some(({ text }) => text === say.PROGRAM.outOfFood.text));
  const money = program.money;
  program.orderFood(2);
  assert.equal(program.money, money - 2 * RULES.bagPrice);
  assert.ok(program.stock < 1);
  const left = program.stock; // less than an ounce, too little to put out
  runDays(program, 1);
  assert.ok(Math.abs(program.stock - (left + 2 * RULES.bag)) < 1e-6);
});

test('emergency money costs confidence and slows down hiring', () => {
  const program = newGame();
  program.askCouncil();
  assert.equal(program.confidence, RULES.confidence + RULES.councilPrice);
  assert.equal(hireSteady(program).startsDay, 3);
});

test('turning someone down makes room for a new applicant within days', () => {
  const program = newGame(),
    [first] = program.applicants;
  program.dismissApplicant(first);
  assert.equal(program.applicants.length, 2);
  runDays(program, RULES.newApplicantDays[1] + 1);
  assert.equal(program.applicants.length, 3);
  assert.ok(!program.applicants.includes(first));
});

test('only money limits how many people you hire: a job ad brings more the next morning', () => {
  const program = newGame();
  RULES.sickChance = 0;
  while (program.applicants.length) program.hire(program.applicants[0]);
  const { money } = program;
  program.placeAd();
  program.placeAd();
  assert.equal(program.money, money - 2 * RULES.adPrice);
  assert.equal(program.applicants.length, 0, 'not before tomorrow');
  assert.equal(program.answering, 2 * RULES.adBrings);
  runDays(program, 1);
  assert.equal(program.answering, 0);
  // one more may have come without the ad
  assert.ok(program.applicants.length >= 2 * RULES.adBrings);
  assert.ok(
    program.collectNews().some(({ text }) => text === say.PROGRAM.adAnswered(6).text),
    'the news says so',
  );
  while (program.applicants.length && program.money >= RULES.hireCost)
    program.hire(program.applicants[0]);
  assert.ok(program.staff.length >= 9);
  const names = [...program.staff, ...program.applicants].map(({ name }) => name);
  assert.equal(new Set(names).size, names.length);
  program.orderFood(Math.floor(program.money / RULES.bagPrice)); // too little is left for an ad
  while (program.money >= RULES.adPrice) program.placeAd();
  const before = program.answering;
  program.placeAd();
  assert.equal(program.answering, before);
});

test('people who are not paid quit', () => {
  const program = newGame(),
    name = hireSteady(program).name;
  program.orderFood(Math.floor(program.money / RULES.bagPrice));
  runDays(program, 7);
  assert.equal(program.staff.length, 0);
  assert.ok(program.collectNews().some(({ text }) => text === say.PROGRAM.quit(name).text));
  assert.ok(program.money >= 0);
});

test('the same choices give the same game', () => {
  const play = () => {
    const program = newGame();
    program.begin('feed');
    runDays(program, 1);
    program.hire(program.applicants[1]);
    runDays(program, 3);
    return JSON.stringify([
      program.money,
      program.stock,
      program.confidence,
      colony.livingCats().map(cat => [cat.id, colony.positionOf(cat)]),
    ]);
  };
  assert.equal(play(), play());
});

test('a loan is paid back with its fee on the due day', () => {
  const program = newGame();
  program.begin('feed');
  program.borrow('quick', 1000);
  assert.equal(program.money, RULES.money + 1000);
  program.borrow('quick', 2500);
  assert.equal(program.loans.open.length, 1, 'one loan from each lender');
  program.borrow('bank', 1500);
  assert.equal(program.loans.open.length, 1, 'the bank asks for more confidence');
  const [loan] = program.loans.open;
  assert.equal(loan.due, 15);
  loan.due = 2;
  runDays(program, 2);
  assert.equal(program.loans.open.length, 0);
  const without = newGame();
  without.begin('feed');
  runDays(without, 2);
  assert.ok(Math.abs(without.money - program.money - 250) < 1e-6, 'it cost its fee and no more');
});

test('money from the fund comes the next morning', () => {
  const program = newGame();
  program.borrow('fund', 500);
  assert.equal(program.money, RULES.money);
  runDays(program, 1);
  assert.ok(program.money > RULES.money + 500);
});

// a game in which collectors come at the end of the first day
function bankruptGame(owed) {
  const program = newGame();
  program.begin('feed');
  program.borrow('quick', 1000);
  program.orderFood(Math.floor(program.money / RULES.bagPrice)); // no cash left
  Object.assign(program.loans.open[0], { missed: 2, due: 1, owed });
  runDays(program, 1);
  return program;
}

test('collectors sell the food and close the program after 7 days', () => {
  const program = bankruptGame(9000);
  assert.ok(program.loans.collectors);
  assert.ok(program.stock < 1 && program.ordered < 0.01, 'the food is sold');
  assert.ok(program.loans.owed() < 9000 * 1.25 - 40 * RULES.bagPrice * 0.5);
  program.borrow('fund', 500);
  assert.equal(program.loans.open.length, 0, 'nobody lends');
  runDays(program, 6);
  assert.equal(program.ruined, false);
  assert.ok(program.money < 1e-6, 'they take every dollar');
  runDays(program, 1);
  assert.equal(program.ruined, true);
});

test('a small debt can be paid off, and the program goes on', () => {
  const program = bankruptGame(1900);
  // the food was worth about $2,000; owe a little more than that
  assert.ok(program.loans.owed() > 0 && program.loans.owed() < 590);
  const confidence = program.confidence;
  program.begin('fundraiser');
  runDays(program, 4); // the money comes on the third evening, and they take it at the end of that day
  assert.equal(program.loans.collectors, null);
  assert.equal(program.ruined, false);
  assert.ok(program.confidence <= confidence - 15);
  assert.ok(program.money > 0);
});

test('each game has its own people, and the same number brings the same ones back', () => {
  const met = rules => {
    colony.startColony(SEED);
    return createProgram(SEED, rules).applicants.map(({ name, age, truth }) => [name, age, truth]);
  };
  assert.deepEqual(met({ people: 5 }), met({ people: 5 }));
  assert.notDeepEqual(met({ people: 5 }), met({ people: 6 }));
  assert.notDeepEqual(met({ people: 5 }), met({ people: 5, balanced: true }));
});

test('in a balanced game the first applicants are equally good, in different ways', () => {
  for (let people = 0; people < 40; people++) {
    colony.startColony(SEED);
    const { applicants } = createProgram(SEED, { people, balanced: true }),
      careful = [];
    for (const { truth } of applicants) {
      const care = 1 - truth.overlooks / SCALES.overlooks[1];
      assert.ok(Math.abs(BALANCE.care * care + truth.eye - BALANCE.total) < 1e-9);
      assert.ok(truth.eye >= -1e-9 && truth.eye <= 1 + 1e-9);
      assert.ok(careful.every(other => Math.abs(other - care) >= BALANCE.apart - 1e-9));
      careful.push(care);
    }
  }
  // however far apart the first two are, there is room for a third
  assert.ok(BALANCE.range[1] - BALANCE.range[0] > 4 * BALANCE.apart);
});

test('looks come with the person, differ in clothes, and do not follow what someone is like', () => {
  const looks = people => {
    colony.startColony(SEED);
    return createProgram(SEED, { people }).applicants.map(({ look }) => look);
  };
  assert.deepEqual(looks(4), looks(4));
  assert.notDeepEqual(looks(4), looks(5));
  for (let people = 0; people < 30; people++)
    assert.equal(new Set(looks(people).map(({ clothes }) => clothes)).size, 3);
  assert.equal(throughLayers('#ffffff', [[0, 0, 0, 0.5]]), 'rgb(128,128,128)');
});

test('the program says who came to work, and why someone is not there', () => {
  const program = newGame(),
    employee = hireSteady(program);
  assert.equal(program.attendance(employee), 'off');
  const seen = new Set(),
    arrivals = [];
  runDays(program, 2, () => {
    seen.add(program.attendance(employee));
    arrivals.push(...program.collectArrivals());
  });
  assert.deepEqual([...seen], ['off', 'working']);
  assert.equal(arrivals.length, employee.came);
  assert.ok(arrivals.length && arrivals.every(arrived => arrived === employee));
  assert.equal(employee.since, RULES.firstHour);
  RULES.sickChance = 1;
  const sickAt = [];
  runDays(program, 1, () => {
    if (program.attendance(employee) === 'sick') sickAt.push(colony.hourNow());
  });
  RULES.sickChance = 0;
  const hours = (sickAt.length / colony.STEPS_PER_HOUR).toFixed(1);
  assert.equal(hours, '8.0', 'only during the hours they should have worked');
  assert.equal(employee.sick, 1);
  assert.ok(
    program.collectNews().some(({ text }) => text === say.PROGRAM.sick(employee.name).text),
  );
});

test('everyone has one day off a week, on the day the player picks', () => {
  const program = newGame(),
    first = hireSteady(program),
    second = hireSteady(program);
  assert.deepEqual([first.dayOff, second.dayOff], [6, 5], 'Sunday and Saturday');
  const offAt = { hours: new Set(), days: new Set() };
  runDays(program, 14, () => {
    if (program.attendance(first) !== 'dayOff') return;
    offAt.hours.add(Math.floor(colony.hourNow()));
    offAt.days.add(program.weekday);
  });
  const daysOff = ({ history }) =>
    history.filter(({ away }) => away === 'dayOff').map(({ day }) => day);
  assert.deepEqual(daysOff(first), [7, 14]);
  assert.deepEqual(daysOff(second), [6, 13]);
  assert.equal(offAt.hours.size, 24, 'from midnight to midnight');
  assert.ok(offAt.days.has(6));
  assert.equal(say.PANEL.workDay(first.history.find(({ day }) => day === 7)), 'Day off.');
  program.setDayOff(first, 2);
  runDays(program, 4);
  assert.deepEqual(daysOff(first), [7, 14, 17], 'the Wednesday');
});

test('moving the day off again and again does not keep it from coming', () => {
  const program = newGame(),
    employee = hireSteady(program);
  let inARow = 0,
    most = 0;
  for (let day = 0; day < 20; day++) {
    program.setDayOff(employee, (program.weekday + 3) % 7); // always 3 days from now
    const { came } = employee;
    runDays(program, 1);
    inARow = employee.came > came ? inARow + 1 : 0;
    most = Math.max(most, inARow);
  }
  assert.equal(most, RULES.mostInARow);
});

test('a careless person leaves bowls unfilled, their card counts them, and someone else can fill them', () => {
  const program = newGame(),
    careless = hireSteady(program, { overlooks: 10 });
  runDays(program, 4);
  assert.equal(careless.history[0].feed, 0);
  assert.equal(careless.history[0].overlooked, colony.bowlCount());
  assert.match(say.PANEL.workDay(careless.history[0]), /^Overlooked \d bowls/);
  assert.match(say.PANEL.shown(careless.history)[0], /^Overlooked (\d+) of \1 bowls/);
  const before = careless.history.reduce((sum, { overlooked }) => sum + overlooked, 0),
    careful = hireSteady(program);
  runDays(program, 1); // their first day is tomorrow
  const counted = careless.history.reduce((sum, { overlooked }) => sum + overlooked, 0);
  runDays(program, 2);
  assert.ok(careful.history.some(({ feed }) => feed === colony.bowlCount()));
  assert.ok(before < counted);
  assert.equal(
    careless.history.reduce((sum, { overlooked }) => sum + overlooked, 0),
    counted,
    'a bowl that someone else filled does not count',
  );
});

test('the card lists what someone did, and their food shows how they work', () => {
  const program = newGame(),
    employee = hireSteady(program, { food: -20 });
  runDays(program, 6);
  const { history } = employee;
  assert.equal(history.filter(({ came }) => came).length, employee.came);
  assert.equal(history[0].day, 2);
  assert.ok(history[0].feed > 0 && history[0].feed <= colony.bowlCount());
  assert.match(say.PANEL.workDay(history[0]), /^Filled \d+ bowls/);
  assert.ok(say.PANEL.shown(history).some(text => /about 20% less than/.test(text)));
  RULES.sickChance = 1;
  runDays(program, 1);
  RULES.sickChance = 0;
  assert.equal(say.PANEL.workDay(history.at(-1)), 'Day off.', 'on the seventh day');
});
