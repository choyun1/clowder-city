// Dead cats, dirty yards, and the staff who clean up, without a page. Run with: npm test
import test from 'node:test';
import assert from 'node:assert/strict';
import * as colony from '../src/colony.js';
import * as say from '../src/messages.js';
import { createProgram, RULES } from '../src/program.js';
import { createStories } from '../src/stories.js';
import { NEIGHBORS } from '../src/neighbors.js';

const SEED = 1002,
  HOUR = colony.STEPS_PER_HOUR;
function newGame() {
  colony.startColony(SEED);
  return createProgram(SEED);
}
function runSteps(program, steps, each = () => {}) {
  for (let step = 0; step < steps; step++) {
    program.step();
    each();
  }
}
function hireSteady(program, jobs) {
  const [applicant] = program.applicants;
  RULES.sickChance = 0;
  applicant.truth.overlooks = 0;
  program.hire(applicant);
  const employee = program.staff.at(-1);
  program.setJobs(employee, jobs);
  return employee;
}
// A grown cat dies in the open beside someone's house, and nobody else is annoyed.
function dieBeside(program, resident) {
  for (const each of program.neighbors.residents)
    for (const cause in each.neighbor.c) each.neighbor.c[cause] = 0;
  const cat = colony.livingCats().find(each => !colony.isKitten(each) && colony.isAbout(each)),
    [x, y] = colony.placeNear([resident.neighbor.x, resident.neighbor.y], 40);
  Object.assign(cat, { x, y, dead: 'Killed by a dog' });
  program.step();
  return cat;
}

test('a dead cat annoys the neighbors more the longer it lies in daylight', () => {
  const program = newGame(),
    [resident] = program.neighbors.residents,
    much = () => resident.neighbor.c.body;
  runSteps(program, 2 * HOUR); // 8 am
  dieBeside(program, resident);
  const [{ body }] = colony.bodiesOut();
  assert.ok(much() < 0.5, 'hardly at the moment it dies');
  runSteps(program, HOUR);
  const afterOne = much();
  assert.ok(Math.abs(afterOne - 5) < 0.5, 'a sixth of the 30 points in an hour');
  runSteps(program, HOUR);
  assert.ok(much() > 1.8 * afterOne);
  colony.bury(body);
  const buried = much();
  runSteps(program, HOUR);
  assert.ok(much() <= buried, 'nothing more once it is buried');
});

test('nobody notices a dead cat in the dark', () => {
  const program = newGame(),
    [resident] = program.neighbors.residents;
  runSteps(program, 1, () => {});
  while (!colony.isNight()) program.step();
  dieBeside(program, resident);
  runSteps(program, HOUR);
  assert.equal(resident.neighbor.c.body, 0);
});

test('only someone who cleans up buries a cat, and its story ends with it', () => {
  for (const jobs of [['watch'], ['clean', 'watch']]) {
    const program = newGame(),
      stories = createStories(SEED),
      cleaner = hireSteady(program, jobs),
      [resident] = program.neighbors.residents;
    while (!cleaner.working) program.step();
    const cat = dieBeside(program, resident),
      buried = [];
    stories.look();
    // others may die in the meantime
    runSteps(program, 4 * HOUR, () => {
      stories.look();
      buried.push(...program.collectBuried());
    });
    if (jobs[0] === 'watch') {
      assert.deepEqual(buried, []);
      continue;
    }
    assert.deepEqual(
      buried.filter(({ id }) => id === cat.id),
      [{ id: cat.id, name: cleaner.name }],
    );
    assert.equal(cleaner.today.bury, buried.length);
    stories.buriedBy(cat.id, cleaner.name);
    const life = stories.lifeOf(cat.id);
    assert.equal(life.story.at(-1).text, say.buried(cleaner.name, life.her));
    assert.match(say.PANEL.workDay(cleaner.today), /buried \d cat/i);
  }
});

test('someone on the way to a dead cat turns to other work when it is gone', () => {
  const program = newGame(),
    cleaner = hireSteady(program, ['clean', 'watch']);
  while (!cleaner.working) program.step();
  dieBeside(program, program.neighbors.residents[0]);
  let steps = 0;
  while (!cleaner.doing?.buries && steps++ < 2 * HOUR) program.step();
  const { buries } = cleaner.doing;
  buries.gone = 1; // an animal was quicker
  runSteps(program, 3);
  assert.notEqual(cleaner.doing?.buries, buries);
  assert.equal(cleaner.today.bury, 0);
});

test('a yard is cleaned once a day after its owner told you about the mess', () => {
  const program = newGame(),
    cleaner = hireSteady(program, ['clean']),
    [resident] = program.neighbors.residents,
    { neighbor } = resident,
    dirty = () => {
      for (const cause in neighbor.c) neighbor.c[cause] = 0;
      neighbor.c.mess = 1;
      neighbor.c.mess = 0.9 / colony.annoyanceOf(neighbor);
    };
  while (!cleaner.working) program.step();
  dirty();
  runSteps(program, 2 * HOUR);
  assert.equal(cleaner.today.yards, 0, 'not before the player knows');
  dirty();
  const before = neighbor.c.mess;
  program.neighbors.talk(resident, colony.today());
  assert.equal(resident.reason, 'mess');
  assert.equal(resident.yardUntil, colony.today() + NEIGHBORS.yardDays);
  runSteps(program, 1);
  assert.equal(cleaner.today.yards, 0);
  dirty(); // the talk calmed them, and a calm neighbor's yard is left alone
  runSteps(program, 4 * HOUR);
  assert.equal(cleaner.today.yards, 1);
  assert.ok(neighbor.c.mess < 0.75 * before);
});
