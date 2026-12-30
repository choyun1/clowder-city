// @ts-check
// The player's side of the game: time, money, people and the city's
// confidence. It runs the colony one step at a time and knows nothing about
// the page. The rules are from docs/design/first-playable-version.md,
// sections 4 to 7. Every number in RULES is a guess, to be tuned by playing.
import * as colony from './colony.js';
import * as say from './messages.js';

export const RULES = {
  money: 500, // dollars at the start
  energyPerDollar: 100, // how much food, in the simulator's energy points, $1 buys
  grant: 170, // dollars at the start of each later season, at 60 confidence
  grantMiddle: 60, // each point of confidence above or below this is worth $1 more or less
  donors: 20, // points of confidence that bring in $1 a day
  hireCost: 100,
  candidates: 3, // people willing to take over at any time
  newCandidateDays: 4, // wait before a free place among them is filled
  leastReliable: 0.5, // share of days the worst candidate turns up in dry weather
  confidence: 50, // at the start; the game is lost at 0
  emptyDay: -3, // nobody fed the cats and nothing is left in the bowls
  thinDay: -1, // more than a third of the cats look thin
  thinShare: 1 / 3,
  fedSeason: 8, // a season with at most `emptyDaysAllowed` days of empty bowls
  emptyDaysAllowed: 2,
  worried: 20, // below this the council says so
  fundraiser: 80,
  fundraiserRest: 10, // days; sooner than this it brings in half
  councilMoney: 100, // once a year
  councilPrice: -10, // confidence
};
/** @type {Record<TaskKind, number>} */
export const TASK_DAYS = { interview: 1, feed: 1, fundraiser: 3 };
const EMPTY = 50; // less food than this in all the bowls together is nothing to a cat

/** @param {number} seed */
export function createProgram(seed) {
  const random = colony.randomFrom(seed + 2);
  /** @type {Candidate[]} */
  const candidates = [];
  /** @type {ConfidenceChange[]} */
  const changes = []; // newest first
  /** @type {string[]} */
  const news = []; // lines the page has not collected yet
  let money = RULES.money,
    confidence = RULES.confidence,
    steps = 0,
    peopleSeen = 0,
    nextCandidateDay = 0,
    foodToday = 0, // energy points
    emptyDays = 0, // this season
    fundraiserDay = -Infinity, // when the last one ended
    brokeDay = 0, // when the money last ran out
    askedCouncil = false,
    worried = false;
  /** @type {Task | null} */
  let task = null;
  /** @type {Employee | null} */
  let caretaker = null;

  function findCandidate() {
    let person;
    const taken = [...candidates, ...(caretaker ? [caretaker] : [])].map(({ name }) => name);
    do person = colony.makePerson(++peopleSeen, RULES.leastReliable);
    while (taken.includes(person.name));
    const traits = colony.traitsOf(person);
    // two in three praise what they are really best at; the rest just talk
    const best = say.TRAITS.reduce((a, b) => (goodness(traits, b) > goodness(traits, a) ? b : a));
    const claim = random() < 2 / 3 ? best : say.TRAITS[Math.floor(random() * say.TRAITS.length)];
    candidates.push({ person, name: person.name, age: person.age0, claim, known: [] });
  }

  /**
   * @param {number} amount
   * @param {string} reason
   */
  function changeConfidence(amount, reason) {
    confidence = Math.max(0, Math.min(100, confidence + amount));
    changes.unshift({ day: colony.today(), amount, reason });
    if (confidence < RULES.worried && !worried) news.push(say.PROGRAM.worried(reason));
    worried = confidence < RULES.worried;
  }

  // at the end of each day; `day` is the one that just ended
  /** @param {number} day */
  function endDay(day) {
    const cats = colony.livingCats();
    money += confidence / RULES.donors;
    if (!foodToday && colony.foodInBowls() < EMPTY) {
      emptyDays++;
      changeConfidence(RULES.emptyDay, say.REASONS.empty);
    }
    if (cats.filter(colony.isThin).length > cats.length * RULES.thinShare)
      changeConfidence(RULES.thinDay, say.REASONS.thin);
    foodToday = 0;
    if (day % colony.SEASON_DAYS === 0) {
      if (emptyDays <= RULES.emptyDaysAllowed)
        changeConfidence(RULES.fedSeason, say.REASONS.fedSeason);
      emptyDays = 0;
      if (day < colony.YEAR_DAYS) {
        const grant = Math.round(RULES.grant + confidence - RULES.grantMiddle);
        money += grant;
        news.push(say.PROGRAM.grant(grant));
      }
    }
    if (candidates.length < RULES.candidates && day >= nextCandidateDay) {
      findCandidate();
      nextCandidateDay = day + RULES.newCandidateDays;
      news.push(say.PROGRAM.newCandidate(candidates[candidates.length - 1].name));
    }
  }

  // Finishes the task under way and returns what to tell the player.
  /** @param {Task} done */
  function finishTask(done) {
    if (done.kind === 'interview' && done.candidate && done.question) {
      done.candidate.known.push(done.question);
      return say.PROGRAM.interviewed(
        done.candidate.name,
        say.answer(done.question, colony.traitsOf(done.candidate.person), colony.RAIN_KEEPS_HOME),
      );
    }
    if (done.kind === 'fundraiser') {
      const soon = colony.today() - fundraiserDay < RULES.fundraiserRest,
        raised = soon ? RULES.fundraiser / 2 : RULES.fundraiser;
      fundraiserDay = colony.today();
      money += raised;
      return say.PROGRAM.raised(raised, soon);
    }
    return say.PROGRAM.fed;
  }

  // Runs the colony for one step. Returns a sentence when the player's task
  // has ended and they have to choose the next one, otherwise null.
  function step() {
    const day = colony.today(),
      food = colony.runStep(money * RULES.energyPerDollar);
    steps++;
    if (food) {
      money = Math.max(0, money - food / RULES.energyPerDollar);
      foodToday += food;
      if (money < 1 && brokeDay !== day) {
        brokeDay = day;
        news.push(say.PROGRAM.broke);
      }
    }
    if (caretaker) {
      const missed = colony.daysMissed(caretaker.person);
      if (missed > caretaker.missed) news.push(say.PROGRAM.missed(caretaker.name));
      caretaker.missed = missed;
      caretaker.fed = colony.roundsOf(caretaker.person);
    }
    if (steps % colony.STEPS_PER_DAY === 0) endDay(day);
    if (!task || steps < task.ends) return null;
    const done = task;
    task = null;
    return finishTask(done);
  }

  /**
   * @param {TaskKind} kind
   * @param {{ candidate?: Candidate, question?: Trait }} [about]
   */
  function begin(kind, about) {
    if (task) return;
    task = { kind, began: steps, ends: steps + TASK_DAYS[kind] * colony.STEPS_PER_DAY, ...about };
    if (kind === 'feed') colony.feedYourself();
  }

  while (candidates.length < RULES.candidates) findCandidate();

  return {
    candidates,
    changes,
    step,
    begin,
    get money() {
      return money;
    },
    get confidence() {
      return confidence;
    },
    get dismissed() {
      return confidence <= 0;
    },
    get task() {
      return task;
    },
    get caretaker() {
      return caretaker;
    },
    get askedCouncil() {
      return askedCouncil;
    },
    get fundraiserIsSoon() {
      const ends = colony.today() + TASK_DAYS.fundraiser;
      return ends - fundraiserDay < RULES.fundraiserRest;
    },
    // share of the task that is done, 0 to 1
    progress: () => (task ? (steps - task.began) / (task.ends - task.began) : 0),
    daysLeft: () => (task ? Math.ceil((task.ends - steps) / colony.STEPS_PER_DAY) : 0),
    collectNews: () => news.splice(0),
    // Stops the task. The time already spent on it is lost.
    cancel() {
      if (task && task.kind === 'feed') colony.stopFeeding();
      task = null;
    },
    /** @param {Candidate} candidate */
    hire(candidate) {
      if (money < RULES.hireCost || !candidates.includes(candidate)) return;
      if (caretaker) this.letGo();
      if (task && task.candidate === candidate) task = null;
      money -= RULES.hireCost;
      candidates.splice(candidates.indexOf(candidate), 1);
      nextCandidateDay = colony.today() + RULES.newCandidateDays;
      colony.hire(candidate.person);
      caretaker = { ...candidate, since: colony.today(), fed: 0, missed: 0 };
      news.push(say.PROGRAM.hired(candidate.name));
    },
    letGo() {
      if (!caretaker) return;
      colony.letGo(caretaker.person);
      news.push(say.PROGRAM.letGo(caretaker.name));
      caretaker = null;
    },
    askCouncil() {
      if (askedCouncil) return;
      askedCouncil = true;
      money += RULES.councilMoney;
      changeConfidence(RULES.councilPrice, say.REASONS.council);
    },
  };
}

// how good a trait is for the cats, 0 to 1, to compare one with another
/**
 * @param {CaretakerTraits} traits
 * @param {Trait} trait
 */
function goodness(traits, trait) {
  if (trait === 'reliability')
    return (traits.reliability - RULES.leastReliable) / (1 - RULES.leastReliable);
  return trait === 'hardiness' ? traits.hardiness : (traits.generosity - 0.7) / 0.6;
}
