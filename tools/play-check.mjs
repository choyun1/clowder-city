// Plays a year of the game without a page, following a fixed plan, to see how
// money, confidence and the colony turn out. Used for docs/design/staff.md.
//
//   node tools/play-check.mjs <street seed> <plan>
//
// Plans:
//   nothing   never does anything
//   0         fills the bowls yourself every day
//   1, 2, 3   hires that many of the first applicants on day 1, without
//             interviews, and fills the bowls yourself that day
// Adding "+" also runs a fundraiser whenever money is under $600, and shows
// the inspector round. Adding "n" gives the last person hired night hours and
// has them guard the bowls first; "e" does the same with 2 pm to 10 pm.
// Adding "l" borrows as much as it can from QuickCash whenever it has no loan
// there, and "k" from the fund, or the bank if it lends more.
// Adding "f" keeps the portion fixed; otherwise
// it goes up while more than 12% of the cats are thin.
// Prints one JSON line. Money is in dollars.
import * as colony from '../src/colony.js';
import { createProgram, RULES } from '../src/program.js';
import * as say from '../src/messages.js';
import { createStories } from '../src/stories.js';

const [seed, planName] = process.argv.slice(2),
  busy = planName.includes('+'),
  people = planName.startsWith('nothing') ? 0 : parseInt(planName);
colony.startColony(Number(seed));
const program = createProgram(Number(seed)),
  stories = createStories(Number(seed)),
  totals = { food: 0, wages: 0, donations: 0, loans: 0, other: 0 },
  seasons = [];
let fundraisers = 0,
  collectorsCame = null,
  portionDay = 0,
  stolen = 0,
  out = 0,
  thinDays = 0,
  portionSum = 0,
  brokeDays = 0,
  visits = 0,
  jobs = { feed: 0, watch: 0, guard: 0 },
  jumped = 0; // jobs that were not the first on someone's list

function decide() {
  if (planName === 'nothing') return;
  const canBorrow = id => !program.loans.refusal(id, colony.today(), program.confidence);
  if (planName.includes('l') && canBorrow('quick')) program.borrow('quick', 5000);
  if (planName.includes('k')) {
    if (canBorrow('bank')) program.borrow('bank', 3000);
    else if (!program.loans.open.length && canBorrow('fund')) program.borrow('fund', 1000);
  }
  // keeps a few days of food, and asks for more of it while many cats are thin
  if (!program.ordered && program.stock < RULES.bag) program.orderFood(1);
  const cats = colony.livingCats(),
    thin = cats.filter(colony.isThin).length / cats.length;
  if (colony.today() > portionDay + 3 && !planName.includes('f')) {
    const more = thin > 0.12 ? 1 : thin < 0.04 && program.portion > RULES.portion ? -1 : 0;
    if (more) portionDay = colony.today();
    program.setPortion(program.portion + more * RULES.portionStep);
  }
  if (program.staff.length < people && colony.today() === 1) {
    while (program.staff.length < people) program.hire(program.applicants[0]);
    if (planName.includes('e')) {
      const last = program.staff.at(-1);
      program.setHours(last, 14, RULES.hours);
      program.raiseJob(last, 'guard');
      program.raiseJob(last, 'guard');
    }
    if (planName.includes('n')) {
      const last = program.staff.at(-1);
      program.setHours(last, 22, RULES.hours);
      program.raiseJob(last, 'guard');
      program.raiseJob(last, 'guard');
    }
  }
  if (program.task) return;
  if (busy && program.visitDay === colony.today()) {
    visits++;
    program.begin('inspector');
  } else if (people === 0 || colony.today() === 1) program.begin('feed');
  else if (busy && program.money < 600) {
    fundraisers++;
    program.begin('fundraiser');
  }
}

const doing = new Map();
for (let day = 1; day <= colony.YEAR_DAYS && !program.dismissed && !program.ruined; day++) {
  for (let step = 0; step < colony.STEPS_PER_DAY && !program.dismissed && !program.ruined; step++) {
    if (step % 100 === 0) decide();
    program.step();
    stories.look(program.onlookers());
    for (const { cat, eye } of program.collectChecked()) stories.checkedOn(cat, eye);
    for (const { name, doing: now } of program.staff) {
      if (now && now !== doing.get(name)) {
        jobs[now.job]++;
        if (now.why && now.why !== 'nothing') jumped++;
      }
      doing.set(name, now);
    }
  }
  for (const key in totals) totals[key] += program.yesterday[key];
  if (program.money < 1) brokeDays++;
  if (program.loans.collectors && !collectorsCame) collectorsCame = colony.today();
  out += program.foodYesterday.out / 16;
  stolen += program.foodYesterday.stolen / 16;
  portionSum += program.portion;
  const cats = colony.livingCats();
  if (cats.filter(colony.isThin).length > cats.length * RULES.thinShare) thinDays++;
  if (day % colony.SEASON_DAYS === 0)
    seasons.push({
      day,
      cats: colony.livingCats().length,
      money: Math.round(program.money),
      confidence: Math.round(program.confidence),
    });
}
const here = stories.allLives().filter(life => !life.to);
for (const key in totals) totals[key] = Math.round(totals[key]);
console.log(
  JSON.stringify({
    seed: Number(seed),
    plan: planName,
    dismissed: program.dismissed ? colony.today() : null,
    ruined: program.ruined ? colony.today() : null,
    collectorsCame,
    ...seasons.at(-1),
    totals,
    fundraisers,
    owed: Math.round(program.loans.owed()),
    late: program.changes.filter(({ reason }) => reason === say.REASONS.lateLoan).length,
    pounds: Math.round(out),
    poundsStolen: Math.round(stolen),
    averagePortion: Number((portionSum / colony.YEAR_DAYS).toFixed(2)),
    thinDays,
    visits,
    brokeDays,
    emptyDays: program.changes.filter(({ amount }) => amount === RULES.emptyDay).length,
    staff: program.staff.map(({ came, missed, truth }) => ({
      came,
      missed,
      truth: Number(truth.missed.toFixed(1)),
    })),
    jobs,
    jumped,
    factsPerCat: Number(
      (
        here.reduce((sum, life) => sum + stories.knownFacts(life).length, 0) / (here.length || 1)
      ).toFixed(1),
    ),
    ...colony.tallies(),
    seasons: seasons.map(({ cats, money, confidence }) => [cats, money, confidence]),
  }),
);
