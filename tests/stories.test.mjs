// Plays the opening for a few days without a page and checks the promises the
// game makes. Run with: npm test
import test from 'node:test';
import assert from 'node:assert/strict';
import * as colony from '../src/colony.js';
import * as say from '../src/messages.js';
import { createStories } from '../src/stories.js';

const SEED = 1002,
  DAYS = 11;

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

test('with nobody feeding them, most cats are gone within 11 days', () => {
  const lives = first.stories.allLives(),
    here = lives.filter(life => !life.to);
  assert.equal(lives.filter(life => life.from === 1).length, 36);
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
  assert.equal(say.list(['Olive', 'Pip', 'Moss', 'Fig']), 'Olive, Pip and 2 others');
});
