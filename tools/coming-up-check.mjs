// Counts how often cats come up to people who are standing still, what the
// people were doing, and how much of that is walking to and fro. Used for
// clowder-city issue 31.
//
//   node tools/coming-up-check.mjs <street seed> [<days>]
//
// One person who never misses a day is hired on day 1. Prints one JSON line:
//   comings       times a cat set off toward someone, by what that person was doing
//   reached       how many of those got within 25 px of them
//   toAndFro      share of the time awake cats spent walking to and fro: over 24 steps
//                 (about half an hour) they walked 15 px or more but ended up less than
//                 a fifth of that from where they began. Play and hunting are left out
//   toAndFroNear  the part of that share in which the cat was coming up to someone, by what they were doing
import * as colony from '../src/colony.js';
import { createProgram } from '../src/program.js';
import { S } from '../vendor/cat-colony-sim/src/sim/shared-state.js';

const [seed, days = 6] = process.argv.slice(2).map(Number),
  WINDOW = 24;
colony.startColony(seed);
const program = createProgram(seed),
  [applicant] = program.applicants;
applicant.truth.overlooks = 0; // the most careful person there is
program.hire(applicant);
const [employee] = program.staff,
  comings = {},
  reached = {},
  coming = new Map(), // cat: what the person it is going to was doing
  paths = new Map();
let windows = 0,
  toAndFro = 0,
  toAndFroNear = {};
for (let step = 0; step < days * colony.STEPS_PER_DAY; step++) {
  if (step % 100 === 0 && program.stock < 640 && !program.ordered) program.orderFood(1);
  const { doing } = employee,
    job = doing?.play ? 'play' : doing?.fills ? 'feed' : (doing?.job ?? 'nothing');
  program.step();
  const at = colony.positionOf(employee.person);
  for (const cat of S.cats) {
    if (cat.fl === 'care') {
      if (!coming.has(cat)) {
        coming.set(cat, { job, reached: false });
        comings[job] = (comings[job] || 0) + 1;
      }
      const going = coming.get(cat);
      if (!going.reached && Math.hypot(cat.x - at.x, cat.y - at.y) < 25) {
        going.reached = true;
        reached[going.job] = (reached[going.job] || 0) + 1;
      }
    } else coming.delete(cat);
    if (
      cat.sleep ||
      cat.nest ||
      cat.held ||
      cat.inTrap ||
      ['play', 'fetch', 'prey'].includes(cat.tgt?.k)
    ) {
      paths.delete(cat);
      continue;
    }
    const path = paths.get(cat) ?? [];
    paths.set(cat, path);
    path.push([cat.x, cat.y, coming.get(cat)?.job]);
    if (path.length <= WINDOW) continue;
    path.shift();
    windows++;
    let walked = 0;
    for (let i = 1; i < path.length; i++)
      walked += Math.hypot(path[i][0] - path[i - 1][0], path[i][1] - path[i - 1][1]);
    const [first, last] = [path[0], path[path.length - 1]];
    if (walked < 15 || Math.hypot(first[0] - last[0], first[1] - last[1]) > walked / 5) continue;
    toAndFro++;
    const near = path.find(([, , toward]) => toward)?.[2];
    if (near) toAndFroNear[near] = (toAndFroNear[near] || 0) + 1;
  }
}
const percent = count => Number(((100 * count) / windows).toFixed(3));
console.log(
  JSON.stringify({
    seed,
    days,
    comings,
    reached,
    toAndFro: percent(toAndFro),
    toAndFroNear: Object.fromEntries(
      Object.entries(toAndFroNear).map(([near, count]) => [near, percent(count)]),
    ),
    checks: employee.history.reduce((sum, day) => sum + day.watch, 0),
    plays: employee.history.reduce((sum, day) => sum + day.play, 0),
  }),
);
