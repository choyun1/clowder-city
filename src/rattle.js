// @ts-check
// How a trap moves while the cat inside tries to get out: short bouts of shaking with a rest
// between them. Every number is a guess.
const BOUT = { every: 2.2, lasts: 1 }; // seconds
const FAR = 3, // px to each side
  TILT = 5; // degrees

/**
 * @param {number} seconds since it began to rattle; below 0 it has yet to begin
 * @param {number} id of the trap, so that two do not move in step
 * @returns {{ x: number, tilt: number }}
 */
export function rattle(seconds, id) {
  const into = seconds % (BOUT.every + id * 0.2);
  if (into < 0 || into > BOUT.lasts) return { x: 0, tilt: 0 };
  const strength = Math.sin((into / BOUT.lasts) * Math.PI); // starts and ends gently
  return {
    x: FAR * strength * Math.sin(into * 45),
    tilt: TILT * strength * Math.sin(into * 34),
  };
}
