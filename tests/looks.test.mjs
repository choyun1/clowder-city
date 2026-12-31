// Names and looks: that they fit, and how often things appear. Run with: npm test
import test from 'node:test';
import assert from 'node:assert/strict';
import * as colony from '../src/colony.js';
import { BACKGROUNDS, namesFor } from '../src/people-names.js';
import { makePersona, faceOf } from '../src/people-looks.js';
import { nameFits, strayNames } from '../src/cat-names.js';
import { makeCatLook, portrait } from '../src/portrait.js';
import { createStories } from '../src/stories.js';
import { firstScars, scarFrom, wearOf } from '../src/scars.js';
import * as say from '../src/messages.js';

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
        assert.ok(namesFor(background, gender, age).length >= 20, `${gender}, ${age}`);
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

test('faces are long and short, and jaws narrow and wide', () => {
  const spread = measure => {
    const sorted = people.map(({ look }) => measure(look.face)).sort((a, b) => a - b),
      at = part => sorted[Math.floor(part * sorted.length)];
    return at(0.95) / at(0.05);
  };
  // the ninety in a hundred in the middle differ at least this much; guesses
  assert.ok(spread(({ chinY, crown }) => chinY - crown) > 1.25);
  assert.ok(spread(({ jaw, cheek }) => jaw / cheek) > 1.5);
  assert.ok(spread(({ cheek }) => cheek) > 1.3);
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

test('the map is drawn without the cats that the game draws itself', () => {
  colony.startColony(1002);
  const cats = colony.catsOnMap().slice(0, 5);
  let hidden = 0;
  colony.drawWithout(cats, () => (hidden = colony.catsOnMap().filter(cat => cat.mc).length));
  assert.equal(hidden, 5);
  assert.ok(colony.catsOnMap().every(cat => cat.mc === null)); // nothing is left behind
  // nor does the map show a wound, which stays as it was
  cats[0].wound = 0.6;
  colony.drawWithout(cats, () => assert.equal(cats[0].wound, 0));
  assert.equal(cats[0].wound, 0.6);
  for (const cat of colony.catsOnMap()) {
    const { pose, size, opacity } = colony.bodyOf(cat);
    assert.ok(['awake', 'sprawl', 'loaf', 'curled'].includes(pose));
    assert.ok(size > 5 && opacity >= 0.55 && opacity <= 1);
  }
});

test('some cats have lasting marks, older males most often, and only real events add more', () => {
  const random = colony.randomFrom(5),
    marked = (years, female) =>
      Array.from({ length: 2000 }, () => firstScars(random, years, female)).filter(
        ({ tail, nicks }) => tail || nicks,
      ).length / 2000;
  assert.ok(marked(0.2, false) < 0.04); // a kitten can only be born with a crooked tail
  assert.ok(marked(4, true) > marked(1, true) && marked(4, false) > marked(4, true));
  assert.ok(marked(4, false) < 0.55);

  const scars = { tail: 0, nicks: 0, whiskers: null };
  for (let i = 0; i < 5000; i++) assert.equal(scarFrom(scars, 'groom', 3, random), null);
  assert.deepEqual(scars, { tail: 0, nicks: 0, whiskers: null });
  for (let i = 0; i < 5000; i++) scarFrom(scars, 'fl', 3, random);
  assert.ok(scars.tail && scars.nicks === 2 && scars.whiskers === 3);
  assert.equal(
    say.scarsSeen(wearOf(scars, 5, 2)),
    'a crooked tail, nicks in the right ear, and broken whiskers',
  );
  assert.equal(wearOf(scars, 17, 2).broken, false); // whiskers grow back
});

test('a wound is on the card only after a check', () => {
  colony.startColony(1002);
  const stories = createStories(1002),
    [life] = stories.allLives();
  life.cat.wound = 0.6;
  stories.look();
  assert.equal(life.wound, null);
  stories.checkedOn(life.cat, 1);
  assert.equal(say.woundFound(life.wound), 'Had a deep wound when checked on day 1.');
  life.cat.wound = 0;
  stories.checkedOn(life.cat, 1);
  assert.equal(life.wound, null);
});
