// Tries out traps, bowl moves, and neighbors on top of the game as it is, before
// any of them was built. The game now has all three, so run this at commit
// 7ba0e2f; on a later one, the two would add up. Used for docs/design/traps-and-neighbors.md.
//
//   node tools/step3-check.mjs <street seed> [option=value ...]
//
// Two people work 9 to 5 and nobody else does anything, except:
//   days=56       length of the game
//   traps=0       traps set each day, from day `from` (3) to day `to` (14)
//   where=bowl    beside a random bowl; "street" for a random spot on the map;
//                 "home" for the bowl with most unneutered adults living near it
//   when=6        hour the traps are set; they are checked `open` (6) hours later
//   patience=1    multiplies what each neighbor puts up with
//   move=0        1 moves the bowl nearest to an annoyed neighbor (over half way
//                 to complaining), away from all houses, at most once in 7 days
//   talk=0        1 has you talk to the angriest neighbor over 70%, one day each,
//                 which takes away `calm` (0.5) of the annoyance
//   control=1     0: animal control never comes
//
// Neighbors complain by the simulator's rule, but the game counts it. The
// second complaint within 14 days brings animal control the next morning.
// Prints one JSON line.
import * as colony from '../src/colony.js';
import { createProgram, RULES } from '../src/program.js';
import { S } from '../vendor/cat-colony-sim/src/sim/shared-state.js';
import { DAY, mulberry } from '../vendor/cat-colony-sim/src/sim/constants.js';
import { annoyanceTotal, complaintThreshold } from '../vendor/cat-colony-sim/src/sim/people.js';
import { ADULT } from '../vendor/cat-colony-sim/src/sim/disease-and-life-cycle.js';
import { water, inRoad } from '../vendor/cat-colony-sim/src/sim/routing.js';
import { W, H } from '../vendor/cat-colony-sim/src/sim/map/tiles.js';

const [seed, ...rest] = process.argv.slice(2),
  options = {
    days: 56,
    traps: 0,
    from: 3,
    to: 14,
    where: 'bowl',
    when: 6,
    open: 6,
    patience: 1,
    move: 0,
    talk: 0,
    calm: 0.5,
    control: 1,
    ...Object.fromEntries(
      rest.map(pair => pair.split('=')).map(([key, value]) => [key, isNaN(value) ? value : +value]),
    ),
  };
colony.startColony(Number(seed));
const program = createProgram(Number(seed)),
  random = mulberry(77),
  dry = (x, y) => x > 10 && y > 10 && x < W - 10 && y < H - 10 && !water(x, y) && !inRoad(x, y);
for (const neighbor of S.nbrs) {
  neighbor.tol *= options.patience;
  neighbor.lastC = Infinity; // keeps the simulator from acting on it
}
const lastComplaint = new Map(),
  causes = { body: 0, noise: 0, mess: 0, crowd: 0 },
  complaintDays = [],
  controlDays = [],
  peak = new Map();
let trapsSet = 0,
  moves = 0,
  lastMove = -99,
  talks = 0,
  pounds = 0;

function trapSpot() {
  if (options.where === 'street')
    for (;;) {
      const x = random() * W,
        y = random() * H;
      if (dry(x, y)) return [x, y];
    }
  let bowl = S.act[Math.floor(random() * S.act.length)];
  if (options.where === 'home') {
    const living = each =>
      S.cats.filter(
        cat =>
          cat.age >= ADULT &&
          !cat.neut &&
          !cat.trapShy &&
          cat.hx != null &&
          Math.hypot(cat.hx - each.x, cat.hy - each.y) < 200,
      ).length;
    bowl = [...S.act].sort((a, b) => living(b) - living(a))[0];
  }
  for (;;) {
    const angle = random() * 6.28,
      radius = 25 + random() * 20,
      x = bowl.x + Math.cos(angle) * radius,
      y = bowl.y + Math.sin(angle) * radius;
    if (dry(x, y)) return [x, y];
  }
}
function setTraps() {
  for (let i = 0; i < options.traps; i++) {
    const [x, y] = trapSpot();
    S.traps.push({
      x,
      y,
      ti: 0,
      kind: 'tnr',
      pol: 'std',
      until: S.tick + Math.floor((DAY * options.open) / 24),
      id: S.nid++,
    });
    trapsSet++;
  }
}
const mood = neighbor => annoyanceTotal(neighbor) / complaintThreshold(neighbor);
function askNeighbors(day) {
  const angriest = [...S.nbrs].sort((a, b) => mood(b) - mood(a))[0];
  for (const neighbor of S.nbrs) {
    peak.set(neighbor, Math.max(peak.get(neighbor) ?? 0, mood(neighbor)));
    if (mood(neighbor) <= 1 || day - (lastComplaint.get(neighbor) ?? -99) < 5) continue;
    const [cause] = Object.entries(neighbor.c).sort((a, b) => b[1] - a[1])[0];
    causes[cause]++;
    lastComplaint.set(neighbor, day);
    neighbor.grudge = Math.min(0.6, neighbor.grudge + 0.12);
    for (const each in neighbor.c) neighbor.c[each] *= 0.3;
    if (
      options.control &&
      complaintDays.some(other => day - other < 14) &&
      day - (controlDays.at(-1) ?? -99) >= 7
    ) {
      S.acDue.push({ ti: 0, x: neighbor.x, y: neighbor.y });
      controlDays.push(day);
    }
    complaintDays.push(day);
  }
  if (options.talk && !program.task && mood(angriest) > 0.7) {
    for (const each in angriest.c) angriest.c[each] *= 1 - options.calm;
    talks++;
  }
  if (options.move && mood(angriest) > 0.5 && day - lastMove >= 7) moveBowl(angriest, day);
}
function moveBowl(neighbor, day) {
  const apart = (a, x, y) => Math.hypot(a.x - x, a.y - y),
    bowl = [...S.act].sort(
      (a, b) => apart(a, neighbor.x, neighbor.y) - apart(b, neighbor.x, neighbor.y),
    )[0],
    clear = (x, y) => Math.min(...S.nbrs.map(other => apart(other, x, y)));
  if (apart(bowl, neighbor.x, neighbor.y) > 170) return;
  // the place farthest from every house within 250 px, and not beside another bowl
  let best = null;
  for (let i = 0; i < 200; i++) {
    const x = bowl.x + (random() - 0.5) * 500,
      y = bowl.y + (random() - 0.5) * 500;
    if (!dry(x, y) || S.act.some(other => other !== bowl && apart(other, x, y) < 100)) continue;
    if (!best || clear(x, y) > clear(...best)) best = [x, y];
  }
  if (!best || clear(...best) < clear(bowl.x, bowl.y) + 30) return;
  [bowl.x, bowl.y] = best;
  for (const cat of S.cats) {
    cat.kn.delete(bowl);
    cat.mem.delete(bowl);
    if (cat.tgt && cat.tgt.s === bowl) Object.assign(cat, { tgt: null, dec: 0 });
  }
  moves++;
  lastMove = day;
}

program.hire(program.applicants[0]);
program.hire(program.applicants[0]);
program.begin('feed');
let thinDays = 0;
for (let day = 1; day <= options.days; day++) {
  for (let step = 0; step < DAY; step++) {
    if (step % 100 === 0) {
      if (!program.ordered && program.stock < RULES.bag) program.orderFood(1);
      const cats = S.cats.length,
        thin = S.cats.filter(colony.isThin).length / (cats || 1);
      if (step === 600 && day % 4 === 0)
        program.setPortion(
          Math.max(RULES.portion, program.portion + (thin > 0.12 ? 0.25 : thin < 0.04 ? -0.25 : 0)),
        );
      if (!program.task && program.money < 600) program.begin('fundraiser');
    }
    if (
      options.traps &&
      day >= options.from &&
      day <= options.to &&
      step === Math.round((((options.when - 6 + 24) % 24) / 24) * DAY)
    )
      setTraps();
    program.step();
    if (step === DAY * 0.3 + 1) askNeighbors(day);
  }
  pounds += program.foodYesterday.out / 16;
  if (S.cats.filter(colony.isThin).length > S.cats.length / 3) thinDays++;
}
const adults = S.cats.filter(cat => cat.age >= ADULT);
console.log(
  JSON.stringify({
    seed: Number(seed),
    ...options,
    cats: colony.livingCats().length,
    adults: adults.length,
    neuteredHere: adults.filter(cat => cat.neut).length,
    births: S.births,
    trapsSet,
    caught: S.trapCaught,
    neutered: S.neutered.reduce((sum, count) => sum + count, 0),
    kittensAdopted: S.kitAdopted,
    complaints: complaintDays.length,
    complaintDays,
    causes,
    controlDays,
    removed: S.acRemoved,
    releasedByControl: S.acReleased,
    moves,
    talks,
    thinDays,
    pounds: Math.round(pounds),
    confidence: Math.round(program.confidence),
    peaks: [...peak.values()].map(value => +value.toFixed(2)),
  }),
);
