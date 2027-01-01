// @ts-check
// The player's traps: where they are, which are open, and what they caught.
// Staff open them once a day and wait nearby (program.js).
// The rules are from docs/design/traps-and-neighbors.md. Every number is a guess,
// except the price of surgery. The player starts with none and buys each one.
import * as colony from './colony.js';

export const TRAPS = {
  price: 90, // dollars for one; a guess, near the cheapest of two real ones found, at $88 and $145
  hours: 3, // how long a trap stays open
  surgery: 75, // dollars; real packages for community cats run from about $46 to $150
  setHours: 0.25, // time to bait and open one
  stand: 110, // px; people wait this far off, so as not to scare the cats
  // How near a bowl a good and a fair spot are, in px. In tools/trap-spot-check.mjs a trap 35 px
  // from a bowl caught a cat 43% of the time, 100 to 300 px away 25%, and farther off 6%.
  // Where exactly the lines go is a guess.
  good: 100,
  fair: 300,
  // With fewer cats than this near an open trap, the spot is to blame. In the same runs, 143 of 144 empty
  // traps beside a bowl had more, and 160 of 161 far from any bowl had fewer.
  few: 10,
  newsAfter: 3, // empty or shut this many times in a row, and again after as many more
  fewOwned: 3, // with more traps than this, the news about empty ones comes once a day for all
};

// How good a spot is for a trap, by how near a bowl it is.
/**
 * @param {Point} spot
 * @returns {'good' | 'fair' | 'poor'}
 */
export function spotFor([x, y]) {
  const away = Math.min(...colony.bowlsOut().map(bowl => Math.hypot(bowl.x - x, bowl.y - y)));
  return away <= TRAPS.good ? 'good' : away <= TRAPS.fair ? 'fair' : 'poor';
}

// Whether a trap was empty because hardly any cat came near it. Beside a bowl that is not the
// spot's fault: the bowl may just have been empty that day.
/** @param {TrapPlace} place */
export const isQuiet = ({ spot, came }) =>
  Boolean(spot) && came.size < TRAPS.few && spotFor(/** @type {Point} */ (spot)) !== 'good';

export function createTraps() {
  /** @type {TrapPlace[]} */
  const places = [];
  const isOpen = (/** @type {TrapPlace} */ place) => place.open !== null;

  /** @type {Set<Trap>} */
  const shut = new Set(); // every trap that a cat has walked into
  return {
    places,
    // One more trap, which stands here from now on.
    /** @param {Point} spot */
    add(spot) {
      /** @type {TrapPlace} */
      const place = {
        id: places.length + 1,
        spot,
        open: null,
        openedDay: 0,
        came: new Set(),
        last: null,
        emptyRun: 0,
        placedDay: colony.today(),
        shutDays: 0,
      };
      places.push(place);
      return place;
    },
    anyOpen: () => places.some(isOpen),
    // those nobody has opened today
    /** @param {number} day */
    ready: day => places.filter(place => place.spot && !place.open && place.openedDay !== day),
    /**
     * @param {TrapPlace} place
     * @param {Point | null} spot null puts it back in the storeroom
     */
    put(place, spot) {
      if (place.open) return;
      place.spot = spot;
      // what it caught says nothing about the new spot
      Object.assign(place, { last: null, emptyRun: 0, shutDays: 0, placedDay: colony.today() });
    },
    /**
     * @param {TrapPlace} place
     * @param {number} day
     */
    open(place, day) {
      if (!place.spot || place.open) return;
      place.open = colony.openTrap(place.spot, TRAPS.hours * colony.STEPS_PER_HOUR);
      place.openedDay = day;
      place.last = null;
      place.came.clear();
    },
    // At the end of a day: the traps that nobody has opened for some days.
    /** @param {number} day */
    leftShut(day) {
      for (const place of places)
        if (!place.spot || place.openedDay === day) place.shutDays = 0;
        else if (place.placedDay < day) place.shutDays++;
      return places.filter(({ shutDays }) => shutDays && shutDays % TRAPS.newsAfter === 0);
    },
    // Whether a cat has walked into a trap since the last call. `results` tells it only when
    // the trap is checked, hours later.
    newlyShut() {
      const before = shut.size;
      for (const { open } of places) if (open?.caught) shut.add(open);
      return shut.size > before;
    },
    // Notes which cats are near the open traps.
    look() {
      for (const { open, came } of places)
        if (open) for (const cat of colony.catsSmelling(open)) came.add(cat.id);
    },
    // Everyone goes home, so the traps are checked and closed early.
    close() {
      for (const place of places) if (place.open) colony.closeTrap(place.open);
    },
    // What the traps that have closed since the last call had in them.
    results() {
      /** @type {{ cat: Cat | null, what: Catch, place: TrapPlace }[]} */
      const results = [];
      for (const place of places) {
        if (!place.open) continue;
        const what = colony.whatTrapDid(place.open);
        if (!what) continue;
        results.push({ cat: place.open.caught ?? null, what, place });
        place.emptyRun = what === 'empty' ? place.emptyRun + 1 : 0;
        place.last = what;
        place.open = null;
      }
      return results;
    },
  };
}
