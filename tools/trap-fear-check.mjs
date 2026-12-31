// Counts how often neutered cats walk into traps again, and how many cats are
// neutered in a year. Used for docs/design/traps-and-neighbors.md.
//
//   node tools/trap-fear-check.mjs <street seed> [never]
//
// "never" has cats stay away from traps for good once caught, as before
// 2026-12-30. The first two applicants are hired on day 1. The first of them
// traps every day, with a trap beside each of the 2 bowls. They always turn up, and there
// is always money, so that the traps decide how many cats are neutered.
// Prints one JSON line.
import * as colony from '../src/colony.js';
import { createProgram } from '../src/program.js';

const [seed, never] = process.argv.slice(2);
if (never) colony.FEAR.never = -1;
colony.startColony(Number(seed));
const program = createProgram(Number(seed)),
  firstCaught = new Map(), // by cat, the day
  waits = [], // days between two times the same cat was caught
  caught = {},
  neuteredByDay = [];
for (const { truth } of program.applicants) truth.overlooks = 0; // the most careful people there are
program.hire(program.applicants[0]);
program.hire(program.applicants[0]);
program.toggleTrapping(program.staff[0]);
colony
  .bowlsOut()
  .slice(0, 3)
  .forEach((bowl, i) =>
    program.traps.put(program.traps.places[i], colony.placeNear([bowl.x, bowl.y], 35)),
  );
let openings = 0,
  day = 1;
const wasOpen = new Set(),
  isOver = () => program.dismissed || program.ruined;
for (; day <= colony.YEAR_DAYS && !isOver(); day++) {
  for (let step = 0; step < colony.STEPS_PER_DAY && !isOver(); step++) {
    if (step % 100 === 0) {
      if (!program.ordered && program.stock < 640) program.orderFood(1);
      if (!program.task) program.begin(day === 1 ? 'feed' : 'fundraiser');
    }
    program.step();
    for (const place of program.traps.places) {
      if (place.open && !wasOpen.has(place)) openings++;
      wasOpen[place.open ? 'add' : 'delete'](place);
    }
    for (const { cat, what } of program.collectCaught()) {
      caught[what] = (caught[what] || 0) + 1;
      if (what === 'before') waits.push(day - firstCaught.get(cat));
      firstCaught.set(cat, day);
    }
  }
  if (day % colony.SEASON_DAYS === 0) neuteredByDay.push(caught.neutered || 0);
}
const cats = colony.livingCats();
console.log(
  JSON.stringify({
    seed: Number(seed),
    never: Boolean(never),
    days: day - 1,
    openings,
    ...caught,
    waits,
    neuteredByDay,
    cats: cats.length,
    neuteredHere: cats.filter(colony.isNeutered).length,
    money: Math.round(program.money),
  }),
);
