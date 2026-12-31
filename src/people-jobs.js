// @ts-check
// How people look while they work: opening a trap, cleaning a yard, burying a cat,
// checking on a cat, guarding a bowl, and playing. Also what their work does to the
// ground, such as litter and a small grave. This is only the drawing, and never changes
// the game. All poses and paces are guesses, set by eye in a moving sample that Cho
// approved (docs/design/names-and-portraits.md, section 6).
import * as colony from './colony.js';
import { PERSON_SIZE, throughLayers } from './people-looks.js';

/** @typedef {{ x: number, y: number }} Spot */

const APART = { bury: 25, check: 18, play: 18 }, // px; people are not drawn closer than this
  BESIDE_TRAP = 21, // px left of its middle, where its door is
  LITTER_AHEAD = 22, // px from someone who cleans a yard to the middle of the mess
  WOOD = '#a9804f',
  METAL = '#c9d0d4',
  EARTH = '#5f452c';

const smooth = (/** @type {number} */ x) => {
  const share = Math.max(0, Math.min(1, x));
  return share * share * (3 - 2 * share);
};
const mix = (/** @type {number} */ from, /** @type {number} */ to, /** @type {number} */ share) =>
  from + (to - from) * share;

/**
 * What someone is doing, as far as the drawing is concerned. Null if there is nothing to
 * see, as at a bowl they fill (people-walk.js) or while they wait.
 * @param {Pick<Helper, 'person' | 'doing'>} worker
 * @param {number} share how far along the last step, 0 to 1
 * @returns {JobShown | null}
 */
export function jobShown({ person, doing }, share) {
  if (!doing) return null;
  const isThere = !colony.isOnTheWay(person),
    at = colony.positionOf(person),
    show = (
      /** @type {JobShown['kind']} */ kind,
      /** @type {Spot} */ target,
      /** @type {Partial<JobShown>} */ more = {},
    ) => ({ kind, target, isThere, done: colony.partDone(person, share), ...more });
  if (doing.opens?.spot) {
    const [x, y] = doing.opens.spot;
    return show('trap', { x, y }, { stand: { x: x - BESIDE_TRAP, y } });
  }
  if (doing.buries) {
    const { x, y } = doing.buries,
      [outX, outY] = colony.placeToSee({ x, y });
    if (outX === x && outY === y) return show('bury', { x, y }, { apart: APART.bury });
    // a cat that died in a building is buried outside, beside where they stand
    const from = colony.headedFor(person),
      [graveX, graveY] = colony.placeNear([from.x, from.y], APART.bury);
    return show('bury', { x: graveX, y: graveY });
  }
  if (doing.yard) return show('yard', litterOf(person, doing.yard.neighbor));
  if (doing.cat && doing.play)
    return show('play', colony.positionOf(doing.cat), { apart: APART.play });
  if (doing.cat) return show('check', colony.positionOf(doing.cat), { apart: APART.check });
  // they look away from the bowl, to where a raccoon would come from
  if (doing.guards)
    return show('guard', { x: 2 * at.x - doing.guards.x, y: 2 * at.y - doing.guards.y });
  return null;
}
// The middle of the mess: between where they stand, or will, and the house.
/**
 * @param {Caretaker} person
 * @param {Spot} house
 * @returns {Spot}
 */
function litterOf(person, house) {
  const from = colony.headedFor(person),
    away = Math.hypot(house.x - from.x, house.y - from.y) || 1;
  return {
    x: from.x + ((house.x - from.x) / away) * LITTER_AHEAD,
    y: from.y + ((house.y - from.y) / away) * LITTER_AHEAD,
  };
}

// ---------- poses ----------
// In the units of drawFromAbove: ahead is up, and 1 is half a px on the map. "done" goes
// from 0 to 1 through the job, and "time" is the seconds they have been at it.
/** @type {Record<JobShown['kind'], (done: number, time: number, side: number) => Pose>} */
const POSES = {
  // they slide a can of food in and lift the door
  trap(done) {
    const put = smooth(done / 0.35) * (1 - smooth((done - 0.42) / 0.15)),
      lift = smooth((done - 0.5) / 0.4);
    return {
      ...{ turn: 0, kneel: 1, lean: 3 + 2 * put },
      hands: [
        [mix(-6, 3, lift), mix(-13, -15, lift)],
        [mix(5, 9, lift), mix(-13 - 9 * put, -10, lift)],
      ],
      tool: (g, { shape }) => done < 0.42 && shape('#8a939a', [[5, -16 - 9 * put, 4, 4]]),
    };
  },
  // they sweep from side to side
  yard(done, time) {
    const side = Math.sin(time * 11),
      x = 3 + side * 8.8;
    return {
      ...{ turn: side * 0.22, kneel: 0, lean: 2 },
      hands: [
        [-3 + side * 2, -8],
        [3 + side * 5, -16],
      ],
      tool(g, { limb, tint }) {
        limb([-5, -3], [x, -29], 1.8, WOOD);
        g.translate(x, -30);
        g.rotate(side * 0.35);
        g.fillStyle = tint('#d8b45a');
        g.beginPath();
        g.moveTo(-5, 0);
        g.lineTo(5, 0);
        g.lineTo(8, -7);
        g.lineTo(-8, -7);
        g.closePath();
        g.fill();
        g.stroke();
      },
    };
  },
  // they throw earth with a shovel
  bury(done, time) {
    const dig = Math.sin(time * 9),
      push = dig * 5;
    return {
      ...{ turn: 0.12 * Math.sin(time * 4.5), kneel: 0, lean: 2 + dig },
      hands: [
        [-4, -7 - push * 0.6],
        [3, -15 - push],
      ],
      tool(g, { limb, tint }) {
        limb([-6, -push], [5, -26 - push], 1.8, WOOD);
        g.translate(6, -29 - push);
        g.rotate(0.4);
        g.fillStyle = tint(METAL);
        g.beginPath();
        g.moveTo(-4.5, 4);
        g.lineTo(4.5, 4);
        g.lineTo(4, -4);
        g.quadraticCurveTo(0, -9, -4, -4);
        g.closePath();
        g.fill();
        g.stroke();
        g.fillStyle = tint(EARTH);
        const clear = g.globalAlpha;
        for (let clod = 0; clod < 5; clod++) {
          const flown = (time * 1.45 + clod / 5) % 1;
          g.globalAlpha = clear * (1 - flown);
          g.beginPath();
          g.arc(Math.sin(clod * 4) * 6 * flown, -6 - 13 * flown, 1.8, 0, 7);
          g.fill();
        }
      },
    };
  },
  // they hold out a hand to the cat
  check: (done, time) => ({
    ...{ turn: 0, kneel: 1, lean: 4, tool: null },
    hands: [
      [-7, -9],
      [3, -20 + Math.sin(time * 5)],
    ],
  }),
  // they look around with a flashlight
  guard: (done, time) => ({
    ...{ turn: Math.sin(time * 2.4) * 0.95, kneel: 0, lean: 0 },
    hands: [
      [-10, -3],
      [6, -13],
    ],
    tool(g, { limb, dark }) {
      if (dark > 0) {
        const beam = g.createRadialGradient(6, -20, 2, 6, -20, 95);
        beam.addColorStop(0, `rgba(255,240,180,${(0.75 * dark).toFixed(2)})`);
        beam.addColorStop(1, 'rgba(255,240,180,0)');
        g.fillStyle = beam;
        g.beginPath();
        g.moveTo(5, -18);
        g.lineTo(-28, -110);
        g.lineTo(40, -110);
        g.lineTo(7, -18);
        g.closePath();
        g.fill();
      }
      limb([6, -12], [6, -19], 3, '#2f3a40');
    },
  }),
  // they swing a wand to the side the toy is on
  play: (done, time, side) => ({
    ...{ turn: 0, kneel: 1, lean: 1 },
    hands: [
      [-7, -8],
      [5 + side * 3, -14],
    ],
    tool: (g, { limb }) => limb([5 + side * 3, -13], wandTip(side), 1.2, WOOD),
  }),
};
const wandTip = (/** @type {number} */ side) =>
  /** @type {[number, number]} */ ([4 + side * 8, -21]);
/**
 * @param {JobShown['kind']} kind
 * @param {number} done
 * @param {number} time
 * @param {number} [side] of the toy: -1 for left and 1 for right
 */
export const poseFor = (kind, done, time, side = 0) => POSES[kind](done, time, side);

// ---------- the toy ----------
/**
 * The toy on its string, from the tip of the wand to where the cat runs.
 * @param {CanvasRenderingContext2D} g
 * @param {Spot & { facing: number, motion: PersonMotion }} person as they are drawn
 * @param {Layer[]} layers
 */
export function drawToy(g, { x, y, facing, motion }, layers) {
  const { much = 0, side = 0, toy = null, time = 0 } = motion.act ?? {};
  if (!toy) return;
  const [right, back] = wandTip(side),
    [cos, sin] = [Math.cos(facing), Math.sin(facing)],
    tipX = x + PERSON_SIZE * (-back * cos - right * sin),
    tipY = y + PERSON_SIZE * (-back * sin + right * cos);
  g.save();
  g.globalAlpha = much;
  g.strokeStyle = throughLayers('#f4ead2', layers);
  g.lineWidth = 0.8;
  g.beginPath();
  g.moveTo(tipX, tipY);
  g.quadraticCurveTo((tipX + toy.x) / 2, Math.min(tipY, toy.y) - 2, toy.x, toy.y);
  g.stroke();
  g.fillStyle = throughLayers('#e8503f', layers);
  g.beginPath();
  g.ellipse(toy.x, toy.y, 2.4, 1.3, time * 6, 0, 7);
  g.fill();
  g.restore();
}

// ---------- the ground ----------
const LITTER = [
  ...[
    [-6, -11],
    [-1, 7],
    [5, -3],
    [-10, 11],
  ],
  ...[
    [10, -12],
    [12, 8],
    [1, 13],
    [-4, 0],
  ],
];
// What lies about in a yard goes bit by bit as they sweep.
/**
 * @param {CanvasRenderingContext2D} g
 * @param {JobShown} job
 * @param {Layer[]} layers
 */
export function drawLitter(g, { target, isThere, done }, layers) {
  g.save();
  LITTER.forEach(([right, down], i) => {
    const left = isThere ? 1 - smooth((done - i * 0.11) / 0.12) : 1;
    if (!left) return;
    const x = target.x + right + (1 - left) * 5,
      y = target.y + down;
    g.globalAlpha = left;
    g.fillStyle = throughLayers(['#e9e4d2', '#5a4128', '#4a3a2a'][i % 3], layers);
    g.beginPath();
    if (i % 3) g.ellipse(x, y, 2.3, 1.4, i, 0, 7);
    else g.roundRect(x - 2.2, y - 1.6, 4.4, 3.2, 0.5);
    g.fill();
  });
  g.restore();
}

const GRAVE = { stays: 1.2, fades: 1 }; // seconds
export const GRAVE_SECONDS = GRAVE.stays + GRAVE.fades;
/**
 * The earth over a dead cat, which grows as they work, then a small flower. It fades.
 * @param {CanvasRenderingContext2D} g
 * @param {Spot} spot
 * @param {number} done
 * @param {number} after seconds since it was finished
 * @param {Layer[]} layers
 */
export function drawGrave(g, { x, y }, done, after, layers) {
  const earth = smooth(done / 0.9),
    grown = smooth(after / 0.4),
    oval = (
      /** @type {string} */ color,
      /** @type {number} */ right,
      /** @type {number} */ down,
      /** @type {number} */ wide,
      /** @type {number} */ tall,
    ) => {
      g.fillStyle = color;
      g.beginPath();
      g.ellipse(x + right, y + down, wide, tall, 0, 0, 7);
      g.fill();
    };
  if (!earth) return;
  g.save();
  g.globalAlpha = 1 - smooth((after - GRAVE.stays) / GRAVE.fades);
  oval('rgba(0,0,0,.22)', 1, 1, 8.5 * earth, 5.6 * earth);
  oval(throughLayers(EARTH, layers), 0, -0.4, 8 * earth, 5.2 * earth);
  oval(throughLayers('#765739', layers), -0.6, -1.2, 5.6 * earth, 3.2 * earth);
  if (grown) {
    for (let petal = 0; petal < 5; petal++) {
      const angle = (petal / 5) * 2 * Math.PI;
      oval(
        throughLayers('#ffffff', layers),
        Math.cos(angle) * 1.5 * grown,
        -1.5 + Math.sin(angle) * 1.5 * grown,
        grown,
        grown,
      );
    }
    oval(throughLayers('#f0c63c', layers), 0, -1.5, 0.8 * grown, 0.8 * grown);
  }
  g.restore();
}
