// Finding homes for cats, without a page. Run with: npm test
import test from 'node:test';
import assert from 'node:assert/strict';
import * as colony from '../src/colony.js';
import * as say from '../src/messages.js';
import { createProgram, TASK_DAYS, RULES } from '../src/program.js';
import { createHomes, HOMES } from '../src/homes.js';
import { createStories } from '../src/stories.js';
import { TRAPS } from '../src/traps.js';

RULES.sickChance = 0; // nobody is sick in these tests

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
const grown = () => colony.livingCats().filter(cat => !colony.isKitten(cat));
// always the same number, for visitors who take the first cat or none
const always = value => () => value;

test('the list holds 6 cats, and none that nurse or are too young', () => {
  const { homes } = newGame(),
    cats = grown();
  const [mother] = cats.filter(cat => colony.isFemale(cat)),
    kitten = { age: 0, dead: null };
  assert.equal(homes.refusal(kitten), 'young');
  mother.litter = [{ age: 0, dead: null, mom: mother }];
  assert.equal(homes.refusal(mother), 'nursing');
  const others = cats.filter(cat => cat !== mother);
  for (const cat of others.slice(0, HOMES.most + 2)) homes.list(cat);
  assert.equal(homes.listed.length, HOMES.most);
  assert.equal(homes.refusal(others.at(-1)), 'full');
  homes.unlist(others[0]);
  assert.equal(homes.refusal(others.at(-1)), null);
  others[1].dead = 'Hit by car';
  assert.equal(homes.listed.length, HOMES.most - 2, 'one that is gone makes room');
});

test('tame cats find homes more often than shy ones', () => {
  newGame();
  const taken = tame => {
    const random = colony.randomFrom(5);
    let homesFound = 0;
    for (let day = 0; day < 200; day++) {
      const homes = createHomes();
      for (const cat of grown().slice(0, HOMES.most)) {
        cat.tr.tame = tame;
        homes.list(cat);
      }
      homes.holdDay(random, always(true), () => homesFound++);
    }
    return homesFound / 200;
  };
  const friendly = taken(0.75),
    shy = taken(0.2);
  assert.ok(Math.abs(friendly - HOMES.visitors * 0.59 * 0.75) < 0.3, `about 1.8, not ${friendly}`);
  assert.ok(Math.abs(shy - HOMES.visitors * 0.59 * 0.2) < 0.3, `about 0.5, not ${shy}`);
});

test('an adoption day takes 2 days, gives confidence, and cannot be held again for 14', () => {
  colony.startColony(SEED);
  const program = createProgram(SEED, { people: 1 }); // one with luckier visitors than most
  program.begin('adoption');
  assert.equal(program.task, null, 'not without a cat on the list');
  const cats = grown().slice(0, HOMES.most);
  for (const cat of cats) {
    cat.tr.tame = 1;
    program.homes.list(cat);
  }
  program.begin('adoption');
  const before = program.confidence,
    stories = createStories(SEED);
  let clinic = 0;
  for (let day = 0; day < TASK_DAYS.adoption; day++) {
    runDays(program, 1, () => stories.look());
    clinic += program.yesterday.clinic;
  }
  runDays(program, 1, () => stories.look());
  clinic += program.yesterday.clinic;
  const gone = cats.filter(cat => colony.howGone(cat) === 'Adopted');
  assert.ok(gone.length >= 2, `${gone.length} found homes`);
  const [gain] = program.changes.filter(({ reason }) => reason === say.REASONS.homes(gone.length));
  assert.equal(gain.amount, gone.length * HOMES.confidence);
  assert.ok(program.confidence !== before);
  assert.equal(clinic, gone.length * TRAPS.surgery, 'none of them was neutered before');
  assert.ok(gone.every(colony.isNeutered));
  assert.equal(
    stories.lifeOf(gone[0].id).ending,
    `${stories.nameOf(gone[0].id)} has found a home.`,
  );
  assert.ok(!program.homes.listed.some(cat => gone.includes(cat)));

  assert.equal(program.adoptionWait(), HOMES.rest - 1);
  program.homes.list(grown().at(-1));
  program.begin('adoption');
  assert.equal(program.task, null, 'too soon');

  // each family writes once, 3 to 10 days later
  const letters = [];
  runDays(program, HOMES.letter[1], () => letters.push(...program.collectLetters()));
  assert.deepEqual(new Set(letters), new Set(gone));
  assert.equal(letters.length, gone.length);
  stories.letterAbout(gone[0]);
  assert.match(stories.lifeOf(gone[0].id).story.at(-1).text, /^A letter came\./);
  assert.match(stories.news[0].text, /^A letter came about /);
});

test('without the money to neuter it, a cat stays', () => {
  const program = newGame();
  for (const cat of grown().slice(0, HOMES.most)) {
    cat.tr.tame = 1;
    program.homes.list(cat);
  }
  program.orderFood(Math.floor(program.money / 100));
  program.begin('adoption');
  runDays(program, TASK_DAYS.adoption);
  assert.equal(colony.tallies().adopted, 0);
});

test('staff give no cats away', () => {
  const program = newGame(),
    [applicant] = program.applicants;
  Object.assign(applicant.truth, { overlooks: 0 });
  program.hire(applicant);
  // cats that would do anything for them
  runDays(program, 6, () => {
    for (const cat of colony.livingCats())
      applicant.person.mem.set(cat.id, { aff: 1, seen: 9, lastDay: 1, t: cat.t, tr: 1 });
  });
  assert.equal(colony.tallies().adopted, 0);
});

test('the clinic says if a kitten is friendly, and then you know it', () => {
  newGame();
  const stories = createStories(SEED);
  stories.look();
  const [friendly, shy] = grown();
  for (const [cat, tame] of [
    [friendly, 0.7],
    [shy, 0.1],
  ]) {
    cat.age = 9 * colony.STEPS_PER_DAY; // weaned, and still a kitten
    cat.tr.tame = tame;
    cat.lg = [{ k: 'tnr', text: 'Neutered' }];
  }
  assert.ok(colony.isKitten(friendly));
  stories.look();
  const lastOf = cat => stories.lifeOf(cat.id).story.at(-1).text;
  assert.match(lastOf(friendly), /friendly at the clinic/);
  assert.ok(stories.knownFacts(stories.lifeOf(friendly.id)).includes('people'));
  assert.doesNotMatch(lastOf(shy), /friendly/);
});
