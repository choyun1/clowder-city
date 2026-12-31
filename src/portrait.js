// @ts-check
// A small drawing of a cat's face, as SVG text. Its colors come from the
// simulator's coat. The rest is either chance, which stays the same for each cat,
// or what is plain to see: a kitten, a grown tom, a tipped ear. It never shows a
// hidden trait, so a sleepy look means nothing. Nothing here is typed by a person.
const INK = '#2b1d2e',
  WHITE = '#f7f2ea',
  EYES = ['#a9bf4a', '#7fae5e', '#e0bb3f', '#d98b2b', '#c9a94a'],
  KITTEN_EYES = '#7fb0d0',
  BLUE_EYES = '#7fb6dc';

/**
 * What stays the same about a cat's face for life.
 * @param {() => number} random
 * @param {Coat} coat
 * @returns {CatLook}
 */
export function makeCatLook(random, coat) {
  const pick = (/** @type {any[]} */ list) => list[Math.floor(random() * list.length)],
    between = (/** @type {number} */ low, /** @type {number} */ high) =>
      low + random() * (high - low);
  return {
    iris: coat.white === 2 && random() < 0.2 ? BLUE_EYES : pick(EYES),
    wide: between(0.94, 1.02),
    tall: between(0.94, 1.05),
    ears: between(-3, 3),
    eye: {
      size: between(1.02, 1.16),
      tilt: between(0, 9),
      pupil: between(2, 4.6),
      sleepy: random() < 0.3,
    },
    marks: Math.floor(random() * 4),
    flip: random() < 0.5,
    nose: pick(['#d9807a', '#c56a68', coat.white ? '#e79a94' : '#4a3338']),
    fluffy: random() < 0.25,
  };
}

// Forehead stripes of a mackerel tabby, patches, and white, four of each.
const FOREHEADS = [
    'M50 25v12M43 26l2 11M57 26l-2 11M36 29l3 7M64 29l-3 7',
    'M50 25v7M36 38l3-8 5.5 9L50 33l5.5 6 5.5-9 3 8',
    'M46 25v14M54 25v14M38 28l2.5 8M62 28l-2.5 8',
    'M50 25v16M42 26c0 6 3 7 3 12M58 26c0 6-3 7-3 12M34 31l4 5M66 31l-4 5',
  ],
  PATCHES = [
    'M50 23C70 23 86 36 86 55 78 62 66 56 62 46 59 38 52 34 50 23zM17 66C24 64 32 70 34 82 26 80 19 74 17 66z',
    'M50 23C30 23 14 38 14 57 15 70 28 82 50 88 44 74 55 62 47 50 42 42 53 34 50 23z',
    'M30 30C36 26 44 24 50 24 50 34 42 44 30 44zM84 62C80 74 72 82 62 86 60 76 70 64 84 62zM60 27C66 28 70 31 73 34L64 41z',
    'M50 50C62 40 78 42 85 50 86 68 74 82 58 87 52 76 46 62 50 50zM17 46C20 38 26 32 32 29L36 40z',
  ],
  SOME_WHITE = [
    'M50 40C53 52 61 58 67 66 70 80 62 88.5 50 88.5 38 88.5 30 80 33 66 39 58 47 52 50 40z',
    'M50 58C60 58 67 66 65 76 62 86 57 88.5 50 88.5 43 88.5 38 86 35 76 33 66 40 58 50 58z',
    'M47 24C48 40 46 50 34 62 26 74 36 88.5 50 88.5 64 88.5 74 74 66 62 54 50 53 40 54 24z',
    'M50 50C58 54 76 58 82 68 76 82 64 88.5 50 88.5 40 88.5 34 80 36 70 38 60 44 52 50 50z',
  ],
  // the coat's own color is left on top of the head
  MOSTLY_WHITE = [
    'M50 34C54 50 70 60 85 60 83 78 68 89 50 89 32 89 17 78 15 60 30 60 46 50 50 34z',
    'M14 56C14 38 28 23 44 23 52 40 62 56 85 62 82 79 67 89 50 89 30 89 14 76 14 56z',
    'M36 25C44 23 56 23 64 25 60 44 74 56 86 54 87 76 70 89 50 89 30 89 13 76 14 54 26 56 40 44 36 25z',
    'M22 38C32 44 60 46 85 48 88 74 70 89 50 89 30 89 12 76 14 54 15 47 18 42 22 38z',
  ],
  RUFF =
    'M15 54Q14 64 7 69 13 70 16 69 15 76 11 80 18 80 22 77 22 83 20 88 28 87 34 82zM85 54Q86 64 93 69 87 70 84 69 85 76 89 80 82 80 78 77 78 83 80 88 72 87 66 82z';

/**
 * @param {Coat} coat
 * @param {CatLook} look
 * @param {CatState} state
 */
export function portrait(coat, look, { kitten, female, neutered }) {
  const { eye, marks } = look,
    n = (/** @type {number} */ x) => Number(x.toFixed(2)),
    // the head keeps its own width; a grown tom has full cheeks, a kitten a small head
    wide = look.wide * (kitten ? 0.9 : !female && !neutered ? 1.08 : 1),
    tall = look.tall * (kitten ? 0.92 : 1),
    isDark = coat.base === '#2b2623',
    isMostlyWhite = coat.white === 2,
    line = (
      /** @type {string} */ d,
      /** @type {number} */ width,
      /** @type {string} */ color,
      opacity = 1,
    ) =>
      `<path d="${d}" stroke="${color}" stroke-width="${width}" stroke-opacity="${opacity}" fill="none" stroke-linecap="round"/>`;

  let fur = `<ellipse cx="50" cy="56" rx="36" ry="33" fill="${coat.base}"/>`;
  if (look.fluffy) fur += `<path d="${RUFF}" fill="${isMostlyWhite ? WHITE : coat.base}"/>`;
  if (coat.patch) fur += `<path d="${PATCHES[marks]}" fill="${coat.patch}"/>`;
  if (coat.stripe)
    fur += coat.mack
      ? line(
          `${FOREHEADS[marks]}M16 56l11 2.5M84 56l-11 2.5M17 64l11 .5M83 64l-11 .5M20 72l10-2M80 72l-10-2`,
          2.8,
          coat.stripe,
        )
      : line('M39 37C38 29 43 28 45 34L50 40 55 34C57 28 62 29 61 37', 4.2, coat.stripe) +
        line('M16 58C23 57 27 62 24 69M84 58C77 57 73 62 76 69', 4.5, coat.stripe);
  if (coat.white)
    fur += `<path d="${(isMostlyWhite ? MOSTLY_WHITE : SOME_WHITE)[marks]}" fill="${WHITE}"/>`;

  const ear = (/** @type {1 | -1} */ side) => {
    const x = (/** @type {number} */ v) => n(50 + side * v * wide),
      out = 36 + look.ears,
      top = 9 + Math.abs(look.ears),
      color = coat.patch && side < 0 === ((marks === 1) !== look.flip) ? coat.patch : coat.base,
      // Neutered street cats have the tip of the left ear cut straight, so that
      // it can be seen from afar. That ear is on the right of the picture.
      isTipped = neutered && side > 0;
    return (
      (isTipped
        ? `<path d="M${x(34)} 48L${x(out)} ${n(top + 6.6)}L${x(out - 7)} ${n(top + 4.6)}L${x(9)} 27z" fill="${color}"/>`
        : `<path d="M${x(34)} 48L${x(out + 0.5)} ${n(top + 3)}Q${x(out)} ${n(top)} ${x(out - 3)} ${n(top + 2)}L${x(9)} 27z" fill="${color}"/>`) +
      `<path d="M${x(29.5)} 34L${x(out - 3.5)} ${n(top + (isTipped ? 9.6 : 8))} ${isTipped ? `${x(out - 6)} ${n(top + 9)} ` : ''}${x(18)} 28z" fill="#e8a7a0"/>`
    );
  };
  const rim = isDark || coat.patch ? '#0f0b0d' : INK,
    eyeAt = (/** @type {1 | -1} */ side) =>
      `<g transform="translate(${n(50 + side * 15.5 * wide)} ${kitten ? 57 : 54}) rotate(${n(-side * eye.tilt)}) scale(${n(eye.size * (kitten ? 1.15 : 1))})">` +
      `<path d="M-8.5 1C-5-7.5 5-7.5 8.5-.5 5 7.5-5 7.5-8.5 1z" fill="${kitten ? KITTEN_EYES : look.iris}" stroke="${rim}" stroke-width="1.8"/>` +
      '<path d="M-6 3.5C-3 6 3 6 6 3.2 3 4.6-3 4.6-6 3.5z" fill="#fff" opacity="0.3"/>' +
      `<ellipse rx="${n(eye.pupil + (kitten ? 0.6 : 0))}" ry="5.2" fill="#120c10"/><circle cx="2" cy="-2.4" r="1.6" fill="#fff"/>` +
      (eye.sleepy && !kitten
        ? `<path d="M-9 0C-5.5-8.5 5.5-8.5 9-.5 5-3.8-5-3.8-9 0z" fill="${rim}"/>`
        : '') +
      '</g>',
    isDarkMuzzle = isDark && !coat.white;
  return (
    `<svg viewBox="0 0 100 100" aria-hidden="true">${ear(-1)}${ear(1)}` +
    `<g transform="translate(${look.flip ? 100 : 0}) scale(${look.flip ? -1 : 1} 1) translate(50 56) scale(${n(wide)} ${n(tall)}) translate(-50 -56)">${fur}</g>` +
    (coat.white
      ? ''
      : `<ellipse cx="50" cy="73" rx="14" ry="9.5" fill="#fff" opacity="${isDarkMuzzle ? 0.08 : 0.2}"/>`) +
    `${eyeAt(-1)}${eyeAt(1)}<path d="M45.5 66C48 65 52 65 54.5 66 54 69 51.5 71 50 71 48.5 71 46 69 45.5 66z" fill="${look.nose}"/>` +
    line(
      'M50 71v2.5C49 77.5 44 78 41.5 75.5M50 73.5C51 77.5 56 78 58.5 75.5',
      1.8,
      isDarkMuzzle ? '#0f0b0d' : INK,
    ) +
    line(
      'M33 70L13 67M33 73.5L14 76M67 70L87 67M67 73.5L86 76',
      0.9,
      isDark && !isMostlyWhite ? '#d8d2cc' : '#fff',
      0.8,
    ) +
    '</svg>'
  );
}
