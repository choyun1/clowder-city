// Neighbors, traps, and moving bowls, without a page. Run with: npm test
import test from 'node:test';
import assert from 'node:assert/strict';
import * as colony from '../src/colony.js';
import * as say from '../src/messages.js';
import { createProgram, RULES } from '../src/program.js';
import { TRAPS, spotFor } from '../src/traps.js';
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
function hireSteady(program) {
  const [applicant] = program.applicants;
  RULES.sickChance = 0;
  applicant.truth.overlooks = 0;
  program.hire(applicant);
  return program.staff.at(-1);
}
// makes a neighbor as annoyed as this, 1 being the point of complaining
function annoy(resident, much, cause = 'noise') {
  const { neighbor } = resident;
  for (const each in neighbor.c) neighbor.c[each] = 0;
  neighbor.c[cause] = 1;
  neighbor.c[cause] = much / colony.annoyanceOf(neighbor);
}
const placeByBowls = program => {
  const bowls = colony.bowlsOut();
  for (let i = 0; i < 3; i++) {
    const bowl = bowls[i % bowls.length];
    assert.ok(program.buyTrap(colony.placeNear([bowl.x, bowl.y], 35 + i)));
  }
};

test('a second complaint within 14 days brings animal control the next morning', () => {
  const program = newGame(),
    [first, second] = program.neighbors.residents;
  runDays(program, 0.2);
  annoy(first, 2);
  const before = program.confidence;
  runDays(program, 0.2);
  assert.equal(program.confidence, before + RULES.complaint);
  let news = program.collectNews().map(({ text }) => text);
  assert.ok(news.includes(say.PROGRAM.complained(first.name).text));
  assert.ok(!news.some(text => /^Animal control/.test(text)), 'not after only one');
  assert.ok(program.neighbors.mood(first) < 1, 'they calm down for now');

  runDays(program, 0.8);
  annoy(second, 2);
  runDays(program, 0.2);
  news = program.collectNews().map(({ text }) => text);
  assert.ok(news.includes(say.PROGRAM.controlComing(second.name).text), 'the player is told first');
  assert.equal(colony.catsTaken(), 0);
  // the cats animal control catches cost confidence, and are really gone
  const cats = [...colony.livingCats()];
  let took = 0;
  for (let day = 0; day < 2 && !took; day++) {
    runDays(program, 1);
    took = colony.catsTaken();
  }
  const charged = program.changes
    .filter(({ reason }) => /^animal control took/.test(reason))
    .reduce((sum, { amount }) => sum + amount, 0);
  assert.equal(charged, took * RULES.catTaken);
  // new cats can arrive meanwhile, so count the ones that were here
  const left = new Set(colony.livingCats());
  assert.ok(cats.filter(cat => !left.has(cat)).length >= took);
});

test('neighbors are warned about before they complain, once', () => {
  const program = newGame(),
    [resident] = program.neighbors.residents;
  for (let day = 0; day < 2; day++) {
    runDays(program, 0.25);
    annoy(resident, 0.95);
    runDays(program, 0.75);
  }
  const warnings = program
    .collectNews()
    .filter(({ text }) => text === say.PROGRAM.closeToComplaining(resident.name).text);
  assert.equal(warnings.length, 1);
});

test('talking to a neighbor takes 2 hours, shows what bothers them, and calms them', () => {
  const program = newGame(),
    [resident] = program.neighbors.residents;
  untilHour(program, 16.5);
  program.begin('talk', undefined, resident);
  assert.equal(program.task.resident, resident);
  runDays(program, 2 / 24 - 1 / colony.STEPS_PER_DAY);
  assert.equal(resident.reason, null);
  annoy(resident, 0.9, 'crowd');
  program.step();
  assert.equal(program.task, null);
  assert.equal(resident.reason, 'crowd');
  assert.ok(Math.abs(program.neighbors.mood(resident) - 0.45) < 0.02);
});

test('neighbors on a street all have different names', () => {
  for (const seed of [1001, 1002, 1003, 1004]) {
    colony.startColony(seed);
    const { neighbors, applicants } = createProgram(seed),
      names = neighbors.residents.map(({ name }) => name);
    assert.equal(new Set(names).size, names.length);
    // the map writes the simulator's name for them
    assert.deepEqual(
      colony.neighbors().map(({ name }) => name),
      names,
    );
    assert.ok(
      applicants.every(({ name, person }) => person.name === name && !names.includes(name)),
    );
  }
});

test('staff open the traps, wait, and caught cats are neutered and come back', () => {
  const program = newGame(),
    trapper = hireSteady(program);
  assert.ok(!trapper.jobs.includes('trap'), 'only if the player asks');
  program.toggleTrapping(trapper);
  assert.equal(trapper.jobs[0], 'trap');
  placeByBowls(program);
  let mostOpen = 0,
    clinic = 0,
    fedWhileOpen = false;
  const caught = [];
  for (let day = 0; day < 7; day++) {
    runDays(program, 1, () => {
      const open = program.traps.places.filter(place => place.open).length;
      mostOpen = Math.max(mostOpen, open);
      if (open && trapper.doing?.job === 'feed') fedWhileOpen = true; // there is one beside each bowl
      if (open) assert.ok(trapper.working, 'a trap is never left alone');
      caught.push(...program.collectCaught());
    });
    clinic += program.yesterday.clinic;
  }
  assert.equal(mostOpen, 3);
  assert.equal(fedWhileOpen, false);
  const neutered = caught.filter(({ what }) => what === 'neutered');
  assert.ok(neutered.length > 0, 'something was caught in a week');
  assert.equal(program.neutered, neutered.length);
  assert.equal(clinic, neutered.length * TRAPS.surgery);
  runDays(program, 1);
  for (const { cat } of neutered) assert.ok(colony.isNeutered(cat) && !cat.held);
});

test('no trap is opened without the money to neuter a cat', () => {
  const program = newGame(),
    trapper = hireSteady(program);
  program.toggleTrapping(trapper);
  placeByBowls(program);
  program.orderFood(Math.floor(program.money / RULES.bagPrice)); // nothing left
  runDays(program, 2, () => assert.ok(!program.traps.anyOpen()));
});

test('a trap says why it is shut or empty', () => {
  const program = newGame(),
    trapper = hireSteady(program),
    [bowl] = colony.bowlsOut(),
    place = program.buyTrap(colony.placeNear([bowl.x, bowl.y], 35)),
    sign = () => say.STREET.trapSign(program.trapState(place));
  runDays(program, 2, () => assert.equal(sign(), 'Nobody to open it'));
  program.toggleTrapping(trapper);
  const seen = new Set();
  runDays(program, 1, () => {
    const { kind } = program.trapState(place);
    seen.add(kind);
    if (place.open) assert.ok(kind === 'open' || kind === 'caught');
    if (kind === 'wait') assert.equal(sign(), `Waiting for ${trapper.name}`);
  });
  assert.ok(seen.has('wait') && seen.has('open'), [...seen].join());

  // after it closes, the sign says what came of it until the next day
  while (!place.open) program.step();
  while (place.open) program.step();
  assert.ok(place.came.size >= TRAPS.few, 'cats gather by a bowl');
  Object.assign(place, { last: 'empty' });
  assert.equal(program.trapState(place).kind, 'shy');
  place.came.clear();
  assert.equal(program.trapState(place).kind, 'shy', 'the spot is not to blame beside a bowl');
  place.spot = [bowl.x + 5000, bowl.y];
  assert.equal(program.trapState(place).kind, 'few');
  runDays(program, 0.9, () => {});
  assert.notEqual(program.trapState(place).kind, 'few');

  // staff who are away, and no money
  while (trapper.working) program.step();
  place.last = null;
  assert.match(sign(), /starts at 9 am/);
  program.orderFood(program.money / RULES.bagPrice); // a part of a bag too, so that nothing is left
  assert.equal(sign(), 'No money to neuter a cat');
});

test('the news tells of a trap that stays shut or empty for 3 days, not of each day', () => {
  const program = newGame(),
    trapper = hireSteady(program),
    [bowl] = colony.bowlsOut(),
    place = program.buyTrap(colony.placeNear([bowl.x, bowl.y], 35)),
    news = () =>
      program
        .collectNews()
        .map(({ text }) => text)
        .filter(text => /trap/i.test(text));
  runDays(program, 3); // the day it was placed does not count
  assert.deepEqual(news(), []);
  runDays(program, 1);
  assert.deepEqual(news(), [say.PROGRAM.trapShut(1, 3).text]);

  // no cat may go in, so that it is empty every day
  const keepAfraid = () => {
    for (const cat of colony.livingCats()) cat.trapShy = true;
  };
  program.toggleTrapping(trapper);
  while (place.emptyRun < 2) (keepAfraid(), program.step());
  assert.deepEqual(news(), []);
  while (place.emptyRun < 3) (keepAfraid(), program.step());
  assert.deepEqual(news(), [say.PROGRAM.trapEmpty(1, 3, false).text]);
  program.traps.put(place, [bowl.x, bowl.y + 40]);
  assert.equal(place.emptyRun, 0, 'a new spot starts afresh');
});

test('the player starts with no traps and can buy them for as long as there is money', () => {
  const program = newGame(),
    { money } = program,
    [spot] = openSpots();
  assert.equal(program.traps.places.length, 0);
  assert.equal(program.buyTrap([-5, 100]), null);
  assert.equal(program.money, money, 'nothing is paid for a trap that cannot stand there');
  const first = program.buyTrap(spot);
  assert.equal(program.money, money - TRAPS.price);
  assert.deepEqual(first.spot, spot);
  program.traps.put(first, null);
  program.traps.put(first, spot);
  assert.equal(program.money, money - TRAPS.price, 'moving it or taking it in is free');
  while (program.canBuyTrap) assert.ok(program.buyTrap(spot));
  assert.equal(program.traps.places.length, Math.floor(money / TRAPS.price));
  assert.equal(program.buyTrap(spot), null);
  runDays(program, 4);
  const shut = program.collectNews().filter(({ text }) => /^Nobody has opened/.test(text));
  assert.deepEqual(
    shut.map(({ text }) => text),
    [say.PROGRAM.trapsShut(program.traps.places.length).text],
    'one message for all of them',
  );
});

test('someone with many traps hears once a day about the empty ones', () => {
  const program = newGame(),
    trapper = hireSteady(program),
    news = [];
  program.toggleTrapping(trapper);
  for (let i = 0; i < 2; i++) placeByBowls(program); // 3 traps each time
  while (!program.traps.places.some(({ emptyRun }) => emptyRun >= 3)) {
    for (const cat of colony.livingCats()) cat.trapShy = true;
    program.step();
  }
  runDays(program, 1);
  for (const { text } of program.collectNews()) if (/caught nothing/.test(text)) news.push(text);
  assert.equal(news.length, 1);
  assert.match(news[0], /^\d traps? ha(s|ve) caught nothing for some days\.$/);
});

test('a spot for a trap is better the nearer it is to a bowl', () => {
  newGame();
  const [{ x, y }] = colony.bowlsOut();
  assert.equal(spotFor([x + 35, y]), 'good');
  const kinds = ['good', 'fair', 'poor'];
  for (const [far, best] of [
    [TRAPS.good + 1, 1],
    [TRAPS.fair + 1, 2],
  ]) {
    // away from the other bowl, so that only this one counts
    const others = colony.bowlsOut().slice(1),
      spots = Array.from({ length: 24 }, (_, i) => (i / 24) * 2 * Math.PI)
        .map(angle => [x + Math.cos(angle) * far, y + Math.sin(angle) * far])
        .filter(([a, b]) => others.every(bowl => Math.hypot(bowl.x - a, bowl.y - b) > far));
    assert.ok(spots.length);
    for (const spot of spots) assert.equal(spotFor(spot), kinds[best]);
  }
});

test('traps close when the person with them goes home', () => {
  const program = newGame();
  placeByBowls(program);
  program.begin('trap');
  while (!program.traps.anyOpen()) program.step();
  program.cancel();
  runDays(program, 2 / colony.STEPS_PER_DAY);
  assert.ok(!program.traps.anyOpen());
});

test('a bowl is moved by whoever fills it next, a short way, once in 7 days', () => {
  const program = newGame(),
    [bowl] = colony.bowlsOut();
  assert.equal(program.bowlRefusal(bowl, [bowl.x + RULES.bowlRange + 5, bowl.y]), 'far');
  assert.equal(
    program.bowlRefusal(bowl, [-5, bowl.y]),
    bowl.x < RULES.bowlRange ? 'ground' : 'far',
  );
  const spot = colony.placeNear([bowl.x, bowl.y], 120);
  program.moveBowl(bowl, spot);
  runDays(program, 0.5);
  assert.notDeepEqual([bowl.x, bowl.y], spot, 'nobody has come yet');
  program.begin('feed');
  runDays(program, 1);
  assert.deepEqual([bowl.x, bowl.y], spot);
  assert.equal(program.bowlMove, null);
  assert.ok(program.bowlWait() > 0);
  program.moveBowl(bowl, colony.placeNear(spot, 60));
  assert.equal(program.bowlMove, null, 'not again so soon');
});

// open spots all over the map where a bowl may stand
const openSpots = () => {
  const spots = [];
  for (let x = 40; x < colony.mapWidth(); x += 90)
    for (let y = 40; y < colony.mapHeight(); y += 90)
      if (!colony.bowlSpotRefusal([x, y])) spots.push([x, y]);
  return spots;
};

test('a bowl you buy is paid for, stands where you put it, and is filled with the others', () => {
  const program = newGame(),
    [first] = colony.bowlsOut(),
    before = colony.bowlCount(),
    { money } = program;
  assert.equal(colony.bowlSpotRefusal([-5, 100]), 'ground');
  assert.equal(colony.bowlSpotRefusal(colony.placeNear([first.x, first.y], 20)), 'near');
  assert.equal(program.buyBowl([-5, 100]), false);
  assert.equal(program.money, money, 'nothing is paid for a bowl that cannot stand there');
  const spots = openSpots(),
    spot = spots[Math.floor(spots.length / 2)];
  assert.ok(program.buyBowl(spot));
  assert.equal(program.money, money - RULES.bowlPrice);
  assert.equal(program.buyBowl(spot), false, 'two cannot stand in one place');
  assert.equal(colony.bowlCount(), before + 1);
  const bowl = colony.bowlsOut().at(-1);
  assert.deepEqual([bowl.x, bowl.y], spot);
  program.begin('feed');
  runDays(program, 1);
  assert.ok(colony.lastFilled(bowl) > 0, 'you fill it on your round');
  runDays(program, 3);
  assert.ok(
    colony.livingCats().some(cat => cat.kn.has(bowl)),
    'cats find it by themselves',
  );
});

test('no bowl can be put on another, or where one is about to be moved', () => {
  const program = newGame(),
    [first, second] = colony.bowlsOut();
  second.x = first.x + 100;
  second.y = first.y;
  assert.equal(program.bowlRefusal(first, colony.placeNear([second.x, second.y], 20)), 'near');
  const spot = openSpots().find(at => !program.bowlRefusal(first, at));
  program.moveBowl(first, spot);
  assert.ok(program.bowlMove);
  assert.equal(program.newBowlRefusal(spot), 'near');
  assert.equal(program.buyBowl(spot), false);
});

test('you can buy bowls for as long as there is money and room', () => {
  const program = newGame();
  let bought = 0;
  for (const spot of openSpots()) if (program.buyBowl(spot)) bought++;
  assert.ok(bought > 10);
  while (program.money >= RULES.adPrice) program.placeAd();
  for (const spot of openSpots()) program.buyBowl(spot);
  if (!openSpots().length) return; // the street is full
  assert.ok(program.money < RULES.bowlPrice);
  assert.equal(program.buyBowl(openSpots()[0]), false);
});

test('nobody buys a bowl or a trap while collectors are there', () => {
  const program = newGame();
  program.loans.borrow('quick', 5000, colony.today());
  Object.assign(program.loans.open[0], { due: colony.today(), missed: 2 });
  program.orderFood(20); // little money is left
  program.orderFood(5);
  runDays(program, 1);
  assert.ok(program.loans.collectors);
  assert.equal(program.canBuyBowl, false);
  assert.equal(program.canBuyTrap, false);
});

test('bowls are never set out or taken away by themselves', () => {
  const program = newGame(),
    before = colony.bowlCount();
  program.hire(program.applicants[0]);
  // far more cats seen than the 30 for each bowl that the simulator goes by
  runDays(program, 2);
  const seen = program.staff[0].person.lastSeen;
  for (let id = 0; id < 100; id++) seen.set(-1 - id, Infinity);
  runDays(program, 8);
  assert.ok(colony.catsCounted() > 100);
  assert.equal(colony.bowlCount(), before);
});

test('a worried city asks the neighbors once a season', () => {
  const program = newGame();
  while (program.confidence >= RULES.askNeighborsBelow) runDays(program, 1);
  if (program.confidence > 0) runDays(program, 1);
  const asked = program.changes.filter(({ reason }) => reason === say.REASONS.askedNeighbors);
  assert.equal(asked.length, 1);
});

test('a nursing mother let go from a trap can be caught and neutered once her kittens are weaned', () => {
  colony.startColony(SEED);
  const step = () => {
    colony.runStep();
    for (const bowl of colony.bowlsOut()) bowl.stock = Math.max(bowl.stock, 300); // nobody starves
  };
  const steps = days => days * colony.STEPS_PER_DAY;
  const isNursing = cat => colony.kittensInNest(cat) > 0;
  let mother;
  for (let i = 0; i < steps(28) && !mother; i++) {
    step();
    mother = colony.livingCats().find(cat => isNursing(cat) && colony.isAbout(cat));
  }
  assert.ok(mother, 'someone has kittens');
  // put into the trap by hand, since which cat goes in is left to the simulator
  const trap = colony.openTrap([mother.x, mother.y], 1);
  Object.assign(trap, { caught: mother });
  mother.inTrap = trap;
  step();
  step();
  assert.equal(colony.whatTrapDid(trap), 'nursing');
  assert.ok(!colony.isNeutered(mother));

  let avoided = 0;
  while (isNursing(mother)) {
    assert.ok(mother.trapShy, 'she stays away from traps while she is nursing');
    avoided++;
    step();
  }
  assert.ok(avoided > 0);
  assert.equal(mother.dead, null);
  // from here on she has to walk into a trap herself, and others are often there first
  let open = null;
  for (let i = 0; i < steps(14) && !colony.isNeutered(mother); i++) {
    if (!open && colony.isAbout(mother) && !isNursing(mother))
      open = colony.openTrap([mother.x + 20, mother.y], colony.STEPS_PER_HOUR);
    step();
    if (open && colony.whatTrapDid(open)) open = null;
  }
  assert.ok(colony.isNeutered(mother));
});

test('fear of traps lasts longer the more careful a cat is, and the most careful never lose it', () => {
  assert.equal(colony.daysOfFear(0), 5);
  assert.equal(Math.round(colony.daysOfFear(0.44)), 23);
  assert.equal(colony.daysOfFear(0.95), Infinity);
  colony.startColony(SEED);
  const step = () => {
    colony.runStep();
    for (const bowl of colony.bowlsOut()) bowl.stock = Math.max(bowl.stock, 300); // nobody starves
  };
  // every other cat is bold; some die or move away, so many are followed
  const cats = [...colony.livingCats()], // a copy: kittens born later are left out
    afraid = new Map(cats.map(cat => [cat, 0])),
    isBold = cat => cats.indexOf(cat) % 2 === 0;
  for (const cat of cats) {
    cat.tr = { ...cat.tr, cau: isBold(cat) ? 0.1 : 0.95 };
    Object.assign(cat, { neut: true, trapShy: true });
  }
  for (let i = 0; i < 12 * colony.STEPS_PER_DAY; i++) {
    step();
    for (const cat of cats) if (cat.trapShy) afraid.set(cat, afraid.get(cat) + 1);
  }
  const still = colony.livingCats().filter(cat => cats.includes(cat));
  assert.ok(still.length > 10);
  for (const cat of still)
    assert.equal(Math.round(afraid.get(cat) / colony.STEPS_PER_DAY), isBold(cat) ? 9 : 12);
  const bold = still.find(cat => isBold(cat) && colony.isAbout(cat));
  // caught again, it is let go, and is afraid again
  const trap = colony.openTrap([bold.x, bold.y], 1);
  trap.caught = bold;
  bold.inTrap = trap;
  step();
  step();
  assert.equal(colony.whatTrapDid(trap), 'before');
  assert.ok(bold.trapShy);
});

test('every seed has a street of its own, and gives the same game again later', () => {
  const play = seed => {
    colony.startColony(seed);
    const program = createProgram(seed, { balanced: true }),
      start = [
        colony.bowlsOut().map(colony.positionOf),
        colony.livingCats().map(colony.positionOf),
        program.applicants.map(({ name, truth }) => [name, truth]),
      ];
    program.hire(program.applicants[0]);
    for (let step = 0; step < 2 * colony.STEPS_PER_DAY; step++) program.step();
    return JSON.stringify([start, colony.livingCats().map(colony.positionOf), program.money]);
  };
  const seeds = [1, 1002, 99999],
    games = seeds.map(play);
  assert.equal(new Set(games).size, seeds.length);
  assert.deepEqual(seeds.map(play), games);
});
