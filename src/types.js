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
 * @property {boolean} wasHere whether it was here when the game began
 * @property {'left' | 'home' | 'taken' | 'died' | null} gone how it left, in a word
 * @property {StoryEntry[]} story oldest first
 * @property {number} attention how closely the cat has been watched so far (stories.js)
 * @property {Fact[]} facts everything there is to find out about it, in the order the player does
 * @property {Record<string, number>} met wins and losses anyone saw, by opponent, such as "lost12"
 * @property {CatEvent | null} seen the latest event already read
 * @property {number | null} motherId
 * @property {Scars} scars
 * @property {() => number} luck random numbers for this cat's scars alone
 * @property {{ day: number, wound: 'open' | 'deep' | 'infected' } | null} wound what the last check on it found
 * @property {number | null} flu day somebody last saw it with cat flu, null if it seemed well since
 * @property {VetTrip | null} atVet why it is at the vet now
 */

/** @typedef {LifeRecord & Pronouns} Life */
/** @typedef {{ tail: number, nicks: number, whiskers: number | null }} Scars marks of a cat's life (scars.js); whiskers is the day they broke */
/** @typedef {{ tail: number, nicks: number, broken: boolean, droop: number }} Wear how its scars and age look today */

/**
 * How a piece of news looks on the map. info: good to know. good: it went well. ask: the
 * player may want to act. bad: trouble. grave: a death.
 * @typedef {'info' | 'good' | 'ask' | 'bad' | 'grave'} NewsLook
 */
/**
 * Something that happened: the whole sentence, and a few words for the notification.
 * A newer notification takes the place of an older one with the same subject.
 * @typedef {{ text: string, short: string, look: NewsLook, picture: import('./icons.js').IconName, subject: string }} Message
 */
/**
 * A line of news. ids and names are the cats it is about.
 * @typedef {Message & { day: number, kind: string, ids: number[], names: string[], place?: string, about?: Employee | Applicant, needsVet?: boolean }} NewsEntry
 */

/**
 * How messages.js handles one kind of event.
 * @typedef {object} EventRule
 * @property {boolean} [known] in the story whether or not anyone saw it
 * @property {boolean} [news] told even if the player does not follow the cat
 * @property {(who: Life) => string} [text] replaces the simulator's words
 * @property {'won' | 'lost'} [versus] counted against the other cat
 * @property {(who: Life, text: string) => Message} [message] its news, which begins with the cat's name; text is the whole sentence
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

/** @typedef {'interview' | 'feed' | 'watch' | 'fundraiser' | 'inspector' | 'trap' | 'talk' | 'adoption' | 'help' | 'meeting'} TaskKind */
/** @typedef {'vet' | 'foster' | 'houses' | 'lights' | 'permit' | 'returns' | 'records' | 'sponsors'} PlanId */
/** @typedef {'care' | 'street' | 'city' | 'supporters'} BranchId */
/** @typedef {'treat' | 'neuter'} VetTrip */
/**
 * A cat the player wants taken to the vet.
 * @typedef {{ cat: Cat, trip: VetTrip }} VetCall
 */
/**
 * A cat house the player owns. spot is its middle.
 * standing is the house on the map.
 * @typedef {{ id: number, spot: Point, standing: object }} CatHouse
 */

/**
 * What lies past the edges of the map (surroundings.js). Nothing can be done there.
 *
 * @typedef {{ width: number, points: Point[], ditch?: boolean }} Way a road or a stream; all of this is in map px
 * @typedef {{
 *   width: number,
 *   height: number,
 *   roads: Way[],
 *   streams: Way[],
 *   houses: Box[],
 *   woods: { cx: number, cy: number, rx: number, ry: number },
 * }} MapLand what is on the map itself
 * @typedef {{
 *   roads: Way[],
 *   streams: Way[],
 *   houses: Box[],
 *   driveways: [Point, Point][],
 *   lawns: Box[],
 *   trees: Point[],
 * }} Surroundings
 */
/** @typedef {'feed' | 'watch' | 'guard' | 'trap' | 'clean' | 'plan'} Job */
/** @typedef {'overlooks' | 'food' | 'eye' | 'likes'} Trait */
/** @typedef {[number, number]} Span */

/**
 * Someone who would like to work for the player.
 * @typedef {object} Applicant
 * @property {Caretaker} person
 * @property {string} name
 * @property {number} age
 * @property {PersonLook} look
 * @property {Trait} claim what they say they are good at, true or not
 * @property {Record<Trait, number>} truth what they are like; hidden from the player
 * @property {Record<Trait, Span> | null} known what interviews have shown, as
 *   ranges that contain the truth
 * @property {number} interviews
 */

/** @typedef {'woman' | 'man'} Gender */
/** @typedef {'straight' | 'wavy' | 'coily'} Texture */
/** @typedef {'sidePart' | 'swept' | 'crop' | 'buzz' | 'spiky' | 'fringeCut' | 'curls' | 'fade' | 'shortAfro' | 'pixie' | 'sideSwept' | 'bob' | 'lob' | 'shoulder' | 'long' | 'fringe' | 'waves' | 'ringlets' | 'ponytail' | 'bun' | 'topKnot' | 'afro' | 'puff' | 'twoPuffs' | 'braids' | 'cornrows' | 'locs' | 'receding' | 'balding' | 'bald'} HairStyle */
/** @typedef {'none' | 'stubble' | 'shortBeard' | 'fullBeard' | 'chinBeard' | 'goatee' | 'mustache'} FacialHair */
/**
 * Where a name comes from, and the range of looks that goes with it (people-names.js).
 * Names are listed with the ages from and to which they are used.
 * @typedef {object} Background
 * @property {number} share
 * @property {[number, number]} skin
 * @property {Record<string, number>} hair
 * @property {[number, number, number]} texture
 * @property {Record<string, number>} eyes
 * @property {[number, number, string][]} women
 * @property {[number, number, string][]} men
 */
/**
 * The proportions of a face, in the 100 by 100 units of its drawing. Those
 * that end in Y are heights from the top; cheek, jaw, temple, and chin are half widths.
 * @typedef {object} FaceShape
 * @property {number} eyeY
 * @property {number} noseY
 * @property {number} mouthY
 * @property {number} chinY
 * @property {number} jawY
 * @property {number} cheek
 * @property {number} jaw
 * @property {number} temple
 * @property {number} chin
 * @property {number} crown height of the top of the head
 * @property {number} bone how far the cheekbones are below the eyes
 * @property {number} dome how broad the top of the head is, as a share of the temples
 */
/**
 * What someone looks like, in the office and on the map (people-looks.js).
 * Colors are #rrggbb.
 * @typedef {object} PersonLook
 * @property {Gender} gender
 * @property {string} skin
 * @property {string} hair
 * @property {string} beardColor
 * @property {HairStyle} style
 * @property {FacialHair} beard
 * @property {FaceShape} face
 * @property {number} full how heavy they are, from -0.8 to 2
 * @property {number} shoulders half their width
 * @property {{ color: string, width: number, height: number, tilt: number, apart: number, crease: number, lashes: boolean }} eyes
 * @property {{ weight: number, lift: number, arch: number, slope: number }} brows
 * @property {{ width: number, bridge: number, tip: number, side: number }} nose
 * @property {{ width: number, upper: number, lower: number, smile: number, open: boolean, painted: boolean }} mouth
 * @property {{ size: number, out: number }} ears
 * @property {number} wear how lined the skin is, from 0
 * @property {[number, number][]} moles
 * @property {boolean} freckles
 * @property {[number, number][]} ageSpots
 * @property {boolean} dimple in the chin
 * @property {boolean} rosy
 * @property {boolean} earrings
 * @property {'round' | 'square' | 'wide' | 'thin' | null} glasses
 * @property {'crew' | 'v' | 'shirt' | 'hood'} collar
 * @property {string} clothes
 */
/**
 * The part of a PersonLook that shows from above.
 * @typedef {Pick<PersonLook, 'skin' | 'hair' | 'beardColor' | 'style' | 'beard' | 'full' | 'shoulders' | 'glasses' | 'collar' | 'clothes'>
 *   & { face: Pick<FaceShape, 'cheek' | 'jaw' | 'crown' | 'chinY'>, ears: { out: number }, nose: { width: number } }} FromAbove
 */
/**
 * How someone on the map moves.
 * @typedef {object} PersonMotion
 * @property {number} step strides taken so far, of two steps each; the part after the point is where they are in this one
 * @property {number} gait 0 when they stand, 1 when they walk
 * @property {number} pour 0, or up to 1 when they hold out a bag of food and pour from it
 * @property {number} clock seconds for which they have been watched, for what moves while they stand
 * @property {Act | null} [act] what they do at work
 */
/**
 * How someone holds themselves at work, in the units of drawFromAbove (people-looks.js).
 * @typedef {object} Pose
 * @property {number} turn how far they turn from what they look at, in radians
 * @property {number} kneel 1 when they kneel
 * @property {number} lean how far they lean ahead
 * @property {[number, number][]} hands where the left and the right hand are
 * @property {((g: CanvasRenderingContext2D, pens: Pens) => unknown) | null} tool draws what they hold
 */
/**
 * @typedef {object} Pens
 * @property {(from: [number, number], to: [number, number], width: number, color: string) => void} limb
 * @property {(color: string, ellipses: number[][]) => void} shape
 * @property {(color: string) => string} tint the color seen through the rain and the dark
 * @property {number} dark 0 by day, 1 in the middle of the night
 */
/**
 * @typedef {Pose & { much: number, time: number, side: number, toy: { x: number, y: number } | null }} Act
 *   much: 0 to 1, how far they are into the pose; time: seconds they have been at it; side: where the
 *   toy is that they play with, from -1 for left to 1 for right
 */
/**
 * A job as the map shows it.
 * @typedef {object} JobShown
 * @property {'trap' | 'yard' | 'bury' | 'check' | 'guard' | 'play'} kind
 * @property {{ x: number, y: number }} target what they look at
 * @property {boolean} isThere whether they have got there
 * @property {number} done 0 to 1, how much of the job is behind them
 * @property {{ x: number, y: number }} [stand] where they are drawn, if not where they are
 * @property {number} [apart] px; they are not drawn closer to it than this
 */
/** @typedef {[number, number, number, number]} Layer red, green, and blue from 0 to 255, opacity from 0 to 1 */
/** @typedef {'working' | 'dayOff' | 'sick' | 'unpaid' | 'off'} Attendance off is before or after work */
/** @typedef {'dayOff' | 'sick' | 'unpaid' | null} Away why someone did not work on a day */

/**
 * Someone out on the street who picks jobs: a staff member, or the player.
 * @typedef {object} Helper
 * @property {Caretaker} person
 * @property {number} eye how much they notice about cats, 0 to 1
 * @property {number} likes from -1 (would rather feed) to 1 (would rather watch cats)
 * @property {Job[]} jobs what they may do, the most important first
 * @property {number} portion how much food they put out today, as a share of what was asked
 * @property {WorkDay} [today] what staff did today; not kept for the player
 * @property {boolean} [minding] they opened traps and stay with them until all are closed
 * @property {Doing | null} doing
 */

/**
 * The job someone is on. why is set when it is not the first on their list.
 * @typedef {object} Doing
 * @property {Job} job
 * @property {Cat | null} cat
 * @property {boolean} [play] they are with the cat to play, not to check on it
 * @property {boolean} near whether they have come close enough to see the cat
 * @property {Bowl | null} guards the bowl they are guarding
 * @property {TrapPlace | null} opens the trap they are about to open
 * @property {Bowl | null} fills the bowl they are filling
 * @property {Remains | null} [buries] the dead cat they are on their way to
 * @property {Resident | null} [yard] whose yard they are cleaning
 * @property {VetCall | null} [vet] why they are fetching the cat, if it is to go to the vet
 * @property {number} began
 * @property {number} until the step at which they give up on getting there
 * @property {'near' | 'likes' | 'nothing' | null} why
 */

/**
 * @typedef {object} Employment
 * @property {number} startsDay
 * @property {number} from the hour their work begins, 0 to 23
 * @property {number} hours how long they work
 * @property {number} came days they turned up
 * @property {number} sick days they were sick
 * @property {number} dayOff the day of the week they have off, 0 for Monday to 6 for Sunday
 * @property {number} inARow days they have worked since they were last away
 * @property {Map<Bowl, { is: boolean, workDay?: WorkDay }>} overlooked for each bowl they could
 *   have filled today: whether they overlook it, and the day of work it counts for
 * @property {boolean} working
 * @property {number} shift the day their latest shift began, whether or not they came
 * @property {number} since the hour they came to work in their latest shift
 * @property {Away} away why they did not come to their latest shift, if they did not
 * @property {number} earned dollars since their shift began
 * @property {number} raise dollars an hour on top of the usual wage
 * @property {number} owed dollars from days they could not be paid
 * @property {number} unpaidDays
 * @property {WorkDay[]} history one for each day they came or should have
 */
/**
 * What someone did on a day. The jobs are those they finished.
 * @typedef {object} WorkDay
 * @property {number} day
 * @property {boolean} came
 * @property {Away} away why they did not come, if they did not
 * @property {number} overlooked bowls they did not fill, and nobody else did that day
 * @property {number} portion how much food they put out, as a share of what was asked
 * @property {number} feed bowls filled
 * @property {number} watch cats they checked on
 * @property {number} play times they played with a cat
 * @property {number} guard hours beside a bowl
 * @property {number} trap traps opened
 * @property {number} bury dead cats buried
 * @property {number} yards yards cleaned
 * @property {number} plan hours of work on plans
 */
/** @typedef {Applicant & Helper & Employment} Employee */

/**
 * What the player is doing. began and ends are steps since the start.
 * @typedef {object} Task
 * @property {TaskKind} kind
 * @property {number} began
 * @property {number} ends
 * @property {Applicant} [applicant]
 * @property {Resident} [resident] whom they talk to
 */

/**
 * News from the program. place is what a click on it should open.
 * @typedef {Message & { place: 'you' | 'staff' | 'food' | 'traps' | 'neighbors' | 'money' | 'cats' | 'plans' | 'houses', about?: Employee | Applicant }} Notice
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
 * @typedef {{ food: number, wages: number, clinic: number, donations: number, loans: number, other: number }} Ledger
 */

/**
 * Food during one day, in ounces. cats is how many the staff counted.
 * @typedef {{ out: number, stolen: number, cats: number }} FoodLog
 */

/** @typedef {keyof typeof import('./messages.js').REASONS} Cause what made confidence change */
/** @typedef {{ day: number, amount: number, reason: string, cause: Cause, count: number }} ConfidenceChange count is how many cats it is about, or 1 */

/** @typedef {'food' | 'neighbors' | 'loans'} WarningNeed what the last warning is about */
/**
 * The city's last warning (last-warning.js).
 * @typedef {object} Warning
 * @property {WarningNeed} need
 * @property {Partial<Record<Cause, number>>} counts what it was for, and how often
 * @property {number} firstDay
 * @property {number} until the last day
 * @property {boolean} dismisses whether the player is dismissed for not doing it; not close to the end of the year
 * @property {boolean[]} fed for each day that has ended, whether there was food
 */
/**
 * How things stand on the street, for the last warning.
 * @typedef {object} StreetNow
 * @property {number} today
 * @property {boolean} manyThin
 * @property {number} close neighbors who are close to complaining
 * @property {number} lastComplaint the day of the latest one, -Infinity if there was none
 * @property {number} overdue loans that were not paid back in time
 */

/**
 * What bothers a neighbor most; "nothing" if they are hardly bothered.
 * @typedef {'noise' | 'mess' | 'crowd' | 'body' | 'nothing'} Annoyance
 */
/**
 * Someone who lives on the street (neighbors.js).
 * @typedef {object} Resident
 * @property {Neighbor} neighbor the simulator's record
 * @property {string} name
 * @property {PersonLook} look
 * @property {Annoyance | null} reason what they said when the player last talked to them
 * @property {number} talkedDay 0 if never
 * @property {number} yardUntil the last day staff clean their yard, 0 if never
 * @property {number} yardDay the last day it was cleaned
 * @property {number} lastComplaint day
 * @property {boolean} warned the player has been told that they are close to complaining
 */
/**
 * One of the player's traps (traps.js).
 * @typedef {object} TrapPlace
 * @property {number} id 1 for the first
 * @property {Point | null} spot null while it is in the storeroom
 * @property {Trap | null} open the simulator's trap, while it is open
 * @property {number} openedDay the last day it was opened
 * @property {Set<number>} came ids of the cats that were close enough to smell it that day
 * @property {Catch | null} last what it had in it the last time it closed
 * @property {number} emptyRun how many times in a row it was empty at this spot
 * @property {number} placedDay the day it was put there
 * @property {number} shutDays how many days in a row nobody has opened it there
 */
/**
 * What a trap is doing, or why it is shut or empty. `who` is the person it waits for.
 * @typedef {{ kind: 'caught' | 'open' | 'neutered' | 'before' | 'nursing' | 'few' | 'shy' | 'nobody' | 'money' }
 *   | { kind: 'wait' | 'off' | 'dayOff' | 'sick' | 'unpaid', who: Employee | null }} TrapState
 */
/**
 * What became of the cat in a trap: neutered, already neutered before, or
 * a nursing mother let go.
 * @typedef {'empty' | 'neutered' | 'before' | 'nursing'} Catch
 */

// ---------- animals other than cats ----------
/** @typedef {'dog' | 'raccoon' | 'opossum' | 'skunk' | 'fox' | 'coyote'} RegularKind */
/** @typedef {RegularKind | 'rat' | 'rabbit' | 'bird' | 'hawk' | 'owl'} AnimalKind */
/** @typedef {'swoop' | 'ground' | 'run' | 'still' | 'forage' | 'home' | 'prowl' | 'chase' | 'rest' | 'wander' | 'eat' | 'hunt'} AnimalActivity */
/**
 * An animal as the simulator has it. It is a new one for every visit.
 * @typedef {{ x: number, y: number } & Record<string, any>} AnimalBody
 */
/**
 * An animal that comes back (animals.js).
 * @typedef {object} Regular
 * @property {number} id
 * @property {RegularKind} kind
 * @property {string} name
 * @property {string} mark how people tell it from others of its kind
 * @property {string | null} owner the neighbor a dog belongs to
 * @property {number | null} drive how keen a dog is to chase cats, 0 to 1; null before its first visit
 * @property {number[]} days on which somebody saw it
 * @property {StoryEntry[]} story oldest first
 */
/**
 * A regular's time on the map, from when it comes until it leaves.
 * @typedef {object} Visit
 * @property {Regular} regular
 * @property {number | null} lastSeen the last day somebody saw it on this visit
 * @property {boolean} told there is a line in its story about this visit
 * @property {Cat | null} chasing the cat it is chasing, or chased last
 * @property {boolean} chaseTold that chase is in its story
 * @property {{ names: string[], entry: StoryEntry } | null} chased today's line about chases
 */
/** @typedef {'fought' | 'bit' | 'sprayed' | 'backedOff' | 'drivenOff' | 'killed' | 'took'} EncounterKind */
/**
 * Something that happened between a cat and another animal (stories.js).
 * @typedef {object} Encounter
 * @property {string} kind of the other animal
 * @property {EncounterKind} what
 * @property {Cat} cat
 * @property {string} name
 * @property {boolean | null} seen null if stories.js has not worked it out, as for a death
 */

// ---------- sound (soundscape.js, sounds.js, speaker.js) ----------
/** @typedef {'clear' | 'rain' | 'snow' | 'storm'} Sky */
/** @typedef {'click' | 'trap' | 'coins' | 'meow' | 'youngMeow' | 'asking' | 'purr' | 'hiss'} SoundName */
/** @typedef {'slurred' | 'twoNotes' | 'trill' | 'coo' | 'geese' | 'chirps'} Song */
/** @typedef {{ every: number, loud: number, pitch: number, rise: number }} Wind seconds between gusts, loudness, Hz, and seconds to rise */
/**
 * The quiet music of a season.
 * @typedef {object} QuietNotes
 * @property {number[]} notes in Hz
 * @property {number} chord how many sound together
 * @property {number} every seconds between them, about
 * @property {number} long seconds until one has died away
 * @property {number} attack seconds until it is at its loudest
 * @property {[number, number][]} tones higher tones in it: how many times as high, and how loud
 * @property {number} echo
 * @property {number} loud
 */
/** @typedef {{ name: string, birds: number, songs: Song[], crickets: number, bugs: number, owl: number, leaves: number, wind: Wind, music: QuietNotes }} SeasonSound */
/**
 * What the background is made of at one moment. How much there is of each sound is from 0 to 1,
 * and more than 1 for the rain of a storm.
 * @typedef {Omit<SeasonSound, 'name'> & { season: number, weather: Sky, day: number, air: number, howl: number, thunder: number, rain: number, muffled: boolean }} Mix
 */

/**
 * What became of the cats in one game (review.js).
 * @typedef {{ start: number, now: number, born: number, came: number, died: number, left: number, homes: number, taken: number }} CatSums
 */
/** @typedef {{ cause: Cause, amount: number }} CauseSum confidence gained or lost for one cause, all in all */

/** @typedef {'cats' | 'offer' | 'petition' | 'frost'} EventKind */
/** @typedef {'all' | 'half' | 'none' | 'match' | 'letGo' | 'meeting' | 'talk' | 'boxes' | 'without'} EventChoice */
/**
 * Something big that the player hears of some days before (events.js).
 * @typedef {object} YearEvent
 * @property {EventKind} kind
 * @property {number} heard the day the player hears of it
 * @property {number} starts
 * @property {number} ends its last day
 * @property {EventChoice | null} choice null until the player has chosen
 * @property {Employee | null} employee who has another offer
 * @property {boolean} over whether it is over, or was called off
 */
