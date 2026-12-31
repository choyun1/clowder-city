// Counts storms, snowfalls, and hours of rain in each season of a year. Used for
// docs/design/sound.md.
//
//   node tools/weather-check.mjs <street seed> ...
//
// Nobody plays: only the simulator runs. The map draws all wet weather as snow in winter
// and as rain in the other seasons, so that is how it is counted here. Weather that stops
// for less than 3 hours counts as one fall of rain or snow, and a storm that eases for less
// than half a day as one storm. `long` counts the falls that last 3 hours or more.
import * as colony from '../src/colony.js';
import { S } from '../vendor/cat-colony-sim/src/sim/shared-state.js';
import { step } from '../vendor/cat-colony-sim/src/sim/step.js';

const { STEPS_PER_HOUR: HOUR, STEPS_PER_DAY: DAY, SEASON_DAYS, YEAR_DAYS } = colony,
  STORM = 4; // in the simulator's list of skies
for (const seed of process.argv.slice(2).map(Number)) {
  colony.startColony(seed);
  const seasons = Array.from({ length: 4 }, () => ({ storms: 0, falls: 0, long: 0, wet: 0 }));
  let began = 0,
    fell = -Infinity,
    counted = true,
    stormed = -Infinity;
  for (let now = 0; now < YEAR_DAYS * DAY; now++) {
    step();
    const season = seasons[Math.floor(now / DAY / SEASON_DAYS)];
    if (S.wet > 0.05) {
      if (now - fell > 3 * HOUR) {
        season.falls++;
        began = now;
        counted = false;
      }
      fell = now;
      season.wet++;
      if (!counted && now - began >= 3 * HOUR) {
        season.long++;
        counted = true;
      }
    }
    if (S.wxs === STORM) {
      if (now - stormed > DAY / 2) season.storms++;
      stormed = now;
    }
  }
  console.log(
    JSON.stringify({
      seed,
      seasons: seasons.map(({ storms, falls, long, wet }) => ({
        storms,
        falls,
        long,
        wetHours: Math.round(wet / HOUR),
      })),
    }),
  );
}
