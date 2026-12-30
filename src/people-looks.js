// @ts-check
// How the people who work for you look: a drawn face for the office, and the
// same person from above for the map. Looks are drawn by chance and say
// nothing about what someone is like, so they never give a hidden trait away.
// Only age shows, as gray hair, and age is on the card anyway.
const SKIN = ['#f3d3b8', '#e6b98f', '#cf9a6b', '#ad7748', '#84552f', '#5b3a22'],
  HAIR = ['#2a2023', '#4a3022', '#7a4a28', '#b5772f', '#d9b25f', '#9c4326'],
  GRAY = ['#a9a6a8', '#d8d5d3'],
  // Green is left out: the simulator draws you in green. So are colors close
  // to grass and road, which would be hard to see.
  CLOTHES = [
    '#e2703a',
    '#3f78c4',
    '#c9405e',
    '#e9b83b',
    '#8557b8',
    '#38a7ad',
    '#e58bb0',
    '#f1ece2',
  ],
  /** @type {HairStyle[]} */
  STYLES = ['short', 'curly', 'long', 'bun', 'cropped'],
  INK = '#2b1d2e';

/**
 * @param {() => number} random
 * @param {number} age
 * @param {string[]} [worn] what the others wear, so that people can be told apart on the map
 * @returns {PersonLook}
 */
export function makeLook(random, age, worn = []) {
  const pick = (/** @type {any[]} */ list) => list[Math.floor(random() * list.length)],
    free = CLOTHES.filter(color => !worn.includes(color)),
    grayChance = Math.max(0, Math.min(1, (age - 40) / 30)); // from 40, everyone by 70; a guess
  return {
    skin: pick(SKIN),
    hair: random() < grayChance ? pick(GRAY) : pick(HAIR),
    style: pick(STYLES),
    glasses: random() < 0.35,
    clothes: pick(free.length ? free : CLOTHES),
  };
}

/** @param {PersonLook} look */
export function faceOf({ skin, hair, style, glasses, clothes }) {
  const behind = {
      short: '',
      cropped: '',
      curly: `<circle cx="24" cy="42" r="12" fill="${hair}"/><circle cx="76" cy="42" r="12" fill="${hair}"/>`,
      long: `<path d="M20 44C18 6 82 6 80 44L84 82H16z" fill="${hair}"/>`,
      bun: `<circle cx="50" cy="12" r="11" fill="${hair}"/>`,
    }[style],
    top = {
      short: 'M24 46C20 12 80 12 76 46 70 34 60 30 44 32 34 33 27 38 24 46z',
      cropped: 'M26 40C26 14 74 14 74 40 68 27 32 27 26 40z',
      curly:
        'M22 44C12 34 20 22 28 23 30 11 44 9 50 15 58 8 72 12 73 23 82 23 88 36 78 44 74 32 64 34 58 31 46 36 30 32 22 44z',
      long: 'M24 50C20 8 80 8 76 50 74 36 62 32 52 24 44 34 28 36 24 50z',
      bun: 'M25 44C22 12 78 12 75 44 68 28 32 28 25 44z',
    }[style],
    eye = (/** @type {number} */ x) => `<circle cx="${x}" cy="50" r="3.2" fill="${INK}"/>`,
    frames = glasses
      ? `<g fill="#fff" fill-opacity="0.35" stroke="${INK}" stroke-width="2.4"><circle cx="39" cy="50" r="8.5"/><circle cx="61" cy="50" r="8.5"/><path d="M47.5 49h5" fill="none"/></g>`
      : '';
  return `<svg class="face" viewBox="0 0 100 100" aria-hidden="true">${behind}<path d="M12 100c2-20 18-25 38-25s36 5 38 25z" fill="${clothes}"/><path d="M42 66h16v12c0 8-16 8-16 0z" fill="${skin}"/><path d="M42 72c5 5 11 5 16 0v4c-5 5-11 5-16 0z" fill="${INK}" fill-opacity="0.18"/><ellipse cx="50" cy="48" rx="25" ry="27" fill="${skin}"/><path d="${top}" fill="${hair}"/>${frames}${eye(39)}${eye(61)}<path d="M50 53c-3 5-2 7 1 7M43 65c4 4 10 4 14 0" stroke="${INK}" stroke-width="2.2" stroke-linecap="round" fill="none"/></svg>`;
}

/**
 * The color seen through these layers of see-through color.
 * @param {string} color as #rrggbb
 * @param {Layer[]} layers
 */
export function throughLayers(color, layers) {
  let mixed = [1, 3, 5].map(i => parseInt(color.slice(i, i + 2), 16));
  for (const [r, g, b, opacity] of layers)
    mixed = mixed.map((part, i) => part + ([r, g, b][i] - part) * opacity);
  return `rgb(${mixed.map(Math.round).join(',')})`;
}

/**
 * Draws someone from above, over the simulator's own figure of a person. That
 * one is the same for everybody. The shapes have its size, so that they cover it.
 * @param {CanvasRenderingContext2D} g already in map px
 * @param {{ x: number, y: number, facing: number }} at
 * @param {PersonLook} look
 * @param {Layer[]} layers what the simulator laid over the map: rain and the dark
 * @param {boolean} chosen
 */
export function drawFromAbove(g, { x, y, facing }, look, layers, chosen) {
  const shape = (/** @type {string} */ color, /** @type {number[][]} */ ellipses) => {
    g.fillStyle = throughLayers(color, layers);
    for (const [cx, cy, rx, ry] of ellipses) {
      g.beginPath();
      g.ellipse(cx, cy, rx, ry, 0, 0, 7);
      g.fill();
      g.stroke();
    }
  };
  g.save();
  g.translate(x, y);
  if (chosen) {
    g.strokeStyle = '#fff';
    g.lineWidth = 3;
    g.beginPath();
    g.arc(0, 0, 21, 0, 7);
    g.stroke();
  }
  g.rotate(facing + Math.PI / 2); // ahead is now up
  g.strokeStyle = throughLayers('#14110e', layers);
  g.lineWidth = 1.4;
  shape(look.clothes, [[0, 0, 14, 8]]);
  if (look.style === 'long') shape(look.hair, [[0, 6, 5.5, 6]]);
  shape(look.skin, [[0, 1, 6, 6]]);
  g.lineWidth = 0.8;
  shape(
    look.hair,
    {
      short: [[0, 2.5, 5, 4.6]],
      cropped: [[0, 3, 4.5, 4.5]],
      curly: [[0, 2.5, 6.4, 5.4]],
      long: [[0, 2.5, 5.4, 4.8]],
      bun: [
        [0, 2.5, 5, 4.6],
        [0, 8, 2.8, 2.8],
      ],
    }[look.style],
  );
  g.restore();
}
