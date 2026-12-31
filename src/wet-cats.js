// @ts-check
// How a wet cat looks on the map: drops run off its coat, one after another.

const DROPS = [
    // px from the middle of the cat, and how far into its fall each is at the start
    { side: -7, fall: 0 },
    { side: 7, fall: 0.45 },
    { side: 1, fall: 0.75 },
  ],
  FALL = { from: -4, to: 8, seconds: 1.4 }, // guesses
  FADES = 0.3, // the last part of the fall, in which a drop disappears
  TALLEST = 7; // px, so that a drop is seen but does not hide the cat

/**
 * Where the drops of one cat are now, in px on the screen from its middle.
 * @param {number} seconds
 * @param {number} id of the cat, so that cats do not drip in step
 */
export const dropsAt = (seconds, id) =>
  DROPS.map(({ side, fall }) => {
    const share = (((seconds / FALL.seconds + fall + id * 0.37) % 1) + 1) % 1;
    return {
      x: side,
      y: FALL.from + (FALL.to - FALL.from) * share,
      clear: Math.min(1, (1 - share) / FADES),
    };
  });

/**
 * @param {CanvasRenderingContext2D} pen in map px
 * @param {{ x: number, y: number }} spot the middle of the cat
 * @param {number} id
 * @param {number} seconds
 * @param {number} size map px for one px on the screen, so that drops are as large at every zoom
 */
export function drawDrops(pen, { x, y }, id, seconds, size) {
  pen.save();
  pen.translate(x, y);
  pen.scale(size, size);
  pen.fillStyle = '#8fd0ff';
  pen.strokeStyle = '#123a5c'; // so that they also show on pale ground and snow
  pen.lineWidth = 1;
  for (const drop of dropsAt(seconds, id)) {
    pen.globalAlpha = drop.clear;
    pen.beginPath();
    pen.moveTo(drop.x, drop.y - TALLEST / 2);
    pen.bezierCurveTo(
      drop.x + 4.5,
      drop.y + 2,
      drop.x + 2,
      drop.y + TALLEST / 2,
      drop.x,
      drop.y + TALLEST / 2,
    );
    pen.bezierCurveTo(
      drop.x - 2,
      drop.y + TALLEST / 2,
      drop.x - 4.5,
      drop.y + 2,
      drop.x,
      drop.y - TALLEST / 2,
    );
    pen.fill();
    pen.stroke();
  }
  pen.restore();
}
