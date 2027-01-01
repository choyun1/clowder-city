// Sick cats: staff say so, and the player decides. Run with: npm test
import test from 'node:test';
import assert from 'node:assert/strict';
import * as colony from '../src/colony.js';
import * as say from '../src/messages.js';
import { createProgram, RULES } from '../src/program.js';
import { EFFECTS, PLANS, WORK_DAY } from '../src/plans.js';
import { createStories } from '../src/stories.js';

const SEED = 1002,
  DAY = colony.STEPS_PER_DAY;
// A game with one cat that is ill, and someone at work who checks on cats.
function illCat(trust) {
  colony.startColony(SEED);
  const program = createProgram(SEED),
    stories = createStories(SEED),
    cat = colony.livingCats().find(each => !colony.isKitten(each) && !colony.kittensInNest(each));
  RULES.sickChance = 0;
  program.hire(program.applicants[0]);
  const [employee] = program.staff;
  program.setJobs(employee, ['watch']);
  const keepIll = () => {
    Object.assign(cat, { uri: cat.held ? 0 : 500, wound: 0, abscess: false });
    // at most this, so that it can also trust nobody
    const memory = employee.person.mem.get(cat.id);
    if (memory) memory.tr = trust;
    else employee.person.mem.set(cat.id, { aff: 0, seen: 0, lastDay: 0, t: cat.t, tr: trust });
  };
  const step = () => {
    keepIll();
    program.step();
    stories.look();
    for (const { cat, eye, worries } of program.collectChecked())
      stories.checkedOn(cat, eye, worries);
  };
  const notes = () => stories.news.filter(({ needsVet }) => needsVet);
  return { program, stories, cat, employee, step, notes };
}

test('staff say that a cat which trusts them is ill, and do not take it by themselves', () => {
  const { program, stories, cat, employee, step, notes } = illCat(0.9);
  for (let i = 0; i < 3.5 * DAY; i++) {
    step();
    assert.ok(!cat.held, 'nobody takes it');
  }
  const ours = notes().filter(({ ids }) => ids[0] === cat.id);
  assert.equal(ours.length, 1, 'once, and not at every check');
  assert.equal(ours[0].text, `${employee.name} thinks that ${stories.nameOf(cat.id)} has cat flu.`);

  const { money } = program;
  assert.equal(program.tripPrice('treat'), RULES.treat);
  assert.equal(program.vetRefusal(cat, 'treat'), null, 'it takes no plan');
  assert.equal(program.vetRefusal(cat, 'neuter'), 'plan');
  program.sendToVet(cat, 'treat');
  const clinic = [];
  for (let i = 0; i < 2 * DAY && !clinic.length; i++) {
    step();
    clinic.push(...program.collectVetted());
  }
  assert.equal(clinic[0].cat, cat);
  assert.ok(program.money < money - RULES.treat + 30, 'paid when it is taken'); // less a few donations
  assert.equal(colony.hasCatFlu(cat), false);
});

test('nobody reports a cat that would not let them carry it', () => {
  const { cat, step, notes, stories } = illCat(0.2);
  for (let i = 0; i < 2.5 * DAY || (i < 6 * DAY && !stories.lifeOf(cat.id).flu); i++) step();
  assert.ok(stories.lifeOf(cat.id).flu, 'somebody has looked at it');
  assert.equal(notes().filter(({ ids }) => ids[0] === cat.id).length, 0);
});

test('the vet partner halves the price, and the words say who found it', () => {
  const { program } = illCat(0.9);
  program.plans.start('vet');
  program.plans.advance(PLANS.vet.days * WORK_DAY);
  assert.equal(program.tripPrice('treat'), EFFECTS.treat);
  assert.equal(RULES.treat, 2 * EFFECTS.treat);
  assert.equal(
    say.illNews('You', 'Biscuit', 'cat flu').text,
    'You think that Biscuit has cat flu.',
  );
});
