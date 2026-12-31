// @ts-check
// How people on the map move their legs, arms, and bodies as they walk, turn, and
// fill bowls. It only follows where the colony puts them, for the drawing, and never
// changes the game. How fast and how far everything moves are guesses, set by eye in
// a moving sample that Cho approved (docs/design/names-and-portraits.md, section 6).
import { WALK_STRIDE } from './people-looks.js';

/** @typedef {{ x: number, y: number }} Spot */
/**
 * @typedef {PersonMotion & Spot & { facing: number, pace: number, shift: Spot }} Walk
 *   where someone was last, which way they are drawn, their pace in map px a second, and
 *   how far from their place they are drawn
 */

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
 * @param {{ pouring: Spot | null, beside: Spot | null }} bowls the one they are pouring food
 *   into, and the one that they are at or about to reach
 * @param {number} seconds since the last picture, or 0 while the game is paused
 * @param {number} speed of the game; at high speeds they turn and reach out faster
 * @returns {{ x: number, y: number, facing: number, motion: PersonMotion }}
 */
export function walkOf(person, at, { pouring, beside }, seconds, speed) {
  let walk = walks.get(person);
  if (!walk || Math.hypot(at.x - walk.x, at.y - walk.y) > JUMP) {
    walk = { ...at, step: 0, gait: 0, pour: 0, clock: 0, pace: 0, shift: { x: 0, y: 0 } };
    walks.set(person, walk);
  }
  if (seconds) moveOn(walk, at, pouring, beside, seconds, speed);
  const { shift, facing } = walk;
  return { x: at.x + shift.x, y: at.y + shift.y, facing, motion: walk };
}

/**
 * @param {Walk} walk
 * @param {Spot & { facing: number }} at
 * @param {Spot | null} pouring
 * @param {Spot | null} beside
 * @param {number} seconds
 * @param {number} speed
 */
function moveOn(walk, at, pouring, beside, seconds, speed) {
  const moved = Math.hypot(at.x - walk.x, at.y - walk.y),
    toward = (/** @type {number} */ time) => 1 - Math.exp((-seconds * Math.max(1, speed)) / time),
    closer = shiftTo(at, beside),
    goal = pouring ? Math.atan2(pouring.y - at.y, pouring.x - at.x) : at.facing,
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
  walk.shift.x += (closer.x - walk.shift.x) * toward(EASE);
  walk.shift.y += (closer.y - walk.shift.y) * toward(EASE);
  walk.clock += seconds;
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
