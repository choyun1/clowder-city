// @ts-check
// Gives every cat a name and keeps its life story. The simulator remembers
// only a cat's 3 latest events, so this reads them after every step and keeps
// the big moments, adds what the simulator does not say (a lost kitten, a
// fourth defeat by the same cat), and passes on what is worth telling as news.
// Only what somebody saw, heard, or found out later gets into a story.
import * as colony from './colony.js';
import { nameFits, MORE_CAT_NAMES } from './cat-names.js';
import { firstScars, scarFrom } from './scars.js';
import * as say from './messages.js';

// How the player gets to know a cat. All guesses. Someone notices an event
// within SIGHT px with chance LEAST_SEEN to 1, by their eye for cats.
const FIGHTS = ['fl', 'fw', 'tomloss', 'tomwin', 'ganged']; // the simulator's names for them
const SIGHT = 160,
  LEAST_SEEN = 0.4,
  HEARD = 0.3; // chance that a noisy event nobody saw is heard
// Attention adds up, and every FACT_COST of it one more thing is known:
// following a cat takes about 4 days for each, someone checking on it 6 to 12 visits, depending on their eye.
const FACT_COST = 20,
  FOLLOWING = 5 / colony.STEPS_PER_DAY, // attention a step
  EVENT_SEEN = 4,
  // both times the eye of whoever did it, and by how long it takes (program.js)
  CHECKED = 3.5, // was 2.5 when a check took 5 minutes and there were more of them
  PLAYED = 10,
  OFTEN = 5; // times two have played together before it is news

// The game's own random numbers, so that naming cats never changes what the
// simulator does.
/** @param {number} seed */
function randomFrom(seed) {
  let state = seed >>> 0;
  return () => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

/** @param {number} seed */
export function createStories(seed) {
  const random = randomFrom(seed + 1),
    names = [...colony.CAT_NAMES],
    /** @type {Map<string, number>} */
    timesUsed = new Map();
  for (let i = names.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [names[i], names[j]] = [names[j], names[i]];
  }
  // The game's own names go anywhere between them, with random numbers of their
  // own, so that a longer list changes nothing but the names.
  const place = colony.randomFrom(colony.scatter(seed * 113));
  for (const name of MORE_CAT_NAMES)
    names.splice(Math.floor(place() * (names.length + 1)), 0, name);
  /** @type {Map<number, Life>} */
  const lives = new Map(); // by cat id
  /** @type {('hungry' | 'fight')[]} */
  let moments = [];
  /** @type {Life | null} */
  let followed = null; // the one cat whose every big moment is seen and told as news
  /** @type {NewsEntry[]} */
  const news = []; // newest first
  /** @type {Encounter[]} */
  let encounters = []; // with other animals, since the last step (animals.js)
  let begun = false; // false while the cats already here are being entered

  // the first name on the shuffled list that suits the cat and is used least
  /** @param {Cat} cat */
  function nameFor(cat) {
    const fitting = names.filter(name => nameFits(name, colony.isFemale(cat), colony.coatOf(cat))),
      uses = (/** @type {string} */ name) => timesUsed.get(name) ?? 0,
      least = Math.min(...fitting.map(uses)),
      name = /** @type {string} */ (fitting.find(name => uses(name) === least));
    timesUsed.set(name, least + 1);
    return least ? `${name} ${least + 1}` : name; // a number only after every fitting name is used
  }

  function shuffledFacts() {
    const facts = /** @type {Fact[]} */ (Object.keys(say.FACTS));
    for (let i = facts.length - 1; i > 0; i--) {
      const j = Math.floor(random() * (i + 1));
      [facts[i], facts[j]] = [facts[j], facts[i]];
    }
    return facts;
  }

  /** @param {number} id */
  const nameOf = id => lives.get(id)?.name ?? 'another cat';
  /** @param {string} text */
  const withNames = text =>
    text.replace(colony.SIMULATOR_NAME, (/** @type {string} */ _, /** @type {string} */ id) =>
      nameOf(Number(id)),
    );

  /**
   * @param {Life} life
   * @param {Message} message
   * @param {string} [kind]
   */
  function tell(life, message, kind = 'event') {
    const day = colony.today(),
      latest = news[0];
    // cats that leave hungry on the same day share one line
    if (kind === 'left' && latest && latest.kind === 'left' && latest.day === day) {
      latest.names.push(life.name);
      latest.ids.push(life.id);
      Object.assign(latest, say.hungryNews(latest.names));
      return;
    }
    news.unshift({ ...message, day, kind, ids: [life.id], names: [life.name] });
    if (news.length > 80) news.pop();
  }
  /**
   * @param {Life} life
   * @param {string} text
   */
  const remember = (life, text) => life.story.push({ day: colony.today(), text });

  /** @param {Cat} cat */
  function enter(cat) {
    const mother = colony.motherOf(cat),
      luck = colony.randomFrom(colony.scatter(seed * 127 + cat.id)),
      pronouns = colony.isFemale(cat) ? say.PRONOUNS.female : say.PRONOUNS.male,
      life = {
        id: cat.id,
        cat,
        name: nameFor(cat),
        ...pronouns,
        from: colony.today(),
        to: null,
        ending: null,
        wasHere: !begun,
        gone: null,
        story: [],
        attention: 0,
        facts: shuffledFacts(),
        met: {},
        seen: null,
        motherId: mother ? mother.id : null,
        luck,
        scars: firstScars(luck, colony.yearsOf(cat), colony.isFemale(cat)),
        wound: null,
        flu: null,
        atVet: null,
      };
    lives.set(cat.id, life);
    if (mother) remember(life, say.born(life, nameOf(mother.id)));
    else if (!begun) remember(life, say.wasHere);
    else if (colony.isSettler(cat))
      remember(life, say.settled); // the event is told once for all of them
    else {
      remember(life, say.arrived(life));
      tell(life, say.arrivedNews(life));
    }
    return life;
  }

  // the simulator's events since the last look, oldest first
  /** @param {Life} life */
  function newEvents(life) {
    const events = colony.latestEvents(life.cat);
    if (!events.length || events[0] === life.seen) return [];
    const known = events.findIndex(event => event === life.seen);
    life.seen = events[0];
    return events.slice(0, known < 0 ? events.length : known).reverse();
  }

  // whether anyone was near enough to see what just happened to the cat, and noticed
  /**
   * @param {Life} life
   * @param {Onlooker[]} onlookers
   */
  function wasSeen(life, onlookers) {
    if (life === followed) return true;
    const { x, y } = colony.positionOf(life.cat);
    return onlookers.some(
      person =>
        Math.hypot(person.x - x, person.y - y) < SIGHT &&
        random() < LEAST_SEEN + (1 - LEAST_SEEN) * person.eye,
    );
  }

  // Notes what a cat had to do with another animal, for that animal's own story.
  /**
   * @param {Life} life
   * @param {CatEvent} event
   * @param {boolean} seen
   */
  function meet({ cat, name }, { k, text }, seen) {
    const [kind, what] = say.MEETINGS[k] ?? [];
    if (what) encounters.push({ kind, what, cat, name, seen });
    // a mother who chases an animal away from her kittens; the words say which
    const intruder = k === 'defend' && /^Drove an? (\w+) away/.exec(text);
    if (intruder) encounters.push({ kind: intruder[1], what: 'drivenOff', cat, name, seen });
  }

  /**
   * @param {Life} life
   * @param {CatEvent} event
   * @param {Onlooker[]} onlookers
   */
  function take(life, event, onlookers) {
    const rule = say.EVENTS[event.k];
    // a lost kitten is told once, by name, when the kitten's own story ends
    if (!rule || (event.k === 'raptor' && event.text.startsWith('Lost'))) return;
    if (life === followed && event.k === 'starve') moments.push('hungry');
    if (life === followed && FIGHTS.includes(event.k)) moments.push('fight');
    const seen = rule.known || wasSeen(life, onlookers);
    meet(life, event, seen);
    const scar = scarFrom(life.scars, event.k, colony.today(), life.luck);
    tellEvent(life, event, rule, seen);
    if (scar) add(life, say.NEW_SCAR[scar](life, seen), rule);
  }
  /**
   * @param {Life} life
   * @param {CatEvent} event
   * @param {EventRule} rule
   * @param {boolean} seen
   */
  function tellEvent(life, event, rule, seen) {
    if (!seen) {
      const found =
        rule.noisy && random() < HEARD ? rule.noisy : rule.trace ? rule.trace(life) : null;
      if (found) {
        add(life, found, rule);
        if (event.k === 'uri') life.flu = colony.today();
      }
      return;
    }
    if (event.k === 'uri') life.flu = colony.today();
    if (!rule.known) life.attention += EVENT_SEEN;
    let text = rule.text ? rule.text(life) : say.plainWords(withNames(event.text), life);
    // the clinic noticed, so the player may want to find it a home
    if (event.k === 'tnr' && colony.isFriendlyKitten(life.cat)) {
      text += say.friendly(life);
      if (learnNext(life, 'people')) life.attention += FACT_COST;
    }
    if (!/[.!?]$/.test(text)) text += '.';
    if (rule.versus) {
      const opponents = [...event.text.matchAll(colony.SIMULATOR_NAME)].map(match =>
        Number(match[1]),
      );
      // a win "over" a female names her and not the loser, so it is not counted
      if (opponents.length === 1 && event.k !== 'tomwin') {
        const key = rule.versus + opponents[0];
        life.met[key] = (life.met[key] || 0) + 1;
        if (life.met[key] > 1)
          text += say.again(nameOf(opponents[0]), life.met[key], rule.versus === 'won');
      }
    }
    const waiting = ['starve', 'trapped', 'raccoon', 'dog', 'carhurt', 'carx'].includes(event.k)
      ? colony.kittensInNest(life.cat)
      : 0;
    if (waiting) text += say.kittensWaiting(waiting, life);
    add(life, text, rule);
  }
  // Puts a line in the cat's story, and in the news if it belongs there.
  /**
   * @param {Life} life
   * @param {string} text
   * @param {EventRule} rule
   */
  function add(life, text, rule) {
    const day = colony.today();
    if (life.story.some(entry => entry.day === day && entry.text === text)) return; // once a day is enough
    remember(life, text);
    const rest = `${text[0].toLowerCase()}${text.slice(1)}`;
    if (rule.news && rule.message) tell(life, rule.message(life, `${life.name} ${rest}`));
    else if (life === followed) tell(life, say.followedNews(`${life.name}: ${rest}`));
  }

  /**
   * @param {Life} life
   * @param {string} cause
   */
  function end(life, cause) {
    const left = cause === 'Dispersed',
      [kind, what] = say.KILLERS[cause] ?? [];
    if (what)
      encounters.push({
        kind,
        what,
        cat: life.cat,
        name: life.name,
        seen: life === followed || null,
      });
    life.to = colony.today();
    life.gone = left
      ? 'left'
      : cause === 'Adopted'
        ? 'home'
        : cause === 'Removed'
          ? 'taken'
          : 'died';
    if (left) {
      const reason = colony
          .latestEvents(life.cat)
          .find(event => event.k === 'disperse' || event.k === 'pushed'),
        hungry = !reason || /food|hungry/i.test(reason.text);
      life.ending = hungry
        ? say.leftHungry(life)
        : reason.k === 'pushed'
          ? say.leftChased(life)
          : say.leftHome(life);
      tell(
        life,
        hungry
          ? say.hungryNews([life.name])
          : reason.k === 'pushed'
            ? say.chasedNews(life)
            : say.movedNews(life),
        hungry ? 'left' : 'event',
      );
    } else {
      life.ending = say.ending(cause, life);
      tell(life, say.endingNews(cause, life), 'gone');
    }
    remember(life, life.ending);
    if (life === followed) followed = null;
    if (left) return;
    // those it leaves behind
    for (const other of colony.livingCats()) {
      const survivor = lives.get(other.id);
      if (!survivor || survivor.to || other === life.cat) continue;
      if (survivor.id === life.motherId) remember(survivor, say.lostKitten(life.name));
      else if (survivor.motherId === life.id)
        remember(survivor, say.lostMother(survivor, life.name));
      else if (colony.friendIds(other)[0] === life.id)
        remember(survivor, say.lostFriend(life.name));
    }
  }

  // Call after every step of the colony, with everyone out on the street.
  /** @param {Onlooker[]} [onlookers] */
  function look(onlookers = []) {
    encounters = [];
    moments = [];
    if (followed) followed.attention += FOLLOWING;
    for (const cat of colony.livingCats()) if (!lives.has(cat.id)) enter(cat);
    for (const life of lives.values()) {
      if (life.to) continue;
      for (const event of newEvents(life)) take(life, event, onlookers);
      if (life.atVet && !life.cat.held && !life.cat.dead) {
        const back = say.fromVetNews(life.name, life.atVet);
        life.atVet = null;
        remember(life, back.text);
        tell(life, back);
      }
      const cause = colony.howGone(life.cat);
      if (cause) end(life, cause);
    }
  }

  look();
  begun = true;

  /**
   * @param {Life} life
   * @returns {Fact[]}
   */
  const knownFacts = life => life.facts.slice(0, Math.floor(life.attention / FACT_COST + 1e-6));

  // Makes this the next thing to be learned about the cat. False if it is known already.
  /**
   * @param {Life} life
   * @param {Fact} fact
   */
  function learnNext(life, fact) {
    const known = knownFacts(life).length,
      place = life.facts.indexOf(fact);
    if (place < known) return false;
    life.facts.splice(known, 0, ...life.facts.splice(place, 1));
    return true;
  }

  return {
    news,
    // what happened between cats and other animals in the last step
    get encounters() {
      return encounters;
    },
    // what happened to the followed cat in the last step, for its voice (soundscape.js)
    get moments() {
      return moments;
    },
    get followed() {
      return followed;
    },
    // Follows this cat and no other; null follows nobody.
    /** @param {Life | null} life */
    follow(life) {
      followed = life && !life.to ? life : null;
    },
    // news that is not about a cat
    /**
     * @param {Message} message
     * @param {string} place the window it is about
     * @param {Employee | Applicant} [about] and whose card
     */
    announce(message, place, about) {
      news.unshift({
        ...message,
        day: colony.today(),
        kind: 'program',
        ids: [],
        names: [],
        place,
        about,
      });
      if (news.length > 80) news.pop();
    },
    look,
    // Someone with this eye for cats has looked the cat over. If it should see the vet and
    // trusts them, they say so: then their name, or "you", is given.
    /**
     * @param {Cat} cat
     * @param {number} eye
     * @param {string | null} [worries]
     */
    checkedOn(cat, eye, worries = null) {
      const life = lives.get(cat.id);
      if (!life) return;
      life.attention += CHECKED * eye;
      const wound = colony.woundOf(cat);
      life.wound = wound && { day: colony.today(), wound };
      life.flu = colony.hasCatFlu(cat) ? colony.today() : null;
      const trouble = say.troubleOf(life);
      if (worries && trouble) {
        tell(life, say.illNews(say.cap(worries), life.name, trouble.text));
        news[0].needsVet = true;
      }
    },
    // Someone has played with the cat. The first thing that shows is how playful it is.
    /**
     * @param {Cat} cat
     * @param {number} eye
     * @param {string} name who played with it, or "you"
     */
    playedWith(cat, eye, name) {
      const life = lives.get(cat.id);
      if (!life) return;
      learnNext(life, 'play');
      life.attention += PLAYED * eye;
      const key = `played${name}`,
        times = (life.met[key] = (life.met[key] || 0) + 1);
      if (times === 1) remember(life, say.playedFirst(name));
      if (times === OFTEN) {
        remember(life, say.playedOften(name, life));
        tell(life, say.playsNews(life.name, name));
      }
    },
    // A letter from the family that took a cat in, about something it does.
    /** @param {Cat} cat */
    letterAbout(cat) {
      const life = lives.get(cat.id);
      if (!life) return;
      const character = colony.characterOf(cat),
        fitting = say.LETTERS.filter(({ fits }) => !fits || fits(character)),
        text = fitting[Math.floor(random() * fitting.length)].text(life);
      remember(life, say.letterStory(text));
      tell(life, say.letterNews(life.name, text));
    },
    // Someone has left for the vet with a cat.
    /**
     * @param {Cat} cat
     * @param {string} by who took it, or "you"
     * @param {VetTrip} trip
     */
    takenToVet(cat, by, trip) {
      const life = lives.get(cat.id);
      if (!life) return;
      if (trip === 'treat') life.wound = life.flu = null;
      life.atVet = trip;
      remember(life, say.toVet(say.cap(by), life.her));
      tell(life, say.toVetNews(say.cap(by), life.name));
    },
    // Someone has buried a cat, which ends its story.
    /**
     * @param {number} id
     * @param {string} by
     */
    buriedBy(id, by) {
      const life = lives.get(id);
      if (!life) return;
      remember(life, say.buried(by, life.her));
      tell(life, say.buriedNews(by, life.name));
    },
    nameOf,
    lifeOf: (/** @type {number} */ id) => lives.get(id),
    allLives: () => [...lives.values()],
    knownFacts,
    // what you know about the cat, in sentences
    /** @param {Life} life */
    impressions(life) {
      const character = colony.characterOf(life.cat);
      return knownFacts(life).map(fact => say.describeFact(fact, character[fact]));
    },
  };
}
