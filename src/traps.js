// @ts-check
// The player's traps: where they are, which are open, and what they caught.
// Staff open them once a day and wait nearby (program.js).
// The rules are from docs/design/traps-and-neighbors.md. Every number is a guess,
// except the price of surgery.
import * as colony from './colony.js';

export const TRAPS = {
  owned: 3,
  hours: 3, // how long a trap stays open
  surgery: 75, // dollars; real packages for community cats run from about $46 to $150
  setHours: 0.25, // time to bait and open one
  stand: 110, // px; people wait this far off, so as not to scare the cats
};

export function createTraps() {
  /** @type {TrapPlace[]} */
  const places = [];
  for (let id = 1; id <= TRAPS.owned; id++)
    places.push({ id, spot: null, open: null, openedDay: 0 });
  const isOpen = (/** @type {TrapPlace} */ place) => place.open !== null;

  return {
    places,
    anyOpen: () => places.some(isOpen),
    // those nobody has opened today
    /** @param {number} day */
    ready: day => places.filter(place => place.spot && !place.open && place.openedDay !== day),
    /**
     * @param {TrapPlace} place
     * @param {Point | null} spot null puts it back in the storeroom
     */
    put(place, spot) {
      if (!place.open) place.spot = spot;
    },
    /**
     * @param {TrapPlace} place
     * @param {number} day
     */
    open(place, day) {
      if (!place.spot || place.open) return;
      place.open = colony.openTrap(place.spot, TRAPS.hours * colony.STEPS_PER_HOUR);
      place.openedDay = day;
    },
    // Everyone goes home, so the traps are checked and closed early.
    close() {
      for (const place of places) if (place.open) colony.closeTrap(place.open);
    },
    // What the traps that have closed since the last call had in them.
    results() {
      /** @type {{ cat: Cat | null, what: Catch }[]} */
      const results = [];
      for (const place of places) {
        if (!place.open) continue;
        const what = colony.whatTrapDid(place.open);
        if (!what) continue;
        results.push({ cat: place.open.caught ?? null, what });
        place.open = null;
      }
      return results;
    },
  };
}
