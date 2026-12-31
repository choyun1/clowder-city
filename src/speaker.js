// Plays the sounds in the browser: the volumes, the recordings, and silence in a hidden tab.
// What is played, and when, is decided in soundscape.js.
import { MADE, createBackground, loopOf } from './sounds.js';
import meow from './recordings/meow.mp3';
import youngMeow from './recordings/meow-young.mp3';
import asking from './recordings/meow-asking.mp3';
import purr from './recordings/purr.mp3';
import hiss from './recordings/hiss.mp3';
import rain from './recordings/rain.mp3';

const RECORDINGS = { meow, youngMeow, asking, purr, hiss, rain }, // as text, put in by tools/build.mjs
  KEPT = 'clowder-city-sound', // where the browser remembers the volumes
  AHEAD = 0.7, // seconds of the background that are planned at a time
  // at full volume; found by ear in the samples
  EFFECTS_LOUD = 1.6,
  CATS_LOUD = 0.5,
  BACKGROUND_LOUD = 4;

function remembered() {
  const usual = { muted: false, background: 60, effects: 70 };
  try {
    const kept = JSON.parse(localStorage.getItem(KEPT)) ?? {},
      volume = name =>
        Number.isFinite(kept[name]) ? Math.max(0, Math.min(100, kept[name])) : usual[name];
    return {
      muted: kept.muted === true,
      background: volume('background'),
      effects: volume('effects'),
    };
  } catch {
    return usual; // nothing kept, or the browser does not allow it
  }
}

/**
 * @param {number} seed for the chance in the background
 * @param {() => void} changed called when the sound starts or stops
 */
export function createSpeaker(seed, changed) {
  const settings = remembered();
  let ctx = null, // made at the first click, because a browser allows no sound before that
    main,
    effects,
    back,
    background,
    backgroundShare = 0;
  const buffers = {};

  function setVolumes() {
    if (!ctx) return;
    // squared, because that is closer to how loud a volume seems
    const power = name => (settings[name] / 100) ** 2,
      set = (node, value) => node.gain.setTargetAtTime(value, ctx.currentTime, 0.05);
    set(main, settings.muted ? 0 : 1);
    set(effects, power('effects') * EFFECTS_LOUD);
    set(back, power('background') * BACKGROUND_LOUD * backgroundShare);
  }
  // Muted or in a hidden tab, nothing runs at all.
  function wakeOrSleep() {
    if (!ctx) return;
    // asked every time, because an earlier change may still be under way
    if (settings.muted || document.hidden) ctx.suspend().catch(() => {});
    else ctx.resume().catch(() => {});
  }
  async function load(name, text) {
    const bytes = Uint8Array.from(atob(text), letter => letter.charCodeAt(0));
    buffers[name] = await ctx.decodeAudioData(bytes.buffer);
  }
  document.addEventListener('visibilitychange', wakeOrSleep);

  return {
    settings,
    get state() {
      return ctx?.state ?? 'none';
    },
    // Call when the player clicks or presses a key.
    start() {
      if (ctx) return wakeOrSleep();
      if (!window.AudioContext) return;
      ctx = new AudioContext();
      ctx.onstatechange = changed;
      [main, effects, back] = [ctx.createGain(), ctx.createGain(), ctx.createGain()];
      main.gain.value = effects.gain.value = back.gain.value = 0;
      effects.connect(main);
      back.connect(main);
      main.connect(ctx.destination);
      background = createBackground(ctx, back, seed);
      for (const [name, text] of Object.entries(RECORDINGS))
        load(name, text)
          .then(() => name === 'rain' && background.setRain(loopOf(ctx, buffers.rain)))
          .catch(() => {}); // the game goes on without this sound
      setVolumes();
      wakeOrSleep();
    },
    play(name) {
      if (ctx?.state !== 'running' || settings.muted) return;
      const t = ctx.currentTime + 0.01;
      if (MADE[name]) return MADE[name](ctx, effects, t);
      if (!buffers[name]) return; // still loading
      const source = ctx.createBufferSource(),
        level = ctx.createGain();
      source.buffer = buffers[name];
      level.gain.value = CATS_LOUD;
      source.connect(level).connect(effects);
      source.start(t);
    },
    // Call a few times a second with what soundscape.js wants to be heard.
    keepUp({ loud, mix }) {
      if (ctx?.state !== 'running') return;
      if (loud !== backgroundShare) {
        backgroundShare = loud;
        setVolumes();
      }
      background.set(mix);
      background.plan(ctx.currentTime, ctx.currentTime + AHEAD);
    },
    change(changes) {
      Object.assign(settings, changes);
      setVolumes();
      wakeOrSleep();
      try {
        localStorage.setItem(KEPT, JSON.stringify(settings));
      } catch {
        // the browser does not allow it, so the volumes last until the page closes
      }
    },
  };
}
