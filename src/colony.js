// @ts-check
// The only game file that touches the simulator (vendor/cat-colony-sim). It
// starts the colony, runs it one step at a time, and answers questions about
// cats, so that nothing else in the game needs the simulator's own names.
// When the simulator is updated, this is the file to fix.
import { P, DAY, TY, TICK_SCALE, mulberry } from '../vendor/cat-colony-sim/src/sim/constants.js';
import { S, setSEL, setSpdIx } from '../vendor/cat-colony-sim/src/sim/shared-state.js';
import { reset } from '../vendor/cat-colony-sim/src/sim/reset.js';
import { step } from '../vendor/cat-colony-sim/src/sim/step.js';
import {
  seas,
  night,
  dayNumber,
  wetNow,
  seasonValue,
} from '../vendor/cat-colony-sim/src/sim/weather.js';
import {
  vacateHouse,
  updateBowls,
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
import { WILD } from '../vendor/cat-colony-sim/src/sim/wildlife.js';
import { standing } from '../vendor/cat-colony-sim/src/sim/contests.js';
import { W, LY } from '../vendor/cat-colony-sim/src/sim/map/tiles.js';

export { CAT_NAMES } from '../vendor/cat-colony-sim/src/sim/names.js';
export const STEPS_PER_DAY = DAY,
  STEPS_PER_HOUR = DAY / 24,
  STEPS_PER_SECOND = 60,
  SEASON_DAYS = 14,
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
  empty = S.carers[0];
  vacateHouse(empty, 'Moved away');
  empty.noRepl = true; // nobody takes over unless the player hires them
  for (const bowl of S.stn) bowl.stock = 0;
  you = null;
  daysWorked = 0;
  lastWorkDay = 0;
  catsSeen = new Map();
  filledOn = new Map();
  stolen = 0;
}

export const randomFrom = mulberry; // a seeded random number function, separate from the simulator's

// ---------- people and food ----------
// The simulator has one caretaker, S.carers[0], who goes round the bowls once
// a day by themselves. Here the game sends people from place to place instead.
// Whoever filled a bowl last stands in as the simulator's caretaker, which only
// matters for small things, such as tame cats waiting for breakfast.
/** @type {Caretaker} */
let empty; // the caretaker who moved away; stands in when nobody works here
/** @type {Caretaker | null} */
let you = null; // the player, when out on the street
let daysWorked = 0, // days on which anyone was out
  lastWorkDay = 0;
/** @type {Map<number, number>} */
let catsSeen = new Map(); // by cat id, the last working day anyone saw it
/** @type {Map<Bowl, number>} */
let filledOn = new Map(); // the day each bowl was last filled

let stolen = 0; // ounces wild animals have eaten from the bowls since stolenFood() was last called

// The simulator counts food as energy. Its normal fill, 2,520 a day for the
// 54 cats of a colony of about 60, is about 38 g a cat, what feeders gave in
// Gunther et al. 2016 (see updateFoodScale in the simulator), so an ounce is about 35.
const ENERGY_PER_OUNCE = 35;
const RAIDERS = ['raccoon', 'opossum', 'skunk'],
  SCARED_WITHIN = 120; // px; a raider this close to a person goes home. A guess.

// what is in the bowls, with what a caretaker took in for the night
const foodOut = () => S.stn.reduce((sum, bowl) => sum + bowl.stock + (bowl.stash || 0), 0);
export const foodInBowls = () =>
  S.act.reduce((sum, bowl) => sum + bowl.stock, 0) / ENERGY_PER_OUNCE;
const FILL = 5; // more food than this appearing in one step is someone filling a bowl

// Runs one step and returns the food put out during it, in ounces. `stock` is
// how much there is; anything put out beyond that is taken back out of the bowls.
/** @param {number} [stock] */
export function runStep(stock = Infinity) {
  // keeps the simulator from sending its caretaker on a round of their own
  S.carers[0].went = S.carers[0].went2 = true;
  const before = new Map(S.stn.map(bowl => [bowl, bowl.stock])),
    gained = (/** @type {Bowl} */ bowl) => bowl.stock - (before.get(bowl) ?? 0),
    total = foodOut();
  step();
  const added = foodOut() - total,
    affordable = stock * ENERGY_PER_OUNCE;
  if (added > FILL) {
    let excess = Math.max(0, added - affordable);
    for (const bowl of S.act) {
      const back = Math.min(excess, Math.max(0, gained(bowl)));
      bowl.stock -= back;
      excess -= back;
      if (gained(bowl) > FILL) filledOn.set(bowl, dayNumber());
    }
  }
  letRaidersEat();
  scareRaiders();
  return added > FILL ? Math.min(added, affordable) / ENERGY_PER_OUNCE : 0;
}
// The simulator's raccoons fill up on 0.6 ounces a night, since they matter
// there mostly for fights. A real one needs about 476 kcal a day (Northwestern
// University's ecosystem model), or some 4.5 ounces of dry cat food. So
// everything a raider eats from a bowl counts for APPETITE times as much.
const APPETITE = 7;
function letRaidersEat() {
  for (const bowl of S.act) {
    if (bowl.raid !== S.tick || !bowl.raidK) continue; // nobody ate in the step just run
    const bite = WILD[bowl.raidK].eat,
      extra = Math.min(bowl.stock, bite * (APPETITE - 1));
    bowl.stock -= extra;
    stolen += (bite + extra) / ENERGY_PER_OUNCE;
  }
}
export function stolenFood() {
  const amount = stolen;
  stolen = 0;
  return amount;
}
// Raccoons, opossums and skunks leave when someone comes close.
function scareRaiders() {
  if (!S.wild.length || !S.hum.length) return;
  for (const animal of S.wild)
    if (
      RAIDERS.includes(animal.kind) &&
      animal.age <= animal.life &&
      S.hum.some(person => Math.hypot(person.x - animal.x, person.y - animal.y) < SCARED_WITHIN)
    )
      animal.life = animal.age - 1; // its time is up, so the simulator sends it home
}

const NOBODY = -1; // the number of someone not on the street yet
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
  S.nid = nextId; // they get a number of their own once they go out on the street
  carer.id = NOBODY;
  carer.rel = 1 - ((1 - carer.rel) / 0.25) * (1 - leastReliable);
  return carer;
}
/** @param {Caretaker} carer */
export const traitsOf = carer => ({
  reliability: carer.rel,
  hardiness: carer.hardy,
  generosity: carer.gen / 1.2,
});

// The chance that someone turns up for work now, as the simulator has it for
// its caretaker: less in the rain for those who mind it.
/** @param {Caretaker} carer */
export const chanceToCome = carer => carer.rel - wetNow() * RAIN_KEEPS_HOME * (1 - carer.hardy);

// The day changes at 6 in the morning, about dawn.
const DAY_BEGINS = 6;
export const hourNow = () => (DAY_BEGINS + ((S.tick % DAY) / DAY) * 24) % 24;

/** @returns {Caretaker} */
export function yourself() {
  if (!you) {
    you = makePerson(0, 1);
    Object.assign(you, { name: 'You', gen: 1.2 });
  }
  return you;
}

/** @param {Caretaker} person */
export const isOut = person => S.hum.includes(person);
// Puts someone on the street, at the office door.
/** @param {Caretaker} person */
export function goOut(person) {
  if (dayNumber() !== lastWorkDay) {
    lastWorkDay = dayNumber();
    daysWorked++;
  }
  if (person.id === NOBODY) person.id = S.nid++;
  Object.assign(person, {
    x: person.home[0],
    y: person.home[1],
    inside: false,
    done: false,
    // they tell each other which cats are about
    rounds: daysWorked,
    lastSeen: catsSeen,
    clk: 0,
    treats: 25,
    seenToday: new Set(),
    seen2: new Set(),
  });
  standStill(person, 1);
  if (!isOut(person)) S.hum.push(person);
}

// Sends someone to a place. They wait there for `wait` steps, and fill the
// bowl if one is given. isFree() is true once they are done.
/**
 * @param {Caretaker} person
 * @param {Point} place
 * @param {number} wait
 * @param {Bowl | null} [bowl]
 * @param {number} [ounces] to put in it
 */
export function sendTo(person, [x, y], wait, bowl = null, ounces = 0) {
  Object.assign(person, { age: 0, wait: 0, best: null, bt: 0, pat: wait });
  person.route = [
    [x, y, bowl],
    [person.home[0], person.home[1], null],
  ];
  if (bowl) carry(person, ounces);
}
/**
 * @param {Caretaker} person
 * @param {number} wait
 */
export function standStill(person, wait) {
  Object.assign(person, { age: 0, wait, best: null });
  person.route = [[person.home[0], person.home[1], null]];
}
/** @param {Caretaker} person */
export const isFree = person => person.wait <= 0 && person.route.length <= 1;
/** @param {Caretaker} person */
export const isOnTheWay = person => person.route.length > 1;
/** @param {Caretaker} person */
export function sendHome(person) {
  if (isOut(person)) standStill(person, 0); // the last stop on every route is home
}

// Makes someone put this much in each bowl they come to.
/**
 * @param {Caretaker} person
 * @param {number} ounces
 */
function carry(person, ounces) {
  const before = S.carers[0];
  if (before !== person) {
    person.bowls = before.bowls;
    person.today = before.today;
    S.carers[0] = person;
  }
  // the simulator puts out a normal fill, times gen, foodScale and the season
  const normal =
    ((7 * P.food * P.share) / bowlsInUse(person.ti)) *
    DAY *
    TICK_SCALE *
    seasonValue([1, 1, 1.15, 1.4], 1);
  person.gen = 1;
  person.foodScale = (ounces * ENERGY_PER_OUNCE) / normal;
}
// How many cats the staff think there are: those anyone saw on the last 7
// working days, or before that the number everyone knows from the start.
export function catsCounted() {
  for (const [id, day] of catsSeen) if (daysWorked - day > 7) catsSeen.delete(id);
  return daysWorked <= 7 ? Math.max(CATS_AT_START, catsSeen.size) : catsSeen.size;
}
const CATS_AT_START = 36;
export const bowlCount = () => bowlsNow().length;

/** @param {Caretaker} person */
export function letGo(person) {
  S.hum = S.hum.filter(other => other !== person);
  if (S.carers[0] !== person) return;
  empty.bowls = person.bowls;
  S.carers[0] = empty;
}

const bowlsNow = () => S.stn.filter(bowl => bowl.q < bowlsInUse(bowl.ti)); // S.act is empty until the first step
// the bowls nobody has filled today, each with the place to stand
export const bowlsToFill = () =>
  bowlsNow()
    .filter(bowl => filledOn.get(bowl) !== dayNumber())
    .map(bowl => ({ bowl, place: besideBowl(bowl) }));
/**
 * @param {Bowl} bowl
 * @returns {Point}
 */
function besideBowl(bowl) {
  const x = bowl.x + 22,
    y = bowl.y - 6; // beside the bowl, or the nearest dry ground
  return water(x, y) || inRoad(x, y) ? nearestDry(x, y) : [x, y];
}

// The player goes round all the bowls once, starting now.
/** @param {number} ounces for each bowl */
export function feedYourself(ounces) {
  const person = yourself();
  goOut(person);
  carry(person, ounces);
  Object.assign(person, { wait: 0, pat: 20, age: 0 });
  person.route = [
    ...bowlsNow().map(bowl => {
      const [x, y] = besideBowl(bowl);
      return /** @type {[number, number, Bowl]} */ ([x, y, bowl]);
    }),
    [person.home[0], person.home[1], null],
  ];
}
// The bowls wild animals could still steal from tonight, the fullest first.
export const bowlsToGuard = () =>
  night()
    ? bowlsNow()
        .filter(bowl => bowl.stock / ENERGY_PER_OUNCE > 1)
        .sort((a, b) => b.stock - a.stock)
        .map(bowl => ({ bowl, place: besideBowl(bowl) }))
    : [];
// whether someone is on their way to fill this bowl
/** @param {Bowl} bowl */
export const isTaken = bowl =>
  S.hum.some(person => person.route?.some((/** @type {any[]} */ stop) => stop[2] === bowl));

// How many bowls there are follows the number of cats. Once a day is enough.
export const countBowls = () => {
  if (S.carers[0] !== empty) updateBowls(S.carers[0]);
};

// where the caretaker's house stands, which the game uses as the office
export const officeAt = () => ({ x: LY[0].house[0], y: LY[0].house[1] });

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

// A cat's personality type is left out on purpose: the player is meant to
// learn what a cat is like by watching (docs/design/first-playable-version.md).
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
/** @param {{ x: number, y: number }} thing a cat or a person */
export const positionOf = thing => ({ x: thing.x, y: thing.y });
// not in a nest, at the clinic or in a trap
/** @param {Cat} cat */
export const isAbout = cat => !cat.nest && !cat.held && !cat.inTrap && !cat.dead;

const share = (/** @type {number} */ x) => Math.max(0, Math.min(1, x));
// What a cat is like, each from 0 to 1. The player is never shown these
// numbers, only a sentence about each one they have found out (stories.js).
// The scales are set so that about a third of the cats fall in each third.
/**
 * @param {Cat} cat
 * @returns {Record<Fact, number>}
 */
export const characterOf = cat => ({
  people: cat.tr.tame,
  caution: cat.tr.cau,
  company: share((cat.tr.soc + 0.4) / 1.2),
  temper: cat.tr.esc,
  play: share(cat.tr.play / 0.6),
  senses: share((cat.tr.sen - 0.8) / 0.5),
});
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
