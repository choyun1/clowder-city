// @ts-check
// The three events of a year: which ones come, and when. What they do is up to
// program.js. The rules are from docs/design/rest-of-the-year.md, section 2. Every
// number is a guess, to be tuned by playing.
import { randomFrom, scatter, SEASON_DAYS } from './colony.js';

// seasons: when it can come, 1 for summer to 3 for winter. notice: days between
// hearing of it and its first day.
export const EVENTS = {
  cats: { seasons: [1, 2], notice: 3, all: 10, half: 5, grownUp: [1, 5] }, // grownUp is their age in years
  offer: { seasons: [1, 2], notice: 3, raise: 3 }, // dollars an hour
  petition: {
    seasons: [2, 3],
    notice: 2,
    days: 14,
    patience: 0.6, // share of the usual annoyance at which someone complains
    meetingCalms: 1 / 3, // share of everyone's annoyance that a street meeting takes away
  },
  frost: {
    seasons: [3],
    notice: 4,
    days: 5,
    cold: 4, // times what the cold usually costs a cat
    boxes: 2,
    boxesPrice: 150, // dollars for both
  },
};
// Days into the season on which the player can hear of an event. In winter there are
// fewer, so that a frost is over before the year is.
const HEARD = { first: 2, last: 9, lastInWinter: 5 };

/**
 * One event each for summer, fall, and winter, and none of them twice.
 * @param {number} seed
 * @returns {{ kind: EventKind, heard: number }[]}
 */
export function eventsOfYear(seed) {
  // random numbers of their own, so that they change nothing else in the game
  const random = randomFrom(scatter(seed * 131)),
    /** @type {EventKind[]} */
    left = ['cats', 'offer', 'petition', 'frost'];
  return [1, 2, 3].map(season => {
    const fitting = left.filter(kind => EVENTS[kind].seasons.includes(season)),
      kind = fitting[Math.floor(random() * fitting.length)],
      last = season === 3 ? HEARD.lastInWinter : HEARD.last,
      into = HEARD.first + Math.floor(random() * (last - HEARD.first + 1));
    left.splice(left.indexOf(kind), 1);
    return { kind, heard: season * SEASON_DAYS + into };
  });
}

/**
 * The first and last day of an event that the player hears of on this day. Those
 * that happen at once have only one.
 * @param {EventKind} kind
 * @param {number} heard
 */
export function daysOf(kind, heard) {
  const rules = EVENTS[kind],
    starts = heard + rules.notice;
  return { starts, ends: starts + ('days' in rules ? rules.days : 1) - 1 };
}
