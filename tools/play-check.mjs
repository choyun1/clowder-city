// Plays the game without a page, following a fixed plan, to see how money,
// confidence and the colony turn out. Used for the design note.
//
//   node tools/play-check.mjs <street seed> <plan>
//
// Plans:
//   nothing     never does anything
//   blind       hires the first candidate at once
//   ask1        asks one candidate how often they miss a day, then hires them,
//               or the next one if they would miss more than 2 days in 10
//   ask3        asks all three the same, then hires the most reliable
//   feed-ask3   the same, but fills the bowls on the days in between
// Adding "+" also runs a fundraiser whenever money is under $250, fills the
// bowls when the caretaker did not come, and asks the city for money when
// broke. Prints one JSON line.
import * as colony from '../src/colony.js';
import { createProgram } from '../src/program.js';

const [seed, planName] = process.argv.slice(2),
  busy = planName.endsWith('+'),
  plan = planName.replace('+', '');
colony.startColony(Number(seed));
const program = createProgram(Number(seed)),
  people = [...program.candidates],
  asks = { blind: 0, ask1: 1, ask3: 3, 'feed-ask3': 3 }[plan] ?? 0,
  reliability = person => colony.traitsOf(person.person).reliability,
  seasons = [];
let asked = 0,
  fedLast = plan !== 'feed-ask3',
  missed = 0;

function decide() {
  if (program.task || plan === 'nothing') return;
  if (!program.caretaker) {
    if (asked < asks) {
      if (!fedLast) {
        fedLast = true;
        return program.begin('feed');
      }
      if (plan === 'feed-ask3') fedLast = false;
      return program.begin('interview', { candidate: people[asked++], question: 'reliability' });
    }
    let choice = people[0];
    if (plan === 'ask1' && reliability(choice) < 0.75) choice = people[1];
    if (asks === 3) choice = people.reduce((a, b) => (reliability(b) > reliability(a) ? b : a));
    program.hire(choice);
  }
  if (!busy) return;
  if (program.money < 5 && !program.askedCouncil) program.askCouncil();
  if (program.caretaker.missed > missed) {
    missed = program.caretaker.missed;
    if (program.money > 5) return program.begin('feed');
  }
  if (program.money < 250) program.begin('fundraiser');
}

const report = () => ({
  day: Math.min(colony.today(), colony.YEAR_DAYS),
  cats: colony.livingCats().length,
  money: Math.round(program.money),
  confidence: Math.round(program.confidence),
});
let week = null;
for (let day = 1; day <= colony.YEAR_DAYS && !program.dismissed; day++) {
  for (let step = 0; step < colony.STEPS_PER_DAY && !program.dismissed; step++) {
    if (step % 100 === 0) decide();
    program.step();
  }
  if (day === 7) week = colony.livingCats().length;
  if (day % colony.SEASON_DAYS === 0) seasons.push(report());
}
console.log(
  JSON.stringify({
    seed: Number(seed),
    plan: planName,
    dismissed: program.dismissed ? colony.today() : null,
    week,
    reliability: program.caretaker && Number(reliability(program.caretaker).toFixed(2)),
    fed: program.caretaker?.fed,
    missed: program.caretaker?.missed,
    end: report(),
    seasons,
  }),
);
