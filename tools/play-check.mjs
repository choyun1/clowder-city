// Plays a year of the game without a page, following a fixed plan, to see how
// money, confidence, and the colony turn out. Used for docs/design/staff.md.
//
//   node tools/play-check.mjs <street seed> <plan> [<people> [<first>]]
//
// <people> is a number that picks who applies, 0 by default; with a "b" after it,
// the first three are balanced. <first> is which applicant to hire first, 0 to 2.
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
// Adding "t" has the first person hired trap cats before anything else on days
// 2 to 20, and buys a trap for each of the first 3 bowls. "m" moves the bowl nearest to an annoyed
// neighbor away from the houses, and "a" talks to whoever is close to complaining.
// "c" has the last person hired clean up before anything else, and with "s" as well
// they start at 6 in the morning. "h" puts up to 6 cats up for adoption that are known
// to like people, or to put up with them, and holds an adoption day when at least 3 are
// listed; "u" is the same, but fills the list with cats nothing is known about; "d"
// lists the tamest cats, known or not, which no player could do.
// "v" works through the first four plans, cat houses first, on free days when no neighbor
// is annoyed; "p" has the last person hired do it before anything else; "vp" is both. All buy two cat houses, place them
// near the bowls and away from homes, and send trusted cats to be neutered.
// "b" buys two more bowls from day 2 on, within 300 px of the first ones and away from homes.
// "w" keeps the player busy: they fill the bowls when nobody else comes, talk to annoyed
// neighbors, raise money when it is short, work on the plan, and check on cats in the time left.
// It hires again if someone quits. "i1" to "i3" hold that many interviews before hiring, and then take
// the people who seem most careful.
// "E" says yes to every event: takes all ten cats, matches the offer, holds the meeting, and
// borrows the boxes. Without it, the script turns everything down.
// "S" sends each cat to the vet that staff say is ill, while there is more than $500.
// "r" gives every day of the last warning to what the city asks for.
// "y" and "z" start with so much money that it never runs short, and have the first two
// people trap all year: "y" with 3 traps by the bowls, and "z" with 30 all over the map.
// Adding "f" keeps the portion fixed; otherwise it goes up while more than 12% of the
// cats are thin.
// Prints one JSON line. Money is in dollars.
import * as colony from '../src/colony.js';
import { createProgram, RULES } from '../src/program.js';
import * as say from '../src/messages.js';
import { createStories } from '../src/stories.js';
import { createTally } from './bodies-and-homes.mjs';

const [seed, planName, who = '0', first = '0'] = process.argv.slice(2),
  busy = planName.includes('+'),
  people = planName.startsWith('nothing') ? 0 : parseInt(planName);
const isRich = /[yz]/.test(planName);
if (isRich) RULES.money = 1e6;
colony.startColony(Number(seed));
const program = createProgram(Number(seed), {
    people: parseInt(who),
    balanced: who.endsWith('b'),
  }),
  stories = createStories(Number(seed)),
  tally = createTally(program),
  totals = { food: 0, wages: 0, clinic: 0, donations: 0, loans: 0, other: 0 },
  seasons = [];
let fundraisers = 0,
  talks = 0,
  moves = 0,
  collectorsCame = null,
  controlVisits = 0,
  emptyNews = 0, // times the news said that a trap stayed empty
  caught = {},
  adoptionDays = 0,
  portionDay = 0,
  stolen = 0,
  out = 0,
  thinDays = 0,
  portionSum = 0,
  brokeDays = 0,
  visits = 0,
  jobs = { feed: 0, watch: 0, guard: 0, trap: 0, clean: 0, plan: 0 },
  plays = 0, // times someone played with a cat
  jumped = 0; // jobs that were not the first on someone's list

const warnings = []; // the last warning, and what came of it
// Every day of the last warning goes to what the city asks for.
function answerWarning() {
  const { need } = program.warning,
    { residents, mood, isAnnoyed } = program.neighbors,
    wanted = need === 'neighbors' ? 'talk' : 'feed',
    worst = residents.reduce((a, b) => (mood(b) > mood(a) ? b : a));
  if (program.task && program.task.kind !== wanted) program.cancel();
  if (!program.task && (wanted === 'feed' || isAnnoyed(worst)))
    program.begin(wanted, undefined, wanted === 'talk' ? worst : undefined);
}
// Answers an event, and does what the answer asks for.
function answerEvent() {
  const { question } = program,
    yes = { cats: 'all', offer: 'match', petition: 'meeting', frost: 'boxes' },
    no = { cats: 'none', offer: 'letGo', petition: 'talk', frost: 'without' };
  if (question) {
    if (planName.includes('E')) program.answer(question, yes[question.kind]);
    if (!question.choice) program.answer(question, no[question.kind]);
  }
  if (program.meetingAgreed) program.begin('meeting');
  const bowls = colony.bowlsOut(),
    spot = program.boxesLeft && quietSpot(bowls[program.boxes.length % bowls.length]);
  if (spot) program.placeBox(spot);
}
// Sends every cat to the vet that staff say is ill, once a day.
let newsRead = null;
function sendIllCats() {
  const at = stories.news.indexOf(newsRead),
    fresh = at < 0 ? stories.news : stories.news.slice(0, at);
  newsRead = stories.news[0] ?? null;
  for (const { needsVet, ids } of fresh) {
    const life = needsVet && stories.lifeOf(ids[0]);
    if (!life || life.to || program.vetRefusal(life.cat, 'treat')) continue;
    program.sendToVet(life.cat, 'treat');
    sentIll++;
  }
}
let illNotes = 0, // times staff said that a cat is ill
  sentIll = 0;
function decide() {
  answerEvent();
  if (planName === 'nothing') return;
  if (program.warning && planName.includes('r')) answerWarning();
  if (planName.includes('S') && program.money > 500) sendIllCats();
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
  const wanted = Number(planName.match(/i(\d)/)?.[1] ?? 0),
    isTime = wanted ? interviewed >= wanted && !program.task && !hiredDay : colony.today() === 1;
  if (program.staff.length < people && isTime) {
    hiredDay = colony.today();
    if (wanted) {
      // someone who was not interviewed counts as middling
      const overlooks = ({ known }) =>
          known ? (known.overlooks[0] + known.overlooks[1]) / 2 : 4 / 3,
        ranked = [...program.applicants].sort((a, b) => overlooks(a) - overlooks(b));
      for (const one of ranked.slice(0, people)) program.hire(one);
    } else program.hire(program.applicants[Number(first)]);
    while (program.staff.length < people) program.hire(program.applicants[0]);
    if (planName.includes('e')) {
      const last = program.staff.at(-1);
      program.setHours(last, 14, RULES.hours);
      program.raiseJob(last, 'guard');
      program.raiseJob(last, 'guard');
    }
    if (planName.includes('c')) {
      const last = program.staff.at(-1);
      program.setJobs(last, ['clean', ...last.jobs]);
      if (planName.includes('s')) program.setHours(last, 6, RULES.hours);
    }
    if (planName.includes('n')) {
      const last = program.staff.at(-1);
      program.setHours(last, 22, RULES.hours);
      program.raiseJob(last, 'guard');
      program.raiseJob(last, 'guard');
    }
  }
  // someone quit for want of pay
  const isShort = hiredDay && colony.today() > hiredDay + 1 && program.staff.length < people;
  if (planName.includes('w') && isShort && program.money > 900 && program.applicants.length)
    program.hire(program.applicants[0]);
  if (isRich) trapAllYear();
  if (planName.includes('t') && program.staff.length) {
    const [first] = program.staff,
      on = first.jobs.includes('trap'),
      wanted = colony.today() <= 20;
    if (on !== wanted) program.toggleTrapping(first);
    const bowls = colony.bowlsOut(),
      owned = program.traps.places.length;
    for (const { x, y } of bowls.slice(owned, 3)) program.buyTrap(colony.placeNear([x, y], 35));
  }
  const { residents, mood, isAnnoyed, isClose } = program.neighbors,
    angriest = residents.reduce((a, b) => (mood(b) > mood(a) ? b : a));
  if (planName.includes('m') && isAnnoyed(angriest) && !program.bowlMove && !program.bowlWait())
    moveBowlFrom(angriest.neighbor);
  if (/[vp]/.test(planName)) followPlans();
  if (planName.includes('b') && colony.today() >= 2) buyBowls();
  if (planName.includes('w')) return useAllTime(angriest, wanted);
  if (program.task || program.waiting) return;
  if (busy && program.visitDay === colony.today()) {
    visits++;
    program.begin('inspector');
  } else if (planName.includes('a') && isClose(angriest)) {
    talks++;
    program.begin('talk', undefined, angriest);
  } else if (/[hdu]/.test(planName) && colony.today() > 1 && readyForHomes()) {
    adoptionDays++;
    program.begin('adoption');
  } else if (people === 0 || colony.today() === 1) program.begin('feed');
  else if (busy && program.money < 600) {
    program.begin('fundraiser');
  } else if (planName.includes('v') && program.plans.current && !isAnnoyed(angriest))
    program.begin('help');
}

let interviewed = 0,
  hiredDay = 0;
// Begins the first of these that is wanted and possible now. Work on a plan and
// checking on cats are put down for all the others.
function useAllTime(angriest, wanted) {
  const { neighbors, applicants, staff } = program,
    day = colony.today(),
    begin = (...args) => {
      if (!program.yourDay.isOn() || !program.canPick(args[0])) return false;
      program.begin(...args);
      return true;
    },
    comesToday = one =>
      one.startsDay <= day && !['dayOff', 'sick', 'unpaid'].includes(program.attendance(one)),
    isUnfilled = colony.bowlsToFill().length > 0 && program.stock >= 1,
    next = applicants.find(({ known }) => !known),
    asks = interviewed < wanted && !hiredDay && next;
  if (program.canPick('inspector') && begin('inspector')) return visits++;
  if (isUnfilled && !staff.some(comesToday) && colony.hourNow() < 17 && begin('feed')) return;
  if (asks && begin('interview', next)) return interviewed++;
  const isAngry = neighbors.isAnnoyed(angriest) && day - angriest.talkedDay >= 3;
  if (isAngry && begin('talk', undefined, angriest)) return talks++;
  if (asks && colony.hourNow() < 12) return;
  const under = program.task?.kind ?? program.waiting,
    isOpen = !under || under === 'help' || under === 'watch';
  if (!isOpen) return;
  if (/[hdu]/.test(planName) && day > 1 && readyForHomes() && begin('adoption'))
    return adoptionDays++;
  const isPoor = program.money < 600 || (program.money < 1500 && !program.fundraiserIsSoon);
  if (busy && isPoor && begin('fundraiser')) return;
  if (under) return;
  if (planName.includes('v') && begin('help')) return;
  begin('watch');
}

function trapAllYear() {
  for (const worker of program.staff.slice(0, 2))
    if (!worker.jobs.includes('trap')) program.toggleTrapping(worker);
  const owned = program.traps.places.length;
  if (planName.includes('y'))
    for (const { x, y } of colony.bowlsOut().slice(owned, 3))
      program.buyTrap(colony.placeNear([x, y], 35));
  else if (!owned)
    // in rows; the few that would stand in the water, on the road, or in a building are left out
    for (let i = 0; i < 30; i++)
      program.buyTrap([
        (((i % 6) + 0.5) / 6) * colony.mapWidth(),
        ((Math.floor(i / 6) + 0.5) / 5) * colony.mapHeight(),
      ]);
}

const finished = {}; // the day each plan was finished
let vetTrips = 0,
  inHouses = 0,
  looks = 0;
function followPlans() {
  const { plans, houses } = program,
    order = ['houses', 'vet', 'records', 'permit'];
  for (const id of order) if (plans.has(id)) finished[id] ??= colony.today();
  const next = order.find(id => !plans.has(id)),
    last = program.staff.at(-1);
  if (planName.includes('p') && last && last.jobs.includes('plan') !== Boolean(next))
    program.togglePlanning(last);
  if (colony.today() >= 3 && !plans.current && next) program.startPlan(next);
  // two houses, once there is money to spare
  if (houses.length < 2 && !program.houseRefusal() && program.money > 500) {
    const bowls = colony.bowlsOut(),
      spot = quietSpot(bowls[houses.length % bowls.length]);
    if (spot) program.buyHouse(spot);
  }
  for (const { spot } of houses) inHouses += colony.catsInHouse(spot);
  if (houses.length) looks++;
  if (!plans.has('vet') || program.money < 500) return;
  for (const cat of colony.livingCats())
    if (!program.vetTripOf(cat) && !program.vetRefusal(cat, 'neuter'))
      program.sendToVet(cat, 'neuter');
}
// the spot that fits, within this many px of a bowl, that is farthest from every home, or null
function quietSpot(bowl, reach = 150, fits = colony.canPutHouse) {
  const clear = ([x, y]) =>
    Math.min(
      ...program.neighbors.residents.map(({ neighbor }) =>
        Math.hypot(neighbor.x - x, neighbor.y - y),
      ),
    );
  let best = null;
  for (let i = 0; i < 300; i++) {
    const angle = i * 2.4,
      far = 40 + (reach - 40) * Math.sqrt(i / 300),
      spot = [bowl.x + Math.cos(angle) * far, bowl.y + Math.sin(angle) * far];
    if (fits(spot) && (!best || clear(spot) > clear(best))) best = spot;
  }
  return best;
}

const firstBowls = colony.bowlCount();
function buyBowls() {
  const bowls = colony.bowlsOut(),
    bought = bowls.length - firstBowls;
  if (bought >= 2 || !program.canBuyBowl) return;
  const apart = ([x, y]) => bowls.every(bowl => Math.hypot(bowl.x - x, bowl.y - y) > 100),
    fits = spot => !program.newBowlRefusal(spot) && apart(spot),
    spot = quietSpot(bowls[bought], 300, fits);
  if (spot) program.buyBowl(spot);
}

// Fills the adoption list, the tamest first, and says if there are enough for a day.
function readyForHomes() {
  if (program.adoptionWait()) return false;
  const { homes } = program,
    people = cat => colony.characterOf(cat).people,
    known = cat => stories.knownFacts(stories.lifeOf(cat.id)).includes('people'),
    fits = cat =>
      planName.includes('d') || (known(cat) ? people(cat) > 1 / 3 : planName.includes('u')),
    // how early it is listed; for "u" those nothing is known about come last
    rank = cat => (planName.includes('u') && !known(cat) ? 0 : people(cat)),
    fitting = colony
      .livingCats()
      .filter(fits)
      .sort((a, b) => rank(b) - rank(a));
  for (const cat of fitting) homes.list(cat);
  return homes.listed.length >= 3;
}

// to the spot in reach that is farthest from every house
function moveBowlFrom({ x, y }) {
  const apart = (a, b) => Math.hypot(a.x - b.x, a.y - b.y),
    bowls = colony.bowlsOut(),
    bowl = bowls.reduce((a, b) => (apart(b, { x, y }) < apart(a, { x, y }) ? b : a)),
    clear = at => Math.min(...program.neighbors.residents.map(each => apart(each.neighbor, at)));
  let best = bowl;
  for (let i = 0; i < 300; i++) {
    const angle = i * 2.4,
      far = RULES.bowlRange * Math.sqrt(i / 300),
      spot = { x: bowl.x + Math.cos(angle) * far, y: bowl.y + Math.sin(angle) * far };
    if (
      !program.bowlRefusal(bowl, [spot.x, spot.y]) &&
      bowls.every(other => other === bowl || apart(other, spot) > 100) &&
      clear(spot) > clear(best)
    )
      best = spot;
  }
  if (clear(best) < clear(bowl) + 30) return;
  program.moveBowl(bowl, [best.x, best.y]);
  moves++;
}

const doing = new Map();
for (let day = 1; day <= colony.YEAR_DAYS && !program.dismissed && !program.ruined; day++) {
  for (let step = 0; step < colony.STEPS_PER_DAY && !program.dismissed && !program.ruined; step++) {
    if (step % 20 === 0) decide(); // some tasks can only begin within 2 hours of the day
    const complained = program.neighbors.residents.map(({ lastComplaint }) => lastComplaint);
    tally.beforeStep();
    program.step();
    if (program.warning && !warnings.length) {
      const { need, firstDay, until } = program.warning;
      warnings.push({ need, firstDay, until });
    }
    program.neighbors.residents.forEach(({ lastComplaint }, i) => {
      if (lastComplaint !== complained[i]) tally.complained(i);
    });
    tally.afterStep();
    for (const { text } of program.collectNews()) {
      if (/^Animal control/.test(text)) controlVisits++;
      if (/^The fundraiser brought in/.test(text)) fundraisers++;
      if (/^Trap \d+ has caught nothing/.test(text)) emptyNews++;
    }
    for (const { what } of program.collectCaught()) caught[what] = (caught[what] || 0) + 1;
    stories.look(program.onlookers());
    for (const { cat, eye, worries } of program.collectChecked()) {
      stories.checkedOn(cat, eye, worries);
      if (worries) illNotes++;
    }
    for (const { cat, eye, name } of program.collectPlayed()) {
      stories.playedWith(cat, eye, name);
      plays++;
    }
    for (const { cat, trip, name } of program.collectVetted()) {
      stories.takenToVet(cat, name, trip);
      vetTrips++;
    }
    for (const cat of program.collectLetters()) stories.letterAbout(cat);
    for (const { id, name } of program.collectBuried()) stories.buriedBy(id, name);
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
    interviewed,
    hiredDay,
    people: who,
    first: Number(first),
    dismissed: program.dismissed ? colony.today() : null,
    ruined: program.ruined ? colony.today() : null,
    collectorsCame,
    ...seasons.at(-1),
    totals,
    warning: warnings[0] && {
      ...warnings[0],
      passed: program.changes.some(({ cause }) => cause === 'warningPassed'),
      dismissed: program.failedWarning,
    },
    events: program.events.map(({ kind, heard, choice }) => [kind, heard, choice]),
    fundraisers,
    talks,
    moves,
    bowls: colony.bowlCount(),
    complaints: program.changes.filter(({ reason }) => /complained about/.test(reason)).length,
    controlVisits,
    traps: program.traps.places.length,
    emptyNews,
    neuteredNow: colony.livingCats().filter(colony.isNeutered).length,
    owed: Math.round(program.loans.owed()),
    late: program.changes.filter(({ reason }) => reason === say.REASONS.lateLoan).length,
    pounds: Math.round(out),
    poundsStolen: Math.round(stolen),
    averagePortion: Number((portionSum / colony.YEAR_DAYS).toFixed(2)),
    thinDays,
    visits,
    brokeDays,
    emptyDays: program.changes.filter(({ reason }) => reason === say.REASONS.empty).length,
    staff: program.staff.map(({ came, sick, history, truth }) => ({
      came,
      sick,
      off: history.filter(({ away }) => away === 'dayOff').length,
      filled: history.reduce((sum, { feed }) => sum + feed, 0),
      overlooked: history.reduce((sum, { overlooked }) => sum + overlooked, 0),
      truth: Number(truth.overlooks.toFixed(1)),
      eye: Number(truth.eye.toFixed(2)),
    })),
    caught,
    jobs,
    jumped,
    plays,
    factsPerCat: Number(
      (
        here.reduce((sum, life) => sum + stories.knownFacts(life).length, 0) / (here.length || 1)
      ).toFixed(1),
    ),
    adoptionDays,
    finished,
    vetTrips,
    illNotes,
    sentIll,
    catsInHouses: Number((inHouses / (looks || 1)).toFixed(1)),
    ...tally.result(),
    ...colony.tallies(),
    seasons: seasons.map(({ cats, money, confidence }) => [cats, money, confidence]),
  }),
);
