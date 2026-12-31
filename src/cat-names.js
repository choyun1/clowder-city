// @ts-check
// Which cats a name fits. Most names in the simulator's list fit every cat.
// Those below are only for one sex, or only for coats that they describe.
import { CAT_NAMES } from './colony.js';

const words = (/** @type {string} */ text) => text.split(',').map(name => name.trim()),
  FEMALE = words(
    'Princess, Duchess, Bella, Chloe, Missy, Nala, Cleo, Tabitha, Lady Whisker, Lady Marmalade, Countess Claw, Queenie, Empress, Contessa, Josephine, Cleopatra, Nefertiti, Ophelia, Zelda, Willow, Marigold, Daisy, Poppy, Petunia, Luna, Bonnie, Clementine, Olive, Ginger, Juniper, Brie',
  ),
  MALE = words(
    'Tigger, Simba, Felix, Tom, Sylvester, Buddy, Max, Milo, Oliver, Leo, Loki, Garfield, Casper, Buster, Kevin, Gary, Steve, Dave, Carl, Sir Pounce, Lord Fluff, Baron von Purr, Count Purrcy, Chairman Meow, Duke, Marquis, Winston, Reginald, Archibald, Bartholomew, Cornelius, Mortimer, Montgomery, Percival, Algernon, Humphrey, Thaddeus, Wellington, Napoleon, Caesar, Octavian, Hannibal, Socrates, Plato, Aristotle, Galileo, Copernicus, Newton, Darwin, Mozart, Beethoven, Chopin, Shakespeare, Hamlet, Macbeth, Sherlock, Watson, Moriarty, Gatsby, Orion, Ringo, Capone, Clyde, Houdini, Zorro, Blackbeard',
  );

// A coat's name (coatOf in the simulator) says which colors and pattern it has.
const has = (/** @type {RegExp} */ pattern) => (/** @type {Coat} */ coat) =>
    pattern.test(coat.name),
  isDark = (/** @type {Coat} */ coat) => coat.name.startsWith('solid black') && coat.white < 2,
  isGray = has(/blue/),
  isOrange = has(/orange|cream/),
  isBrown = has(/brown|torbie/),
  isPatched = has(/tortie|torbie|calico/),
  isStriped = (/** @type {Coat} */ coat) => coat.stripe !== null && coat.white < 2,
  isMostlyWhite = (/** @type {Coat} */ coat) => coat.white === 2,
  hasWhite = (/** @type {Coat} */ coat) => coat.white > 0,
  isBlackAndWhite = (/** @type {Coat} */ coat) =>
    coat.name.startsWith('solid black') && coat.white > 0;
/** @type {[(coat: Coat) => boolean, string[]][]} */
const COATS = [
  [
    isDark,
    words(
      'Midnight, Shadow, Sooty, Soot, Salem, Jinx, Panther, Raven, Onyx, Obsidian, Eclipse, Ninja, Blackbeard',
    ),
  ],
  [isGray, words('Smokey, Misty, Ash, Cobalt, Flint, Stormy, Gravel, Thunder')],
  [
    isOrange,
    words(
      'Ginger, Rusty, Pumpkin, Garfield, Tigger, Simba, Cheddar, Paprika, Saffron, Cayenne, Turmeric, Mango, Apricot, Papaya, Kumquat, Lady Marmalade, Clementine, Butterscotch, Caramel, Ember, Blaze, Marigold, Butters, Custard, Queso, Fox, Puma',
    ),
  ],
  [
    isBrown,
    words(
      'Cinnamon, Nutmeg, Mocha, Cocoa, Brownie, Chestnut, Hazelnut, Pecan, Almond, Acorn, Pinecone, Espresso, Fudge, Truffle, Bear',
    ),
  ],
  [isPatched, words('Patches, Patch')],
  [isStriped, words('Tiger, Tabitha, Lynx, Ocelot')],
  [
    isMostlyWhite,
    words('Snowball, Casper, Ghost, Frost, Blizzard, Icicle, Marshmallow, Feta, Tofu'),
  ],
  [hasWhite, words('Socks, Mittens, Boots, Slippers, Major Mittens')],
  [isBlackAndWhite, words('Oreo, Sylvester, Magpie, Badger')],
  [coat => !isOrange(coat) && !isMostlyWhite(coat), words('Pepper, Cinder')],
];

/** @type {Map<string, (coat: Coat) => boolean>} */
const coatFor = new Map(COATS.flatMap(([fits, names]) => names.map(name => [name, fits])));

/**
 * @param {string} name
 * @param {boolean} female
 * @param {Coat} coat
 */
export const nameFits = (name, female, coat) =>
  !(female ? MALE : FEMALE).includes(name) && (coatFor.get(name)?.(coat) ?? true);

/** The names above that no cat could get, because they are not in the list; for the tests. */
export const strayNames = () =>
  [...FEMALE, ...MALE, ...coatFor.keys()].filter(name => !CAT_NAMES.includes(name));
