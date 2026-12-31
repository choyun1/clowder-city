// Draws the sample portraits for docs/design/names-and-portraits.md. This is a
// sketch to look at, not game code: nothing in src/ uses it. The short name
// table and every chance and range in it are guesses.
//   node tools/portrait-sketch.mjs    writes docs/design/portraits/*.png
import { chromium } from 'playwright';
import { coatOf } from '../vendor/cat-colony-sim/src/sim/genetics.js';
import { makeLook, faceOf } from '../src/people-looks.js';
import { portrait } from '../src/portrait.js';

const OUT = new URL('../docs/design/portraits/', import.meta.url).pathname,
  INK = '#2b1d2e';

function randomFrom(seed) {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// ---------- people ----------
const SKIN = [
    ...['#f8dcc6', '#f0c9a8', '#e4b48c', '#d49e72', '#c0875a'],
    ...['#a87148', '#8d5a38', '#74472b', '#5c3822', '#482b1b'],
  ],
  BLACK = ['#1f191b', '#2a2023', '#33241f'],
  BROWN = ['#2a2023', '#4a3022', '#6b4327'],
  LIGHT = ['#7a4a28', '#a8713a', '#d3aa5c', '#9c4326', '#4a3022'],
  GRAY = ['#8f8c90', '#b5b2b4', '#dcd9d6'],
  CLOTHES = [
    ...['#e2703a', '#3f78c4', '#c9405e', '#e9b83b'],
    ...['#8557b8', '#38a7ad', '#e58bb0', '#f1ece2'],
  ];
// skin: first and last tone. hair: colors before gray. texture: chance of
// straight, wavy, and coily hair. women and men: names for people over 50, then
// names for people under 50, then names for any age.
const BACKGROUNDS = [
  {
    skin: [3, 9],
    hair: BLACK,
    texture: [0, 0.15, 0.85],
    eyes: ['#3a2418', '#4c2f1c'],
    women: ['Gloria Brenda Laverne', 'Jasmine Imani Tanisha', 'Monique Simone Naomi'],
    men: ['Clarence Curtis Vernon', 'Jamal Darnell Malik', 'Marcus Terrence Isaac'],
  },
  {
    skin: [5, 9],
    hair: BLACK,
    texture: [0, 0.05, 0.95],
    eyes: ['#3a2418'],
    women: ['', 'Zuri', 'Ngozi Fatou Ifeoma Esi Yetunde'],
    men: ['', '', 'Kofi Kwame Chidi Emeka Mamadou'],
  },
  {
    skin: [0, 3],
    hair: LIGHT,
    texture: [0.5, 0.45, 0.05],
    eyes: ['#5b86a8', '#6f8a4e', '#6b4a2c', '#7d95a3'],
    women: ['Maureen Sharon Barb Eileen', 'Freya Siobhán Heidi', 'Alice Fiona Ingrid Bridget'],
    men: ['Howard Clive Gunnar', 'Noah Arlo Theo', 'Erik Neil Vincent Gareth'],
  },
  {
    skin: [0, 4],
    hair: [...BROWN, '#a8713a'],
    texture: [0.6, 0.38, 0.02],
    eyes: ['#5b86a8', '#6b4a2c', '#7a8460'],
    women: ['Ludmila Svetlana', 'Oksana Dominika', 'Marta Petra Olga Eleni'],
    men: ['Boris Bogdan', 'Pavel', 'Ivan Andrzej Zoltán Giorgos'],
  },
  {
    skin: [1, 7],
    hair: BROWN,
    texture: [0.4, 0.45, 0.15],
    eyes: ['#4c2f1c', '#6b4a2c', '#3a2418'],
    women: ['Dolores Consuelo Irma', 'Ximena Camila', 'Lucía Carmen Ana Pilar'],
    men: ['Osvaldo Ricardo', 'Mateo Santiago', 'Luis Jorge Rafael Javier'],
  },
  {
    skin: [1, 6],
    hair: BLACK,
    texture: [0.3, 0.55, 0.15],
    eyes: ['#4c2f1c', '#3a2418', '#7a6a3c'],
    women: ['Nasrin', 'Yasmin Elif', 'Leila Rania Mariam Parisa'],
    men: ['Hussein', 'Tariq', 'Omar Reza Khalid Mehmet Yusuf'],
  },
  {
    skin: [3, 8],
    hair: BLACK,
    texture: [0.55, 0.43, 0.02],
    eyes: ['#3a2418', '#4c2f1c'],
    women: ['Geeta Indira', 'Priya', 'Kavita Sunita Deepa Asha'],
    men: ['Rajesh', 'Rohan Arjun Nikhil', 'Sanjay Vikram Dev'],
  },
  {
    skin: [0, 4],
    hair: BLACK,
    texture: [0.88, 0.12, 0],
    eyes: ['#2f1e16', '#3a2418'],
    women: ['Fumiko Keiko', 'Hana Eun-ji Yuki', 'Mei Linh Xiu'],
    men: ['Hiroshi Tadashi', 'Haruto Min-jun', 'Wei Kenji Duc Thanh'],
  },
];
const STYLES = {
  woman: {
    straight: ['long', 'bob', 'ponytail', 'bun', 'pixie'],
    wavy: ['waves', 'waves', 'bob', 'bun', 'pixie'],
    coily: ['afro', 'puff', 'braids', 'closeCrop', 'bun'],
  },
  man: {
    straight: ['sidePart', 'closeCrop', 'swept', 'swept'],
    wavy: ['sidePart', 'curls', 'swept', 'closeCrop'],
    coily: ['closeCrop', 'closeCrop', 'shortAfro', 'locs'],
  },
};

function makePerson(random, { background, gender, age, worn = [] }) {
  const pick = list => list[Math.floor(random() * list.length)],
    between = (low, high) => low + random() * (high - low),
    words = text => text.split(' ').filter(Boolean),
    from = background ?? pick(BACKGROUNDS),
    is = gender ?? (random() < 0.5 ? 'woman' : 'man'),
    [older, younger, any] = from[is === 'woman' ? 'women' : 'men'].map(words),
    chance = random(),
    texture =
      chance < from.texture[0]
        ? 'straight'
        : chance < from.texture[0] + from.texture[1]
          ? 'wavy'
          : 'coily',
    gray = random() < Math.max(0, Math.min(1, (age - 40) / 30)),
    free = CLOTHES.filter(color => !worn.includes(color));
  let style = pick(STYLES[is][texture]);
  if (is === 'man' && random() < (age - 30) / 90) style = pick(['balding', 'bald']);
  return {
    name: pick([...any, ...(age >= 50 ? older : younger)]),
    age,
    gender: is,
    skin: SKIN[Math.round(between(...from.skin))],
    hair: pick(gray ? GRAY : from.hair),
    style,
    beard:
      is === 'man'
        ? pick(['none', 'none', 'none', 'stubble', 'mustache', 'beard', 'goatee'])
        : 'none',
    iris: pick(from.eyes),
    // the shapes below come from the same ranges for everybody
    width: between(22.5, 26.5),
    jaw: is === 'man' ? between(16, 21) : between(12, 17),
    chin: between(73, 77.5),
    eye: { height: between(3.5, 4.8), tilt: between(-0.9, 1.2), apart: between(10.3, 12) },
    brow: { lift: between(-1, 1.4), weight: is === 'man' ? between(2, 3) : between(1.3, 2.2) },
    nose: pick([0, 1, 2, 3]),
    mouth: pick([0, 1, 2, 3]),
    lashes: is === 'woman' && random() < 0.75,
    earrings: random() < (is === 'woman' ? 0.4 : 0.06),
    freckles: random() < 0.12,
    glasses: random() < 0.15 + age / 150 ? pick(['round', 'square']) : null,
    collar: pick(['crew', 'v', 'shirt', 'hood']),
    clothes: pick(free.length ? free : CLOTHES),
  };
}

// Hair for a head that is 50 wide. Behind goes under the face, front over it.
const SLICK = 'M24.500 47C20 11 80 11 75.500 47 73 35 65 28 50 27 35 28 27 35 24.500 47z';
const HAIR = {
  sidePart: {
    front:
      'M24 48C20 15 44 11 57 13 75 14 80 30 76 48 74.500 41 73 36 70 32 58 35 45 33 37 27 33 33 27 39 24 48z',
  },
  closeCrop: {
    front: 'M24 45C19 10 81 10 76 45 74 35 71 31 65 29 55 27 45 27 35 29 29 31 26 35 24 45z',
  },
  swept: {
    front:
      'M24 47C17 18 34 8 52 10 68 8 82 20 76 47 75 39 73 35 70 31 62 31 56 29 52 26 46 31 36 33 30 32 26 38 25 42 24 47z',
  },
  curls: {
    front:
      'M23 46C15 38 18 28 25 26 24 16 35 12 41 15 46 8 57 8 61 14 69 11 78 18 76 26 84 30 83 40 77 46 76 38 72 36 69 32 63 36 58 32 54 31 48 35 42 34 38 30 33 36 26 37 23 46z',
  },
  shortAfro: {
    behind: '<ellipse cx="50" cy="34" rx="30" ry="24"/>',
    front: 'M24 45C18 12 82 12 76 45 74 34 66 29 50 29 34 29 26 34 24 45z',
  },
  afro: {
    behind: '<ellipse cx="50" cy="40" rx="38" ry="34"/>',
    front: 'M23 48C14 10 86 10 77 48 75 36 66 30 50 30 34 30 25 36 23 48z',
  },
  puff: { behind: '<ellipse cx="50" cy="13" rx="18" ry="13"/>', front: SLICK },
  bun: { behind: '<circle cx="50" cy="12" r="9.500"/>', front: SLICK },
  ponytail: {
    behind:
      '<path d="M58 14C86 6 97 34 88 58 86 68 88 74 91 80 78 80 73 68 76 56 79 42 76 30 62 26z"/>',
    front: SLICK,
  },
  braids: {
    behind:
      '<g fill="none" stroke-width="6.500" stroke-linecap="round" stroke-dasharray="3 5.500">' +
      [22, 28, 72, 78].map(x => `<path d="M${x} 36V86"/>`).join('') +
      '</g><path d="M21 48C16 8 84 8 79 48V66H21z"/>',
    front: SLICK,
    lines: 'M50 13v13M40 14l-2 14M60 14l2 14M31 20l-2 14M69 20l2 14',
  },
  locs: {
    behind:
      '<path d="M22 46C16 6 84 6 78 46V60H22z"/><g fill="none" stroke-width="6" stroke-linecap="round">' +
      [21, 27, 73, 79].map((x, i) => `<path d="M${x} 36V${[60, 66, 65, 61][i]}"/>`).join('') +
      '</g>',
    front:
      'M23 48C17 10 83 10 77 48 75 40 73 36 70 34 66 33 63 31 60 29 54 31 46 31 40 29 37 31 34 33 30 34 27 36 25 40 23 48z',
  },
  bob: {
    behind: '<path d="M21 44C14 7 86 7 79 44L81 66C76 71 68 71 65 67H35C32 71 24 71 19 66z"/>',
    front:
      'M23.500 50C19 10 81 10 76.500 50 75 42 73 37 71 33 60 37 40 37 29 33 27 37 25 42 23.500 50z',
  },
  long: {
    behind: '<path d="M21 44C14 5 86 5 79 44L82 88C74 92 66 90 64 80H36C34 90 26 92 18 88z"/>',
    front: 'M23.500 54C18 9 82 9 76.500 54 74 39 63 34 52 21 40 34 26 39 23.500 54z',
  },
  waves: {
    behind:
      '<path d="M21 42C14 6 86 6 79 42 86 50 80 56 84 64 88 74 82 84 76 84 68 84 66 78 64 74H36C34 78 32 84 24 84 18 84 12 74 16 64 20 56 14 50 21 42z"/>',
    front:
      'M23 53C15 30 24 11 44 12 66 7 86 20 77 53 76 42 71 39 68 33 58 36 46 32 40 23 38 34 25 37 23 53z',
  },
  pixie: {
    front:
      'M24 49C18 14 46 7 60 12 76 15 80 32 76 49 74.500 42 72 37 69 32 60 39 42 39 32 31 28 36 26 42 24 49z',
  },
  balding: {
    front:
      'M24.500 52C19 44 20 34 26 30 30 31 29 43 27 52zM75.500 52C81 44 80 34 74 30 70 31 71 43 73 52z',
  },
  bald: { front: '' },
};

function personFace(p) {
  const { width: w, jaw, chin, skin, hair, eye, brow, age } = p,
    stretch = `transform="translate(50) scale(${(w / 25).toFixed(3)} 1) translate(-50)"`,
    { behind = '', front, lines } = HAIR[p.style],
    [left, right] = [50 - eye.apart, 50 + eye.apart],
    n = x => Number(x.toFixed(1)),
    line = (d, width, opacity = 1, color = INK) =>
      `<path d="${d}" stroke="${color}" stroke-width="${width}" stroke-opacity="${opacity}" fill="none" stroke-linecap="round"/>`,
    head = `M50 20C${n(50 + w * 0.8)} 20 ${n(50 + w)} 33 ${n(50 + w)} 47 ${n(50 + w)} 60 ${n(50 + jaw)} ${n(chin - 5)} ${n(50 + jaw * 0.45)} ${n(chin)}Q50 ${n(chin + 2.5)} ${n(50 - jaw * 0.45)} ${n(chin)}C${n(50 - jaw)} ${n(chin - 5)} ${n(50 - w)} 60 ${n(50 - w)} 47 ${n(50 - w)} 33 ${n(50 - w * 0.8)} 20 50 20z`,
    h = eye.height - (age > 55 ? 0.4 : 0);

  const eyeAt = (x, side) => {
    const out = x + side * 6.2,
      inner = x - side * 6,
      y = 49,
      lid = `M${n(inner)} ${n(y + 0.8)}C${n(x - side * 3)} ${n(y - h - 0.6)} ${n(x + side * 3.5)} ${n(y - h - 0.8)} ${n(out)} ${n(y - eye.tilt)}`;
    return (
      `<path d="${lid}C${n(x + side * 3)} ${n(y + h)} ${n(x - side * 3)} ${n(y + h)} ${n(inner)} ${n(y + 0.8)}z" fill="#fffdf9"/>` +
      `<circle cx="${n(x)}" cy="${n(y - 0.2)}" r="3.300" fill="${p.iris}"/><circle cx="${n(x)}" cy="${n(y - 0.2)}" r="1.700" fill="#120c10"/><circle cx="${n(x + 1.1)}" cy="${n(y - 1.5)}" r="0.950" fill="#fff"/>` +
      line(lid, p.lashes ? 2 : 1.6) +
      (p.lashes ? line(`M${n(out)} ${n(y - eye.tilt)}l${side * 2} -1.600`, 1.5) : '') +
      line(
        `M${n(x - side * 5.5)} ${n(41.5 - brow.lift)}Q${n(x + side * 1.5)} ${n(37.5 - brow.lift)} ${n(x + side * 7)} ${n(41.3 - brow.lift * 0.5)}`,
        n(brow.weight),
        0.9,
        p.style === 'bald' ? INK : hair,
      )
    );
  };
  const nose = [
      'M50.500 51C48 56 46.500 59 48.500 60.500 50 61.200 51.500 61 52.500 60.500',
      'M46.500 59.500C47.500 61.500 49 61 50 61.500 51 61 52.500 61.500 53.500 59.500',
      'M49.500 50C48.500 54 47 57 46 59 46.500 61.500 50 61.500 52.500 60.500',
      'M45.500 58.500C45 61 48 60.500 50 61.800 52 60.500 55 61 54.500 58.500',
    ][p.nose],
    lip = p.gender === 'woman' ? 2.5 : 1.9,
    mouth = [
      line('M43 66.500C46.500 70 53.500 70 57 66.500', lip, 1, '#7c2f35'),
      '<path d="M42.500 66C47 67 53 67 57.500 66 56 72 44 72 42.500 66z" fill="#7c2f35"/><path d="M44.500 66.700C48 67.400 52 67.400 55.500 66.700L55 68.200H45z" fill="#fff"/>',
      line('M44 67.500C48 68.800 53 68.500 57 66.200', lip, 1, '#7c2f35'),
      '<path d="M43 67.200C46 65 48.500 65.200 50 66 51.500 65.200 54 65 57 67.200 54 70.800 46 70.800 43 67.200z" fill="#a8474f"/>' +
        line('M43 67.200C47 68 53 68 57 67.200', 1, 0.7),
    ][p.mouth],
    beard = {
      none: '',
      stubble: `<path d="M${n(50 - w)} 53C${n(50 - w)} 64 ${n(50 - jaw)} ${n(chin - 4)} ${n(50 - jaw * 0.4)} ${n(chin)}Q50 ${n(chin + 2.5)} ${n(50 + jaw * 0.4)} ${n(chin)}C${n(50 + jaw)} ${n(chin - 4)} ${n(50 + w)} 64 ${n(50 + w)} 53 68 60 60 62.500 50 62.500 40 62.500 32 60 ${n(50 - w)} 53z" fill="${hair}" opacity="0.150"/>`,
      mustache: `<path d="M50 62.500C45 61.500 41 64 39.500 67.500 44 66.500 47 66 50 65.500 53 66 56 66.500 60.500 67.500 59 64 55 61.500 50 62.500z" fill="${hair}"/>`,
      goatee: `<path d="M50 62.500C44 62 41 65 41.500 70 42 77 46 ${n(chin + 4)} 50 ${n(chin + 4)} 54 ${n(chin + 4)} 58 77 58.500 70 59 65 56 62 50 62.500zM43.500 67C46 65.500 54 65.500 56.500 67 56 71.500 44 71.500 43.500 67z" fill="${hair}" fill-rule="evenodd"/>`,
      beard: `<path d="M${n(50 - w - 0.5)} 49C${n(50 - w)} 66 ${n(50 - jaw - 1)} ${n(chin + 1)} ${n(50 - jaw * 0.5)} ${n(chin + 4)}Q50 ${n(chin + 7)} ${n(50 + jaw * 0.5)} ${n(chin + 4)}C${n(50 + jaw + 1)} ${n(chin + 1)} ${n(50 + w)} 66 ${n(50 + w + 0.5)} 49 72 60 62 62 50 62.300 38 62 28 60 ${n(50 - w - 0.5)} 49zM42.500 66.500C46 65 54 65 57.500 66.500 57 72 43 72 42.500 66.500z" fill="${hair}" fill-rule="evenodd"/>`,
    }[p.beard],
    wrinkles =
      (age >= 45
        ? line(
            `M${n(left - 5)} 55.500q5 2.500 9 .500M${n(right + 5)} 55.500q-5 2.500 -9 .500`,
            1,
            0.3,
          )
        : '') +
      (age >= 52 ? line('M42 60.500q-3 2.500-3.500 6M58 60.500q3 2.500 3.500 6', 1.1, 0.32) : '') +
      (age >= 60
        ? line(
            `M41 32.500q9-1.800 18 0M42.500 35.600q7.500-1.500 15 0M${n(left - 8)} 48l-3-1.500M${n(left - 8)} 50.500l-3 1M${n(right + 8)} 48l3-1.500M${n(right + 8)} 50.500l3 1`,
            1,
            0.3,
          )
        : ''),
    frame = x =>
      p.glasses === 'round'
        ? `<circle cx="${n(x)}" cy="49.500" r="8.600"/>`
        : `<rect x="${n(x - 8.8)}" y="43" width="17.600" height="13" rx="3.500"/>`,
    collar = {
      crew: line('M38 78.500C42 86 58 86 62 78.500', 2.4, 0.25),
      v: `<path d="M39 76L50 92 61 76z" fill="${skin}"/>` + line('M39 77L50 92 61 77', 2, 0.25),
      shirt: `<path d="M40 75L50 85 40 93 33 79zM60 75L50 85 60 93 67 79z" fill="#fff" fill-opacity="0.550"/>`,
      hood: `<path d="M30 79C32 92 68 92 70 79 66 74 62 76 60 77 58 86 42 86 40 77 38 76 34 74 30 79z" fill="#000" fill-opacity="0.160"/>`,
    }[p.collar];
  return `<svg class="face" viewBox="0 0 100 100" aria-hidden="true"><g fill="${hair}" stroke="none" ${stretch}>${behind.replaceAll('fill="none"', `fill="none" stroke="${hair}"`)}</g><path d="M41 64H59V79C59 88 41 88 41 79z" fill="${skin}"/><path d="M41 ${n(chin - 3)}C46 ${n(chin + 5)} 54 ${n(chin + 5)} 59 ${n(chin - 3)}V${n(chin + 1)}C54 ${n(chin + 8)} 46 ${n(chin + 8)} 41 ${n(chin + 1)}z" fill="${INK}" fill-opacity="0.200"/><path d="M10 101C12 84 26 79 40 77 43 86 57 86 60 77 74 79 88 84 90 101z" fill="${p.clothes}"/>${collar}<ellipse cx="${n(50 - w)}" cy="51" rx="3.500" ry="5.500" fill="${skin}"/><ellipse cx="${n(50 + w)}" cy="51" rx="3.500" ry="5.500" fill="${skin}"/><path d="${head}" fill="${skin}"/><ellipse cx="${left - 3}" cy="59" rx="4.500" ry="3" fill="#d9524e" opacity="0.130"/><ellipse cx="${right + 3}" cy="59" rx="4.500" ry="3" fill="#d9524e" opacity="0.130"/>${p.freckles ? `<g fill="#8a4b2a" opacity="0.450">${[-14, -11, -8.5, 8.5, 11, 14].map((x, i) => `<circle cx="${50 + x}" cy="${57 + (i % 2) * 2}" r="0.800"/>`).join('')}</g>` : ''}${wrinkles}${beard}${mouth}${line(nose, 1.7, 0.55)}${eyeAt(left, -1)}${eyeAt(right, 1)}<g ${stretch}>${front ? `<path d="${front}" fill="${hair}"/>` : ''}${lines ? line(lines, 1.2, 0.6, '#000') : ''}</g>${p.earrings ? `<circle cx="${n(50 - w - 0.5)}" cy="58" r="1.800" fill="#e9b83b"/><circle cx="${n(50 + w + 0.5)}" cy="58" r="1.800" fill="#e9b83b"/>` : ''}${p.glasses ? `<g fill="#fff" fill-opacity="0.140" stroke="${INK}" stroke-width="1.900">${frame(left)}${frame(right)}<path d="M${n(left + 8.6)} 48.500Q50 46.500 ${n(right - 8.6)} 48.500" fill="none"/></g>` : ''}</svg>`;
}

// ---------- cats ----------
const CAT_EYES = ['#a9bf4a', '#7fae5e', '#e0bb3f', '#d98b2b', '#c9a94a'];
function makeCatLook(random, { coat, female, neutered, stage }) {
  const pick = list => list[Math.floor(random() * list.length)],
    between = (low, high) => low + random() * (high - low),
    isTom = !female && !neutered && stage !== 'kitten';
  return {
    coat,
    stage,
    neutered,
    iris:
      stage === 'kitten'
        ? '#7fb0d0'
        : coat.white === 2 && random() < 0.2
          ? '#7fb6dc'
          : pick(CAT_EYES),
    // The head keeps its own width for life. A grown tom that is not neutered
    // has full cheeks, and a kitten a small head.
    wide: between(0.94, 1.02) * (isTom ? 1.08 : stage === 'kitten' ? 0.9 : 1),
    tall: stage === 'kitten' ? 0.9 : between(0.95, 1.04),
    ears: between(-3, 3),
    eye: {
      size: stage === 'kitten' ? between(1.22, 1.32) : between(1.02, 1.16),
      tilt: between(0, 9),
      pupil: between(2, 4.6),
      lid: random() < 0.3 && stage !== 'kitten',
    },
    marks: Math.floor(random() * 4),
    flip: random() < 0.5,
    nose: pick(['#d9807a', '#c56a68', coat.white || coat.base > '#c' ? '#e79a94' : '#4a3338']),
    fluffy: random() < 0.25,
  };
}

function catFace(c) {
  const { coat, wide, tall, eye, marks, stage } = c,
    n = x => Number(x.toFixed(1)),
    mostlyWhite = coat.white === 2,
    furWhite = '#f7f2ea',
    dark = coat.base === '#2b2623',
    line = (d, width, color = INK, opacity = 1) =>
      `<path d="${d}" stroke="${color}" stroke-width="${width}" stroke-opacity="${opacity}" fill="none" stroke-linecap="round"/>`;
  const stripes = !coat.stripe
    ? ''
    : coat.mack
      ? line(
          [
            'M50 25v12M43 26l2 11M57 26l-2 11M36 29l3 7M64 29l-3 7',
            'M50 25v7M36 38l3-8 5.500 9L50 33l5.500 6 5.500-9 3 8',
            'M46 25v14M54 25v14M38 28l2.500 8M62 28l-2.500 8',
            'M50 25v16M42 26c0 6 3 7 3 12M58 26c0 6-3 7-3 12M34 31l4 5M66 31l-4 5',
          ][marks] +
            'M16 56l11 2.500M84 56l-11 2.500M17 64l11 .500M83 64l-11 .500M20 72l10-2M80 72l-10-2',
          2.8,
          coat.stripe,
        )
      : line('M39 37C38 29 43 28 45 34L50 40 55 34C57 28 62 29 61 37', 4.2, coat.stripe) +
        line('M16 58C23 57 27 62 24 69M84 58C77 57 73 62 76 69', 4.5, coat.stripe);
  const patches = coat.patch
    ? [
        'M50 23C70 23 86 36 86 55 78 62 66 56 62 46 59 38 52 34 50 23zM17 66C24 64 32 70 34 82 26 80 19 74 17 66z',
        'M50 23C30 23 14 38 14 57 15 70 28 82 50 88z',
        'M30 30C36 26 44 24 50 24 50 34 42 44 30 44zM84 62C80 74 72 82 62 86 60 76 70 64 84 62zM60 27C66 28 70 31 73 34L64 41z',
        'M50 50C62 40 78 42 85 50 86 68 74 82 58 87 52 76 46 62 50 50zM17 46C20 38 26 32 32 29L36 40z',
      ][marks]
    : '';
  const whites = [
      'M50 40C53 52 61 58 67 66 70 80 62 88.500 50 88.500 38 88.500 30 80 33 66 39 58 47 52 50 40z',
      'M50 58C60 58 67 66 65 76 62 86 57 88.500 50 88.500 43 88.500 38 86 35 76 33 66 40 58 50 58z',
      'M47 24C48 40 46 50 34 62 26 74 36 88.500 50 88.500 64 88.500 74 74 66 62 54 50 53 40 54 24z',
      'M50 50C58 54 76 58 82 68 76 82 64 88.500 50 88.500 40 88.500 34 80 36 70 38 60 44 52 50 50z',
    ][marks],
    // on a mostly white cat, the coat's own color is left on top of the head
    faceWhite = [
      'M50 34C54 50 70 60 85 60 83 78 68 89 50 89 32 89 17 78 15 60 30 60 46 50 50 34z',
      'M14 56C14 38 28 23 44 23 52 40 62 56 85 62 82 79 67 89 50 89 30 89 14 76 14 56z',
      'M36 25C44 23 56 23 64 25 60 44 74 56 86 54 87 76 70 89 50 89 30 89 13 76 14 54 26 56 40 44 36 25z',
      'M22 38C32 44 60 46 85 48 88 74 70 89 50 89 30 89 12 76 14 54 15 47 18 42 22 38z',
    ][marks];
  const coatOver =
    `<ellipse cx="50" cy="56" rx="36" ry="33" fill="${coat.base}"/>` +
    (c.fluffy
      ? `<path d="M15 54Q14 64 7 69 13 70 16 69 15 76 11 80 18 80 22 77 22 83 20 88 28 87 34 82zM85 54Q86 64 93 69 87 70 84 69 85 76 89 80 82 80 78 77 78 83 80 88 72 87 66 82z" fill="${mostlyWhite ? furWhite : coat.base}"/>`
      : '') +
    (patches ? `<path d="${patches}" fill="${coat.patch}"/>` : '') +
    stripes +
    (coat.white ? `<path d="${mostlyWhite ? faceWhite : whites}" fill="${furWhite}"/>` : '');
  const earColor = side => (coat.patch && side < 0 === (marks === 1) ? coat.patch : coat.base),
    ear = side => {
      const x = v => n(50 + side * v * wide),
        out = 36 + c.ears,
        tip = 9 + Math.abs(c.ears) - (stage === 'kitten' ? 1 : 0),
        // the ear on the right of the picture is the cat's left
        isCut = c.neutered && side > 0;
      return isCut
        ? `<path d="M${x(34)} 48L${x(out - 1)} ${n(tip + 11)} ${x(out - 9)} ${n(tip + 8.5)} ${x(9)} 27z" fill="${earColor(side)}"/><path d="M${x(29)} 34L${x(out - 4.5)} ${n(tip + 13.5)} ${x(out - 8)} ${n(tip + 12.5)} ${x(18)} 28z" fill="#e8a7a0"/>`
        : `<path d="M${x(34)} 48L${x(out + 0.5)} ${n(tip + 3)}Q${x(out)} ${n(tip)} ${x(out - 3)} ${n(tip + 2)}L${x(9)} 27z" fill="${earColor(side)}"/><path d="M${x(29.5)} 34L${x(out - 3.5)} ${n(tip + 8)} ${x(18)} 28z" fill="#e8a7a0"/>`;
    };
  const eyeAt = side => {
    const x = 50 + side * 15.5 * wide,
      y = stage === 'kitten' ? 57 : 54,
      rim = dark || coat.base === '#7a5f45' ? '#0f0b0d' : INK;
    return (
      `<g transform="translate(${n(x)} ${y}) rotate(${n(-side * eye.tilt)}) scale(${n(eye.size * 10) / 10})">` +
      `<path d="M-8.500 1C-5-7.500 5-7.500 8.500-.500 5 7.500-5 7.500-8.500 1z" fill="${c.iris}" stroke="${rim}" stroke-width="1.800"/>` +
      `<path d="M-6 3.500C-3 6 3 6 6 3.200 3 4.600-3 4.600-6 3.500z" fill="#fff" opacity="0.300"/>` +
      `<ellipse rx="${n(stage === 'kitten' ? eye.pupil + 0.6 : eye.pupil)}" ry="5.200" fill="#120c10"/><circle cx="2" cy="-2.400" r="1.600" fill="#fff"/>` +
      (eye.lid
        ? `<path d="M-9 0C-5.500-8.500 5.500-8.500 9-.500 5-3.800-5-3.800-9 0z" fill="${rim}"/>`
        : '') +
      '</g>'
    );
  };
  const muzzleDark = dark && !coat.white,
    ink = muzzleDark ? '#0f0b0d' : INK,
    whisker = dark && coat.white !== 2 ? '#d8d2cc' : '#fff';
  return `<svg viewBox="0 0 100 100" aria-hidden="true">${ear(-1)}${ear(1)}<g transform="translate(${c.flip ? 100 : 0}) scale(${c.flip ? -1 : 1} 1) translate(50 56) scale(${n(wide * 100) / 100} ${n(tall * 100) / 100}) translate(-50 -56)">${coatOver}</g>${!coat.white ? `<ellipse cx="50" cy="73" rx="14" ry="9.500" fill="#fff" opacity="${stage === 'old' ? 0.5 : muzzleDark ? 0.08 : 0.2}"/>` : ''}${stage === 'old' ? '<path d="M30 45q5-4 10-1M70 45q-5-4-10-1" stroke="#fff" stroke-width="2.500" stroke-opacity="0.400" fill="none" stroke-linecap="round"/>' : ''}${eyeAt(-1)}${eyeAt(1)}<path d="M45.500 66C48 65 52 65 54.500 66 54 69 51.500 71 50 71 48.500 71 46 69 45.500 66z" fill="${c.nose}"/>${line('M50 71v2.500C49 77.500 44 78 41.500 75.500M50 73.500C51 77.500 56 78 58.500 75.500', 1.8, ink)}${line('M33 70L13 67M33 73.500L14 76M67 70L87 67M67 73.500L86 76', 0.9, whisker, 0.8)}</svg>`;
}

// ---------- the sheets ----------
const page = (title, body, width) => `<!doctype html><meta charset="utf-8"><style>
body{margin:0;padding:22px 26px;width:${width}px;background:#fff;color:#3a2140;font:15px/1.3 system-ui,"Nunito",sans-serif}
h1{font-size:21px;margin:0 0 14px}h2{font-size:16px;margin:18px 0 8px}
.row{display:grid;grid-template-columns:repeat(8,1fr);gap:12px}
figure{margin:0;text-align:center}figure svg{width:100%;border-radius:14px;background:#fbe7d8;display:block}
figcaption{margin-top:4px;font-size:13.500px;line-height:1.25}.small{display:flex;gap:8px}.small svg{width:34px;border-radius:9px;background:#fbe7d8}
.cats svg{width:26px;border-radius:7px}
</style><h1>${title}</h1>${body}`;
const figure = (svg, text) => `<figure>${svg}<figcaption>${text}</figcaption></figure>`,
  row = items => `<div class="row">${items.join('')}</div>`;

function peopleSheet() {
  const random = randomFrom(7),
    ages = [63, 27, 41, 34, 55, 30, 48, 58, 29, 61, 37, 52, 44, 26, 65, 33],
    old = ages.slice(0, 8).map(age => figure(faceOf(makeLook(random, age)), '')),
    people = [];
  for (const [i, age] of [...ages, ...ages.map(a => 91 - a)].entries()) {
    const used = people.map(({ name }) => name);
    let person;
    do
      person = makePerson(random, {
        background: BACKGROUNDS[i % 8],
        gender: (i + Math.floor(i / 8)) % 2 ? 'man' : 'woman',
        age,
        worn: people.slice(-5).map(({ clothes }) => clothes),
      });
    while (used.includes(person.name));
    people.push(person);
  }
  return page(
    'Sample portraits of people',
    `<h2>Today</h2>${row(old)}<h2>Proposed, with name and age</h2>${row(people.map(p => figure(personFace(p), `<b>${p.name}</b>, ${p.age}`)))}<h2>Proposed, at the smallest size the game uses</h2><div class="small">${people.slice(0, 20).map(personFace).join('')}</div>`,
    1000,
  );
}

// O orange, A tabby, D dense color, S white, T mackerel (genetics.js)
const CATS = [
  ['Midnight', { O: [0], A: [0, 0], D: [1, 1], S: [0, 0], T: [1, 1] }, false, false, 'grown'],
  ['Rusty', { O: [1], A: [0, 0], D: [1, 1], S: [0, 0], T: [0, 0] }, false, true, 'grown'],
  ['Patches', { O: [1, 0], A: [0, 0], D: [1, 1], S: [1, 0], T: [1, 1] }, true, true, 'grown'],
  ['Duke', { O: [0], A: [1, 0], D: [1, 1], S: [0, 0], T: [1, 1] }, false, false, 'grown'],
  ['Duchess', { O: [0, 0], A: [0, 0], D: [0, 0], S: [0, 0], T: [1, 1] }, true, false, 'grown'],
  ['Socks', { O: [0], A: [0, 0], D: [1, 1], S: [1, 0], T: [1, 1] }, false, true, 'grown'],
  ['Snowball', { O: [0, 0], A: [0, 0], D: [1, 1], S: [1, 1], T: [1, 1] }, true, false, 'grown'],
  ['Biscuit', { O: [1, 1], A: [0, 0], D: [0, 0], S: [1, 0], T: [1, 1] }, true, true, 'grown'],
  ['Acorn', { O: [0, 0], A: [1, 0], D: [1, 1], S: [1, 0], T: [0, 0] }, true, false, 'kitten'],
  ['Pumpkin', { O: [1], A: [0, 0], D: [1, 1], S: [1, 0], T: [1, 1] }, false, false, 'kitten'],
  ['Pepper', { O: [1, 0], A: [0, 0], D: [1, 1], S: [0, 0], T: [1, 1] }, true, false, 'kitten'],
  ['Soot', { O: [0], A: [0, 0], D: [1, 1], S: [0, 0], T: [1, 1] }, false, false, 'kitten'],
  ['Josephine', { O: [1, 0], A: [1, 0], D: [1, 1], S: [0, 0], T: [1, 1] }, true, true, 'old'],
  ['Winston', { O: [0], A: [1, 0], D: [0, 0], S: [1, 0], T: [0, 0] }, false, true, 'old'],
  ['Misty', { O: [1, 0], A: [0, 0], D: [0, 0], S: [1, 1], T: [1, 1] }, true, true, 'grown'],
  ['Kevin', { O: [1], A: [0, 0], D: [1, 1], S: [1, 1], T: [1, 1] }, false, false, 'grown'],
];
function catSheet() {
  const random = randomFrom(12),
    looks = CATS.map(([name, genes, female, neutered, stage]) => ({
      name,
      female,
      look: makeCatLook(random, { coat: coatOf(genes), female, neutered, stage }),
    })),
    same = Array.from({ length: 8 }, () =>
      makeCatLook(random, {
        coat: coatOf(CATS[3][1]),
        female: true,
        neutered: false,
        stage: 'grown',
      }),
    );
  return page(
    'Sample portraits of cats',
    `<h2>Today</h2>${row(looks.slice(0, 8).map(({ look }) => figure(portrait(look.coat), '')))}<h2>Proposed. A cut left ear means neutered, as on real street cats</h2>${row(looks.map(({ name, female, look }) => figure(catFace(look), `<b>${name}</b><br>${look.stage === 'kitten' ? 'kitten, ' : look.stage === 'old' ? 'old, ' : ''}${female ? 'female' : 'male'}${look.neutered ? ', neutered' : ''}`)))}<h2>Proposed: eight grown females with the same coat, brown mackerel tabby</h2>${row(same.map(look => figure(catFace(look), '')))}<h2>Proposed, at the smallest size the game uses: the cats above, in the same order</h2><div class="small cats">${[...looks.map(({ look }) => look), ...same].map(catFace).join('')}</div>`,
    1000,
  );
}

const browser = await chromium.launch(),
  tab = await browser.newPage({ viewport: { width: 1052, height: 600 }, deviceScaleFactor: 2 });
for (const [name, html] of [
  ['people', peopleSheet()],
  ['cats', catSheet()],
]) {
  await tab.setContent(html);
  await tab.screenshot({ path: `${OUT}${name}.png`, fullPage: true });
}
await browser.close();
