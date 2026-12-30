// Counts the nursing mothers that traps let go, and how many of them are neutered
// later in the same year. Used for docs/design/traps-and-neighbors.md.
//
//   node tools/nursing-check.mjs <street seed>
//
// The first two applicants are hired on day 1. The first of them traps every
// day, with a trap beside each of the 2 bowls, and you raise money when it is under $600.
// Prints one JSON line.
import * as colony from '../src/colony.js';
import { createProgram } from '../src/program.js';

const [seed] = process.argv.slice(2);
colony.startColony(Number(seed));
const program = createProgram(Number(seed)),
  letGo = new Set(),
  caught = {};
program.hire(program.applicants[0]);
program.hire(program.applicants[0]);
program.toggleTrapping(program.staff[0]);
colony
  .bowlsOut()
  .slice(0, 3)
  .forEach((bowl, i) =>
    program.traps.put(program.traps.places[i], colony.placeNear([bowl.x, bowl.y], 35)),
  );

const isOver = () => program.dismissed || program.ruined;
let day = 0;
for (; day < colony.YEAR_DAYS && !isOver(); day++)
  for (let step = 0; step < colony.STEPS_PER_DAY && !isOver(); step++) {
    if (step % 100 === 0) {
      if (!program.ordered && program.stock < 40) program.orderFood(1);
      if (!program.task) {
        if (day === 0) program.begin('feed');
        else if (program.money < 600) program.begin('fundraiser');
      }
    }
    program.step();
    for (const { cat, what } of program.collectCaught()) {
      caught[what] = (caught[what] || 0) + 1;
      if (what === 'nursing') letGo.add(cat);
    }
  }
console.log(
  JSON.stringify({
    seed,
    days: day,
    all: caught,
    mothers: letGo.size,
    laterNeutered: [...letGo].filter(colony.isNeutered).length,
    cats: colony.livingCats().length,
    ...colony.tallies(),
  }),
);
