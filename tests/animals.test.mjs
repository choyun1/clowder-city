// The dogs and night visitors that come back, without a page. Run with: npm test
import test from 'node:test';
import assert from 'node:assert/strict';
import * as colony from '../src/colony.js';
import * as say from '../src/messages.js';
import { createStories } from '../src/stories.js';
import { createAnimals, REGULARS } from '../src/animals.js';
import { MORE_CAT_NAMES } from '../src/cat-names.js';
import { ALL_NAMES } from '../src/people-names.js';

const SEED = 1002,
  OWNERS = ['Asha', 'Desmond', 'Moses', 'Olu', 'Rhoda'];
// Runs the street with somebody everywhere, or with nobody out.
function run(days, somebody, each = () => {}) {
  colony.startColony(SEED);
  const stories = createStories(SEED),
    animals = createAnimals(SEED, OWNERS);
  for (let step = 0; step < days * colony.STEPS_PER_DAY; step++) {
    if (step % colony.STEPS_PER_DAY === 0) for (const bowl of colony.bowlsOut()) bowl.stock = 900;
    colony.runStep();
    const onlookers = somebody
      ? colony.regularsAbout().map(({ body }) => ({ x: body.x, y: body.y, eye: 1 }))
      : [];
    stories.look(onlookers);
    animals.look(onlookers, stories.encounters, stories.nameOf);
    each(animals);
  }
  return animals;
}

test('the same few animals come back, and nobody is in two places', () => {
  const visits = new Map(), // the bodies each regular has had
    drives = new Map();
  const animals = run(14, true, now => {
    const here = colony.regularsAbout().map(({ body }) => [body, now.regularOf(body)]);
    assert.equal(new Set(here.map(([, regular]) => regular)).size, here.length);
    for (const [body, regular] of here) {
      if (!visits.has(regular)) visits.set(regular, new Set());
      visits.get(regular).add(body);
      if (regular.kind !== 'dog') continue;
      if (!drives.has(regular)) drives.set(regular, body.drive);
      assert.equal(body.drive, drives.get(regular), 'a dog keeps its drive to chase cats');
    }
  });
  const known = animals.known(),
    bodies = [...visits.values()].reduce((sum, each) => sum + each.size, 0);
  assert.ok(bodies > 2 * known.length, `${bodies} visits by ${known.length} animals`);
  const dogs = known.filter(({ kind }) => kind === 'dog');
  assert.ok(dogs.length > 0 && dogs.length <= REGULARS.dogs);
  for (const dog of dogs) assert.ok(OWNERS.includes(dog.owner));
  const stories = known.flatMap(({ story }) => story.map(({ text }) => text));
  assert.ok(stories.some(text => text.startsWith('Chased ')));
  assert.ok(stories.includes(say.ATE));
  assert.ok(stories.includes(say.CAME_BY));
  for (const { story } of known) assert.equal(story[0].text, say.FIRST_SEEN);
});

test('what nobody saw is not told, and watching one tells only about that one', () => {
  assert.deepEqual(run(5, false).known(), []);
  let watched = null;
  const animals = run(5, false, now => {
    const [first] = colony.regularsAbout();
    if (watched || !first) return;
    watched = now.regularOf(first.body);
    now.watch(watched);
  });
  assert.ok(watched);
  assert.deepEqual(animals.known(), [watched]);
});

test('what an animal did to a cat goes into its story, if it was near and seen', () => {
  colony.startColony(SEED);
  const animals = createAnimals(SEED, OWNERS);
  let raccoon = null;
  while (!raccoon) {
    colony.runStep();
    animals.look([], [], String);
    raccoon = colony.regularsAbout().find(({ kind }) => kind === 'raccoon');
  }
  const { body } = raccoon,
    regular = animals.regularOf(body),
    fight = (far, seen) =>
      animals.look(
        [],
        [
          {
            kind: 'raccoon',
            what: 'fought',
            cat: { x: body.x + far, y: body.y },
            name: 'Biscuit',
            seen,
          },
        ],
        String,
      );
  fight(5, false);
  fight(REGULARS.nearby * 20, true);
  assert.deepEqual(regular.story, []);
  fight(5, true);
  fight(5, true);
  assert.deepEqual(
    regular.story.map(({ text }) => text),
    [say.FIRST_SEEN, 'Fought Biscuit at the bowl.'],
  );
});

test('a chase already under way is told, and a visit is dated to the day it was seen', () => {
  colony.startColony(SEED);
  const animals = createAnimals(SEED, OWNERS),
    look = () => {
      colony.runStep();
      animals.look([], [], String);
    };
  let dog;
  while (!dog) {
    look();
    dog = colony.regularsAbout().find(({ body }) => colony.chasedBy(body));
  }
  const regular = animals.regularOf(dog.body);
  animals.watch(regular); // the dog's card is opened in mid-chase
  look();
  assert.match(regular.story.at(-1).text, /^Chased /);

  let other;
  while (!other) {
    look();
    other = colony
      .regularsAbout()
      .map(({ body }) => animals.regularOf(body))
      .find(each => each !== regular && each.kind === 'dog');
  }
  // a glance on each of two visits; the first is told as the first time it was seen
  const glances = [];
  while (glances.length < 2) {
    glances.push(colony.today());
    animals.watch(other);
    animals.watch(null);
    while (animals.bodyOf(other)) look();
    while (glances.length < 2 && !animals.bodyOf(other)) look();
  }
  assert.deepEqual(other.days, [...new Set(glances)]);
  assert.deepEqual(
    other.story.map(({ day }) => day),
    glances,
  );
  assert.equal(other.story[1].text, say.CAME_BY);
});

test('the same street gives the same animals and histories', () => {
  const [one, two] = [run(3, true), run(3, true)];
  assert.deepEqual(one.known(), two.known());
});

test('no animal has the name of a cat or a person', () => {
  const catNames = [...colony.CAT_NAMES, ...MORE_CAT_NAMES];
  assert.deepEqual(
    catNames.filter(name => ALL_NAMES.has(name)),
    [],
  );
  assert.equal(new Set(catNames).size, catNames.length);
  const taken = new Set([...catNames, ...ALL_NAMES]);
  assert.deepEqual(
    say.ANIMAL_NAMES.filter(name => taken.has(name)),
    [],
  );
  assert.equal(new Set(say.ANIMAL_NAMES).size, say.ANIMAL_NAMES.length);
});
