// @ts-check
// How a trap moves while the cat inside tries to get out: short bouts of shaking with a rest
// between them. Every number is a guess.
const BOUT = { every: 2.2, lasts: 1 }; // seconds
const FAR = 3, // px to each side
  TILT = 5; // degrees

/**
 * @param {number} seconds how long the game has been playing
 * @param {number} id of the trap, so that two do not move in step
 * @returns {{ x: number, tilt: number }}
 */
export function rattle(seconds, id) {
  const into = (seconds + id * 0.7) % BOUT.every;
  if (into > BOUT.lasts) return { x: 0, tilt: 0 };
  const strength = Math.sin((into / BOUT.lasts) * Math.PI); // starts and ends gently
  return {
    x: FAR * strength * Math.sin(into * 45),
    tilt: TILT * strength * Math.sin(into * 34),
  };
}

// The cage over the cat, which the simulator draws. Its middle is at 0, 0.
/** @param {number} id of the trap */
export function cageHtml(id) {
  const bars = Array.from({ length: 6 }, (_, i) => `M${-20 + i * 8} -13v26`).join('');
  return `<g data-rattle="${id}"><rect x="-24" y="-13" width="48" height="26" rx="3" fill="#28303433" stroke="#fff" stroke-width="3"/><path d="${bars}" stroke="#fff" stroke-width="1.6"/></g>`;
}
