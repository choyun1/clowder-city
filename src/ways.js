// @ts-check
// Plans how people walk: round the water, and straight across a road instead of
// along it. The map is cut into squares, each with a price for every px walked in
// it, and the cheapest way is looked for (an A* search). It knows nothing of the
// simulator; colony.js says what each square costs.

const DIAGONAL = Math.SQRT2;

/**
 * @param {{ width: number, height: number, square: number, price: (x: number, y: number) => number }} map
 *   sizes in px; the price is 1 or more, or Infinity where nobody can walk
 */
export function createWays({ width, height, square, price }) {
  const across = Math.ceil(width / square),
    down = Math.ceil(height / square),
    prices = new Float64Array(across * down),
    /** @type {(cell: number) => Point} */
    middleOf = cell => [
      ((cell % across) + 0.5) * square,
      (Math.floor(cell / across) + 0.5) * square,
    ],
    /** @type {(at: number, count: number) => number} */
    indexOf = (at, count) => Math.max(0, Math.min(count - 1, Math.floor(at / square))),
    /** @type {(x: number, y: number) => number} */
    cellAt = (x, y) => indexOf(y, down) * across + indexOf(x, across);
  for (let cell = 0; cell < prices.length; cell++) prices[cell] = price(...middleOf(cell));

  // What a straight walk costs, or Infinity if it runs into something nobody can
  // walk through. The two ends themselves do not count, since a cat or a bowl can
  // be right at the water's edge.
  /**
   * @param {Point} from
   * @param {Point} to
   */
  function priceOfLine([x1, y1], [x2, y2]) {
    const far = Math.hypot(x2 - x1, y2 - y1),
      steps = Math.ceil(far / 3);
    let total = far / (steps || 1); // for the last stretch
    for (let i = 1; i < steps; i++)
      total +=
        (prices[cellAt(x1 + ((x2 - x1) * i) / steps, y1 + ((y2 - y1) * i) / steps)] * far) / steps;
    return total;
  }

  // The squares of the cheapest way, from the one after the start to the last, or
  // null if there is none.
  /**
   * @param {number} start
   * @param {number} goal
   */
  function search(start, goal) {
    const cost = new Float64Array(prices.length).fill(Infinity),
      cameFrom = new Int32Array(prices.length).fill(-1),
      done = new Uint8Array(prices.length),
      goalX = goal % across,
      goalY = Math.floor(goal / across),
      // the least that the rest of the way can cost
      /** @type {(cell: number) => number} */
      atLeast = cell => {
        const dx = Math.abs((cell % across) - goalX),
          dy = Math.abs(Math.floor(cell / across) - goalY);
        return Math.max(dx, dy) + (DIAGONAL - 1) * Math.min(dx, dy);
      },
      waiting = createQueue();
    cost[start] = 0;
    waiting.add(start, 0);
    for (let cell = waiting.take(); cell !== undefined; cell = waiting.take()) {
      if (cell === goal) {
        const cells = [];
        for (let at = goal; at !== start; at = cameFrom[at]) cells.unshift(at);
        return cells;
      }
      if (done[cell]) continue;
      done[cell] = 1;
      const x = cell % across,
        y = Math.floor(cell / across);
      for (let dy = -1; dy <= 1; dy++)
        for (let dx = -1; dx <= 1; dx++) {
          const nextX = x + dx,
            nextY = y + dy,
            next = nextY * across + nextX;
          if ((!dx && !dy) || nextX < 0 || nextY < 0 || nextX >= across || nextY >= down) continue;
          if (prices[next] === Infinity && next !== goal) continue;
          // no cutting the corner of the water
          if (
            dx &&
            dy &&
            (prices[y * across + nextX] === Infinity || prices[nextY * across + x] === Infinity)
          )
            continue;
          const total = cost[cell] + (dx && dy ? DIAGONAL : 1) * (next === goal ? 1 : prices[next]);
          if (total >= cost[next]) continue;
          cost[next] = total;
          cameFrom[next] = cell;
          waiting.add(next, total + atLeast(next));
        }
    }
    return null;
  }

  // The turns to take on the way from one place to another, without the place
  // itself: none if it is best to go straight there. Null if there is no way.
  /**
   * @param {Point} from
   * @param {Point} to
   * @returns {Point[] | null}
   */
  function plan(from, to) {
    if (priceOfLine(from, to) <= Math.hypot(to[0] - from[0], to[1] - from[1]) + 0.01) return [];
    const cells = search(cellAt(...from), cellAt(...to));
    if (!cells) return null;
    /** @type {Point[]} */
    const places = [from, ...cells.slice(0, -1).map(middleOf), to],
      soFar = [0];
    for (let i = 1; i < places.length; i++)
      soFar.push(soFar[i - 1] + priceOfLine(places[i - 1], places[i]));
    // Pull it tight: from each turn, go straight to the farthest place that costs no
    // more that way than along the squares. Nobody turns in the middle of a road, so
    // that they see from the curb whether they can get all the way across.
    const isPlain = (/** @type {number} */ i) =>
        i === places.length - 1 || prices[cellAt(...places[i])] === 1,
      turns = [];
    for (let at = 0; at < places.length - 1;) {
      let next = 0;
      for (let i = places.length - 1; i > at && !next; i--)
        if (isPlain(i) && priceOfLine(places[at], places[i]) <= (soFar[i] - soFar[at]) * SLACK)
          next = i;
      // a road that bends, or a bridge that does: to the next plain ground in sight, or else square by square
      for (let i = at + 1; i < places.length && !next; i++)
        if (isPlain(i) && priceOfLine(places[at], places[i]) < Infinity) next = i;
      at = next || at + 1;
      turns.push(places[at]);
    }
    turns.pop(); // the place itself
    return turns;
  }
  return { plan, priceOfLine };
}
const SLACK = 1.02; // a straight line may cost this much more, as it clips squares that the way itself goes round

// Hands back what was added to it, the lowest rank first (a binary heap).
function createQueue() {
  /** @type {{ item: number, rank: number }[]} */
  const heap = [];
  return {
    /**
     * @param {number} item
     * @param {number} rank
     */
    add(item, rank) {
      let at = heap.length;
      for (let up = (at - 1) >> 1; at > 0 && heap[up].rank > rank; up = (at - 1) >> 1) {
        heap[at] = heap[up];
        at = up;
      }
      heap[at] = { item, rank };
    },
    /** @returns {number | undefined} */
    take() {
      const first = heap[0],
        last = heap.pop();
      if (!last || first === last) return first?.item;
      let at = 0;
      for (let down = 1; down < heap.length; down = 2 * at + 1) {
        if (down + 1 < heap.length && heap[down + 1].rank < heap[down].rank) down++;
        if (heap[down].rank >= last.rank) break;
        heap[at] = heap[down];
        at = down;
      }
      heap[at] = last;
      return first.item;
    },
  };
}
