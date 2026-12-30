// Plays the opening scene ("The feeder quit") in the simulator for one year,
// with no page and no player, to see how the colony responds.
// Used for docs/design/first-playable-version.md.
//
//   node tools/opening-check.mjs <cat-colony-sim folder> <seed> [option=value ...]
//
// Options:
//   recruit=2     day a new caretaker starts, counted from 0; "never" for
//                 nobody, "stay" if the first caretaker never leaves
//   life=0        1 lets the simulator send caretakers away at random
//   neuter=Off    the simulator's tnrMode. Steady lets caretakers neuter
//                 trusting cats by hand; Off leaves neutering to the player
//   trapDays=0    days the player sets 3 neutering traps a day, from day 2
//   tolerance=1   multiplies how much each neighbor puts up with
//
// Prints one JSON line. Food is in the simulator's energy points.
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const [folder, seed, ...rest] = process.argv.slice(2);
const options = {
  recruit: '2',
  life: '0',
  neuter: 'Off',
  trapDays: '0',
  tolerance: '1',
  ...Object.fromEntries(rest.map(pair => pair.split('='))),
};
const load = file => import(pathToFileURL(resolve(folder, 'src/sim', file)));
const { P, DAY, mulberry } = await load('constants.js');
const { reset } = await load('reset.js');
const { step } = await load('step.js');
const shared = await load('shared-state.js');
const { vacateHouse } = await load('caretaker-lives.js');
const { makeCarer, annoyanceTotal, complaintThreshold } = await load('people.js');
const { ADULT } = await load('disease-and-life-cycle.js');
const { water, inRoad } = await load('routing.js');

const YEAR_DAYS = 40;
const REPORT_DAYS = [1, 2, 3, 4, 5, 7, 10, 15, 20, 30, 40];

Object.assign(P, {
  land: 'Suburban edge',
  seed: Number(seed),
  adopt: false,
  tnrMode: options.neuter,
  tnr: 0,
  life: options.life === '1',
});
reset();
const S = () => shared.S;
// the player's traps use their own random numbers, not the simulator's
const playerRandom = mulberry(77);
let trapsSet = 0;
function setPlayerTraps() {
  const bowls = S().act;
  for (let i = 0; i < 3; i++)
    for (let attempt = 0; attempt < 10; attempt++) {
      const bowl = bowls[Math.floor(playerRandom() * bowls.length)],
        angle = playerRandom() * 6.28,
        radius = 25 + playerRandom() * 20,
        x = bowl.x + Math.cos(angle) * radius,
        y = bowl.y + Math.sin(angle) * radius;
      if (water(x, y) || inRoad(x, y)) continue;
      S().traps.push({
        x,
        y,
        ti: 0,
        kind: 'tnr',
        pol: 'std',
        until: S().tick + Math.floor(DAY * 0.8),
        id: S().nid++,
      });
      trapsSet++;
      break;
    }
}
// food in the bowls, with what a caretaker took in for the night
const inBowls = () => S().stn.reduce((sum, bowl) => sum + bowl.stock + (bowl.stash || 0), 0);

if (options.recruit !== 'stay') {
  vacateHouse(S().carers[0], 'Moved away');
  S().carers[0].noRepl = true;
}
if (options.tolerance !== '1')
  for (const neighbor of S().nbrs) neighbor.tol *= Number(options.tolerance);

const recruitDay = Number(options.recruit); // NaN for "never" and "stay"
const days = [];
let foodOut = 0,
  highestAnnoyance = 0;
for (let day = 0; day < YEAR_DAYS; day++) {
  if (day === recruitDay) {
    const recruit = makeCarer(0, 1);
    recruit.today = day;
    S().carers[0] = recruit;
  }
  if (day >= 2 && day < 2 + Number(options.trapDays)) setPlayerTraps();
  for (let tick = 0; tick < DAY; tick++) {
    const before = inBowls();
    step();
    const added = inBowls() - before;
    if (added > 5) foodOut += added;
  }
  for (const neighbor of S().nbrs)
    highestAnnoyance = Math.max(
      highestAnnoyance,
      annoyanceTotal(neighbor) / complaintThreshold(neighbor),
    );
  if (REPORT_DAYS.includes(day + 1))
    days.push({
      day: day + 1,
      cats: S().cats.length + S().held.length,
      adults: S().cats.filter(cat => cat.age >= ADULT).length,
      thin: S().cats.filter(cat => cat.bc < 0.8).length,
      neutered: S().cats.filter(cat => cat.neut).length,
      births: S().births,
      foodOut: Math.round(foodOut),
    });
}
console.log(
  JSON.stringify({
    seed: Number(seed),
    ...options,
    days,
    left: S().adD.Dispersed || 0,
    starved: S().deaths.Starved,
    removed: (S().adD.Removed || 0) + (S().kD.Removed || 0),
    complaints: S().nbrs.reduce((sum, neighbor) => sum + neighbor.complaints, 0),
    highestAnnoyance: Number(highestAnnoyance.toFixed(2)),
    trapsSet: trapsSet + S().trapsSet,
    trapsWithCat: S().trapCaught,
  }),
);
