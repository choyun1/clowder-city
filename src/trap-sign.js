// @ts-check
// How a trap looks on the map. Symbols that stay show what needs the player; the reason in
// words appears for a moment when it changes, and fades (main.js).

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
  missed: PERSON + CROSSED,
  unpaid: DOLLAR + CROSSED,
  money: DOLLAR + CROSSED,
  few: PAW + CROSSED,
  neutered: CHECK,
};

/**
 * The trap itself, with its middle at 0, 0: shut, open with its door up, or with a cat
 * inside, which the simulator draws.
 * @param {number} id
 * @param {TrapState['kind']} kind
 */
function cage(id, kind) {
  const bars = (/** @type {number} */ half, /** @type {number} */ tall) =>
    Array.from({ length: 5 }, (_, i) => `M${((i + 1) / 3 - 1) * half} -${tall}v${2 * tall}`).join(
      '',
    );
  // a little larger and with fewer bars, so that the cat can be seen
  if (kind === 'caught')
    return `<g data-rattle="${id}"><rect x="-18" y="-11" width="36" height="22" rx="3" fill="none" stroke="#fff" stroke-width="3"/><path d="M-9-11v22M0-11v22M9-11v22" stroke="#fff" stroke-width="1.2"/></g>`;
  if (kind === 'open')
    return '<path d="M-14-9H14V9H-14M-14-9l-9-11" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>';
  return `<rect x="-14" y="-9" width="28" height="18" rx="3" fill="#283034aa" stroke="#d5dde2" stroke-width="3"/><path d="${bars(14, 9)}" stroke="#d5dde2" stroke-width="1.4"/>`;
}

/**
 * @param {Point} spot
 * @param {number} id
 * @param {TrapState['kind']} kind
 * @param {number} size map px for one px on the screen, so that the symbol is as large at every zoom
 */
export function trapSign([x, y], id, kind, size) {
  const symbol = SYMBOLS[kind],
    badge = symbol
      ? `<g class="trapBadge" transform="translate(0 -13) scale(${size.toFixed(3)})"><g class="swell"><path d="M0 0l-5-6h-6a5 5 0 0 1-5-5v-20a5 5 0 0 1 5-5h22a5 5 0 0 1 5 5v20a5 5 0 0 1-5 5h-6z" fill="#fff" stroke="var(--plum)" stroke-width="2"/><g transform="translate(0 -21)" fill="var(--plum)">${symbol}</g></g></g>`
      : '';
  return `<g class="trap" data-state="${kind}" transform="translate(${x} ${y})">${cage(id, kind)}${badge}</g>`;
}

// ---------- the hint in words ----------
const HINT = { stays: 3.5, fades: 1 }; // seconds; guesses
/** @type {TrapState['kind'][]} */
const HINTED = [
  'nobody',
  'missed',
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
/**
 * A red exclamation mark that pops up over the trap, stays a moment, and fades.
 * @param {Point} spot
 * @param {number} seconds since the cat went in
 * @param {number} size as for trapSign
 */
export function alertHtml([x, y], seconds, size) {
  if (seconds >= ALERT) return '';
  // it grows a little too large and settles
  const grown = seconds < 0.15 ? (seconds / 0.15) * 1.3 : Math.max(1, 1.3 - (seconds - 0.15) * 2),
    clear = Math.min(1, (ALERT - seconds) / 0.5);
  return `<g class="trapAlert" transform="translate(${x} ${y - 18}) scale(${(size * grown).toFixed(3)})" opacity="${clear.toFixed(2)}" fill="#d62839" stroke="#fff" stroke-width="3" paint-order="stroke"><path d="M-5-40H5L3-14H-3z"/><circle cy="-5" r="4.5"/></g>`;
}
