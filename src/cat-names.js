// @ts-check
// Names for cats, and which cats a name fits. Most fit every cat. Those further
// down are only for one sex, or only for coats that they describe.
import { CAT_NAMES } from './colony.js';

const words = (/** @type {string} */ text) => text.split(',').map(name => name.trim());

// Besides those in the simulator's list. They come from the lists of popular cat
// names and famous cats that docs/design/names-and-portraits.md cites.
export const MORE_CAT_NAMES = words(
  `Pickle, Martini, Milton, Zoro, Pepe, Asher, Bones, Stewie, Khaleesi, Pippin, Sissy, Priscilla,
  Tama, Maru, Tater Tot, Tiddles, Tobermory, Simpkin, Hodge, Palmerston, Gladstone, Nelson, Orlando,
  Jorts, KitKat, Cheeto, Morris, Dewey, Homer, Towser, Pangur, Creme Puff, Bub, Sprite, Snacks,
  Trixie, Roxie, Tessa, Dinah, Toulouse, Berlioz, Figaro, Rufus, Peppo, Buttercup, Tonto, Binx,
  Snowbell, Crookshanks, Hagrid, Dobby, Draco, Fawkes, Minerva, Nero, Inky, Jet, Licorice, Peaches,
  Coral, Marmalade, Checkers, Ace, Sundae, Panda, Tuxedo, Puffin, Dottie, Orca, Silver,
  Dusk, Alabaster, Milky, Snowy, Ivory, Lumi, Frosty, Sugar, Opal, Button, Munchkin, Taffy, Dipsy,
  Pixie, Candy, Romeo, Fish Sticks, Wahoo, Porgy, Baguette, Mousse, Quince, Pisco, Gelato, Figgy,
  Clawdia, Moose, Mack, Fitz, Zeke, Sapphire, Indigo, Khaki, Cheerio, Clove, Couscous, Dollop,
  Eclair, Jelly, Kiwi, Marinara, Panini, Pasta, Quinoa, Soup, Spinach, Tomato, Tzatziki, Zoodles,
  Caribou, Chicken, Finch, Flamingo, Gopher, Hedgehog, Inchworm, Jellyfish, Llama, Manatee, Marmoset,
  Parrot, Quokka, Starling, Toucan, Fanta, Goldfish, Nemo, Persimmon, Sweet Potato, Cotton, Eggshell,
  Halo, Mozzarella, Oats, Polar, Puff, Rice Cake, Beetle, Hocus Pocus, Morticia, Peppercorn, Pencil,
  Pewter, Quarter, Squirrel, Twister, Everything Bagel, Marble, Tiramisu, Toaster`.replaceAll(
    '\n',
    ' ',
  ),
);

const ALL = [...CAT_NAMES, ...MORE_CAT_NAMES],
  FEMALE = words(
    'Princess, Duchess, Bella, Chloe, Missy, Nala, Cleo, Tabitha, Lady Whisker, Lady Marmalade, Countess Claw, Queenie, Empress, Contessa, Josephine, Cleopatra, Nefertiti, Ophelia, Zelda, Willow, Marigold, Daisy, Poppy, Petunia, Luna, Bonnie, Clementine, Olive, Ginger, Juniper, Brie, Khaleesi, Sissy, Priscilla, Trixie, Roxie, Tessa, Dinah, Buttercup, Minerva, Dottie, Opal, Clawdia, Morticia',
  ),
  MALE = words(
    'Tigger, Simba, Felix, Tom, Sylvester, Buddy, Max, Milo, Oliver, Leo, Loki, Garfield, Casper, Buster, Kevin, Gary, Steve, Dave, Carl, Sir Pounce, Lord Fluff, Baron von Purr, Count Purrcy, Chairman Meow, Duke, Marquis, Winston, Reginald, Archibald, Bartholomew, Cornelius, Mortimer, Montgomery, Percival, Algernon, Humphrey, Thaddeus, Wellington, Napoleon, Caesar, Octavian, Hannibal, Socrates, Plato, Aristotle, Galileo, Copernicus, Newton, Darwin, Mozart, Beethoven, Chopin, Shakespeare, Hamlet, Macbeth, Sherlock, Watson, Moriarty, Gatsby, Orion, Ringo, Capone, Clyde, Houdini, Zorro, Blackbeard, Milton, Zoro, Pepe, Asher, Stewie, Tobermory, Palmerston, Gladstone, Nelson, Orlando, Morris, Dewey, Homer, Towser, Toulouse, Berlioz, Figaro, Rufus, Peppo, Hagrid, Dobby, Draco, Fawkes, Nero, Romeo, Mack, Fitz, Zeke, Tuxedo',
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
      'Midnight, Shadow, Sooty, Soot, Salem, Jinx, Panther, Raven, Onyx, Obsidian, Eclipse, Ninja, Blackbeard, Binx, Nero, Inky, Jet, Licorice, Dusk',
    ),
  ],
  [
    isGray,
    words(
      'Smokey, Misty, Ash, Cobalt, Flint, Stormy, Gravel, Thunder, Silver, Asher, Pewter, Indigo, Sapphire, Starling',
    ),
  ],
  [
    isOrange,
    words(
      'Ginger, Rusty, Pumpkin, Garfield, Tigger, Simba, Cheddar, Paprika, Saffron, Cayenne, Turmeric, Mango, Apricot, Papaya, Kumquat, Lady Marmalade, Clementine, Butterscotch, Caramel, Ember, Blaze, Marigold, Butters, Custard, Queso, Fox, Puma, Peaches, Coral, Marmalade, Cheeto, Fanta, Goldfish, Nemo, Persimmon, Sweet Potato, Crookshanks, Tater Tot, Morris, Marinara, Tomato',
    ),
  ],
  [
    isBrown,
    words(
      'Cinnamon, Nutmeg, Mocha, Cocoa, Brownie, Chestnut, Hazelnut, Pecan, Almond, Acorn, Pinecone, Espresso, Fudge, Truffle, Bear, Moose, Squirrel, Hedgehog, Caribou, Clove, Tiramisu, Khaki, Figgy, Baguette',
    ),
  ],
  [isPatched, words('Patches, Patch, Marble')],
  [isStriped, words('Tiger, Tabitha, Lynx, Ocelot')],
  [
    isMostlyWhite,
    words(
      'Snowball, Casper, Ghost, Frost, Blizzard, Icicle, Marshmallow, Feta, Tofu, Snowbell, Alabaster, Milky, Snowy, Ivory, Lumi, Frosty, Sugar, Cotton, Eggshell, Mozzarella, Polar, Rice Cake, Creme Puff, Halo',
    ),
  ],
  [hasWhite, words('Socks, Mittens, Boots, Slippers, Major Mittens')],
  [
    isBlackAndWhite,
    words('Oreo, Sylvester, Magpie, Badger, Checkers, Panda, Tuxedo, Puffin, Orca'),
  ],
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

/** The names above that no cat could get, because they are in neither list; for the tests. */
export const strayNames = () =>
  [...FEMALE, ...MALE, ...coatFor.keys()].filter(name => !ALL.includes(name));
