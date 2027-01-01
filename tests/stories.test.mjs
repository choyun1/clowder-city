// Plays the opening for a few days without a page and checks the promises the
// game makes. Run with: npm test
import test from 'node:test';
import assert from 'node:assert/strict';
import * as colony from '../src/colony.js';
import * as say from '../src/messages.js';
import { createStories } from '../src/stories.js';

const SEED = 1002,
  DAYS = 8;

function play({ withStories }) {
  colony.startColony(SEED);
  const stories = withStories ? createStories(SEED) : null;
  for (let step = 0; step < DAYS * colony.STEPS_PER_DAY; step++) {
    colony.runStep();
    if (stories) stories.look();
  }
  const cats = colony.livingCats().map(cat => [cat.id, colony.positionOf(cat)]);
  return {
    stories,
    cats: JSON.stringify(cats),
    text:
      stories &&
      JSON.stringify([
        stories.news,
        stories
          .allLives()
          .map(life => [life.name, life.story, life.ending, stories.impressions(life)]),
      ]),
  };
}
const first = play({ withStories: true }),
  second = play({ withStories: true }),
  plain = play({ withStories: false });

test('the same street plays out the same way every time', () => {
  assert.equal(first.cats, second.cats);
  assert.equal(first.text, second.text);
});

test('keeping stories does not change what the cats do', () => {
  assert.equal(first.cats, plain.cats);
});

test('no personality type or simulator name reaches the player', () => {
  assert.doesNotMatch(first.text, /\b(Bully|Gremlin|Bold|Mellow|Loner|Hider)\b/);
  assert.doesNotMatch(first.text, /#\d|undefined|null cat|another cat/);
});

test('with nobody feeding them, most cats are gone within 8 days', () => {
  const lives = first.stories.allLives(),
    here = lives.filter(life => !life.to);
  // the 36 of the start, and anyone who came on the first day
  assert.ok(lives.filter(life => life.from === 1).length >= 36);
  assert.ok(here.length < 24, `${here.length} cats are still here`);
  for (const life of lives) {
    assert.ok(life.story.length > 0);
    if (life.to) assert.equal(life.story.at(-1).text, life.ending);
  }
});

test('names are not shared', () => {
  const names = first.stories.allLives().map(life => life.name);
  assert.equal(new Set(names).size, names.length);
});

test('lists of names read well', () => {
  assert.equal(say.list(['Olive']), 'Olive');
  assert.equal(say.list(['Olive', 'Pip']), 'Olive and Pip');
  assert.equal(say.list(['Olive', 'Pip', 'Moss']), 'Olive, Pip, and Moss');
  assert.equal(say.list(['Olive', 'Pip', 'Moss', 'Fig']), 'Olive, Pip, and 2 others');
  const day = { day: 1, came: true, wet: false, feed: 2, watch: 1, play: 0, guard: 0, trap: 0 };
  assert.equal(say.PANEL.workDay(day), 'Filled 2 bowls and checked on 1 cat.');
  assert.equal(
    say.PANEL.workDay({ ...day, trap: 3 }),
    'Filled 2 bowls, checked on 1 cat, and opened 3 traps.',
  );
});

test('without anyone watching, less of what happens gets into the stories', () => {
  const lines = onlookers => {
    colony.startColony(SEED);
    const stories = createStories(SEED);
    for (let step = 0; step < 2 * colony.STEPS_PER_DAY; step++) {
      colony.runStep();
      stories.look(onlookers());
    }
    return stories.allLives().reduce((sum, life) => sum + life.story.length, 0);
  };
  const everywhere = () => colony.livingCats().map(cat => ({ ...colony.positionOf(cat), eye: 1 }));
  assert.ok(lines(() => []) < lines(everywhere));
});

test('you follow one cat at a time, and get to know it', () => {
  colony.startColony(SEED);
  const stories = createStories(SEED),
    [first, second] = stories.allLives();
  assert.equal(stories.followed, null);
  stories.follow(first);
  stories.follow(second);
  assert.equal(stories.followed, second);
  for (let step = 0; step < 4 * colony.STEPS_PER_DAY; step++) stories.look();
  assert.ok(stories.knownFacts(second).length >= 1);
  assert.equal(stories.knownFacts(first).length, 0);
  for (let day = 1; day <= 5; day++) stories.checkedOn(first.cat, 1);
  assert.equal(stories.impressions(first).length, 0, 'five short checks are not enough');
  stories.checkedOn(first.cat, 1);
  assert.equal(stories.impressions(first).length, 1);
});

test('playing with a cat shows how playful it is, and is told once and again when it is often', () => {
  colony.startColony(SEED);
  const stories = createStories(SEED),
    [life] = stories.allLives(),
    told = () => life.story.filter(({ text }) => /Salma/.test(text)).length;
  stories.playedWith(life.cat, 1, 'Salma');
  assert.equal(told(), 1);
  stories.playedWith(life.cat, 1, 'Salma');
  assert.deepEqual(stories.knownFacts(life), ['play']);
  for (let i = 0; i < 6; i++) stories.playedWith(life.cat, 1, 'Salma');
  assert.equal(told(), 2);
  assert.match(stories.news[0].text, /often plays with Salma now/);
});
