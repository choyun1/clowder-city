// Counts what docs/design/cleanup-and-adoption.md needs to know, during a game
// played by tools/play-check.mjs: what becomes of dead cats, how tame the cats
// get, who finds a home, and how much of a shift staff have nothing to do.
// It also tries out four things the game does not have:
//   bodies never annoy anyone (the most that cleaning up could ever do),
//   bodies that annoy little by little while they lie in daylight (`slow`), with
//   or without someone who finds each one within an hour in an 8-hour shift that
//   starts at `cleaner`; with `lasting`, the annoyance goes on for as long as they
//   lie there, and people who only pass by do not bury them,
//   a third less mess once a day near each annoyed neighbor, and
//   drives that find homes for the tamest cats (`drive`), at no cost in time.
import { S } from '../vendor/cat-colony-sim/src/sim/shared-state.js';
import { tameTo } from '../vendor/cat-colony-sim/src/sim/trust.js';
import {
  ADULT,
  WEAN_A,
  litterOf,
} from '../vendor/cat-colony-sim/src/sim/disease-and-life-cycle.js';
import { DAY } from '../vendor/cat-colony-sim/src/sim/constants.js';
import { hourNow, isNight, STEPS_PER_HOUR, randomFrom } from '../src/colony.js';
import { annoyanceTotal } from '../vendor/cat-colony-sim/src/sim/people.js';

const TAME = [0.5, 0.6, 0.7]; // toward a stranger, 0 to 1
const HEARS = 110; // px, how far cats annoy a neighbor in a suburb
const SPREAD = 6; // hours of daylight until a body has annoyed as much as it does at once today
const nurses = cat => litterOf(cat).some(kitten => kitten.age < WEAN_A && !kitten.dead);
const adoptable = () =>
  S.cats.filter(cat => !cat.dead && !cat.held && !cat.nest && cat.age >= WEAN_A && !nurses(cat));

export function createTally(
  program,
  { harmless = false, slow = false, cleaner = null, lasting = false } = {},
) {
  const bodies = new Map(), // body: { day, spot, kitten, cause, annoyed, hours }
    ends = { bodyBuried: 0, bodyEaten: 0, bodyRot: 0, bodyColl: 0 },
    shift = { idle: 0, walk: 0, feed: 0, watch: 0, play: 0, guard: 0, trap: 0 },
    tame = [], // at the end of each season
    complaints = []; // share of each cause just before
  const random = randomFrom(5);
  let mostBodies = 0,
    cleaned = 0, // bodies taken away by the trial cleaner
    yards = 0, // times a yard was cleaned
    beforeLook = [];

  // In the simulator nobody buries a body in cover, and the city rarely collects
  // one. So the city's part is done here, with the simulator's own odds for a suburb.
  function hideFromPassersBy(body, note) {
    body.spot = 'cover';
    if (S.tick % (DAY / 4) !== 0) return;
    const aDay = note.spot === 'road' ? 0.7 : 0.4;
    if (random() < 1 - (1 - aDay) ** 0.25) body.gone = 1;
  }
  function spreadAnnoyance() {
    for (const [body, note] of bodies) {
      if (note.from === S.tick)
        S.nbrs.forEach((one, i) => (one.c.body = Math.max(0, one.c.body - note.each[i])));
      if (body.gone || note.spot === 'cover') continue;
      if (lasting) hideFromPassersBy(body, note);
      if (body.gone || isNight()) continue;
      // an hour to get there, from the death or from the start of the shift
      const hour = hourNow();
      if (
        cleaner !== null &&
        hour >= cleaner + 1 &&
        hour < cleaner + 8 &&
        S.tick - note.from >= STEPS_PER_HOUR
      ) {
        body.gone = 1;
        cleaned++;
        continue;
      }
      if (++note.daylight > SPREAD * STEPS_PER_HOUR && !lasting) continue;
      S.nbrs.forEach((one, i) => (one.c.body += note.each[i] / (SPREAD * STEPS_PER_HOUR)));
    }
  }
  return {
    beforeStep() {
      beforeLook = S.nbrs.map(({ c }) => ({ ...c }));
    },
    afterStep() {
      const open = S.bodies.filter(body => body.spot !== 'cover');
      mostBodies = Math.max(mostBodies, open.length);
      for (const body of S.bodies) {
        if (bodies.has(body)) continue;
        bodies.set(body, {
          day: Math.floor(S.tick / DAY) + 1,
          spot: body.spot,
          kitten: body.kit,
          cause: body.cause,
          annoyed: S.nbrs.filter((one, i) => one.c.body > beforeLook[i].body + 1).length,
          from: S.tick,
          // what the simulator gave each neighbor at once (leaveBody in archive.js)
          each: S.nbrs.map(one =>
            body.spot !== 'cover' && Math.hypot(one.x - body.x, one.y - body.y) < HEARS * 1.3
              ? body.kit
                ? 18
                : 30
              : 0,
          ),
          daylight: 0,
          hours: null,
        });
      }
      for (const [body, note] of bodies)
        if (note.hours === null && body.gone)
          note.hours = Math.round(((S.tick - note.from) / DAY) * 24);
      if (slow) spreadAnnoyance();
      if (harmless) for (const { c } of S.nbrs) c.body = 0;
      for (const { working, doing } of program.staff) {
        if (!working) continue;
        shift[!doing ? 'idle' : doing.play ? 'play' : doing.job]++;
      }
      if (S.tick % (14 * DAY) === 0) {
        const free = adoptable();
        tame.push({
          grown: free.filter(cat => cat.age >= ADULT).length,
          young: free.filter(cat => cat.age < ADULT).length,
          grownTame: TAME.map(
            least => free.filter(cat => cat.age >= ADULT && tameTo(cat, null) >= least).length,
          ),
          youngTame: TAME.map(
            least => free.filter(cat => cat.age < ADULT && tameTo(cat, null) >= least).length,
          ),
        });
      }
    },
    complained(i) {
      complaints.push({ ...beforeLook[i], total: annoyanceTotal({ c: beforeLook[i] }) });
    },
    cleanYards(neighbors) {
      for (const resident of neighbors.residents)
        if (neighbors.isAnnoyed(resident)) {
          resident.neighbor.c.mess *= 2 / 3;
          yards++;
        }
    },
    // Finds homes for up to `most` of the tamest cats that are at least this tame.
    drive(most, least) {
      const cats = adoptable()
        .filter(cat => tameTo(cat, null) >= least)
        .sort((a, b) => tameTo(b, null) - tameTo(a, null))
        .slice(0, most);
      for (const cat of cats) cat.dead = 'Adopted';
      return cats.length;
    },
    result() {
      for (const key in ends) ends[key] = S[key] || 0;
      const total = Object.values(shift).reduce((sum, steps) => sum + steps, 0);
      return {
        bodies: [...bodies.values()].map(({ day, spot, kitten, cause, annoyed, hours }) => [
          day,
          spot,
          kitten ? 'kitten' : 'grown',
          cause,
          annoyed,
          hours,
        ]),
        mostBodies,
        yards,
        cleaned,
        bodyEnds: ends,
        shift: Object.fromEntries(
          Object.entries(shift).map(([key, steps]) => [key, Number((steps / total).toFixed(3))]),
        ),
        tame,
        rehomed: S.rehomed || 0,
        deaths: Object.fromEntries(Object.entries(S.deaths).filter(([, n]) => n)),
        kittensHomed: S.kitAdopted,
        adopted: S.adopted.reduce((sum, n) => sum + n, 0),
        complaintCauses: complaints.map(causes =>
          Object.fromEntries(Object.entries(causes).map(([key, n]) => [key, Math.round(n)])),
        ),
      };
    },
  };
}
