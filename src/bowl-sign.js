// @ts-check
// The sign over each food bowl: a picture of a bowl seen from the side, which
// shows how much food is left. Over an empty bowl it swells and shrinks.
import { mapSign } from './map-sign.js';

const RIM = 6; // map px from the middle of the bowl to its far edge, where the sign points
export const FOOD_STEPS = 4; // the picture changes this many times between empty and full

/**
 * @param {{ x: number, y: number }} bowl
 * @param {number} food 0 to 1, how full it is
 */
export function bowlSign({ x, y }, food) {
  const step = Math.ceil(food * FOOD_STEPS), // a little food never looks like none
    heap = step && 2 + step * 2,
    picture = `<g transform="translate(0 20) scale(0.85)"><ellipse cx="0" cy="-24" rx="12" ry="3.5" fill="#204a7c"/>${heap ? `<path d="M-10-23.5C-7 ${-24 - heap * 0.8} 7 ${-24 - heap * 0.8} 10-23.5C6-21 -6-21 -10-23.5z" fill="#b9824a" stroke="#6b431c" stroke-width="1"/>` : ''}<path d="M-12-24c3 4.5 21 4.5 24 0l3 11h-30z" fill="#3d7cc9"/></g>`;
  return `<g class="bowlSign" data-food="${step}">${mapSign([x, y - RIM], picture, step ? undefined : `bowl ${x} ${y}`)}</g>`;
}
