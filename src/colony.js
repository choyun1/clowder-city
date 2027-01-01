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
  nightStart,
  dayNumber,
  wetNow,
  seasonValue,
} from '../vendor/cat-colony-sim/src/sim/weather.js';
import { vacateHouse, bowlsInUse } from '../vendor/cat-colony-sim/src/sim/caretaker-lives.js';
import {
  makeCarer,
  annoyanceTotal,
  complaintThreshold,
} from '../vendor/cat-colony-sim/src/sim/people.js';
import { tameTo } from '../vendor/cat-colony-sim/src/sim/trust.js';
import {
  water,
  deepWater,
  inRoad,
  crossesWater,
} from '../vendor/cat-colony-sim/src/sim/routing.js';
import { createPassing } from './passing.js';
import { createWays } from './ways.js';
import { nearestDry } from '../vendor/cat-colony-sim/src/sim/movement.js';
import {
  ADULT,
  YEAR,
  WEAN_A,
  litterOf,
} from '../vendor/cat-colony-sim/src/sim/disease-and-life-cycle.js';
import { WILD } from '../vendor/cat-colony-sim/src/sim/wildlife.js';
import { stressEvent } from '../vendor/cat-colony-sim/src/sim/stress.js';
import { newCat } from '../vendor/cat-colony-sim/src/sim/cats.js';
import { archiveAdd } from '../vendor/cat-colony-sim/src/sim/archive.js';
import { climateProfile } from '../vendor/cat-colony-sim/src/sim/weather.js';
import { standing } from '../vendor/cat-colony-sim/src/sim/contests.js';
import { roadAt } from '../vendor/cat-colony-sim/src/sim/map/terrain.js';
import { W, H, LY, ROADS, STREAMS } from '../vendor/cat-colony-sim/src/sim/map/tiles.js';

export { CAT_NAMES } from '../vendor/cat-colony-sim/src/sim/names.js';
export const STEPS_PER_DAY = DAY,
  STEPS_PER_HOUR = DAY / 24,
  STEPS_PER_SECOND = 20, // at 1x, so that a day lasts a minute
  SEASON_DAYS = 14,
  YEAR_DAYS = 4 * SEASON_DAYS;
const THIN = 0.8; // body condition: 1 is normal

// The simulator draws each cat's collar in the color of its personality type.
// The player is meant to find that out by watching, so all collars are one color.
for (const type of TY) type.col = '#3a3230';

/**
 * How long a cat stays at a bowl to eat: 1.2 seconds at Normal speed, or 19 minutes of its day.
 * Cho chose this so that eating can be seen.
 */
export const MEAL_STEPS = 16;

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
    kitadopt: false, // a tame kitten in a trap is neutered like the others
    tnrMode: 'Off',
    tnr: 0,
    life: false,
    mc: false,
    mealTicks: MEAL_STEPS,
  });
  reset();
  setCold(1); // the last game may have ended in a frost
  ways = null;
  startPassing();
  empty = S.carers[0];
  vacateHouse(empty, 'Moved away');
  empty.noRepl = true; // nobody takes over unless the player hires them
  // The simulator has more places for bowls than it uses, and fills them in as the colony
  // grows. Here they are left out, because the player buys every bowl after the first ones.
  S.stn = bowlsNow();
  for (const bowl of S.stn) bowl.stock = 0;
  meetNeighbors();
  you = null;
  daysWorked = 0;
  lastWorkDay = 0;
  catsSeen = new Map();
  filledOn = new Map();
  filledAt = new Map();
  pouring = new Map();
  caughtAt = new Map();
  stolen = 0;
  scaredBy = new WeakMap();
  lying = new Map();
  collectRandom = mulberry(seed + 11);
  lureRandom = mulberry(seed + 9);
}

export const randomFrom = mulberry; // a seeded random number function, separate from the simulator's
// Turns a number into one that is far from its neighbors' (the finish of
// MurmurHash3), so that people or cats numbered 1, 2, and 3 are nothing alike.
/** @param {number} n */
export function scatter(n) {
  let mixed = n | 0;
  mixed = Math.imul(mixed ^ (mixed >>> 16), 0x85ebca6b);
  mixed = Math.imul(mixed ^ (mixed >>> 13), 0xc2b2ae35);
  return (mixed ^ (mixed >>> 16)) >>> 0;
}
// Decides how a cat looks. It is the same for the same cat of the same street.
/**
 * @param {number} seed
 * @param {{ id: number }} cat
 */
export const randomForLook = (seed, cat) => randomFrom(scatter(seed * 107 + cat.id));

// ---------- people and food ----------
// The simulator has one caretaker, S.carers[0], who goes around the bowls once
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

/** @type {Map<Bowl, number>} */
let filledAt = new Map(); // the step each bowl was last filled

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
  keepFromVet();
  const before = new Map(S.stn.map(bowl => [bowl, bowl.stock])),
    gained = (/** @type {Bowl} */ bowl) => bowl.stock - (before.get(bowl) ?? 0),
    total = foodOut();
  walkEveryone(() => passUnnoticed(step));
  const added = foodOut() - total,
    affordable = stock * ENERGY_PER_OUNCE;
  if (added > FILL) {
    let excess = Math.max(0, added - affordable);
    for (const bowl of S.act) {
      const back = Math.min(excess, Math.max(0, gained(bowl)));
      bowl.stock -= back;
      excess -= back;
      if (gained(bowl) > FILL) {
        filledOn.set(bowl, dayNumber());
        filledAt.set(bowl, S.tick);
        startPouring(bowl, before.get(bowl) ?? 0);
      }
    }
  }
  tendBodies();
  letRaidersEat();
  scareRaiders();
  forgetTraps();
  lureToTraps();
  watchPassing();
  return added > FILL ? Math.min(added, affordable) / ENERGY_PER_OUNCE : 0;
}
// The simulator's raccoons fill up on 0.6 ounces a night, since they matter
// there mostly for fights. Wild raccoons kept outdoors for a study were given
// 250 to 300 g of dry dog food a day, about 10 ounces. So everything a raider
// eats from a bowl counts for APPETITE times as much.
const APPETITE = 16;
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
// Raccoons, opossums, and skunks leave when someone comes close.
function scareRaiders() {
  if (!S.wild.length || !S.hum.length) return;
  for (const animal of S.wild) {
    if (!RAIDERS.includes(animal.kind) || animal.age > animal.life) continue;
    const person = S.hum.find(
      person => Math.hypot(person.x - animal.x, person.y - animal.y) < SCARED_WITHIN,
    );
    if (!person) continue;
    animal.life = animal.age - 1; // its time is up, so the simulator sends it home
    scaredBy.set(animal, person.name);
  }
}
/** @type {WeakMap<AnimalBody, string>} */
let scaredBy = new WeakMap(); // who made a raider leave

// ---------- other animals ----------
const REGULAR_KINDS = ['dog', 'fox', ...RAIDERS];
// the dogs and night visitors on the map
/** @returns {{ body: AnimalBody, kind: RegularKind }[]} */
export const regularsAbout = () => [
  ...S.wild
    .filter(animal => REGULAR_KINDS.includes(animal.kind))
    .map(body => ({ body, kind: body.kind })),
  ...S.coys.map(body => ({ body, kind: /** @type {const} */ ('coyote') })),
];
// Small animals and swooping birds that can be seen, by the same rules as in the simulator's drawing.
// Mice are left out: there are many and they are drawn tiny, so they are a crowd without cards.
/** @returns {{ body: AnimalBody, kind: AnimalKind }[]} */
export const othersAbout = () => [
  ...S.prey
    .filter(prey => !prey.gone && !prey.hid && (prey.bird || prey.rat || prey.rabbit))
    .map(body => ({ body, kind: kindOfPrey(body) })),
  ...S.swoops.map(body => ({ body, kind: /** @type {AnimalKind} */ (body.owl ? 'owl' : 'hawk') })),
];
/**
 * @param {Prey} prey
 * @returns {AnimalKind}
 */
const kindOfPrey = prey => (prey.bird ? 'bird' : prey.rat ? 'rat' : 'rabbit');
/** @param {AnimalBody} body */
export const chasedBy = body => /** @type {Cat | null} */ (body.chase ?? null);
/** @param {AnimalBody} body */
export const isEatingFromBowl = body =>
  body.ate === S.tick && S.act.some(bowl => Math.hypot(bowl.x - body.x, bowl.y - body.y) < 12);
/** @param {AnimalBody} body */
export const scaredOffBy = body => scaredBy.get(body) ?? null;
// Gives a dog the drive to chase cats it had on its first visit, and returns it.
/**
 * @param {AnimalBody} body
 * @param {number | null} drive
 * @returns {number}
 */
export function keepDrive(body, drive) {
  if (drive !== null) body.drive = drive;
  return body.drive;
}
// one word for what the animal is doing; messages.js puts it into a sentence
/**
 * @param {AnimalBody} body
 * @param {AnimalKind} kind
 * @returns {AnimalActivity}
 */
export function animalActivity(body, kind) {
  if (kind === 'hawk' || kind === 'owl') return 'swoop';
  if (kind === 'bird') return 'ground';
  if (kind === 'rat' || kind === 'rabbit') return body.run ? 'run' : body.nest ? 'still' : 'forage';
  if (kind === 'coyote')
    return !night() || body.need <= 0 || S.tick > body.until ? 'home' : 'prowl';
  if (kind === 'dog')
    return body.chase ? 'chase' : body.rest > 0 ? 'rest' : body.age > body.life ? 'home' : 'wander';
  if (!night() || body.age > body.life) return 'home';
  if (kind === 'fox')
    return /^Full/.test(body.doing)
      ? 'home'
      : /^(Eating|Scavenging)/.test(body.doing)
        ? 'eat'
        : /^(Hunting|Stalking)/.test(body.doing)
          ? 'hunt'
          : 'prowl';
  if (S.tick && (body.ate === S.tick || body.scav === S.tick)) return 'eat';
  return body.full < WILD[/** @type {'raccoon' | 'opossum' | 'skunk'} */ (kind)].need
    ? 'forage'
    : 'wander';
}

const NOBODY = -1; // the number of someone not on the street yet
// Someone who could be hired. Number n on a street is always the same person.
/** @param {number} n */
export function makePerson(n) {
  const nextId = S.nid,
    carer = makeCarer(0, n);
  S.nid = nextId; // they get a number of their own once they go out on the street
  carer.id = NOBODY;
  return carer;
}
// What the simulator drew for someone. Its reliability runs from 0.75 to 1. Here it
// is how careful they are, from 0 to 1, since staff always come when they should.
/** @param {Caretaker} carer */
export const traitsOf = carer => ({
  care: (carer.rel - 0.75) / 0.25,
  generosity: carer.gen / 1.2,
});

// The day changes about dawn.
const DAY_BEGINS = 6,
  MIDDAY = 12.25; // the hour halfway between the first and the last light
// In the simulator it gets light at the same time all year, and in winter it is
// dark by 3 in the afternoon. The clock on the wall therefore moves against it, a
// few minutes a day, so that the middle of the day stays put: in winter it gets
// light about 7 and dark about 5.
const clockShift = () => MIDDAY - (DAY_BEGINS + ((nightStart() - 0.03) / 2) * 24);
// hours on the clock since midnight before the first day
export const clockNow = () => DAY_BEGINS + (S.tick / DAY) * 24 + clockShift();
export const hourNow = () => clockNow() % 24;
// first and last light today, in hours on the clock
/** @returns {[number, number]} */
export function daylight() {
  const half = ((nightStart() + 0.03) / 2) * 24;
  return [MIDDAY - half, MIDDAY + half];
}

/**
 * Where the shadow of something this high ends, from its foot, and how dark it is. This is the
 * simulator's rule for buildings and bowls (shadowOf in its buildings.js, which is not shared).
 * @param {number} height
 * @param {number} darkness 0 by day to 1 at night
 */
export function shadowOf(height, darkness) {
  const [from, to] = daylight(),
    share = Math.max(0.02, Math.min(0.98, (hourNow() - from) / (to - from))),
    low = 1 - Math.sin(Math.PI * share); // how low the sun is
  return {
    x: -Math.cos(Math.PI * share) * height * (0.75 + 1.1 * low),
    y: height * 0.5,
    strength: 0.36 * (1 - darkness) * (1 - 0.7 * Math.min(1, wetNow())),
  };
}

/** @returns {Caretaker} */
export function yourself() {
  if (!you) {
    you = makePerson(0);
    Object.assign(you, { name: 'You', gen: 1.2 });
  }
  return you;
}

/** @param {Caretaker} person */
export const isOut = person => S.hum.includes(person);
// the player, while they are out on the street themselves
export const playerOut = () => (you && isOut(you) ? you : null);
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
    rehomeT: Infinity, // they give no cats away; the player finds homes (homes.js)
  });
  standStill(person, 1);
  if (!isOut(person)) S.hum.push(person);
}

// Sends someone to a place, or just outside if it is in a building. They wait there
// for `wait` steps, and fill the bowl if one is given. isFree() is true once they are done.
/**
 * @param {Caretaker} person
 * @param {Point} place
 * @param {number} wait
 * @param {Bowl | null} [bowl]
 * @param {number} [ounces] to put in it
 */
export function sendTo(person, [x, y], wait, bowl = null, ounces = 0) {
  Object.assign(person, { age: 0, wait: 0, best: null, bt: 0, pat: wait });
  const [toX, toY] = placeToSee({ x, y });
  person.route = [
    [toX, toY, bowl],
    [person.home[0], person.home[1], null],
  ];
  welcoming.delete(person);
  if (!bowl) return;
  carry(person, ounces);
  welcomeCats(person);
}
// In the simulator, tame, hungry cats come up to a caretaker who stands still, since
// there a caretaker only does so at a bowl. Here people also stop for a few minutes
// beside each cat they look at, and at traps and yards. Cats that set off toward them
// then turned back as soon as they moved on, over and over. So cats only come up to
// those listed here, who stand at a bowl.
/** @type {WeakSet<Caretaker>} */
const welcoming = new WeakSet();
// Who is pouring food into which bowl now, and how much was in it before. The simulator
// puts all of it in at once when they arrive. Only for the drawing.
/** @type {Map<Caretaker, { bowl: Bowl, from: number, steps: number }>} */
let pouring = new Map();
/**
 * @param {Bowl} bowl
 * @param {number} from
 */
function startPouring(bowl, from) {
  const [person] = /** @type {Caretaker[]} */ (S.hum)
    .filter(({ kind, wait, x, y }) => kind === 'care' && wait > 0 && away(x, y) < AT_BOWL)
    .sort((a, b) => away(a.x, a.y) - away(b.x, b.y));
  function away(/** @type {number} */ x, /** @type {number} */ y) {
    return Math.hypot(x - bowl.x, y - bowl.y);
  }
  if (person) pouring.set(person, { bowl, from, steps: person.wait });
}
const AT_BOWL = 40; // px; people stop beside it, or a little farther off if that is in water
/** @param {Caretaker} person @param {number} share of the step now on the screen */
const pouredBy = (person, share) => {
  const { steps } = /** @type {{ steps: number }} */ (pouring.get(person));
  return Math.min(1, Math.max(0, (steps - person.wait + share) / steps));
};
/** The bowl someone is pouring food into now. @param {Caretaker} person */
export const poursInto = person => pouring.get(person)?.bowl ?? null;
/** The bowl someone is at or about to reach. @param {Caretaker} person */
export function bowlBeside(person) {
  const bowls = bowlsNow().filter(({ x, y }) => Math.hypot(x - person.x, y - person.y) < 64),
    next = person.route[0]?.[2];
  return bowls.find(bowl => bowl === poursInto(person) || bowl === next) ?? null;
}
// Lets cats come up to someone at the place they were last sent to.
/** @param {Caretaker} person */
export const welcomeCats = person => welcoming.add(person);
// Runs the simulator's step without cats coming up to anyone else. They do so while
// someone's wait is above 0, which the simulator looks at after it has counted the
// wait down. So it is given a wait of 1, or of 0 for someone who is just arriving,
// and the real one is put back afterwards. The person still sees the cats around
// them and gives them treats, as that comes before the count reaches the cats.
/** @param {() => void} runSimulator */
function passUnnoticed(runSimulator) {
  const passing = /** @type {Caretaker[]} */ (S.hum)
    .filter(person => person.kind === 'care' && !welcoming.has(person))
    .map(person => ({ person, wait: person.wait, pat: person.pat, stops: person.route.length }));
  for (const { person, wait } of passing) {
    person.wait = Math.min(wait, 1);
    person.pat = 0;
  }
  runSimulator();
  for (const { person, wait, pat, stops } of passing) {
    person.pat = pat;
    if (wait > 0) person.wait = wait - 1;
    else if (person.route.length < stops && !person.done) person.wait = pat; // just got there
  }
}
/**
 * @param {Caretaker} person
 * @param {number} wait
 */
export function standStill(person, wait) {
  welcoming.delete(person);
  Object.assign(person, { age: 0, wait, best: null });
  person.route = [[person.home[0], person.home[1], null]];
}
// The simulator's caretaker heads straight for the next stop and follows the bank
// where there is water, which can lead into a bend with no way out, and it takes
// no notice of roads or cars. So people's steps are taken here instead, along a way
// planned round water and buildings and straight across roads (ways.js). They keep the
// simulator's pace of 6 px a step, about 3 times that of a walking cat: at 18 px
// they got more done, but looked far too fast.
const WALKS = { times: 1, px: 6 },
  ARRIVED = 3, // px; the simulator counts a stop this close as reached
  STOP_MOVED = 32; // px; once a stop (a cat, say) has moved this far, plan again
// How many px of open ground people would rather walk than one px here (guesses).
// The curb is priced too, so that they do not walk along right beside the road.
// Nobody walks through a building unless there is no other way at all, such as out of
// one: the price is so high that they would rather go all round the map.
const PRICES = { road: 6, curb: 2, building: 100, wall: 6, square: 10 }; // wall: px that people keep from one; square: px, the size of the simulator's map squares
/** @type {ReturnType<typeof createWays> | null} */
let ways = null; // of this street, made when first needed
const waysHere = () =>
  (ways ??= createWays({
    width: W,
    height: H,
    square: PRICES.square,
    price: (x, y) =>
      deepWater(x, y)
        ? Infinity
        : isInBuilding(x, y, PRICES.wall)
          ? PRICES.building
          : inRoad(x, y)
            ? PRICES.road
            : isClearOfRoad(x, y)
              ? 1
              : PRICES.curb,
  }));
// Whether water or a building is in the way of a straight walk, as when a cat has gone
// round the corner of a house since the way to it was planned.
/**
 * @param {Caretaker} person
 * @param {Point} to
 */
function isBlocked({ x, y }, [toX, toY]) {
  if (crossesWater(x, y, toX, toY)) return true;
  const steps = Math.ceil(Math.hypot(toX - x, toY - y) / 4);
  for (let i = 1; i < steps; i++)
    if (isInBuilding(x + ((toX - x) * i) / steps, y + ((toY - y) * i) / steps)) return true;
  return false;
}
// The turns still ahead of each person, and the stop that they lead to.
/** @type {WeakMap<Caretaker, { turns: Point[], x: number, y: number }>} */
const waysRound = new WeakMap();
// Where to walk to now: the next turn on the way to the next stop, or else the
// stop itself. Null if there is no way there.
/**
 * @param {Caretaker} person
 * @returns {Point | null}
 */
function headFor(person) {
  const [x, y] = person.route[0];
  let way = waysRound.get(person);
  while (way?.turns.length && isAt(person, way.turns[0])) way.turns.shift();
  if (
    !way ||
    Math.hypot(way.x - x, way.y - y) > STOP_MOVED ||
    isBlocked(person, way.turns[0] ?? [x, y])
  ) {
    const turns = waysHere().plan([person.x, person.y], [x, y]);
    if (!turns) return null;
    way = { turns, x, y };
    waysRound.set(person, way);
  }
  return way.turns[0] ?? [x, y];
}
/**
 * @param {Caretaker} person
 * @param {Point} place
 */
const isAt = (person, [x, y]) => Math.hypot(x - person.x, y - person.y) < 1;

const CURB = 12; // px from the road at which cars pass clear of someone standing there
/**
 * @param {number} x
 * @param {number} y
 */
const isClearOfRoad = (x, y) =>
  [-CURB, 0, CURB].every(dx => [-CURB, 0, CURB].every(dy => !inRoad(x + dx, y + dy)));
const CAR = { px: 22, ahead: 40, beside: 24 }; // how far one goes in a step, and the room people leave around it
// Whether someone who steps onto the road here, on their way to a place, would
// meet a car before they are across.
/**
 * @param {Caretaker} person
 * @param {Point} place
 */
function wouldMeetCar({ x, y }, [toX, toY]) {
  const away = Math.hypot(toX - x, toY - y),
    pace = WALKS.times * WALKS.px;
  let entered = false;
  for (let gone = 0, steps = 0; gone < away; gone += pace, steps++) {
    const myX = x + ((toX - x) * gone) / away,
      myY = y + ((toY - y) * gone) / away;
    if (!isClearOfRoad(myX, myY)) entered = true;
    else if (entered) return false; // across
    for (const car of S.cars) {
      const fromCarX = myX - (car.x + car.hx * CAR.px * steps),
        fromCarY = myY - (car.y + car.hy * CAR.px * steps);
      if (
        Math.abs(fromCarX * car.hx + fromCarY * car.hy) < CAR.ahead &&
        Math.abs(fromCarY * car.hx - fromCarX * car.hy) < CAR.beside
      )
        return true;
    }
  }
  return false;
}
// Where a step leads: along the wall if it would go into a building. The planned way can
// cut a corner to a cat close to a wall, since its squares are too large to tell the wall
// from the ground beside it. If the wall leads nowhere, they walk on through.
/**
 * @param {Caretaker} person
 * @param {Point} next
 * @returns {Point}
 */
function alongWall({ x, y }, next) {
  if (!isInBuilding(...next) || isInBuilding(x, y)) return next;
  /** @type {Point[]} */
  const sideways = [
    [next[0], y],
    [x, next[1]],
  ];
  return (
    sideways.find(spot => !isInBuilding(...spot) && Math.hypot(spot[0] - x, spot[1] - y) > 0.5) ??
    next
  );
}
// Moves someone on by one step. They wait at the curb while a car is coming, and
// step aside if one comes while they are in the road.
/** @param {Caretaker} person */
function walk(person) {
  /** @type {Point | null} */
  let aside = null;
  for (let i = 0; i < WALKS.times; i++) {
    const [stopX, stopY] = person.route[0];
    if (Math.hypot(stopX - person.x, stopY - person.y) < ARRIVED) return; // the simulator does the rest in its next step
    const ahead = headFor(person);
    if (!ahead) return;
    if (!aside && !isClearOfRoad(person.x, person.y) && wouldMeetCar(person, ahead)) {
      const curb = placeToStand(person);
      if (!wouldMeetCar(person, curb)) aside = curb;
    }
    const place = aside ?? ahead,
      [x, y] = place,
      away = Math.hypot(x - person.x, y - person.y);
    if (away < 1) return; // out of the way
    const part = Math.min(1, WALKS.px / away),
      [nextX, nextY] = alongWall(person, [
        person.x + (x - person.x) * part,
        person.y + (y - person.y) * part,
      ]);
    person.h = Math.atan2(y - person.y, x - person.x);
    if (
      !isClearOfRoad(nextX, nextY) &&
      isClearOfRoad(person.x, person.y) &&
      wouldMeetCar(person, place)
    )
      return;
    person.x = nextX;
    person.y = nextY;
  }
}
// Runs the simulator's step, but with everyone's walking done by walk(). Where
// there is no way round the water, they walk as the simulator has it.
/** @param {() => void} runSimulator */
function walkEveryone(runSimulator) {
  const walkers = /** @type {Caretaker[]} */ (S.hum)
    .filter(person => person.kind === 'care' && person.wait <= 0 && headFor(person))
    .map(person => ({ person, x: person.x, y: person.y, stop: person.route[0] }));
  runSimulator();
  for (const { person, x, y, stop } of walkers) {
    if (person.wait > 0 || person.route[0] !== stop) continue; // just got there
    Object.assign(person, { x, y, best: null }); // best: how close they have come, by which the simulator gives up
    walk(person);
  }
}
/** @param {Caretaker} person */
export const isFree = person => person.wait <= 0 && person.route.length <= 1;
/** @param {Caretaker} person */
export const isOnTheWay = person => person.route.length > 1;
/** Where someone is going, or is. @param {Caretaker} person */
export const headedFor = person =>
  isOnTheWay(person) ? { x: person.route[0][0], y: person.route[0][1] } : positionOf(person);
/**
 * How much of their time at the place they were sent to is over, from 0 to 1.
 * @param {Caretaker} person
 * @param {number} share how far along the last step, 0 to 1
 */
export const partDone = (person, share) =>
  isOnTheWay(person) || !person.pat
    ? 0
    : Math.max(0, Math.min(1, (person.pat - person.wait + share) / person.pat));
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
    person.today = before.today;
    S.carers[0] = person;
  }
  // the simulator puts out a normal fill, times gen, foodScale, and the season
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
  S.carers[0] = empty;
}

const bowlsNow = () => S.stn.filter(bowl => bowl.q < bowlsInUse(bowl.ti)); // S.act is empty until the first step
/** @param {Bowl} bowl */
export const isFilledToday = bowl => filledOn.get(bowl) === dayNumber();
// the bowls nobody has filled today, each with the place to stand
export const bowlsToFill = () =>
  bowlsNow()
    .filter(bowl => !isFilledToday(bowl))
    .map(bowl => ({ bowl, place: besideBowl(bowl) }));
/**
 * @param {Bowl} bowl
 * @returns {Point}
 */
function besideBowl(bowl) {
  const x = bowl.x + 22,
    y = bowl.y - 6; // beside the bowl, or the nearest place where someone can stand
  return canStandAt([x, y]) ? [x, y] : placeToStand({ x, y });
}

// The player goes round all the bowls once, starting now.
/** @param {number} ounces for each bowl */
export function feedYourself(ounces) {
  const person = yourself();
  goOut(person);
  carry(person, ounces);
  welcomeCats(person);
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

// where the caretaker's house stands, which the game uses as the office
export const officeAt = () => ({ x: LY[0].house[0], y: LY[0].house[1] });

// counts since the start, for the scripts in tools/
export const tallies = () => ({
  vetTrips: S.vetTrips || 0,
  left: S.adD.Dispersed || 0,
  starved: S.deaths.Starved,
  neutered: S.neutered.reduce((sum, count) => sum + count, 0),
  births: S.births,
  removed: S.acRemoved,
  adopted: S.adopted.reduce((sum, count) => sum + count, 0),
});

export const today = () => dayNumber();
export const seasonIndex = () => seas(); // 0 is spring
export const isNight = () => night();
export const mapWidth = () => W;
export const mapHeight = () => H;
// What is on the map, for the land that carries on past its edges (surroundings.js). `patch` is
// the simulator's own plan of the ground, for its drawing functions.
const STREAM_WIDTH = 24, // with its banks
  DITCH_WIDTH = 12;
export const landOfMap = () => ({
  width: W,
  height: H,
  roads: ROADS.map(({ pts: points, w: width }) => ({ points, width })),
  streams: STREAMS.map(({ pts: points, ditch }) => ({
    points,
    width: ditch ? DITCH_WIDTH : STREAM_WIDTH,
    ditch,
  })),
  houses: LY[0].sheds.filter(({ k }) => k === 'house'),
  woods: LY[0].woods,
  patch: LY[0],
});
// the drawing code reads the speed to pace its own animations; its scale is
// 0.5x, 1x, 3x, 8x, 20x
/** @param {number} speed */
export const tellDrawingSpeed = speed => setSpdIx(speed >= 8 ? 2 : speed >= 3 ? 1 : 0);
// At the slower speeds there are fewer steps than pictures, so everything
// that moves is drawn part of the way between where it was before the last step and where it is.
/** @type {Map<any, Point>} */
const placeBefore = new Map();
// cats, staff, wild animals, mice and birds and other prey, coyotes, passers-by, and cars
const movers = () => [...S.cats, ...S.hum, ...S.wild, ...S.prey, ...S.coys, ...S.walk, ...S.cars];
/** @type {Map<any, Point>} */
const headingBefore = new Map(); // of cars, which turn up to 34 degrees in one step
export function rememberPlaces() {
  for (const person of pouring.keys())
    if (!isOut(person) || person.wait <= 0) pouring.delete(person);
  placeBefore.clear();
  headingBefore.clear();
  for (const mover of movers()) placeBefore.set(mover, [mover.x, mover.y]);
  for (const car of S.cars) headingBefore.set(car, [car.hx, car.hy]);
}
const JUMP = 60; // px; farther than this in one step is not walking or driving
/**
 * @param {number} share 0 to 1, how far along the last step
 * @param {(passers: ReturnType<typeof passing.animals>) => void} drawAll gets those that cross the edge
 * @param {(trap: Trap) => number} [shakeOf] how far to the side a cat in this trap is thrown, in px
 */
export function drawBetween(share, drawAll, shakeOf = () => 0) {
  /** @type {[any, object][]} */
  const real = [];
  for (const mover of movers()) {
    const before = placeBefore.get(mover);
    if (!before || Math.hypot(mover.x - before[0], mover.y - before[1]) > JUMP) continue;
    real.push([mover, { x: mover.x, y: mover.y }]);
    mover.x = before[0] + (mover.x - before[0]) * share;
    mover.y = before[1] + (mover.y - before[1]) * share;
  }
  for (const cat of S.cats) {
    if (!cat.inTrap) continue;
    real.push([cat, { x: cat.x }]);
    cat.x += shakeOf(cat.inTrap);
  }
  for (const car of S.cars) {
    const before = headingBefore.get(car);
    if (!before) continue;
    real.push([car, { hx: car.hx, hy: car.hy }]);
    car.hx = before[0] + (car.hx - before[0]) * share;
    car.hy = before[1] + (car.hy - before[1]) * share;
  }
  // a bowl fills up while someone pours, though the food in it counts at once
  for (const [person, { bowl, from }] of pouring) {
    real.push([bowl, { stock: bowl.stock }]);
    bowl.stock = Math.min(bowl.stock, from + (bowl.stock - from) * pouredBy(person, share));
  }
  // those who come in or go off, a little way outside
  const passers = passing.animals(share),
    { cats, wild } = S;
  for (const { body, x, y, heading, isGone, kind } of passers) {
    real.push([body, { x: body.x, y: body.y }]);
    Object.assign(body, { x, y });
    if (kind === 'dog') {
      real.push([body, { h: body.h }]);
      body.h = heading;
    } else {
      const { head, moving, sleep, dead, tgt } = body;
      real.push([body, { head, moving, sleep, dead, tgt }]);
      Object.assign(body, { head: heading, moving: true });
      if (isGone) Object.assign(body, { sleep: 0, dead: null, tgt: null });
    }
  }
  const goneOff = passers.filter(({ isGone }) => isGone);
  if (goneOff.length) {
    S.cats = [...cats, ...goneOff.filter(({ kind }) => kind === 'cat').map(({ body }) => body)];
    S.wild = [...wild, ...goneOff.filter(({ kind }) => kind === 'dog').map(({ body }) => body)];
  }
  try {
    drawAll(passers);
  } finally {
    S.cats = cats;
    S.wild = wild;
  }
  for (const [mover, values] of real.reverse()) Object.assign(mover, values);
}
// ---------- across the edge of the map ----------
// For the drawing only (passing.js).
/** @type {ReturnType<typeof createPassing>} */
let passing;
function startPassing() {
  const isOnMap = (/** @type {Point} */ [x, y]) => x >= 0 && y >= 0 && x <= W && y <= H,
    onMap = ROADS.map(road => {
      let from = 0,
        to = road.len;
      while (from < road.len && !isOnMap(placeOnRoad(road, from))) from++;
      while (to > from && !isOnMap(placeOnRoad(road, to))) to--;
      return { from, to };
    });
  passing = createPassing({ width: W, height: H }, onMap);
  passing.know(S.cats);
}
/** @param {(typeof ROADS)[number]} road @param {number} along @returns {Point} */
const placeOnRoad = (road, along) => {
  const [x, y] = roadAt(road, along);
  return [x, y];
};
function watchPassing() {
  /** @type {Map<any, 'cat' | 'dog'>} */
  const now = new Map(S.cats.map(cat => [cat, 'cat']));
  for (const animal of S.wild) if (animal.kind === 'dog') now.set(animal, 'dog');
  passing.animalsStep(now, {
    // a cat can also die, or be taken to the vet; a dog only ever leaves
    hasLeft: body => body.kind === 'dog' || body.dead === 'Dispersed',
    cameIn: body => !body.mom && !settlers.has(body),
  });
  passing.carsStep(S.cars);
}
/** @param {object} body */
export const isComingIn = body => passing.isComingIn(body);
/** @param {number} share */
export const carsPassing = share => passing.cars(share);
/** @param {object} car */
export const forgetCar = car => passing.forgetCar(car);

// The simulator's own figures of people are all alike and larger than the game's,
// so the page draws the street without them and then its own people on top. The same goes
// for the game's traps, but not for those of animal control.
/** @param {() => void} draw */
export function withoutOwnDrawings(draw) {
  const { hum: people, traps } = S;
  S.hum = [];
  S.traps = traps.filter(trap => trap.kind !== 'tnr');
  try {
    draw();
  } finally {
    S.hum = people;
    S.traps = traps;
  }
}
/** @param {Cat} cat */
export const outlineOnMap = cat => setSEL(cat);

// What the simulator lays over the whole map for rain and for the dark, after it
// draws people: the page draws its own people on top and has to do the same to
// them. The numbers are those of its draw.js. Its faint tint for the season is left out.
/** @returns {Layer[]} */
export function layersOverMap() {
  const share = (S.tick % DAY) / DAY,
    dusk = nightStart() - 0.07,
    dark = share < 0.92 ? (share - dusk) / 0.1 : 1 - (share - 0.92) / 0.08,
    /** @type {Layer[]} */
    layers = [[8, 14, 40, 0.5 * Math.max(0, Math.min(1, dark))]];
  if (S.wet > 0.05) layers.unshift([40, 52, 70, 0.28 * S.wet]);
  return layers;
}
// whether it is raining or snowing enough to notice
const isWet = () => wetNow() > 0.05;
const STORM = 4; // in the simulator's list of skies
// The weather as the map draws it, which is snow for all wet weather in winter.
/** @returns {Sky} */
export function skyNow() {
  if (!isWet()) return 'clear';
  return S.wxs === STORM ? 'storm' : seas() === 3 ? 'snow' : 'rain';
}
/** @param {Caretaker} person */
export const facingOf = person => person.h || 0;

// ---------- neighbors ----------
// The simulator works out how annoyed each neighbor is. What happens when one
// has had enough is up to the game (neighbors.js), so the simulator is kept from
// letting them complain itself, which would bring animal control unannounced.
function meetNeighbors() {
  for (const neighbor of S.nbrs) neighbor.lastC = Infinity;
}
// The simulator writes this name on the map and tells it to others, so the
// game's own name for someone has to be put there too.
/**
 * @param {Neighbor | Caretaker} person
 * @param {string} name
 */
export function rename(person, name) {
  person.name = name;
}
/** @returns {Neighbor[]} */
export const neighbors = () => S.nbrs;
// 1 is when they complain
/** @param {Neighbor} neighbor */
export const annoyanceOf = neighbor => annoyanceTotal(neighbor) / complaintThreshold(neighbor);
/**
 * @param {Neighbor} neighbor
 * @returns {Annoyance}
 */
export function whatAnnoys(neighbor) {
  if (annoyanceOf(neighbor) < HARDLY) return 'nothing';
  const causes = /** @type {[Annoyance, number][]} */ (Object.entries(neighbor.c));
  return causes.reduce((a, b) => (b[1] > a[1] ? b : a))[0];
}
const HARDLY = 0.15; // of the way to complaining
/**
 * @param {Neighbor} neighbor
 * @param {number} share of the annoyance to take away
 */
export function calm(neighbor, share) {
  for (const cause in neighbor.c) neighbor.c[cause] *= 1 - share;
}
// Having complained, they feel heard for now but put up with less from then
// on, by the simulator's own numbers (neighborComplains).
/** @param {Neighbor} neighbor */
export function complain(neighbor) {
  neighbor.grudge = Math.min(0.6, neighbor.grudge + 0.12);
  calm(neighbor, 0.7);
}
// Animal control sets 5 traps the next morning, 3 of them by this house.
/** @param {Neighbor} neighbor */
export const sendAnimalControl = ({ x, y }) => S.acDue.push({ ti: 0, x, y });
// cats animal control has taken since the start
export const catsTaken = () => S.acRemoved;

// ---------- dead cats and dirty yards ----------
// In the simulator a dead cat in the open annoys the neighbors once, at the moment
// it dies, and a caretaker who walks past buries it. Here it annoys them for as long
// as it lies in daylight, and only someone with the job cleans up, so that being
// quick matters (docs/design/cleanup-and-adoption.md, section 2).
const DEATH = {
  grown: 30, // what the simulator adds to the annoyance of each neighbor in reach (leaveBody)
  kitten: 18,
  reach: 110 * 1.3, // px, for a suburb
  hours: 6, // of daylight until a body has annoyed them that much. A guess.
  collected: { road: 0.7, yard: 0.4 }, // chance a day that the city takes it, as in the simulator
};
/** @type {Map<Remains, { annoys: Neighbor[], each: number, spot: 'road' | 'yard' }>} */
let lying = new Map(); // dead cats in the open
let collectRandom = mulberry(0);
function tendBodies() {
  for (const body of S.bodies) {
    if (body.gone || body.spot === 'cover' || lying.has(body)) continue;
    const annoys = S.nbrs.filter(({ x, y }) => Math.hypot(x - body.x, y - body.y) < DEATH.reach),
      each = body.kit ? DEATH.kitten : DEATH.grown;
    for (const { c } of annoys) c.body = Math.max(0, c.body - each);
    lying.set(body, { annoys, each: each / (DEATH.hours * STEPS_PER_HOUR), spot: body.spot });
    // so that nobody in the simulator buries it in passing; its city then hardly
    // ever collects it either, which is made up for below
    body.spot = 'cover';
  }
  for (const [body, { annoys, each, spot }] of lying) {
    if (S.tick % (DAY / 4) === 0 && collectRandom() < 1 - (1 - DEATH.collected[spot]) ** 0.25)
      body.gone = 1;
    if (body.gone) lying.delete(body);
    else if (!night()) for (const { c } of annoys) c.body += each;
  }
}
// the dead cats that someone could bury, each with the place to stand
export const bodiesOut = () =>
  [...lying.keys()].map(body => ({ body, place: placeToStand({ x: body.x, y: body.y }) }));
/** @param {Remains} body */
export const isLying = body => lying.has(body);
// Buries a dead cat and returns its number.
/**
 * @param {Remains} body
 * @returns {number}
 */
export function bury(body) {
  body.gone = 1;
  lying.delete(body);
  return body.id;
}
// Takes away part of what cats have left around a house.
/**
 * @param {Neighbor} neighbor
 * @param {number} share
 */
export function cleanYard(neighbor, share) {
  neighbor.c.mess *= 1 - share;
}

// ---------- traps and moving bowls ----------
/**
 * @param {Point} spot
 * @param {number} steps how long it stays open
 * @returns {Trap}
 */
export function openTrap([x, y], steps) {
  /** @type {Trap} */
  const trap = { x, y, ti: 0, kind: 'tnr', pol: 'std', until: S.tick + steps, id: S.nid++ };
  S.traps.push(trap);
  return trap;
}
// In the simulator a trap stands for many hours and tempts cats rarely. Here
// someone baits it with strong-smelling food for a short while, so the game
// adds its own chance that a hungry cat in smelling distance goes to look: less
// for careful cats, none for one that still avoids traps (forgetTraps). How
// likely is a guess, set so that about 3 traps in 10 catch a cat.
const SMELL = 200, // px
  LURE = { every: 10, chance: 0.05 }; // steps between chances, and each chance
let lureRandom = mulberry(0);
function lureToTraps() {
  if (!S.traps.length || S.tick % LURE.every) return;
  const baited = S.traps.filter(trap => trap.kind === 'tnr' && !trap.caught && !trap.done);
  for (const trap of baited)
    for (const cat of S.cats) {
      if (Math.hypot(cat.x - trap.x, cat.y - trap.y) > SMELL) continue;
      if (cat.trapShy || cat.sleep || cat.nest || cat.leaving || cat.inTrap || cat.dead) continue;
      if (cat.age < WEAN_A || cat.E > HUNGRY || cat.tgt?.k === 'trap') continue;
      if (lureRandom() > LURE.chance * (1 - 0.8 * cat.tr.cau)) continue;
      cat.tgt = { k: 'trap', t: trap, x: trap.x, y: trap.y };
      cat.dec = 60; // steps before it thinks again, enough to walk there
    }
}
// In the simulator a cat that was caught once never enters a trap again. Real
// cats do: trappers are told to expect neutered ones, and in one study about half
// of the cats were caught again (docs/design/traps-and-neighbors.md). Here fear of
// traps lasts longer the more careful a cat is. That personality matters is
// plausible, but no study of cats was found; all three numbers are guesses.
export const FEAR = {
  least: 5, // days, for the boldest cat
  perCaution: 40, // more days for a caution of 1
  never: 0.8, // cats more careful than this never go in again
};
/** @param {number} caution 0 to 1 */
export const daysOfFear = caution =>
  caution > FEAR.never ? Infinity : FEAR.least + FEAR.perCaution * caution;
/** @type {Map<number, number>} */
let caughtAt = new Map(); // by cat id, the step from which it has been afraid of traps
// A nursing mother is let go unspayed, so she would have kittens for the rest of
// her life if she stayed away. Trapping guides say to try again when the kittens
// are weaned, so from then on she can be caught, whatever her personality.
function forgetTraps() {
  for (const cat of S.cats) {
    if (!cat.trapShy || cat.inTrap) continue;
    if (!caughtAt.has(cat.id)) caughtAt.set(cat.id, S.tick);
    const days = (S.tick - /** @type {number} */ (caughtAt.get(cat.id))) / DAY;
    if (cat.neut ? days < daysOfFear(cat.tr.cau) : hasUnweaned(cat)) continue;
    cat.trapShy = false;
    caughtAt.delete(cat.id);
  }
}
const HUNGRY = 85; // energy, of 100; the simulator's own limit for traps
// Whether a trap is open close enough to this bowl for cats to smell both.
/** @param {Bowl} bowl */
export const isTrappedAt = bowl =>
  S.traps.some(
    trap =>
      trap.kind === 'tnr' && !trap.done && Math.hypot(trap.x - bowl.x, trap.y - bowl.y) < SMELL,
  );
// the weaned cats out and about that are close enough to smell a trap here
/** @param {{ x: number, y: number }} spot */
export const catsSmelling = spot =>
  S.cats.filter(
    cat => isAbout(cat) && cat.age >= WEAN_A && Math.hypot(cat.x - spot.x, cat.y - spot.y) < SMELL,
  );
/** @param {Trap} trap */
export function closeTrap(trap) {
  trap.until = Math.min(trap.until, S.tick);
}
// what the simulator did with the cat, or null while the trap is still open
/**
 * @param {Trap} trap
 * @returns {Catch | null}
 */
export function whatTrapDid({ done, caught }) {
  if (!done) return null;
  if (!caught) return 'empty';
  if (caught.held) return 'neutered';
  if (caught.dead) return 'empty';
  return caught.neut ? 'before' : 'nursing';
}
/** @param {Cat} cat */
export const isNeutered = cat => cat.neut;

const EDGE = 10; // px
// the caretaker's house, as the simulator draws it: how far it reaches from its middle, in px
const HOUSE = { left: 70, up: 44, w: 140, h: 86 };
// Whether a spot is in a building, or within so many px of one: the office, a
// neighbor's house, a shed, or a cat house.
/**
 * @param {number} x
 * @param {number} y
 * @param {number} [margin]
 */
export function isInBuilding(x, y, margin = 0) {
  const [{ house, sheds }] = LY,
    office = { x: house[0] - HOUSE.left, y: house[1] - HOUSE.up, w: HOUSE.w, h: HOUSE.h };
  return [office, ...sheds].some(
    each =>
      x > each.x - margin &&
      x < each.x + each.w + margin &&
      y > each.y - margin &&
      y < each.y + each.h + margin,
  );
}
// Where to go to see something: right there, or if it is in a building, outside it.
/**
 * @param {{ x: number, y: number }} it
 * @returns {Point}
 */
export const placeToSee = ({ x, y }) => (isInBuilding(x, y) ? placeToStand({ x, y }) : [x, y]);
// dry ground, off the road and not in a building
/** @param {Point} spot */
export const canStandAt = ([x, y]) =>
  x > EDGE &&
  y > EDGE &&
  x < W - EDGE &&
  y < H - EDGE &&
  !water(x, y) &&
  !inRoad(x, y) &&
  !isInBuilding(x, y);
// where someone can wait out of the way of cars, the water, and buildings: here, or
// else the nearest such place on this side of the water
/**
 * @param {{ x: number, y: number }} here
 * @returns {Point}
 */
export function placeToStand({ x, y }) {
  if (canStandAt([x, y]) && isClearOfRoad(x, y)) return [x, y];
  for (let far = 6; far < 120; far += 6)
    for (let i = 0; i < 16; i++) {
      const angle = (i / 16) * 2 * Math.PI;
      /** @type {Point} */
      const spot = [x + Math.cos(angle) * far, y + Math.sin(angle) * far];
      if (canStandAt(spot) && isClearOfRoad(...spot) && !crossesWater(x, y, ...spot)) return spot;
    }
  return nearestDry(x, y);
}
// somewhere to wait about this far from a spot
/**
 * @param {Point} spot
 * @param {number} far px
 * @returns {Point}
 */
export function placeNear([x, y], far) {
  for (let i = 0; i < 12; i++) {
    const angle = (i / 12) * 2 * Math.PI;
    /** @type {Point} */
    const place = [x + Math.cos(angle) * far, y + Math.sin(angle) * far];
    if (canStandAt(place)) return place;
  }
  return [x, y];
}
const FINDS_BOWL = 400; // px; a guess
export const bowlsOut = () => bowlsNow();
const LOOKS_FULL = 500; // energy at which the simulator draws a bowl as full (its draw.js)
/**
 * @param {Bowl} bowl
 * @returns {number} 0 to 1
 */
export const howFull = bowl => Math.min(1, Math.max(0, bowl.stock) / LOOKS_FULL);
/**
 * @param {Bowl} bowl
 * @returns {number} the step it was last filled, or 0
 */
export const lastFilled = bowl => filledAt.get(bowl) ?? 0;
export const stepNow = () => S.tick;
const BOWLS_APART = 50; // px between one bowl and the next, so that each can be clicked; a guess
/** @type {(from: Point, to: Point) => boolean} */
export const areBowlsTooClose = ([x1, y1], [x2, y2]) => Math.hypot(x2 - x1, y2 - y1) < BOWLS_APART;
/**
 * Why a bowl cannot stand here, or null if it can.
 * @param {Point} spot
 * @param {Bowl} [moved] the one to be moved here, which is not in its own way
 * @returns {'ground' | 'near' | null}
 */
export function bowlSpotRefusal(spot, moved) {
  if (!canStandAt(spot)) return 'ground';
  return bowlsNow().some(bowl => bowl !== moved && areBowlsTooClose([bowl.x, bowl.y], spot))
    ? 'near'
    : null;
}
// Puts another bowl out, empty. Cats learn of it once they see it.
/** @param {Point} spot */
export function addBowl([x, y]) {
  // the simulator uses every bowl whose number is below how many it wants, so -1 is always in use
  S.stn.push({ x, y, q: -1, ti: 0, stock: 0, water: 0, clk: 0 });
}
// Cats that live or are near the new spot soon know it; the others have to find
// the bowl again. One on its way there drops that trip, or it would wait at
// the old spot.
/**
 * @param {Bowl} bowl
 * @param {Point} spot
 */
export function moveBowl(bowl, [x, y]) {
  Object.assign(bowl, { x, y });
  for (const cat of S.cats) {
    const near = Math.min(
      Math.hypot(cat.x - x, cat.y - y),
      cat.hx == null ? Infinity : Math.hypot(cat.hx - x, /** @type {number} */ (cat.hy) - y),
    );
    if (near > FINDS_BOWL) {
      cat.kn.delete(bowl);
      cat.mem.delete(bowl);
    }
    if (cat.tgt && cat.tgt.s === bowl) {
      cat.tgt = null;
      cat.dec = 0;
    }
  }
}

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
export const GROWN_AGE = ADULT; // in steps
/** @param {Cat} cat */
export const yearsOf = cat => cat.age / YEAR;
/** @param {Cat} cat */
export const hasCatFlu = cat => cat.uri > 0;
/** @param {Cat} cat @returns {'open' | 'deep' | 'infected' | null} */
export const woundOf = cat =>
  cat.wound <= 0.15 ? null : cat.abscess ? 'infected' : cat.wound > 0.5 ? 'deep' : 'open';
/** @param {Cat} cat */
export const isThin = cat => cat.bc < THIN;
/** @param {Cat} cat */
export const isOutOfEnergy = cat => !!cat.starving; // living off its body reserves, though not yet thin
// Wet enough to see. At this wetness, from 0 to 1, the simulator's cats also start to lick
// themselves dry. Kittens in the nest are out of sight,
// and the clinic dries its cats.
const WET_COAT = 0.35;
/** @param {Cat} cat */
export const isWetCat = cat => cat.wc > WET_COAT && !cat.nest && !cat.held;
/** @param {Cat} cat */
export const howGone = cat => cat.dead; // null while the cat is here
/** @param {Cat} cat */
export const coatOf = cat => cat.coat;
/** @param {Cat} cat */
export const motherOf = cat => cat.mom;
/** @param {{ x: number, y: number }} thing a cat or a person */
export const positionOf = thing => ({ x: thing.x, y: thing.y });
// not in a nest, at the clinic, or in a trap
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
// ---------- playing with people ----------
// Cats that are up to something else, or worn out, are left alone.
const FREE_TO_PLAY = ['wander', 'play', 'rest', 'perch', 'shade', 'shelter', 'bed', 'home'],
  PLAY_ENERGY = 47; // just above 45, where the simulator ends a cat's play
/** @param {Cat} cat */
export const canPlay = cat =>
  isAbout(cat) &&
  !cat.sleep &&
  !cat.nurseT &&
  cat.E >= PLAY_ENERGY &&
  (!cat.tgt || FREE_TO_PLAY.includes(cat.tgt.k));
// How much a cat would like to play with this person, 0 to 1: how playful it is,
// times how tame it is toward them, which grows as it comes to trust them.
/**
 * @param {Cat} cat
 * @param {Caretaker} person
 */
export const playsWith = (cat, person) => characterOf(cat).play * share(tameTo(cat, person));
// Keeps a cat playing for one more step, in the simulator's own way of playing: it runs
// to a spot and bats at it. The simulator picks spots up to 55 px off, which took the cat
// away from the person. Here the spot is where they hold the toy: ahead of them, and on the
// other side each time the cat gets there. False once the cat has had enough.
const TOY = { away: 18, side: 0.42, caught: 7 }; // px from the person, radians to each side, and px from the cat; guesses
/** @type {WeakMap<Cat, { spot: Point, side: number }>} */
const toys = new WeakMap();
/**
 * @param {Cat} cat
 * @param {Caretaker} person
 */
export function keepPlaying(cat, person) {
  if (!canPlay(cat)) return false;
  if (cat.tgt?.k !== 'play') cat.tgt = { k: 'play', x: cat.x, y: cat.y };
  let toy = toys.get(cat);
  if (
    !toy ||
    Math.hypot(toy.spot[0] - cat.x, toy.spot[1] - cat.y) < TOY.caught ||
    Math.hypot(toy.spot[0] - person.x, toy.spot[1] - person.y) > TOY.away + 1
  ) {
    const side = toy ? -toy.side : 1,
      ahead = Math.atan2(cat.y - person.y, cat.x - person.x) + side * TOY.side * (toy ? 2 : 1);
    toy = {
      side,
      spot: [person.x + Math.cos(ahead) * TOY.away, person.y + Math.sin(ahead) * TOY.away],
    };
    toys.set(cat, toy);
  }
  // in the road, the water, or a house, the simulator's own spot is better
  if (canStandAt(toy.spot)) [cat.tgt.x, cat.tgt.y] = toy.spot;
  cat.gr = 0; // it stops washing itself, which would keep it in one place
  cat.pl = Math.max(cat.pl || 0, 2);
  return true;
}
/** Where the toy is that this cat plays with. @param {Cat} cat @returns {{ x: number, y: number }} */
export const toyOf = cat => (cat.tgt?.k === 'play' ? { x: cat.tgt.x, y: cat.tgt.y } : cat);
/** @param {Cat} cat */
export const kittensInNest = cat =>
  litterOf(cat).filter(kitten => kitten.age < WEAN_A && !kitten.dead).length;
// ---------- finding homes ----------
/** @param {Cat} cat */
export const isUnweaned = cat => cat.age < WEAN_A;
// How tame a cat is with someone it has never met, 0 to 1. Trust in the staff helps a little.
/** @param {Cat} cat */
export const tamenessToStrangers = cat => share(tameTo(cat, null));
const FRIENDLY = 0.45; // tameness above which the simulator would give a trapped kitten away
/** @param {Cat} cat */
export const isFriendlyKitten = cat => isKitten(cat) && cat.tr.tame > FRIENDLY;
// The cat leaves for its new home, neutered.
/** @param {Cat} cat */
export function findHome(cat) {
  if (!cat.neut) {
    cat.neut = true;
    S.neutered[cat.t]++;
  }
  cat.dead = 'Adopted'; // the simulator takes it off the map in its next step
}

// ---------- the vet ----------
// The simulator's caretakers carry cats that trust them to the vet. These rules and
// numbers are its own (carerHands in trust.js), but here the player picks the cat.
const TRUSTS = 0.65, // how much a cat must trust someone to let them pick it up
  OLD_ENOUGH = 0.8, // share of the way to being grown at which it can be neutered
  VET = {
    treat: { days: 2, trust: 0.12 }, // away for days; it trusts whoever took it less by this much
    neuter: { days: 0.6, trust: 0.15 },
  };
/**
 * @param {Cat} cat
 * @param {Caretaker} person
 */
export const letsCarry = (cat, person) => (person.mem.get(cat.id)?.tr ?? 0) >= TRUSTS;
/** @param {Cat} cat */
export const isOldEnoughToNeuter = cat => cat.age >= ADULT * OLD_ENOUGH;
// The simulator's caretakers also take sick cats to the vet by themselves, but not one they
// took in the last 3 days. Here the player decides, so each of them has always just been.
function keepFromVet() {
  for (const person of S.hum)
    for (const memory of person.mem?.values() ?? [])
      if ((memory.tr ?? 0) > NEARLY_TRUSTS) memory.vet = Infinity;
}
const NEARLY_TRUSTS = 0.5; // below TRUSTS, so that a cat is never picked up in between
// Whether a cat is so ill that the simulator's caretakers would take it to the vet.
/** @param {Cat} cat */
export const needsVet = cat => cat.uri > 0 || cat.abscess || cat.wound > 0.3;
// Someone leaves for the vet with a cat. It comes back to the same place.
/**
 * @param {Cat} cat
 * @param {Caretaker} person
 * @param {VetTrip} trip
 */
export function takeToVet(cat, person, trip) {
  const memory = person.mem.get(cat.id);
  if (memory) {
    memory.tr -= VET[trip].trust;
  }
  cat.vacc = true;
  if (trip === 'treat') {
    cat.uri = 0;
    cat.wound = 0;
    cat.abscess = false;
  } else {
    cat.neut = true;
    cat.dom *= 0.5;
    cat.estrus = 0;
    cat.preg = 0;
    cat.suitors = null;
    S.neutered[cat.t]++;
  }
  S.held.push({
    c: cat,
    until: S.tick + Math.floor(VET[trip].days * DAY),
    x: person.x,
    y: person.y,
    why: trip === 'treat' ? 'vet' : 'hand',
  });
  cat.held = true;
  stressEvent(cat, 'vet');
}
// ---------- events ----------
/** @type {{ of: object, usual: number } | null} */
let winterCold = null; // what the cold costs a cat in winter, as the simulator has it
// Makes the cold of winter cost cats this many times as much as usual.
/** @param {number} times */
export function setCold(times) {
  const { cold } = climateProfile();
  if (winterCold?.of !== cold) winterCold = { of: cold, usual: cold[3] };
  cold[3] = winterCold.usual * times;
}
// what the cold of winter costs a cat now, for the tests
export const winterCost = () => climateProfile().cold[3];
/** @type {WeakMap<Neighbor, number>} */
const usualPatience = new WeakMap();
// Makes all neighbors complain at this share of the annoyance they usually put up with.
/** @param {number} share */
export function setPatience(share) {
  for (const neighbor of S.nbrs) {
    if (!usualPatience.has(neighbor)) usualPatience.set(neighbor, neighbor.tol);
    neighbor.tol = /** @type {number} */ (usualPatience.get(neighbor)) * share;
  }
}
/** @type {WeakSet<Cat>} */
const settlers = new WeakSet();
// Lets grown cats of another colony out beside the bowls. None of them is neutered.
/**
 * @param {number} count
 * @param {[number, number]} ages years, the youngest and oldest
 * @param {() => number} random
 */
export function settleCats(count, [youngest, oldest], random) {
  const bowls = bowlsNow();
  for (let i = 0; i < count; i++) {
    const bowl = bowls[i % bowls.length],
      [x, y] = placeToStand({ x: bowl.x + random() * 40 - 20, y: bowl.y + 20 }),
      cat = newCat(1 + Math.floor(random() * 4), x, y, 70); // not one of the two rare types
    cat.age = Math.round((youngest + random() * (oldest - youngest)) * YEAR);
    cat.neut = false;
    S.cats.push(cat);
    archiveAdd(cat);
    settlers.add(cat);
  }
}
/** @param {Cat} cat */
export const isSettler = cat => settlers.has(cat);

// ---------- cat houses ----------
// Cats sleep in a building of this kind, as in the simulator's old city.
const CAT_HOUSE = { w: 22, h: 16 }, // px, the simulator's size
  HOUSE_CLEAR = 8; // px between it and any other building or bowl; a guess
// whether a cat house can stand with its middle here
/** @param {Point} spot */
export function canPutHouse([x, y]) {
  const { w, h } = CAT_HOUSE,
    corners = [-1, 1].flatMap(i => [-1, 1].map(j => [x + (i * w) / 2, y + (j * h) / 2])),
    [officeX, officeY] = LY[0].house;
  return (
    canStandAt([x, y]) &&
    corners.every(([cornerX, cornerY]) => canStandAt([cornerX, cornerY])) &&
    (Math.abs(x - officeX) > 72 + w / 2 || Math.abs(y - officeY) > 46 + h / 2) &&
    LY[0].sheds.every(
      shed =>
        Math.abs(shed.x + shed.w / 2 - x) > (shed.w + w) / 2 + HOUSE_CLEAR ||
        Math.abs(shed.y + shed.h / 2 - y) > (shed.h + h) / 2 + HOUSE_CLEAR,
    ) &&
    S.stn.every(bowl => Math.hypot(bowl.x - x, bowl.y - y) > w / 2 + HOUSE_CLEAR)
  );
}
/**
 * @param {Point} spot its middle
 * @returns {object} the house, for removeHouse()
 */
export function putHouse([x, y]) {
  /** @type {Shed} */
  const house = { ...CAT_HOUSE, x: x - CAT_HOUSE.w / 2, y: y - CAT_HOUSE.h / 2, k: 'cathouse' };
  LY[0].sheds.push(house);
  return house;
}
/** @param {object} house */
export function removeHouse(house) {
  LY[0].sheds = LY[0].sheds.filter(shed => shed !== house);
}
// how many cats are in the house whose middle is here
/** @param {Point} spot */
export const catsInHouse = ([x, y]) =>
  S.cats.filter(
    cat => Math.abs(cat.x - x) < CAT_HOUSE.w / 2 && Math.abs(cat.y - y) < CAT_HOUSE.h / 2,
  ).length;

/** @param {Cat} cat */
const hasUnweaned = cat => kittensInNest(cat) > 0;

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
    return cat.moving ? 'rest' : 'resting';
  return 'wander';
}
