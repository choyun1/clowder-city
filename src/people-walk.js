// @ts-check
// How people on the map move their legs, arms, and bodies as they walk, turn, and
// fill bowls. It only follows where the colony puts them, for the drawing, and never
// changes the game. How fast and how far everything moves are guesses, set by eye in
// a moving sample that Cho approved (docs/design/names-and-portraits.md, section 6).
import { WALK_STRIDE } from './people-looks.js';
import { poseFor } from './people-jobs.js';

/** @typedef {{ x: number, y: number }} Spot */
/**
 * @typedef {PersonMotion & Spot & { facing: number, pace: number, shift: Spot, work: Work | null, from: number }} Walk
 *   where someone was last, which way they are drawn, their pace in map px a second,
 *   how far from their place they are drawn, the job they are or were just at, and the
 *   side from which they came to it, in radians
 */
/** @typedef {{ kind: JobShown['kind'], done: number, much: number, time: number, side: number, toy: Spot | null }} Work */

const MOST_STRIDES = 2.7, // a second; quicker legs would only flicker, so then the feet slide
  EASE = 0.09, // seconds for most of a turn, or of reaching out with the bag
  WALKING = 12, // map px a second at which the arms and legs swing in full
  JUMP = 60, // px; someone who is this far away at once did not walk there
  REACH = 14.7, // px from the middle of a bowl to someone who pours into it
  LEAN_IN = 8, // px; the most that someone is drawn closer to a bowl than they are
  STOP = 23, // px from a bowl at which people stop (besideBowl in colony.js)
  NEARBY = 40; // px before that stop over which they are drawn closer little by little

/** @type {WeakMap<object, Walk>} */
const walks = new WeakMap();

/**
 * Moves someone's legs, arms, and turn on, and says how and where to draw them.
 * @param {object} person whom to remember this for
 * @param {Spot & { facing: number }} at where the colony has them
 * @param {{ pouring: Spot | null, beside: Spot | null, job?: JobShown | null, toy?: Spot | null }} busy
 *   the bowl they are pouring food into, the one that they are at or about to reach, their
 *   other work, and the toy they play with
 * @param {number} seconds since the last picture, or 0 while the game is paused
 * @param {number} speed of the game; at high speeds they turn and reach out faster
 * @returns {{ x: number, y: number, facing: number, motion: PersonMotion }}
 */
export function walkOf(person, at, busy, seconds, speed) {
  let walk = walks.get(person);
  if (!walk || Math.hypot(at.x - walk.x, at.y - walk.y) > JUMP) {
    walk = {
      ...{ ...at, step: 0, gait: 0, pour: 0, clock: 0, pace: 0, shift: { x: 0, y: 0 } },
      ...{ work: null, from: at.facing + Math.PI },
    };
    walks.set(person, walk);
  }
  if (seconds) moveOn(walk, at, busy, seconds, speed);
  const { shift, facing, work } = walk;
  walk.act = work && { ...poseFor(work.kind, work.done, work.time, work.side), ...work };
  return {
    ...{ x: at.x + shift.x, y: at.y + shift.y, motion: walk },
    facing: facing + (walk.act ? walk.act.turn * walk.act.much : 0),
  };
}

/**
 * @param {Walk} walk
 * @param {Spot & { facing: number }} at
 * @param {{ pouring: Spot | null, beside: Spot | null, job?: JobShown | null, toy?: Spot | null }} busy
 * @param {number} seconds
 * @param {number} speed
 */
function moveOn(walk, at, { pouring, beside, job = null, toy = null }, seconds, speed) {
  const toward = (/** @type {number} */ time) =>
      1 - Math.exp((-seconds * Math.max(1, speed)) / time),
    closer = job ? besideJob(walk, at, job) : shiftTo(at, beside),
    before = { x: walk.x + walk.shift.x, y: walk.y + walk.shift.y },
    share = toward(EASE);
  walk.shift.x += (closer.x - walk.shift.x) * share;
  walk.shift.y += (closer.y - walk.shift.y) * share;
  const shown = { x: at.x + walk.shift.x, y: at.y + walk.shift.y },
    moved = Math.hypot(shown.x - before.x, shown.y - before.y),
    look = pouring ?? (job?.isThere ? job.target : null),
    goal = look ? Math.atan2(look.y - shown.y, look.x - shown.x) : at.facing,
    toGo = Math.atan2(Math.sin(goal - walk.facing), Math.cos(goal - walk.facing));
  walk.x = at.x;
  walk.y = at.y;
  walk.facing += toGo * toward(EASE);
  walk.pace += (moved / seconds - walk.pace) * toward(EASE);
  walk.gait = Math.min(1, walk.pace / WALKING);
  if (walk.gait < 0.02) walk.gait = 0;
  walk.step += Math.min(MOST_STRIDES, walk.pace / WALK_STRIDE) * seconds;
  walk.pour += ((pouring ? 1 : 0) - walk.pour) * toward(EASE);
  if (walk.pour < 0.02) walk.pour = 0;
  walk.clock += seconds;
  // They take up the pose when they get there, and give it up when they are done.
  if (job?.isThere && walk.work?.kind !== job.kind)
    walk.work = { kind: job.kind, done: 0, much: 0, time: 0, side: 0, toy };
  const { work } = walk;
  if (!work) return;
  const isAtIt = job?.isThere && job.kind === work.kind;
  work.done = isAtIt ? job.done : 1;
  work.time += seconds;
  work.much += ((isAtIt ? 1 : 0) - work.much) * share;
  if (!isAtIt && work.much < 0.02) walk.work = null;
  if (toy && isAtIt) {
    const from = work.toy ?? toy;
    work.toy = { x: mix(from.x, toy.x, share), y: mix(from.y, toy.y, share) };
    const off = Math.atan2(work.toy.y - shown.y, work.toy.x - shown.x) - walk.facing;
    work.side = Math.max(-1, Math.min(1, Math.sin(off) * 2.5));
  }
}
const mix = (/** @type {number} */ from, /** @type {number} */ to, /** @type {number} */ share) =>
  from + (to - from) * share;

/**
 * How far from their place to draw someone at work. The colony has them walk right onto a
 * trap or a dead cat, so they are drawn on the side they came from, or by the trap's door.
 * @param {Walk} walk
 * @param {Spot} at
 * @param {JobShown} job
 * @returns {Spot}
 */
function besideJob(walk, at, { target, stand, apart = 0 }) {
  const away = Math.hypot(at.x - target.x, at.y - target.y);
  if (stand) {
    const share = Math.max(0, 1 - away / NEARBY); // more and more as they come up to it
    return { x: (stand.x - target.x) * share, y: (stand.y - target.y) * share };
  }
  if (away > 4) walk.from = Math.atan2(at.y - target.y, at.x - target.x);
  if (away >= apart) return { x: 0, y: 0 };
  return {
    x: target.x + Math.cos(walk.from) * apart - at.x,
    y: target.y + Math.sin(walk.from) * apart - at.y,
  };
}

/**
 * How far from their place to draw someone who comes to a bowl. The colony has them stop for a
 * larger bowl than the map shows, too far away to pour food into it.
 * @param {Spot} at
 * @param {Spot | null} bowl
 * @returns {Spot}
 */
function shiftTo(at, bowl) {
  if (!bowl) return { x: 0, y: 0 };
  const away = Math.hypot(bowl.x - at.x, bowl.y - at.y),
    share = Math.max(0, 1 - Math.max(0, away - STOP) / NEARBY),
    closer = Math.min(LEAN_IN, Math.max(0, away - REACH)) * share;
  return {
    x: ((bowl.x - at.x) / (away || 1)) * closer,
    y: ((bowl.y - at.y) / (away || 1)) * closer,
  };
}
