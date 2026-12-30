// @ts-check
// Descriptions of the game's own records, for the type checker (npm run
// types:check). Nothing here runs. The simulator's records, such as Cat, are
// described in vendor/cat-colony-sim/src/sim/types.js.

/**
 * A name's words for "she" and so on.
 * @typedef {object} Pronouns
 * @property {string} she
 * @property {string} her
 * @property {string} hers
 */

/**
 * A line in a cat's life story.
 * @typedef {{ day: number, text: string }} StoryEntry
 */

/**
 * One of the simulator's events in a cat's life.
 * @typedef {{ k: string, text: string }} CatEvent
 */

/**
 * What the game keeps about one cat, also after it is gone.
 * @typedef {object} LifeRecord
 * @property {number} id the simulator's number for the cat
 * @property {Cat} cat
 * @property {string} name
 * @property {number} from day it was first seen, 1 for those here at the start
 * @property {number | null} to day it left or died, null while it is here
 * @property {string | null} ending how it left or died, in a sentence
 * @property {StoryEntry[]} story oldest first
 * @property {Record<string, number>} counts times each kind of event has happened
 * @property {Record<string, number>} met wins and losses by opponent, such as "lost12"
 * @property {CatEvent | null} seen the latest event already read
 * @property {number | null} motherId
 */

/** @typedef {LifeRecord & Pronouns} Life */

/**
 * A line of news. ids and names are the cats it is about.
 * @typedef {{ day: number, text: string, kind: string, ids: number[], names: string[] }} NewsEntry
 */

/**
 * How messages.js handles one kind of event.
 * @typedef {object} EventRule
 * @property {boolean} big worth keeping in a life story
 * @property {boolean} [news] told even if the player does not follow the cat
 * @property {(who: Life) => string} [text] replaces the simulator's words
 * @property {'won' | 'lost'} [versus] counted against the other cat
 */

/** @typedef {'interview' | 'feed' | 'fundraiser'} TaskKind */
/** @typedef {'reliability' | 'hardiness' | 'generosity'} Trait */

/**
 * What a caretaker is really like.
 * @typedef {object} CaretakerTraits
 * @property {number} reliability share of dry days they turn up
 * @property {number} hardiness 0 (stays home when it is wet) to 1 (never does)
 * @property {number} generosity food they put out, as a multiple of the player's
 */

/**
 * Someone who would take over the feeding.
 * @typedef {object} Candidate
 * @property {Caretaker} person
 * @property {string} name
 * @property {number} age
 * @property {Trait} claim what they say they are good at, true or not
 * @property {Trait[]} known what the player has asked about
 */

/**
 * The caretaker the player has hired.
 * @typedef {Candidate & { since: number, fed: number, missed: number }} Employee
 */

/**
 * What the player is doing. began and ends are steps since the start.
 * @typedef {object} Task
 * @property {TaskKind} kind
 * @property {number} began
 * @property {number} ends
 * @property {Candidate} [candidate]
 * @property {Trait} [question]
 */

/** @typedef {{ day: number, amount: number, reason: string }} ConfidenceChange */
