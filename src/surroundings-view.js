// Paints the land past the edges of the map (surroundings.js) on a canvas behind the map. It is
// darker and grayer than the map, and styles.css draws a line between the two, so that one sees
// at once where the playing area ends.
import { planSurroundings, MARGIN } from './surroundings.js';

const SHARPNESS = 1.25, // canvas px for each map px; a guess at what is sharp enough
  REPAINTS = 64, // a year, as often as the simulator repaints the map
  FADE_MS = 1500, // as long as .around canvas takes in styles.css
  VEIL = 'rgba(34, 36, 44, 0.44)', // what makes it darker and grayer
  TREES_AT_ONCE = 40,
  NEW_TILE = 50; // the simulator numbers its patches of ground from 0; ours get other numbers

// Roads in the simulator's colors. Its own road painter only knows the roads on the map.
const ASPHALT = '#43474b',
  CURB = '#b3b1a8',
  LINES = '#dcc466';
const ANIMAL_SIZE = 30, // half the canvas of a cat or dog outside the map, in map px
  CAR_SIZE = 126, // the same for a car, with its headlights
  CAR_FADE = 130, // px before the end of the land over which a car fades
  LANE = 9; // from the middle of the road, as in the simulator
const MAIN_ROAD = 40; // width of a road with a line along the middle

/**
 * @param element behind the map, and larger than it on every side
 * @param painters the simulator's drawing functions, which main.js may import and this file may not
 */
export function createSurroundings(element, painters) {
  let land = null,
    plan = null,
    buildings = [],
    ends = [], // of each road: the two ways out from the edge of the map
    painted = '', // what the picture shows
    painting = null; // the next picture, while it is being painted
  const kept = new Map(); // the small canvas of each animal and car outside the map

  // Paints a new picture bit by bit, and stops after each bit, so that the map does not stand
  // still while it is painted.
  function* paint() {
    const { width, height, patch } = land,
      look = painters.landLook(),
      canvas = document.createElement('canvas'),
      g = canvas.getContext('2d');
    canvas.width = Math.round((width + 2 * MARGIN.x) * SHARPNESS);
    canvas.height = Math.round((height + 2 * MARGIN.y) * SHARPNESS);
    g.setTransform(SHARPNESS, 0, 0, SHARPNESS, MARGIN.x * SHARPNESS, MARGIN.y * SHARPNESS);
    // the map covers the middle, so nothing is painted there
    g.beginPath();
    g.rect(-MARGIN.x, -MARGIN.y, width + 2 * MARGIN.x, height + 2 * MARGIN.y);
    g.rect(2, 2, width - 4, height - 4);
    g.clip('evenodd');
    const at = (x, y, work) => {
      g.save();
      g.translate(x, y);
      work();
      g.restore();
    };
    let tile = NEW_TILE;
    for (const row of [-1, 0, 1])
      for (const column of [-1, 0, 1])
        if (row || column) {
          at(column * width, row * height, () => painters.paintGrass(g, tile++, look, false));
          yield;
        }
    for (const lawn of plan.lawns)
      at(lawn.x, lawn.y, () =>
        painters.paintLawns(g, tile++, [{ x: 0, y: 0, w: lawn.w, h: lawn.h }], look, false),
      );
    for (const driveway of plan.driveways) painters.paintDriveway(g, 0, driveway, false);
    if (look.snow > 0) {
      g.fillStyle = `rgba(242, 246, 250, ${0.88 * look.snow})`; // as much as on the map
      g.fillRect(-MARGIN.x, -MARGIN.y, width + 2 * MARGIN.x, height + 2 * MARGIN.y);
    }
    yield;
    painters.paintWoodsFloor(g, 0, patch.woods, look, false); // the map's woods, past its edge
    plan.streams.forEach(({ points, ditch }, i) =>
      painters.paintStream(g, { pts: points, br: [], ditch }, i, look, false),
    );
    for (const road of plan.roads) paintRoad(g, road);
    yield;
    painters.paintWoodsTrees(g, 0, look, false);
    yield;
    for (const building of buildings) painters.paintBuilding(g, building, false);
    yield;
    for (const [i, [x, y]] of plan.trees.entries()) {
      if (i % TREES_AT_ONCE === TREES_AT_ONCE - 1) yield;
      const { u, v } = painters.treeNumbers(x, y);
      painters.drawTree(g, x, y, 17 + 9 * u, u, v, painters.treeLook(look, u, v), {});
    }
    g.fillStyle = VEIL;
    g.fillRect(-MARGIN.x, -MARGIN.y, width + 2 * MARGIN.x, height + 2 * MARGIN.y);
    return canvas;
  }
  function show(canvas, fade) {
    const { width, height } = land,
      old = [...element.querySelectorAll('.land')];
    canvas.classList.add('land');
    canvas.style.left = `${(-MARGIN.x / width) * 100}%`;
    canvas.style.top = `${(-MARGIN.y / height) * 100}%`;
    canvas.style.width = `${(1 + (2 * MARGIN.x) / width) * 100}%`;
    canvas.classList.toggle('fading', fade);
    element.prepend(...old, canvas); // over the old picture and under the dark
    if (fade) setTimeout(() => old.forEach(picture => picture.remove()), FADE_MS);
    else old.forEach(picture => picture.remove());
  }
  const pictureNow = () => {
    const { yp = 0, snow } = painters.landLook();
    return `${Math.floor(yp * REPAINTS)} ${snow}`;
  };

  return {
    // for a new street
    start(newLand, random) {
      land = newLand;
      plan = planSurroundings(land, random);
      // the simulator's own houses, without the office that it adds at the end
      buildings = painters
        .buildingsOn({
          ...land.patch,
          blocks: [],
          sheds: plan.houses.map((house, i) => ({
            ...land.houses[i % land.houses.length],
            ...house,
          })),
        })
        .slice(0, -1);
      ends = plan.roads.map(({ points }) => [
        wayOut([...points].reverse(), land),
        wayOut(points, land),
      ]);
      painted = pictureNow();
      painting = null;
      const all = paint();
      let bit = all.next();
      while (!bit.done) bit = all.next();
      show(bit.value, false);
    },
    // Follows the season and the snow. Called in every frame.
    keepUp() {
      if (!painting) {
        const now = pictureNow();
        if (now === painted) return;
        painted = now;
        painting = paint();
      }
      const { done, value } = painting.next();
      if (!done) return;
      painting = null;
      show(value, true);
    },
    // Cats, dogs, and cars outside the map (passing.js), each on a small canvas of its own. The
    // map lies over them, and shows the part of them that is on it.
    showPassers(animals, cars, forgetCar) {
      const shown = new Set();
      const show = (key, x, y, size, opacity, drawIt) => {
        const isNear = x < size || y < size || x > land.width - size || y > land.height - size;
        if (!isNear || opacity <= 0) return;
        shown.add(key);
        let canvas = kept.get(key);
        if (!canvas) {
          canvas = element.appendChild(document.createElement('canvas'));
          kept.set(key, canvas);
          canvas.style.width = `${((2 * size) / land.width) * 100}%`;
        }
        const pixels = (element.clientWidth / land.width) * Math.min(2, devicePixelRatio || 1),
          g = canvas.getContext('2d');
        canvas.width = canvas.height = Math.ceil(2 * size * pixels); // which also clears it
        canvas.style.left = `${((x - size) / land.width) * 100}%`;
        canvas.style.top = `${((y - size) / land.height) * 100}%`;
        canvas.style.opacity = opacity;
        g.setTransform(pixels, 0, 0, pixels, (size - x) * pixels, (size - y) * pixels);
        drawIt(g, pixels);
        g.globalCompositeOperation = 'source-atop'; // as dark and gray as the land around it
        g.fillStyle = VEIL;
        g.fillRect(x - size, y - size, 2 * size, 2 * size);
      };
      for (const { body, kind, x, y, opacity } of animals)
        show(body, x, y, ANIMAL_SIZE, opacity, (g, pixels) =>
          kind === 'cat'
            ? painters.drawCat(g, body, pixels)
            : painters.drawLargeAnimal(g, body, kind, pixels),
        );
      for (const { car, road, end, leaving, past, color, opacity } of cars) {
        const path = ends[road][end],
          left = path.length - past;
        if (left <= 0) {
          forgetCar(car);
          continue;
        }
        const { x, y, heading } = path.at(past, leaving);
        show(car, x, y, CAR_SIZE, Math.min(opacity, left / CAR_FADE), g =>
          drawCar(g, x, y, heading, color, painters.darknessNow()),
        );
      }
      for (const [key, canvas] of kept)
        if (!shown.has(key)) {
          canvas.remove();
          kept.delete(key);
        }
    },
    // the same dark and rain as over the map: layers of red, green, blue, and opacity
    shade(layers) {
      element.style.setProperty(
        '--shade',
        layers
          .map(layer => `rgba(${layer.join(', ')})`)
          .map(color => `linear-gradient(${color}, ${color})`)
          .reverse() // in CSS the first is on top
          .join(', '),
      );
    },
  };
}

// The last part of a road, from where it leaves the map.
function wayOut(points, { width, height }) {
  const isOnMap = ([x, y]) => x >= 0 && y >= 0 && x <= width && y <= height,
    // distances from the start of the road
    along = [0];
  for (let i = 1; i < points.length; i++)
    along.push(
      along[i - 1] + Math.hypot(points[i][0] - points[i - 1][0], points[i][1] - points[i - 1][1]),
    );
  const placeAt = distance => {
    let i = along.findIndex(at => at > distance);
    if (i < 1) i = i ? points.length - 1 : 1;
    const [[ax, ay], [bx, by]] = [points[i - 1], points[i]],
      share = (distance - along[i - 1]) / (along[i] - along[i - 1]);
    return [ax + (bx - ax) * share, ay + (by - ay) * share, Math.atan2(by - ay, bx - ax)];
  };
  let edge = along.at(-1);
  while (edge > 0 && !isOnMap(placeAt(edge))) edge--;
  return {
    length: along.at(-1) - edge,
    // `past` px outside the edge, on the right side of the road for the way the car drives
    at(past, leaving) {
      const [x, y, out] = placeAt(edge + past),
        heading = leaving ? out : out + Math.PI;
      return {
        x: x - Math.sin(heading) * LANE,
        y: y + Math.cos(heading) * LANE,
        heading,
      };
    },
  };
}

// the same car as the simulator draws on the map
function drawCar(g, x, y, heading, color, darkness) {
  g.save();
  g.translate(x, y);
  g.rotate(heading);
  g.fillStyle = 'rgba(0,0,0,.3)';
  g.fillRect(-19, -6, 44, 18);
  g.fillStyle = color;
  g.fillRect(-22, -9, 44, 18);
  g.fillStyle = '#1d2a33';
  g.fillRect(2, -7, 12, 14);
  if (darkness > 0) {
    g.fillStyle = 'rgba(255,240,170,.22)';
    g.beginPath();
    g.moveTo(22, -6);
    g.lineTo(120, -26);
    g.lineTo(120, 26);
    g.lineTo(22, 6);
    g.fill();
  }
  g.restore();
}

function paintRoad(g, { width, points }) {
  const line = (wide, color, dash = []) => {
    g.strokeStyle = color;
    g.lineWidth = wide;
    g.setLineDash(dash);
    g.beginPath();
    for (const [x, y] of points) g.lineTo(x, y);
    g.stroke();
  };
  g.lineJoin = 'round';
  g.lineCap = 'butt';
  line(width + 11, 'rgba(106, 104, 74, 0.8)'); // the worn verge
  line(width + 4, CURB);
  line(width, ASPHALT);
  if (width >= MAIN_ROAD) {
    line(width - 8, 'rgba(235, 235, 225, 0.5)');
    line(width - 10, ASPHALT);
    line(2.2, LINES, [18, 16]);
  }
  g.setLineDash([]);
}
