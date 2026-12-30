// Runs one year with one or two people feeding, with no page, to see what a
// second person adds. Used for docs/design/staff.md, whose runs had
// SEASON_DAYS in src/colony.js set to 14.
//
//   node tools/staff-check.mjs <street seed> <one | cover | both>
//
// The feeder turns up on 75% of dry days. The second person never misses:
// "cover" fills the bowls only on days the feeder did not come, "both" every
// day. They start their round a fifth of the way into the day. Prints one
// JSON line; food is in dollars.
import * as colony from '../src/colony.js';

const [seed, mode] = process.argv.slice(2),
  EMPTY = 50; // food in all the bowls together, in energy points
colony.startColony(Number(seed));
const feeder = colony.makePerson(1, 0.75);
Object.assign(feeder, { rel: 0.75, hardy: 0.5, gen: 1.2 });
colony.feedYourself();
colony.hire(feeder);

let food = 0,
  emptyDays = 0,
  secondRounds = 0,
  missedBefore = 0;
for (let step = 0; step < colony.YEAR_DAYS * colony.STEPS_PER_DAY; step++) {
  const intoDay = step % colony.STEPS_PER_DAY;
  if (step > colony.STEPS_PER_DAY && intoDay === colony.STEPS_PER_DAY / 5) {
    const missedToday = colony.daysMissed(feeder) > missedBefore;
    missedBefore = colony.daysMissed(feeder);
    if (mode === 'both' || (mode === 'cover' && missedToday)) {
      colony.feedYourself();
      secondRounds++;
    }
  }
  food += colony.runStep();
  if (intoDay === colony.STEPS_PER_DAY - 1 && colony.foodInBowls() < EMPTY) emptyDays++;
}
console.log(
  JSON.stringify({
    seed: Number(seed),
    mode,
    seasonDays: colony.SEASON_DAYS,
    cats: colony.livingCats().length,
    food: Math.round(food / 100),
    missed: colony.daysMissed(feeder),
    secondRounds,
    emptyDays,
    ...colony.tallies(),
  }),
);
