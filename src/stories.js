// @ts-check
// Gives every cat a name and keeps its life story. The simulator remembers
// only a cat's 3 latest events, so this reads them after every step and keeps
// the big moments, adds what the simulator does not say (a lost kitten, a
// fourth defeat by the same cat), and passes on what is worth telling as news.
import * as colony from './colony.js';
import * as say from './messages.js';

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
    names = [...colony.CAT_NAMES];
  for (let i = names.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [names[i], names[j]] = [names[j], names[i]];
  }
  /** @type {Map<number, Life>} */
  const lives = new Map(); // by cat id
  /** @type {Set<Life>} */
  const followed = new Set(); // lives whose every big moment is also told as news
  /** @type {NewsEntry[]} */
  const news = []; // newest first
  let named = 0,
    begun = false; // false while the cats already here are being entered

  function nextName() {
    const round = Math.floor(named / names.length),
      name = names[named++ % names.length];
    return round ? `${name} ${round + 1}` : name; // only after every name is used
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
   * @param {string} text
   * @param {string} [kind]
   */
  function tell(life, text, kind = 'event') {
    const day = colony.today(),
      latest = news[0];
    // cats that leave hungry on the same day share one line
    if (kind === 'left' && latest && latest.kind === 'left' && latest.day === day) {
      latest.names.push(life.name);
      latest.ids.push(life.id);
      latest.text = say.manyLeft(latest.names);
      return;
    }
    news.unshift({ day, text, kind, ids: [life.id], names: [life.name] });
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
      pronouns = colony.isFemale(cat) ? say.PRONOUNS.female : say.PRONOUNS.male,
      life = {
        id: cat.id,
        cat,
        name: nextName(),
        ...pronouns,
        from: colony.today(),
        to: null,
        ending: null,
        story: [],
        counts: {},
        met: {},
        seen: null,
        motherId: mother ? mother.id : null,
      };
    lives.set(cat.id, life);
    if (mother) remember(life, say.born(life, nameOf(mother.id)));
    else if (!begun) remember(life, say.wasHere);
    else {
      remember(life, say.arrived(life));
      tell(life, say.arrived(life));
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

  /**
   * @param {Life} life
   * @param {CatEvent} event
   */
  function take(life, event) {
    life.counts[event.k] = (life.counts[event.k] || 0) + 1;
    const rule = say.EVENTS[event.k];
    // a lost kitten is told once, by name, when the kitten's own story ends
    if (!rule || (event.k === 'raptor' && event.text.startsWith('Lost'))) return;
    let text = rule.text ? rule.text(life) : say.plainWords(withNames(event.text), life);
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
    const day = colony.today();
    if (life.story.some(entry => entry.day === day && entry.text === text)) return; // once a day is enough
    remember(life, text);
    if (rule.news) tell(life, `${life.name} ${text[0].toLowerCase()}${text.slice(1)}`);
    else if (followed.has(life))
      tell(life, `${life.name}: ${text[0].toLowerCase()}${text.slice(1)}`);
  }

  /**
   * @param {Life} life
   * @param {string} cause
   */
  function end(life, cause) {
    const left = cause === 'Dispersed';
    life.to = colony.today();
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
      tell(life, life.ending, hungry ? 'left' : 'event');
    } else {
      life.ending = say.ending(cause, life);
      tell(life, life.ending, 'gone');
    }
    remember(life, life.ending);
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

  // Call after every step of the colony.
  function look() {
    for (const cat of colony.livingCats()) if (!lives.has(cat.id)) enter(cat);
    for (const life of lives.values()) {
      if (life.to) continue;
      for (const event of newEvents(life)) take(life, event);
      const cause = colony.howGone(life.cat);
      if (cause) end(life, cause);
    }
  }

  look();
  begun = true;

  return {
    news,
    followed,
    // news that is not about a cat
    /** @param {string} text */
    announce(text) {
      news.unshift({ day: colony.today(), text, kind: 'program', ids: [], names: [] });
      if (news.length > 80) news.pop();
    },
    look,
    nameOf,
    lifeOf: (/** @type {number} */ id) => lives.get(id),
    allLives: () => [...lives.values()],
    // what you have come to think of the cat, from what it has done
    impressions: (/** @type {Life} */ life) =>
      say.IMPRESSIONS.filter(
        ({ events, times }) =>
          events.reduce((sum, key) => sum + (life.counts[key] || 0), 0) >= times,
      ).map(({ text }) => text),
  };
}
