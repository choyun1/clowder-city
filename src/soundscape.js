// @ts-check
// Decides what is heard: what the background is made of, and when a cat, a trap, or coins
// sound. It only listens to the game. The sounds themselves are in sounds.js, and speaker.js
// plays them. The rules are from docs/design/sound.md; every number is a guess.
import * as colony from './colony.js';

// Cho's words for the seasons: spring is warm, summer vibrant, fall cozy, and winter
// crystalline.
// - `birds`, `crickets`, `bugs` (cicadas), `owl`, and `leaves` (that rustle in the wind) are
//   how much there is of each, from 0 to 1. `songs` are the birds.
// - The wind comes in single gusts with silence between them, one about `every` so many seconds.
// - In `music`, `chord` is how many notes sound together, `attack` how gently they start,
//   `tones` the higher tones in each note, and `echo` how much of it rings.
/** @type {SeasonSound[]} */
const SEASONS = [
  {
    name: 'spring',
    birds: 1,
    songs: ['slurred', 'twoNotes', 'trill', 'slurred'],
    crickets: 0.12,
    bugs: 0,
    owl: 0,
    leaves: 0.05,
    wind: { every: 11, loud: 0.022, pitch: 520, rise: 1.6 },
    // C major, in the middle, starting softly
    music: {
      notes: [196, 261.6, 293.7, 329.6, 392],
      chord: 2,
      every: 4.5,
      long: 5,
      attack: 0.35,
      tones: [[2, 0.15]],
      echo: 0.05,
      loud: 0.024,
    },
  },
  {
    name: 'summer',
    birds: 0.6,
    songs: ['chirps', 'trill', 'coo', 'chirps'],
    crickets: 1,
    bugs: 1,
    owl: 0,
    leaves: 0,
    wind: { every: 60, loud: 0, pitch: 450, rise: 1.5 },
    // G major, bright and plucked
    music: {
      notes: [392, 440, 493.9, 587.3, 659.3, 784],
      chord: 1,
      every: 1.5,
      long: 1.3,
      attack: 0.008,
      tones: [
        [2, 0.3],
        [4, 0.12],
      ],
      echo: 0.06,
      loud: 0.03,
    },
  },
  {
    name: 'fall',
    birds: 0.12,
    songs: ['chirps', 'geese'],
    crickets: 0.4,
    bugs: 0,
    owl: 0.3,
    leaves: 0.8,
    wind: { every: 7, loud: 0.014, pitch: 300, rise: 1 },
    // low, close chords, with little echo
    music: {
      notes: [146.8, 174.6, 220, 261.6, 329.6],
      chord: 3,
      every: 6,
      long: 6.5,
      attack: 0.5,
      tones: [[2, 0.08]],
      echo: 0.02,
      loud: 0.022,
    },
  },
  {
    name: 'winter',
    birds: 0.1,
    songs: ['twoNotes'],
    crickets: 0,
    bugs: 0,
    owl: 0.6,
    leaves: 0,
    wind: { every: 8, loud: 0.04, pitch: 620, rise: 1.2 },
    // small glass bells with a long echo
    music: {
      notes: [1174.7, 1318.5, 1568, 1760, 1975.5],
      chord: 1,
      every: 3,
      long: 3,
      attack: 0.003,
      tones: [
        [2.76, 0.25],
        [5.4, 0.08],
      ],
      echo: 0.2,
      loud: 0.014,
    },
  },
];
const SPRING = 0,
  SUMMER = 1,
  WINTER = 3;
const STORM_WIND = { every: 4, loud: 0.06, pitch: 420, rise: 0.8 }; // in every season
const DRYNESS = { clear: 1, rain: 0.2, snow: 0.2, storm: 0 }, // how much birds and insects are heard
  WETNESS = { clear: 0, rain: 1, snow: 0, storm: 2.4 };

const FAST = 3, // times; from this speed on the hours are no longer heard, nor the followed cat
  FAST_QUIETER = 0.7,
  PAUSED_QUIETER = 0.5,
  WEATHER_LASTS = 5, // seconds; at 8x, weather can be over in 2
  CAT_RESTS = 30, // seconds between two sounds of the followed cat
  DRY_SPELL = 3, // hours without snow before the next snow counts as another snowfall
  HOWLING = 0.5; // share of the snowfalls without a storm in which the wind howls

/** @param {number} x @param {number} from @param {number} to */
const between = (x, from, to) => Math.max(0, Math.min(1, (x - from) / (to - from)));
/** @param {number} x @param {number} middle @param {number} width */
const near = (x, middle, width) => Math.max(0, 1 - Math.abs(x - middle) / width);

/**
 * What the background is made of.
 * @param {{ season: number, hour: number, light: [number, number], weather: Sky, howls?: boolean }} now
 *   season 0 is spring; light is the hours of first and last light
 * @returns {Mix}
 */
export function mixAt({ season, hour, light: [dawn, dusk], weather, howls = false }) {
  const sound = SEASONS[season],
    day = between(hour, dawn - 0.7, dawn + 0.7) * (1 - between(hour, dusk - 0.7, dusk + 0.7)),
    storm = weather === 'storm',
    dry = DRYNESS[weather],
    windy = storm || howls;
  return {
    ...sound,
    season,
    weather,
    day,
    air: 0.35 + 0.4 * day,
    wind: windy ? STORM_WIND : sound.wind,
    howl: windy && season === WINTER ? 1 : 0,
    thunder: storm ? (season === SUMMER ? 1 : season === SPRING ? 0.4 : 0) : 0,
    rain: season === WINTER ? 0 : WETNESS[weather],
    muffled: season === WINTER && weather !== 'clear',
    leaves: sound.leaves * (storm ? 0.4 : dry),
    birds:
      sound.birds *
      dry *
      Math.min(1, day * 0.4 + near(hour, dawn + 0.6, 2) * 0.9 + near(hour, dusk - 0.8, 1.6) * 0.35),
    crickets: sound.crickets * dry * (1 - day),
    bugs: sound.bugs * dry * near(hour, (dawn + dusk) / 2 + 1, 5),
    owl: sound.owl * dry * (1 - day),
  };
}

/**
 * @param {number} seed
 * @param {(sound: SoundName) => void} play
 */
export function createSoundscape(seed, play) {
  let catAt = -Infinity, // the second the followed cat was last heard
    playing = false, // whether someone plays with it
    lastSnow = -Infinity, // the step
    howls = false, // in this snowfall
    /** @type {Sky} */
    heard = 'clear',
    since = -Infinity; // the second that weather was first heard

  /**
   * @param {SoundName} sound
   * @param {number} now
   * @param {number} speed
   */
  function fromCat(sound, now, speed) {
    if (speed >= FAST || now - catAt < CAT_RESTS) return;
    catAt = now;
    play(sound);
  }

  return {
    // Call after every step of the colony. `now` is in seconds on a real clock.
    /**
     * @param {{ stories: { moments: ('hungry' | 'fight')[], followed: Life | null }, program: { collectIncome: () => number[], isPlayedWith: (cat: Cat) => boolean, traps: { newlyShut: () => boolean } } }} game
     * @param {number} now
     * @param {number} speed
     */
    listen({ stories, program }, now, speed) {
      const step = colony.stepNow(),
        sky = colony.skyNow();
      if (colony.seasonIndex() === WINTER && sky !== 'clear') {
        // decided when the snow begins, so that it does not change halfway
        if (step - lastSnow > DRY_SPELL * colony.STEPS_PER_HOUR)
          howls = colony.randomFrom(colony.scatter(seed * 41 + colony.today()))() < HOWLING;
        lastSnow = step;
      }
      if (program.traps.newlyShut()) play('trap');
      if (program.collectIncome().length) play('coins');
      const { followed } = stories,
        played = Boolean(followed && program.isPlayedWith(followed.cat));
      if (played && !playing) fromCat('purr', now, speed);
      playing = played;
      for (const moment of stories.moments)
        fromCat(moment === 'fight' ? 'hiss' : 'asking', now, speed);
    },
    // The player has just begun to follow this cat.
    /** @param {Life} life @param {number} now */
    follow(life, now) {
      catAt = now;
      play(colony.isKitten(life.cat) ? 'youngMeow' : 'meow');
    },
    // Call a few times a second. How loud the background is, from 0 to 1, and what is in it.
    /**
     * @param {number} now
     * @param {number} speed
     * @param {boolean} running
     */
    background(now, speed, running) {
      const sky = colony.skyNow(),
        fast = speed >= FAST,
        light = colony.daylight();
      if (sky !== heard && (heard === 'clear' || now - since >= WEATHER_LASTS)) {
        heard = sky;
        since = now;
      }
      return {
        loud: (running ? 1 : PAUSED_QUIETER) * (fast ? FAST_QUIETER : 1),
        mix: mixAt({
          season: colony.seasonIndex(),
          hour: fast ? (light[0] + light[1]) / 2 : colony.hourNow(),
          light,
          weather: heard,
          howls: heard === 'snow' && howls,
        }),
      };
    },
  };
}
