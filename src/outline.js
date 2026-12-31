// @ts-check
// Shared by the portraits of people and cats.
export const clamp = (
  /** @type {number} */ x,
  /** @type {number} */ low,
  /** @type {number} */ high,
) => Math.max(low, Math.min(high, x));

/**
 * A smooth closed outline through these points of the right half of a face,
 * from the crown down to the chin, and the same ones mirrored.
 * @param {number[][]} half
 */
export function outline(half) {
  const points = [
      ...half,
      ...half
        .slice(1, -1)
        .reverse()
        .map(([x, y]) => [100 - x, y]),
    ],
    at = (/** @type {number} */ i) => points[(i + points.length) % points.length];
  let path = `M${half[0].join(' ')}`;
  for (let i = 0; i < points.length; i++) {
    const [before, from, to, after] = [at(i - 1), at(i), at(i + 1), at(i + 2)],
      near = from.map((x, axis) => x + (to[axis] - before[axis]) / 6),
      far = to.map((x, axis) => x - (after[axis] - from[axis]) / 6);
    path += `C${[...near, ...far, ...to].map(x => x.toFixed(1)).join(' ')}`;
  }
  return path + 'z';
}
