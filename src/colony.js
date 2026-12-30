// @ts-check
// The only game file that touches the simulator (vendor/cat-colony-sim). It
// starts the colony, runs it one step at a time, and answers questions about
// cats, so that nothing else in the game needs the simulator's own names.
// When the simulator is updated, this is the file to fix.
import { P, DAY, TY } from '../vendor/cat-colony-sim/src/sim/constants.js';
import { S, setSEL, setSpdIx } from '../vendor/cat-colony-sim/src/sim/shared-state.js';
import { reset } from '../vendor/cat-colony-sim/src/sim/reset.js';
import { step } from '../vendor/cat-colony-sim/src/sim/step.js';
import { seas, night, dayNumber } from '../vendor/cat-colony-sim/src/sim/weather.js';
import { vacateHouse } from '../vendor/cat-colony-sim/src/sim/caretaker-lives.js';
import {
  ADULT,
  WEAN_A,
  litterOf,
} from '../vendor/cat-colony-sim/src/sim/disease-and-life-cycle.js';
import { standing } from '../vendor/cat-colony-sim/src/sim/contests.js';
import { W } from '../vendor/cat-colony-sim/src/sim/map/tiles.js';

export { CAT_NAMES } from '../vendor/cat-colony-sim/src/sim/names.js';
export const STEPS_PER_DAY = DAY,
  STEPS_PER_SECOND = 60,
  YEAR_DAYS = 40;
const THIN = 0.8; // body condition: 1 is normal

// The simulator draws each cat's collar in the color of its personality type.
// The player is meant to find that out by watching, so all collars are one color.
for (const type of TY) type.col = '#3a3230';

// Starts "The feeder quit": one suburban patch in spring whose caretaker has
// just left, with nothing in the bowls. Everything the player will later do
// by hand (trapping, adoption, sending caretakers away) is switched off.
/** @param {number} seed */
export function startColony(seed) {
  Object.assign(P, {
    seed,
    rix: 0,
    k: 1,
    land: 'Suburban edge',
    season0: 'Spring',
    adopt: false,
    tnrMode: 'Off',
    tnr: 0,
    life: false,
    mc: false,
  });
  reset();
  vacateHouse(S.carers[0], 'Moved away');
  S.carers[0].noRepl = true; // nobody takes over unless the player hires them
  for (const bowl of S.stn) bowl.stock = 0;
}

export const runStep = () => step();
export const today = () => dayNumber();
export const seasonIndex = () => seas(); // 0 is spring
export const isNight = () => night();
export const mapWidth = () => W;
// the drawing code reads the speed to pace its own animations; its scale is
// 0.5x, 1x, 3x, 8x, 20x
/** @param {number} speed */
export const tellDrawingSpeed = speed => setSpdIx(speed >= 8 ? 3 : speed >= 3 ? 2 : 1);
/** @param {Cat} cat */
export const outlineOnMap = cat => setSEL(cat);

// every cat alive, with those away at the clinic
export const livingCats = () =>
  S.held.length ? [...S.cats, ...S.held.map(stay => stay.c)] : S.cats;

// what the simulator calls a cat in its own messages, such as "Bully #12"
export const SIMULATOR_NAME = new RegExp(`\\b(?:${TY.map(type => type.k).join('|')}) #(\\d+)`, 'g');

// A cat's personality type and traits are left out on purpose: the player is
// meant to learn them by watching (docs/design/first-playable-version.md).
/** @param {Cat} cat */
export const isFemale = cat => cat.fem;
/** @param {Cat} cat */
export const isKitten = cat => cat.age < ADULT;
/** @param {Cat} cat */
export const isThin = cat => cat.bc < THIN;
/** @param {Cat} cat */
export const isOutOfEnergy = cat => !!cat.starving; // living off its body reserves, though not yet thin
/** @param {Cat} cat */
export const howGone = cat => cat.dead; // null while the cat is here
/** @param {Cat} cat */
export const coatOf = cat => cat.coat;
/** @param {Cat} cat */
export const motherOf = cat => cat.mom;
/** @param {Cat} cat */
export const positionOf = cat => ({ x: cat.x, y: cat.y });
/** @param {Cat} cat */
export const kittensInNest = cat =>
  litterOf(cat).filter(kitten => kitten.age < WEAN_A && !kitten.dead).length;

// The cat's latest events in the simulator's words, newest first (at most 3).
// Each is an object that stays the same one until it drops off the list.
/** @param {Cat} cat */
export const latestEvents = cat => cat.lg || [];

// ids of the cats this one is fond of, strongest first
/** @param {Cat} cat */
export const friendIds = cat =>
  [...cat.fr]
    .filter(([, strength]) => strength > 0.15)
    .sort((a, b) => b[1] - a[1])
    .map(([id]) => id);

// the living cat this one has been losing to most, or null
/** @param {Cat} cat */
export function rivalOf(cat) {
  let rival = null,
    worst = -0.4;
  for (const other of S.cats) {
    const balance = other === cat ? 0 : standing(cat, other);
    if (balance < worst) [rival, worst] = [other, balance];
  }
  return rival;
}

// one word for what the cat is doing; messages.js puts it into a sentence
/** @param {Cat} cat */
export function activityOf(cat) {
  if (cat.held) return 'clinic';
  if (cat.inTrap) return 'trapped';
  if (cat.nest) return 'nest';
  if (cat.sleep) return 'sleep';
  const goal = cat.tgt ? cat.tgt.k : null;
  if (goal === 'stn') return 'bowl';
  if (goal === 'prey') return 'hunt';
  if (goal === 'drink') return 'drink';
  if (goal === 'nurse') return 'nurse';
  if (goal === 'play' || goal === 'fetch') return 'play';
  if (goal === 'leave') return 'leave';
  if (goal === 'court') return 'court';
  if (
    goal === 'bed' ||
    goal === 'rest' ||
    goal === 'perch' ||
    goal === 'shade' ||
    goal === 'shelter'
  )
    return 'rest';
  return 'wander';
}
