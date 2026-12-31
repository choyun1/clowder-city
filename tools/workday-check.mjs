// Shows how one person spends their shifts: hours walking and at each job, and
// what they got done each day. Used for docs/design/workday-and-screen.md.
//
//   node tools/workday-check.mjs <street seed> [trap]
//
// One person who never misses a day is hired on day 1 and works for 9 days.
// With "trap" they also trap, with a trap beside each bowl.
import * as colony from '../src/colony.js';
import { createProgram } from '../src/program.js';

const DAYS = 10, // they start on day 2
  [seed, trap] = process.argv.slice(2);
colony.startColony(Number(seed));
const program = createProgram(Number(seed)),
  [applicant] = program.applicants;
applicant.truth.overlooks = 0; // the most careful person there is
program.hire(applicant);
const [employee] = program.staff;
if (trap) {
  program.toggleTrapping(employee);
  colony
    .bowlsOut()
    .slice(0, program.traps.places.length)
    .forEach((bowl, i) =>
      program.traps.put(program.traps.places[i], colony.placeNear([bowl.x, bowl.y], 35)),
    );
}
const steps = { walking: 0 };
let before = null;
for (let step = 0; step < DAYS * colony.STEPS_PER_DAY; step++) {
  if (step % 100 === 0 && program.stock < 640 && !program.ordered) program.orderFood(1);
  program.step();
  if (!employee.working) {
    before = null;
    continue;
  }
  const at = { ...colony.positionOf(employee.person) },
    walked = before && Math.hypot(at.x - before.x, at.y - before.y) > 0.1,
    what = walked ? 'walking' : (employee.doing?.job ?? 'nothing');
  steps[what] = (steps[what] || 0) + 1;
  before = at;
}
console.log(
  JSON.stringify({
    seed: Number(seed),
    trap: Boolean(trap),
    shifts: employee.came,
    hoursPerShift: Object.fromEntries(
      Object.entries(steps).map(([what, count]) => [
        what,
        Number((count / colony.STEPS_PER_HOUR / employee.came).toFixed(1)),
      ]),
    ),
    days: employee.history.map(({ day, feed, watch, play, trap: traps }) => ({
      day,
      feed,
      watch,
      play,
      trap: traps,
    })),
  }),
);
