// @ts-check
// How a trap looks on the map. Symbols that stay show what needs the player; the reason in
// words appears for a moment when it changes, and fades (main.js).
import { mapSign } from './map-sign.js';

const PERSON = '<circle cy="-6" r="4.5"/><path d="M-8.5 8c0-11 17-11 17 0z"/>',
  PAW =
    '<ellipse cy="4" rx="5.5" ry="4.5"/><circle cx="-7.5" cy="-2" r="2.4"/><circle cx="-2.7" cy="-6.5" r="2.4"/><circle cx="2.7" cy="-6.5" r="2.4"/><circle cx="7.5" cy="-2" r="2.4"/>',
  // white below the line, so that it stays clear over the picture
  CROSSED =
    '<path d="M-10 10L10-10" stroke="#fff" stroke-width="6"/><path d="M-10 10L10-10" stroke="#b3202c" stroke-width="3"/>',
  DOLLAR = '<text y="7" font-size="20">$</text>',
  CHECK = '<path d="M-7 0l5 6 9-12" fill="none" stroke="#2f7d46" stroke-width="4"/>';

/** @type {Partial<Record<TrapState['kind'], string>>} */
const SYMBOLS = {
  nobody: PERSON + CROSSED,
  dayOff: PERSON + CROSSED,
  sick: PERSON + CROSSED,
  unpaid: DOLLAR + CROSSED,
  money: DOLLAR + CROSSED,
  few: PAW + CROSSED,
  neutered: CHECK,
};

// ---------- the cage ----------
// A long box of wire, seen like the buildings: from the front and a little from above. Its
// middle on the ground is at 0, 0. Map px, about as long as a cat with its tail.
const HALF = 9.5,
  BACK = -4, // where it stands
  FRONT = 4;
export const CAGE_HEIGHT = 6;
const TOP = BACK - CAGE_HEIGHT, // the far edge of its top
  EDGE = FRONT - CAGE_HEIGHT; // where its top meets its front

/**
 * @param {number} from
 * @param {number} to
 * @param {number} step px between two wires
 */
function wires(from, to, step) {
  let path = '';
  for (let x = step - HALF; x < HALF - 0.1; x += step) path += `M${x.toFixed(1)} ${from}V${to}`;
  return path;
}
/**
 * The ground its shadow covers, without what the cage stands on, so that a cat in it is not darkened.
 * @param {{ x: number, y: number, strength: number }} shadow how far the shadow of its top falls
 */
function shadowHtml({ x, y, strength }) {
  if (strength < 0.01) return '';
  const side = x < 0 ? -HALF : HALF;
  return `<path d="M${-side} ${FRONT}L${(x - side).toFixed(1)} ${(FRONT + y).toFixed(1)}H${(x + side).toFixed(1)}V${(BACK + y).toFixed(1)}L${side} ${BACK}V${FRONT}z" fill="#0a1020" fill-opacity="${strength.toFixed(2)}"/>`;
}
/**
 * The trap itself: shut, open with its door up, or with a cat inside, which the simulator draws.
 * @param {number} id
 * @param {TrapState['kind']} kind
 * @param {number | null} opening how far someone is with opening it, 0 to 1
 */
function cage(id, kind, opening) {
  if (kind === 'caught') opening = null;
  const caught = kind === 'caught',
    shut = kind !== 'open' && !caught && opening === null,
    metal = shut ? '#c3ccd2' : '#fff',
    shaded = shut ? '#87939b' : '#b4bfc6', // the front, which gets less light than the top
    gap = caught ? HALF / 2 : HALF / 4, // fewer wires, so that the cat can be seen
    box = `M${-HALF} ${TOP}H${HALF}V${FRONT}H${-HALF}z`,
    body =
      // the inside, dark behind the wires, but clear around a cat
      `<path d="${box}" fill="#1d2428" fill-opacity="${caught ? 0 : 0.35}"/>` +
      `<path d="M${-HALF} ${EDGE}H${HALF}V${FRONT}H${-HALF}z" fill="#1d2428" fill-opacity="${caught ? 0.12 : 0.4}"/>` +
      `<path d="${wires(EDGE, FRONT, gap)}M${-HALF} ${EDGE}V${FRONT}H${HALF}V${EDGE}" fill="none" stroke="${shaded}" stroke-width="0.9" stroke-linejoin="round"/>` +
      `<path d="${wires(TOP, EDGE, gap)}" stroke="${metal}" stroke-width="0.6"/>` +
      `<path d="M${-HALF} ${TOP}H${HALF}V${EDGE}H${-HALF}z" fill="none" stroke="${metal}" stroke-width="1.1" stroke-linejoin="round"/>` +
      `<path d="M-3 ${TOP + 4.5}v-2.6h6v2.6" fill="none" stroke="#4b565d" stroke-width="1.1" stroke-linejoin="round"/>`,
    can =
      opening !== null && opening > 0.42
        ? '<circle cx="5" cy="0.5" r="1.8" fill="#8a939a"/><circle cx="5" cy="0.2" r="1.2" fill="#a66f38"/>'
        : '',
    up = opening !== null ? doorAt(opening) : Number(kind === 'open');
  return `<g${caught ? ` data-rattle="${id}"` : ''}>${can}${body}${up ? doorHtml(up) : ''}</g>`;
}
// The door at the end, which hangs from its upper edge and swings out and up.
/** @param {number} up 0 for shut to 1 for open */
function doorHtml(up) {
  const turn = Math.PI * (0.5 + 0.73 * up), // from straight down, past level
    x = Math.cos(turn) * CAGE_HEIGHT,
    y = Math.sin(turn) * CAGE_HEIGHT;
  return `<path d="M${-HALF} ${EDGE}l${x.toFixed(1)} ${y.toFixed(1)}v${TOP - EDGE}L${-HALF} ${TOP}z" fill="#c3ccd2" fill-opacity="0.75" stroke="#fff" stroke-width="1.1" stroke-linejoin="round"/>`;
}
// how far up the door is while someone opens the trap: they put a can of food in first
/** @param {number} done 0 to 1 */
function doorAt(done) {
  const smooth = Math.max(0, Math.min(1, (done - 0.55) / 0.35));
  return smooth * smooth * (3 - 2 * smooth);
}

/**
 * @param {Point} spot
 * @param {number} id
 * @param {TrapState['kind']} kind
 * @param {{ x: number, y: number, strength: number }} shadow of its top (colony.shadowOf)
 * @param {number | null} [opening] how far someone is with opening it, 0 to 1
 */
export function trapSign([x, y], id, kind, shadow, opening = null) {
  const symbol = SYMBOLS[kind];
  return `<g class="trap" data-state="${kind}" transform="translate(${x} ${y})">${shadowHtml(shadow)}${cage(id, kind, opening)}${symbol ? mapSign([0, TOP], symbol, `trap ${id}`) : ''}</g>`;
}

// ---------- an annoyed neighbor ----------
const FROWN =
  '<circle r="10" fill="#e0863a"/><path d="M-6.5-5l4.5 2.5M6.5-5l-4.5 2.5M-4.5 5.5q4.5-4.5 9 0" fill="none" stroke="var(--plum)" stroke-width="2" stroke-linecap="round"/><circle cx="-3.8" cy="-0.6" r="1.5"/><circle cx="3.8" cy="-0.6" r="1.5"/>';
/**
 * @param {Point} spot
 * @param {string} name
 */
export const annoyedSign = (spot, name) =>
  `<g class="annoyed">${mapSign(spot, FROWN, `neighbor ${name}`)}</g>`;

// ---------- the hint in words ----------
const HINT = { stays: 3.5, fades: 1 }; // seconds; guesses
/** @type {TrapState['kind'][]} */
const HINTED = [
  'nobody',
  'dayOff',
  'sick',
  'unpaid',
  'money',
  'few',
  'shy',
  'neutered',
  'before',
  'nursing',
];
/** @param {TrapState['kind']} kind */
export const hasHint = kind => HINTED.includes(kind);
/**
 * @param {number} seconds since the hint appeared
 * @returns {number} 1 for clear, 0 for gone
 */
export const hintClear = seconds =>
  Math.round(10 * Math.max(0, Math.min(1, (HINT.stays + HINT.fades - seconds) / HINT.fades))) / 10;

// ---------- a cat walks in ----------
export const ALERT = 1.4; // seconds that the exclamation mark is there; the trap rattles after it
const ALERT_SCALE = 0.33; // of the drawing below, which is then as tall as a sign
/**
 * A red exclamation mark that pops up over the trap, stays a moment, and fades.
 * @param {Point} spot
 * @param {number} seconds since the cat went in
 */
export function alertHtml([x, y], seconds) {
  if (seconds >= ALERT) return '';
  // it grows a little too large and settles
  const grown = seconds < 0.15 ? (seconds / 0.15) * 1.3 : Math.max(1, 1.3 - (seconds - 0.15) * 2),
    clear = Math.min(1, (ALERT - seconds) / 0.5);
  return `<g class="trapAlert" transform="translate(${x} ${y + TOP}) scale(${(ALERT_SCALE * grown).toFixed(3)})" opacity="${clear.toFixed(2)}" fill="#d62839" stroke="#fff" stroke-width="3" paint-order="stroke"><path d="M-5-40H5L3-14H-3z"/><circle cy="-5" r="4.5"/></g>`;
}
