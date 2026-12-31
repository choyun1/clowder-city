// @ts-check
// The sign over each food bowl. The bowls on the map are small, so the game
// points at each with a picture of a bowl seen from the side, which also shows
// how much food is left in it.

const DRAWN_TALL = 42, // of the picture below, from the bowl up to the top of the sign
  HALF_WIDTH = 19, // of the picture
  SHOWN_TALL = 35, // px on the screen; at 42, Cho found the sign about 20% too big
  SHRINK = SHOWN_TALL / DRAWN_TALL,
  RIM = 5; // map px from the middle of the bowl to its far edge, where the sign points
export const FOOD_STEPS = 4; // the picture changes this many times between empty and full

/**
 * @param {{ x: number, y: number }} bowl
 * @param {number} food 0 to 1, how full it is
 * @param {number} size map px for one px on the screen, so that the sign is as large at every zoom
 */
export function bowlSign({ x, y }, food, size) {
  const step = Math.ceil(food * FOOD_STEPS), // a little food never looks like none
    heap = step && 2 + step * 2;
  return `<g class="bowlSign" data-food="${step}" transform="translate(${x} ${y - RIM}) scale(${(size * SHRINK).toFixed(3)})"><path d="M0 0l-6-8h-7a6 6 0 0 1-6-6v-22a6 6 0 0 1 6-6h26a6 6 0 0 1 6 6v22a6 6 0 0 1-6 6h-7z" fill="#fff" stroke="var(--plum)" stroke-width="2"/><ellipse cx="0" cy="-24" rx="12" ry="3.5" fill="#204a7c"/>${heap ? `<path d="M-10-23.5C-7 ${-24 - heap * 1.3} 7 ${-24 - heap * 1.3} 10-23.5C6-21 -6-21 -10-23.5z" fill="#b9824a" stroke="#6b431c" stroke-width="1"/>` : ''}<path d="M-12-24c3 4.5 21 4.5 24 0l3 11h-30z" fill="#3d7cc9"/></g>`;
}

/**
 * Whether a spot on the map is on this bowl's sign.
 * @param {{ x: number, y: number }} bowl
 * @param {number} x
 * @param {number} y
 * @param {number} size as for bowlSign
 */
export const isOnSign = (bowl, x, y, size) =>
  Math.abs(x - bowl.x) < HALF_WIDTH * SHRINK * size &&
  y < bowl.y &&
  y > bowl.y - RIM - SHOWN_TALL * size;
