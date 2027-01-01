// @ts-check
// The player's working day: how many hours each task takes, when it can begin, what
// working late costs, and how long tasks lose progress while they are left alone.
// program.js decides what the tasks do. The rules are from docs/design/your-workday.md,
// and every number is a guess until played.
import { clockNow, STEPS_PER_DAY, STEPS_PER_HOUR } from './colony.js';

export const YOUR_DAY = {
  from: 8, // the hour it begins
  to: 18, // no task begins later; one that runs past it makes the next day begin later
  grace: 24, // hours a long task can be left alone
  fade: 5, // hours of work it loses in each day after that
  counts: 2, // hours of work that start the time of grace again, so that a moment of work does not
};
// Hours each task takes. Filling the bowls lasts longer if the round does, and work on a
// plan goes on until the plan is finished.
/** @type {Record<Exclude<TaskKind, 'help'>, number>} */
export const TASK_HOURS = {
  interview: 4,
  feed: 4,
  watch: 4,
  fundraiser: 30,
  inspector: 4,
  trap: 5,
  talk: 2,
  adoption: 20,
  meeting: 20, // going from door to door, and the evening itself
};
// The hours in which some tasks can begin. The others can at any time of the working day.
/** @type {Partial<Record<TaskKind, Span>>} */
const BEGINS = {
  interview: [12, 17],
  talk: [16, 18], // when people come home from work
  inspector: [9, 16],
};
// Long tasks that can be put down and taken up again. Work on a plan can be too, but
// that is kept with the plan (plans.js) and never fades.
/** @type {TaskKind[]} */
const LONG = ['fundraiser', 'adoption', 'meeting'];

/** @param {TaskKind} kind */
export const isLong = kind => kind === 'help' || LONG.includes(kind);
// whether stopping it loses nothing that was done
/** @param {TaskKind} kind */
export const canPutDown = kind => isLong(kind) || kind === 'watch';

export function createYourDay() {
  /** @type {Map<TaskKind, { steps: number, alone: number, worked: number }>} */
  const kept = new Map(); // work on long tasks, for how long each has been left alone, and work since that last began
  let begins = YOUR_DAY.from; // when the latest working day begins or began, in hours since the start
  const midnight = () => Math.floor(clockNow() / 24) * 24;
  // when today's working day begins or began
  const todayBegins = () => Math.max(begins, midnight() + YOUR_DAY.from);

  return {
    // whether it is the player's time to work
    isOn: () => clockNow() >= todayBegins() && clockNow() < midnight() + YOUR_DAY.to,
    isOver: () => clockNow() >= midnight() + YOUR_DAY.to,
    // the hour the next working day begins, or today's while it lasts
    get begins() {
      const today = todayBegins();
      if (clockNow() < midnight() + YOUR_DAY.to) return today % 24;
      return Math.max(begins, midnight() + 24 + YOUR_DAY.from) % 24;
    },
    // Whether a task can begin now.
    /** @param {TaskKind} kind */
    canBegin(kind) {
      const hour = clockNow() - midnight(),
        [from, to] = BEGINS[kind] ?? [0, 24];
      return this.isOn() && hour >= from && hour < to;
    },
    // Whether a task can be picked now for the start of the next working day.
    /** @param {TaskKind} kind */
    canWait: kind => !BEGINS[kind],
    // The hour a task can begin next, and whether that is only on a later day.
    /** @param {TaskKind} kind */
    next(kind) {
      const [from, to] = BEGINS[kind] ?? [YOUR_DAY.from, YOUR_DAY.to],
        hour = clockNow() - midnight(),
        today = Math.max(from, todayBegins() - midnight());
      return hour < to && today < to
        ? { hour: Math.max(today, hour), tomorrow: false }
        : { hour: from, tomorrow: true };
    },
    // steps of work done on a long task so far
    /** @param {TaskKind} kind */
    done: kind => kept.get(kind)?.steps ?? 0,
    // whether it is losing progress
    /** @param {TaskKind} kind */
    isFading: kind => (kept.get(kind)?.alone ?? 0) >= YOUR_DAY.grace * STEPS_PER_HOUR,
    // Keeps the work on a long task that is put down.
    /**
     * @param {TaskKind} kind
     * @param {number} steps done on it in all
     */
    putDown(kind, steps) {
      if (!LONG.includes(kind)) return;
      const before = kept.get(kind) ?? { steps: 0, alone: 0, worked: 0 },
        worked = before.worked + steps - before.steps,
        isEnough = worked >= YOUR_DAY.counts * STEPS_PER_HOUR;
      kept.set(kind, {
        steps,
        alone: isEnough ? 0 : before.alone,
        worked: isEnough ? 0 : worked,
      });
    },
    /** @param {TaskKind} kind */
    finish: kind => kept.delete(kind),
    // One step goes by.
    /** @param {TaskKind | undefined} doing what the player is doing */
    step(doing) {
      for (const [kind, work] of kept) {
        if (kind === doing) continue;
        if (++work.alone > YOUR_DAY.grace * STEPS_PER_HOUR)
          work.steps -= (YOUR_DAY.fade * STEPS_PER_HOUR) / STEPS_PER_DAY;
        if (work.steps <= 0) kept.delete(kind);
      }
      // hours worked late come off the next morning
      const late = clockNow() - midnight() - YOUR_DAY.to;
      if (doing && late > 0) begins = midnight() + 24 + YOUR_DAY.from + late;
    },
  };
}
