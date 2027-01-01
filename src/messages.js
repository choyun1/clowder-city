// @ts-check
// Every sentence the game shows about the colony is here, so the tone can be
// changed in one place. The tone for now is neutral and gentle. Report what a
// cat did, not what it felt.
//
// A "who" is { name, she, her, hers }, where she/her/hers are the right
// pronouns for that cat: she/her/her or he/him/his.

// News is a whole sentence for the history, and two to five words for the notification,
// with how it looks and its picture. News on one subject, such as the inspector, replaces
// what was said about it before.
/**
 * @param {string} text
 * @param {NewsLook} look
 * @param {Message['picture']} picture
 * @param {string} short
 * @param {string} [subject]
 * @returns {Message}
 */
const message = (text, look, picture, short, subject = short) => ({
  text,
  look,
  picture,
  short,
  subject,
});

export const PRONOUNS = {
  female: { she: 'she', her: 'her', hers: 'her' },
  male: { she: 'he', her: 'him', hers: 'his' },
};

export const OPENING = {
  title: 'The feeder quit',
  paragraphs: [
    'For years, someone on this street put food out for the neighborhood cats. Yesterday they moved away.',
    'The bowls are empty. 36 cats are still coming to them.',
    'You are the director of a small nonprofit that looks after them, under an agreement with the city. It runs on donations and a city grant each season. Three people would like to work for you. You can talk to them at the office, or fill the bowls yourself, but you can only do one thing at a time.',
  ],
  begin: 'Look around',
  seed: 'Seed',
  seedMeans:
    'It decides the street, its cats, and who applies. Type another number, from 1 to 99999, to play that street.',
  balanced: 'Balanced start',
  balancedMeans:
    'The first three applicants are equally good on the whole, in different ways. Without this, it is the luck of the draw.',
};

// What anyone can see of a cat. The ages are in years; an adult cat here is seldom over 5.
/**
 * @param {boolean} female
 * @param {boolean} kitten
 * @param {number} years
 */
export const sexAndAge = (female, kitten, years) =>
  `${female ? 'Female' : 'Male'}, ${kitten ? 'kitten' : years < 1 ? 'young' : years < 4 ? 'adult' : 'old'}`;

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
  resting: 'Resting',
  wander: 'Wandering',
};

export const WET = 'Its coat is wet';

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
// The same in a few words. Any other death is only said to be one.
/** @type {Record<string, [look: NewsLook, picture: Message['picture'], words: string]>} */
const SHORT_ENDINGS = {
  'Coyote': ['grave', 'homes', 'was taken by a coyote'],
  'Taken by a fox': ['grave', 'homes', 'was taken by a fox'],
  'Taken by a hawk or owl': ['grave', 'homes', 'taken by a hawk or owl'],
  'Killed by a tom': ['grave', 'homes', 'was killed by a tomcat'],
  'Adopted': ['good', 'homes', 'has a home'],
  'Removed': ['bad', 'gone', 'was taken by the city'],
};
/**
 * @param {string} cause
 * @param {Life} who
 */
export function endingNews(cause, who) {
  const [look, picture, words] = SHORT_ENDINGS[cause] ?? ['grave', 'homes', 'has passed away'];
  return message(ending(cause, who), look, picture, `${who.name} ${words}`);
}
/**
 * @param {string} by who did it
 * @param {string} whom the cat's name, or "her" or "him"
 */
export const buried = (by, whom) => `${by} buried ${whom}.`;
/**
 * @param {string} by
 * @param {string} name
 */
export const buriedNews = (by, name) =>
  message(buried(by, name), 'info', 'clean', `${by} buried ${name}`);
/**
 * @param {string} by who took the cat
 * @param {string} whom the cat's name, or "her" or "him"
 */
export const toVet = (by, whom) => `${by} took ${whom} to the vet.`;
/**
 * @param {string} by
 * @param {string} name
 */
export const toVetNews = (by, name) =>
  message(toVet(by, name), 'info', 'vet', `${name} is at the vet`, `vet ${name}`);
/**
 * @param {string} name
 * @param {VetTrip} trip
 */
export const fromVetNews = (name, trip) =>
  message(
    `${name} is back from the vet, ${trip === 'treat' ? 'healed' : 'neutered'} and vaccinated.`,
    'good',
    'vet',
    `${name} is ${trip === 'treat' ? 'healed' : 'neutered'}`,
    `vet ${name}`,
  );
/** @param {Life} who */
export const leftHungry = who => `${who.name} left to look for food somewhere else.`;
/** @param {Life} who */
export const leftChased = who => `${who.name} left after being chased off too often.`;
/** @param {Life} who */
export const leftHome = who => `${who.name} left to find a place of ${who.hers} own.`;

// Several endings on one day become one line of news.
/** @param {string[]} names */
export const hungryNews = names =>
  message(
    `${list(names)} left to look for food somewhere else.`,
    'bad',
    'gone',
    `${names.length === 1 ? names[0] : `${names.length} cats`} left, hungry`,
    'left hungry', // on hungry days this comes every day, and one notification is enough
  );
/** @param {Life} who */
export const chasedNews = who =>
  message(leftChased(who), 'bad', 'gone', `${who.name} left, chased off`);
/** @param {Life} who */
export const movedNews = who => message(leftHome(who), 'info', 'gone', `${who.name} moved on`);

/**
 * @param {Life} who
 * @param {string} mother
 */
export const born = (who, mother) => (mother ? `Born to ${mother}.` : 'Born here.');
/** @param {Life} who */
export const arrived = who => `${who.name} turned up in the neighborhood.`;
/** @param {Life} who */
export const arrivedNews = who => message(arrived(who), 'info', 'cats', `${who.name} turned up`);
export const settled = 'Came here from another colony, whose home was built over.';
export const wasHere = 'Already lived here when you took over.';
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
// A cat's story only holds what someone saw: you, if you follow the cat, or
// staff who were nearby. If nobody saw it, it may have been heard (`noisy`),
// and it may have left a mark that is found later (`trace`).
const NOISY = 'Could be heard in a noisy fight.';
const SCRATCHED = 'Turned up with fresh scratches.';
/** @type {Record<string, EventRule>} */
export const EVENTS = {
  kit: {
    news: true,
    known: true,
    message: ({ name }, text) => {
      if (/lost her litter/.test(text))
        return message(text, 'grave', 'homes', `${name} lost her litter`);
      const count = /litter of (\d+)/.exec(text)?.[1];
      return message(
        text,
        'good',
        'homes',
        `${name} had ${count === '1' ? '1 kitten' : count ? `${count} kittens` : 'kittens'}`,
      );
    },
  },
  lostkits: { known: true },
  tnr: {
    known: true,
    news: true,
    text: () => 'Was neutered and vaccinated, and is back.',
    message: ({ name }, text) => message(text, 'good', 'traps', `${name} is neutered`),
  },
  retrap: {
    known: true,
    news: true,
    text: () => 'Walked into a trap again and was let go.',
    message: ({ name }, text) => message(text, 'info', 'traps', `${name} trapped again, let go`),
  },
  acrel: {
    known: true,
    news: true,
    text: () => 'Was caught by animal control and let go, because of the tipped ear.',
    message: ({ name }, text) => message(text, 'good', 'traps', `${name} caught and let go`),
  },
  vetback: { known: true },
  foster: {},
  infant: {},
  wean: { text: () => `Left the nest for the first time.` },
  movenest: {},
  defend: { noisy: NOISY },
  trapped: {
    known: true,
    news: true,
    message: ({ name }, text) =>
      /waiting in the nest/.test(text)
        ? message(text, 'ask', 'traps', `${name} trapped, has kittens`)
        : message(text, 'info', 'traps', `${name} trapped`),
  },
  trapnurse: {
    known: true,
    news: true,
    text: () =>
      'Was trapped, but let go to get back to her kittens. Once they are weaned, she can be trapped again.',
    message: ({ name }, text) => message(text, 'info', 'traps', `${name} let go, has kittens`),
  },
  carhurt: { trace: () => 'Came back limping.' },
  carx: {},
  dodge: {},
  raccoon: {
    text: () => 'Fought a raccoon at the bowl and lost.',
    noisy: NOISY,
    trace: () => 'Turned up with bite marks.',
  },
  dog: { trace: () => 'Turned up with bite marks.' },
  coyx: {},
  foxoff: {},
  foxesc: {},
  raptor: {},
  refuge: {},
  ratbite: { text: () => 'Bitten by a rat.', trace: () => 'Turned up with a small bite.' },
  skunk: { text: () => 'Got sprayed by a skunk.', trace: () => 'Came back smelling of skunk.' },
  uri: { trace: () => 'Has started sneezing.' },
  uriok: {},
  abscess: { trace: who => `Has a swollen wound. Nobody saw how ${who.she} got it.` },
  felv: { text: () => 'Caught feline leukemia.' },
  fiv: { text: () => 'Caught feline immunodeficiency virus (FIV) from a bite.' },
  starve: {
    text: who => `Went so long without food that ${who.she} began to waste away.`,
    trace: () => 'Looks hungry.',
  },
  recover: { text: () => 'Ate enough to get some strength back.' },
  move: { text: () => 'Kept going hungry and moved closer to the bowls.' },
  pushed: {},
  fl: { versus: 'lost', noisy: NOISY, trace: () => SCRATCHED },
  fw: { versus: 'won', noisy: NOISY },
  tomloss: { versus: 'lost', noisy: NOISY, trace: () => SCRATCHED },
  tomwin: { versus: 'won', noisy: NOISY },
  ally: {},
  ganged: { noisy: NOISY, trace: () => SCRATCHED },
};
// Any other event of a cat that the player follows: the sentence itself, cut short on the map.
/** @param {string} text */
export const followedNews = text => message(text, 'info', 'watch', text.replace(/\.$/, ''));
// Lasting marks (scars.js), when a cat gets one. How it happened is only known if
// someone saw it, and then the line before this one tells it.
/** @type {Record<'tail' | 'ear', (who: Life, seen: boolean) => string>} */
export const NEW_SCAR = {
  tail: (who, seen) =>
    `${cap(who.hers)} tail is crooked now.${seen ? '' : ' Nobody saw how it happened.'}`,
  ear: (who, seen) =>
    `${cap(who.hers)} right ear has a new nick.${seen ? '' : ' Nobody saw how it happened.'}`,
};
/** @param {Wear} wear what can be seen, for a cat's card */
export function scarsSeen({ tail, nicks, broken }) {
  const seen = [
    ...(tail ? ['a crooked tail'] : []),
    ...(nicks ? [nicks > 1 ? 'nicks in the right ear' : 'a nick in the right ear'] : []),
    ...(broken ? ['broken whiskers'] : []),
  ];
  const last = seen.pop();
  return !last
    ? ''
    : seen.length
      ? `${seen.join(', ')}${seen.length > 1 ? ',' : ''} and ${last}`
      : last;
}
// Wounds are not shown on the map. The card tells what the last check found.
// What is known to be wrong with a cat, for a mark beside its name.
/** @param {Life} life */
export const troubleOf = ({ wound, flu }) =>
  wound
    ? { symbol: '🩹', text: WOUNDS[wound.wound] }
    : flu
      ? { symbol: '🤧', text: 'cat flu' }
      : null;
/**
 * @param {number} known
 * @param {number} all
 */
export const howMuchKnown = (known, all) => `You know ${known} of ${all} things`;
/**
 * @param {string} by who found it, or "You"
 * @param {string} name
 * @param {string} trouble
 */
export const illNews = (by, name, trouble) =>
  message(
    `${by} ${by === 'You' ? 'think' : 'thinks'} that ${name} has ${trouble}.`,
    'ask',
    'vet',
    `${name} has ${trouble}`,
    `vet ${name}`,
  );
/** @param {number} day */
export const fluFound = day => `Was sneezing on day ${day}. It looks like cat flu.`;
const WOUNDS = { open: 'an open wound', deep: 'a deep wound', infected: 'an infected wound' };
/** @param {{ day: number, wound: keyof typeof WOUNDS }} found */
export const woundFound = ({ day, wound }) => `Had ${WOUNDS[wound]} when checked on day ${day}.`;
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

// What there is to find out about a cat: for each thing, what you would say of
// a cat with little of it, some of it, and a lot of it. True, but never a number.
/** @type {Record<Fact, [string, string, string]>} */
export const FACTS = {
  people: ['Keeps away from people', 'Puts up with people', 'Likes people'],
  caution: ['Walks into anything', 'Takes some care', 'Very careful'],
  company: ['Prefers to be alone', 'Gets on with some cats', 'Likes the company of other cats'],
  temper: ['Backs down from fights', 'Fights if pushed', 'Quick to start a fight'],
  play: ['Not very playful', 'Plays now and then', 'Very playful'],
  senses: ['Misses a lot of what goes on', 'Hears and sees well', 'Notices the slightest sound'],
};
/**
 * @param {Fact} fact
 * @param {number} value 0 to 1
 */
export const describeFact = (fact, value) => FACTS[fact][Math.min(2, Math.floor(value * 3))];
// Someone on the staff, or "you", has played with a cat.
/** @param {string} name */
export const playedFirst = name => `Played with ${name}.`;
/**
 * @param {string} name
 * @param {{ she: string }} pronouns
 */
export const playedOften = (name, { she }) => `${cap(she)} ${playsOften(name)}`;
/** @param {string} name */
export const playsOften = name => `often plays with ${name} now.`;
/**
 * @param {string} cat
 * @param {string} name
 */
export const playsNews = (cat, name) =>
  message(`${cat} ${playsOften(name)}`, 'good', 'homes', `${cat} plays with ${name}`);
/** For each thing about a cat that is not known yet. */
export const UNKNOWN = 'Not known yet';

// ---------- other animals ----------
// What each kind is, and what it means for the cats. These follow the simulator's rules.
/** @type {Record<AnimalKind, { name: string, brief: string, about: string }>} */
export const ANIMALS = {
  dog: {
    name: 'Dog',
    brief: 'Chases cats',
    about:
      'Dogs sometimes get loose and wander around. They may chase cats, above all cats that run.',
  },
  raccoon: {
    name: 'Raccoon',
    brief: 'Eats from bowls and fights cats',
    about:
      'Raccoons come out at night and eat from the bowls. They fight cats that get too close, which is most dangerous for kittens. They leave when someone comes near.',
  },
  opossum: {
    name: 'Opossum',
    brief: 'Eats from bowls',
    about:
      'Opossums come out at night and eat from the bowls. They do not fight cats. They leave when someone comes near.',
  },
  skunk: {
    name: 'Skunk',
    brief: 'Eats from bowls and sprays cats',
    about:
      'Skunks come out at night and eat from the bowls. They spray cats that get too close. They leave when someone comes near.',
  },
  fox: {
    name: 'Fox',
    brief: 'Hunts at night and may take kittens',
    about:
      'Foxes come out at night to hunt mice, rats, and rabbits. They may take a kitten when no grown cat is awake nearby.',
  },
  coyote: {
    name: 'Coyote',
    brief: 'Hunts cats at night',
    about: 'Coyotes hunt at night. A cat out in the open, away from the houses, is in danger.',
  },
  rat: {
    name: 'Rat',
    brief: 'Cats hunt it, and it may bite',
    about: 'Cats hunt rats, and a grown rat may bite back.',
  },
  rabbit: {
    name: 'Rabbit',
    brief: 'Cats hunt the young ones',
    about: 'Cats can catch young rabbits. Grown rabbits nearly always get away.',
  },
  bird: {
    name: 'Bird',
    brief: 'Cats hunt it',
    about: 'Cats hunt birds on the ground. A bird that is missed flies away.',
  },
  hawk: {
    name: 'Hawk',
    brief: 'May take a kitten',
    about: 'Hawks hunt small animals by day. Now and then one takes a kitten out in the open.',
  },
  owl: {
    name: 'Owl',
    brief: 'May take a kitten',
    about: 'Owls hunt small animals at night. Now and then one takes a kitten out in the open.',
  },
};
/** @type {Record<AnimalActivity, string>} */
export const ANIMAL_ACTIVITY = {
  swoop: 'Swooping down',
  ground: 'On the ground',
  run: 'Running away',
  still: 'Sitting still',
  forage: 'Looking for food',
  home: 'On its way out',
  prowl: 'On the prowl',
  chase: 'Chasing a cat',
  rest: 'Resting',
  wander: 'Wandering',
  eat: 'Eating',
  hunt: 'Hunting',
};
export const OUT_OF_SIGHT = 'Out of sight';
export const NOT_HERE = 'Not here now';
// None of these is a cat's or a neighbor's name.
export const ANIMAL_NAMES = [
  ...['Rex', 'Rosie', 'Ranger', 'Captain', 'Lady', 'Molly', 'Tucker', 'Lefty', 'Whiskey'],
  ...['Burdock', 'Copper', 'Domino', 'Gulliver', 'Hobo', 'Fiddle', 'Drifter', 'Bracken', 'Sable'],
  ...['Rowan', 'Hazel', 'Tansy', 'Yarrow', 'Sedge', 'Teasel', 'Brindle', 'Bugle', 'Harriet'],
  ...['Major', 'Roscoe', 'Truman', 'Dolly'],
];
// How people tell one from another. The map draws all animals of a kind alike.
/** @type {Record<RegularKind, string[]>} */
export const MARKS = {
  dog: ['Wears a red collar', 'Has one ear that stands up', 'Has a gray muzzle', 'Has white paws'],
  raccoon: ['Has a notch in one ear', 'Has a short tail', 'Has a very dark mask', 'Is quite large'],
  opossum: ['Has a pale face', 'Has a kink in its tail', 'Is quite small'],
  skunk: ['Has one wide stripe', 'Has two thin stripes', 'Has a white tail'],
  fox: ['Has a white tip on its tail', 'Has very dark legs', 'Has a thin tail'],
  coyote: ['Has a gray back', 'Has a slight limp', 'Has a torn ear'],
};
/** @param {Regular} regular */
export const regularLooks = ({ kind, mark, owner }) =>
  `${ANIMALS[kind].name}. ${mark}.${owner ? ` Belongs to ${owner}.` : ''}`;
/** @param {number[]} days */
export const timesSeen = days =>
  days.length === 1 ? `Seen on day ${days[0]}.` : `Seen on ${days.length} days.`;

export const NO_ANIMALS = 'None seen yet.';
export const FIRST_SEEN = 'Was seen here for the first time.';
export const CAME_BY = 'Came by.';
export const ATE = 'Ate from a bowl.';
/** @param {string} person */
export const scaredOff = person => `Left when ${person === 'You' ? 'you' : person} came close.`;
/** @param {string[]} cats */
export const chasedCats = cats => `Chased ${list(cats)}.`;
/** @type {Record<EncounterKind, (cat: string) => string>} */
export const ENCOUNTERS = {
  fought: cat => `Fought ${cat} at the bowl.`,
  bit: cat => `Bit ${cat}, who got away.`,
  sprayed: cat => `Sprayed ${cat}.`,
  backedOff: cat => `Backed off from ${cat}.`,
  drivenOff: cat => `Was driven away from the kittens of ${cat}.`,
  killed: cat => `Attacked ${cat}, who has passed away.`,
  took: cat => `Took ${cat}.`,
};
// The simulator's events and causes of death that involve another animal.
/** @type {Record<string, [RegularKind, EncounterKind]>} */
export const MEETINGS = {
  raccoon: ['raccoon', 'fought'],
  dog: ['dog', 'bit'],
  skunk: ['skunk', 'sprayed'],
  foxoff: ['fox', 'backedOff'],
  foxesc: ['fox', 'bit'],
};
/** @type {Record<string, [RegularKind, EncounterKind]>} */
export const KILLERS = {
  'Killed by a dog': ['dog', 'killed'],
  'Killed by a raccoon': ['raccoon', 'killed'],
  'Taken by a fox': ['fox', 'took'],
  'Coyote': ['coyote', 'took'],
};

// ---------- the program: people, money, and the city ----------
/** @type {Trait[]} */
export const TRAITS = ['overlooks', 'food', 'eye', 'likes'];
/** @type {Trait[]} */
export const CLAIMED = ['overlooks', 'food', 'eye'];
// What applicants say of themselves, true or not.
/** @type {Record<Trait, string>} */
export const CLAIMS = {
  overlooks: '“I never forget a bowl.”',
  food: '“I know how much cats need.”',
  eye: '“I notice everything about cats.”',
  likes: '',
};
// What the interviews have shown about one trait. The range is rounded
// outward, so what is said always holds the truth.
/**
 * @param {Trait} trait
 * @param {Span} range overlooks in bowls out of 10, food in percent
 */
export function describeTrait(trait, [low, high]) {
  if (trait === 'overlooks') {
    const least = Math.floor(low),
      most = Math.ceil(high);
    if (least === 0 && most >= 4) return 'Hard to say how often they overlook a bowl.';
    return `Overlooks ${least === most ? most : `${least} to ${most}`} in 10 bowls.`;
  }
  if (trait === 'food') {
    const least = Math.floor(low / 10) * 10,
      most = Math.ceil(high / 10) * 10;
    if (least <= -30 && most >= 30) return 'Hard to say how much food they put out.';
    const one = (/** @type {number} */ percent) =>
      percent ? `${Math.abs(percent)}% ${percent < 0 ? 'less' : 'more'}` : 'as much';
    if (least < 0 && most > 0)
      return `Puts out between ${one(least)} and ${one(most)} food than you ask for.`;
    if (!least) return `Puts out up to ${one(most)} food than you ask for.`;
    if (!most) return `Puts out up to ${one(least)} food than you ask for.`;
    return `Puts out ${Math.min(Math.abs(least), Math.abs(most))} to ${one(least < 0 ? least : most)} food than you ask for.`;
  }
  if (trait === 'eye') {
    const [from, to] = [low, high].map(eye => Math.min(2, Math.floor(eye * 3)));
    if (from === to)
      return ['Misses a lot about cats.', 'Notices a fair amount.', 'Notices nearly everything.'][
        from
      ];
    if (to - from === 2) return 'Hard to say how much they notice.';
    return from ? 'Notices a fair amount, or more.' : 'Notices a fair amount, or less.';
  }
  if (low > 0) return 'Would rather check on cats than fill bowls.';
  if (high < 0) return 'Would rather fill bowls than check on cats.';
  return 'Hard to say which work they like best.';
}
// The two ends of the line that shows what an interview found. For overlooked bowls, the
// low end of the scale is the better one, so it is on the right.
/** @type {Record<Trait, [left: string, right: string]>} */
export const TRAIT_ENDS = {
  overlooks: ['Forgets bowls', 'Thorough'],
  food: ['Feeds less', 'Feeds more'],
  eye: ['Misses a lot', 'Sharp eye'],
  likes: ['Prefers bowls', 'Prefers cats'],
};
/** @type {Record<LenderId, string>} */
export const LENDER_NAMES = {
  fund: 'the neighborhood fund',
  bank: 'the city bank',
  quick: 'QuickCash',
};
// What a neighbor tells you is the matter, in their words.
/** @type {Record<Annoyance, string>} */
export const THEY_SAY = {
  noise: '“They yowl and fight all night.”',
  mess: '“They spray and dig, and it draws raccoons.”',
  crowd: '“There are just too many cats around my house.”',
  body: '“There was a dead cat near my house.”',
  nothing: '“They don’t bother me much.”',
};
// and what helps
/** @type {Record<Annoyance, string>} */
export const HELPS = {
  noise: 'Females in heat and fighting males make the noise. Neutering helps.',
  mess: 'Mostly males that are not neutered, and raccoons. Neutering helps, and so does guarding the bowls at night. Staff with “Clean up” on their list also clean the yard for two weeks after such a talk.',
  crowd: 'Many cats live near this house. Moving a bowl can draw them elsewhere.',
  body: 'A dead cat bothers people for as long as it lies there. Staff with “Clean up” on their list bury it. Fewer cats die where there is enough food.',
  nothing: '',
};
// the same in a few words
/** @type {Record<Annoyance, string>} */
export const HELPS_SHORT = {
  noise: 'Neutering helps',
  mess: 'Neutering, night guards, and cleaning up help',
  crowd: 'Moving a bowl away helps',
  body: 'Cleaning up and more food help',
  nothing: '',
};
export const PROGRAM = {
  /**
   * @param {string} name
   * @param {number} day
   */
  hired: (name, day) =>
    message(
      `${name} works for you from day ${day}.`,
      'good',
      'staff',
      `${name} starts on day ${day}`,
    ),
  /** @param {string} name */
  letGo: name => message(`You let ${name} go.`, 'info', 'staff', `${name} was let go`),
  /** @param {string} name */
  sick: name => message(`${name} is sick today.`, 'ask', 'staff', `${name} is sick`),
  /** @param {string} name */
  unpaid: name =>
    message(`There was no money to pay ${name} today.`, 'bad', 'money', `${name} was not paid`),
  /** @param {string} name */
  quit: name =>
    message(`${name} has not been paid for days and has quit.`, 'bad', 'staff', `${name} quit`),
  /** @param {string} name */
  newApplicant: name =>
    message(`${name} would like to work for you.`, 'info', 'staff', `${name} wants a job`),
  /** @param {number} count */
  adAnswered: count =>
    message(`${count} people answered your job ad.`, 'info', 'staff', `${count} answered your ad`),
  /** @param {string} name */
  interviewed: name =>
    message(`You finished interviewing ${name}.`, 'good', 'staff', `Interviewed ${name}`),
  fed: message('You finished filling the bowls.', 'good', 'food', 'Bowls filled'),
  watched: message('You finished checking on cats.', 'good', 'watch', 'Done checking on cats'),
  /**
   * @param {number} amount
   * @param {boolean} soon
   */
  raised: (amount, soon) =>
    message(
      `The fundraiser brought in ${dollars(amount)}.${soon ? ' People gave less so soon after the last one.' : ''}`,
      'good',
      'money',
      `Fundraiser: ${dollars(amount)}`,
    ),
  /** @param {number} amount */
  grant: amount =>
    message(
      `The city paid its grant for the season: ${dollars(amount)}.`,
      'good',
      'money',
      `City grant: ${dollars(amount)}`,
    ),
  /** @param {Loan} loan */
  repaid: ({ lender }) =>
    message(
      `The loan from ${LENDER_NAMES[lender]} is paid back.`,
      'good',
      'money',
      'Loan paid back',
      `loan ${lender}`,
    ),
  /** @param {Loan} loan */
  lateLoan: ({ lender, owed, due, missed }) =>
    message(
      missed > 1
        ? `You could not pay back ${LENDER_NAMES[lender]} again. Half of your donations and grants now go to them. If any of the ${dollars(owed)} is left on day ${due}, collectors come.`
        : `You could not pay back ${LENDER_NAMES[lender]}. You now owe ${dollars(owed)}, due on day ${due}.`,
      'bad',
      'money',
      `Loan is late: ${dollars(owed)}`,
      `loan ${lender}`,
    ),
  /**
   * @param {number} owed
   * @param {number} until
   */
  collectorsCome: (owed, until) =>
    message(
      `You are bankrupt. Collectors want ${dollars(owed)} by the end of day ${until}, and take all the money you have.`,
      'bad',
      'alert',
      `Bankrupt: pay by day ${until}`,
      'collectors',
    ),
  /** @param {number} amount */
  foodSold: amount =>
    message(
      `The collectors sold food from the storeroom for ${dollars(amount)}.`,
      'bad',
      'food',
      'Collectors sold food',
    ),
  /**
   * @param {number} houses
   * @param {number} amount
   */
  housesSold: (houses, amount) =>
    message(
      `The collectors sold ${houses === 1 ? 'a cat house' : `${houses} cat houses`} for ${dollars(amount)}.`,
      'bad',
      'neighbors',
      'Collectors sold cat houses',
    ),
  collectorsLeave: message(
    'The debt is paid and the collectors have left.',
    'good',
    'money',
    'Collectors have left',
    'collectors',
  ),
  /** @param {number} amount */
  loanCame: amount =>
    message(
      `The ${dollars(amount)} you borrowed has arrived.`,
      'info',
      'money',
      `Loan arrived: ${dollars(amount)}`,
    ),
  /** @param {Loan} loan */
  loanDue: ({ lender, owed, due, missed }) =>
    missed > 1
      ? message(
          `Collectors come if you have not paid ${LENDER_NAMES[lender]} ${dollars(owed)} by the end of day ${due}.`,
          'bad',
          'money',
          `Pay ${dollars(owed)} or collectors come`,
          `loan ${lender}`,
        )
      : message(
          `You owe ${LENDER_NAMES[lender]} ${dollars(owed)} on day ${due}.`,
          'ask',
          'money',
          `Loan due: ${dollars(owed)}`,
          `loan ${lender}`,
        ),
  bowlMoved: message(
    'A bowl was moved. Cats that live farther off have to find it again.',
    'info',
    'food',
    'Bowl moved',
  ),
  /** @param {string} name */
  closeToComplaining: name =>
    message(
      `Your neighbor ${name} is close to complaining to the city.`,
      'ask',
      'neighbors',
      `${name} is fed up`,
      `neighbor ${name}`,
    ),
  /** @param {string} name */
  complained: name =>
    message(
      `Your neighbor ${name} complained to the city about the cats.`,
      'bad',
      'neighbors',
      `${name} complained`,
      `neighbor ${name}`,
    ),
  /** @param {string} name */
  controlComing: name =>
    message(
      `Animal control is coming tomorrow morning, to ${name}’s house. They let cats go that are neutered, and take the others.`,
      'bad',
      'alert',
      'Animal control tomorrow',
    ),
  /**
   * @param {number} annoyed
   * @param {number} calm
   */
  askedNeighbors: (annoyed, calm) =>
    message(
      `The city asked your neighbors about the cats. ${annoyed} of ${annoyed + calm} ${annoyed === 1 ? 'was' : 'were'} annoyed.`,
      'ask',
      'neighbors',
      `City asked: ${annoyed} of ${annoyed + calm} annoyed`,
    ),
  /** @param {Resident} resident */
  talked: ({ name, reason }) =>
    message(
      `You talked with ${name}. ${THEY_SAY[reason ?? 'nothing']}`,
      'good',
      'talk',
      `Talked with ${name}`,
      `neighbor ${name}`,
    ),
  /** @param {number} homes */
  adoptionDay: homes =>
    homes
      ? message(
          `${homes === 1 ? 'One cat' : `${homes} cats`} found a home on the adoption day.`,
          'good',
          'homes',
          `${homes} ${homes === 1 ? 'cat' : 'cats'} found a home`,
        )
      : message(
          'The adoption day is over. No cat found a home this time.',
          'info',
          'homes',
          'No homes found',
        ),
  trapped: message('You finished trapping.', 'good', 'traps', 'Done trapping'),
  /**
   * @param {number} id
   * @param {number} times
   * @param {boolean} few whether few cats came near it the last time
   */
  trapEmpty: (id, times, few) =>
    message(
      `Trap ${id} has caught nothing ${times} times in a row.${few ? ' Few cats come there.' : ''}`,
      'ask',
      'traps',
      `Trap ${id} empty ${times} times`,
      `trap ${id}`,
    ),
  /**
   * @param {number} id
   * @param {number} days
   */
  trapShut: (id, days) =>
    message(
      `Nobody has opened trap ${id} for ${days} days.`,
      'ask',
      'traps',
      `Trap ${id} shut for ${days} days`,
      `trap ${id}`,
    ),
  // the same two for several at once, so that a player with many traps hears each once
  /** @param {number} traps */
  trapsEmpty: traps =>
    message(
      `${traps === 1 ? '1 trap has' : `${traps} traps have`} caught nothing for some days.`,
      'ask',
      'traps',
      `${traps === 1 ? '1 trap' : `${traps} traps`} empty for days`,
      'traps empty',
    ),
  /** @param {number} traps */
  trapsShut: traps =>
    message(
      `Nobody has opened ${traps} of your traps for some days.`,
      'ask',
      'traps',
      `${traps} traps shut for days`,
      'traps shut',
    ),
  outOfFood: message('The storeroom is out of food.', 'bad', 'food', 'Out of food', 'food'),
  /** @param {number} days */
  lowFood: days =>
    message(
      `Food is running low: ${days < 1 ? 'not enough for tomorrow' : `about ${days} ${days === 1 ? 'day' : 'days'} left`}.`,
      'ask',
      'food',
      'Food is low',
      'food',
    ),
  /** @param {number} bags */
  delivered: bags =>
    message(
      `${bags === 1 ? 'A bag' : `${bags} bags`} of food arrived.`,
      'info',
      'food',
      'Food arrived',
      'food',
    ),
  /** @param {string} reason */
  worried: reason =>
    message(
      `The council is losing patience with you. Latest trouble: ${reason}.`,
      'bad',
      'city',
      'City is losing patience',
    ),
  /**
   * @param {Warning} warning
   * @param {WarningRules} rules
   */
  warned: (warning, rules) =>
    message(
      `The council has had enough. ${LAST_WARNING.happened(warning)} ${LAST_WARNING.asks(warning, rules)}`,
      'bad',
      'city',
      `Last warning, until day ${warning.until}`,
      'warning',
    ),
  warningPassed: message(
    'You did what the council asked. It will give you another chance.',
    'good',
    'city',
    'The council is satisfied',
    'warning',
  ),
  warningFailed: message(
    'You did not do what the council asked. It will decide about you at the end of the year.',
    'bad',
    'city',
    'The council is not satisfied',
    'warning',
  ),
  /** @param {number} count */
  catsSettled: count =>
    message(
      `${cap(inWords(count))} cats from another colony have arrived.`,
      'info',
      'cats',
      `${cap(inWords(count))} new cats are here`,
    ),
  /** @param {string} name */
  tookOffer: name =>
    message(`${name} has left for another job.`, 'bad', 'staff', `${name} has left`),
  petition: message(
    'Neighbors are collecting signatures against the cats. For now, everyone complains sooner.',
    'bad',
    'neighbors',
    'A petition goes around',
    'petition',
  ),
  petitionOver: message(
    'The petition is over. Your neighbors are as patient as before.',
    'good',
    'neighbors',
    'The petition is over',
    'petition',
  ),
  metNeighbors: message(
    'You held a street meeting. Everyone is a little less annoyed.',
    'good',
    'talk',
    'The street meeting went well',
    'petition',
  ),
  frost: message(
    'A hard frost has begun. Cats without a warm place need much more food.',
    'bad',
    'alert',
    'A hard frost has begun',
    'frost',
  ),
  frostOver: message(
    'The hard frost is over. Any winter boxes have gone back.',
    'good',
    'homes',
    'The hard frost is over',
    'frost',
  ),
  /** @param {number} day */
  inspectorComing: day =>
    message(
      `The city is sending an inspector on day ${day}.`,
      'ask',
      'city',
      `Inspector on day ${day}`,
      'inspector',
    ),
  inspectorHere: message(
    'The inspector is here today, waiting for you to show them round.',
    'ask',
    'city',
    'Inspector is here',
    'inspector',
  ),
  inspectorIgnored: message(
    'The inspector left. Nobody had time for them.',
    'bad',
    'city',
    'Nobody met the inspector',
    'inspector',
  ),
  inspectorPleased: message(
    'The inspector was pleased with what they saw.',
    'good',
    'city',
    'Inspector is pleased',
    'inspector',
  ),
  inspectorDispleased: message(
    'The inspector was not happy with what they saw.',
    'bad',
    'city',
    'Inspector is not happy',
    'inspector',
  ),
  /** @param {PlanId} id */
  planDone: id =>
    message(
      `Plan finished: ${PLANS_TEXT.plans[id].name.toLowerCase()}. ${PLANS_TEXT.plans[id].does}.`,
      // it waits for the player where there is something to buy
      id === 'houses' ? 'ask' : 'good',
      id === 'vet' ? 'vet' : id === 'houses' ? 'neighbors' : 'help',
      id === 'houses' ? 'You can buy cat houses' : `${PLANS_TEXT.plans[id].name}: ready`,
      `plan ${id}`,
    ),
};
// The tree of plans. Words on the cards stay very short; the symbols are stand-ins.
export const PLANS_TEXT = {
  title: 'Plans',
  /** @type {Record<BranchId, string>} */
  branches: { care: 'Care', street: 'Street', city: 'City', supporters: 'Supporters' },
  /** @type {Record<PlanId, { symbol: string, name: string, does: string }>} */
  plans: {
    vet: { symbol: '🩺', name: 'Vet partner', does: 'Vet at half price, and neuter without traps' },
    foster: { symbol: '🍼', name: 'Foster homes', does: 'Kittens grow up safe' },
    houses: { symbol: '🏠', name: 'Cat houses', does: 'Dry, warm, safe beds' },
    lights: { symbol: '💡', name: 'Night lights', does: 'Scare off night animals' },
    permit: { symbol: '📜', name: 'Feeding permit', does: 'Complaints −3, empty days −4' },
    returns: { symbol: '🤝', name: 'Return deal', does: 'Animal control returns cats' },
    records: { symbol: '📒', name: 'Cat records', does: 'Learn cats 2× faster' },
    sponsors: { symbol: '💌', name: 'Sponsors', does: 'Known cats earn money' },
  },
  /** @type {Record<BranchId, { symbol: string, name: string }>} what a second year would bring */
  later: {
    care: { symbol: '🙋', name: 'Volunteers' },
    street: { symbol: '🌳', name: 'Cat garden' },
    city: { symbol: '🚸', name: 'Slow street' },
    supporters: { symbol: '☕', name: 'Cat cafe' },
  },
  year2: 'Year 2',
  soon: 'Soon',
  start: 'Start',
  goOn: 'Go on',
  who: 'Who works on it?',
  you: 'You',
  nobody: 'It waits until someone does',
  /** @param {number} share */
  speed: share => `Speed ${Math.round(share * 100)}%`,
  lessEach: 'Each one adds less.',
  choose: 'Pick a plan',
  /** @param {number} days */
  left: days => `${days} ${days === 1 ? 'day' : 'days'}`,
  see: 'Show',
};
// Sending a cat to the vet.
export const VET = {
  /** @type {Record<VetTrip, string>} */
  send: { treat: 'Heal at the vet', neuter: 'Neuter at the vet' },
  /** @type {Record<VetTrip, string>} how long the cat is away */
  away: { treat: '2 days', neuter: '1 day' },
  noKittens: 'No more kittens',
  /** @param {string | null} trouble */
  heals: trouble => (trouble ? `Heals ${trouble}` : 'Looks well'),
  waiting: 'Waiting for staff',
  /** @param {string} price */
  now: price => `Vet, ${price}`, // on a notification
  callOff: 'Call off the vet',
  /** @type {Record<string, string>} */
  refused: {
    plan: 'needs a vet partner',
    away: 'not here now',
    young: 'too young',
    neutered: 'neutered already',
    nursing: 'has kittens to nurse',
    trust: 'does not trust your staff yet',
    money: 'not enough money',
  },
  trusts: 'Trusts your staff',
};
// Cat houses on the map.
export const HOUSES = {
  title: 'Cat houses',
  one: 'Cat house',
  // what a cat inside gets out of it
  gives: [
    ['🌧️', 'Dry in the rain'],
    ['❄️', 'Warm in the cold'],
    ['🛡️', 'Safe from predators'],
    ['🐈', 'Room for about 5'],
  ],
  place: 'Click where the cat house should go. Cats gather there.',
  ground: 'It does not fit there. Pick an open, dry spot.',
  /** @param {string} price */
  buy: price => `Buy · ${price}`,
  refused: { plan: 'Not yet', full: 'No more', money: 'Not enough money' },
  /** @param {number} cats */
  inside: cats => (cats === 0 ? 'Empty now' : cats === 1 ? '1 cat inside' : `${cats} cats inside`),
};
// The panels where the player decides what to do.
export const PANEL = {
  idle: 'You are free',
  stop: {
    keeps: 'keeps the work done',
    fades: 'keeps the work for a day',
    loses: 'loses the time spent',
  },
  // what the player does outside their hours; `hour` is when their next day begins
  /** @param {number} hour */
  off: hour => `Off until ${shortTime(hour)}`,
  callOff: 'Call it off',
  // when a task ends or could begin
  /** @param {number} count */
  hours: count => `${Math.ceil(count - 1e-6)} ${Math.ceil(count - 1e-6) === 1 ? 'hour' : 'hours'}`,
  /** @param {number} hour */
  until: hour => `until ${shortTime(hour)}`,
  /**
   * @param {number} hour
   * @param {boolean} tomorrow
   */
  from: (hour, tomorrow) => `from ${shortTime(hour)}${tomorrow ? ' tomorrow' : ''}`,
  left: 'left',
  fading: 'losing progress',
  stripes: 'The truth is somewhere in the stripes.', // under what an interview showed
  /** @type {Record<TaskKind, (name: string) => string>} */
  doing: {
    interview: name => `Interviewing ${name}`,
    feed: () => 'Filling the bowls',
    watch: () => 'Checking on cats',
    fundraiser: () => 'Running a fundraiser',
    inspector: () => 'Showing the inspector round',
    trap: () => 'Trapping cats',
    adoption: () => 'Holding an adoption day',
    talk: name => `Talking with ${name}`,
    help: () => 'Working on the plan',
    meeting: () => 'Holding a street meeting',
  },
  noStaff: 'Nobody works for you yet.',
  noCats: 'None right now.',
  noWorkYet: 'They have not worked for you yet.',
  noApplicants: 'Nobody right now.',
  ad: 'Place a job ad',
  /** @param {number} count */
  answering: count => `${count} people will come tomorrow`,
  /** @param {number} count */
  waiting: count => `${count === 1 ? 'person asks' : 'people ask'} for a job`,
  noMoneyYet: 'Nothing yet.',
  nothingNoticed: 'Nothing yet.',
  confidence: 'The city’s confidence in you',
  /** @type {Record<Job, string>} */
  jobs: {
    feed: 'Fill the bowls',
    watch: 'Check on cats',
    guard: 'Guard the bowls at night',
    trap: 'Trap cats',
    clean: 'Clean up',
    plan: 'Work on plans',
  },
  jobsTitle: 'Does these jobs',
  notJobs: 'Does not do these',
  noJobs: 'Drag a job here',
  allJobs: 'Drag a job here',
  soFar: 'Their work so far',
  workHours: 'Work hours',
  dayOff: 'Day off',
  weekdays: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'],
  lastDays: 'Their last days',
  today: 'Today',
  /**
   * What someone did on a day, from the jobs they finished.
   * @param {WorkDay} workDay
   */
  workDay({ away, overlooked, feed, watch, play, guard, trap, bury, yards, plan }) {
    if (away)
      return { dayOff: 'Day off.', sick: 'Was sick.', unpaid: 'Was waiting to be paid.' }[away];
    const count = (/** @type {number} */ number, /** @type {string} */ word) =>
        `${number} ${word}${number === 1 ? '' : 's'}`,
      done = [
        feed && `filled ${count(feed, 'bowl')}`,
        overlooked && `overlooked ${feed ? overlooked : count(overlooked, 'bowl')}`,
        watch && `checked on ${count(watch, 'cat')}`,
        play && `played with cats ${play === 1 ? 'once' : `${play} times`}`,
        guard && `guarded bowls for ${count(guard, 'hour')}`,
        trap && `opened ${count(trap, 'trap')}`,
        bury && `buried ${count(bury, 'cat')}`,
        yards && `cleaned ${count(yards, 'yard')}`,
        plan && `worked on plans for ${count(plan, 'hour')}`,
      ].filter(Boolean),
      last = done.pop();
    if (!last) return 'Came, but finished nothing.';
    return `${cap(done.length ? `${done.join(', ')}${done.length > 1 ? ',' : ''} and ${last}` : String(last))}.`;
  },
  /**
   * What their work has shown so far.
   * @param {WorkDay[]} history
   */
  shown(history) {
    const total = (/** @type {'feed' | 'overlooked'} */ what) =>
        history.reduce((sum, day) => sum + day[what], 0),
      due = total('feed') + total('overlooked'),
      bowls = due ? `Overlooked ${total('overlooked')} of ${due} bowls.` : '',
      fed = history.filter(({ feed }) => feed),
      percent =
        Math.round(
          (fed.reduce((sum, { portion }) => sum + portion - 1, 0) / (fed.length || 1)) * 20,
        ) * 5,
      food =
        fed.length < 5
          ? ''
          : `Food put out: ${percent ? `about ${Math.abs(percent)}% ${percent < 0 ? 'less' : 'more'} than` : 'about as much as'} you asked for.`;
    return [bowls, food].filter(Boolean);
  },
  /**
   * @param {number} came
   * @param {number} sick
   * @param {number} startsDay
   */
  record: (came, sick, startsDay) =>
    came + sick
      ? `Worked ${came} day${came === 1 ? '' : 's'}${sick ? ` and was sick for ${sick}` : ''}.`
      : `Starts on day ${startsDay}.`,
  foodOut: 'Put in the bowls',
  foodStolen: 'Eaten by wild animals',
  foodCats: 'Cats counted',
  /** @param {number} days */
  strings: days => `Hiring takes a day longer for ${days} days`,
  /** @param {number} day */
  approval: day => `The city approves each hire until day ${day}`,
};
/** @type {Record<Exclude<TrapState['kind'], 'wait' | 'off' | 'dayOff' | 'sick' | 'unpaid'>, string>} */
const TRAP_SIGNS = {
  open: 'Open',
  caught: 'Cat inside!',
  neutered: 'Caught a cat today',
  before: 'Let go: already neutered',
  nursing: 'Let go: nursing kittens',
  few: 'Empty: few cats here',
  shy: 'Empty: no cat went in',
  nobody: 'Nobody to open it',
  money: 'No money to neuter a cat',
};
// What the player reads about the street: traps, bowls, and neighbors.
export const STREET = {
  /** @param {number} seed */
  seed: seed => `Seed ${seed}.`,
  // in the window, and for a moment on the map
  /** @param {TrapState} state */
  trapSign(state) {
    if (!('who' in state)) return TRAP_SIGNS[state.kind];
    const { kind, who } = state;
    if (!who) return 'Waiting for you';
    if (kind === 'dayOff') return `${who.name} has the day off`;
    if (kind === 'sick') return `${who.name} is sick today`;
    if (kind === 'unpaid') return `${who.name} is waiting to be paid`;
    return kind === 'off' ? `${who.name} starts at ${clock(who.from)}` : `Waiting for ${who.name}`;
  },
  // how good the spot under the pointer is
  spots: {
    good: 'Good spot, by a bowl.',
    fair: 'Fair spot. Closer to a bowl is better.',
    poor: 'Poor spot. Few cats come here.',
  },
  /**
   * @param {number} count
   * @param {number} price
   */
  neutered: (count, price) => `${count} neutered, ${dollars(price)} each`,
  /** @param {number} owned */
  noTrapsOut: owned => (owned ? 'Place a trap first.' : 'Buy a trap first.'),
  buyTrap: 'Buy a trap',
  cannotBuyTrap: 'You cannot buy a trap right now.',
  placeTrap: 'Click where the trap should go.',
  buyBowl: 'Buy a bowl',
  /**
   * @param {number} bowls
   * @param {number} cats as many as the staff think there are
   */
  bowlsFor: (bowls, cats) => `${bowls} bowls for about ${cats} cats`,
  placeNewBowl: 'Click where the new bowl should go. Shaded areas are close to a house.',
  near: 'That is too close to another bowl.',
  cannotBuy: 'You cannot buy a bowl right now.',
  pickBowl: 'Click the bowl to move.',
  placeBowl:
    'Click where the bowl should go, inside the circle. Shaded areas are close to a house.',
  far: 'That is too far. Pick a spot inside the circle.',
  ground: 'Pick a spot on dry ground, off the road and outside buildings.',
  noBowl: 'There is no bowl there.',
  stop: 'Esc to stop',
  bowlWaiting: 'Moves at the next filling',
  /** @param {number} days */
  bowlWait: days => `Again in ${days} ${days === 1 ? 'day' : 'days'}`,
  /** @param {number} calm */
  calm: calm => `${calm === 1 ? '1 neighbor is' : `${calm} neighbors are`} calm.`,
  annoyed: 'Annoyed',
  close: 'Close to complaining',
  isCalm: 'Calm',
  /** @param {number} day */
  said: day => `On day ${day} they said:`,
  /** @param {number} day */
  yard: day => `Staff clean this yard until day ${day}`,
  notAsked: 'Talk to find out why',
};
// What the player reads about finding homes.
export const HOMES_TEXT = {
  title: 'Find homes',
  none: 'No cat is listed',
  notKnown: 'Not known with people',
  /** @param {number} days */
  wait: days => `Next one in ${days} ${days === 1 ? 'day' : 'days'}`,
  /** @type {Record<'young' | 'nursing' | 'full', string>} */
  refused: {
    young: 'too young to leave its mother',
    nursing: 'has kittens to nurse',
    full: 'the list is full',
  },
};
// The clinic's word about a kitten that was caught.
/** @param {Pronouns} who */
export const friendly = ({ she }) =>
  ` ${cap(she)} was friendly at the clinic, and might do well in a home.`;
// What a new family writes. Only what they could see, and nothing about how it feels.
// `fits` picks those that suit what the cat is like.
/** @type {{ fits?: (character: Record<Fact, number>) => boolean, text: (who: Life) => string }[]} */
export const LETTERS = [
  { text: ({ name }) => `${name} sleeps on the windowsill.` },
  { text: ({ name, hers }) => `${name} has a chair of ${hers} own now.` },
  { text: ({ name, she }) => `${name} waits by the kitchen door, and ${she} is always on time.` },
  { text: ({ name }) => `${name} watches the birds from the back door.` },
  {
    fits: ({ people }) => people > 2 / 3,
    text: ({ name }) => `${name} follows them from room to room.`,
  },
  {
    fits: ({ people }) => people < 1 / 3,
    text: ({ name, she }) => `${name} lives under the bed, and ${she} comes out at night to eat.`,
  },
  {
    fits: ({ play }) => play > 2 / 3,
    text: ({ name }) => `${name} has carried off three socks.`,
  },
  {
    fits: ({ company }) => company > 2 / 3,
    text: ({ name }) => `${name} sleeps beside their old cat.`,
  },
];
/** @param {string} text */
export const letterStory = text => `A letter came. ${text}`;
/**
 * @param {string} name
 * @param {string} text
 */
export const letterNews = (name, text) =>
  message(`A letter came about ${name}. ${text}`, 'good', 'homes', `Letter about ${name}`);
// What the player reads about borrowing.
export const LOANS = {
  title: 'Borrow money',
  /** @param {Lender} lender */
  terms: ({ days, fee, wait }) =>
    `${days} days, +${Math.round(fee * 100)}%, ${wait === 0 ? 'at once' : wait === 1 ? 'tomorrow' : `in ${wait} days`}`,
  /** @type {Record<string, (lender: Lender) => string>} */
  refused: {
    collectors: () => 'Not while collectors are here',
    open: () => 'You have a loan here',
    year: () => 'Too late in the year',
    confidence: ({ confidence }) => `Needs ${confidence} confidence`,
    other: () => 'Only without other loans',
  },
  /**
   * @param {number} owed
   * @param {number} until
   */
  collectors: (owed, until) => `Pay ${dollars(owed)} by the end of day ${until}`,
  /** @param {Loan} loan */
  status: ({ owed, due, coming, comes, missed }) =>
    `${dollars(owed)} ${missed > 1 ? `left, collectors after day ${due}` : `due on day ${due}`}${coming ? `, arrives on day ${comes}` : ''}`,
};
// The same in a few words, for the list beside the map.
/**
 * @param {Employee} employee
 * @param {Attendance} attendance
 * @param {string} catName
 */
export function staffShort({ doing, from }, attendance, catName) {
  if (attendance === 'dayOff') return 'Has the day off';
  if (attendance === 'sick') return 'Sick today';
  if (attendance === 'unpaid') return 'Waiting to be paid';
  if (attendance === 'off') return `Starts at ${clock(from)}`;
  return doing ? jobNow(doing, catName) : 'Nothing to do';
}
/**
 * @param {Doing} doing
 * @param {string} catName
 */
const jobNow = (doing, catName) =>
  ({
    feed: 'Filling a bowl',
    watch: `${doing.vet ? 'Fetching' : doing.play ? 'Playing with' : 'Checking on'} ${catName}${doing.vet ? ' for the vet' : ''}`,
    guard: 'Guarding a bowl',
    trap: doing.opens ? 'Going to open a trap' : 'Waiting near the traps',
    clean: doing.yard ? `Cleaning ${doing.yard.name}’s yard` : 'Going to bury a cat',
    plan: 'Working on the plan',
  })[doing.job];
// the time to 10 minutes, as in "2:40 pm"
/** @param {number} hour 0 to 24 */
export function time(hour) {
  const minutes = Math.floor(hour * 6 + 1e-6) * 10,
    whole = Math.floor(minutes / 60) % 24;
  return `${whole % 12 || 12}:${String(minutes % 60).padStart(2, '0')} ${whole < 12 ? 'am' : 'pm'}`;
}
// The same in as few letters as possible: "noon", "8 am", or "9:20 am".
/** @param {number} hour */
function shortTime(hour) {
  const text = time(hour);
  return text === '12:00 pm' ? 'noon' : text.replace(':00', '');
}
// Whether a staff member is at work, what they are doing, and why if it is not
// their first job.
/**
 * @param {Employee} employee
 * @param {Attendance} attendance
 * @param {string} catName
 */
export function staffDoing({ doing, since, from }, attendance, catName) {
  if (attendance === 'dayOff') return 'Not at work. They have the day off.';
  if (attendance === 'sick') return 'Not at work. They are sick today.';
  if (attendance === 'unpaid') return 'Not at work. They are waiting to be paid.';
  if (attendance === 'off') return `Not at work. Starts at ${clock(from)}.`;
  const here = `At work since ${clock(since)}.`;
  if (!doing) return `${here} Nothing to do right now.`;
  const what = jobNow(doing, catName),
    why = {
      near: ', because it was close by',
      likes: ', because they like it better',
      nothing: '',
    };
  return `${here} ${what}${doing.why ? why[doing.why] : ''}.`;
}
/** @param {number} hour 0 to 24 */
export const clock = hour => `${hour % 12 || 12} ${hour % 24 < 12 ? 'am' : 'pm'}`;
/** @param {number} amount */
export const signed = amount => (amount < 0 ? `−${-amount}` : `+${amount}`);
/** @param {number} confidence */
export const verdict = confidence =>
  confidence >= 70
    ? 'The city is delighted with your work and renews the agreement.'
    : confidence >= 30
      ? 'The city is satisfied and renews the agreement.'
      : 'The city thanks you for your work and will not renew the agreement.';

// Why confidence changed. Also used inside a sentence, so without a capital.
export const REASONS = {
  empty: 'the bowls were empty all day',
  thin: 'many of the cats look thin',
  fedSeason: 'a season of filled bowls',
  /** @param {string} name */
  complaint: name => `${name} complained about the cats`,
  /** @param {number} cats */
  catsTaken: cats => `animal control took ${cats === 1 ? 'a cat' : `${cats} cats`}`,
  /** @param {number} cats */
  neutered: cats => `${cats} cats have been neutered`,
  /** @param {number} homes */
  homes: homes => `${homes === 1 ? 'a cat' : `${homes} cats`} found a home`,
  quietSeason: 'a season without complaints',
  askedNeighbors: 'what the neighbors told the city',
  council: 'you asked for emergency money',
  lateLoan: 'you did not pay back a loan in time',
  bankrupt: 'the nonprofit went bankrupt',
  debt: 'you still owed money when the year ended',
  inspectorIgnored: 'nobody met the inspector',
  inspectorPleased: 'a good inspection',
  inspectorDispleased: 'a poor inspection',
  warningPassed: 'you did what the council asked',
  /** @param {number} cats */
  tookAll: cats => `you took in ${inWords(cats)} cats for the city`,
  /** @param {number} cats */
  tookHalf: cats => `you took in ${inWords(cats)} cats for the city`,
  tookNone: 'you turned away the cats of another colony',
};
// The same in a word or two, for the sums at the end of a game.
/** @type {Record<Cause, string>} */
export const SUMS = {
  empty: 'empty bowls',
  thin: 'thin cats',
  fedSeason: 'filled bowls',
  complaint: 'complaints',
  catsTaken: 'cats taken away',
  neutered: 'neutering',
  homes: 'homes found',
  quietSeason: 'quiet seasons',
  askedNeighbors: 'what neighbors said',
  council: 'emergency money',
  lateLoan: 'late loans',
  bankrupt: 'bankruptcy',
  debt: 'debt at the end',
  inspectorIgnored: 'missed inspections',
  inspectorPleased: 'good inspections',
  inspectorDispleased: 'poor inspections',
  warningPassed: 'the last warning',
  tookAll: 'cats taken in',
  tookHalf: 'cats taken in',
  tookNone: 'cats turned away',
};

// ---------- the last warning ----------
const NUMBERS = [
  'no',
  'one',
  'two',
  'three',
  'four',
  'five',
  'six',
  'seven',
  'eight',
  'nine',
  'ten',
];
/** @param {number} count */
const inWords = count => NUMBERS[count] ?? String(count);
/** @param {number} times */
const howOften = times =>
  times === 1 ? 'once' : times === 2 ? 'twice' : `${inWords(times)} times`;
/** @typedef {typeof import('./last-warning.js').WARNING} WarningRules */
/** @typedef {typeof import('./events.js').EVENTS} EventRules */
/** @type {Partial<Record<Cause, (count: number) => string>>} */
const TROUBLE = {
  complaint: count =>
    count === 1 ? 'a neighbor complained' : `neighbors complained ${howOften(count)}`,
  catsTaken: count => `animal control took ${count === 1 ? 'a cat' : `${inWords(count)} cats`}`,
  askedNeighbors: () => 'several neighbors told the city that they are annoyed',
  empty: count =>
    `the bowls were empty ${count === 1 ? 'for a whole day' : `on ${inWords(count)} days`}`,
  thin: () => 'many of the cats looked thin',
  inspectorDispleased: () => 'an inspection went badly',
  lateLoan: count =>
    count === 1
      ? 'a loan was not paid back in time'
      : `loans were not paid back in time ${howOften(count)}`,
};
export const LAST_WARNING = {
  title: 'A last warning',
  enough: 'The council has had enough.',
  // what it is about, in the last two weeks
  /** @param {Warning} warning */
  happened: ({ counts }) => {
    const said = Object.entries(TROUBLE).flatMap(([cause, words]) => {
      const count = counts[/** @type {Cause} */ (cause)];
      return count ? [words(count)] : [];
    });
    // they are whole clauses, so two of them need a comma as well
    return `${cap(said.length === 2 ? said.join(', and ') : list(said))}.`;
  },
  /**
   * @param {Warning} warning
   * @param {WarningRules} rules
   */
  asks: ({ need, until, firstDay }, { fedDays, quietDays }) =>
    ({
      food: `Keep the cats fed on ${inWords(fedDays)} of the next ${inWords(until - firstDay + 1)} days. At the end of day ${until}, no more than a third of them may look thin.`,
      neighbors: `At the end of day ${until}, nobody on this street may be close to complaining, and nobody may have complained for ${inWords(quietDays)} days.`,
      loans: `At the end of day ${until}, no loan may be overdue.`,
    })[need],
  /**
   * @param {Warning} warning
   * @param {WarningRules} rules
   */
  stakes: ({ dismisses }, { passed }) =>
    `If you do it, you gain ${passed} confidence. If not, ${dismisses ? 'you are dismissed' : 'the council decides about you at the end of the year'}.`,
  /** @type {Record<WarningNeed, string>} the window that helps */
  begin: { food: 'See the food', neighbors: 'See the neighbors', loans: 'See the loans' },
  /** @param {number} days */
  left: days => (days === 1 ? 'The last day' : `${days} days left`),
  /**
   * @param {number} fed days
   * @param {number} needed days
   */
  fed: (fed, needed) => `Fed on ${fed} of ${needed} days`,
  /** @param {boolean} many */
  thin: many => (many ? 'Too many cats look thin' : 'Few cats look thin'),
  /** @param {number} count */
  close: count => (count ? `${count} close to complaining` : 'Nobody is close to complaining'),
  /** @param {number} days since the latest complaint */
  quiet: days =>
    days === Infinity
      ? 'No complaints so far'
      : days
        ? `Last complaint ${days === 1 ? 'yesterday' : `${days} days ago`}`
        : 'Somebody complained today',
  /** @param {number} count */
  overdue: count => (count ? `${count} overdue` : 'Nothing is overdue'),
  noMoney: 'No emergency money during a warning',
};

// ---------- events ----------
/** @param {YearEvent} event */
const nameOfOne = ({ employee }) => employee?.name ?? '';
/** @param {EventChoice} choice */
const isYes = choice => choice === 'all' || choice === 'half';
export const YEAR_EVENTS = {
  /** @type {Record<EventKind, string>} */
  titles: {
    cats: 'Ten cats need a street',
    offer: 'Another offer',
    petition: 'A petition',
    frost: 'A hard frost',
  },
  // what the card says when the player hears of it
  /**
   * @param {YearEvent} event
   * @param {EventRules} rules
   */
  tells: (event, { offer }) =>
    ({
      cats: `A building site is closing in on another colony, and every plan to keep its ten cats there has failed. The city asks you to take them. They would arrive on day ${event.starts}, and none of them is neutered.`,
      offer: `${nameOfOne(event)} has been offered $${offer.raise} an hour more somewhere else, from day ${event.starts}.`,
      petition: `Some of your neighbors are going to collect signatures against the cats. From day ${event.starts} to day ${event.ends}, everyone complains sooner.`,
      frost: `The coldest days of the year are coming, from day ${event.starts} to day ${event.ends}. Cats without a warm place will need much more food.`,
    })[event.kind],
  // The same as news, for the history.
  /** @param {YearEvent} event */
  heard: event => {
    const { kind, starts } = event,
      about = { cats: 'event cats', offer: 'event offer', petition: 'petition', frost: 'frost' }[
        kind
      ];
    return {
      cats: message(
        'The city asks you to take in ten cats from another colony.',
        'ask',
        'cats',
        'The city asks about ten cats',
        about,
      ),
      offer: message(
        `${nameOfOne(event)} has an offer from somewhere else.`,
        'ask',
        'staff',
        `${nameOfOne(event)} has another offer`,
        about,
      ),
      petition: message(
        `Your neighbors start a petition on day ${starts}.`,
        'ask',
        'neighbors',
        `Petition from day ${starts}`,
        about,
      ),
      frost: message(
        `A hard frost begins on day ${starts}.`,
        'ask',
        'alert',
        `Hard frost from day ${starts}`,
        about,
      ),
    }[kind];
  },
  // what the player can choose: a few words, and what it means
  /**
   * @param {YearEvent} event
   * @param {EventRules} rules
   * @param {{ all: string, half: string, none: string, matching: string, meeting: string }} worth
   * @returns {[choice: EventChoice, label: string, means: string][]}
   */
  choices: (event, { frost }, worth) => {
    /** @type {Record<EventKind, [EventChoice, string, string][]>} */
    const all = {
      cats: [
        ['all', 'Take all ten', worth.all],
        ['half', 'Take five', worth.half],
        ['none', 'Say no', worth.none],
      ],
      offer: [
        ['match', 'Match it', `About ${worth.matching} until the year ends`],
        ['letGo', 'Let them go', `They leave on day ${event.starts}`],
      ],
      petition: [
        [
          'meeting',
          'Hold a street meeting',
          `${worth.meeting} of your time. Everyone is a third less annoyed`,
        ],
        ['talk', 'Talk to them one by one', 'As you do now'],
      ],
      frost: [
        [
          'boxes',
          `Borrow ${inWords(frost.boxes)} winter boxes`,
          `${dollars(frost.boxesPrice)}. You place them, and they go back afterward`,
        ],
        ['without', 'Do without', 'More food, cat houses, or bowls may help'],
      ],
    };
    return all[event.kind];
  },
  // what is going on or coming, in the window for your day
  /** @param {YearEvent} event */
  now: event => {
    const { kind, choice, starts, ends } = event;
    if (kind === 'cats')
      return choice && isYes(choice)
        ? `${choice === 'all' ? 'Ten' : 'Five'} cats arrive on day ${starts}`
        : '';
    if (kind === 'offer')
      return choice === 'letGo' ? `${nameOfOne(event)} leaves on day ${starts}` : '';
    return `${kind === 'frost' ? 'Hard frost' : 'Petition'}, day ${starts} to ${ends}`;
  },
  /** @param {number} left */
  box: left => `Place a winter box (${left} left)`,
  place: 'Click where the winter box should go. Cats near it can sleep there.',
  meeting: 'Street meeting',
  // for the review
  /** @param {YearEvent} event */
  chose: event => {
    const name = nameOfOne(event);
    return {
      all: 'took in ten cats',
      half: 'took in five cats',
      none: 'turned away ten cats',
      match: `matched ${name}’s offer`,
      letGo: `let ${name} go`,
      meeting: 'chose a street meeting',
      talk: 'faced a petition without a meeting',
      boxes: 'borrowed boxes for the frost',
      without: 'met the frost without boxes',
    }[/** @type {EventChoice} */ (event.choice)];
  },
};

// ---------- the review at the end ----------
export const REVIEW = {
  helped: 'What helped',
  hurt: 'What hurt',
  cats: 'The cats',
  chose: 'You chose',
  plans: 'Plans finished',
  remember: 'To remember',
  nothing: 'Nothing',
  /** @param {number} confidence */
  confidence: confidence => `Confidence ${confidence}`,
  /** @param {CatSums} sums */
  counted: ({ start, now, born, came, died, left, homes, taken }) => {
    const rest = [
      [born, 'born'],
      [came, 'came'],
      [died, 'died'],
      [left, 'left'],
      [homes, 'found a home'],
      [taken, 'taken away'],
    ]
      .filter(([count]) => count)
      .map(([count, what]) => `${count} ${what}`);
    return `${start} at the start, ${now} now.${rest.length ? ` ${rest.join(', ')}.` : ''}`;
  },
};

export const AGAIN = {
  newStreet: 'New street',
  sameStreet: 'Same street again',
  /** @param {number} seed */
  seed: seed => `This was seed ${seed}. The same street has the same cats and the same applicants.`,
};
export const CLOSING = {
  dismissed: {
    title: 'You have been dismissed',
    text: 'The city has lost confidence in you. It has ended the agreement, and the nonprofit is looking for a new director.',
  },
  warned: {
    title: 'You have been dismissed',
    text: 'You did not do what the council asked in its last warning. It has ended the agreement, and the nonprofit is looking for a new director.',
  },
  ruined: {
    title: 'The nonprofit is bankrupt',
    text: 'The collectors took everything and it was not enough. The nonprofit has closed. The cats are still out there.',
  },
  empty: { title: 'The last cat is gone', text: 'There is nobody left to feed on this street.' },
  /**
   * @param {number} count
   * @param {number} confidence
   * @param {number} owed dollars
   */
  year: (count, confidence, owed) => ({
    title: 'A year has passed',
    text: `${count === 1 ? 'One cat is' : `${count} cats are`} still here.${owed ? ` You still owe ${dollars(owed)}.` : ''} ${verdict(confidence)}`,
  }),
};
/** @param {number} amount */
const dollars = amount => `$${Math.round(amount).toLocaleString('en-US')}`;
/** @param {string} text */
export const cap = text => text[0].toUpperCase() + text.slice(1);
/** @param {string[]} names */
export function list(names) {
  if (names.length === 1) return names[0];
  if (names.length === 2) return `${names[0]} and ${names[1]}`;
  if (names.length === 3) return `${names[0]}, ${names[1]}, and ${names[2]}`;
  return `${names[0]}, ${names[1]}, and ${names.length - 2} others`;
}

// ---------- the guide: everything that takes more than a few words ----------
/**
 * Each subject has a title and its paragraphs.
 * @param {Record<'yourFrom' | 'yourTo' | 'interviewHours' | 'talkHours' | 'fadeHours' | 'bag' | 'surgery' | 'visitors' | 'councilDays' | 'bowlRest' | 'inspectorBelow' | 'worried' | 'mostInARow' | 'adBrings' | 'bowlPrice' | 'trapPrice' | 'treat' | 'treatWithPartner', number>} rules
 * @param {Record<LenderId, Lender>} lenders
 * @param {WarningRules} warning
 * @returns {Record<string, [title: string, paragraphs: string[]]>}
 */
export const guide = (rules, lenders, warning) => ({
  start: [
    'How it goes',
    [
      'For years, someone on this street put food out for the neighborhood cats. Yesterday they moved away, and the bowls are empty.',
      'You are the director of a small nonprofit that looks after the cats, under an agreement with the city. It runs on donations and a city grant each season.',
      'A game is one year of 56 days. You are dismissed if the city’s confidence in you falls to 0, or if you do not do what it asks in its last warning. At the end, it keeps you on if its confidence is 30 or more.',
      'The seed decides the street, its cats, and who applies. Type a number from 1 to 99999 to play that street.',
      'With a balanced start, the first three applicants are equally good on the whole, in different ways. Without it, that is the luck of the draw.',
    ],
  ],
  day: [
    'Your day',
    [
      `You work from ${clock(rules.yourFrom)} to ${clock(rules.yourTo)}, and do one thing at a time. Each task takes a set number of hours, and some can only begin at certain times.`,
      'A short task that runs late is still finished, but your next day begins that much later. In the evening you can pick what you begin in the morning.',
      `You can put down a fundraiser, an adoption day, a street meeting, or work on a plan, and take it up again. All but the plan lose ${rules.fadeHours} hours of work a day once you have left them alone for more than a day. A moment of work does not stop that. If you stop a short task early, the time you spent is lost.`,
      'The ring around your face shows how far you are. Your face turns orange when you are free.',
      'Most of this can be done by staff, so that your days go to what only you can do.',
    ],
  ],
  staff: [
    'Hiring',
    [
      'The office is where people ask for a job. What they say about themselves may not be true.',
      `An interview takes ${rules.interviewHours} hours. It puts stripes on a part of each line. The truth is somewhere in the stripes, and nobody knows where, so a ? wanders through them. Another interview makes them half as long, and a plain dot means that you can be nearly sure.`,
      'The mark in the middle of the line for food is the amount you ask for.',
      `New people ask by themselves every few days. A job ad brings ${rules.adBrings} more the next morning, and you can place as many as you can pay for.`,
      'Hiring is paid once. After that, staff are paid by the hour.',
      'Some people overlook a bowl now and then. The sign over a bowl has a check mark once somebody has filled it that day.',
    ],
  ],
  jobs: [
    'Jobs',
    [
      'The job at the top usually comes first. Someone may still take another one that is close by, or that they like better.',
      'Drag a job to change the order or to stop it. Without a job, people do nothing and are still paid.',
    ],
  ],
  pay: [
    'Hours and pay',
    [
      'Pay is $15 an hour. Hours from 10 pm to 6 am cost 20% more, and hours after the eighth 50% more.',
      `Everyone has one day off a week, and you choose which. Nobody works more than ${rules.mostInARow} days in a row. On rare days someone is sick. Nobody is paid for a day they do not work.`,
    ],
  ],
  food: [
    'Food',
    [
      `A bag is ${rules.bag} lb and comes the next morning.`,
      'You choose how much staff put out for each cat. If cats look thin, ask for more.',
      'Food left out at night draws raccoons and other wild animals. Someone who works at night can guard the bowls.',
    ],
  ],
  bowls: [
    'Bowls',
    [
      `Another bowl costs ${dollars(rules.bowlPrice)}, and you choose where it goes. Cats find it once they pass near it.`,
      'The food you ask for is shared out over all the bowls. More bowls help a big colony eat, but each one takes your staff time to fill. About one for every 15 cats is a fair start.',
      'Cats gather near bowls, so moving one can draw them away from a house.',
      `Whoever fills the bowl next moves it. After that, you wait ${rules.bowlRest} days before you can move another.`,
    ],
  ],
  traps: [
    'Traps',
    [
      `A trap costs ${dollars(rules.trapPrice)}. It is yours from then on, and you can move it whenever it is shut.`,
      `A cat that walks into a trap is neutered and vaccinated for ${dollars(rules.surgery)}, and comes back.`,
      'The best spot is beside a bowl. Hungry cats walk into traps, so it helps to trap before the bowls are filled.',
      'Someone needs “Trap cats” on their list, or you do it yourself.',
      'A cat that was caught stays away from traps for a while.',
    ],
  ],
  cats: [
    'Getting to know a cat',
    [
      'Each ? on a cat’s card is something you can still find out. Follow the cat, or have someone check on the cats.',
      'You can follow one cat at a time. You then hear about everything that happens to it.',
      '💧 means that a cat’s coat is wet. It uses more energy until it dries, under cover or once the rain stops.',
    ],
  ],
  adoption: [
    'Finding homes',
    [
      'Open a cat’s card to put it on the list.',
      `${rules.visitors} people come to an adoption day, and each looks at one cat. The more a cat likes people, the likelier it is to be taken. Kittens get more visitors.`,
      `A cat that is not neutered goes to the clinic first, for ${dollars(rules.surgery)}.`,
    ],
  ],
  plans: [
    'Plans',
    [
      'You pay for a plan when it starts. It moves only while someone works on it, and you can switch to another without losing any of the work.',
      'One person works at 100%, two at 130%, and three at 150%. Each one after that adds 10%. You count as one of them.',
      'Staff work on it at the office, after they have filled the bowls. To change that, drag “Work on plans” up or down on their list.',
      'With a feeding permit, a complaint costs 3 confidence instead of 5, and a day of empty bowls 4 instead of 3.',
    ],
  ],
  houses: [
    'Cat houses',
    [
      'Being out in the rain or the cold makes cats hungry sooner. In a cat house they stay dry and lose much less warmth, and coyotes and other predators leave them alone.',
      'About 5 cats fit in one. A crowd can bother the neighbors, so think about whose house is near.',
    ],
  ],
  vet: [
    'The vet',
    [
      `When staff find that a cat is ill and it trusts them, they tell you. You decide whether it goes to the vet, for $${rules.treat}, or $${rules.treatWithPartner} with a vet partner. Many cats get better by themselves.`,
      'You can also send a cat from its card. The next of the staff who is free and whom the cat trusts takes it there. Cats that trust someone have a 🩺 in the list.',
      '“Heal” cures wounds and cat flu. A 🩹 or a 🤧 in the list marks the cats known to have them. The cat is away for 2 days.',
      'With a vet partner you can also have a cat neutered without a trap. The cat is back within a day. Neutering after a trap costs less too.',
      'Both include a vaccination. The cat trusts whoever carried it a little less afterward.',
    ],
  ],
  neighbors: [
    'Neighbors',
    [
      'Someone who is annoyed for long enough complains to the city. Two complaints close together bring animal control.',
      `A talk takes ${rules.talkHours} hours, once people are home from work. It calms them, and you learn what bothers them.`,
      `Noise: ${HELPS.noise}`,
      `Mess: ${HELPS.mess}`,
      `Too many cats: ${HELPS.crowd}`,
      `Dead cats: ${HELPS.body}`,
    ],
  ],
  animals: ['Other animals', Object.values(ANIMALS).map(({ about }) => about)],
  city: [
    'The city’s confidence',
    [
      `It follows only what the city sees, such as empty bowls, complaints, and inspections. At 0 you are dismissed, except in the last ${warning.safeDays} days of the year.`,
      `Below ${rules.inspectorBelow}, the city sends an inspector. Show them round on the day of the visit. They are pleased when there is food in the bowls and few cats look thin.`,
      `You can ask the city for money once. It costs confidence, and for ${rules.councilDays} days the city must approve each hire, which takes an extra day.`,
      `Below ${rules.worried}, the council gives you a last warning, once a year. It names what went wrong and gives you ${warning.days} days to put it right, or ${warning.permitDays} with a feeding permit. Until then you are not dismissed, no inspector comes, and there is no emergency money.`,
      'The bowls count as filled on a day when somebody puts food out, or when there is still food in them at the end.',
      'If the city asks about neighbors, look for the houses marked as annoyed. Talking helps at once. Cleaning up, neutering, and moving a bowl help for longer.',
    ],
  ],
  events: [
    'Events',
    [
      'Something big happens once in summer, once in fall, and once in winter. You hear of it some days before, and the game waits for your choice. The seed decides what comes and when.',
      'Cats from another colony eat like any others, and can have kittens until you neuter them.',
      'During a petition, neighbors complain at a little over half of the annoyance they usually put up with.',
      'In a hard frost, the cold costs cats four times as much. A cat in a shed, a cat house, or a winter box hardly feels it. Others need more food to stay warm.',
      'No event comes during a last warning or while collectors are here.',
    ],
  ],
  loans: [
    'Loans',
    [
      ...Object.entries(lenders).map(
        ([id, { days, fee, wait, confidence }]) =>
          `${cap(LENDER_NAMES[/** @type {LenderId} */ (id)])} wants its money back after ${days} days, with ${Math.round(fee * 100)}% on top. The money comes ${wait === 0 ? 'at once' : wait === 1 ? 'the next morning' : `after ${wait} days`}.${confidence ? ` It lends only if the city’s confidence in you is ${confidence} or more.` : ''}`,
      ),
      'If you cannot pay on the day, 10% is added, you lose 5 confidence, and you have 7 more days. After that, half of your donations and grants go to the lender.',
      'If anything is left 7 days later, you are bankrupt. Collectors take all your money at the end of each day. If the debt is not paid in time, the nonprofit closes. You cannot hire or borrow while they are here, but you can still run fundraisers.',
      'Every $100 still owed when the year ends costs 1 confidence.',
    ],
  ],
  keys: [
    'Keys',
    [
      'The number keys open the commands in the bar. C opens the cats, H the history, and ? this guide.',
      'The space bar pauses and plays. Shift + > and Shift + < change the speed.',
      'X clears the notifications, M turns the sound off and on, and Esc closes what is open.',
      'The arrow keys move the map, and + and − bring it closer or farther.',
    ],
  ],
});
