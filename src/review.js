// @ts-check
// What the card at the end of a game tells: what moved the city's confidence,
// what became of the cats, and which of them had the most to tell about
// (docs/design/rest-of-the-year.md, section 4). Nothing here judges how many
// cats there are, because more or fewer of them is not better by itself.

const REMEMBERED = 3; // cats; a guess at how many names still mean something

/**
 * Confidence gained and lost, added up by cause, the largest first.
 * @param {ConfidenceChange[]} changes
 */
export function sumsOf(changes) {
  /** @type {Map<Cause, number>} */
  const sums = new Map();
  for (const { cause, amount } of changes) sums.set(cause, (sums.get(cause) ?? 0) + amount);
  /** @type {CauseSum[]} */
  const all = [...sums].map(([cause, amount]) => ({ cause, amount }));
  return {
    helped: all.filter(({ amount }) => amount > 0).sort((a, b) => b.amount - a.amount),
    hurt: all.filter(({ amount }) => amount < 0).sort((a, b) => a.amount - b.amount),
  };
}

/**
 * @param {Life[]} lives
 * @returns {CatSums}
 */
export function catSums(lives) {
  const count = (/** @type {(life: Life) => boolean} */ is) => lives.filter(is).length;
  return {
    start: count(({ wasHere }) => wasHere),
    now: count(({ to }) => !to),
    born: count(({ wasHere, motherId }) => !wasHere && motherId !== null),
    came: count(({ wasHere, motherId }) => !wasHere && motherId === null),
    died: count(({ gone }) => gone === 'died'),
    left: count(({ gone }) => gone === 'left'),
    homes: count(({ gone }) => gone === 'home'),
    taken: count(({ gone }) => gone === 'taken'),
  };
}

/**
 * The cats whose stories you know most of, here or gone.
 * @param {Life[]} lives
 */
export const toRemember = lives =>
  lives.toSorted((a, b) => b.story.length - a.story.length || a.id - b.id).slice(0, REMEMBERED);
