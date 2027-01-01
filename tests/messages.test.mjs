// Every piece of news has a few words for its notification, a look, and a picture.
import test from 'node:test';
import assert from 'node:assert/strict';
import { WARNING } from '../src/last-warning.js';
import * as say from '../src/messages.js';
import { icon } from '../src/icons.js';

const LOOKS = ['info', 'good', 'ask', 'bad', 'grave'],
  LONGEST = 34; // letters; longer words are cut off on the map
const cat = { name: 'Marshmallow', ...say.PRONOUNS.female },
  loan = { lender: 'fund', owed: 1250, due: 16, missed: 1 };
function check(what, message) {
  assert.match(message.text, /[.”]$/, `${what} is a whole sentence`);
  assert.ok(message.short.length <= LONGEST, `${what} is short: ${message.short}`);
  assert.doesNotMatch(message.short, /[.]$|undefined|NaN/, what);
  assert.ok(LOOKS.includes(message.look), what);
  assert.doesNotMatch(icon(message.picture), /undefined/, `${what} has a picture`);
  assert.ok(message.subject, what);
}

test('news from the program', () => {
  const given = {
    hired: ['Francisco', 12],
    raised: [600, true],
    grant: [1000],
    repaid: [loan],
    lateLoan: [loan],
    collectorsCome: [1250, 23],
    foodSold: [40],
    loanCame: [1000],
    loanDue: [loan],
    askedNeighbors: [3, 7],
    adAnswered: [3],
    talked: [{ name: 'Francisco', reason: 'mess' }],
    adoptionDay: [2],
    trapEmpty: [1, 3, true],
    trapShut: [1, 3],
    trapsShut: [5],
    trapsEmpty: [5],
    lowFood: [2],
    delivered: [5],
    worried: ['a poor inspection'],
    warned: [
      { need: 'loans', counts: { lateLoan: 1 }, firstDay: 21, until: 27, dismisses: true, fed: [] },
      WARNING,
    ],
    inspectorComing: [12],
    planDone: ['houses'],
    housesSold: [4, 200],
  };
  for (const [name, message] of Object.entries(say.PROGRAM))
    check(
      name,
      typeof message === 'function' ? message(...(given[name] ?? ['Francisco'])) : message,
    );
  for (const id of Object.keys(say.PLANS_TEXT.plans)) check(id, say.PROGRAM.planDone(id));
  check('late again', say.PROGRAM.lateLoan({ ...loan, missed: 2 }));
  check('due again', say.PROGRAM.loanDue({ ...loan, missed: 2 }));
  check('no homes', say.PROGRAM.adoptionDay(0));
});

test('news about cats', () => {
  check('to the vet', say.toVetNews('Francisco', cat.name));
  for (const trip of ['treat', 'neuter']) check(trip, say.fromVetNews(cat.name, trip));
  for (const cause of ['Starved', 'Coyote', 'Taken by a hawk or owl', 'Killed by a tom'])
    assert.equal(say.endingNews(cause, cat).look, 'grave', cause);
  for (const cause of ['Starved', 'Coyote', 'Taken by a hawk or owl', 'Adopted', 'Removed', '?'])
    check(cause, say.endingNews(cause, cat));
  for (const [kind, rule] of Object.entries(say.EVENTS)) {
    assert.equal(Boolean(rule.news), Boolean(rule.message), `${kind} is news and has words for it`);
    if (rule.message) check(kind, rule.message(cat, `${cat.name} did something.`));
  }
  const litter = text => say.EVENTS.kit.message(cat, `Biscuit ${text}.`);
  assert.equal(litter('had a litter of 4 kittens').short, 'Marshmallow had 4 kittens');
  assert.equal(litter('had a litter of 1 kittens').short, 'Marshmallow had 1 kitten');
  assert.equal(litter('lost her litter (FeLV)').look, 'grave');
  check('left', say.hungryNews(['Marshmallow']));
  assert.equal(say.hungryNews(['A', 'B', 'C', 'D']).short, '4 cats left, hungry');
  check('chased', say.chasedNews(cat));
  check('moved on', say.movedNews(cat));
  check('arrived', say.arrivedNews(cat));
  check('buried', say.buriedNews('Francisco', cat.name));
  check('plays', say.playsNews(cat.name, 'Francisco'));
  check('letter', say.letterNews(cat.name, 'It sleeps on the windowsill.'));
});
