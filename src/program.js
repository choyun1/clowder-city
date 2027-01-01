// @ts-check
// The player's side of the game: time, money, staff, and the city's
// confidence. It runs the colony one step at a time and knows nothing about
// the page. The rules are from docs/design/staff.md and
// docs/design/first-playable-version.md. Every number in RULES is a guess, to
// be tuned by playing, unless it says otherwise.
import * as colony from './colony.js';
import * as say from './messages.js';
import { makePersona } from './people-looks.js';
import { daysOf, eventsOfYear, EVENTS } from './events.js';
import { isMet, warningAfter, WARNING } from './last-warning.js';
import { createLoans, LATE, COLLECTORS } from './loans.js';
import { createHomes, HOMES } from './homes.js';
import { createNeighbors } from './neighbors.js';
import { createPlans, EFFECTS, planSpeed } from './plans.js';
import { createTraps, isQuiet, TRAPS } from './traps.js';
import { canPutDown, createYourDay, isLong, TASK_HOURS, YOUR_DAY } from './your-day.js';

export const RULES = {
  money: 3000, // dollars at the start
  bag: 320, // ounces: 20 pounds
  bagPrice: 100, // dollars; far more than dry food costs in a shop, so that food matters beside wages
  bags: 1, // in the storeroom at the start
  portion: 1.5, // ounces of food a cat a day you ask for, until you change it
  portionStep: 0.25,
  portions: [0.5, 4], // the least and most you can ask for
  miscount: 0.3, // how far off someone who notices nothing can be about how much is needed
  lowDays: 2, // days of food left when you are warned
  grant: 2400, // dollars at the start of each later season, at 60 confidence
  grantMiddle: 60, // each point of confidence above or below this is worth `grantPoint` more or less
  grantPoint: 10, // dollars
  donations: 0.25, // dollars a day for each point of confidence
  fundraiser: 600,
  fundraiserRest: 10, // days; sooner than this it brings in half

  hireCost: 200,
  // The wage, hours, and extra pay follow real ones; sources are in
  // docs/design/staff.md, section 2.
  wage: 15, // dollars an hour
  nightPremium: 0.2, // the top of what is common in the US, or a little above
  overtimeAfter: 8, // hours in a day
  overtimePremium: 0.5,
  nightFrom: 22, // night hours, for pay: 10 pm to 6 am
  nightTo: 6,
  firstHour: 9, // the hours of someone new, until the player changes them
  hours: 8,
  mostHours: 12,
  treat: 120, // dollars for the vet to heal a cat; half of it with the vet partner (plans.js)
  tellAgain: 7, // days until staff tell you again that the same cat is ill
  unpaidDays: 3, // days without pay before someone quits
  applicants: 3, // people waiting at any time
  newApplicantDays: [2, 5], // how long until the next one, at random
  adPrice: 50, // dollars; a guess
  adBrings: 3, // people who apply the morning after a job ad
  // Staff have one day off a week, are rarely sick, and overlook a bowl now and then
  // (docs/design/days-off-and-careless-work.md).
  sickChance: 0.03, // on each day they should work
  mostInARow: 6, // days; whoever has worked this many takes the next one off
  mostOverlooked: 4, // bowls in 10, by the most careless applicant

  // How someone picks their next job: points for its place on their list, up to
  // `liking` more or less for how they feel about it, up to `nearness` more for
  // being right beside it and none from `nearRange` px away.
  jobPoints: [100, 60, 35, 20, 10, 5], // for the first job on the list, the second, and so on
  liking: 15,
  nearness: 50,
  nearRange: 400,
  fillHours: 0.25, // time at a bowl
  checkHours: 0.21, // time to look a cat over: 0.8 seconds at Normal speed, long enough to see (Cho)
  checkAgain: 16, // hours before anyone checks on the same cat again, so once a day
  playHours: [1 / 6, 1 / 2], // how long someone plays with a cat, by how much they like cats
  playApart: 22, // px; someone walks up this close to a cat to play with it
  playRange: 300, // px, how far someone with nothing to do goes to play
  buryHours: 0.25, // time to bury a dead cat
  yardHours: 0.32, // time to clean a neighbor's yard: 1.2 seconds at Normal speed (Cho)
  planHours: 1, // time on the plan before looking for other work
  guardHours: 0.5, // time beside a bowl to keep raccoons off, before looking for other work
  yourEye: 0.6, // how much you notice about cats, 0 to 1

  confidence: 50, // at the start; the game is lost at 0, except during a last warning
  emptyDay: -3, // nobody fed the cats and nothing is left in the bowls
  thinDay: -1, // more than a third of the cats look thin
  thinShare: 1 / 3,
  fedSeason: 8, // a season with at most `emptyDaysAllowed` days of empty bowls
  emptyDaysAllowed: 2,
  worried: 20, // below this comes the last warning (last-warning.js)

  inspectorBelow: 40, // confidence under which the city sends an inspector
  inspectorNotice: 2, // days between hearing of the visit and the visit
  inspectorRest: 10, // days between visits, at least
  inspectorIgnored: -4,
  inspectorPleased: 4,
  inspectorDispleased: -2,
  complaint: -5, // a neighbor complains to the city
  catTaken: -4, // animal control takes a cat
  neuteredEach: 10, // cats, for each `neutered` points
  neutered: 4,
  quietSeason: 4, // a season with no complaints
  askNeighborsBelow: 30, // confidence under which the city asks the neighbors, once a season
  annoyedNeighbor: -2,
  calmNeighbor: 1,
  // for the ten cats the city asks the player to take (events.js)
  tookAll: 4,
  tookHalf: 1,
  tookNone: -4,
  bowlPrice: 20, // dollars for another bowl; a guess
  bowlRest: 7, // days between moving one bowl and the next
  bowlRange: 250, // px it can be moved at once

  councilMoney: 1000, // once a year
  councilPrice: -10, // confidence
  councilStrings: 14, // days during which the city must approve every hire
};
// what happens when the player does nothing about an event
/** @type {Record<EventKind, EventChoice>} */
const LEAST = { cats: 'none', offer: 'letGo', petition: 'talk', frost: 'without' };
// every job there is; someone new does the first three, until the player changes it
/** @type {Job[]} */
export const JOBS = ['feed', 'watch', 'guard', 'trap', 'clean', 'plan'];
const LOOK_AT = Math.round(colony.STEPS_PER_DAY * 0.3) + 2; // just after the simulator updates the neighbors, about 1 pm
/** @type {Record<WarningNeed, NonNullable<Notice['place']>>} */
const WARNED_PLACES = { food: 'food', neighbors: 'neighbors', loans: 'money' }; // the window that helps
const EMPTY = 1.5; // ounces; less than this in all the bowls together is nothing to a cat

// The lowest and highest each trait can be. overlooks is bowls in 10,
// food is percent more or less than the player asked for.
/** @type {Record<Trait, Span>} */
export const SCALES = {
  overlooks: [0, RULES.mostOverlooked],
  food: [-30, 30],
  eye: [0, 1],
  likes: [-1, 1],
};
const WIDTHS = [0.2, 0.5, 1]; // how much of the scale one interview leaves open

/** @param {number} hour 0 to 24 */
export const isNightHour = hour => hour >= RULES.nightFrom || hour < RULES.nightTo;
// Dollars an hour at this time of day, for someone this many hours into their
// shift. Overtime counts on top of night pay.
/**
 * @param {number} hour
 * @param {number} into
 */
export const payRate = (hour, into) =>
  RULES.wage *
  (isNightHour(hour) ? 1 + RULES.nightPremium : 1) *
  (into >= RULES.overtimeAfter ? 1 + RULES.overtimePremium : 1);
// what someone costs a day if they come
/**
 * @param {number} from
 * @param {number} hours
 * @param {number} [raise] dollars an hour on top
 */
export function wageFor(from, hours, raise = 0) {
  let pay = raise * hours;
  for (let i = 0; i < hours; i++) pay += payRate((from + i) % 24, i);
  return pay;
}

// In a balanced game the first applicants are equally good on the whole: how
// careful and how observant they are, each from 0 to 1, add up to the same for all
// of them. Care counts three times, and none of them is very careless, since
// overlooked bowls hurt the cats most. The numbers are guesses.
export const BALANCE = {
  care: 3,
  total: 2.5, // of 4 points
  range: [0.5, 0.833], // of care: from 2 overlooked bowls in 10 down to 0.7
  // The least their care differs, so that they are different people. The range has to be
  // more than 4 times this, or two people could leave no room for a third.
  apart: 0.08,
};

// `people` picks who applies: the same number always gives the same people.
/**
 * @param {number} seed
 * @param {{ people?: number, balanced?: boolean, coming?: { kind: EventKind, heard: number }[] }} [rules] coming is what happens this year
 */
export function createProgram(
  seed,
  { people = 0, balanced = false, coming = eventsOfYear(seed) } = {},
) {
  const random = colony.randomFrom(seed + 2 + people * 7),
    careRandom = colony.randomFrom(colony.scatter(seed * 103 + people)); // for overlooked bowls
  /** @type {Applicant[]} */
  const applicants = [];
  /** @type {Employee[]} */
  const staff = [];
  /** @type {ConfidenceChange[]} */
  const changes = []; // newest first
  /** @type {Notice[]} */
  const news = []; // what the page has not collected yet
  /** @type {Employee[]} */
  const arrivals = []; // who came to work, which happens too often to be news
  let bowlDayBegan = 0; // the step at which the bowls were last due to be filled again
  /** @type {{ cat: Cat, eye: number, worries: string | null }[]} */
  const checked = []; // cats someone has just checked on, not collected yet
  /** @type {{ cat: Cat, eye: number, name: string }[]} */
  const played = []; // cats someone has just played with, not collected yet
  /** @type {{ id: number, name: string }[]} */
  const buried = []; // dead cats by number, and who buried them, not collected yet
  // apart from the other random numbers, so that playing changes nothing else
  const playRandom = colony.randomFrom(seed * 31 + people);
  /** @type {Map<number, number>} */
  const lastChecked = new Map(); // by cat id, the step it was last checked on
  const loans = createLoans(),
    neighbors = createNeighbors(seed),
    traps = createTraps(),
    homes = createHomes();
  // of its own, so that an adoption day changes nothing else that is left to chance
  const homeRandom = colony.randomFrom(seed * 37 + people);
  const plans = createPlans();
  /** @type {CatHouse[]} */
  const houses = []; // bought once the plan for them is finished
  /** @type {Map<number, number>} */
  const lastWorry = new Map(); // by cat id, the day someone last told the player that it is ill
  /** @type {VetCall[]} */
  let vetCalls = []; // cats that staff are to take to the vet
  /** @type {{ cat: Cat, trip: VetTrip, name: string }[]} */
  const vetted = []; // cats someone has just taken to the vet, not collected yet
  /** @type {{ cat: Cat, day: number }[]} */
  let letters = []; // from new families, and the day each comes
  /** @type {Cat[]} */
  const lettersCame = []; // cats a letter has come about, not collected yet
  /** @type {number[]} */
  const income = []; // sums that came at once, not collected yet; daily donations are left out
  /** @type {{ cat: Cat, what: Catch }[]} */
  const caught = []; // cats that were in the player's traps, not collected yet
  let money = RULES.money,
    confidence = RULES.confidence,
    steps = 0,
    peopleSeen = people * 1000, // the number of the latest applicant; each number is one person
    nextApplicantDay = 0,
    stock = RULES.bag * RULES.bags, // ounces in the storeroom
    ordered = 0, // bags that come tomorrow morning
    ads = 0, // job ads that bring people tomorrow morning
    portion = RULES.portion,
    outToday = 0, // ounces put in the bowls
    emptyDays = 0, // this season
    fundraiserDay = -Infinity, // when the last one ended
    outDay = 0, // when the food last ran out
    approvalUntil = 0, // the last day the city must approve hires
    visitDay = 0, // the day the inspector comes; 0 if no visit is planned
    lastVisit = -Infinity,
    askedCouncil = false,
    ruined = false, // the collectors' time ran out
    worried = false,
    warned = false, // the last warning comes once a year
    isLetGo = false, // the player did not do what the last warning asked
    complaints = 0, // this season
    askedNeighbors = false, // this season
    neutered = 0, // cats, by the player's traps
    emptyToday = 0, // traps that were empty once too often today, for the news at the end of the day
    taken = 0, // cats animal control has taken so far
    adoptionDay = -Infinity, // when the last one ended
    bowlDay = -Infinity; // when the last bowl was picked to be moved
  /** @type {Resident | null} */
  let controlAt = null; // the house animal control comes to tomorrow
  /** @type {{ bowl: Bowl, spot: Point, since: number } | null} */
  let bowlMove = null; // whoever fills this bowl next moves it
  const yourDay = createYourDay();
  /** @type {Task | null} */
  let task = null;
  /** @type {TaskKind | null} */
  let waiting = null; // the task that begins when the player's next working day does
  /** @type {Warning | null} */
  let warning = null; // what the city asks for now
  const eventRandom = colony.randomFrom(colony.scatter(seed * 137 + people));
  /** @type {YearEvent[]} */
  const events = []; // what the player has heard of so far, oldest first
  /** @type {{ spot: Point, standing: object }[]} */
  const boxes = []; // winter boxes on the map
  let boxesLeft = 0, // borrowed, and not placed yet
    meetingAgreed = false; // the player has chosen a street meeting and not held it
  /** @type {Helper | null} */
  let you = null; // the player, while checking on cats
  /** @returns {Ledger} */
  const emptyLedger = () => ({ food: 0, wages: 0, clinic: 0, donations: 0, loans: 0, other: 0 });
  let ledger = emptyLedger(),
    yesterday = emptyLedger();
  /** @type {FoodLog | null} */
  let foodYesterday = null;
  // what to put in each bowl, for someone who puts out this share of what is asked
  const bowlful = (/** @type {number} */ share) =>
    (portion * colony.catsCounted() * share) / colony.bowlCount();

  /**
   * @param {Message} message
   * @param {Notice['place']} [place]
   * @param {Employee | Applicant} [about] whose card a click on the news opens
   */
  const tell = (message, place = 'you', about) => news.push({ ...message, place, about });
  const between = (/** @type {number} */ low, /** @type {number} */ high) =>
    low + random() * (high - low);

  // ---------- applicants ----------
  // The simulator gives everyone a name of its own. The game skips people whose
  // simulator name is taken, as it did before it chose names itself, so that a
  // street still gets the same people.
  /** @type {WeakMap<Caretaker, string>} */
  const firstNames = new WeakMap();
  /** @param {boolean} [isBalanced] */
  function findApplicant(isBalanced = false) {
    let person;
    const others = [...applicants, ...staff],
      taken = others.map(({ person }) => firstNames.get(person));
    do person = colony.makePerson(++peopleSeen);
    while (taken.includes(person.name) && peopleSeen % 50); // give up when names run out
    firstNames.set(person, person.name);
    const { care: drawn, generosity } = colony.traitsOf(person),
      { care, eye } = isBalanced ? shareOutPoints() : { care: drawn, eye: random() },
      /** @type {Record<Trait, number>} */
      truth = {
        overlooks: (1 - care) * RULES.mostOverlooked,
        food: (generosity - 1) * 100,
        eye,
        likes: between(-1, 1),
      };
    // two in three praise what they are really best at; the rest just talk
    const claims = say.CLAIMED,
      best = claims.reduce((a, b) => (goodness(truth, b) > goodness(truth, a) ? b : a)),
      claim = random() < 2 / 3 ? best : claims[Math.floor(random() * claims.length)];
    // random numbers of their own, so that names and looks change nothing else in the game
    const { name, look } = makePersona(
      colony.randomFrom(colony.scatter(seed * 101 + peopleSeen)),
      person.age0,
      [...others, ...neighbors.residents].map(({ name }) => name),
      others.map(({ look }) => look.clothes),
    );
    colony.rename(person, name);
    applicants.push({
      person,
      name,
      age: person.age0,
      look,
      claim,
      truth,
      known: null,
      interviews: 0,
    });
  }
  // the points every balanced applicant gets, spread by chance
  function shareOutPoints() {
    const others = applicants.map(({ truth }) => goodness(truth, 'overlooks'));
    let care = 0,
      eye = 0;
    do {
      care = between(BALANCE.range[0], BALANCE.range[1]);
      eye = BALANCE.total - BALANCE.care * care;
    } while (eye < 0 || eye > 1 || others.some(other => Math.abs(other - care) < BALANCE.apart));
    return { care, eye };
  }
  // a place among the applicants is free: someone new comes in a few days
  function awaitApplicant() {
    const [soonest, latest] = RULES.newApplicantDays;
    nextApplicantDay = colony.today() + Math.floor(between(soonest, latest + 1));
  }
  /** @param {Applicant} applicant */
  function removeApplicant(applicant) {
    if (task && task.applicant === applicant) task = null;
    if (applicants.length === RULES.applicants) awaitApplicant();
    applicants.splice(applicants.indexOf(applicant), 1);
  }

  // The first interview gives a range for each trait, of a width left to
  // chance; each later one halves it. The truth is always inside, anywhere in it.
  /** @param {Applicant} applicant */
  function interview(applicant) {
    const known = /** @type {Record<Trait, Span>} */ ({});
    for (const trait of say.TRAITS) {
      const truth = applicant.truth[trait],
        [low, high] = applicant.known?.[trait] ?? SCALES[trait],
        share = applicant.known ? 0.5 : WIDTHS[Math.floor(random() * WIDTHS.length)],
        width = (high - low) * share,
        // slid so that it holds the truth and stays inside the range before it
        start = between(Math.max(low, truth - width), Math.min(truth, high - width));
      known[trait] = [start, start + width];
    }
    applicant.known = known;
    applicant.interviews++;
  }

  // ---------- confidence ----------
  /**
   * @param {number} amount
   * @param {Cause} cause
   * @param {string | number} [detail] who complained, or how many cats it is about
   */
  function changeConfidence(amount, cause, detail = 1) {
    const words = /** @type {string | ((detail: string | number) => string)} */ (
        say.REASONS[cause]
      ),
      reason = typeof words === 'string' ? words : words(detail);
    confidence = Math.max(0, Math.min(100, confidence + amount));
    changes.unshift({
      day: colony.today(),
      amount,
      reason,
      cause,
      count: typeof detail === 'number' ? detail : 1,
    });
    if (confidence < RULES.worried && !warned && warn()) return;
    if (confidence < RULES.worried && !worried) tell(say.PROGRAM.worried(reason), 'money');
    worried = confidence < RULES.worried;
  }
  // Gives the last warning, if the latest loss is one that can lead to it.
  function warn() {
    const today = colony.today(),
      // A day that has just begun is the first of the 7. One that is half over is not.
      firstDay = steps % colony.STEPS_PER_DAY ? today + 1 : today;
    warning = warningAfter(changes, {
      today,
      firstDay,
      yearDays: colony.YEAR_DAYS,
      permit: plans.has('permit'),
    });
    if (!warning) return false;
    warned = worried = true;
    visitDay = 0; // no inspector comes during a warning
    // with less patience all around, there would be no calming anyone just then
    const petition = isOn('petition');
    if (petition) endPetition(petition);
    tell(say.PROGRAM.warned(warning, WARNING), WARNED_PLACES[warning.need]);
    return true;
  }
  /** @returns {StreetNow} */
  const streetNow = (today = colony.today()) => ({
    today,
    manyThin: manyThin(),
    close: neighbors.residents.filter(neighbors.isClose).length,
    lastComplaint: Math.max(...neighbors.residents.map(({ lastComplaint }) => lastComplaint)),
    overdue: loans.collectors ? 1 : loans.open.filter(({ missed }) => missed).length,
  });
  /**
   * @param {number} day the one that just ended
   * @param {boolean} fed whether there was food that day
   */
  function checkWarning(day, fed) {
    if (!warning || day < warning.firstDay) return;
    warning.fed.push(fed);
    if (day < warning.until) return;
    const met = isMet(warning, streetNow(day)),
      { dismisses } = warning;
    warning = null;
    if (met) {
      tell(say.PROGRAM.warningPassed);
      changeConfidence(WARNING.passed, 'warningPassed');
    } else if (dismisses) isLetGo = true;
    else tell(say.PROGRAM.warningFailed);
  }
  // Nobody is dismissed this close to the end of the year.
  const isSafe = () => colony.today() > colony.YEAR_DAYS - WARNING.safeDays;
  const manyThin = () => {
    const cats = colony.livingCats();
    return cats.filter(colony.isThin).length > cats.length * RULES.thinShare;
  };

  // ---------- events ----------
  // The event of this kind that the player has heard of and that is not over yet.
  /** @param {EventKind} kind */
  const isOn = kind => events.find(event => event.kind === kind && !event.over);
  // On the morning of a day: what begins, what is over, and what the player hears of.
  function moveEvents() {
    const today = colony.today();
    for (const event of events) {
      if (event.over) continue;
      if (today === event.starts) {
        // the page waits for an answer, but a script may give none
        if (!event.choice) answer(event, LEAST[event.kind]);
        begins(event);
      }
      if (today === event.ends + 1) isOver(event);
    }
    const next = coming.find(({ heard }) => heard === today);
    // An event is left out when there is trouble enough, and not put off.
    if (!next || warning || loans.collectors) return;
    const employee =
      next.kind === 'offer' ? (staff[Math.floor(eventRandom() * staff.length)] ?? null) : null;
    if (next.kind === 'offer' && !employee) return;
    /** @type {YearEvent} */
    const event = { ...next, ...daysOf(next.kind, today), choice: null, employee, over: false };
    events.push(event);
    tell(say.YEAR_EVENTS.heard(event), 'you', employee ?? undefined);
  }
  /** @param {YearEvent} event */
  function begins({ kind, choice, employee }) {
    if (kind === 'cats' && choice !== 'none') {
      const count = choice === 'all' ? EVENTS.cats.all : EVENTS.cats.half,
        [youngest, oldest] = EVENTS.cats.grownUp;
      colony.settleCats(count, [youngest, oldest], eventRandom);
      tell(say.PROGRAM.catsSettled(count), 'cats');
    } else if (kind === 'offer' && choice === 'letGo') {
      if (!employee || !staff.includes(employee)) return;
      payWages(Math.min(money, employee.earned + employee.owed));
      remove(employee);
      tell(say.PROGRAM.tookOffer(employee.name), 'staff');
    } else if (kind === 'petition') {
      colony.setPatience(EVENTS.petition.patience);
      tell(say.PROGRAM.petition, 'neighbors');
    } else if (kind === 'frost') {
      colony.setCold(EVENTS.frost.cold);
      tell(say.PROGRAM.frost);
    }
  }
  /** @param {YearEvent} event */
  function isOver(event) {
    const { kind } = event;
    event.over = true;
    if (kind === 'petition') endPetition(event);
    else if (kind === 'frost') {
      colony.setCold(1);
      for (const { standing } of boxes) colony.removeHouse(standing);
      boxes.length = boxesLeft = 0;
      tell(say.PROGRAM.frostOver);
    }
  }
  // After its last day, or sooner when a last warning begins.
  /** @param {YearEvent} petition */
  function endPetition(petition) {
    const began = colony.today() >= petition.starts;
    petition.over = true;
    // one that is being organized can still be held
    if (task?.kind !== 'meeting' && waiting !== 'meeting') {
      meetingAgreed = false;
      yourDay.finish('meeting');
    }
    colony.setPatience(1);
    if (began) tell(say.PROGRAM.petitionOver, 'neighbors');
  }
  /**
   * @param {YearEvent} event
   * @param {EventChoice} choice
   */
  function answer(event, choice) {
    if (event.choice || (choice === 'boxes' && money < EVENTS.frost.boxesPrice)) return;
    event.choice = choice;
    if (choice === 'all') changeConfidence(RULES.tookAll, 'tookAll', EVENTS.cats.all);
    else if (choice === 'half') changeConfidence(RULES.tookHalf, 'tookHalf', EVENTS.cats.half);
    else if (choice === 'none') changeConfidence(RULES.tookNone, 'tookNone');
    else if (choice === 'match' && event.employee) event.employee.raise += EVENTS.offer.raise;
    else if (choice === 'boxes') {
      money -= EVENTS.frost.boxesPrice;
      ledger.other -= EVENTS.frost.boxesPrice;
      boxesLeft = EVENTS.frost.boxes;
    } else if (choice === 'meeting') {
      meetingAgreed = true;
      if (!task && !waiting) begin('meeting'); // or later, when the player picks it
    }
  }

  // ---------- staff at work ----------
  // The best next job for someone, or null if there is nothing to do.
  /** @param {Helper} worker */
  function chooseJob(worker) {
    const here = colony.positionOf(worker.person),
      others = you ? [...staff, you] : staff,
      trapping = worker.jobs.includes('trap') ? trapJob(worker) : null;
    if (worker.minding && trapping) return { ...trapping, why: null };
    worker.minding = false;
    const call = vetCall(worker);
    if (call)
      return {
        job: /** @type {Job} */ ('watch'),
        place: /** @type {Point} */ ([call.cat.x, call.cat.y]),
        cat: call.cat,
        vet: call,
        bowl: null,
        opens: null,
        buries: null,
        yard: null,
        why: null,
      };
    const /** @type {(place: Point) => number} */
      nearness = ([x, y]) =>
        RULES.nearness * Math.max(0, 1 - Math.hypot(x - here.x, y - here.y) / RULES.nearRange),
      /** @type {{ job: Job, place: Point, bowl: Bowl | null, cat: Cat | null, opens: TrapPlace | null, buries: Remains | null, yard: Resident | null, near: number, liking: number, score: number }[]} */
      options = [];
    worker.jobs.forEach((job, rank) => {
      const liking =
          RULES.liking *
          worker.likes *
          { feed: -1, watch: 1, guard: 0, trap: 0, clean: 0, plan: 0 }[job],
        /** @type {(place: Point, bowl: Bowl | null, cat: Cat | null, more?: { opens?: TrapPlace, buries?: Remains, yard?: Resident }) => void} */
        add = (place, bowl, cat, { opens = null, buries = null, yard = null } = {}) => {
          // There is nearly always a cat close by, and that must not keep anyone
          // from the empty bowl they are standing next to.
          const near = cat ? 0 : nearness(place);
          options.push({
            job,
            place,
            bowl,
            cat,
            opens,
            buries,
            yard,
            near,
            liking,
            score: RULES.jobPoints[rank] + liking + near,
          });
        };
      if (job === 'trap') {
        if (trapping?.opens) add(trapping.place, null, null, { opens: trapping.opens });
      } else if (job === 'feed') {
        if (stock < 1) return;
        for (const { bowl, place } of colony.bowlsToFill())
          // a bowl waits while there is a trap open beside it: hungry cats are the ones that walk in
          if (!colony.isTaken(bowl) && !colony.isTrappedAt(bowl) && !overlooks(worker, bowl))
            add(place, bowl, null);
      } else if (job === 'clean') {
        const free = colony
          .bodiesOut()
          .filter(({ body }) => !others.some(({ doing }) => doing?.buries === body));
        for (const { body, place } of free) add(place, null, null, { buries: body });
        // yards can wait until no dead cat is left to bury
        if (!free.length)
          for (const yard of neighbors.yardsToClean(colony.today()))
            if (!others.some(({ doing }) => doing?.yard === yard)) {
              const { x, y } = yard.neighbor;
              add(colony.placeNear([x, y], 40), null, null, { yard });
            }
      } else if (job === 'plan') {
        // at the office; as many as the player likes
        const { x, y } = colony.officeAt();
        if (plans.current) add(colony.placeNear([x, y], 90), null, null);
      } else if (job === 'guard') {
        // stay with the bowl they are at while there is food in it
        for (const { bowl, place } of colony.bowlsToGuard())
          if (!others.some(other => other !== worker && other.doing?.guards === bowl))
            add(place, bowl, null);
      } else {
        // Of the half that nobody has looked at for longest, the nearest one: every
        // cat gets a turn, without a walk across the map for each.
        const lastSeen = (/** @type {Cat} */ cat) => lastChecked.get(cat.id) ?? -1,
          away = (/** @type {Cat} */ cat) => Math.hypot(cat.x - here.x, cat.y - here.y),
          rested = steps - RULES.checkAgain * colony.STEPS_PER_HOUR,
          free = colony
            .livingCats()
            .filter(
              cat =>
                colony.isAbout(cat) &&
                (!lastChecked.has(cat.id) || lastSeen(cat) < rested) &&
                !others.some(({ doing }) => doing?.cat === cat),
            )
            .sort((a, b) => lastSeen(a) - lastSeen(b)),
          due = free.slice(0, Math.ceil(free.length / 2)).sort((a, b) => away(a) - away(b));
        if (due.length) add([due[0].x, due[0].y], null, due[0]);
      }
    });
    if (!options.length) return null;
    const best = options.reduce((a, b) => (b.score > a.score ? b : a)),
      first = options
        .filter(({ job }) => job === worker.jobs[0])
        .reduce(
          (/** @type {typeof best | null} */ a, b) => (a && a.score >= b.score ? a : b),
          null,
        );
    /** @type {Doing['why']} */
    let why = null;
    if (!first) why = 'nothing';
    else if (best.job !== first.job)
      why = best.near - first.near >= best.liking - first.liking ? 'near' : 'likes';
    return { ...best, vet: null, why };
  }

  // The next thing to do with the traps: open the nearest one nobody has opened
  // today, or wait beside those that are open. Null if there is neither. No trap
  // is opened that could catch a cat there is no money to neuter.
  /** @param {Helper} worker */
  function trapJob(worker) {
    const { x, y } = colony.positionOf(worker.person),
      others = you ? [...staff, you] : staff,
      open = traps.places.filter(place => place.open),
      away = (/** @type {TrapPlace} */ { spot }) =>
        spot ? Math.hypot(spot[0] - x, spot[1] - y) : Infinity,
      ready =
        money < surgeryPrice() * (open.length + 1)
          ? []
          : traps
              .ready(colony.today())
              .filter(
                place => !others.some(other => other !== worker && other.doing?.opens === place),
              )
              .sort((a, b) => away(a) - away(b)),
      next = ready[0] ?? null,
      stay = open.sort((a, b) => away(a) - away(b))[0],
      spot = next?.spot ?? stay?.spot;
    if (!spot) return null;
    return {
      job: /** @type {Job} */ ('trap'),
      place: next ? spot : colony.placeNear(spot, TRAPS.stand),
      bowl: null,
      cat: null,
      opens: next,
      buries: null,
      yard: null,
      vet: null,
    };
  }

  // Whether someone overlooks a bowl today. It is decided the first time they could fill
  // it, and again for each new day of the bowls, which begins at dawn.
  /**
   * @param {Helper} worker
   * @param {Bowl} bowl
   */
  function overlooks(worker, bowl) {
    const { truth, today, overlooked } = /** @type {Employee} */ (worker);
    if (!truth) return false; // the player sees them all
    let missed = overlooked.get(bowl);
    if (!missed) {
      missed = { is: careRandom() * 10 < truth.overlooks, workDay: today };
      overlooked.set(bowl, missed);
    }
    return missed.is;
  }
  /** @param {Helper} worker */
  const hasBowlToFill = worker => colony.bowlsToFill().some(({ bowl }) => !overlooks(worker, bowl));
  // A new day begins for the bowls. Those that somebody overlooked the day before, and
  // that nobody else filled, are noted for the staff member's card.
  function endBowlDay() {
    for (const { overlooked } of staff) {
      for (const [bowl, { is, workDay }] of overlooked)
        if (is && workDay && colony.lastFilled(bowl) < bowlDayBegan) workDay.overlooked++;
      overlooked.clear();
    }
    bowlDayBegan = colony.stepNow();
  }

  // ---------- the vet ----------
  const surgeryPrice = () => (plans.has('vet') ? EFFECTS.surgery : TRAPS.surgery),
    tripPrice = (/** @type {VetTrip} */ trip) =>
      trip === 'treat' ? (plans.has('vet') ? EFFECTS.treat : RULES.treat) : surgeryPrice();
  // The nearest cat this person can take to the vet now, whatever their jobs are. The
  // player asked for it by name, so it comes before the list.
  /** @param {Helper} worker */
  function vetCall(worker) {
    if (!vetCalls.length) return null;
    const here = colony.positionOf(worker.person),
      away = (/** @type {VetCall} */ { cat }) => Math.hypot(cat.x - here.x, cat.y - here.y),
      others = you ? [...staff, you] : staff;
    return (
      vetCalls
        .filter(
          call =>
            colony.isAbout(call.cat) &&
            colony.letsCarry(call.cat, worker.person) &&
            !vetRefusal(call.cat, call.trip) &&
            !others.some(other => other !== worker && other.doing?.vet === call),
        )
        .sort((a, b) => away(a) - away(b))[0] ?? null
    );
  }
  // Why a cat cannot be sent to the vet, or null if it can.
  /**
   * @param {Cat} cat
   * @param {VetTrip} trip
   * @returns {'plan' | 'away' | 'young' | 'neutered' | 'nursing' | 'trust' | 'money' | null}
   */
  function vetRefusal(cat, trip) {
    if (trip === 'neuter' && !plans.has('vet')) return 'plan';
    if (cat.dead || cat.held || cat.inTrap) return 'away';
    if (colony.isUnweaned(cat)) return 'young';
    if (trip === 'neuter') {
      if (colony.isNeutered(cat)) return 'neutered';
      if (!colony.isOldEnoughToNeuter(cat)) return 'young';
      if (colony.kittensInNest(cat)) return 'nursing';
    }
    if (!staff.some(({ person }) => colony.letsCarry(cat, person))) return 'trust';
    return money < tripPrice(trip) ? 'money' : null;
  }
  /**
   * @param {Helper} worker
   * @param {VetCall} call
   */
  function goToVet(worker, call) {
    vetCalls = vetCalls.filter(other => other !== call);
    const { cat, trip } = call;
    if (vetRefusal(cat, trip) || !colony.letsCarry(cat, worker.person)) return;
    if (trip === 'neuter') payForNeutering();
    else payClinic(tripPrice('treat'));
    colony.takeToVet(cat, worker.person, trip);
    vetted.push({ cat, trip, name: nameOf(worker) });
  }

  // Who tells the player that this cat should see the vet, or null. Only someone the cat
  // would let carry it there does, since there is nothing to decide about the others.
  /**
   * @param {Helper} worker
   * @param {Cat} cat
   */
  function worriesAbout(worker, cat) {
    const today = colony.today(),
      last = lastWorry.get(cat.id) ?? -Infinity;
    if (!colony.needsVet(cat) || !colony.letsCarry(cat, worker.person)) return null;
    if (today - last < RULES.tellAgain || vetCalls.some(call => call.cat === cat)) return null;
    lastWorry.set(cat.id, today);
    return nameOf(worker);
  }

  /** @param {Helper} worker */
  const nameOf = worker => (worker === you ? 'you' : /** @type {Employee} */ (worker).name);
  // Counts the bowl someone has just filled, for the list of what they did.
  /** @param {Helper} worker */
  function noteBowl({ doing, today }) {
    if (!doing || !today) return;
    if (doing.fills && colony.lastFilled(doing.fills) >= doing.began) today.feed++;
  }
  // Whether someone plays with a cat is up to both: how much the person would
  // rather be with cats than with bowls, and how playful and tame the cat is.
  // Nobody plays while a bowl they could fill stands empty.
  /** @param {Helper} worker */
  const joyOf = worker => (1 + worker.likes) / 2; // 0 to 1
  /**
   * @param {Helper} worker
   * @param {Cat} cat
   */
  const wantToPlay = (worker, cat) =>
    colony.canPlay(cat) &&
    !(worker.jobs.includes('feed') && stock >= 1 && hasBowlToFill(worker)) &&
    playRandom() < 2 * joyOf(worker) * colony.playsWith(cat, worker.person);
  // Someone with nothing to do may go and play with the cat nearby that likes it most.
  /** @param {Helper} worker */
  function findPlaymate(worker) {
    const here = colony.positionOf(worker.person),
      others = you ? [...staff, you] : staff,
      near = colony
        .livingCats()
        .filter(
          cat =>
            colony.canPlay(cat) &&
            Math.hypot(cat.x - here.x, cat.y - here.y) < RULES.playRange &&
            !others.some(({ doing }) => doing?.cat === cat),
        )
        .sort((a, b) => colony.playsWith(b, worker.person) - colony.playsWith(a, worker.person));
    return near[0] && wantToPlay(worker, near[0]) ? near[0] : null;
  }
  /**
   * @param {Helper} worker
   * @param {Cat} cat
   */
  function play(worker, cat) {
    const { person } = worker,
      [shortest, longest] = RULES.playHours,
      hours = shortest + (longest - shortest) * joyOf(worker);
    worker.doing = {
      job: 'watch',
      cat,
      play: true,
      near: false,
      why: null,
      opens: null,
      guards: null,
      fills: null,
      began: colony.stepNow(),
      until: steps + 3 * colony.STEPS_PER_HOUR,
    };
    colony.sendTo(person, [cat.x, cat.y], hours * colony.STEPS_PER_HOUR);
  }
  // Moves someone's work on by one step.
  /** @param {Helper} worker */
  function work(worker) {
    const { person } = worker;
    // an animal or the city was quicker
    if (worker.doing?.buries && !colony.isLying(worker.doing.buries)) {
      worker.doing = null;
      colony.standStill(person, 0);
    }
    const { doing } = worker;
    if (doing?.cat) {
      const { cat } = doing;
      if (!colony.isAbout(cat) || steps > doing.until) {
        // not again right away, but in 2 hours
        if (!doing.play && !doing.vet)
          lastChecked.set(cat.id, steps - (RULES.checkAgain - 2) * colony.STEPS_PER_HOUR);
        worker.doing = null;
      } else if (colony.isOnTheWay(person)) {
        if (doing.near) return;
        const at = colony.positionOf(cat),
          me = colony.positionOf(person),
          [toX, toY] = colony.placeToSee(at);
        // close enough to see it, or as close as one can get to a cat in a shed: stop
        // here rather than walk into it, but never in the road
        doing.near =
          Math.hypot(at.x - me.x, at.y - me.y) < (doing.play ? RULES.playApart : 40) ||
          Math.hypot(toX - me.x, toY - me.y) < 6;
        const [x, y] = doing.near ? colony.placeToStand(me) : [toX, toY];
        [person.route[0][0], person.route[0][1]] = [x, y];
        return;
      } else if (!colony.isFree(person)) {
        if (!doing.play || colony.keepPlaying(cat, person)) return;
        colony.standStill(person, 0); // the cat has had enough
        worker.doing = null;
      } else {
        worker.doing = null;
        if (doing.vet) goToVet(worker, doing.vet);
        else if (doing.play) {
          played.push({ cat, eye: worker.eye, name: nameOf(worker) });
          if (worker.today) worker.today.play++;
        } else {
          lastChecked.set(cat.id, steps);
          // with records, each check teaches as much as a keener eye would
          const learning = plans.has('records') ? EFFECTS.recordsLearning : 1;
          checked.push({ cat, eye: worker.eye * learning, worries: worriesAbout(worker, cat) });
          if (worker.today) worker.today.watch++;
          if (wantToPlay(worker, cat)) return play(worker, cat);
        }
      }
    } else if (!colony.isFree(person)) return;
    if (doing?.opens) {
      traps.open(doing.opens, colony.today());
      if (worker.today) worker.today.trap++;
      worker.minding = true;
    }
    if (doing?.buries) {
      buried.push({ id: colony.bury(doing.buries), name: nameOf(worker) });
      if (worker.today) worker.today.bury++;
    }
    if (doing?.yard) {
      neighbors.cleanYard(doing.yard, colony.today());
      if (worker.today) worker.today.yards++;
    }
    noteBowl(worker);
    if (doing?.job === 'guard' && worker.today) worker.today.guard += RULES.guardHours;
    if (doing?.job === 'plan' && worker.today) worker.today.plan += RULES.planHours;
    worker.doing = null;
    const next = chooseJob(worker);
    if (!next) {
      const playmate = findPlaymate(worker);
      if (playmate) return play(worker, playmate);
      const here = colony.placeToStand(colony.positionOf(person));
      return colony.sendTo(person, here, colony.STEPS_PER_HOUR / 4);
    }
    const { job, cat, bowl, opens, buries, yard, vet, why } = next,
      fills = job === 'feed',
      hours = fills
        ? RULES.fillHours
        : opens
          ? TRAPS.setHours
          : cat
            ? RULES.checkHours
            : buries
              ? RULES.buryHours
              : yard
                ? RULES.yardHours
                : job === 'plan'
                  ? RULES.planHours
                  : RULES.guardHours;
    worker.doing = {
      job,
      cat,
      near: false,
      why,
      opens,
      buries,
      yard,
      vet,
      guards: fills ? null : bowl,
      fills: fills ? bowl : null,
      began: colony.stepNow(),
      until: steps + 3 * colony.STEPS_PER_HOUR,
    };
    colony.sendTo(
      person,
      next.place,
      hours * colony.STEPS_PER_HOUR,
      fills ? bowl : null,
      bowlful(worker.portion),
    );
    if (job === 'guard') colony.welcomeCats(person); // they stay beside a bowl
  }

  /**
   * @param {number} amount
   */
  function payWages(amount) {
    money -= amount;
    ledger.wages += amount;
  }
  // Someone's shift is over: they go home and are paid for the hours they worked.
  /** @param {Employee} employee */
  function endShift(employee) {
    leaveTraps(employee);
    noteBowl(employee);
    employee.working = false;
    employee.doing = null;
    colony.sendHome(employee.person);
    if (money >= employee.earned) payWages(employee.earned);
    else {
      employee.owed += employee.earned;
      tell(say.PROGRAM.unpaid(employee.name), 'staff', employee);
    }
    employee.earned = 0;
  }
  /**
   * @param {Employee} employee
   * @param {number} shift
   */
  function startShift(employee, shift) {
    // a day that the hours were moved past was a day without work
    if (shift > employee.shift + 1) employee.inARow = 0;
    const isOff = takesOff(employee, shift);
    employee.shift = shift;
    employee.away = null;
    /** @type {WorkDay} */
    const today = {
      // not colony.today(), which changes between 5 and 8 on the clock: a shift that
      // starts then would skip one day and get another twice
      day: shift,
      came: false,
      away: null,
      overlooked: 0,
      portion: 1,
      feed: 0,
      watch: 0,
      play: 0,
      guard: 0,
      trap: 0,
      bury: 0,
      yards: 0,
      plan: 0,
    };
    employee.today = today;
    employee.history.push(today);
    if (employee.owed && money >= employee.owed) {
      payWages(employee.owed);
      employee.owed = employee.unpaidDays = 0;
    }
    /** @type {(why: NonNullable<Away>) => void} */
    const stayAway = why => {
      employee.away = today.away = why;
      employee.inARow = 0;
    };
    if (isOff) return stayAway('dayOff');
    if (employee.owed) {
      stayAway('unpaid');
      if (++employee.unpaidDays >= RULES.unpaidDays) {
        tell(say.PROGRAM.quit(employee.name), 'staff');
        remove(employee);
      }
      return;
    }
    if (random() < RULES.sickChance) {
      stayAway('sick');
      employee.sick++;
      tell(say.PROGRAM.sick(employee.name), 'staff', employee);
      return;
    }
    employee.came++;
    employee.inARow++;
    employee.working = true;
    employee.since = Math.floor(colony.hourNow() + 1e-6);
    arrivals.push(employee);
    // how generous they are, and how well they judge how many cats there are
    const { food, eye } = employee.truth;
    employee.portion = (1 + food / 100) * (1 + between(-1, 1) * RULES.miscount * (1 - eye));
    Object.assign(today, { came: true, portion: employee.portion });
    colony.goOut(employee.person);
  }
  /** @param {Employee} employee */
  function remove(employee) {
    leaveTraps(employee);
    colony.letGo(employee.person);
    staff.splice(staff.indexOf(employee), 1);
  }
  // What someone does, the most important first. Any job may be left out, and
  // someone with none is still paid. They finish what they are doing.
  /**
   * @param {Employee} employee
   * @param {Job[]} jobs
   */
  function setJobs(employee, jobs) {
    employee.jobs = [...jobs];
    if (!jobs.includes('trap')) leaveTraps(employee);
  }
  // the day of the week, 0 for Monday to 6 for Sunday; the game begins on a Monday
  const weekdayOf = (/** @type {number} */ day) => (day + 6) % 7;
  // Whether someone does not work on a day. The second rule keeps the player from
  // moving the day off again and again, so that it never comes.
  /**
   * @param {Employee} employee
   * @param {number} day
   */
  const takesOff = ({ dayOff, inARow }, day) =>
    weekdayOf(day) === dayOff || inARow >= RULES.mostInARow;
  // For someone new: the day the fewest others have off, the latest in the week if there
  // are several, and not the day they start.
  /** @param {number} startsDay */
  function pickDayOff(startsDay) {
    const others = (/** @type {number} */ day) =>
      staff.filter(({ dayOff }) => dayOff === day).length;
    return [6, 5, 4, 3, 2, 1, 0]
      .filter(day => day !== weekdayOf(startsDay))
      .reduce((a, b) => (others(b) < others(a) ? b : a));
  }
  // The day of someone's latest shift that has begun, or would have. Hours before 6 belong
  // to the day before, since the day changes about then.
  const shiftNow = (/** @type {Employee} */ { from }) =>
    Math.floor((colony.clockNow() - from) / 24) + (from < 6 ? 0 : 1);
  // hours since their shift began, or would have
  const hoursInto = (/** @type {Employee} */ { from }) => (colony.clockNow() - from + 24) % 24;
  /** @param {Employee} employee */
  function moveOn(employee) {
    const hour = colony.hourNow(),
      into = hoursInto(employee),
      shift = shiftNow(employee),
      onShift = into < employee.hours;
    if (employee.working) {
      if (!onShift) return endShift(employee);
      if (!colony.isOut(employee.person)) colony.goOut(employee.person);
      employee.earned += (payRate(hour, into) + employee.raise) / colony.STEPS_PER_HOUR;
      work(employee);
    } else if (onShift && shift >= employee.startsDay && shift > employee.shift)
      startShift(employee, shift);
  }

  // ---------- traps, bowls, and neighbors ----------
  // A trap is never left alone, so whoever minds them closes them on leaving.
  /** @param {Helper} worker */
  function leaveTraps(worker) {
    if (worker.minding) traps.close();
    worker.minding = false;
  }
  // Why someone is or is not at work now.
  /**
   * @param {Employee} employee
   * @returns {Attendance}
   */
  function attendance(employee) {
    if (employee.working) return 'working';
    if (employee.owed) return 'unpaid';
    const { from, hours, away, shift, startsDay } = employee,
      hour = colony.hourNow(),
      isTheirTime = hoursInto(employee) < hours;
    if (away === 'sick' && isTheirTime) return 'sick';
    // a day off lasts from midnight to midnight, or until the shift would have ended
    if (away === 'dayOff' && shift === shiftNow(employee) && (isTheirTime || hour >= from))
      return 'dayOff';
    const next = shiftNow(employee) + 1;
    return hour < from && !isTheirTime && next >= startsDay && takesOff(employee, next)
      ? 'dayOff'
      : 'off';
  }
  // Why a trap is empty or shut, for the sign on it.
  /**
   * @param {TrapPlace} place
   * @returns {TrapState}
   */
  function trapState(place) {
    const { open, openedDay, last } = place;
    if (open) return { kind: open.caught ? 'caught' : 'open' };
    if (last && openedDay === colony.today()) {
      if (last !== 'empty') return { kind: last };
      return { kind: isQuiet(place) ? 'few' : 'shy' };
    }
    const trappers = staff.filter(({ jobs }) => jobs.includes('trap')),
      youTrap = you?.jobs.includes('trap');
    if (!trappers.length && !youTrap) return { kind: 'nobody' };
    if (money < surgeryPrice()) return { kind: 'money' };
    if (youTrap) return { kind: 'wait', who: null };
    // whoever is likeliest to open it next
    for (const wanted of /** @type {const} */ (['working', 'off', 'dayOff', 'sick', 'unpaid'])) {
      const who = trappers.find(employee => attendance(employee) === wanted);
      if (who) return { kind: wanted === 'working' ? 'wait' : wanted, who };
    }
    return { kind: 'nobody' };
  }
  function checkTraps() {
    if (steps % 10 === 0) traps.look();
    for (const { cat, what, place } of traps.results()) {
      const { id, emptyRun } = place;
      if (what === 'empty' && emptyRun % TRAPS.newsAfter === 0) {
        if (traps.places.length > TRAPS.fewOwned) emptyToday++;
        else tell(say.PROGRAM.trapEmpty(id, emptyRun, isQuiet(place)), 'traps');
      }
      if (!cat || what === 'empty') continue;
      caught.push({ cat, what });
      if (what === 'neutered') payForNeutering();
    }
  }
  function checkBowlMove() {
    if (!bowlMove) return;
    const { bowl, spot, since } = bowlMove;
    if (colony.lastFilled(bowl) > since) {
      colony.moveBowl(bowl, spot);
      bowlMove = null;
      tell(say.PROGRAM.bowlMoved, 'traps');
    }
  }
  // Once a day, after noon.
  function lookAtNeighbors() {
    const day = colony.today(),
      seen = neighbors.look(day);
    for (const { name } of seen.close) tell(say.PROGRAM.closeToComplaining(name), 'neighbors');
    for (const { name } of seen.complaints) {
      complaints++;
      tell(say.PROGRAM.complained(name), 'neighbors');
      changeConfidence(
        plans.has('permit') ? EFFECTS.complaint : RULES.complaint,
        'complaint',
        name,
      );
    }
    if (seen.controlAt) {
      controlAt = seen.controlAt;
      tell(say.PROGRAM.controlComing(controlAt.name), 'neighbors');
    }
  }
  function countCatsTaken() {
    const now = colony.catsTaken(),
      cats = now - taken;
    taken = now;
    if (cats) changeConfidence(cats * RULES.catTaken, 'catsTaken', cats);
  }
  // The city, worried, hears from everyone on the street.
  function askNeighbors(/** @type {boolean} */ fed) {
    const annoyed = neighbors.residents.filter(neighbors.isAnnoyed).length,
      calm = neighbors.residents.length - annoyed;
    askedNeighbors = true;
    tell(say.PROGRAM.askedNeighbors(annoyed, calm), 'neighbors');
    changeConfidence(
      // a street without cats is calm too, which is no credit to someone who feeds nobody
      annoyed * RULES.annoyedNeighbor + (fed ? calm * RULES.calmNeighbor : 0),
      'askedNeighbors',
    );
  }

  // ---------- finding homes ----------
  // A cat that is not neutered yet goes to the clinic before it leaves, if there is money.
  function holdAdoptionDay() {
    let found = 0;
    homes.holdDay(
      homeRandom,
      cat => colony.isNeutered(cat) || money >= surgeryPrice(),
      cat => {
        if (!colony.isNeutered(cat)) payForNeutering();
        colony.findHome(cat);
        found++;
        const [soonest, latest] = HOMES.letter,
          wait = soonest + Math.floor(homeRandom() * (latest - soonest + 1));
        letters.push({ cat, day: colony.today() + wait });
      },
    );
    adoptionDay = colony.today();
    tell(say.PROGRAM.adoptionDay(found), 'cats');
    if (found) changeConfidence(found * HOMES.confidence, 'homes', found);
  }
  /** @param {number} price */
  function payClinic(price) {
    const paid = Math.min(money, price);
    money -= paid;
    ledger.clinic += paid;
  }
  function payForNeutering() {
    payClinic(surgeryPrice());
    if (++neutered % RULES.neuteredEach === 0)
      changeConfidence(RULES.neutered, 'neutered', neutered);
  }
  const adoptionWait = () => Math.max(0, adoptionDay + HOMES.rest - colony.today());

  // ---------- loans ----------
  // Donations or a grant. A lender who has waited too long takes part of it.
  /**
   * @param {number} amount
   * @param {'donations' | 'other'} kind
   */
  function receive(amount, kind) {
    const claimed = loans.claim(amount);
    money += amount - claimed;
    ledger[kind] += amount;
    ledger.loans -= claimed;
  }
  // Debt left at the end of the year counts against the player.
  function endLoans() {
    const taken = loans.collectAll(money);
    money -= taken;
    ledger.loans -= taken;
    const points = loans.pointsLost();
    if (points) changeConfidence(-points, 'debt');
  }
  /** @param {number} day the one that just ended */
  function settleLoans(day) {
    if (loans.collectors) return payCollectors(day);
    const { taken, results } = loans.collect(day, money);
    money -= taken;
    ledger.loans -= taken;
    for (const { loan, paid } of results) {
      if (paid) tell(say.PROGRAM.repaid(loan), 'money');
      else if (loan.missed > 2) return bankrupt(day + 1);
      else {
        tell(say.PROGRAM.lateLoan(loan), 'money');
        changeConfidence(LATE.confidence, 'lateLoan');
      }
    }
    const arrived = loans.arrivals(day + 1);
    if (arrived) {
      money += arrived;
      income.push(arrived);
      ledger.loans += arrived;
      tell(say.PROGRAM.loanCame(arrived), 'money');
    }
    for (const loan of loans.dueSoon(day + 1)) tell(say.PROGRAM.loanDue(loan), 'money');
  }

  // The collectors arrive and sell what the player has: food, and then cat houses.
  // Property the player can own later belongs here too.
  /** @param {number} day the day they come */
  function bankrupt(day) {
    loans.sendCollectors(day);
    tell(say.PROGRAM.collectorsCome(loans.owed(), day + COLLECTORS.days - 1), 'money');
    // money that came in since, and bags on their way, count as well
    const aBag = RULES.bagPrice * COLLECTORS.resale,
      sold = loans.seize((stock / RULES.bag + ordered) * aBag);
    let bags = sold / aBag;
    const onTheWay = Math.min(ordered, bags);
    ordered -= onTheWay;
    bags -= onTheWay;
    stock = Math.max(0, stock - bags * RULES.bag);
    if (sold) tell(say.PROGRAM.foodSold(sold), 'money');
    sellHouses();
    afterSeizure(day - 1);
  }
  // One house after another, until the debt is paid. What is left over is the player's.
  function sellHouses() {
    const price = EFFECTS.housePrice * COLLECTORS.resale;
    let sold = 0;
    while (loans.collectors && houses.length) {
      const { standing } = /** @type {CatHouse} */ (houses.pop());
      colony.removeHouse(standing);
      money += price - loans.seize(price);
      sold++;
    }
    if (sold) tell(say.PROGRAM.housesSold(sold, sold * price), 'money');
  }
  /** @param {number} day the one that just ended */
  function payCollectors(day) {
    const taken = loans.seize(money);
    money -= taken;
    ledger.loans -= taken;
    sellHouses(); // any bought since the collectors came
    afterSeizure(day);
  }
  /** @param {number} day the one that just ended */
  function afterSeizure(day) {
    if (!loans.collectors) {
      tell(say.PROGRAM.collectorsLeave, 'money');
      changeConfidence(COLLECTORS.confidence, 'bankrupt');
    } else if (day >= loans.collectors.until) ruined = true;
  }

  // ---------- the end of a day ----------
  /** @param {number} day the one that just ended */
  function endDay(day) {
    const fed = outToday > 0 || colony.foodInBowls() >= EMPTY;
    receive(confidence * RULES.donations, 'donations');
    if (!fed) {
      emptyDays++;
      changeConfidence(plans.has('permit') ? EFFECTS.emptyDay : RULES.emptyDay, 'empty');
    }
    if (manyThin()) changeConfidence(RULES.thinDay, 'thin');
    foodYesterday = { out: outToday, stolen: colony.stolenFood(), cats: colony.catsCounted() };
    if (!ordered && stock >= 1 && stock < outToday * RULES.lowDays)
      tell(say.PROGRAM.lowFood(Math.floor(stock / outToday)), 'food');
    if (ordered) {
      stock += ordered * RULES.bag;
      tell(say.PROGRAM.delivered(ordered), 'food');
      ordered = 0;
    }
    outToday = 0;
    if (emptyToday) tell(say.PROGRAM.trapsEmpty(emptyToday), 'traps');
    emptyToday = 0;
    const shut = traps.leftShut(day);
    if (shut.length > 2) tell(say.PROGRAM.trapsShut(shut.length), 'traps');
    else for (const { id, shutDays } of shut) tell(say.PROGRAM.trapShut(id, shutDays), 'traps');
    if (day % colony.SEASON_DAYS === 0) {
      if (emptyDays <= RULES.emptyDaysAllowed) changeConfidence(RULES.fedSeason, 'fedSeason');
      emptyDays = 0;
      if (!complaints) changeConfidence(RULES.quietSeason, 'quietSeason');
      complaints = 0;
      askedNeighbors = false;
      if (day < colony.YEAR_DAYS) {
        const grant = Math.round(RULES.grant + (confidence - RULES.grantMiddle) * RULES.grantPoint);
        receive(grant, 'other');
        income.push(grant);
        tell(say.PROGRAM.grant(grant), 'money');
      }
    }
    lettersCame.push(...letters.filter(letter => letter.day <= day + 1).map(({ cat }) => cat));
    letters = letters.filter(letter => letter.day > day + 1);
    settleLoans(day);
    if (day === colony.YEAR_DAYS) endLoans();
    if (applicants.length < RULES.applicants && day >= nextApplicantDay) {
      findApplicant();
      awaitApplicant();
      tell(
        say.PROGRAM.newApplicant(applicants[applicants.length - 1].name),
        'staff',
        applicants[applicants.length - 1],
      );
    }
    if (ads) {
      const answers = ads * RULES.adBrings;
      ads = 0;
      for (let i = 0; i < answers; i++) findApplicant();
      tell(say.PROGRAM.adAnswered(answers), 'staff', applicants[applicants.length - answers]);
    }
    if (controlAt) colony.sendAnimalControl(controlAt.neighbor);
    controlAt = null;
    if (confidence > 0 && confidence < RULES.askNeighborsBelow && !askedNeighbors)
      askNeighbors(fed);
    // the inspector waits all day on the day of the visit
    if (visitDay && day >= visitDay && task?.kind !== 'inspector') {
      endVisit(RULES.inspectorIgnored, 'inspectorIgnored');
      tell(say.PROGRAM.inspectorIgnored);
    }
    if (
      !visitDay &&
      !warning &&
      confidence < RULES.inspectorBelow &&
      day - lastVisit >= RULES.inspectorRest
    ) {
      visitDay = day + 1 + RULES.inspectorNotice;
      tell(say.PROGRAM.inspectorComing(visitDay));
    } else if (visitDay === day + 1) tell(say.PROGRAM.inspectorHere);
    checkWarning(day, fed);
    if (day < colony.YEAR_DAYS) moveEvents();
    yesterday = ledger;
    ledger = emptyLedger();
  }
  /**
   * @param {number} amount
   * @param {Cause} cause
   */
  function endVisit(amount, cause) {
    visitDay = 0;
    lastVisit = colony.today();
    changeConfidence(amount, cause);
  }

  // ---------- plans ----------
  // Everyone puts in their hours at the office, and the player counts as one more.
  function workOnPlan() {
    const helping = task?.kind === 'help',
      atWork = staff.filter(
        ({ person, doing }) => doing?.job === 'plan' && !colony.isOnTheWay(person),
      ).length,
      finished = plans.advance(planSpeed(atWork + (helping ? 1 : 0)));
    if (!finished) return;
    if (helping) task = null;
    tell(
      say.PROGRAM.planDone(finished),
      finished === 'houses' ? 'houses' : finished === 'permit' ? 'plans' : 'cats',
    );
  }

  // ---------- the player's own tasks ----------
  /** @param {Task} done */
  function finishTask(done) {
    if (done.kind === 'interview' && done.applicant) {
      interview(done.applicant);
      tell(say.PROGRAM.interviewed(done.applicant.name), 'staff', done.applicant);
    } else if (done.kind === 'fundraiser') {
      const soon = colony.today() - fundraiserDay < RULES.fundraiserRest,
        raised = soon ? RULES.fundraiser / 2 : RULES.fundraiser;
      fundraiserDay = colony.today();
      money += raised;
      income.push(raised);
      ledger.other += raised;
      tell(say.PROGRAM.raised(raised, soon), 'money');
    } else if (done.kind === 'inspector') {
      const pleased = colony.foodInBowls() >= EMPTY && !manyThin();
      tell(pleased ? say.PROGRAM.inspectorPleased : say.PROGRAM.inspectorDispleased);
      endVisit(
        pleased ? RULES.inspectorPleased : RULES.inspectorDispleased,
        pleased ? 'inspectorPleased' : 'inspectorDispleased',
      );
    } else if (done.kind === 'adoption') holdAdoptionDay();
    else if (done.kind === 'meeting') {
      meetingAgreed = false;
      for (const neighbor of colony.neighbors())
        colony.calm(neighbor, EVENTS.petition.meetingCalms);
      tell(say.PROGRAM.metNeighbors, 'neighbors');
    } else if (done.kind === 'talk' && done.resident) {
      neighbors.talk(done.resident, colony.today());
      tell(say.PROGRAM.talked(done.resident), 'neighbors');
    } else {
      tell(
        done.kind === 'watch'
          ? say.PROGRAM.watched
          : done.kind === 'trap'
            ? say.PROGRAM.trapped
            : say.PROGRAM.fed,
      );
      goHome();
    }
  }
  function goHome() {
    if (you || task?.kind === 'feed') colony.sendHome(colony.yourself());
    if (you) leaveTraps(you);
    you = null;
  }

  // steps of work that a task still needs
  /** @param {TaskKind} kind */
  function stepsLeft(kind) {
    if (kind === 'help') return plans.current ? plans.stepsLeft(plans.current) : 0;
    if (task?.kind === kind) return Math.max(0, task.ends - steps);
    return TASK_HOURS[kind] * colony.STEPS_PER_HOUR - yourDay.done(kind);
  }
  // Stops the task and keeps the work on it, if that is possible. Otherwise the time is lost.
  function putDown() {
    if (task) yourDay.putDown(task.kind, steps - task.began);
    goHome();
    task = null;
  }
  // Whether a task makes sense at all now, whatever the hour.
  /** @param {TaskKind} kind */
  function isPossible(kind) {
    if (kind === 'inspector') return visitDay === colony.today();
    if (kind === 'adoption') return !adoptionWait() && homes.listed.length > 0;
    if (kind === 'meeting') return meetingAgreed;
    return kind !== 'help' || plans.current !== null;
  }
  function endTask() {
    if (!task) return;
    const { kind } = task;
    // Only short tasks run late. A long one goes on by itself when the next day begins.
    if (yourDay.isOver() && canPutDown(kind)) {
      putDown();
      if (isLong(kind)) waiting ??= kind;
      return;
    }
    if (kind === 'help' || steps < task.ends) return; // a plan ends the work on it itself
    // the round of the bowls takes as long as it takes; the limit is for someone who is stuck
    if (
      kind === 'feed' &&
      !colony.isFree(colony.yourself()) &&
      steps < task.ends + 8 * colony.STEPS_PER_HOUR
    )
      return;
    const done = task;
    task = null;
    yourDay.finish(kind);
    finishTask(done);
  }

  // Runs the colony and everyone in it for one step.
  function step() {
    if (waiting && !task && yourDay.isOn()) {
      const kind = waiting;
      waiting = null;
      if (kind !== 'feed' || stock >= 1) begin(kind);
    }
    yourDay.step(task?.kind);
    const day = colony.today(),
      food = colony.runStep(stock);
    steps++;
    if (colony.today() !== day) endBowlDay();
    if (food) {
      stock = Math.max(0, stock - food);
      outToday += food;
      if (stock < 1 && outDay !== day) {
        outDay = day;
        tell(say.PROGRAM.outOfFood, 'food');
      }
    }
    for (const employee of [...staff]) moveOn(employee);
    if (you) work(you);
    vetCalls = vetCalls.filter(({ cat }) => !cat.dead);
    checkTraps();
    checkBowlMove();
    workOnPlan();
    countCatsTaken();
    if (steps % colony.STEPS_PER_DAY === LOOK_AT) lookAtNeighbors();
    if (steps % colony.STEPS_PER_DAY === 0) endDay(day);
    endTask();
  }

  // Begins a task. Outside the player's working day it waits for the next one to begin. What
  // the player is doing is put down for it, if that loses nothing.
  /**
   * @param {TaskKind} kind
   * @param {Applicant} [applicant] whom to interview
   * @param {Resident} [resident] whom to talk to
   */
  function begin(kind, applicant, resident) {
    if (!isPossible(kind)) return;
    if (!yourDay.isOn() && yourDay.canWait(kind)) {
      waiting = kind;
      return;
    }
    if (!yourDay.canBegin(kind) || (task && (task.kind === kind || !canPutDown(task.kind)))) return;
    putDown();
    task = {
      kind,
      // as if all the work on it had been done just now
      began: steps - yourDay.done(kind),
      ends: steps + stepsLeft(kind),
      applicant,
      resident,
    };
    if (kind === 'feed') colony.feedYourself(bowlful(1));
    if (kind === 'watch' || kind === 'trap') {
      const person = colony.yourself();
      you = {
        person,
        eye: RULES.yourEye,
        likes: 0,
        jobs: kind === 'trap' ? ['trap', 'watch'] : ['watch'],
        portion: 1,
        doing: null,
      };
      colony.goOut(person);
    }
  }

  while (applicants.length < RULES.applicants) findApplicant(balanced);

  return {
    applicants,
    staff,
    changes,
    step,
    begin,
    // everyone who may be out at work: the staff, and you while you do one of their jobs
    get helpers() {
      return you ? [...staff, you] : staff;
    },
    get money() {
      return money;
    },
    get confidence() {
      return confidence;
    },
    get dismissed() {
      return isLetGo || (confidence <= 0 && !warning && !isSafe());
    },
    // whether that was for not doing what the last warning asked
    get failedWarning() {
      return isLetGo;
    },
    // what the city asks for in its last warning, while it is waiting for it
    get warning() {
      return warning;
    },
    streetNow,
    // what the player has heard of this year, oldest first
    events,
    isOn,
    // the event that waits for the player's choice, or null
    get question() {
      return events.find(({ choice }) => !choice) ?? null;
    },
    answer,
    // whether the player has chosen to hold a street meeting, and can still do it
    get meetingAgreed() {
      return meetingAgreed;
    },
    // winter boxes still to be placed
    get boxesLeft() {
      return boxesLeft;
    },
    // False if it cannot stand there, or there is none left.
    /** @param {Point} spot */
    placeBox(spot) {
      if (!boxesLeft || !colony.canPutHouse(spot)) return false;
      boxesLeft--;
      boxes.push({ spot, standing: colony.putHouse(spot) });
      return true;
    },
    boxes,
    // whether the collectors' time ran out before the debt was paid
    get ruined() {
      return ruined;
    },
    get task() {
      return task;
    },
    // the task that begins with the player's next working day, or null
    get waiting() {
      return waiting;
    },
    yourDay,
    // Whether a task can be picked now, either to begin at once or to wait for the morning.
    /** @param {TaskKind} kind */
    canPick: kind =>
      isPossible(kind) &&
      (yourDay.isOn()
        ? yourDay.canBegin(kind) && (!task || (task.kind !== kind && canPutDown(task.kind)))
        : yourDay.canWait(kind) && waiting !== kind),
    // hours of work that a task still needs
    /** @param {TaskKind} kind */
    hoursLeft: kind => stepsLeft(kind) / colony.STEPS_PER_HOUR,
    get yesterday() {
      return yesterday;
    },
    get askedCouncil() {
      return askedCouncil;
    },
    // whether the city must approve anyone hired today
    get needsApproval() {
      return colony.today() <= approvalUntil;
    },
    get approvalUntil() {
      return approvalUntil;
    },
    // the day the inspector comes, or 0
    get visitDay() {
      return visitDay;
    },
    get fundraiserIsSoon() {
      // it ends on the last of the working days it takes
      const perDay = (YOUR_DAY.to - YOUR_DAY.from) * colony.STEPS_PER_HOUR,
        ends = colony.today() + Math.ceil(stepsLeft('fundraiser') / perDay) - 1;
      return ends - fundraiserDay < RULES.fundraiserRest;
    },
    // share of the task that is done, 0 to 1
    progress() {
      if (!task) return 0;
      if (task.kind === 'help') return plans.current ? plans.progress(plans.current) : 1;
      return Math.min(1, (steps - task.began) / (task.ends - task.began));
    },
    collectNews: () => news.splice(0),
    collectArrivals: () => arrivals.splice(0),
    // cats someone has spent time with since the last call
    collectChecked: () => checked.splice(0),
    collectPlayed: () => played.splice(0),
    // dead cats someone has buried since the last call
    collectBuried: () => buried.splice(0),
    // cats whose new family has written since the last call
    collectLetters: () => lettersCame.splice(0),
    // sums that came at once since the last call: grants, fundraisers, loans, and the council's money
    collectIncome: () => income.splice(0),
    // whether somebody is playing with this cat right now
    /** @param {Cat} cat */
    isPlayedWith: cat =>
      [...staff, you].some(
        worker => worker?.doing?.play && worker.doing.near && worker.doing.cat === cat,
      ),
    // what the traps caught since the last call
    collectCaught: () => caught.splice(0),
    // cats someone has taken to the vet since the last call
    collectVetted: () => vetted.splice(0),
    // everyone who is out on the street and could see something happen
    /** @returns {Onlooker[]} */
    onlookers() {
      const out = staff
        .filter(employee => employee.working)
        .map(({ person, eye }) => ({ ...colony.positionOf(person), eye }));
      const me = colony.yourself();
      if (colony.isOut(me)) out.push({ ...colony.positionOf(me), eye: RULES.yourEye });
      return out;
    },
    // ounces in the storeroom
    get stock() {
      return stock;
    },
    // bags that come tomorrow morning
    get ordered() {
      return ordered;
    },
    get portion() {
      return portion;
    },
    get foodYesterday() {
      return foodYesterday;
    },
    /** @param {number} bags */
    orderFood(bags) {
      const price = bags * RULES.bagPrice;
      if (money < price) return;
      money -= price;
      ledger.food += price;
      ordered += bags;
    },
    // Pays for a job ad. There is no limit to how many, so that only money limits how many
    // people can be hired.
    placeAd() {
      if (loans.collectors || money < RULES.adPrice) return;
      money -= RULES.adPrice;
      ledger.other -= RULES.adPrice;
      ads++;
    },
    // people who will apply tomorrow morning because of an ad
    get answering() {
      return ads * RULES.adBrings;
    },
    // Sets how much food a cat you ask for, in ounces a day.
    /** @param {number} ounces */
    setPortion(ounces) {
      const [least, most] = RULES.portions;
      portion = Math.max(least, Math.min(most, ounces));
    },
    // Stops the task, or calls off the one that waits for the morning.
    cancel() {
      if (!task) waiting = null;
      putDown();
    },
    /** @param {Applicant} applicant */
    dismissApplicant(applicant) {
      if (applicants.includes(applicant)) removeApplicant(applicant);
    },
    /** @param {Applicant} applicant */
    hire(applicant) {
      if (loans.collectors || money < RULES.hireCost || !applicants.includes(applicant)) return;
      removeApplicant(applicant);
      money -= RULES.hireCost;
      ledger.other -= RULES.hireCost;
      const startsDay = colony.today() + 1 + (this.needsApproval ? 1 : 0);
      staff.push({
        ...applicant,
        eye: applicant.truth.eye,
        likes: applicant.truth.likes,
        jobs: ['feed', 'watch', 'guard'], // trapping needs traps to be placed first, and cleaning up is for the player to think of
        portion: 1,
        doing: null,
        startsDay,
        from: RULES.firstHour,
        hours: RULES.hours,
        came: 0,
        sick: 0,
        dayOff: pickDayOff(startsDay),
        inARow: 0,
        overlooked: new Map(),
        working: false,
        shift: 0,
        since: 0,
        away: null,
        earned: 0,
        raise: 0,
        owed: 0,
        unpaidDays: 0,
        history: [],
      });
      tell(say.PROGRAM.hired(applicant.name, startsDay), 'staff', staff.at(-1));
    },
    // They are paid for the hours they have worked, if there is money.
    /** @param {Employee} employee */
    letGo(employee) {
      if (!staff.includes(employee)) return;
      payWages(Math.min(money, employee.earned + employee.owed));
      remove(employee);
      tell(say.PROGRAM.letGo(employee.name), 'staff');
    },
    /**
     * @param {Employee} employee
     * @param {number} from the hour they start, any whole number
     * @param {number} hours
     */
    setHours(employee, from, hours) {
      employee.from = (from + 24) % 24;
      employee.hours = Math.max(1, Math.min(RULES.mostHours, hours));
    },
    // The day of the week someone has off, 0 for Monday to 6 for Sunday. A shift that has
    // begun is not changed.
    /**
     * @param {Employee} employee
     * @param {number} day
     */
    setDayOff(employee, day) {
      employee.dayOff = day;
    },
    get weekday() {
      return weekdayOf(colony.today());
    },
    attendance,
    // Moves a job one place up someone's list.
    /**
     * @param {Employee} employee
     * @param {Job} job
     */
    raiseJob(employee, job) {
      const jobs = [...employee.jobs],
        place = jobs.indexOf(job);
      if (place < 1) return;
      jobs.splice(place - 1, 0, ...jobs.splice(place, 1));
      setJobs(employee, jobs);
    },
    // Starts or stops someone trapping. It goes to the top of their list, since
    // hungry cats are the ones that walk in.
    /** @param {Employee} employee */
    toggleTrapping(employee) {
      const others = employee.jobs.filter(job => job !== 'trap');
      setJobs(employee, others.length < employee.jobs.length ? others : ['trap', ...others]);
    },
    setJobs,
    neighbors,
    traps,
    trapState,
    homes,
    plans,
    houses,
    // Pays for a plan and starts it, or takes up one that was paid for before.
    /** @param {PlanId} id */
    startPlan(id) {
      if (plans.refusal(id, money)) return;
      const price = plans.price(id);
      money -= price;
      ledger.other -= price;
      plans.start(id);
    },
    // Why no cat house can be bought now, or null if one can.
    /** @returns {'plan' | 'full' | 'money' | null} */
    houseRefusal() {
      if (!plans.has('houses')) return 'plan';
      if (houses.length >= EFFECTS.mostHouses) return 'full';
      return money < EFFECTS.housePrice ? 'money' : null;
    },
    // Buys a cat house and puts it here. False if it cannot be bought or cannot stand there.
    /** @param {Point} spot */
    buyHouse(spot) {
      if (this.houseRefusal() || !colony.canPutHouse(spot)) return false;
      money -= EFFECTS.housePrice;
      ledger.other -= EFFECTS.housePrice;
      houses.push({ id: houses.length + 1, spot, standing: colony.putHouse(spot) });
      return true;
    },
    // False if it cannot stand there; then it stays where it was.
    /**
     * @param {CatHouse} house
     * @param {Point} spot
     */
    moveHouse(house, spot) {
      colony.removeHouse(house.standing); // it is not in its own way
      const fits = colony.canPutHouse(spot);
      if (fits) house.spot = spot;
      house.standing = colony.putHouse(house.spot);
      return fits;
    },
    // how many people are to work on the plan, the player included while they do
    get planners() {
      return (
        staff.filter(({ jobs }) => jobs.includes('plan')).length + (task?.kind === 'help' ? 1 : 0)
      );
    },
    // Puts plans on someone's list, or takes them off. They go before the jobs that never
    // end, since those would leave no time, and after others such as filling the bowls.
    /** @param {Employee} employee */
    togglePlanning(employee) {
      const { jobs } = employee,
        others = jobs.filter(job => job !== 'plan'),
        endless = others.findIndex(job => job === 'watch' || job === 'guard'),
        place = endless < 0 ? others.length : endless;
      setJobs(
        employee,
        others.length < jobs.length
          ? others
          : [...others.slice(0, place), 'plan', ...others.slice(place)],
      );
    },
    vetRefusal,
    tripPrice,
    // whether anyone who works here could pick this cat up
    /** @param {Cat} cat */
    trustsStaff: cat => staff.some(({ person }) => colony.letsCarry(cat, person)),
    // how this cat is to go to the vet, or null if it is not
    /** @param {Cat} cat */
    vetTripOf: cat => vetCalls.find(call => call.cat === cat)?.trip ?? null,
    // The next of the staff it trusts who is free takes it. It is paid for then.
    /**
     * @param {Cat} cat
     * @param {VetTrip | null} trip null to call it off
     */
    sendToVet(cat, trip) {
      vetCalls = vetCalls.filter(call => call.cat !== cat);
      for (const worker of you ? [...staff, you] : staff)
        if (worker.doing?.vet?.cat === cat) {
          worker.doing = null;
          colony.standStill(worker.person, 0);
        }
      if (trip && !vetRefusal(cat, trip)) vetCalls.push({ cat, trip });
    },
    // days until another adoption day can begin
    adoptionWait,
    get neutered() {
      return neutered;
    },
    get canBuyBowl() {
      return !loans.collectors && money >= RULES.bowlPrice;
    },
    // Why a new bowl cannot go here, or null if it can. The place that a bowl is about to
    // be moved to is taken.
    /**
     * @param {Point} spot
     * @returns {'ground' | 'near' | null}
     */
    newBowlRefusal(spot) {
      if (bowlMove && colony.areBowlsTooClose(bowlMove.spot, spot)) return 'near';
      return colony.bowlSpotRefusal(spot);
    },
    // Buys another bowl and puts it here. There is no limit to how many, but each one takes
    // staff time to fill. False if it cannot be bought or cannot stand there.
    /** @param {Point} spot */
    buyBowl(spot) {
      if (!this.canBuyBowl || this.newBowlRefusal(spot)) return false;
      money -= RULES.bowlPrice;
      ledger.other -= RULES.bowlPrice;
      colony.addBowl(spot);
      return true;
    },
    get canBuyTrap() {
      return !loans.collectors && money >= TRAPS.price;
    },
    // Buys a trap and puts it here. There is no limit to how many, but each catch is paid for,
    // and someone has to open each one. Null if it cannot be bought or cannot stand there.
    /** @param {Point} spot */
    buyTrap(spot) {
      if (!this.canBuyTrap || !colony.canStandAt(spot)) return null;
      money -= TRAPS.price;
      ledger.other -= TRAPS.price;
      return traps.add(spot);
    },
    // the bowl that is about to be moved, or null
    get bowlMove() {
      return bowlMove;
    },
    // days until another bowl can be moved
    bowlWait: () => (bowlMove ? 0 : Math.max(0, bowlDay + RULES.bowlRest - colony.today())),
    // Why a bowl cannot go there, or null if it can.
    /**
     * @param {Bowl} bowl
     * @param {Point} spot
     * @returns {'far' | 'ground' | 'near' | null}
     */
    bowlRefusal(bowl, [x, y]) {
      if (Math.hypot(bowl.x - x, bowl.y - y) > RULES.bowlRange) return 'far';
      return colony.bowlSpotRefusal([x, y], bowl);
    },
    // Whoever fills the bowl next moves it. Until then the player can change their mind.
    /**
     * @param {Bowl} bowl
     * @param {Point} spot
     */
    moveBowl(bowl, spot) {
      if (this.bowlWait() || this.bowlRefusal(bowl, spot)) return;
      bowlMove = { bowl, spot, since: colony.stepNow() };
      bowlDay = colony.today();
    },
    loans,
    /**
     * @param {LenderId} lender
     * @param {number} amount
     */
    borrow(lender, amount) {
      if (loans.refusal(lender, colony.today(), confidence)) return;
      const now = loans.borrow(lender, amount, colony.today());
      money += now;
      ledger.loans += now;
      if (now) income.push(now);
    },
    /** @param {Loan} loan */
    repay(loan) {
      if (!loans.open.includes(loan) || loan.coming || money < loan.owed) return;
      const paid = loans.settle(loan);
      money -= paid;
      ledger.loans -= paid;
      tell(say.PROGRAM.repaid(loan), 'money');
    },
    askCouncil() {
      if (askedCouncil || warning) return;
      askedCouncil = true;
      approvalUntil = colony.today() + RULES.councilStrings - 1;
      money += RULES.councilMoney;
      income.push(RULES.councilMoney);
      ledger.other += RULES.councilMoney;
      changeConfidence(RULES.councilPrice, 'council');
    },
  };
}

// how good a trait is for the program, 0 to 1, to compare one with another
/**
 * @param {Record<Trait, number>} truth
 * @param {Trait} trait
 */
function goodness(truth, trait) {
  const [low, high] = SCALES[trait],
    share = (truth[trait] - low) / (high - low);
  return trait === 'overlooks' ? 1 - share : share;
}
