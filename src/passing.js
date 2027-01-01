// @ts-check
// Cats, dogs, and cars that cross the edge of the map. In the simulator they appear at the edge
// and vanish at the edge. Here each of them gets a stretch of way outside, so that one sees it
// come in and go off. This is only for the drawing: nobody is anywhere else than the simulator
// says, and a game plays the same with or without it. All sizes are in map px and, like the
// speeds, chosen by eye.

const WAY = 64, // how far outside an animal is seen
  FADE = 36, // the last part of it, over which the animal fades
  AT_EDGE = 12, // closer to the edge than this, an animal has just come in
  GONE_AT_EDGE = 30, // or has just left; the simulator takes cats away up to 16 px from the edge
  PACE = { cat: 1.6, dog: 3 }, // px in one step, outside
  CAR_LENGTH = 44,
  FARTHEST = 2000, // past this a car is forgotten, when nobody draws it
  CAR_FADE_IN = 60; // the simulator's roads, and so its cars, start this far outside

/** @typedef {'cat' | 'dog'} PasserKind */
/**
 * @typedef {{ kind: PasserKind, out: Point, left: number, before: number }} Arrival `out` points
 *   straight away from the map, and `left` is how far it still has to come
 * @typedef {{ body: any, kind: PasserKind, out: Point, x: number, y: number, gone: number, before: number, last: number }} Departure
 *   x and y are where it was last, `gone` how far it has walked since, and `last` how far it walks in all
 * @typedef {{ road: number, end: 0 | 1, leaving: boolean, past: number, before: number, speed: number, color: string }} Drive
 *   a car near an end of a road, its middle `past` px outside the map (negative: still on it)
 */

/**
 * @param {{ width: number, height: number }} size of the map
 * @param {{ from: number, to: number }[]} roads where each road enters and leaves the map, in px along it
 */
export function createPassing({ width, height }, roads) {
  /** @type {WeakSet<object>} */
  const known = new WeakSet();
  /** @type {Map<any, Arrival>} */
  const arrivals = new Map();
  /** @type {Departure[]} */
  let departures = [];
  /** @type {Map<object, Drive>} */
  const drives = new Map();
  /** @type {Map<any, PasserKind>} */
  let here = new Map();

  /** @param {{ x: number, y: number }} body @returns {{ away: number, out: Point }} */
  const nearestEdge = ({ x, y }) => {
    /** @type {{ away: number, out: Point }[]} */
    const edges = [
      { away: x, out: [-1, 0] },
      { away: width - x, out: [1, 0] },
      { away: y, out: [0, -1] },
      { away: height - y, out: [0, 1] },
    ];
    return edges.reduce((best, edge) => (edge.away < best.away ? edge : best));
  };

  /**
   * After each step of the colony.
   * @param {Map<any, PasserKind>} now everyone who can come and go
   * @param {{ hasLeft: (body: any) => boolean, cameIn: (body: any) => boolean }} ask
   */
  function animalsStep(now, { hasLeft, cameIn }) {
    for (const [body, arrival] of arrivals) {
      arrival.before = arrival.left;
      arrival.left = Math.max(0, arrival.left - PACE[arrival.kind]);
      if (!arrival.before || !now.has(body)) arrivals.delete(body);
    }
    for (const departure of departures) {
      departure.before = departure.gone;
      departure.gone += PACE[departure.kind];
    }
    departures = departures.filter(({ before, last }) => before < last);
    for (const [body, kind] of now) {
      if (known.has(body)) continue;
      known.add(body);
      const { away, out } = nearestEdge(body);
      if (away < AT_EDGE && cameIn(body))
        arrivals.set(body, { kind, out, left: WAY, before: WAY + PACE[kind] });
    }
    for (const [body, kind] of here) {
      if (now.has(body) || !hasLeft(body)) continue;
      const { away, out } = nearestEdge(body),
        { x, y } = body;
      if (away < GONE_AT_EDGE)
        departures.push({ body, kind, out, x, y, gone: 0, before: 0, last: away + WAY });
    }
    here = new Map(now);
  }

  /** @param {{ ri: number, s: number, dir: number, col: string }[]} cars */
  function carsStep(cars) {
    const driving = new Set(cars);
    for (const [car, drive] of drives) {
      drive.before = drive.past;
      if (driving.has(/** @type {any} */ (car))) continue;
      if (drive.leaving && drive.past < FARTHEST) drive.past += drive.speed;
      else drives.delete(car);
    }
    for (const car of cars) {
      const { from, to } = roads[car.ri],
        ends = /** @type {const} */ ([
          { end: 0, past: from - car.s, leaving: car.dir < 0 },
          { end: 1, past: car.s - to, leaving: car.dir > 0 },
        ]),
        near = ends.find(({ past }) => past > -2 * CAR_LENGTH);
      if (!near) {
        drives.delete(car);
        continue;
      }
      const drive = drives.get(car);
      if (drive?.end === near.end) {
        drive.speed = Math.abs(near.past - drive.before);
        drive.past = near.past;
      } else {
        const speed = 22; // the simulator's, in the first step
        drives.set(car, {
          ...near,
          ...{ road: car.ri, speed, color: car.col },
          before: near.past + (near.leaving ? -speed : speed),
        });
      }
    }
  }

  /** @param {number} before @param {number} after @param {number} share */
  const between = (before, after, share) => before + (after - before) * share;
  /** @param {number} outside */
  const opacityAt = outside => Math.max(0, Math.min(1, (WAY - outside) / FADE));

  return {
    animalsStep,
    carsStep,
    /** those on the map at the start do not come in from outside @param {Iterable<object>} bodies */
    know(bodies) {
      for (const body of bodies) known.add(body);
    },
    /** whether an animal is still drawn on its way in @param {object} body */
    isComingIn: body => arrivals.has(body),
    /**
     * Where the animals that come and go are drawn now. Those with `isGone` are no longer in
     * the colony.
     * @param {number} share of the last step, 0 to 1
     */
    animals: share => [
      ...[...arrivals].map(([body, { kind, out, left, before }]) => {
        const back = between(before, left, share),
          x = body.x + out[0] * back,
          y = body.y + out[1] * back;
        return {
          ...{ body, kind, x, y, isGone: false },
          heading: Math.atan2(-out[1], -out[0]),
          opacity: opacityAt(-nearestEdge({ x, y }).away),
        };
      }),
      ...departures.map(({ body, kind, out, gone, before, ...from }) => {
        const on = between(before, gone, share),
          x = from.x + out[0] * on,
          y = from.y + out[1] * on;
        return {
          ...{ body, kind, x, y, isGone: true },
          heading: Math.atan2(out[1], out[0]),
          opacity: opacityAt(-nearestEdge({ x, y }).away),
        };
      }),
    ],
    /**
     * The cars at the ends of the roads.
     * @param {number} share
     */
    cars: share =>
      [...drives].map(([car, { road, end, leaving, past, before, color }]) => {
        const at = between(before, past, share);
        return {
          ...{ car, road, end, leaving, color, past: at },
          opacity: leaving ? 1 : Math.max(0, Math.min(1, 1.3 - at / CAR_FADE_IN)),
        };
      }),
    /** @param {object} car that has driven out of sight */
    forgetCar: car => void drives.delete(car),
  };
}
