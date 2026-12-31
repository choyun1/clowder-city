// @ts-check
// How a cat looks: its face as SVG text for the page, and the same cat from
// above for the map. Both use the same head and markings, so that they match. The colors come
// from the simulator's coat. The rest is either chance, which stays the same for
// each cat, or what is plain to see: a kitten, a grown tom, a tipped ear. It never
// shows a hidden trait, so a sleepy look means nothing.
import { clamp, outline } from './outline.js';
import { throughLayers } from './people-looks.js';

const INK = '#2b1d2e',
  WHITE = '#f7f2ea',
  EYES = ['#a9bf4a', '#7fae5e', '#e0bb3f', '#d98b2b', '#c9a94a'],
  KITTEN_EYES = '#7fb0d0',
  BLUE_EYES = '#7fb6dc';

// Kinds of heads, with how common each is: half the width at the top, the cheeks,
// the jaw, and the chin, and the height as a share of the usual one. All guesses.
const HEADS = [
  { share: 4, top: 26, cheek: 36, jaw: 28, chin: 12, tall: 1 }, // usual
  { share: 3, top: 28.5, cheek: 38, jaw: 32.5, chin: 16, tall: 0.94 }, // round
  { share: 3, top: 27, cheek: 33.5, jaw: 20.5, chin: 8, tall: 1.03 }, // wedge
  { share: 2, top: 29, cheek: 35, jaw: 33, chin: 19, tall: 1 }, // square
  { share: 2, top: 26, cheek: 39.5, jaw: 32, chin: 14, tall: 0.88 }, // broad
  { share: 2, top: 23.5, cheek: 30.5, jaw: 23.5, chin: 11, tall: 1.1 }, // long
];

/**
 * What stays the same about a cat for life.
 * @param {() => number} random
 * @param {Coat} coat
 * @returns {CatLook}
 */
export function makeCatLook(random, coat) {
  const pick = (/** @type {any[]} */ list) => list[Math.floor(random() * list.length)],
    between = (/** @type {number} */ low, /** @type {number} */ high) =>
      low + random() * (high - low),
    head = pick(HEADS.flatMap(kind => Array(kind.share).fill(kind))),
    cheek = head.cheek + between(-1.5, 1.5),
    size = between(0.86, 1.2);
  return {
    head: {
      top: head.top + between(-1.5, 1.5),
      cheek,
      jaw: head.jaw + between(-2, 2),
      chin: head.chin + between(-2, 2),
      tall: head.tall + between(-0.035, 0.035),
    },
    ears: {
      height: between(11, 22), // above the head
      inner: between(6, 13), // from the middle to where they start
      out: between(23, 38), // from the middle to the tip
      round: between(1.5, 7),
    },
    eye: {
      color: coat.white === 2 && random() < 0.2 ? BLUE_EYES : pick(EYES),
      size,
      open: between(0.78, 1.18), // from narrow to round
      tilt: between(-1, 15),
      pupil: between(1.7, 5),
      sleepy: random() < 0.25,
      apart: clamp(cheek * between(0.4, 0.5), size * 8.5 + 3.5, 19),
      y: between(50.5, 57),
    },
    nose: {
      color: pick(['#d9807a', '#c56a68', coat.white ? '#e79a94' : '#4a3338']),
      wide: between(0.75, 1.4),
      y: between(64, 69.5),
      muzzle: between(0.8, 1.35),
    },
    marks: Math.floor(random() * 12),
    flip: random() < 0.5,
    shift: {
      x: between(-6, 6),
      y: between(-4, 5),
      size: between(0.82, 1.22),
      turn: between(-0.24, 0.24),
    },
    fluffy: random() < 0.3 ? between(0.4, 1) : 0,
    // The width varies less, since a narrow cat should mean a thin one.
    body: {
      long: between(0.88, 1.16),
      wide: between(0.93, 1.1),
      tail: random() < 0.03 ? 0.3 : between(0.75, 1.2), // a few have a short stump
      curl: between(0.3, 1.5),
    },
  };
}

// Markings for a head that is 72 wide and 66 high around (50, 56). They run past
// its edge, since only what is inside it shows. A mirrored, moved, or turned one
// still reaches the edge.
const FOREHEADS = [
    'M50 22v15M43 23l2 14M57 23l-2 14M36 26l3 10M64 26l-3 10',
    'M50 22v10M36 38l3-8 5.5 9L50 33l5.5 6 5.5-9 3 8',
    'M46 22v17M54 22v17M38 25l2.5 11M62 25l-2.5 11',
    'M50 22v19M42 23c0 9 3 10 3 15M58 23c0 9-3 10-3 15M34 28l4 8M66 28l-4 8',
  ],
  PATCHES = [
    'M50-20H120V55C78 62 66 56 62 46 59 38 52 34 50-20zM-20 62C24 64 32 70 34 82L30 120H-20z',
    'M50-20H-20V120H56C44 74 55 62 47 50 42 42 53 34 50-20z',
    'M30 28C36 22 44 20 52 18 50 34 42 46 28 44zM120 58C80 74 72 82 62 120 58 76 70 62 120 58zM60-20C64 28 68 34 76 36L120 30V-20z',
    'M50 50C62 40 78 42 120 46V120H60C52 76 46 62 50 50zM-20 48C20 40 28 34 34-20L-20-20z',
    'M36 34C42 30 48 34 46 40 42 46 34 42 36 34zM60 24C68 26 72 34 66 38 58 38 54 28 60 24zM68 56C76 54 84 60 78 68 70 70 62 62 68 56zM24 60C32 58 36 66 30 74 22 76 18 66 24 60zM54 76C60 72 68 78 62 88 54 90 50 82 54 76zM16 36C24 38 28 46 20 50L8 46z',
    'M-20-20H120V40C84 36 74 50 62 44 54 38 48 50 40 44 28 38 20 52-20 50zM40 80C50 76 58 84 56 120H30z',
  ],
  SOME_WHITE = [
    'M50 40C53 52 61 58 67 66 72 82 66 110 50 110 34 110 28 82 33 66 39 58 47 52 50 40z',
    'M50 60C60 60 67 67 66 78 64 100 57 110 50 110 43 110 36 100 34 78 33 67 40 60 50 60z',
    'M47-20C48 40 46 50 34 62 22 80 30 120 50 120 70 120 78 80 66 62 54 50 53 40 54-20z',
    'M50 50C58 54 76 58 90 62V120H34C30 84 34 76 36 70 38 60 44 52 50 50z',
    'M50 76C56 75 61 79 62 85L64 120H36L38 85C39 79 44 75 50 76z',
    'M44 26C50 34 47 50 42 60 30 66 28 84 34 120H62C72 90 70 70 58 62 52 50 56 36 50 24z',
  ],
  // the coat's own color is left on top of the head
  MOSTLY_WHITE = [
    'M50 34C54 50 70 60 120 60V120H-20V60C30 60 46 50 50 34z',
    'M-20-20H44C52 40 62 56 120 62V120H-20z',
    'M36-20H64C60 44 74 56 120 54V120H-20V54C26 56 40 44 36-20z',
    'M-20 34L22 38C32 44 60 46 120 48V120H-20z',
    'M-20-20H120V120H-20zM58 22C70 20 82 30 78 42 68 46 56 36 58 22z',
    'M-20-20H120V120H-20zM30 24C38 20 46 26 42 34 34 40 26 34 30 24zM66 28C74 28 78 38 72 42 64 40 62 32 66 28z',
  ];

const UNWORN = { tail: 0, nicks: 0, broken: false, droop: 0 };
/**
 * The edge of an ear from one corner to another, with small notches in it.
 * @param {number[]} from
 * @param {number[]} to
 * @param {number[]} inside a point in the ear
 * @param {number} nicks
 */
const nicked = (from, to, inside, nicks) => {
  const along = (/** @type {number} */ part, /** @type {number} */ deep) =>
    from
      .map((v, axis) => {
        const edge = v + (to[axis] - v) * part;
        return (edge + (inside[axis] - edge) * deep).toFixed(1);
      })
      .join(' ');
  return [0.52, 0.24]
    .slice(0, nicks)
    .reverse()
    .map(at => `L${along(at - 0.09, 0)}L${along(at + 0.02, 0.5)}L${along(at + 0.1, 0)}`)
    .join('');
};

/**
 * The parts of the head that the portrait and the map share, back to front.
 * @param {Coat} coat
 * @param {CatLook} look
 * @param {CatState} state
 * @returns {{ ears: Shape[], ruff: Shape[], head: string, marks: Shape[], crown: number, tall: number, top: number, cheek: number, jaw: number, chin: number }}
 */
function headOf(coat, look, { kitten, female, neutered, wear = UNWORN }) {
  // a grown tom has full cheeks, a kitten a small head
  const isTom = !kitten && !female && !neutered,
    tall = 33 * look.head.tall * (kitten ? 0.9 : 1),
    half = (/** @type {number} */ width, tom = 1) => width * (kitten ? 0.88 : isTom ? tom : 1),
    cheek = half(look.head.cheek, 1.07),
    crown = 56 - tall,
    n = (/** @type {number} */ x) => Number(x.toFixed(1)),
    head = outline([
      [50, crown],
      [50 + half(look.head.top) * 0.6, crown + tall * 0.1],
      [50 + half(look.head.top) * 1.08, crown + tall * 0.42],
      [50 + cheek * 0.975, 51],
      [50 + cheek * 0.985, 61],
      [50 + half(look.head.jaw, 1.12), 56 + tall * 0.6],
      [50 + half(look.head.chin), 56 + tall * 0.95],
      [50, 56 + tall],
    ]),
    furColor = coat.white === 2 ? WHITE : coat.base,
    /** @type {Shape[]} */
    ears = [],
    /** @type {Shape[]} */
    ruff = [],
    /** @type {Shape[]} */
    marks = [];

  for (const side of [-1, 1]) {
    // from the outer edge of an ear to its tip and the inner edge
    const { height, inner, out, round } = look.ears,
      x = (/** @type {number} */ v) => 50 + side * v,
      outer = [x(half(look.head.top) * 1.12), crown + tall * 0.6],
      tip = [x(half(Math.min(out, look.head.top + 9))), Math.max(3, crown - height)],
      start = [x(half(inner)), crown + 5],
      toward = (
        /** @type {number[]} */ from,
        /** @type {number[]} */ to,
        /** @type {number} */ part,
      ) => from.map((v, axis) => n(v + (to[axis] - v) * part)).join(' '),
      color =
        coat.patch && side < 0 === ((look.marks % 2 === 1) !== look.flip) ? coat.patch : coat.base,
      // Neutered street cats have the tip of the left ear cut straight, so that
      // it can be seen from afar. That ear is on the right of the picture.
      isTipped = neutered && side > 0,
      cut = isTipped ? 0.17 : round / 30,
      top = `${toward(tip, outer, cut)}${isTipped ? 'L' : `Q${toward(tip, tip, 0)} `}${toward(tip, start, cut * 1.2)}`,
      middle = [(outer[0] + start[0]) / 2, (outer[1] + start[1]) / 2 - 3],
      low = [outer, start].map(end => end.map((v, axis) => v + (middle[axis] - v) * 0.42)),
      inside = tip.map((v, axis) => v + (middle[axis] - v) * (isTipped ? 0.32 : 0.24));
    ears.push(
      {
        d: `M${outer.map(n).join(' ')}${side < 0 ? nicked(outer, tip, middle, wear.nicks) : ''}L${top}L${start.map(n).join(' ')}z`,
        fill: color,
      },
      {
        d: `M${low[0].map(n).join(' ')}L${inside.map(n).join(' ')}L${low[1].map(n).join(' ')}z`,
        fill: '#e8a7a0',
      },
    );
    if (look.fluffy > 0.5)
      ears.push({
        d: `M${n(start[0] + side * 2)} ${n(start[1])}L${toward(start, inside, 0.75)}M${n(start[0] + side * 5)} ${n(start[1])}L${toward(middle, inside, 0.55)}`,
        stroke: coat.white ? WHITE : '#efe2d2',
        width: 1.8,
      });
  }
  if (look.fluffy) {
    // tufts of the cheeks, from the ears down to the chin
    const tufts = [
      [-5, 44],
      [9, 67],
      [1, 68],
      [6, 79],
      [-3, 78],
      [-1, 89],
      [-11, 84],
    ].map(([out, y], i) => [cheek + (i % 2 ? out * look.fluffy : Math.min(out, 0) - 1), y]);
    for (const side of [-1, 1])
      ruff.push({
        d: `M50 40L${tufts.map(([x, y]) => `${n(50 + side * x)} ${n(y)}`).join('L')}L50 84z`,
        fill: furColor,
      });
  }

  // moved from the usual head to this one, and for patches and white a bit further
  const wide = (cheek / 36) * (look.flip ? -1 : 1),
    high = tall / 33,
    fit = [wide, 0, 0, high, 50 - 50 * wide, 56 - 56 * high],
    { x, y, size, turn } = look.shift,
    [cos, sin] = [Math.cos(turn) * size, Math.sin(turn) * size],
    moved = [
      ...[cos * wide, sin * high, -sin * wide, cos * high],
      50 + (x - 50 * cos + 56 * sin) * wide,
      56 + (y - 50 * sin - 56 * cos) * high,
    ],
    from = (/** @type {string[]} */ list) => list[look.marks % list.length];
  if (coat.patch) marks.push({ d: from(PATCHES), fill: coat.patch, matrix: moved });
  if (coat.stripe) {
    const stroke = coat.stripe;
    if (coat.mack)
      marks.push({
        d: `${from(FOREHEADS)}M12 55l15 3.5M88 55l-15 3.5M12 64l16 .5M88 64l-16 .5M14 73l16-3M86 73l-16-3`,
        ...{ stroke, width: 2.1 + (look.marks % 3) * 0.6, matrix: fit },
      });
    else
      marks.push(
        {
          d: 'M39 37C38 29 43 28 45 34L50 40 55 34C57 28 62 29 61 37',
          ...{ stroke, width: 3.4 + (look.marks % 3) * 0.7, matrix: fit },
        },
        {
          d: 'M12 58C23 57 27 62 24 71M88 58C77 57 73 62 76 71',
          ...{ stroke, width: 4 + (look.marks % 2), matrix: fit },
        },
      );
  }
  if (coat.white)
    marks.push({
      d: from(coat.white === 2 ? MOSTLY_WHITE : SOME_WHITE),
      fill: WHITE,
      matrix: moved,
    });
  return {
    ears,
    ruff,
    head,
    marks,
    crown,
    tall,
    top: half(look.head.top),
    cheek,
    jaw: half(look.head.jaw, 1.12),
    chin: half(look.head.chin),
  };
}

/**
 * @param {Coat} coat
 * @param {CatLook} look
 * @param {CatState} state
 */
export function portrait(coat, look, state) {
  const { eye, nose } = look,
    { kitten } = state,
    { ears, ruff, head, marks } = headOf(coat, look, state),
    n = (/** @type {number} */ x) => Number(x.toFixed(2)),
    isDark = coat.base === '#2b2623',
    isMostlyWhite = coat.white === 2,
    drawn = (/** @type {Shape} */ { d, fill, stroke, width, opacity, matrix }) =>
      `<path d="${d}" fill="${fill ?? 'none'}"${fill ? ' fill-rule="evenodd"' : ''}${stroke ? ` stroke="${stroke}" stroke-width="${n(width ?? 1)}" stroke-linecap="round"` : ''}${opacity ? ` opacity="${opacity}"` : ''}${matrix ? ` transform="matrix(${matrix.map(n).join(' ')})"` : ''}/>`,
    line = (
      /** @type {string} */ d,
      /** @type {number} */ width,
      /** @type {string} */ stroke,
      opacity = 1,
    ) => drawn({ d, width, stroke, opacity }),
    // the same head always has the same name, so two of them on a page do not clash
    clip = `cat${[...head].reduce((sum, letter) => (sum * 31 + letter.charCodeAt(0)) >>> 0, 7)}`,
    rim = isDark || coat.patch ? '#0f0b0d' : INK,
    grown = kitten ? 0.92 : 1,
    eyeAt = (/** @type {1 | -1} */ side) =>
      `<g transform="translate(${n(50 + side * eye.apart * grown)} ${n(eye.y + (kitten ? 2.5 : 0))}) rotate(${n(-side * eye.tilt)}) scale(${n(eye.size * (kitten ? 1.1 : 1))} ${n(eye.size * eye.open * (kitten ? 1.15 : 1))})">` +
      `<path d="M-8.5 1C-5-7.5 5-7.5 8.5-.5 5 7.5-5 7.5-8.5 1z" fill="${kitten ? KITTEN_EYES : eye.color}" stroke="${rim}" stroke-width="1.8"/>` +
      '<path d="M-6 3.5C-3 6 3 6 6 3.2 3 4.6-3 4.6-6 3.5z" fill="#fff" opacity="0.3"/>' +
      `<ellipse rx="${n(eye.pupil + (kitten ? 0.6 : 0))}" ry="5.2" fill="#120c10"/><circle cx="2" cy="-2.4" r="1.6" fill="#fff"/>` +
      (eye.sleepy && !kitten
        ? `<path d="M-9 0C-5.5-8.5 5.5-8.5 9-.5 5-3.8-5-3.8-9 0z" fill="${rim}"/>`
        : '') +
      '</g>',
    isDarkMuzzle = isDark && !coat.white,
    y = nose.y,
    // half the width of the nose and of the mouth
    w = n(4.5 * nose.wide * grown),
    m = n(8.5 * nose.muzzle * grown),
    at = (/** @type {number} */ x, /** @type {number} */ down) => `${n(50 + x)} ${n(y + down)}`,
    { broken, droop } = state.wear ?? UNWORN,
    whiskers = [-1, 1]
      .flatMap(side =>
        [
          [4, 1, 20],
          [7.5, 10, 19],
        ].map(([from, to, long], i) => {
          // broken on the right side of the cat, the upper one most
          const part = broken && side < 0 ? [0.3, 0.55][i] : 1,
            start = side * m * 2,
            end = from + (to - from) * part;
          return `M${at(start, from)}Q${at(start + side * long * part * 0.6, (from + end) / 2 - droop * 2)} ${at(start + side * long * part, end + droop * 7)}`;
        }),
      )
      .join('');
  // Under white, the color of the coat would show as a thin rim. It is drawn a
  // little smaller there.
  return (
    `<svg viewBox="0 0 100 100" aria-hidden="true"><clipPath id="${clip}"><path d="${head}"/></clipPath>` +
    `${[...ears, ...ruff].map(drawn).join('')}<path d="${head}" fill="${coat.base}"${isMostlyWhite ? ' transform="translate(.75 .84) scale(.985)"' : ''}/><g clip-path="url(#${clip})">${marks.map(drawn).join('')}</g>` +
    (coat.white
      ? ''
      : `<ellipse cx="50" cy="${n(y + 7)}" rx="${n(m * 1.65)}" ry="${n(8 + nose.muzzle * 1.5)}" fill="#fff" opacity="${isDarkMuzzle ? 0.08 : 0.2}"/>`) +
    `${eyeAt(-1)}${eyeAt(1)}<path d="M${at(-w, 0)}C${at(-w * 0.45, -1)} ${at(w * 0.45, -1)} ${at(w, 0)} ${at(w * 0.9, 3)} ${at(w * 0.3, 5)} ${at(0, 5)} ${at(-w * 0.3, 5)} ${at(-w * 0.9, 3)} ${at(-w, 0)}z" fill="${nose.color}"/>` +
    line(
      `M${at(0, 5)}v2.5C${at(-1, 11.5)} ${at(-m * 0.7, 12)} ${at(-m, 9.5)}M${at(0, 7.5)}C${at(1, 11.5)} ${at(m * 0.7, 12)} ${at(m, 9.5)}`,
      1.8,
      isDarkMuzzle ? '#0f0b0d' : INK,
    ) +
    line(whiskers, 0.9, isDark && !isMostlyWhite ? '#d8d2cc' : '#fff', 0.8) +
    '</svg>'
  );
}

// ---------- on the map ----------
// Markings of the body, for one that is 2 long and 1.4 wide around (0, 0), with
// the head up. As on the face, there is one of these for each of the patterns.
/** @type {number[][][]} x, y, and the two radii */
const BODY_PATCHES = [
    [[-0.4, -0.3, 0.45, 0.5], [0.4, 0.45, 0.4, 0.4]], // prettier-ignore
    [[0.55, 0, 0.6, 1.1]], // prettier-ignore
    [[-0.35, 0.5, 0.5, 0.4], [0.35, -0.35, 0.35, 0.3], [0.45, 0.75, 0.25, 0.25]], // prettier-ignore
    [[0, -0.6, 0.8, 0.4], [-0.3, 0.65, 0.35, 0.35]], // prettier-ignore
    [[-0.3, -0.5, 0.2, 0.2], [0.3, -0.15, 0.24, 0.2], [-0.25, 0.2, 0.22, 0.26], [0.25, 0.6, 0.2, 0.24], [-0.3, 0.8, 0.18, 0.15]], // prettier-ignore
    [[0, 0.65, 0.8, 0.5], [-0.4, -0.4, 0.3, 0.25]], // prettier-ignore
  ],
  // where a cat with some white is white
  BODY_WHITE = [
    [[0, -0.85, 0.42, 0.3]],
    [[0, -0.95, 0.3, 0.24]],
    [[0, -0.75, 0.62, 0.42], [0.6, 0.5, 0.25, 0.4]], // prettier-ignore
    [[0.35, -0.7, 0.5, 0.42]],
    [[0, -1, 0.22, 0.2]],
    [[-0.3, -0.7, 0.45, 0.4], [-0.6, 0.3, 0.25, 0.4]], // prettier-ignore
  ],
  // where a cat that is mostly white is not
  BODY_COLOR = [
    [[0, 0.75, 0.5, 0.4]],
    [[-0.45, 0.35, 0.4, 0.5]],
    [[0.25, 0.6, 0.45, 0.4], [-0.4, -0.3, 0.25, 0.25]], // prettier-ignore
    [[0, 0.3, 0.42, 0.6]],
    [[0, 1, 0.35, 0.2]],
    [[0.4, 0.2, 0.28, 0.25], [-0.2, 0.95, 0.3, 0.25]], // prettier-ignore
  ],
  LINE = '#14110e',
  HEAD_SCALE = 0.0178; // from the portrait to half a body's width

/** Paths are kept, since the same cats are drawn many times a second. */
const kept = new WeakMap();
/** @param {CatLook} look @param {Coat} coat @param {CatState} state */
function pathsOf(look, coat, state) {
  const nicks = state.wear?.nicks ?? 0,
    key = `${state.kitten}${state.female}${state.neutered}${nicks}`,
    before = kept.get(look);
  if (before?.key === key) return before;
  const { ears, ruff, marks, crown, tall, top, cheek, jaw, chin } = headOf(coat, look, state),
    withPath = (/** @type {Shape} */ shape) => ({ ...shape, path: new Path2D(shape.d) }),
    // From above, the head is round behind and gets narrower toward the muzzle.
    above = outline([
      [50, crown],
      [50 + top * 0.7, crown + tall * 0.14],
      [50 + cheek * 0.94, crown + tall * 0.62],
      [50 + cheek * 0.92, 57],
      [50 + jaw * 0.76, 56 + tall * 0.52],
      [50 + 5 + chin * 0.5, 56 + tall * 0.98],
      [50, 56 + tall * 1.14],
    ]),
    // Its ears stand on the sides and lean outward and a little ahead.
    earsAbove = [-1, 1].map(side => {
      const x = (/** @type {number} */ v) => 50 + side * v,
        rear = [x(cheek * 0.5), crown + tall * 0.22],
        ahead = [x(cheek * 0.88), crown + tall * 1.08],
        tip = [x(cheek * 0.88 + look.ears.height * 0.98), crown + tall * 0.92],
        between = (
          /** @type {number[]} */ from,
          /** @type {number[]} */ to,
          /** @type {number} */ part,
        ) => from.map((v, axis) => v + (to[axis] - v) * part).join(' '),
        cut = state.neutered && side > 0 ? 0.24 : 0.06;
      return {
        color: ears.find(({ d }) => side * (parseFloat(d.slice(1)) - 50) > 0)?.fill ?? coat.base,
        outer: new Path2D(
          `M${rear.join(' ')}${side < 0 ? nicked(rear, tip, ahead, nicks) : ''}L${between(tip, rear, cut)}L${between(tip, ahead, cut)}L${ahead.join(' ')}z`,
        ),
        inner: new Path2D(
          `M${between(ahead, rear, 0.14)}L${between(tip, ahead, cut + 0.16)}L${between(ahead, rear, 0.5)}z`,
        ),
      };
    }),
    paths = { key, head: new Path2D(above), ears: earsAbove, ruff: ruff.map(withPath), marks: marks.map(withPath) }; // prettier-ignore
  kept.set(look, paths);
  return paths;
}

/**
 * Draws a cat on the map, in map px.
 * @param {CanvasRenderingContext2D} g
 * @param {CatBody} body
 * @param {Coat} coat
 * @param {CatLook} look
 * @param {CatState} state
 * @param {Layer[]} layers what the simulator laid over the map: rain and the dark
 */
export function drawCatFromAbove(g, body, coat, look, state, layers) {
  const { pose, size: s, thin } = body,
    { long, wide } = look.body,
    wear = state.wear ?? UNWORN,
    { curl } = look.body,
    end = 1.2 + (long - 1) * 2, // where the tail starts
    paths = pathsOf(look, coat, state),
    color = (/** @type {string} */ from) => throughLayers(from, layers),
    pattern = (/** @type {number[][][]} */ list) => list[look.marks % list.length],
    side = look.flip ? -1 : 1,
    // heavier heads sit on broader bodies
    build = thin * wide * (0.88 + 0.12 * (look.head.cheek / 36)) * (1 + 0.12 * look.fluffy),
    tailColor = coat.patch && look.marks % 2 ? coat.patch : coat.base,
    ellipse = (/** @type {number[]} */ [x, y, rx, ry]) => {
      g.beginPath();
      g.ellipse(x, y, rx, ry, 0, 0, 7);
    },
    /** a tail or a leg: a colored line with a dark edge */
    limb = (
      /** @type {number[]} */ [x, y, bendX, bendY, toX, toY],
      /** @type {number} */ width,
      /** @type {string} */ fur,
      /** @type {number[] | null} */ then = null,
    ) => {
      g.lineCap = g.lineJoin = 'round';
      g.beginPath();
      g.moveTo(x * s, y * s);
      g.quadraticCurveTo(bendX * s, bendY * s, toX * s, toY * s);
      if (then) g.lineTo(then[0] * s, then[1] * s);
      g.strokeStyle = color(LINE);
      g.lineWidth = width * s + 2;
      g.stroke();
      g.strokeStyle = color(fur);
      g.lineWidth = width * s;
      g.stroke();
    },
    /** the body with its markings, at a place and with the radii given */
    trunk = (/** @type {number[]} */ [x, y, rx, ry]) => {
      g.save();
      g.translate(x * s, y * s);
      g.scale(rx * s, ry * s);
      ellipse([0, 0, 1, 1]);
      g.fillStyle = color(coat.base);
      g.fill();
      g.save();
      g.clip();
      g.scale(1.43 * side, 1); // the markings are for a body 1.4 wide
      const spots = (/** @type {number[][]} */ list, /** @type {string} */ fur) => {
        g.fillStyle = color(fur);
        for (const spot of list) {
          ellipse(spot);
          g.fill();
        }
      };
      if (coat.patch) spots(pattern(BODY_PATCHES), coat.patch);
      if (coat.stripe) {
        g.strokeStyle = color(coat.stripe);
        g.lineWidth = 0.13 + (look.marks % 3) * 0.025;
        g.beginPath();
        if (coat.mack) {
          const apart = 0.34 + (look.marks % 4) * 0.035;
          for (let at = -0.7; at < 1; at += apart) {
            g.moveTo(-0.8, at + 0.12);
            g.quadraticCurveTo(0, at - 0.1, 0.8, at + 0.12);
          }
          g.moveTo(0, -1);
          g.lineTo(0, 1);
        } else {
          g.ellipse(-0.36, 0.1, 0.17, 0.36, 0, 0, 7);
          g.moveTo(0.53, 0.1);
          g.ellipse(0.36, 0.1, 0.17, 0.36, 0, 0, 7);
          g.moveTo(0, -1);
          g.lineTo(0, 1);
        }
        g.stroke();
      }
      if (coat.white === 2) {
        g.beginPath();
        g.rect(-2, -2, 4, 4);
        for (const [cx, cy, a, b] of pattern(BODY_COLOR)) {
          g.moveTo(cx + a, cy);
          g.ellipse(cx, cy, a, b, 0, 0, 2 * Math.PI);
        }
        g.fillStyle = color(WHITE);
        g.fill('evenodd');
      } else if (coat.white) spots(pattern(BODY_WHITE), WHITE);
      g.restore();
      ellipse([0, 0, 1, 1]);
      g.restore();
      g.strokeStyle = color(LINE);
      g.lineWidth = 1.2;
      g.stroke();
    },
    /**
     * The head of the portrait seen from above, around this place: turned round, so
     * that the nose is ahead and the forehead is behind it. The eyes look ahead, so
     * they do not show.
     */
    head = (/** @type {number} */ x, /** @type {number} */ y, turn = 0) => {
      g.save();
      g.translate(x * s, y * s);
      g.rotate(turn + Math.PI);
      g.scale(HEAD_SCALE * s, HEAD_SCALE * s * 0.96);
      g.translate(-50, -56);
      g.lineJoin = 'round';
      g.strokeStyle = color(LINE);
      g.lineWidth = 2.4 / (HEAD_SCALE * s);
      // the tufts of the cheeks are seen behind the head, as a collar of fur
      g.save();
      g.transform(1, 0, 0, -1, 0, 108);
      for (const { path } of paths.ruff) g.stroke(path);
      for (const { path, fill } of paths.ruff) {
        g.fillStyle = color(fill ?? coat.base);
        g.fill(path);
      }
      g.restore();
      g.stroke(paths.head);
      g.fillStyle = color(coat.base);
      g.fill(paths.head);
      g.save();
      g.clip(paths.head);
      for (const { path, fill, stroke, width, matrix } of paths.marks) {
        g.save();
        if (matrix)
          g.transform(.../** @type {[number, number, number, number, number, number]} */ (matrix));
        if (fill) {
          g.fillStyle = color(fill);
          g.fill(path, 'evenodd');
        } else {
          g.strokeStyle = color(stroke ?? LINE);
          g.lineWidth = (width ?? 1) * 1.7; // thin lines would be lost at this size
          g.stroke(path);
        }
        g.restore();
      }
      g.restore();
      g.lineWidth = 1.1 / (HEAD_SCALE * s);
      for (const { color: fur, outer, inner } of paths.ears) {
        g.fillStyle = color(fur);
        g.fill(outer);
        g.stroke(outer);
        g.fillStyle = color('#e8a7a0');
        g.fill(inner);
      }
      // whiskers, and the nose at the tip of the muzzle
      const front = 54 + 37 * look.head.tall * (state.kitten ? 0.9 : 1);
      g.strokeStyle = color(WHITE);
      g.lineWidth = 1.8;
      g.beginPath();
      for (const at of [-1, 1])
        for (const lean of [2, 9]) {
          const long = wear.broken && at < 0 ? 8 : 21;
          g.moveTo(50 + at * 13, front - 9);
          g.quadraticCurveTo(
            ...[50 + at * (13 + long * 0.6), front - 9 + (lean * long) / 40],
            50 + at * (13 + long),
            front - 9 + (lean * long) / 21 - wear.droop * 9,
          );
        }
      g.stroke();
      ellipse([50, front - 1.5, 5 * look.nose.wide, 3.6]);
      g.fillStyle = color(look.nose.color);
      g.fill();
      g.restore();
    },
    /** the tail, which may have a kink near its end */
    tail = (/** @type {number[]} */ [x, y, bendX, bendY, toX, toY]) => {
      const length = look.body.tail * (state.kitten ? 0.85 : 1),
        reach = (/** @type {number} */ from, /** @type {number} */ to) =>
          from + (to - from) * length,
        [bx, by, tx, ty] = [reach(x, bendX), reach(y, bendY), reach(x, toX), reach(y, toY)],
        width = 0.24 + 0.24 * look.fluffy;
      if (!wear.tail) return limb([x, y, bx, by, tx, ty], width, tailColor);
      // straight on to the kink, and then off to one side
      const [kx, ky] = [0.3 * x + 0.3 * bx + 0.4 * tx, 0.3 * y + 0.3 * by + 0.4 * ty],
        left = Math.max(0.45, Math.hypot(tx - kx, ty - ky)),
        turn = Math.atan2(ky - y, kx - x) + wear.tail;
      limb([x, y, (x + kx) / 2, (y + ky) / 2, kx, ky], width, tailColor, [
        kx + Math.cos(turn) * left,
        ky + Math.sin(turn) * left,
      ]);
    };

  g.save();
  g.globalAlpha = body.opacity;
  g.translate(body.x, body.y);
  g.fillStyle = 'rgba(0,0,0,.28)';
  if (body.raised) {
    ellipse([1.5, s * 0.55, s * 0.8, s * 0.28]);
    g.fill();
    g.translate(0, -s * 0.55);
  }
  g.rotate(body.facing + Math.PI / 2); // ahead is now up
  ellipse([1.5, 2, s * 0.85 * thin, s * 1.15]);
  g.fill();
  if (pose === 'sprawl') {
    const paw = coat.white ? WHITE : coat.base;
    for (const leg of [
      [-0.3, -0.5, -0.7, -0.7, -0.9, -1.05],
      [0.3, -0.5, 0.6, -0.8, 0.8, -1.15],
      [-0.3, 0.7, -0.6, 1, -0.8, 1.4],
      [0.3, 0.7, 0.6, 1, 0.75, 1.45],
    ])
      limb(leg, 0.24, paw);
    tail([0, end - 0.1, side * 0.15, end + 0.7, side * 0.8 * curl, end + 0.9]);
    trunk([0, 0.25 + (long - 1), 0.52 * build, 1.05 * long]);
    head(0, -0.95);
  } else if (pose === 'loaf') {
    tail([0, 0.9, side * 0.9, 1.1, side * 0.8, 0.3]);
    trunk([0, 0.25, 0.74 * build, 0.82]);
    head(0, -0.45);
  } else if (pose === 'curled') {
    trunk([0, 0.05, 0.9, 0.86]);
    tail([side * 0.8, 0.35, side * 0.1, 1.15, -side * 0.6, 0.35]);
    head(-side * 0.3, -0.3, -side * 0.7);
  } else {
    tail([0, end, side * 0.1, end + 0.7, side * 0.65 * curl, end + 0.85]);
    trunk([0, 0.35 + (long - 1), 0.66 * build, long]);
    head(0, -0.72);
  }
  g.restore();
}
