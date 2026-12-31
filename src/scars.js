// @ts-check
// Marks that a life outdoors leaves on a cat: a crooked tail, nicks in an ear, and
// broken whiskers. They show on the map and in the portrait. After day 1 they only
// come from fights and accidents that really happened in the game, whether or not
// anyone saw them. They have no effect on the cat. All chances are guesses.
import { clamp } from './outline.js';

const CROOKED_AT_BIRTH = 0.02,
  A_YEAR = { male: 0.13, female: 0.05 }, // lasting marks in a year before the game began
  WHISKERS_GROW_BACK = 14, // days, a season of the game
  // how often an event leaves a lasting mark, and how often broken whiskers; of the
  // lasting ones, how many are a crooked tail and not a nick in an ear
  FIGHT = { lasting: 0.004, whiskers: 0.02, tail: 0.25 },
  BITTEN = { lasting: 0.015, whiskers: 0.05, tail: 0.3 };
/** @type {Record<string, { lasting: number, whiskers: number, tail: number }>} by the simulator's event */
const LEAVES = {
  ...{ fl: FIGHT, tomloss: FIGHT, ganged: FIGHT, fw: FIGHT, tomwin: FIGHT },
  ...{ raccoon: BITTEN, dog: BITTEN },
  carhurt: { lasting: 0.4, whiskers: 0, tail: 0.9 },
};

/**
 * @param {() => number} random
 * @returns {number} how far the end of the tail is bent, in radians, to either side
 */
const bend = random => (random() < 0.5 ? -1 : 1) * (0.8 + random() * 0.7);

/**
 * What a cat has when it is first seen.
 * @param {() => number} random
 * @param {number} years old
 * @param {boolean} female
 * @returns {Scars}
 */
export function firstScars(random, years, female) {
  /** @type {Scars} */
  const scars = { tail: random() < CROOKED_AT_BIRTH ? bend(random) : 0, nicks: 0, whiskers: null };
  if (years < 0.45) return scars; // a kitten
  const none = Math.exp(-A_YEAR[female ? 'female' : 'male'] * years);
  if (random() > none) leave(scars, random, FIGHT.tail);
  if (random() < 0.06) scars.whiskers = 1;
  return scars;
}

/**
 * @param {Scars} scars
 * @param {() => number} random
 * @param {number} tail
 * @returns {'tail' | 'ear' | null}
 */
function leave(scars, random, tail) {
  if (random() < tail) {
    if (scars.tail) return null;
    scars.tail = bend(random);
    return 'tail';
  }
  if (scars.nicks === 2) return null;
  scars.nicks++;
  return 'ear';
}

/**
 * After one of the simulator's events: perhaps a new mark.
 * @param {Scars} scars
 * @param {string} event
 * @param {number} day
 * @param {() => number} random
 */
export function scarFrom(scars, event, day, random) {
  const chances = LEAVES[event];
  if (!chances) return null;
  if (random() < chances.whiskers) scars.whiskers = day;
  return random() < chances.lasting ? leave(scars, random, chances.tail) : null;
}

/**
 * How that looks today.
 * @param {Scars} scars
 * @param {number} day
 * @param {number} years
 * @returns {Wear}
 */
export const wearOf = ({ tail, nicks, whiskers }, day, years) => ({
  tail,
  nicks,
  broken: whiskers !== null && day - whiskers < WHISKERS_GROW_BACK,
  droop: clamp((years - 3) / 3, 0, 1), // whiskers of older cats bend; a cat here is at most about 6
});
