// @ts-check
// The cats the player has put up for adoption, and who takes them on an adoption
// day. program.js decides when one can be held and what it does to confidence.
// The rules are from docs/design/cleanup-and-adoption.md. Every number is a guess,
// except the one that says it is the simulator's.
import * as colony from './colony.js';

export const HOMES = {
  most: 6, // cats that can be up for adoption at once
  // People who come to an adoption day, each to look at one cat. With 4, a cat that likes
  // people waits about 47 days on a full list. In 31 American shelters such cats waited
  // 37 days on average, and those that hide 119 (avsab.org, "Does Behavior Affect How
  // Long Cats Stay in Shelters?"). It is a guess that fewer people come to see street cats.
  visitors: 4,
  rest: 14, // days from one adoption day to the next, at least
  takes: 0.59, // chance that a visitor takes a fully tame cat; the simulator's (ADOPTER_TAKES)
  kitten: 2, // how much likelier a visitor is to look at a kitten than at a grown cat
  confidence: 1, // for each cat that finds a home
  letter: [3, 10], // days until its new family writes, at random
};

export function createHomes() {
  /** @type {Cat[]} */
  let listed = [];
  // those that are gone make room for others
  const current = () => (listed = listed.filter(cat => !colony.howGone(cat)));

  return {
    get listed() {
      return [...current()];
    },
    /** @param {Cat} cat */
    isListed: cat => current().includes(cat),
    // Why a cat cannot be put up for adoption, or null if it can.
    /**
     * @param {Cat} cat
     * @returns {'young' | 'nursing' | 'full' | null}
     */
    refusal(cat) {
      if (colony.isUnweaned(cat)) return 'young';
      if (colony.kittensInNest(cat)) return 'nursing';
      return current().length >= HOMES.most ? 'full' : null;
    },
    /** @param {Cat} cat */
    list(cat) {
      if (!colony.howGone(cat) && !this.isListed(cat) && !this.refusal(cat)) listed.push(cat);
    },
    /** @param {Cat} cat */
    unlist(cat) {
      listed = listed.filter(other => other !== cat);
    },
    // The visitors come one after another. Each looks at one of the cats that are
    // left, and the tamer it is, the likelier they take it. `canGo` says if a cat
    // could leave today. Calls `leaves` for each cat that is taken.
    /**
     * @param {() => number} random
     * @param {(cat: Cat) => boolean} canGo
     * @param {(cat: Cat) => void} leaves
     */
    holdDay(random, canGo, leaves) {
      for (let visitor = 0; visitor < HOMES.visitors; visitor++) {
        const cats = current().filter(
            cat => !cat.held && !cat.inTrap && !colony.kittensInNest(cat) && canGo(cat),
          ),
          weights = cats.map(cat => (colony.isKitten(cat) ? HOMES.kitten : 1));
        let pick = random() * weights.reduce((sum, weight) => sum + weight, 0);
        const cat = cats.find((_, i) => (pick -= weights[i]) < 0),
          chance = random(); // always drawn, so that a day uses the same random numbers
        if (!cat || chance >= HOMES.takes * colony.tamenessToStrangers(cat)) continue;
        this.unlist(cat);
        leaves(cat);
      }
    },
  };
}
