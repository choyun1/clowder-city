// @ts-check
// The land past the edges of the map, which is only to look at: nobody goes there and nothing
// can be clicked. The roads and streams of the map carry on, with more houses along the road and
// trees in between. Where things stand is worked out here, and surroundings-view.js paints them.
// Sizes are map px, and all are choices by eye.

export const MARGIN = { x: 600, y: 330 }; // as far as one can look past the edges on most screens

const STEP = 40, // between the points of a road or stream that carries on
  TURN = 0.05, // most that it turns in one step, in radians
  HOUSE_GAP = 62, // between two houses along a road
  FRONT_YARD = 46, // between the road and a house
  SKIP_HOUSE = 0.2, // share of places along a road that stay empty
  TREE_GAP = 44,
  TREE_ROOM = 24, // around a tree: half a crown, and a little
  CLEAR_OF_MAP = 34; // no tree past the edge is cut off by the edge

/** @param {Box} a @param {Box} b @param {number} room */
const closeTo = (a, b, room) =>
  a.x < b.x + b.w + room &&
  b.x < a.x + a.w + room &&
  a.y < b.y + b.h + room &&
  b.y < a.y + a.h + room;
/** @param {Point} spot @param {Box} box @param {number} room */
const isNear = ([x, y], box, room) => closeTo({ x, y, w: 0, h: 0 }, box, room);

/**
 * The land around a map: the same map and the same random numbers give the same land.
 *
 * @param {MapLand} land
 * @param {() => number} random
 * @returns {Surroundings}
 */
export function planSurroundings({ width, height, roads, streams, houses, woods }, random) {
  const onMap = { x: 0, y: 0, w: width, h: height },
    everywhere = {
      x: -MARGIN.x,
      y: -MARGIN.y,
      w: width + 2 * MARGIN.x,
      h: height + 2 * MARGIN.y,
    };

  // The line from its last point on, away from the map.
  /** @param {Point[]} points @returns {Point[]} */
  const onward = points => {
    const [[ax, ay], [bx, by]] = points.slice(-2),
      /** @type {Point[]} */
      added = [];
    let heading = Math.atan2(by - ay, bx - ax),
      turn = 0,
      [x, y] = [bx, by];
    // straight out from the edge where it leaves
    const out = Math.atan2(y > height - 1 ? 1 : y < 1 ? -1 : 0, x > width - 1 ? 1 : x < 1 ? -1 : 0);
    while (isNear([x, y], everywhere, STEP)) {
      turn = Math.max(-TURN, Math.min(TURN, turn + (random() - 0.5) * 0.04));
      // it winds, but is always drawn back to straight out, so that it never returns to the map
      heading += turn + 0.06 * Math.sin(out - heading);
      x += Math.cos(heading) * STEP;
      y += Math.sin(heading) * STEP;
      added.push([x, y]);
    }
    return added;
  };
  // Only as much of the line as is on the map, and one point past each edge. The simulator's
  // roads end in a short hook farther out.
  /** @param {Point[]} points @returns {Point[]} */
  const trimmed = points => {
    const inside = points.map(point => isNear(point, onMap, 0)),
      first = Math.max(0, inside.indexOf(true) - 1),
      last = inside.lastIndexOf(true) + 1;
    return points.slice(first, last + 1);
  };
  /** @param {Way} way @returns {Way} */
  const carriedOn = way => {
    const kept = trimmed(way.points);
    return {
      ...way,
      points: [...onward([...kept].reverse()).reverse(), ...kept, ...onward(kept)],
    };
  };
  const longRoads = roads.map(carriedOn),
    longStreams = streams.map(carriedOn);
  /** @param {Point} spot @param {number} room */
  const isOnWay = ([x, y], room) =>
    [...longRoads, ...longStreams].some(way =>
      way.points.some(([ax, ay], i) => {
        const [bx, by] = way.points[i + 1] ?? [ax, ay],
          length = Math.hypot(bx - ax, by - ay) || 1,
          along = Math.max(
            0,
            Math.min(1, ((x - ax) * (bx - ax) + (y - ay) * (by - ay)) / length ** 2),
          );
        return (
          Math.hypot(ax + (bx - ax) * along - x, ay + (by - ay) * along - y) < way.width / 2 + room
        );
      }),
    );

  // Houses like those on the map, along both sides of the roads.
  /** @type {Box[]} */
  const newHouses = [],
    /** @type {Box[]} */
    lawns = [],
    /** @type {[Point, Point][]} */
    driveways = [];
  /** @param {Box} box */
  const isOnAnyWay = box => {
    for (let x = box.x; x <= box.x + box.w; x += box.w / 4)
      for (let y = box.y; y <= box.y + box.h; y += box.h / 4) if (isOnWay([x, y], 8)) return true;
    return false;
  };
  for (const road of houses.length ? longRoads : [])
    for (const side of [-1, 1]) {
      let wait = 0; // until the next house along this side
      for (let i = 1; i < road.points.length; i++) {
        const [ax, ay] = road.points[i - 1],
          [bx, by] = road.points[i],
          length = Math.hypot(bx - ax, by - ay);
        wait -= length;
        if (wait > 0 || isNear([bx, by], onMap, 0)) continue;
        const { w, h } = houses[Math.floor(random() * houses.length)],
          acrossX = (-(by - ay) / length) * side,
          acrossY = ((bx - ax) / length) * side,
          // from the middle of the road to the middle of the house, which is not turned
          away = road.width / 2 + FRONT_YARD + (Math.abs(acrossX) * w + Math.abs(acrossY) * h) / 2,
          house = { x: bx + acrossX * away - w / 2, y: by + acrossY * away - h / 2, w, h },
          back = away * 0.55 + 40,
          lawn = {
            x: house.x + acrossX * back - 4,
            y: house.y + acrossY * back - 10,
            w: w + 14,
            h: h + 16,
          };
        if (random() < SKIP_HOUSE) {
          wait = w + HOUSE_GAP;
          continue;
        }
        if (closeTo(house, onMap, 24) || isOnAnyWay(house)) continue;
        if (newHouses.some(other => closeTo(other, house, 20))) continue;
        newHouses.push(house);
        driveways.push([
          [bx + (acrossX * road.width) / 2, by + (acrossY * road.width) / 2],
          [house.x + w / 2, house.y + h / 2],
        ]);
        if (!closeTo(lawn, onMap, 12) && !isOnAnyWay(lawn)) lawns.push(lawn);
        wait = Math.abs(acrossX) * h + Math.abs(acrossY) * w + HOUSE_GAP;
      }
    }

  // Trees in groves: where two slow waves are high, and more of them farther out.
  const [a, b, c, d] = Array.from({ length: 4 }, () => random() * 6),
    /** @type {Point[]} */
    trees = [],
    built = [...newHouses, ...lawns];
  for (let y = everywhere.y; y < everywhere.y + everywhere.h; y += TREE_GAP * 0.8)
    for (let x = everywhere.x; x < everywhere.x + everywhere.w; x += TREE_GAP) {
      const /** @type {Point} */ spot = [
          x + (random() - 0.5) * TREE_GAP,
          y + (random() - 0.5) * TREE_GAP * 0.6,
        ],
        outside = Math.max(
          Math.max(-spot[0], spot[0] - width) / MARGIN.x,
          Math.max(-spot[1], spot[1] - height) / MARGIN.y,
        ),
        grove =
          Math.sin(spot[0] / 95 + a) * Math.sin(spot[1] / 80 + b) +
          0.6 * Math.sin(spot[0] / 43 + c) * Math.sin(spot[1] / 51 + d),
        chance = 0.1 + 0.55 * grove + 0.55 * outside;
      if (random() > chance || isNear(spot, onMap, CLEAR_OF_MAP)) continue;
      const inWoods =
        ((spot[0] - woods.cx) / (woods.rx + TREE_ROOM)) ** 2 +
          ((spot[1] - woods.cy) / (woods.ry + TREE_ROOM)) ** 2 <
        1; // these have trees of their own
      if (inWoods || isOnWay(spot, TREE_ROOM) || built.some(box => isNear(spot, box, TREE_ROOM)))
        continue;
      trees.push(spot);
    }
  return {
    roads: longRoads,
    streams: longStreams,
    houses: newHouses,
    driveways,
    lawns,
    trees: trees.sort((one, other) => one[1] - other[1]), // the nearer trees in front
  };
}
