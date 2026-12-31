// @ts-check
// The people who live on the street: how annoyed each is, who complains, and
// when animal control comes. program.js decides what that does to confidence.
// The rules are from docs/design/traps-and-neighbors.md. Every number is a guess,
// except those that say they are the simulator's.
import * as colony from './colony.js';
import { makePersona } from './people-looks.js';

export const NEIGHBORS = {
  hears: 110, // px around a house where cats annoy the people in it; the simulator's distance for a suburb
  annoyed: 0.5, // of the way to complaining
  close: 0.8,
  talkCalms: 0.5, // share of the annoyance a talk takes away
  rest: 5, // days before the same neighbor complains again, as in the simulator
  together: 14, // two complaints within this many days bring animal control
  controlRest: 7, // days between visits of animal control, at least
  yardDays: 14, // how long staff clean the yard of someone who told you about the mess
  yardCleaned: 1 / 3, // share of the mess that one visit takes away
};

/** @param {number} seed the street; the same people always live there */
export function createNeighbors(seed) {
  /** @type {Resident[]} */
  const residents = [];
  colony.neighbors().forEach((neighbor, i) => {
    const random = colony.randomFrom(colony.scatter(seed * 103 + i)),
      age = 25 + Math.floor(random() * 56), // to 80; only their name and look tell it
      { name, look } = makePersona(
        random,
        age,
        residents.map(({ name }) => name), // two people on one street with one name would be confusing
      );
    colony.rename(neighbor, name);
    residents.push({
      neighbor,
      name,
      look,
      reason: null,
      talkedDay: 0,
      yardUntil: 0,
      yardDay: 0,
      lastComplaint: -Infinity,
      warned: false,
    });
  });
  let lastOne = -Infinity, // the day of the latest complaint by anyone
    lastControl = -Infinity;
  /** @param {Resident} resident */
  const mood = resident => colony.annoyanceOf(resident.neighbor);

  return {
    residents,
    mood,
    /** @param {Resident} resident */
    isAnnoyed: resident => mood(resident) > NEIGHBORS.annoyed,
    /** @param {Resident} resident */
    isClose: resident => mood(resident) > NEIGHBORS.close,
    // Once a day: who complains, who is close to it since the last look, and
    // whose house animal control will come to tomorrow, or null.
    /** @param {number} day */
    look(day) {
      /** @type {Resident[]} */
      const complaints = [],
        /** @type {Resident[]} */
        close = [];
      /** @type {Resident | null} */
      let controlAt = null;
      for (const resident of residents) {
        const now = mood(resident);
        if (now > 1 && day - resident.lastComplaint >= NEIGHBORS.rest) {
          complaints.push(resident);
          resident.lastComplaint = day;
          resident.warned = false;
          colony.complain(resident.neighbor);
          if (
            day - lastOne < NEIGHBORS.together &&
            day - lastControl >= NEIGHBORS.controlRest &&
            !controlAt
          ) {
            controlAt = resident;
            lastControl = day;
          }
          lastOne = day;
        } else if (now > NEIGHBORS.close && !resident.warned) {
          close.push(resident);
          resident.warned = true;
        } else if (now < NEIGHBORS.annoyed) resident.warned = false;
      }
      return { complaints, close, controlAt };
    },
    // The player hears what bothers them most, and they calm down a little.
    /**
     * @param {Resident} resident
     * @param {number} day
     */
    talk(resident, day) {
      resident.reason = colony.whatAnnoys(resident.neighbor);
      resident.talkedDay = day;
      colony.calm(resident.neighbor, NEIGHBORS.talkCalms);
      if (resident.reason === 'mess') resident.yardUntil = day + NEIGHBORS.yardDays;
    },
    // Those whose yard is due for cleaning: they told the player about the mess,
    // and it still bothers them. Once a day each.
    /** @param {number} day */
    yardsToClean: day =>
      residents.filter(
        resident =>
          day <= resident.yardUntil &&
          resident.yardDay !== day &&
          mood(resident) > NEIGHBORS.annoyed,
      ),
    /**
     * @param {Resident} resident
     * @param {number} day
     */
    cleanYard(resident, day) {
      resident.yardDay = day;
      colony.cleanYard(resident.neighbor, NEIGHBORS.yardCleaned);
    },
  };
}
