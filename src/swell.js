// @ts-check
// How the signs on the map that ask for something move, so that they are noticed: an empty
// bowl, a trap that cannot work, and an annoyed neighbor. The page gives the size to every
// element with the class "swell".

const SWELL = 0.1, // a sign gets this much larger and smaller; a guess
  SECONDS = 2.2, // from one swell to the next; a guess
  LINGER = 2; // how long it stays large and small: near 0 is a plain sine wave, 5 almost jumps

/**
 * How large such a sign is now, around 1. It is a sine wave with its tops and bottoms
 * flattened, so that the sign rests at each end and glides between ("wa, oo, wa, oo").
 * @param {number} seconds
 */
export const swellAt = seconds =>
  1 + (SWELL * Math.tanh(LINGER * Math.sin((2 * Math.PI * seconds) / SECONDS))) / Math.tanh(LINGER);
