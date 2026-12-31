// Counts what docs/design/cleanup-and-adoption.md needs to know, during a game
// played by tools/play-check.mjs: what becomes of dead cats, how tame the cats
// get, who finds a home, and what staff spend their shifts on. It can also hold
// trial `drive`s, which find homes for the tamest cats at no cost in time.
// Until commit b0e73bb it also tried out rules for cleaning up, before the game had any.
import { S } from '../vendor/cat-colony-sim/src/sim/shared-state.js';
import { tameTo } from '../vendor/cat-colony-sim/src/sim/trust.js';
import {
  ADULT,
  WEAN_A,
  litterOf,
} from '../vendor/cat-colony-sim/src/sim/disease-and-life-cycle.js';
import { DAY } from '../vendor/cat-colony-sim/src/sim/constants.js';
import { bodiesOut } from '../src/colony.js';
import { annoyanceTotal } from '../vendor/cat-colony-sim/src/sim/people.js';

const TAME = [0.5, 0.6, 0.7]; // toward a stranger, 0 to 1
const nurses = cat => litterOf(cat).some(kitten => kitten.age < WEAN_A && !kitten.dead);
const adoptable = () =>
  S.cats.filter(cat => !cat.dead && !cat.held && !cat.nest && cat.age >= WEAN_A && !nurses(cat));

export function createTally(program) {
  const bodies = new Map(), // those in the open: { day, kitten, cause, from, hours }
    ends = { bodyEaten: 0, bodyRot: 0, bodyColl: 0 },
    shift = { idle: 0, feed: 0, watch: 0, play: 0, guard: 0, trap: 0, clean: 0 },
    tame = [], // at the end of each season
    complaints = []; // share of each cause just before
  let mostBodies = 0,
    beforeLook = [];

  return {
    beforeStep() {
      beforeLook = S.nbrs.map(({ c }) => ({ ...c }));
    },
    afterStep() {
      const open = bodiesOut();
      mostBodies = Math.max(mostBodies, open.length);
      for (const { body } of open)
        if (!bodies.has(body))
          bodies.set(body, {
            day: Math.floor(S.tick / DAY) + 1,
            kitten: body.kit,
            cause: body.cause,
            from: S.tick,
            hours: null,
          });
      for (const [body, note] of bodies)
        if (note.hours === null && body.gone)
          note.hours = Math.round(((S.tick - note.from) / DAY) * 24);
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
      const done = what =>
        program.staff.reduce(
          (sum, { history }) => sum + history.reduce((all, day) => all + day[what], 0),
          0,
        );
      for (const key in ends) ends[key] = S[key] || 0;
      const total = Object.values(shift).reduce((sum, steps) => sum + steps, 0);
      return {
        bodies: [...bodies.values()].map(({ day, kitten, cause, hours }) => [
          day,
          kitten ? 'kitten' : 'grown',
          cause,
          hours,
        ]),
        mostBodies,
        buried: done('bury'),
        yards: done('yards'),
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
