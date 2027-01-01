// @ts-check
// The city's last warning: what it asks for when confidence has fallen too low,
// and whether the player did it. program.js decides when to ask and what
// follows. The rules are from docs/design/rest-of-the-year.md, section 1. Every
// number is a guess, to be tuned by playing.

export const WARNING = {
  days: 7, // to do what the city asks; the first is the day after the warning
  permitDays: 9, // the same with the feeding permit
  fedDays: 5, // days with food, when the city asks for food
  quietDays: 3, // at the end, without a complaint, when it asks about neighbors
  lookBack: 14, // days of losses it adds up to decide what to ask for
  passed: 15, // confidence for doing it
  safeDays: 7, // at the end of the year, when nobody is dismissed: the review decides then
};

// Only these losses can lead to a warning. Others are either the player's own
// choice, such as asking for emergency money, which would make a warning easy to
// earn and to pass, or have an end of their own, such as bankruptcy.
/** @type {Partial<Record<Cause, WarningNeed>>} */
const NEEDS = {
  empty: 'food',
  thin: 'food',
  inspectorDispleased: 'food',
  complaint: 'neighbors',
  catsTaken: 'neighbors',
  askedNeighbors: 'neighbors',
  lateLoan: 'loans',
};

/**
 * What the city asks for after the newest of these changes, or null if that one
 * does not lead to a warning.
 * @param {ConfidenceChange[]} changes newest first
 * @param {{ today: number, firstDay: number, yearDays: number, permit: boolean }} when
 * @returns {Warning | null}
 */
export function warningAfter(changes, { today, firstDay, yearDays, permit }) {
  if (!NEEDS[changes[0].cause] || changes[0].amount >= 0) return null;
  const last = (/** @type {number} */ days) => firstDay + days - 1,
    days = permit && last(WARNING.permitDays) <= yearDays ? WARNING.permitDays : WARNING.days;
  if (last(days) > yearDays) return null; // the review at the end of the year decides instead
  const losses = changes.filter(
      ({ day, amount, cause }) => amount < 0 && NEEDS[cause] && day > today - WARNING.lookBack,
    ),
    /** @type {Record<WarningNeed, number>} */
    lost = { food: 0, neighbors: 0, loans: 0 };
  for (const { amount, cause } of losses) lost[/** @type {WarningNeed} */ (NEEDS[cause])] -= amount;
  const needs = /** @type {WarningNeed[]} */ (Object.keys(lost)),
    need = needs.reduce((a, b) => (lost[b] > lost[a] ? b : a)),
    /** @type {Partial<Record<Cause, number>>} */
    counts = {};
  for (const { cause, count } of losses)
    if (NEEDS[cause] === need) counts[cause] = (counts[cause] ?? 0) + count;
  return {
    need,
    counts,
    firstDay,
    until: last(days),
    dismisses: last(days) < yearDays - WARNING.safeDays,
    fed: [],
  };
}

/**
 * Whether the player has done what the city asked, as things stand now.
 * @param {Warning} warning
 * @param {StreetNow} now
 */
export function isMet({ need, fed }, { manyThin, close, lastComplaint, overdue, today }) {
  if (need === 'food') return fed.filter(Boolean).length >= WARNING.fedDays && !manyThin;
  if (need === 'neighbors') return !close && today - lastComplaint >= WARNING.quietDays;
  return !overdue;
}
