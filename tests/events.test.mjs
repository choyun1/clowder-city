// The events of the year. Run with: npm test
import test from 'node:test';
import assert from 'node:assert/strict';
import * as colony from '../src/colony.js';
import { daysOf, eventsOfYear, EVENTS } from '../src/events.js';
import { icon } from '../src/icons.js';
import * as say from '../src/messages.js';
import { createProgram, wageFor, RULES } from '../src/program.js';
import { createStories } from '../src/stories.js';
import { TASK_HOURS } from '../src/your-day.js';
import { untilHour } from './hours.mjs';

const SEED = 1002,
  KINDS = Object.keys(EVENTS);

test('each year has one event in summer, fall, and winter, and none twice', () => {
  const seen = new Set();
  for (let seed = 1; seed <= 300; seed++) {
    const year = eventsOfYear(seed);
    assert.deepEqual(year, eventsOfYear(seed), 'the seed decides');
    assert.equal(new Set(year.map(({ kind }) => kind)).size, 3);
    year.forEach(({ kind, heard }, i) => {
      seen.add(`${kind} ${i + 1}`);
      assert.ok(EVENTS[kind].seasons.includes(i + 1), `${kind} in season ${i + 1}`);
      assert.equal(Math.ceil(heard / colony.SEASON_DAYS), i + 2, 'heard in its season');
      const { starts, ends } = daysOf(kind, heard);
      assert.ok(starts > heard && ends >= starts);
      if (kind === 'frost') assert.ok(ends < colony.YEAR_DAYS, 'over before the year is');
    });
  }
  assert.equal(seen.size, 7, 'every event comes in each of its seasons');
});

// A game in which the player hears of this on day 2.
function hearOf(kind) {
  colony.startColony(SEED);
  const program = createProgram(SEED, { coming: [{ kind, heard: 2 }] });
  RULES.sickChance = 0;
  program.hire(program.applicants[0]);
  untilDay(program, 2);
  return program;
}
function untilDay(program, day) {
  while (colony.today() < day) program.step();
}

test('every event has its words', () => {
  const employee = { name: 'Francisco' },
    worth = { all: '+4', half: '+1', none: '−4', matching: '$552', meeting: '20 hours' };
  for (const kind of KINDS) {
    const event = { kind, heard: 20, ...daysOf(kind, 20), choice: null, employee, over: false },
      { look, short, text, picture } = say.YEAR_EVENTS.heard(event);
    assert.equal(look, 'ask');
    assert.ok(short.length <= 34, short);
    assert.doesNotMatch(icon(picture), /undefined/);
    const choices = say.YEAR_EVENTS.choices(event, EVENTS, worth);
    assert.ok(choices.length > 1);
    const words = [say.YEAR_EVENTS.titles[kind], text, say.YEAR_EVENTS.tells(event, EVENTS)];
    for (const [choice, label, means] of choices) {
      const made = { ...event, choice };
      words.push(label, means, say.YEAR_EVENTS.chose(made), say.YEAR_EVENTS.now(made) || 'none');
    }
    for (const each of words) assert.doesNotMatch(each, /undefined|NaN|^$/, kind);
  }
});

test('ten cats arrive a few days after you agree, and each has its own story', () => {
  const program = hearOf('cats'),
    { question } = program,
    stories = createStories(SEED),
    before = program.confidence;
  assert.equal(question.starts, 2 + EVENTS.cats.notice);
  program.answer(question, 'all');
  program.answer(question, 'none'); // too late
  assert.equal(program.confidence, before + RULES.tookAll);
  assert.equal(program.question, null);
  const settlers = () => colony.livingCats().filter(colony.isSettler);
  assert.equal(settlers().length, 0);
  untilDay(program, question.starts);
  assert.equal(settlers().length, EVENTS.cats.all);
  assert.ok(settlers().every(cat => !colony.isNeutered(cat) && !colony.isKitten(cat)));
  const told = stories.news.length;
  stories.look();
  assert.ok(
    settlers().every(({ id }) => stories.lifeOf(id).story.some(({ text }) => text === say.settled)),
  );
  assert.ok(
    !stories.news
      .slice(0, stories.news.length - told)
      .some(
        ({ text }) =>
          /turned up/.test(text) && settlers().some(({ id }) => text.includes(stories.nameOf(id))),
      ),
  );
});

test('with no answer, the cats are turned away', () => {
  const program = hearOf('cats'),
    { question } = program;
  untilDay(program, question.starts);
  assert.equal(question.choice, 'none');
  assert.ok(program.changes.some(({ cause }) => cause === 'tookNone'));
});

test('another offer is matched for the rest of the year, or taken', () => {
  const matched = hearOf('offer'),
    [employee] = matched.staff;
  assert.equal(matched.question.employee, employee);
  matched.answer(matched.question, 'match');
  assert.equal(employee.raise, EVENTS.offer.raise);
  assert.equal(wageFor(9, 8, 3) - wageFor(9, 8), 24);
  untilDay(matched, 6);
  assert.deepEqual(matched.staff, [employee]);
  const taken = hearOf('offer');
  taken.answer(taken.question, 'letGo');
  untilDay(taken, 4);
  assert.equal(taken.staff.length, 1, 'not before the day');
  untilDay(taken, 5);
  assert.equal(taken.staff.length, 0);
});

test('a petition costs patience, and a street meeting calms everyone', () => {
  const program = hearOf('petition'),
    event = program.question,
    [neighbor] = colony.neighbors(),
    usual = neighbor.tol;
  untilHour(program, 9);
  program.begin('feed');
  program.answer(event, 'meeting');
  assert.equal(program.task.kind, 'feed', 'it waits until you are free');
  assert.ok(program.meetingAgreed);
  while (program.task) program.step();
  program.begin('meeting');
  assert.equal(program.task.kind, 'meeting');
  assert.equal(program.hoursLeft('meeting'), TASK_HOURS.meeting);
  while (program.hoursLeft('meeting') > 0.1) program.step(); // over the night as well
  assert.ok(colony.today() > event.heard + 1, 'longer than a day');
  assert.ok(neighbor.tol < usual);
  neighbor.c.noise = 30;
  while (program.meetingAgreed) program.step();
  assert.ok(neighbor.c.noise < 22, `${neighbor.c.noise}`);
  assert.equal(program.meetingAgreed, false);
  untilDay(program, event.ends + 1);
  assert.equal(neighbor.tol, usual);
  assert.ok(event.over);
});

test('a meeting nobody works on ends with the petition, and one under way does not', () => {
  const program = hearOf('petition'),
    event = program.question;
  untilHour(program, 9);
  program.begin('watch');
  program.answer(event, 'meeting');
  untilDay(program, event.ends + 1);
  assert.equal(program.meetingAgreed, false);
  program.begin('meeting');
  assert.ok(program.task?.kind !== 'meeting' && program.waiting !== 'meeting');
  const late = hearOf('petition'),
    last = late.question;
  late.answer(last, 'meeting');
  late.cancel();
  untilDay(late, last.ends);
  untilHour(late, 9);
  late.begin('meeting');
  untilDay(late, last.ends + 1);
  assert.ok(last.over && late.meetingAgreed);
  while (late.meetingAgreed) late.step();
  assert.equal(late.task, null);
});

test('a frost makes the cold cost more, and the winter boxes go back after it', () => {
  const program = hearOf('frost'),
    event = program.question,
    money = program.money;
  program.answer(event, 'boxes');
  assert.equal(program.money, money - EVENTS.frost.boxesPrice);
  const spots = [];
  for (let x = 100; x < colony.mapWidth() && program.boxesLeft; x += 90)
    for (let y = 100; y < colony.mapHeight() && program.boxesLeft; y += 90)
      if (program.placeBox([x, y])) spots.push([x, y]);
  assert.equal(spots.length, EVENTS.frost.boxes);
  assert.equal(program.placeBox([100, 100]), false, 'no more than were borrowed');
  assert.equal(colony.canPutHouse(spots[0]), false);
  untilDay(program, event.ends + 1);
  assert.equal(program.boxes.length, 0);
  assert.ok(colony.canPutHouse(spots[0]));
});

test('a new game begins without the frost of the last one', () => {
  colony.startColony(SEED);
  const usual = colony.winterCost();
  colony.setCold(4);
  assert.equal(colony.winterCost(), 4 * usual);
  colony.startColony(SEED);
  assert.equal(colony.winterCost(), usual);
});
