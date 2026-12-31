// Sets one trap a day on days 2 to 22 and writes down why each one caught a cat
// or stayed empty. Used for docs/design/traps-and-neighbors.md.
//
//   node tools/trap-spot-check.mjs <street seed> <plan>
//
// One person has trapping at the top of their list and another feeds from 9 am.
// Both always turn up, and there is always money, except in the plan "real".
// Plans change one thing each:
//   base      the trap is 35 px from the first bowl, opened from 9 am
//   far       it is at a random spot 400 px or more from any bowl
//   random    it is at a random spot
//   early, noon, evening, night   the person trapping starts at 5 am, 1 pm, 6 pm, or 10 pm
//   fed       the trap opens at 1 pm and the bowls are filled just before
//   unfed     nobody else feeds
//   nofear    cats forget a trap at once
//   moved     the trap goes to the other bowl every other day
//   persist   a tempted cat keeps walking for up to 4 hours, instead of thinking again after about one
//   real      staff miss days as they usually do
// Prints one JSON line.
import * as colony from '../src/colony.js';
import { createProgram } from '../src/program.js';
import { S } from '../vendor/cat-colony-sim/src/sim/shared-state.js';
import { WEAN_A } from '../vendor/cat-colony-sim/src/sim/disease-and-life-cycle.js';

const [seedText, plan] = process.argv.slice(2),
  seed = Number(seedText),
  SMELL = 200;
if (plan === 'nofear') Object.assign(colony.FEAR, { least: 0, perCaution: 0, never: 2 });
colony.startColony(seed);
const program = createProgram(seed),
  random = colony.randomFrom(seed + 77),
  [trap] = program.traps.places,
  apart = (a, b) => Math.hypot(a.x - b.x, a.y - b.y),
  toBowl = at => Math.min(...colony.bowlsOut().map(bowl => apart(bowl, at)));
if (plan !== 'real') for (const { truth } of program.applicants) truth.overlooks = 0; // the most careful people there are
program.hire(program.applicants[0]);
program.hire(program.applicants[0]);
const [trapper, feeder] = program.staff;
program.toggleTrapping(trapper);
if (plan === 'unfed') {
  program.setJobs(feeder, ['watch']);
  program.setJobs(trapper, ['trap', 'watch']);
}
const start = { early: 5, noon: 13, fed: 13, evening: 18, night: 22 }[plan];
if (start) program.setHours(trapper, start, 8);
function pickSpot() {
  const bowls = colony.bowlsOut();
  const [least, most] = { far: [400, 2000], random: [0, 9999] }[plan] ?? [0, 0];
  if (!most) return colony.placeNear([bowls[0].x, bowls[0].y], 35);
  for (let i = 0; i < 5000; i++) {
    const at = { x: random() * colony.mapWidth(), y: random() * colony.mapHeight() },
      d = toBowl(at);
    if (d >= least && d <= most && colony.canStandAt([at.x, at.y])) return [at.x, at.y];
  }
  return null;
}
const openings = [],
  daysWithout = [];
let now = null,
  lured = new Map();
// what keeps this cat out, or null if it could be tempted
const keptOut = cat => (cat.trapShy ? 'afraid' : cat.sleep ? 'asleep' : cat.E > 85 ? 'full' : null);
program.traps.put(trap, pickSpot());
for (let day = 1; day <= 22 && !program.dismissed && !program.ruined; day++) {
  const before = openings.length;
  if (plan === 'moved' && day > 1) {
    const bowls = colony.bowlsOut(),
      bowl = bowls[day % bowls.length];
    program.traps.put(trap, colony.placeNear([bowl.x, bowl.y], 35));
  }
  for (let step = 0; step < colony.STEPS_PER_DAY; step++) {
    if (step % 100 === 0) {
      if (!program.ordered && program.stock < 640) program.orderFood(1);
      if (!program.task) program.begin(day === 1 ? 'feed' : 'fundraiser');
    }
    if (plan === 'fed' && step % 50 === 0 && colony.hourNow() >= 11 && colony.hourNow() < 13)
      for (const bowl of S.act) bowl.stock = Math.max(bowl.stock, 600);
    program.step();
    if (trap.open && !now) {
      const open = trap.open,
        bowl = colony.bowlsOut().reduce((a, b) => (apart(a, open) < apart(b, open) ? a : b));
      now = {
        day,
        hour: Number(colony.hourNow().toFixed(1)),
        bowlAway: Math.round(apart(bowl, open)),
        food: Math.round(bowl.stock),
        steps: 0,
        near: new Map(),
      };
      lured = new Map();
    }
    if (now && trap.open && !trap.open.caught) {
      now.steps++;
      for (const cat of S.cats) {
        if (cat.dead || cat.nest || cat.held || cat.age < WEAN_A) continue;
        if (cat.tgt?.k === 'trap') {
          if (!lured.has(cat.id)) lured.set(cat.id, [Math.round(apart(cat, trap.open)), 0]);
          const tempted = lured.get(cat.id);
          if (plan === 'persist' && cat.dec < 2 && ++tempted[1] < 14) cat.dec = 15;
        }
        if (apart(cat, trap.open) > SMELL) continue;
        const why = keptOut(cat) ?? 'free';
        const seen = now.near.get(cat.id) ?? {};
        seen[why] = (seen[why] || 0) + 1;
        now.near.set(cat.id, seen);
      }
    }
    if (now) {
      const [result] = program.collectCaught();
      if (!trap.open || result) {
        const cats = [...now.near.values()];
        openings.push({
          ...now,
          near: cats.length,
          // cats that could be tempted for at least 10 minutes in all; else what kept them out most
          free: cats.filter(cat => cat.free > 8).length,
          ...Object.fromEntries(
            ['afraid', 'asleep', 'full'].map(why => [
              why,
              cats.filter(cat => !(cat.free > 8) && cat[why] === Math.max(...Object.values(cat)))
                .length,
            ]),
          ),
          // how far from the trap each tempted cat was, and whether it is the one inside
          tempted: [...lured].map(([id, [away]]) => [away, id === result?.cat?.id ? 1 : 0]),
          what: result?.what ?? 'empty',
        });
        now = null;
      }
    }
  }
  if (day > 1 && openings.length === before && !now) daysWithout.push(day);
}
console.log(
  JSON.stringify({ seed, plan, openings, daysWithout, cats: colony.livingCats().length }),
);
