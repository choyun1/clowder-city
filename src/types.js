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
 * @property {number} attention how closely the cat has been watched so far (stories.js)
 * @property {Fact[]} facts everything there is to find out about it, in the order the player does
 * @property {Record<string, number>} met wins and losses anyone saw, by opponent, such as "lost12"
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
 * @property {boolean} [known] in the story whether or not anyone saw it
 * @property {boolean} [news] told even if the player does not follow the cat
 * @property {(who: Life) => string} [text] replaces the simulator's words
 * @property {'won' | 'lost'} [versus] counted against the other cat
 * @property {string} [noisy] what someone may have heard if nobody saw it
 * @property {(who: Life) => string} [trace] what shows later if nobody saw it
 */

/**
 * Something the player can find out about a cat.
 * @typedef {'people' | 'caution' | 'company' | 'temper' | 'play' | 'senses'} Fact
 */
/**
 * Someone who sees what happens around them. eye is how much they notice, 0 to 1.
 * @typedef {{ x: number, y: number, eye: number }} Onlooker
 */

/** @typedef {'interview' | 'feed' | 'watch' | 'fundraiser' | 'inspector'} TaskKind */
/** @typedef {'feed' | 'watch' | 'guard'} Job */
/** @typedef {'missed' | 'rain' | 'food' | 'eye' | 'likes'} Trait */
/** @typedef {[number, number]} Span */

/**
 * Someone who would like to work for the player.
 * @typedef {object} Applicant
 * @property {Caretaker} person
 * @property {string} name
 * @property {number} age
 * @property {Trait} claim what they say they are good at, true or not
 * @property {Record<Trait, number>} truth what they are like; hidden from the player
 * @property {Record<Trait, Span> | null} known what interviews have shown, as
 *   ranges that contain the truth
 * @property {number} interviews
 */

/**
 * Someone out on the street who picks jobs: a staff member, or the player.
 * @typedef {object} Helper
 * @property {Caretaker} person
 * @property {number} eye how much they notice about cats, 0 to 1
 * @property {number} likes from -1 (would rather feed) to 1 (would rather watch cats)
 * @property {Job[]} jobs what they may do, the most important first
 * @property {number} portion how much food they put out today, as a share of what was asked
 * @property {Doing | null} doing
 */

/**
 * The job someone is on. why is set when it is not the first on their list.
 * @typedef {object} Doing
 * @property {Job} job
 * @property {Cat | null} cat
 * @property {Bowl | null} guards the bowl they are guarding
 * @property {number} until the step at which they give up on getting there
 * @property {'near' | 'likes' | 'nothing' | null} why
 */

/**
 * @typedef {object} Employment
 * @property {number} startsDay
 * @property {number} from the hour their work begins, 0 to 23
 * @property {number} hours how long they work
 * @property {number} came days they turned up
 * @property {number} missed days they did not
 * @property {boolean} working
 * @property {number} shift the day their latest shift began, whether or not they came
 * @property {number} earned dollars since their shift began
 * @property {number} owed dollars from days they could not be paid
 * @property {number} unpaidDays
 */
/** @typedef {Applicant & Helper & Employment} Employee */

/**
 * What the player is doing. began and ends are steps since the start.
 * @typedef {object} Task
 * @property {TaskKind} kind
 * @property {number} began
 * @property {number} ends
 * @property {Applicant} [applicant]
 */

/**
 * News from the program. place is what a click on it should open.
 * @typedef {{ text: string, place: 'program' | 'office' }} Notice
 */
/** @typedef {'fund' | 'bank' | 'quick'} LenderId */
/**
 * What a lender offers and asks for (loans.js).
 * @typedef {object} Lender
 * @property {number[]} amounts dollars
 * @property {number} days until a loan is due
 * @property {number} fee share of the amount
 * @property {number} confidence the least they lend at
 * @property {boolean} onlyLoan lends only to someone with no other loan
 * @property {number} wait days until the money comes
 */
/**
 * @typedef {object} Loan
 * @property {LenderId} lender
 * @property {number} owed dollars, with the fee
 * @property {number} due day
 * @property {number} coming dollars that have not come yet
 * @property {number} comes the day they come
 * @property {number} missed times it was not paid back when due
 */
/**
 * Money in and out during one day.
 * @typedef {{ food: number, wages: number, donations: number, loans: number, other: number }} Ledger
 */

/**
 * Food during one day, in ounces. cats is how many the staff counted.
 * @typedef {{ out: number, stolen: number, cats: number }} FoodLog
 */

/** @typedef {{ day: number, amount: number, reason: string }} ConfidenceChange */
