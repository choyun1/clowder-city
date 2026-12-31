// Plays part of a year with two people hired, and counts how cats and people use the
// roads: the time they spend there, and whether they go straight across or along.
//
//   node tools/road-check.mjs <street seed> [<days>]
//
// A visit is one unbroken stay on a road. It is "across" if they leave on the other
// side after at most 1.5 times the road's width, "slanted" if they leave on the other
// side after a longer walk, and "back" if they leave on the side they came from.
// "beside" is time within 12 px of a road, and "still" time on one without moving.
// "why" is what a cat was after on the visits that were not "across".
// Prints one JSON line. Times are in steps, 1,200 a day.
import * as colony from '../src/colony.js';
import { createProgram, RULES } from '../src/program.js';
import { S } from '../vendor/cat-colony-sim/src/sim/shared-state.js';
import { inRoad } from '../vendor/cat-colony-sim/src/sim/routing.js';
import { ROADS } from '../vendor/cat-colony-sim/src/sim/map/tiles.js';
import { roadAt } from '../vendor/cat-colony-sim/src/sim/map/terrain.js';

const [seed, days = '14'] = process.argv.slice(2);
colony.startColony(Number(seed));
const program = createProgram(Number(seed));
for (let i = 0; i < 2; i++) program.hire(program.applicants[0]);

const middles = ROADS.flatMap(road =>
  Array.from({ length: Math.ceil(road.len / 5) }, (_, i) => [...roadAt(road, i * 5), road.w]),
);
// how far to the left of the nearest road's middle a spot is, and that road's width
function besideRoad(x, y) {
  let best = middles[0],
    nearest = Infinity;
  for (const middle of middles) {
    const far = Math.hypot(x - middle[0], y - middle[1]);
    if (far < nearest) [nearest, best] = [far, middle];
  }
  const [midX, midY, angle, width] = best;
  return { side: Math.sign((y - midY) * Math.cos(angle) - (x - midX) * Math.sin(angle)), width };
}
const CURB = 12, // px
  isBeside = (x, y) =>
    !inRoad(x, y) &&
    [-CURB, 0, CURB].some(dx => [-CURB, 0, CURB].some(dy => inRoad(x + dx, y + dy)));
const count = () => ({
    steps: 0,
    onRoad: 0,
    still: 0,
    beside: 0,
    inBuildings: 0,
    across: 0,
    slanted: 0,
    back: 0,
    stepsAcross: 0,
    stepsSlanted: 0,
    stepsBack: 0,
    why: {},
    stillWhy: {},
  }),
  totals = { cats: count(), people: count() },
  visits = new Map(),
  before = new Map();
function look(who, key, x, y, why) {
  const total = totals[who],
    last = before.get(key);
  total.steps++;
  before.set(key, [x, y]);
  if (isBeside(x, y)) total.beside++;
  if (colony.isInBuilding(x, y)) total.inBuildings++;
  const visit = visits.get(key);
  if (inRoad(x, y)) {
    const moved = last ? Math.hypot(x - last[0], y - last[1]) : 0;
    total.onRoad++;
    if (moved < 0.1) {
      total.still++;
      total.stillWhy[why] = (total.stillWhy[why] ?? 0) + 1;
    }
    if (visit) {
      visit.steps++;
      visit.walked += moved;
      visit.why[why] = (visit.why[why] ?? 0) + 1;
    } else if (last)
      visits.set(key, { from: besideRoad(...last), steps: 1, walked: moved, why: { [why]: 1 } });
  } else if (visit) {
    visits.delete(key);
    const kind =
      besideRoad(x, y).side === visit.from.side
        ? 'back'
        : visit.walked > visit.from.width * 1.5
          ? 'slanted'
          : 'across';
    total[kind]++;
    total['steps' + kind[0].toUpperCase() + kind.slice(1)] += visit.steps;
    if (kind !== 'across')
      for (const each in visit.why) total.why[each] = (total.why[each] ?? 0) + visit.why[each];
  }
}
for (let step = 0; step < Number(days) * colony.STEPS_PER_DAY; step++) {
  if (step % 100 === 0) {
    if (!program.ordered && program.stock < RULES.bag) program.orderFood(1);
  }
  program.step();
  for (const cat of S.cats) look('cats', cat, cat.x, cat.y, cat.fl ?? cat.tgt?.k ?? 'none');
  for (const person of S.hum)
    look('people', person, person.x, person.y, person.wait > 0 ? 'waiting' : person.kind);
}
console.log(
  JSON.stringify({
    seed: Number(seed),
    days: Number(days),
    ...totals,
    hurtByCars: S.carInjured ?? 0,
    catsAtEnd: S.cats.length,
  }),
);
