// @ts-check
// Every sentence the game shows about the colony is here, so the tone can be
// changed in one place. The tone for now is neutral and gentle. Report what a
// cat did, not what it felt.
//
// A "who" is { name, she, her, hers }, where she/her/hers are the right
// pronouns for that cat: she/her/her or he/him/his.

export const PRONOUNS = {
  female: { she: 'she', her: 'her', hers: 'her' },
  male: { she: 'he', her: 'him', hers: 'his' },
};

export const OPENING = {
  title: 'The feeder quit',
  paragraphs: [
    'For years, someone on this street put food out for the neighborhood cats. Yesterday they moved away.',
    'The bowls are empty. 36 cats are still coming to them.',
    'The city has asked you to run the cat program. Three people would take over the feeding. You can talk to them, or fill the bowls yourself, but you can only do one thing at a time.',
  ],
  begin: 'Look around',
};

export const SEASONS = ['Spring', 'Summer', 'Fall', 'Winter'];

export const ACTIVITY = {
  clinic: 'At the clinic',
  trapped: 'In a trap',
  nest: 'In the nest',
  sleep: 'Asleep',
  bowl: 'Heading to a bowl',
  hunt: 'Hunting',
  drink: 'Going for a drink',
  nurse: 'Going back to the kittens',
  play: 'Playing',
  leave: 'Leaving',
  court: 'Courting',
  rest: 'Finding a place to rest',
  wander: 'Wandering',
};

// How a cat's time here ended, by the simulator's cause.
/** @type {Record<string, (who: Life) => string>} */
const ENDINGS = {
  'Starved': who => `${who.name} has passed away. ${cap(who.she)} had gone too long without food.`,
  'Dehydration': who =>
    `${who.name} has passed away. ${cap(who.she)} had gone too long without water.`,
  'Hit by car': who => `${who.name} was hit by a car and has passed away.`,
  'Coyote': who => `${who.name} was taken by a coyote.`,
  'Taken by a fox': who => `${who.name} was taken by a fox.`,
  'Taken by a hawk or owl': who => `${who.name} was taken by a hawk or an owl.`,
  'Killed by a dog': who => `${who.name} was attacked by a dog and has passed away.`,
  'Killed by a raccoon': who => `${who.name} was attacked by a raccoon and has passed away.`,
  'Killed by a rat': who => `${who.name} was attacked by a rat and has passed away.`,
  'Killed by a tom': who => `${who.name} was killed by a tomcat.`,
  'Fight injury': who => `${who.name} has passed away from an injury in a fight.`,
  'Disease': who => `${who.name} was ill and has passed away.`,
  'Cat flu': who => `${who.name} had cat flu and has passed away.`,
  'FeLV': who => `${who.name} had feline leukemia and has passed away.`,
  'Old age': who => `${who.name} has passed away of old age.`,
  'Adopted': who => `${who.name} has found a home.`,
  'Removed': who => `${who.name} was taken away by animal control.`,
};
/**
 * @param {string} cause
 * @param {Life} who
 */
export const ending = (cause, who) =>
  (ENDINGS[cause] || (() => `${who.name} has passed away.`))(who);
/** @param {Life} who */
export const leftHungry = who => `${who.name} left to look for food somewhere else.`;
/** @param {Life} who */
export const leftChased = who => `${who.name} left after being chased off too often.`;
/** @param {Life} who */
export const leftHome = who => `${who.name} left to find a place of ${who.hers} own.`;

// Several endings on one day become one line of news.
/** @param {string[]} names */
export const manyLeft = names => `${list(names)} left to look for food somewhere else.`;

/**
 * @param {Life} who
 * @param {string} mother
 */
export const born = (who, mother) => (mother ? `Born to ${mother}.` : 'Born here.');
/** @param {Life} who */
export const arrived = who => `${who.name} turned up in the neighborhood.`;
export const wasHere = 'Was already here when the bowls went empty.';
/** @param {string} kitten */
export const lostKitten = kitten => `Lost a kitten, ${kitten}.`;
/**
 * @param {Life} who
 * @param {string} mother
 */
export const lostMother = (who, mother) => `Lost ${who.hers} mother, ${mother}.`;
/** @param {string} friend */
export const lostFriend = friend => `Lost a companion, ${friend}.`;

// Added to an event when it happens to a mother with kittens in the nest.
/**
 * @param {number} count
 * @param {Life} who
 */
export const kittensWaiting = (count, who) =>
  ` ${cap(who.she)} had ${count === 1 ? 'a kitten' : count + ' kittens'} waiting in the nest.`;
// Added when the same two cats have met this way before.
/**
 * @param {string} other
 * @param {number} count
 * @param {boolean} won
 */
export const again = (other, count, won) =>
  ` That makes ${count} ${won ? 'wins over' : 'losses to'} ${other}.`;

// Events the simulator describes. The simulator's own words are used, with
// its cat names swapped for ours, unless a line here replaces them.
// big: worth keeping in a life story. news: told even if you do not follow
// the cat.
/** @type {Record<string, EventRule>} */
export const EVENTS = {
  kit: { big: true, news: true },
  lostkits: { big: true },
  foster: { big: true },
  infant: { big: true },
  wean: { big: true, text: () => `Left the nest for the first time.` },
  movenest: { big: true },
  defend: { big: true },
  trapped: { big: true },
  trapnurse: { big: true },
  tnr: { big: true },
  vetback: { big: true },
  carhurt: { big: true },
  carx: { big: true },
  dodge: { big: true },
  raccoon: { big: true, text: () => 'Fought a raccoon at the bowl and lost.' },
  dog: { big: true },
  coyx: { big: true },
  foxoff: { big: true },
  foxesc: { big: true },
  raptor: { big: true },
  refuge: { big: true },
  ratbite: { big: true, text: () => 'Bitten by a rat.' },
  skunk: { big: true, text: () => 'Got sprayed by a skunk.' },
  uri: { big: true },
  uriok: { big: true },
  abscess: { big: true },
  felv: { big: true, text: () => 'Caught feline leukemia.' },
  fiv: { big: true, text: () => 'Caught feline immunodeficiency virus (FIV) from a bite.' },
  starve: {
    big: true,
    text: who => `Went so long without food that ${who.she} began to waste away.`,
  },
  recover: { big: true, text: () => 'Ate enough to get some strength back.' },
  move: { big: true, text: () => 'Kept going hungry and moved closer to the bowls.' },
  pushed: { big: true },
  fl: { big: true, versus: 'lost' },
  fw: { big: true, versus: 'won' },
  tomloss: { big: true, versus: 'lost' },
  tomwin: { big: true, versus: 'won' },
  ally: { big: true },
  ganged: { big: true },
};
// the simulator's words, in ours: "over a queen" is over a female in heat
/**
 * @param {string} text
 * @param {Life} who
 */
export const plainWords = (text, who) =>
  text
    .replace('over a queen', 'over a female')
    .replace(/\bits\b/g, who.hers)
    .replace(/\bit\b/g, who.her);

// What you come to think of a cat, from what you have seen it do. Each needs
// to have happened at least `times` times. Nothing here reads a cat's traits.
export const IMPRESSIONS = [
  { events: ['took'], times: 3, text: 'Often pushes others off the food' },
  { events: ['backed'], times: 3, text: 'Usually gives way at the bowl' },
  { events: ['fw', 'tomwin'], times: 3, text: 'Wins fights' },
  { events: ['fl', 'tomloss'], times: 3, text: 'Keeps losing fights' },
  { events: ['defend'], times: 3, text: 'Fierce about her kittens' },
  { events: ['ally'], times: 2, text: 'Stands up to bullies with others' },
  { events: ['groom', 'groomed'], times: 4, text: 'Grooms and is groomed by others' },
  { events: ['pile'], times: 4, text: 'Likes to sleep beside others' },
  { events: ['play', 'flop'], times: 4, text: 'Playful' },
  { events: ['carry'], times: 2, text: 'Brings food home for the kittens' },
  { events: ['leftkill'], times: 2, text: 'Hunts even when full' },
  { events: ['cross', 'nearmiss', 'dodge'], times: 6, text: 'Crosses the road a lot' },
];
export const NO_IMPRESSION = "You don't know much about this cat yet.";

// ---------- the program: people, money and the city ----------
/** @type {Trait[]} */
export const TRAITS = ['reliability', 'hardiness', 'generosity'];
// What candidates say of themselves, true or not.
export const CLAIMS = {
  reliability: '“I never miss a day.”',
  hardiness: '“A bit of rain won’t stop me.”',
  generosity: '“I know how much cats need.”',
};
// What the player can ask in an interview. Each interview asks one.
export const QUESTIONS = {
  reliability: 'missed days',
  hardiness: 'rain',
  generosity: 'food',
};
// The truth about one trait, in days out of 10 or in food. `rainKeepsHome` is
// the share of very wet days someone who hates rain stays home.
/**
 * @param {Trait} trait
 * @param {CaretakerTraits} traits
 * @param {number} rainKeepsHome
 */
export function answer(trait, traits, rainKeepsHome) {
  if (trait === 'reliability') {
    const missed = Math.round((1 - traits.reliability) * 10);
    return missed
      ? `Misses about ${missed} ${missed === 1 ? 'day' : 'days'} in 10, even when it is dry.`
      : 'Hardly ever misses a dry day.';
  }
  if (trait === 'hardiness') {
    const stays = Math.round(rainKeepsHome * (1 - traits.hardiness) * 10);
    return stays
      ? `In heavy rain, stays home about ${stays} ${stays === 1 ? 'day' : 'days'} in 10 on top of that.`
      : 'Goes out in any weather.';
  }
  const percent = Math.round(traits.generosity * 10 - 10) * 10;
  if (!percent) return 'Puts out about as much food as you would.';
  return percent > 0
    ? `Puts out about ${percent}% more food than you would, which costs more.`
    : `Puts out about ${-percent}% less food than you would, which costs less.`;
}
export const PROGRAM = {
  /** @param {string} name */
  hired: name => `${name} is the new caretaker and starts tomorrow morning.`,
  /** @param {string} name */
  letGo: name => `You let ${name} go.`,
  /** @param {string} name */
  missed: name => `${name} did not come today.`,
  /** @param {string} name */
  newCandidate: name => `${name} would like to be the caretaker.`,
  /**
   * @param {string} name
   * @param {string} truth
   */
  interviewed: (name, truth) => `You talked with ${name}. ${truth}`,
  fed: 'You filled the bowls.',
  /**
   * @param {number} amount
   * @param {boolean} soon
   */
  raised: (amount, soon) =>
    `The fundraiser brought in $${amount}.${soon ? ' People gave less so soon after the last one.' : ''}`,
  /** @param {number} amount */
  grant: amount => `The city paid its grant for the season: $${amount}.`,
  broke: 'The money has run out, and with it the food.',
  /** @param {string} reason */
  worried: reason => `The council is losing patience with you. Latest trouble: ${reason}.`,
};
// The panel where the player decides what to do.
export const PANEL = {
  first: 'Nobody is feeding the cats. What will you do first?',
  next: 'What next?',
  idle: 'You are free.',
  /** @type {Record<TaskKind, (name: string) => string>} */
  doing: {
    interview: name => `Talking with ${name}`,
    feed: () => 'Filling the bowls',
    fundraiser: () => 'Running a fundraiser',
  },
  ask: 'Takes a day. Ask about:',
  /**
   * @param {number} fed
   * @param {number} missed
   */
  record: (fed, missed) =>
    fed + missed ? `Came ${fed} of ${fed + missed} days.` : 'Starts tomorrow morning.',
};
/** @param {number} amount */
export const signed = amount => (amount < 0 ? `−${-amount}` : `+${amount}`);
/** @param {number} confidence */
export const verdict = confidence =>
  confidence >= 70
    ? 'The city is delighted with your work and asks you to stay.'
    : confidence >= 30
      ? 'The city is satisfied and keeps you on.'
      : 'The city thanks you for your work and will look for someone else.';

// Why confidence changed. Also used inside a sentence, so without a capital.
export const REASONS = {
  empty: 'the bowls were empty all day',
  thin: 'many of the cats look thin',
  fedSeason: 'a season of filled bowls',
  council: 'you asked for emergency money',
};

export const CLOSING = {
  dismissed: {
    title: 'You have been dismissed',
    text: 'The city has lost confidence in you and is looking for someone else.',
  },
  empty: { title: 'The last cat is gone', text: 'There is nobody left to feed on this street.' },
  /**
   * @param {number} count
   * @param {number} confidence
   */
  year: (count, confidence) => ({
    title: 'A year has passed',
    text: `${count === 1 ? 'One cat is' : `${count} cats are`} still here. The city's confidence in you is ${confidence} out of 100. ${verdict(confidence)}`,
  }),
};
/** @param {string} text */
export const cap = text => text[0].toUpperCase() + text.slice(1);
/** @param {string[]} names */
export function list(names) {
  if (names.length === 1) return names[0];
  if (names.length <= 3) return names.slice(0, -1).join(', ') + ' and ' + names.at(-1);
  return `${names[0]}, ${names[1]} and ${names.length - 2} others`;
}
