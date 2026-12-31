// @ts-check
// The sign over each food bowl: a picture of a bowl seen from the side, which
// shows how much food is left. A check mark on it says that somebody filled it today. It is a bit smaller than the bowl on the map,
// which is about 17 map px across, and keeps that size beside it at
// every zoom. Over an empty bowl it swells and shrinks a little, to be noticed.

const WIDE = 14, // map px across, a bit less than the bowl
  DRAWN_WIDE = 32, // of the picture below, with its outline
  RIM = 6; // map px from the middle of the bowl to its far edge, where the sign points
const SWELL = 0.1, // the sign of an empty bowl gets this much larger and smaller
  SWELL_SECONDS = 1.6; // from one swell to the next
// a green disc on the corner of the sign
const CHECK =
  '<g transform="translate(14 -27)"><circle r="6.5" fill="#2f7d46" stroke="#fff" stroke-width="1.5"/><path d="M-3 0l2.2 2.6L3.2-2.6" fill="none" stroke="#fff" stroke-width="2"/></g>';
export const FOOD_STEPS = 4; // the picture changes this many times between empty and full

/**
 * @param {{ x: number, y: number }} bowl
 * @param {number} food 0 to 1, how full it is
 * @param {boolean} isFilled whether somebody filled it today
 */
export function bowlSign({ x, y }, food, isFilled) {
  const step = Math.ceil(food * FOOD_STEPS), // a little food never looks like none
    heap = step && 2 + step * 2,
    check = isFilled ? CHECK : '';
  return `<g class="bowlSign" data-food="${step}" data-filled="${isFilled}" transform="translate(${x} ${y - RIM}) scale(${WIDE / DRAWN_WIDE})"><g class="swell"><path d="M0 0l-4-5h-6a5 5 0 0 1-5-5v-13a5 5 0 0 1 5-5h20a5 5 0 0 1 5 5v13a5 5 0 0 1-5 5h-6z" fill="#fff" stroke="var(--plum)" stroke-width="2"/><g transform="translate(0 3.5) scale(0.85)"><ellipse cx="0" cy="-24" rx="12" ry="3.5" fill="#204a7c"/>${heap ? `<path d="M-10-23.5C-7 ${-24 - heap * 0.8} 7 ${-24 - heap * 0.8} 10-23.5C6-21 -6-21 -10-23.5z" fill="#b9824a" stroke="#6b431c" stroke-width="1"/>` : ''}<path d="M-12-24c3 4.5 21 4.5 24 0l3 11h-30z" fill="#3d7cc9"/></g>${check}</g></g>`;
}

/** How large the sign of an empty bowl is now, around 1. @param {number} seconds */
export const swellAt = seconds => 1 + SWELL * Math.sin((2 * Math.PI * seconds) / SWELL_SECONDS);
