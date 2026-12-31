// Names and looks: that they fit, and how often things appear. Run with: npm test
import test from 'node:test';
import assert from 'node:assert/strict';
import * as colony from '../src/colony.js';
import { BACKGROUNDS, namesFor } from '../src/people-names.js';
import { makePersona, faceOf } from '../src/people-looks.js';
import { nameFits, strayNames } from '../src/cat-names.js';
import { makeCatLook, portrait } from '../src/portrait.js';
import { createStories } from '../src/stories.js';

const people = Array.from({ length: 4000 }, (_, i) => {
    const random = colony.randomFrom(colony.scatter(i)),
      age = Math.round(25 + random() * 40);
    return { age, ...makePersona(random, age) };
  }),
  men = people.filter(({ look }) => look.gender === 'man'),
  women = people.filter(({ look }) => look.gender === 'woman'),
  share = (list, is) => list.filter(({ age, look }) => is(look, age)).length / list.length,
  // whether a share is what it should be, give or take 4 in 100
  near = (found, wanted, what) =>
    assert.ok(Math.abs(found - wanted) < 0.04, `${what}: ${found.toFixed(2)}, not ${wanted}`),
  // back from the drawing's measure of weight to the body mass index
  bmi = ({ full }) => full * 9 + 26;

test('there are enough names for every background, gender, and age', () => {
  for (const background of BACKGROUNDS)
    for (const gender of ['woman', 'man'])
      for (let age = 25; age <= 80; age++)
        assert.ok(namesFor(background, gender, age).length >= 6, `${gender}, ${age}`);
});

test("people's names fit their gender and age", () => {
  for (const { name, age, look } of people)
    assert.ok(
      BACKGROUNDS.some(background => namesFor(background, look.gender, age).includes(name)),
      `${name}, ${look.gender}, ${age}`,
    );
});

test('people differ, also those numbered one after the other', () => {
  assert.ok(new Set(people.slice(0, 40).map(({ look }) => look.skin)).size > 5);
  assert.equal(new Set(people.map(({ look }) => faceOf(look))).size, people.length);
  assert.ok(new Set(people.map(({ look }) => look.style)).size >= 30);
});

test('every face can be drawn', () => {
  for (const { look } of people) assert.doesNotMatch(faceOf(look), /NaN|undefined|null|Infinity/);
});

// The figures and where they come from are in docs/design/names-and-portraits.md.
test('weight, facial hair, and hair loss are as common as among real people', () => {
  near(
    share(people, look => look.gender === 'man'),
    0.5,
    'men',
  );
  near(
    share(men, look => bmi(look) >= 30),
    0.4,
    'obese men',
  );
  near(
    share(women, look => bmi(look) >= 30),
    0.42,
    'obese women',
  );
  near(
    share(people, look => bmi(look) >= 25 && bmi(look) < 30),
    0.32,
    'overweight',
  );
  const young = men.filter(({ age }) => age < 40),
    isLosing = look => ['receding', 'balding', 'bald'].includes(look.style);
  near(
    share(young, look => look.beard !== 'none'),
    0.69,
    'facial hair under 40',
  );
  near(
    share(men, look => look.beard !== 'none'),
    0.54,
    'facial hair',
  );
  near(
    share(
      men.filter(({ age }) => age >= 40 && age < 50),
      isLosing,
    ),
    0.53,
    'hair loss in the forties',
  );
  assert.equal(
    share(women, look => look.beard !== 'none' || isLosing(look)),
    0,
  );
  assert.ok(share(people, look => look.moles.length > 0) < 0.14, 'few have a mole that shows');
});

test("cats' names fit their sex and coat, and no two cats share one", () => {
  assert.deepEqual(strayNames(), []);
  for (const seed of [1001, 1002, 1003]) {
    colony.startColony(seed);
    const lives = createStories(seed).allLives();
    assert.equal(new Set(lives.map(({ name }) => name)).size, lives.length);
    for (const { name, cat } of lives)
      assert.ok(nameFits(name, colony.isFemale(cat), colony.coatOf(cat)), name);
  }
  const black = { name: 'solid black', white: 0, stripe: null };
  assert.ok(nameFits('Midnight', true, black));
  assert.ok(!nameFits('Snowball', true, black));
  assert.ok(!nameFits('Duke', true, black));
  assert.ok(nameFits('Duke', false, black));
});

test('a cat keeps its face, which shows a kitten, a tom, and a tipped ear', () => {
  colony.startColony(1002);
  const [{ cat, look }] = createStories(1002).allLives(),
    coat = colony.coatOf(cat),
    draw = state =>
      portrait(coat, look, { kitten: false, female: false, neutered: false, ...state });
  assert.deepEqual(createStories(1002).allLives()[0].look, look);
  const faces = [draw(), draw({ kitten: true }), draw({ female: true }), draw({ neutered: true })];
  assert.equal(new Set(faces).size, 4);
  for (const face of faces) assert.doesNotMatch(face, /NaN|undefined|null/);
  const random = colony.randomFrom(3);
  assert.equal(
    new Set(Array.from({ length: 50 }, () => portrait(coat, makeCatLook(random, coat), {}))).size,
    50,
  );
});
