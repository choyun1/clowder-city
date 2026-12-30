// @ts-check
// Every animal on the street that is not a cat. The simulator makes a new
// animal for every visit and forgets it when it leaves. Here each visit of a dog,
// raccoon, opossum, skunk, fox, or coyote is given to one of a few regulars, so
// that the same animals come back and get a history (docs/design/other-animals.md).
// As with cats, a history holds only what somebody saw.
import * as colony from './colony.js';
import * as say from './messages.js';

export const REGULARS = {
  dogs: 4, // how many there are to begin with; a guess. The others start with none
  sees: 160, // px within which someone notices an animal, as for cats (stories.js); a guess
  nearby: 80, // px; what happens to a cat is put down to the nearest animal of that kind this close
};

/**
 * @param {number} seed
 * @param {string[]} owners the neighbors, who own the dogs
 */
export function createAnimals(seed, owners) {
  // the game's own random numbers, separate from those of the simulator and the cats' stories
  const random = colony.randomFrom(seed + 21),
    pick = (/** @type {any[]} */ list) => list[Math.floor(random() * list.length)],
    /** @type {Regular[]} */
    regulars = [],
    /** @type {Map<AnimalBody, Visit>} */
    visits = new Map(), // the regulars here now
    names = [...say.ANIMAL_NAMES],
    homes = [...owners];
  /** @type {Regular | null} */
  let watched = null; // the one whose card is open: everything it does is seen

  // takes one out of the list, so that nobody gets it twice while there are others
  const draw = (/** @type {string[]} */ list) =>
    list.splice(Math.floor(random() * list.length), 1)[0];

  /** @param {RegularKind} kind */
  function meet(kind) {
    /** @type {Regular} */
    const regular = {
      id: regulars.length,
      kind,
      name: draw(names) ?? `${say.ANIMALS[kind].name} ${regulars.length + 1}`,
      mark: pick(say.MARKS[kind]),
      owner: (kind === 'dog' && draw(homes)) || null,
      drive: null,
      days: [],
      story: [],
    };
    regulars.push(regular);
    return regular;
  }
  for (let i = 0; i < REGULARS.dogs; i++) meet('dog');

  /**
   * @param {AnimalBody} body
   * @param {RegularKind} kind
   */
  function arrive(body, kind) {
    const here = new Set([...visits.values()].map(visit => visit.regular)),
      away = regulars.filter(regular => regular.kind === kind && !here.has(regular)),
      regular = away.length ? /** @type {Regular} */ (pick(away)) : meet(kind);
    // a dog that likes to chase cats does so on every visit
    if (kind === 'dog') regular.drive = colony.keepDrive(body, regular.drive);
    const visit = {
      regular,
      lastSeen: null,
      told: false,
      chasing: null,
      chaseTold: false,
      chased: null,
    };
    visits.set(body, visit);
    return visit;
  }

  /** @param {Visit} visit */
  function notice(visit) {
    const { regular } = visit,
      day = colony.today();
    if (regular.days.at(-1) !== day) regular.days.push(day);
    visit.lastSeen = day;
    if (regular.story.length) return;
    regular.story.push({ day, text: say.FIRST_SEEN });
    visit.told = true;
  }
  /**
   * @param {Visit} visit
   * @param {string} text
   */
  function tell(visit, text) {
    notice(visit);
    visit.told = true;
    const { story } = visit.regular,
      day = colony.today();
    if (!story.some(entry => entry.day === day && entry.text === text)) story.push({ day, text });
  }
  // Cats chased on one visit and day share a line.
  /**
   * @param {Visit} visit
   * @param {string} name
   */
  function tellChase(visit, name) {
    notice(visit);
    visit.told = true;
    const day = colony.today();
    if (visit.chased?.entry.day !== day) {
      const entry = { day, text: '' };
      visit.chased = { names: [], entry };
      visit.regular.story.push(entry);
    }
    const { names: chased, entry } = visit.chased;
    if (!chased.includes(name)) chased.push(name);
    entry.text = say.chasedCats(chased);
  }

  /**
   * @param {{ x: number, y: number }} place
   * @param {{ x: number, y: number }[]} onlookers
   */
  const inSight = (place, onlookers) =>
    onlookers.some(person => Math.hypot(person.x - place.x, person.y - place.y) < REGULARS.sees);

  // The simulator does not say which animal it was: the nearest of that kind,
  // or the dog that was chasing this cat.
  /**
   * @param {string} kind
   * @param {Cat} cat
   */
  function nearest(kind, cat) {
    const place = colony.positionOf(cat);
    let found = null,
      distance = REGULARS.nearby;
    for (const [body, visit] of visits) {
      const away = Math.hypot(body.x - place.x, body.y - place.y);
      if (visit.regular.kind !== kind || away >= REGULARS.nearby) continue;
      if (visit.chasing === cat) return visit;
      if (away < distance) [found, distance] = [visit, away];
    }
    return found;
  }

  return {
    // Call after every step, after stories.look(), with what that found out.
    /**
     * @param {Onlooker[]} onlookers
     * @param {Encounter[]} encounters
     * @param {(id: number) => string} nameOf a cat's name
     */
    look(onlookers, encounters, nameOf) {
      const here = colony.regularsAbout(),
        bodies = new Set(here.map(({ body }) => body));
      for (const { body, kind } of here) {
        const visit = visits.get(body) ?? arrive(body, kind),
          seen = visit.regular === watched || inSight(body, onlookers);
        if (seen) notice(visit);
        const cat = colony.chasedBy(body);
        if (cat && cat !== visit.chasing) {
          visit.chasing = cat; // kept when the chase is over, to know who bit the cat
          visit.chaseTold = false;
        }
        if (!cat) visit.chaseTold = false; // chasing the same cat again is a new chase
        // a chase may be under way before anybody sees it
        if (cat && seen && !visit.chaseTold) {
          tellChase(visit, nameOf(cat.id));
          visit.chaseTold = true;
        }
        if (seen && colony.isEatingFromBowl(body)) tell(visit, say.ATE);
        const by = colony.scaredOffBy(body); // that person was close enough to see it
        if (by) tell(visit, say.scaredOff(by));
      }
      for (const { kind, what, cat, name, seen } of encounters) {
        const place = colony.positionOf(cat),
          visit = nearest(kind, cat);
        if (visit && ((seen ?? inSight(place, onlookers)) || visit.regular === watched))
          tell(visit, say.ENCOUNTERS[what](name));
      }
      for (const [body, visit] of visits) {
        if (bodies.has(body)) continue;
        if (visit.lastSeen !== null && !visit.told)
          visit.regular.story.push({ day: visit.lastSeen, text: say.CAME_BY });
        visits.delete(body);
      }
    },
    // The player looks at this one from now on; null for none.
    /** @param {Regular | null} regular */
    watch(regular) {
      watched = regular;
      for (const visit of visits.values()) if (visit.regular === regular) notice(visit);
    },
    /** @param {AnimalBody} body */
    regularOf: body => visits.get(body)?.regular ?? null,
    // the regular's body on the map, or null while it is away
    /** @param {Regular} regular */
    bodyOf: regular => [...visits].find(([, visit]) => visit.regular === regular)?.[0] ?? null,
    // those somebody has seen
    known: () => regulars.filter(regular => regular.days.length),
    /** @param {number} id */
    byId: id => regulars[id] ?? null,
  };
}
