// @ts-check
// Who the people in the game are and how they look: a gender, a name, a drawn
// face, and the same person from above for the map. All of it is drawn by
// chance and says nothing about how someone works, so it never gives a hidden
// trait away. How often things such as beards, glasses, and moles appear follows
// published figures where there were any (docs/design/names-and-portraits.md).
import { BACKGROUNDS, namesFor } from './people-names.js';
import { clamp, outline } from './outline.js';

const SKIN = [
    ...['#f8dcc6', '#f0c9a8', '#e4b48c', '#d49e72', '#c0875a'],
    ...['#a87148', '#8d5a38', '#74472b', '#5c3822', '#482b1b'],
  ],
  GRAY = '#d3d0ce',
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
  INK = '#2b1d2e';

// Hairstyles by gender and texture, with how common each is; guesses. Hair
// loss is separate, see hairLoss.
/** @type {Record<Gender, Record<Texture, Partial<Record<HairStyle, number>>>>} */
const STYLES = {
  woman: {
    straight: { long: 5, fringe: 3, bob: 4, lob: 4, ponytail: 3, bun: 2, pixie: 2, sideSwept: 2 },
    wavy: { waves: 5, lob: 3, bob: 2, ringlets: 3, ponytail: 2, bun: 2, pixie: 2, sideSwept: 3 },
    coily: {
      afro: 3,
      shortAfro: 2,
      puff: 2,
      twoPuffs: 1,
      braids: 4,
      cornrows: 2,
      bun: 2,
      crop: 1,
      bob: 2,
      locs: 1,
    },
  },
  man: {
    straight: {
      sidePart: 5,
      swept: 3,
      crop: 4,
      buzz: 2,
      spiky: 2,
      fringeCut: 2,
      shoulder: 1,
      topKnot: 1,
    },
    wavy: { sidePart: 4, swept: 3, curls: 4, crop: 4, buzz: 1, shoulder: 1, topKnot: 1 },
    coily: { crop: 5, buzz: 4, fade: 4, shortAfro: 2, locs: 2, cornrows: 1 },
  },
};
// long styles, which are less common in older people (a guess)
const LONG = [
  'long',
  'fringe',
  'waves',
  'ringlets',
  'ponytail',
  'braids',
  'locs',
  'twoPuffs',
  'shoulder',
  'topKnot',
];

/** @param {string} color as #rrggbb @returns {number[]} */
const parts = color => [1, 3, 5].map(i => parseInt(color.slice(i, i + 2), 16));
/** The color this far (0 to 1) from one color to another. */
const mix = (/** @type {string} */ from, /** @type {string} */ to, /** @type {number} */ share) =>
  '#' +
  parts(from)
    .map((part, i) =>
      Math.round(part + (parts(to)[i] - part) * share)
        .toString(16)
        .padStart(2, '0'),
    )
    .join('');
// Kinds of heads, with how common each is. The sizes are those of an average
// head of that kind: half the width at the cheekbones, then the widths of the
// temples and the jaw as shares of it, and of the chin as a share of the jaw.
// "longer" is added to the height of the face and "low" to where the jaw turns.
// Everybody draws from the same kinds, whatever their background. All guesses.
const HEADS = [
  { share: 5, cheek: 23.5, temple: 0.93, jaw: 0.76, chin: 0.42, longer: 0, low: 0 }, // oval
  { share: 4, cheek: 26.5, temple: 0.9, jaw: 0.87, chin: 0.52, longer: -5, low: 0 }, // round
  { share: 3, cheek: 24.5, temple: 0.98, jaw: 0.96, chin: 0.6, longer: -1, low: 2.5 }, // square
  { share: 3, cheek: 20.8, temple: 0.98, jaw: 0.86, chin: 0.5, longer: 7, low: 1.5 }, // long
  { share: 3, cheek: 24.2, temple: 1.05, jaw: 0.62, chin: 0.3, longer: 0, low: -1 }, // heart
  { share: 2, cheek: 25, temple: 0.79, jaw: 0.68, chin: 0.34, longer: 2, low: -0.5 }, // diamond
  { share: 2, cheek: 23.5, temple: 0.82, jaw: 1.03, chin: 0.56, longer: 0, low: 1 }, // pear
];

/**
 * Draws a person by chance.
 * @param {() => number} random
 * @param {number} age
 * @param {string[]} [taken] names that others here have
 * @param {string[]} [worn] what the others wear, so that people can be told apart on the map
 * @returns {{ name: string, look: PersonLook }}
 */
export function makePersona(random, age, taken = [], worn = []) {
  const between = (/** @type {number} */ low, /** @type {number} */ high) =>
      low + random() * (high - low),
    // around the middle, more seldom far from it; about 95% are within 2 spreads
    bell = (/** @type {number} */ middle, /** @type {number} */ spread) =>
      middle + spread * Math.sqrt(-2 * Math.log(1 - random())) * Math.cos(2 * Math.PI * random()),
    chance = (/** @type {number} */ share) => random() < share,
    pick = (/** @type {any[]} */ list) => list[Math.floor(random() * list.length)],
    // picks a key; the values say how common each is
    weighed = (/** @type {Record<string, number> | number[]} */ list) => {
      const shares = /** @type {Record<string, number>} */ ({ ...list });
      let left = random() * Object.values(shares).reduce((sum, share) => sum + share, 0);
      return Object.keys(shares).find(key => (left -= shares[key]) < 0) ?? Object.keys(shares)[0];
    };

  const background = BACKGROUNDS[Number(weighed(BACKGROUNDS.map(({ share }) => share)))],
    /** @type {Gender} */
    gender = chance(0.5) ? 'woman' : 'man',
    isMan = gender === 'man',
    names = namesFor(background, gender, age),
    free = names.filter(name => !taken.includes(name)),
    name = pick(free.length ? free : names),
    tone = Math.round(between(background.skin[0], background.skin[1])),
    isFair = tone <= 2;

  // ---- hair ----
  const texture = /** @type {Texture} */ (
      ['straight', 'wavy', 'coily'][Number(weighed(background.texture))]
    ),
    natural = weighed(background.hair),
    isRed = natural === '#a34a26',
    // The first gray hairs come around 48, then about 3% more of the hair turns
    // each year. That gives 7 in 10 people from 45 to 65 some gray, and a
    // quarter of their hair on average.
    grayest = clamp((age - bell(48, 10)) * 0.03, 0, 1),
    gray = !isMan && chance(0.4) ? 0 : grayest, // some women dye it; a guess
    // men with visible hair loss: 16% in their twenties, half by 45
    isLosing = isMan && chance(clamp(0.16 + (age - 25) * 0.0185, 0.1, 0.65));
  /** @type {HairStyle} */
  let style = /** @type {any} */ (weighed(STYLES[gender][texture]));
  if (LONG.includes(style) && chance((age - 45) / 40))
    style = isMan
      ? 'crop'
      : texture === 'coily'
        ? 'shortAfro'
        : pick(['bob', 'pixie', 'sideSwept']);
  if (isLosing)
    style = chance(0.25)
      ? 'bald'
      : chance(clamp((age - 32) / 45, 0, 0.75))
        ? 'balding'
        : 'receding';

  // ---- facial hair ----
  // 7 in 10 British men under 40 have some and about half of the older ones,
  // most often a beard with a mustache.
  /** @type {FacialHair} */
  const beard = !isMan
    ? 'none'
    : /** @type {any} */ (
        weighed(
          age < 40
            ? {
                none: 31,
                shortBeard: 24,
                fullBeard: 10,
                goatee: 8,
                stubble: 18,
                chinBeard: 5,
                mustache: 4,
              }
            : {
                none: 52,
                shortBeard: 15,
                fullBeard: 9,
                goatee: 7,
                stubble: 11,
                chinBeard: 3,
                mustache: 3,
              },
        )
      );

  // ---- weight ----
  // Body mass index like that of American adults: about 3 in 10 at a healthy
  // weight, 3 in 10 overweight, and 4 in 10 obese, somewhat more in middle age.
  // It has nothing to do with the background.
  const z = bell(0, 1),
    bmi =
      28.3 *
      (age >= 40 && age < 60 ? 1.04 : 0.98) *
      Math.exp(z * (z < 0 ? 0.21 : isMan ? 0.23 : 0.29)),
    full = clamp((bmi - 26) / 9, -0.8, 2); // 0 is average for the drawing, 2 is very heavy

  // ---- the shape of the face, from the same ranges for everybody ----
  const kind = HEADS[Number(weighed(HEADS.map(({ share }) => share)))],
    longer = kind.longer + bell(0, 1.6),
    eyeY = between(45, 50),
    noseLength = bell(12, 1.9) + longer * 0.3 + (isMan ? 0.5 : -0.4) + Math.max(0, age - 50) * 0.03,
    noseY = eyeY + clamp(noseLength, 7.5, 17.5),
    mouthY = noseY + clamp(bell(6.7, 1) + longer * 0.12, 4.8, 9),
    chinY = Math.min(
      86,
      mouthY + clamp(bell(10, 1.7) + longer * 0.35 + (isMan ? 0.8 : -0.3), 6.5, 16),
    ),
    cheek = clamp(kind.cheek + bell(0, 1.1), 18.5, 28.5) + full * 1.7,
    jaw = clamp(
      cheek * (kind.jaw + bell(isMan ? 0.02 : -0.03, 0.045)) + full * 1.5,
      11.5,
      cheek * 1.08,
    );
  const /** @type {FaceShape} */ face = {
      eyeY,
      noseY,
      mouthY,
      chinY,
      cheek,
      jaw,
      temple: clamp(cheek * (kind.temple + bell(0, 0.03)) - full * 0.8, 17.5, 28),
      jawY: Math.min(chinY - 8, mouthY + kind.low + between(-2.5, 2.5)),
      chin: clamp(jaw * (kind.chin + between(-0.08, 0.08)), 4, 17),
      crown: clamp(between(17, 22) - longer * 0.3, 14.5, 24),
      bone: between(1, 7),
      dome: between(0.62, 0.84),
    };
  const wear = clamp((age - 36) / 34, 0, 1.2) * between(0.6, 1.25), // how lined the skin is
    spots = (/** @type {number} */ count) =>
      // on the cheeks, chin, and brow, clear of the eyes and the mouth
      Array.from({ length: count }, () => {
        const side = chance(0.5) ? 1 : -1;
        return /** @type {[number, number]} */ (
          pick([
            [50 + side * between(0.5, 0.75) * cheek, between(eyeY + 7, mouthY - 1)],
            [50 + side * between(0.33, 0.45) * cheek, between(mouthY - 3, mouthY + 4)],
            [50 + side * between(0.1, 0.5) * cheek, eyeY - between(11, 13)],
          ])
        );
      });
  const eyeWidth = clamp(bell(6, 0.75), 4.6, Math.min(7.6, cheek * 0.33));
  const freeClothes = CLOTHES.filter(color => !worn.includes(color));
  return {
    name,
    look: {
      gender,
      skin: SKIN[tone],
      hair: mix(natural, GRAY, gray),
      beardColor: mix(natural, GRAY, clamp(grayest * 1.4, 0, 1)), // beards go gray sooner; a guess
      style,
      beard,
      face,
      full,
      shoulders: (isMan ? between(40, 46) : between(34, 40)) + full * 3.6,
      eyes: {
        color: weighed(background.eyes),
        width: eyeWidth,
        height: clamp(bell(3.9, 0.8), 2.2, 5.7),
        tilt: bell(0.4, 1.3),
        apart: clamp(cheek * between(0.39, 0.5), eyeWidth + 2.6, 14),
        crease: between(0, 1),
        lashes: !isMan && chance(0.7), // made up; a guess
      },
      brows: {
        weight: isMan ? between(1.7, 3.6) : between(1, 2.5),
        lift: between(-1.4, 2.4),
        arch: between(0.8, 4.2),
        slope: between(-0.4, 1.2),
      },
      nose: {
        width: clamp(bell(isMan ? 5 : 4.4, 1.15), 2.5, 8.2),
        bridge: between(-1.4, 3), // how much it bends outward
        tip: between(-1.2, 2.2), // how far it hangs down
        side: chance(0.5) ? 1 : -1,
      },
      mouth: {
        width: Math.min(between(5, 10.8), jaw * 0.62),
        upper: clamp(bell(1.5, 0.7), 0.3, 3.4),
        lower: clamp(bell(2.3, 0.85), 0.7, 4.6),
        smile: between(0.5, 2.8),
        open: chance(0.2),
        painted: !isMan && chance(0.3), // lipstick; a guess
      },
      ears: { size: between(4.2, 8), out: between(1, 5) },
      wear,
      // Nearly everyone has a few small moles on the face, too small to draw. This
      // is for one big enough to notice at this size; the shares are guesses.
      moles: spots(chance(0.1) ? (chance(0.2) ? 2 : 1) : 0),
      freckles: chance(isRed ? 0.75 : isFair ? 0.12 : tone <= 5 ? 0.02 : 0.005),
      ageSpots: age >= 60 && tone <= 4 && chance(0.35) ? spots(3) : [],
      dimple: chance(0.12),
      rosy: isFair && chance(0.35),
      earrings: chance(isMan ? 0.06 : 0.45),
      // 64% of American adults have glasses, though not all wear them all day
      glasses: chance(clamp(0.28 + (age - 25) * 0.009, 0.25, 0.65))
        ? pick(['round', 'square', 'wide', 'thin'])
        : null,
      collar: pick(['crew', 'v', 'shirt', 'hood']),
      clothes: pick(freeClothes.length ? freeClothes : CLOTHES),
    },
  };
}

// ---------- the face ----------
// Hair for a head that is 50 wide with its eyes at 48. "behind" goes under the
// face and "front" over it; "lines" are partings or braids.
const SLICK = 'M24 49C19 10 81 10 76 49 74 37 66 29 50 28 34 29 26 37 24 49z',
  strands = (/** @type {number[]} */ xs, /** @type {number[]} */ ends, dashes = '') =>
    `<g fill="none" stroke-width="6.5" stroke-linecap="round" ${dashes}>${xs.map((x, i) => `<path d="M${x} 38V${ends[i % ends.length]}"/>`).join('')}</g>`,
  bumps = (/** @type {number[][]} */ circles) =>
    circles.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}"/>`).join('');
/** @type {Record<HairStyle, { behind?: string, front?: string, lines?: string, thin?: boolean }>} */
const HAIR = {
  // short
  sidePart: {
    front:
      'M23.5 49C19 15 44 10 57 12 76 13 81 30 76.500 49 75 42 73 37 70 33 58 36 45 34 37 28 33 34 27 40 23.500 49z',
  },
  swept: {
    front:
      'M23.500 48C15 20 32 5 52 8 70 5 84 20 76.500 48 75 40 73 36 70 32 62 32 56 30 52 27 46 32 36 34 30 33 26 39 25 43 23.500 48z',
  },
  crop: {
    front:
      'M23.500 46C18 9 82 9 76.500 46 75 37 72 32 65 30 55 28 45 28 35 30 28 32 25 37 23.500 46z',
  },
  buzz: {
    front: 'M24 44C19 13 81 13 76 44 75 36 72 31 65 29 55 27 45 27 35 29 28 31 25 36 24 44z',
    thin: true,
  },
  spiky: {
    front:
      'M23.500 48C20 36 20 26 24 20L30 21 32 11 40 16 46 6 52 14 60 7 63 16 71 13 71 21 78 24C81 32 79 40 76.500 48 75 40 73 36 70 32L62 35 57 30 50 35 44 30 37 35 31 32C27 38 25 42 23.500 48z',
  },
  fringeCut: {
    front:
      'M23.500 50C17 10 83 10 76.500 50 75 44 74 41 72 38 66 41 60 38 54 41 48 38 40 41 28 38 26 41 25 44 23.500 50z',
  },
  curls: {
    front:
      'M23 47C15 38 18 28 25 26 24 16 35 11 41 14 46 7 57 7 61 13 69 10 78 17 76 26 84 30 83 40 77 47 76 39 72 37 69 33 63 37 58 33 54 32 48 36 42 35 38 31 33 37 26 38 23 47z',
  },
  fade: {
    front:
      'M26 34C24 22 27 13 34 11 44 8 56 8 66 11 73 13 76 22 74 34 71 31 66 30 62 29 54 28 46 28 38 29 34 30 29 31 26 34z',
  },
  shortAfro: {
    behind: '<ellipse cx="50" cy="34" rx="30" ry="24"/>',
    front: 'M23.500 47C17 12 83 12 76.500 47 75 35 66 30 50 30 34 30 25 35 23.500 47z',
  },
  pixie: {
    front:
      'M23.500 52C17 13 46 6 60 11 77 14 81 32 76.500 52 75 43 72 38 69 33 60 40 42 40 32 32 28 37 25.500 44 23.500 52z',
  },
  sideSwept: {
    behind: '<path d="M22 44C18 10 82 10 78 44L78 60C74 62 70 60 68 56H32C30 60 26 62 22 60z"/>',
    front:
      'M23 56C16 24 30 9 52 10 72 9 83 24 77 56 75 46 72 39 66 34 56 33 44 30 36 22 38 34 30 42 23 56z',
  },
  // middle
  bob: {
    behind: '<path d="M21 44C14 7 86 7 79 44L81 67C76 72 68 72 65 68H35C32 72 24 72 19 67z"/>',
    front:
      'M23 51C18 10 82 10 77 51 75.500 44 74 40 72 36 60 40 40 40 28 36 26 40 24.500 44 23 51z',
  },
  lob: {
    behind: '<path d="M21 44C14 6 86 6 79 44L83 74C78 80 70 79 66 74H34C30 79 22 80 17 74z"/>',
    front: 'M23 56C16 10 42 8 58 10 78 11 83 32 77 56 75 42 70 34 60 22 50 34 30 38 23 56z',
  },
  shoulder: {
    behind: '<path d="M22 44C16 8 84 8 78 44L81 72C76 76 70 76 66 72H34C30 76 24 76 19 72z"/>',
    front: 'M23.500 56C18 11 82 11 76.500 56 75 42 66 32 50 22 34 32 25 42 23.500 56z',
  },
  // long
  long: {
    behind: '<path d="M21 44C14 5 86 5 79 44L82 88C74 92 66 90 64 80H36C34 90 26 92 18 88z"/>',
    front: 'M23 56C17 9 83 9 77 56 74.500 41 63 35 52 21 40 35 25.500 41 23 56z',
  },
  fringe: {
    behind: '<path d="M21 44C14 5 86 5 79 44L82 86C74 90 66 88 64 78H36C34 88 26 90 18 86z"/>',
    front:
      'M22.500 60C16 9 84 9 77.500 60 76 50 75 44 73 39 62 43 38 43 27 39 25 44 24 50 22.500 60z',
  },
  waves: {
    behind:
      '<path d="M21 42C14 6 86 6 79 42 86 50 80 56 84 64 88 74 82 84 76 84 68 84 66 78 64 74H36C34 78 32 84 24 84 18 84 12 74 16 64 20 56 14 50 21 42z"/>',
    front:
      'M22.500 55C14 30 24 10 44 11 66 6 87 20 77.500 55 76 43 71 40 68 34 58 37 46 33 40 24 38 35 25 38 22.500 55z',
  },
  ringlets: {
    behind: bumps([
      ...[28, 40, 52, 64, 74].map((y, i) => [21 - (i % 2) * 3, y, 9]),
      ...[28, 40, 52, 64, 74].map((y, i) => [79 + (i % 2) * 3, y, 9]),
      [50, 32, 26],
    ]),
    front:
      'M22.500 50C14 38 20 26 27 23 28 13 40 10 45 13 52 7 62 10 65 15 75 15 82 26 78 34 82 40 80 46 77.500 50 75 42 70 40 67 35 60 38 53 34 50 27 47 34 40 38 33 35 30 40 25 42 22.500 50z',
  },
  // tied
  ponytail: {
    behind:
      '<path d="M58 12C86 4 97 32 88 56 86 66 88 72 91 78 78 78 73 66 76 54 79 40 76 28 62 24z"/>',
    front: SLICK,
  },
  bun: { behind: '<circle cx="50" cy="10" r="9.500"/>', front: SLICK },
  topKnot: { behind: '<ellipse cx="50" cy="10" rx="7" ry="6.500"/>', front: SLICK },
  // coily
  afro: {
    behind: '<ellipse cx="50" cy="38" rx="37" ry="33"/>',
    front: 'M22.500 50C14 10 86 10 77.500 50 75 37 66 31 50 31 34 31 25 37 22.500 50z',
  },
  puff: { behind: '<ellipse cx="50" cy="12" rx="18" ry="13"/>', front: SLICK },
  twoPuffs: {
    behind: bumps([
      [22, 19, 13],
      [78, 19, 13],
    ]),
    front: SLICK,
    lines: 'M50 20v8',
  },
  braids: {
    behind:
      strands([21, 28, 72, 79], [86], 'stroke-dasharray="3 5.500"') +
      '<path d="M21 48C15 8 85 8 79 48V66H21z"/>',
    front: SLICK,
    lines: 'M50 20v8M41 21l-1.5 8M59 21l1.5 8M33 24l-2 8M67 24l2 8',
  },
  cornrows: {
    behind: strands([25, 75], [66], 'stroke-dasharray="3 5.500"'),
    front: SLICK,
    lines:
      'M50 20v8M43.500 20.500l-1 8M56.500 20.500l1 8M37 22.500l-2 8M63 22.500l2 8M31 26l-2 8M69 26l2 8',
  },
  locs: {
    behind:
      '<path d="M22 46C15 6 85 6 78 46V60H22z"/>' + strands([21, 27, 73, 79], [68, 74, 72, 66]),
    front:
      'M22.500 50C16 9 84 9 77.500 50 76 41 74 37 70 35 66 34 63 32 60 30 54 32 46 32 40 30 37 32 34 34 30 35 26 37 24 41 22.500 50z',
  },
  // hair loss
  receding: {
    front:
      'M23.500 47C18 9 82 9 76.500 47 76 41 75 36 72 31 69 26 64 23 60 23 57 28 53 30 50 30 47 30 43 28 40 23 36 23 31 26 28 31 25 36 24 41 23.500 47z',
  },
  balding: {
    front:
      'M23.500 54C18 46 19 36 25 31 29 33 28 45 26.500 54zM76.500 54C82 46 81 36 75 31 71 33 72 45 73.500 54z',
  },
  bald: {},
};

/** @param {PersonLook} look */
export function faceOf(look) {
  const { skin, hair, beardColor, face, full, eyes, brows, nose, mouth, ears, wear } = look,
    { eyeY, noseY, mouthY, chinY, cheek, jaw, temple, jawY, chin, crown, bone, dome } = face,
    { behind = '', front = '', lines = '', thin = false } = HAIR[look.style],
    n = (/** @type {number} */ x) => Number(x.toFixed(1)),
    line = (/** @type {string} */ d, width = 1, opacity = 1, color = INK) =>
      `<path d="${d}" stroke="${color}" stroke-width="${n(width)}" stroke-opacity="${n(opacity * 10) / 10}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`,
    // hair is stretched so that it covers the crown and starts at the hairline
    tall = (eyeY - crown) / 25.5,
    fitTo = (/** @type {number} */ half, /** @type {number} */ height) =>
      `transform="translate(50 ${n(eyeY)}) scale(${(half / 24.4).toFixed(3)} ${height.toFixed(3)}) translate(-50 -48)"`,
    onHead = fitTo(temple + 1.4, tall),
    around = fitTo(Math.max(cheek, temple + 1), Math.min(1.12, tall)), // a bun must stay in the picture
    head = outline([
      [50, crown],
      [50 + temple * dome, crown + 5.5],
      [50 + temple, eyeY - 13],
      [50 + cheek, eyeY + bone],
      [50 + jaw, jawY],
      [50 + jaw * 0.52 + chin * 0.46, jawY + (chinY - jawY) * 0.65],
      [50 + chin * 0.92, chinY - 1.9],
      [50, chinY],
    ]),
    shade = mix(skin, '#3a1420', 0.32), // lines and shadows in this person's own skin color
    neck = clamp((look.gender === 'man' ? 11 : 8.8) + full * 2.6, 7.5, 17),
    wide = look.shoulders;

  const eye = (/** @type {1 | -1} */ side) => {
    const x = 50 + side * eyes.apart,
      inner = x - side * eyes.width,
      outer = x + side * (eyes.width + 0.4),
      up = eyes.height * (1 - 0.12 * Math.min(1, wear)),
      down = eyes.height * 0.82,
      lid = `M${n(inner)} ${n(eyeY + 0.9)}C${n(x - side * 3)} ${n(eyeY - up * 1.2)} ${n(x + side * 3.5)} ${n(eyeY - up * 1.25)} ${n(outer)} ${n(eyeY - eyes.tilt)}`,
      iris = Math.min(3.4, eyes.height * 0.92),
      brow = eyeY - 8.2 - brows.lift;
    return (
      `<path d="${lid}C${n(x + side * 3)} ${n(eyeY + down)} ${n(x - side * 3)} ${n(eyeY + down)} ${n(inner)} ${n(eyeY + 0.9)}z" fill="#fffdf9"/>` +
      `<circle cx="${n(x)}" cy="${n(eyeY - 0.3)}" r="${n(iris)}" fill="${eyes.color}"/><circle cx="${n(x)}" cy="${n(eyeY - 0.3)}" r="${n(iris * 0.5)}" fill="#120c10"/><circle cx="${n(x + 1.1)}" cy="${n(eyeY - 1.5)}" r="0.9" fill="#fff"/>` +
      line(lid, eyes.lashes ? 2 : 1.5) +
      (eyes.lashes ? line(`M${n(outer)} ${n(eyeY - eyes.tilt)}l${side * 1.9} -1.5`, 1.4) : '') +
      (eyes.crease > 0.4
        ? line(
            `M${n(inner + side)} ${n(eyeY - up - 0.4)}Q${n(x + side)} ${n(eyeY - up - 2.6)} ${n(outer)} ${n(eyeY - eyes.tilt - 2.2)}`,
            0.9,
            0.8,
            shade,
          )
        : '') +
      (wear > 0.35
        ? line(
            `M${n(inner + side * 0.5)} ${n(eyeY + down + 1.6)}Q${n(x)} ${n(eyeY + down + 3.4)} ${n(outer - side * 1.5)} ${n(eyeY + down + 1.2)}`,
            1,
            Math.min(0.9, wear),
            shade,
          )
        : '') +
      (wear > 0.6
        ? line(
            `M${n(outer + side * 2.4)} ${n(eyeY - 1.2)}l${side * 2.6} -1.3M${n(outer + side * 2.4)} ${n(eyeY + 1)}l${side * 2.8} 0.8`,
            0.9,
            Math.min(0.9, wear),
            shade,
          )
        : '') +
      line(
        `M${n(x - side * (eyes.width - 0.6))} ${n(brow + 1 - brows.slope)}Q${n(x + side * 1.5)} ${n(brow - brows.arch)} ${n(x + side * (eyes.width + 1.4))} ${n(brow + 1 + brows.slope)}`,
        brows.weight,
        0.95,
        mix(['bald', 'balding'].includes(look.style) ? beardColor : hair, INK, 0.25),
      )
    );
  };

  // The nose: one side of the bridge in shadow, the wings, and the tip.
  const w = nose.width,
    s = nose.side,
    noseDrawn =
      `<path d="M${n(50 + s * 1.6)} ${n(eyeY + 0.5)}C${n(50 + s * (1.8 + nose.bridge))} ${n((eyeY + noseY) / 2)} ${n(50 + s * w * 0.75)} ${n(noseY - 4)} ${n(50 + s * w)} ${n(noseY - 0.6)}L50 ${n(noseY + nose.tip * 0.6)}C${n(50 + s * 0.4)} ${n(noseY - 4)} ${n(50 + s * 0.3)} ${n(eyeY + 5)} ${n(50 + s * 1.6)} ${n(eyeY + 0.5)}z" fill="${shade}" opacity="0.35"/>` +
      line(
        `M${n(50 - w)} ${n(noseY - 2)}Q${n(50 - w - 0.7)} ${n(noseY + 0.6)} ${n(50 - w * 0.5)} ${n(noseY + 0.3)}Q50 ${n(noseY + 1 + nose.tip)} ${n(50 + w * 0.5)} ${n(noseY + 0.3)}Q${n(50 + w + 0.7)} ${n(noseY + 0.6)} ${n(50 + w)} ${n(noseY - 2)}`,
        1.5,
        0.95,
        mix(shade, INK, 0.3),
      );

  const m = mouth.width,
    corner = mouthY - mouth.smile * 0.85, // a smile lifts the corners
    middle = mouthY + mouth.smile * 0.75,
    lips = mouth.painted ? '#b03048' : mix(skin, '#8c2f3c', 0.45),
    between = `${n(50 + m * 0.5)} ${n(middle)} ${n(50 - m * 0.5)} ${n(middle)} ${n(50 - m)} ${n(corner)}`,
    mouthDrawn =
      `<path d="M${n(50 - m)} ${n(corner)}Q${n(50 - m * 0.45)} ${n(mouthY - mouth.upper - 0.6)} 50 ${n(mouthY - mouth.upper * 0.6)}Q${n(50 + m * 0.45)} ${n(mouthY - mouth.upper - 0.6)} ${n(50 + m)} ${n(corner)}C${between}z" fill="${lips}"/>` +
      `<path d="M${n(50 - m)} ${n(corner)}C${n(50 - m * 0.5)} ${n(middle + mouth.lower * 1.4 + (mouth.open ? 2 : 0))} ${n(50 + m * 0.5)} ${n(middle + mouth.lower * 1.4 + (mouth.open ? 2 : 0))} ${n(50 + m)} ${n(corner)}C${between}z" fill="${mix(lips, '#ffffff', 0.08)}"/>` +
      (mouth.open
        ? `<path d="M${n(50 - m * 0.86)} ${n(corner + 0.3)}Q50 ${n(middle + 3.6)} ${n(50 + m * 0.86)} ${n(corner + 0.3)}Q50 ${n(middle - 0.2)} ${n(50 - m * 0.86)} ${n(corner + 0.3)}z" fill="#fff"/>`
        : '') +
      line(
        `M${n(50 - m)} ${n(corner)}C${n(50 - m * 0.5)} ${n(middle)} ${n(50 + m * 0.5)} ${n(middle)} ${n(50 + m)} ${n(corner)}`,
        1.2,
        0.9,
        mix(lips, INK, 0.6),
      );

  // Beards follow the jaw. The hole in them is the mouth.
  const hole = `M${n(50 - m - 0.6)} ${n(corner - 0.4)}Q50 ${n(mouthY - mouth.upper - 1.8)} ${n(50 + m + 0.6)} ${n(corner - 0.4)}Q50 ${n(middle + mouth.lower * 1.5 + (mouth.open ? 3.5 : 1.5))} ${n(50 - m - 0.6)} ${n(corner - 0.4)}z`,
    onJaw = (/** @type {number} */ out, /** @type {number} */ down, /** @type {number} */ top) =>
      `M${n(50 - cheek * 0.985)} ${n(eyeY + 4)}C${n(50 - cheek - out * 0.4)} ${n(eyeY + 12)} ${n(50 - jaw - out)} ${n(jawY - 2)} ${n(50 - jaw - out * 0.6)} ${n(jawY + 1)}C${n(50 - jaw * 0.85)} ${n(chinY - 1)} ${n(50 - chin)} ${n(chinY + down)} 50 ${n(chinY + down)}C${n(50 + chin)} ${n(chinY + down)} ${n(50 + jaw * 0.85)} ${n(chinY - 1)} ${n(50 + jaw + out * 0.6)} ${n(jawY + 1)}C${n(50 + jaw + out)} ${n(jawY - 2)} ${n(50 + cheek + out * 0.4)} ${n(eyeY + 12)} ${n(50 + cheek * 0.985)} ${n(eyeY + 4)}C${n(50 + cheek * 0.8)} ${n(noseY + 2)} ${n(50 + m + 4)} ${n(top)} 50 ${n(top)}C${n(50 - m - 4)} ${n(top)} ${n(50 - cheek * 0.8)} ${n(noseY + 2)} ${n(50 - cheek * 0.985)} ${n(eyeY + 4)}z`,
    hairy = (/** @type {string} */ d, opacity = 1) =>
      `<path d="${d}" fill="${beardColor}" fill-rule="evenodd" opacity="${opacity}"/>`,
    lipHair = `M50 ${n(noseY + 2.2)}C${n(50 - m * 0.6)} ${n(noseY + 1.4)} ${n(50 - m)} ${n(noseY + 3.4)} ${n(50 - m - 1.8)} ${n(corner + 1.4)}Q${n(50 - m * 0.5)} ${n(mouthY - mouth.upper)} 50 ${n(mouthY - mouth.upper - 0.6)}Q${n(50 + m * 0.5)} ${n(mouthY - mouth.upper)} ${n(50 + m + 1.8)} ${n(corner + 1.4)}C${n(50 + m)} ${n(noseY + 3.4)} ${n(50 + m * 0.6)} ${n(noseY + 1.4)} 50 ${n(noseY + 2.2)}z`,
    beard = {
      none: () => '',
      stubble: () => hairy(onJaw(-0.6, 0, noseY + 2.4), 0.2),
      shortBeard: () => hairy(onJaw(0.4, 1.4, noseY + 2.4) + hole, 0.88),
      fullBeard: () => hairy(onJaw(2, 7, noseY + 2.4) + hole),
      chinBeard: () =>
        hairy(onJaw(0.3, 2.6, middle + mouth.lower * 1.4 + (mouth.open ? 3.5 : 2)), 0.95),
      goatee: () =>
        hairy(
          `M50 ${n(noseY + 2.2)}C${n(50 - m)} ${n(noseY + 1.6)} ${n(50 - m - 2.6)} ${n(mouthY - 1)} ${n(50 - m - 2)} ${n(mouthY + 3)}C${n(50 - m)} ${n(chinY)} ${n(50 - chin * 0.7)} ${n(chinY + 3)} 50 ${n(chinY + 3)}C${n(50 + chin * 0.7)} ${n(chinY + 3)} ${n(50 + m)} ${n(chinY)} ${n(50 + m + 2)} ${n(mouthY + 3)}C${n(50 + m + 2.6)} ${n(mouthY - 1)} ${n(50 + m)} ${n(noseY + 1.6)} 50 ${n(noseY + 2.2)}z${hole}`,
        ),
      mustache: () => hairy(lipHair),
    }[look.beard]();

  // ---- skin ----
  const fold = Math.max(wear, full > 1.2 ? 0.45 : 0),
    skinDrawn =
      (look.rosy
        ? `<g fill="#d9524e" opacity="0.18"><ellipse cx="${n(50 - cheek * 0.62)}" cy="${n(noseY - 1)}" rx="5" ry="3.4"/><ellipse cx="${n(50 + cheek * 0.62)}" cy="${n(noseY - 1)}" rx="5" ry="3.4"/></g>`
        : '') +
      (look.freckles
        ? `<g fill="${mix(skin, '#8a3d17', 0.55)}">${[-15, -12.5, -10, -7.5, -3, 0.5, 3.5, 7.5, 10.5, 12.5, 15.5].map((x, i) => `<circle cx="${50 + x}" cy="${n(noseY - 3 + ((i * 7) % 5))}" r="0.7"/>`).join('')}</g>`
        : '') +
      look.ageSpots
        .map(
          ([x, y], i) =>
            `<ellipse cx="${n(x)}" cy="${n(y)}" rx="${1.3 + i * 0.3}" ry="1.1" fill="${shade}" opacity="0.4"/>`,
        )
        .join('') +
      (fold > 0.4
        ? line(
            `M${n(50 - w - 1.6)} ${n(noseY)}Q${n(50 - m - 2.6)} ${n(noseY + 3)} ${n(50 - m - 2.4)} ${n(mouthY + 0.5)}M${n(50 + w + 1.6)} ${n(noseY)}Q${n(50 + m + 2.6)} ${n(noseY + 3)} ${n(50 + m + 2.4)} ${n(mouthY + 0.5)}`,
            1.1,
            Math.min(0.9, fold),
            shade,
          )
        : '') +
      (wear > 0.5
        ? line(
            `M${n(50 - temple * 0.42)} ${n(eyeY - 14.6)}q${n(temple * 0.42)} -1.6 ${n(temple * 0.84)} 0`,
            1,
            Math.min(0.8, wear),
            shade,
          )
        : '') +
      (wear > 0.75
        ? line(
            `M${n(50 - temple * 0.36)} ${n(eyeY - 11.8)}q${n(temple * 0.36)} -1.4 ${n(temple * 0.72)} 0M48.600 ${n(eyeY - 7)}v2.600M51.400 ${n(eyeY - 7)}v2.600`,
            0.9,
            Math.min(0.8, wear),
            shade,
          )
        : '') +
      (wear > 0.9
        ? line(
            `M${n(50 - m - 1)} ${n(mouthY + 2.5)}l-1.300 3.600M${n(50 + m + 1)} ${n(mouthY + 2.5)}l1.300 3.600`,
            1,
            0.7,
            shade,
          )
        : '') +
      (look.dimple ? line(`M50 ${n(chinY - 4.2)}v2`, 1.1, 0.7, shade) : ''),
    moles = look.moles
      .map(
        ([x, y]) =>
          `<circle cx="${n(x)}" cy="${n(y)}" r="1.05" fill="${mix(skin, '#24100c', 0.72)}"/>`,
      )
      .join('');

  const ear = (/** @type {1 | -1} */ side) => {
      const x = 50 + side * (cheek - 1.6 + ears.out * 0.5);
      return (
        `<ellipse cx="${n(x)}" cy="${n(eyeY + 3)}" rx="${n(ears.out)}" ry="${n(ears.size)}" fill="${skin}"/>` +
        line(
          `M${n(x + side * ears.out * 0.3)} ${n(eyeY + 3 - ears.size * 0.5)}q${n(side * ears.out * 0.4)} ${n(ears.size * 0.5)} ${n(-side * ears.out * 0.2)} ${n(ears.size)}`,
          0.9,
          0.8,
          shade,
        )
      );
    },
    stud = (/** @type {1 | -1} */ side) =>
      `<circle cx="${n(50 + side * (cheek + ears.out * 0.3))}" cy="${n(eyeY + 3 + ears.size)}" r="1.7" fill="#e9b83b"/>`,
    frame = {
      round: { rx: 8.4, ry: 8.4, corner: 8.4, line: 1.8 },
      square: { rx: 8.6, ry: 6.6, corner: 2.6, line: 2.2 },
      wide: { rx: 9.4, ry: 5.8, corner: 4.5, line: 1.7 },
      thin: { rx: 8.4, ry: 6.2, corner: 5.5, line: 1 },
    }[look.glasses ?? 'round'],
    lensX = clamp(eyes.apart, frame.rx + 0.8, 14),
    lens = (/** @type {1 | -1} */ side) =>
      `<rect x="${n(50 + side * lensX - frame.rx)}" y="${n(eyeY + 0.6 - frame.ry)}" width="${n(frame.rx * 2)}" height="${n(frame.ry * 2)}" rx="${frame.corner}"/>`,
    glasses = look.glasses
      ? `<g fill="#fff" fill-opacity="0.12" stroke="${INK}" stroke-width="${frame.line}">${lens(-1)}${lens(1)}<path d="M${n(50 - lensX + frame.rx)} ${n(eyeY - 0.8)}Q50 ${n(eyeY - 2.4)} ${n(50 + lensX - frame.rx)} ${n(eyeY - 0.8)}M${n(50 - lensX - frame.rx)} ${n(eyeY - 1)}L${n(50 - cheek)} ${n(eyeY - 1.6)}M${n(50 + lensX + frame.rx)} ${n(eyeY - 1)}L${n(50 + cheek)} ${n(eyeY - 1.6)}" fill="none"/></g>`
      : '';

  // ---- the body ----
  // The more someone weighs, the rounder the shoulders and the thicker the neck.
  const top = 82 - Math.max(0, full) * 1.5,
    body = `M${n(50 - wide)} 112C${n(50 - wide)} ${n(top + 9 - full)} ${n(50 - wide * 0.82)} ${n(top + 3.5)} ${n(50 - neck - 3)} ${n(top - 2.5)}Q50 ${n(top + 9)} ${n(50 + neck + 3)} ${n(top - 2.5)}C${n(50 + wide * 0.82)} ${n(top + 3.5)} ${n(50 + wide)} ${n(top + 9 - full)} ${n(50 + wide)} 112z`,
    collar = {
      crew: line(
        `M${n(50 - neck - 2.4)} ${n(top - 1.6)}Q50 ${n(top + 10.5)} ${n(50 + neck + 2.4)} ${n(top - 1.6)}`,
        2.2,
        0.25,
      ),
      v: `<path d="M${n(50 - neck - 1.5)} ${n(top - 1.5)}L50 ${n(top + 15)} ${n(50 + neck + 1.5)} ${n(top - 1.5)}Q50 ${n(top + 8)} ${n(50 - neck - 1.5)} ${n(top - 1.5)}z" fill="${skin}"/>`,
      shirt: `<path d="M${n(50 - neck - 2)} ${n(top - 3)}L50 ${n(top + 6)} ${n(50 - neck)} ${n(top + 14)} ${n(50 - neck - 7)} ${n(top + 1)}zM${n(50 + neck + 2)} ${n(top - 3)}L50 ${n(top + 6)} ${n(50 + neck)} ${n(top + 14)} ${n(50 + neck + 7)} ${n(top + 1)}z" fill="#fff" fill-opacity="0.55"/>`,
      hood: `<path d="M${n(50 - neck - 9)} ${n(top + 1)}Q50 ${n(top + 23)} ${n(50 + neck + 9)} ${n(top + 1)}Q${n(50 + neck + 5)} ${n(top - 4)} ${n(50 + neck + 1)} ${n(top - 2)}Q50 ${n(top + 11)} ${n(50 - neck - 1)} ${n(top - 2)}Q${n(50 - neck - 5)} ${n(top - 4)} ${n(50 - neck - 9)} ${n(top + 1)}z" fill="#000" fill-opacity="0.16"/>`,
    }[look.collar],
    // a second chin
    under =
      full > 0.75
        ? `<ellipse cx="50" cy="${n(chinY - 1.5)}" rx="${n(jaw * 0.74)}" ry="${n(3 + full * 1.9)}" fill="${mix(skin, shade, 0.2)}"/>`
        : '';

  return (
    `<svg class="face" viewBox="0 0 100 100" aria-hidden="true"><g transform="translate(50 100) scale(0.93) translate(-50 -99)">` +
    `<g fill="${hair}" ${around}>${behind.replaceAll('fill="none"', `fill="none" stroke="${hair}"`)}</g>` +
    `<path d="M${n(50 - neck)} ${n(jawY)}V${n(top + 4)}Q50 ${n(top + 14)} ${n(50 + neck)} ${n(top + 4)}V${n(jawY)}z" fill="${mix(skin, shade, 0.4)}"/>` +
    `<path d="${body}" fill="${look.clothes}"/>${collar}${under}${ear(-1)}${ear(1)}` +
    `<g ${onHead}>${front && !behind ? `<path d="M24.3 47C19.5 10.5 80.5 10.5 75.7 47z" fill="${skin}"/>` : ''}</g><path d="${head}" fill="${skin}"/>${skinDrawn}${look.beard === 'stubble' ? beard : ''}${noseDrawn}${mouthDrawn}${look.beard === 'stubble' ? '' : beard}${moles}${eye(-1)}${eye(1)}` +
    `<g ${onHead}>${front ? `<path d="${front}" fill="${hair}" ${thin ? 'opacity="0.72"' : ''}/>` : ''}${lines ? line(lines, 1.2, 0.5, '#000') : ''}</g>` +
    `${look.earrings ? stud(-1) + stud(1) : ''}${glasses}</g></svg>`
  );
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

// Hair from above, as ellipses: x, y, and the two radii. The face looks up, so
// what hangs down behind has a larger y.
const SHORT = [[0, 2.5, 5, 4.6]],
  FULL = [[0, 2.5, 5.6, 4.9]],
  HANGING = [[0, 6, 5.8, 6]];
/** @type {Record<HairStyle, { back?: number[][], top: number[][] }>} */
const FROM_ABOVE = {
  ...{ sidePart: { top: SHORT }, swept: { top: FULL }, spiky: { top: SHORT } },
  ...{ fringeCut: { top: FULL }, pixie: { top: FULL }, sideSwept: { top: FULL } },
  ...{ crop: { top: [[0, 3, 4.5, 4.5]] }, buzz: { top: [[0, 3, 4.5, 4.5]] } },
  ...{ fade: { top: [[0, 2, 3.8, 4.4]] }, cornrows: { top: SHORT } },
  ...{ curls: { top: [[0, 2.5, 6.4, 5.4]] }, shortAfro: { top: [[0, 2.5, 6.6, 5.8]] } },
  afro: { top: [[0, 2.5, 8, 7]] },
  ...{ bob: { back: [[0, 4, 6.8, 5.5]], top: FULL }, lob: { back: HANGING, top: FULL } },
  ...{ shoulder: { back: HANGING, top: SHORT }, long: { back: [[0, 7, 5.5, 7]], top: FULL } },
  ...{
    fringe: { back: [[0, 7, 5.5, 7]], top: FULL },
    waves: { back: [[0, 6.5, 7, 7]], top: FULL },
  },
  ringlets: { back: [[0, 6, 7.6, 7]], top: [[0, 2.5, 6.4, 5.2]] },
  braids: {
    back: [
      [-4, 7, 2, 6],
      [4, 7, 2, 6],
      [0, 8, 2, 6],
    ],
    top: SHORT,
  },
  locs: {
    back: [
      [-4, 6, 2.2, 5],
      [4, 6, 2.2, 5],
      [0, 7, 2.2, 5],
    ],
    top: FULL,
  },
  ponytail: { back: [[0, 10, 2.2, 5]], top: SHORT },
  bun: { top: [...SHORT, [0, 8, 2.8, 2.8]] },
  topKnot: { top: [...SHORT, [0, 3, 2.2, 2.2]] },
  puff: { top: [...SHORT, [0, 7, 4.2, 3.6]] },
  twoPuffs: { top: [...SHORT, [-5, 5, 3, 3], [5, 5, 3, 3]] },
  receding: { top: [[0, 4, 4.6, 3.6]] },
  balding: { back: [[0, 3.6, 6.6, 4.6]], top: [] },
  bald: { top: [] },
};

// The player on the map: plain, since nothing says what the player looks like.
/** @type {FromAbove} */
export const PLAYER_LOOK = {
  ...{ clothes: '#2f9e6e', collar: 'crew', skin: '#e9c4a0', hair: '#4a3324', style: 'sidePart' },
  ...{ beard: 'none', beardColor: '#4a3324', glasses: null, full: 0, shoulders: 34 },
  ...{ face: { cheek: 25, jaw: 20, crown: 14, chinY: 72 }, ears: { out: 3 }, nose: { width: 5 } },
};

// How large people are on the map, against shoulders about 28 map px across. At
// that size they looked too large beside the cats. A guess until played.
export const PERSON_SIZE = 0.5;
const FOOT_REACH = 9.5, // how far ahead and behind a foot goes, against the same shoulders
  STANDING = { step: 0, gait: 0, pour: 0, clock: 0 };
/** How far a stride of two steps takes someone, in map px, so that their feet do not slide. */
export const WALK_STRIDE = 4 * FOOT_REACH * PERSON_SIZE;

/**
 * A bag of dry food that someone holds out ahead, tipped over and shaken a little, with
 * the food falling out of it.
 * @param {CanvasRenderingContext2D} g with the person around (0, 0), and ahead up
 * @param {PersonMotion} motion
 * @param {Layer[]} layers
 */
function drawFoodBag(g, { pour, clock }, layers) {
  const fill = (/** @type {string} */ color) => (g.fillStyle = throughLayers(color, layers));
  g.save();
  g.translate(Math.sin(clock * 22) * 0.9, -17);
  g.scale(pour, pour);
  fill('#e8d9b0');
  g.beginPath();
  g.roundRect(-6.5, -7, 13, 15, 2.5);
  g.fill();
  g.stroke();
  fill('#c2513f'); // the label
  g.fillRect(-5.8, -1, 11.6, 4.5);
  fill('#6d4a26'); // the open end
  g.fillRect(-5, -7, 10, 2.6);
  fill('#a66f38');
  for (let bit = 0; bit < 9; bit++) {
    const fallen = (clock * 2.6 + bit / 9) % 1;
    g.beginPath();
    g.arc(Math.sin(bit * 5.1) * (3 + 2 * fallen), -7 - 9 * fallen, 1.7, 0, 7);
    g.fill();
  }
  g.restore();
}

/**
 * Draws someone from above, with their shadow and their name.
 * @param {CanvasRenderingContext2D} g already in map px
 * @param {{ x: number, y: number, facing: number, name?: string, motion?: PersonMotion }} at they stand still without a motion
 * @param {FromAbove} look
 * @param {Layer[]} layers what the simulator laid over the map: rain and the dark
 * @param {boolean} chosen
 */
export function drawFromAbove(g, { x, y, facing, name, motion = STANDING }, look, layers, chosen) {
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
  if (name) {
    g.font = '600 13px Inter,system-ui,sans-serif'; // like the other words on the map
    g.textAlign = 'center';
    g.fillStyle = throughLayers('#ffffff', layers);
    // below them while they work on something above them, so as not to cover it
    const isBelow = (motion.act?.much ?? 0) > 0.5 && Math.sin(facing) < -0.4;
    g.fillText(name, 0, (chosen ? 19 : 13) * (isBelow ? 1 : -1) + (isBelow ? 10 : 0));
  }
  g.scale(PERSON_SIZE, PERSON_SIZE);
  g.fillStyle = 'rgba(0,0,0,.35)';
  g.beginPath();
  g.ellipse(3, 4, 15, 10, 0, 0, 7);
  g.fill();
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
  const heavy = Math.max(0, look.full),
    { cheek, jaw, crown, chinY } = look.face,
    // the head is as broad and as long as in the portrait, compared to an average one
    broad = cheek / 25,
    long = clamp((chinY - crown) / 58, 0.85, 1.2),
    onHead = (/** @type {number[][]} */ ellipses) =>
      ellipses.map(([cx, cy, rx, ry]) => [cx * broad, cy * long, rx * broad, ry * long]);
  const shoulders = 14 + (look.shoulders - 34) * 0.12 + heavy * 1.1,
    ink = throughLayers('#14110e', layers),
    { gait, pour, act } = motion,
    much = act?.much ?? 0,
    kneel = act ? act.kneel * much : 0,
    swing = Math.sin(2 * Math.PI * motion.step) * gait,
    limb = (
      /** @type {[number, number]} */ from,
      /** @type {[number, number]} */ to,
      /** @type {number} */ width,
      /** @type {string} */ color,
    ) => {
      g.lineCap = 'round';
      g.beginPath();
      g.moveTo(...from);
      g.lineTo(...to);
      g.lineWidth = width + 2.6;
      g.strokeStyle = ink;
      g.stroke();
      g.lineWidth = width;
      g.strokeStyle = throughLayers(color, layers);
      g.stroke();
      g.lineWidth = 1.3;
      g.strokeStyle = ink;
    };
  // The legs reach ahead and behind in turn, and each arm goes with the other leg. To
  // pour food, both hands reach out ahead.
  if (gait)
    for (const side of [-1, 1]) {
      const foot = -FOOT_REACH * swing * side;
      limb([side * 4.8, 0], [side * 4.8, foot * 0.8], 6, '#3d4654');
      shape('#2b2523', [[side * 4.8, foot - 1.5 * gait, 3, 4.2]]);
    }
  // kneeling: the knees show ahead and the feet behind
  if (kneel)
    for (const side of [-1, 1]) {
      limb([side * 6, 2 + 5 * kneel], [side * 6, 2 - 9 * kneel], 6.4, '#3d4654');
      shape('#2b2523', [[side * 5.5, 3 + 7 * kneel, 2.8, 3.6]]);
    }
  if (act?.tool && much) {
    g.save();
    g.globalAlpha *= Math.min(1, much * 1.5);
    act.tool(g, {
      ...{ limb, shape },
      tint: color => throughLayers(color, layers),
      dark: (layers.at(-1)?.[3] ?? 0) * 2, // the dark is the last layer, and at most 0.5
    });
    g.restore();
    g.lineWidth = 1.3;
    g.strokeStyle = ink;
  }
  if (gait || pour || much)
    for (const side of [-1, 1]) {
      const between = (/** @type {number} */ walking, /** @type {number} */ pouring) =>
          walking + (pouring - walking) * pour,
        /** @type {[number, number]} */
        hand = [side * between(shoulders - 2.2, 4.5), between(7.5 * swing * side, -13)];
      if (act) {
        const [x, y] = act.hands[side < 0 ? 0 : 1];
        hand[0] += (x - hand[0]) * much;
        hand[1] += (y - hand[1]) * much;
      }
      limb([side * (shoulders - 3.5), -2 * swing * side], hand, 4.4, look.clothes);
      shape(look.skin, [[...hand, 2.5, 2.5]]);
    }
  g.lineWidth = 1.4;
  g.save();
  g.rotate(0.14 * swing);
  shape(look.clothes, [[0, 0, shoulders, 8 + heavy * 2]]);
  g.restore();
  if (pour) drawFoodBag(g, motion, layers);
  g.translate(0, -3 * pour - (act ? act.lean * much : 0)); // they lean over to look
  const { back = [], top } = FROM_ABOVE[look.style];
  g.lineWidth = 1;
  if (look.collar === 'hood') shape(mix(look.clothes, '#000000', 0.16), [[0, 5.5, 6.5, 4]]);
  if (back.length) shape(look.hair, onHead(back));
  shape(look.skin, [
    [-5.9 * broad, 1, 1 + look.ears.out * 0.2, 1.8],
    [5.9 * broad, 1, 1 + look.ears.out * 0.2, 1.8],
  ]);
  // a beard and the nose stick out ahead
  const chin = -4.2 * long;
  if (['shortBeard', 'fullBeard', 'chinBeard', 'goatee'].includes(look.beard))
    shape(look.beardColor, [
      [
        0,
        chin,
        look.beard === 'goatee' ? 2.6 : (4.4 * jaw) / 20,
        look.beard === 'fullBeard' ? 4 : 2.8,
      ],
    ]);
  shape(look.skin, [[0, 1, 6 * broad, 6 * long]]);
  g.lineWidth = 0.7;
  shape(look.skin, [[0, 1 - 5.9 * long, 0.7 + look.nose.width * 0.12, 1.3]]);
  if (look.glasses) {
    g.lineWidth = 1.2;
    g.beginPath();
    g.moveTo(-5 * broad, 1 - 3.6 * long);
    g.quadraticCurveTo(0, 1 - 5.6 * long, 5 * broad, 1 - 3.6 * long);
    g.stroke();
  }
  g.lineWidth = 0.8;
  if (top.length) shape(look.hair, onHead(top));
  g.restore();
}
