// @ts-check
// How the signs on the map that ask for something move, so that they are noticed: an empty
// bowl, a trap that cannot work, and an annoyed neighbor. Each has a rhythm of its own.

const SWELL = 0.1, // a sign gets this much larger and smaller; a guess
  SECONDS = [1.9, 2.5], // from one swell to the next, in the quickest and the slowest sign; a guess
  LINGER = 2; // how long it stays large and small: near 0 is a plain sine wave, 5 almost jumps

// a number from 0 to 1 that is always the same for this text
/** @param {string} text */
function shareOf(text) {
  let sum = 2166136261;
  for (const letter of text) sum = Math.imul(sum ^ letter.charCodeAt(0), 16777619);
  sum = Math.imul(sum ^ (sum >>> 15), 2246822507);
  return ((sum ^ (sum >>> 13)) >>> 0) / 2 ** 32;
}

/**
 * How large such a sign is now, around 1. It is a sine wave with its tops and bottoms
 * flattened, so that the sign rests at each end and glides between ("wa, oo, wa, oo").
 * @param {number} seconds
 * @param {string} name of the sign, which decides how quick it is and where in its swell it starts
 */
export function swellAt(seconds, name) {
  const [quickest, slowest] = SECONDS,
    swells = seconds / (quickest + (slowest - quickest) * shareOf(name)) + shareOf(`${name} start`);
  return 1 + (SWELL * Math.tanh(LINGER * Math.sin(2 * Math.PI * swells))) / Math.tanh(LINGER);
}
