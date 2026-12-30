// @ts-check
// The only game file that touches the simulator (vendor/cat-colony-sim). It
// starts the colony, runs it one step at a time, and answers questions about
// cats, so that nothing else in the game needs the simulator's own names.
// When the simulator is updated, this is the file to fix.
import { P, DAY, TY, mulberry } from '../vendor/cat-colony-sim/src/sim/constants.js';
import { S, setSEL, setSpdIx } from '../vendor/cat-colony-sim/src/sim/shared-state.js';
import { reset } from '../vendor/cat-colony-sim/src/sim/reset.js';
import { step } from '../vendor/cat-colony-sim/src/sim/step.js';
import { seas, night, dayNumber } from '../vendor/cat-colony-sim/src/sim/weather.js';
import {
  vacateHouse,
  updateFoodScale,
  bowlsInUse,
} from '../vendor/cat-colony-sim/src/sim/caretaker-lives.js';
import { makeCarer } from '../vendor/cat-colony-sim/src/sim/people.js';
import { water, inRoad } from '../vendor/cat-colony-sim/src/sim/routing.js';
import { nearestDry } from '../vendor/cat-colony-sim/src/sim/movement.js';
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
  SEASON_DAYS = 10,
  YEAR_DAYS = 4 * SEASON_DAYS;
// how much likelier someone who minds rain is to stay home in the heaviest
// rain (runCaretakerDay in the simulator)
export const RAIN_KEEPS_HOME = 0.6;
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
    slen: SEASON_DAYS,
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
  you = null;
}

export const randomFrom = mulberry; // a seeded random number function, separate from the simulator's

// ---------- people and food ----------
/** @type {Caretaker | null} */
let you = null; // the player on a feeding round, as one of the simulator's caretakers

// what is in the bowls, with what a caretaker took in for the night
const foodOut = () => S.stn.reduce((sum, bowl) => sum + bowl.stock + (bowl.stash || 0), 0);
export const foodInBowls = () => S.act.reduce((sum, bowl) => sum + bowl.stock, 0);
const FILL = 5; // more food than this appearing in one step is someone filling a bowl

// Runs one step and returns the food put out during it, in energy points.
// `affordable` is how much there is money for; anything put out beyond that
// is taken back out of the bowls.
/** @param {number} [affordable] */
export function runStep(affordable = Infinity) {
  const before = S.act.map(bowl => bowl.stock),
    total = foodOut();
  step();
  let added = foodOut() - total;
  if (added <= FILL) return 0;
  if (added > affordable) {
    let excess = added - affordable;
    S.act.forEach((bowl, i) => {
      const back = Math.min(excess, Math.max(0, bowl.stock - (before[i] ?? 0)));
      bowl.stock -= back;
      excess -= back;
    });
    added = affordable;
  }
  return added;
}

// Someone who could be hired. Number n on a street is always the same person.
// The simulator draws their traits; reliability is spread out from its 0.75
// to 1 down to `leastReliable`, since these are people nobody has vetted.
/**
 * @param {number} n
 * @param {number} leastReliable share of dry days the worst of them turns up
 */
export function makePerson(n, leastReliable) {
  const nextId = S.nid,
    carer = makeCarer(0, n);
  S.nid = nextId; // they only count as someone in the simulator once hired
  carer.rel = 1 - ((1 - carer.rel) / 0.25) * (1 - leastReliable);
  return carer;
}
/** @param {Caretaker} carer */
export const traitsOf = carer => ({
  reliability: carer.rel,
  hardiness: carer.hardy,
  generosity: carer.gen / 1.2,
});
/** @param {Caretaker} carer */
export const roundsOf = carer => carer.rounds;
/** @param {Caretaker} carer */
export const daysMissed = carer => carer.missed;

// They start with the next morning's round.
/** @param {Caretaker} carer */
export function hire(carer) {
  carer.id = S.nid++;
  carer.today = dayNumber();
  carer.went = true;
  carer.went2 = true;
  S.carers[0] = carer;
}
/** @param {Caretaker} carer */
export function letGo(carer) {
  S.hum = S.hum.filter(person => person !== carer);
  vacateHouse(carer, 'Let go');
  carer.noRepl = true;
}

// The player goes round the bowls once, starting now, as a caretaker would.
export function feedYourself() {
  // the simulator's own list of bowls in use, S.act, is empty until the first step
  const bowls = S.stn.filter(bowl => bowl.q < bowlsInUse(bowl.ti));
  if (!you) {
    you = makePerson(0, 1);
    Object.assign(you, { id: S.nid++, name: 'You', gen: 1.2, pat: 20 });
  }
  you.rounds++;
  updateFoodScale(you);
  Object.assign(you, {
    x: you.home[0],
    y: you.home[1],
    inside: false,
    done: false,
    clk: 0,
    age: 0,
    wait: 0,
    best: null,
    treats: 25,
    seenToday: new Set(),
    seen2: new Set(),
    route: [
      ...bowls.map(bowl => {
        const x = bowl.x + 22,
          y = bowl.y - 6; // beside the bowl, or the nearest dry ground
        const [standX, standY] = water(x, y) || inRoad(x, y) ? nearestDry(x, y) : [x, y];
        return [standX, standY, bowl];
      }),
      [...you.home, null],
    ],
  });
  S.hum.push(you);
}
export function stopFeeding() {
  if (you) S.hum = S.hum.filter(person => person !== you);
}

// counts since the start, for the scripts in tools/
export const tallies = () => ({
  vetTrips: S.vetTrips || 0,
  left: S.adD.Dispersed || 0,
  starved: S.deaths.Starved,
});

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
