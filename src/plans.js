// @ts-check
// The tree of plans the player works through, one at a time
// (docs/design/plans.md). It knows how far each plan is and what it costs.
// What a finished plan does is up to program.js. Every price and length is a
// guess, to be tuned by playing.
import { STEPS_PER_HOUR } from './colony.js';

// How many cards of each branch can be started so far. The second steps are
// designed but not built, and the third are for a second year.
const BUILT_STEPS = 1;

// Plans move only while someone works on them. Their length is in work days of
// one person, 8 hours each. More people at once are faster, but each one adds
// less: 100%, 130%, 150%, and 10% for each one after that, as for the workshops
// in Frostpunk (https://frostpunk.fandom.com/wiki/Workshop).
export const WORK_DAY = 8 * STEPS_PER_HOUR; // steps
/** @param {number} people */
export const planSpeed = people => (people < 3 ? [0, 1, 1.3][people] : 1.2 + people / 10);

/** @type {Record<PlanId, { days: number, price: number }>} */
export const PLANS = {
  vet: { days: 5, price: 150 },
  foster: { days: 8, price: 250 },
  houses: { days: 5, price: 100 },
  lights: { days: 8, price: 250 },
  permit: { days: 5, price: 100 },
  returns: { days: 8, price: 150 },
  records: { days: 5, price: 100 },
  sponsors: { days: 8, price: 100 },
};
// each branch, first step first
/** @type {{ id: BranchId, steps: PlanId[] }[]} */
export const BRANCHES = [
  { id: 'care', steps: ['vet', 'foster'] },
  { id: 'street', steps: ['houses', 'lights'] },
  { id: 'city', steps: ['permit', 'returns'] },
  { id: 'supporters', steps: ['records', 'sponsors'] },
];
export const EFFECTS = {
  complaint: -3, // confidence for a complaint with the feeding permit, instead of -5
  emptyDay: -4, // and for a day of empty bowls, instead of -3
  recordsLearning: 2, // times as much learned from each check with cat records
  treat: 60, // dollars for a vet to treat a cat, instead of 120
  surgery: 45, // dollars for neutering with the vet partner, also after a trap
  housePrice: 100, // dollars for each cat house
  mostHouses: 4,
};

export function createPlans() {
  /** @type {Map<PlanId, number>} */
  const worked = new Map(); // steps of one person's work put into each plan that was paid for
  /** @type {Set<PlanId>} */
  const done = new Set();
  /** @type {PlanId | null} */
  let current = null;
  const length = (/** @type {PlanId} */ id) => PLANS[id].days * WORK_DAY,
    stepsDone = (/** @type {PlanId} */ id) => worked.get(id) ?? 0;

  return {
    // the plan under way, or null
    get current() {
      return current;
    },
    has: (/** @type {PlanId} */ id) => done.has(id),
    isPaid: (/** @type {PlanId} */ id) => worked.has(id),
    // what is still to pay: nothing for a plan taken up again
    price: (/** @type {PlanId} */ id) => (worked.has(id) ? 0 : PLANS[id].price),
    // share of it that is done, 0 to 1
    progress: (/** @type {PlanId} */ id) => (done.has(id) ? 1 : stepsDone(id) / length(id)),
    // days left if this many people work on it, rounded up; the same for nobody as for one
    daysLeft: (/** @type {PlanId} */ id, people = 1) =>
      done.has(id)
        ? 0
        : Math.ceil((length(id) - stepsDone(id)) / WORK_DAY / planSpeed(Math.max(1, people))),
    // steps of work left for one person
    stepsLeft: (/** @type {PlanId} */ id) => Math.max(0, length(id) - stepsDone(id)),
    // whether there is a plan left to choose
    anyLeft: () =>
      BRANCHES.some(({ steps }) => steps.slice(0, BUILT_STEPS).some(id => !done.has(id))),
    // Why a plan cannot be started now, or null if it can.
    /**
     * @param {PlanId} id
     * @param {number} money
     * @returns {'done' | 'soon' | 'current' | 'money' | null}
     */
    refusal(id, money) {
      if (done.has(id)) return 'done';
      if (id === current) return 'current';
      if (!BRANCHES.some(({ steps }) => steps.indexOf(id) >= 0 && steps.indexOf(id) < BUILT_STEPS))
        return 'soon';
      return money < this.price(id) ? 'money' : null;
    },
    // Starts a plan or takes one up again. The one under way waits, and keeps
    // what was done on it.
    /** @param {PlanId} id */
    start(id) {
      worked.set(id, stepsDone(id));
      current = id;
    },
    // Moves the plan under way ahead. Returns it if that finished it.
    /**
     * @param {number} steps
     * @returns {PlanId | null}
     */
    advance(steps) {
      if (!current) return null;
      const id = current;
      worked.set(id, stepsDone(id) + steps);
      if (stepsDone(id) < length(id)) return null;
      done.add(id);
      current = null;
      return id;
    },
  };
}
