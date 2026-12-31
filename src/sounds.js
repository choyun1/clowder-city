// @ts-check
// The sounds that are made in code: clicks, a trap, coins, and the background. Each is a
// function of the audio context, where to send it, and when it starts. What plays and when
// is decided in soundscape.js. The sounds were chosen by ear from samples
// (docs/design/sound.md), so every number here is a matter of taste.

/** @typedef {BaseAudioContext} Ctx */

const WINTER = 3;

// Chance for sounds alone: which bird sings, how strong a gust is. It is separate from the
// game's random numbers, so that sound cannot change a game.
/** @param {number} seed */
export function makeChance(seed) {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
/** @type {WeakMap<Ctx, AudioBuffer>} */
const noises = new WeakMap(); // four seconds of noise for each context
/** @param {Ctx} ctx */
function noiseOf(ctx) {
  if (!noises.has(ctx)) {
    const chance = makeChance(7),
      buffer = ctx.createBuffer(1, ctx.sampleRate * 4, ctx.sampleRate),
      data = buffer.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = chance() * 2 - 1;
    noises.set(ctx, buffer);
  }
  return /** @type {AudioBuffer} */ (noises.get(ctx));
}
// one tone that starts at once and dies away
/**
 * @param {Ctx} ctx
 * @param {AudioNode} out
 * @param {number} t
 * @param {{ hz: number, to?: number, loud: number, seconds: number, attack?: number }} how
 */
function tone(ctx, out, t, { hz, to = hz, loud, seconds, attack = 0.004 }) {
  const wave = ctx.createOscillator(),
    level = ctx.createGain();
  wave.frequency.setValueAtTime(hz, t);
  if (to !== hz) wave.frequency.exponentialRampToValueAtTime(to, t + seconds);
  level.gain.setValueAtTime(0, t);
  level.gain.linearRampToValueAtTime(loud, t + attack);
  level.gain.exponentialRampToValueAtTime(0.0001, t + seconds);
  wave.connect(level).connect(out);
  wave.start(t);
  wave.stop(t + seconds + 0.02);
}
// a short burst of filtered noise
/**
 * @param {Ctx} ctx
 * @param {AudioNode} out
 * @param {number} t
 * @param {{ hz: number, narrow?: number, loud: number, seconds: number, attack?: number, kind?: BiquadFilterType }} how
 */
function puff(ctx, out, t, { hz, narrow = 1, loud, seconds, attack = 0.002, kind = 'bandpass' }) {
  const source = ctx.createBufferSource(),
    filter = ctx.createBiquadFilter(),
    level = ctx.createGain();
  source.buffer = noiseOf(ctx);
  filter.type = kind;
  filter.frequency.value = hz;
  filter.Q.value = narrow;
  level.gain.setValueAtTime(0, t);
  level.gain.linearRampToValueAtTime(loud, t + attack);
  level.gain.exponentialRampToValueAtTime(0.0001, t + seconds);
  source.connect(filter).connect(level).connect(out);
  source.start(t, (t * 1.37) % 3, seconds + 0.05);
}
// A small room: noise that dies away, for the echo behind a sound.
/** @type {WeakMap<AudioNode, ConvolverNode>} */
const rooms = new WeakMap();
/**
 * @param {Ctx} ctx
 * @param {AudioNode} out
 */
function roomOf(ctx, out) {
  if (!rooms.has(out)) {
    const chance = makeChance(21),
      length = Math.floor(ctx.sampleRate * 1.8),
      buffer = ctx.createBuffer(2, length, ctx.sampleRate),
      room = ctx.createConvolver(),
      dull = ctx.createBiquadFilter();
    for (let side = 0; side < 2; side++) {
      const data = buffer.getChannelData(side);
      for (let i = 0; i < length; i++) data[i] = (chance() * 2 - 1) * Math.exp((-5.5 * i) / length);
    }
    room.buffer = buffer;
    dull.type = 'lowpass';
    dull.frequency.value = 4200;
    room.connect(dull).connect(out);
    rooms.set(out, room);
  }
  return /** @type {ConvolverNode} */ (rooms.get(out));
}
/** @type {Record<'click' | 'coins' | 'trap', (ctx: Ctx, out: AudioNode, t: number) => void>} */
export const MADE = {
  // It has no noise in it and starts over a few thousandths of a second, because a sudden
  // start is what makes a click sound sharp.
  click(ctx, out, t) {
    tone(ctx, out, t, { hz: 300, to: 210, loud: 0.13, seconds: 0.1, attack: 0.009 });
  },
  coins(ctx, out, t) {
    const room = roomOf(ctx, out),
      echo = ctx.createGain(),
      all = ctx.createGain();
    echo.gain.value = 0.109;
    all.connect(out);
    all.connect(echo).connect(room);
    [
      [0, 2100],
      [0.07, 2800],
      [0.16, 2350],
    ].forEach(([after, hz], i) => {
      tone(ctx, all, t + after, { hz, loud: 0.12 - i * 0.02, seconds: 0.3, attack: 0.002 });
      tone(ctx, all, t + after, { hz: hz * 1.51, loud: 0.03, seconds: 0.15, attack: 0.002 });
    });
  },
  trap(ctx, out, t) {
    puff(ctx, out, t, { hz: 2600, narrow: 4, loud: 0.45, seconds: 0.03, attack: 0.001 });
    tone(ctx, out, t + 0.07, { hz: 240, to: 150, loud: 0.3, seconds: 0.12, attack: 0.002 });
    for (const hz of [710, 1130, 1890])
      tone(ctx, out, t + 0.07, { hz, loud: 0.05, seconds: 0.2, attack: 0.001 });
  },
};

// The end of the recording fades into its start, so that it can repeat.
/**
 * @param {Ctx} ctx
 * @param {AudioBuffer} recording
 */
export function loopOf(ctx, recording) {
  const rate = recording.sampleRate,
    skip = Math.floor(rate * 0.2), // the silence that MP3 adds at both ends
    fade = rate * 2,
    from = recording.getChannelData(0),
    length = from.length - 2 * skip - fade,
    loop = ctx.createBuffer(1, length, rate),
    to = loop.getChannelData(0);
  for (let i = 0; i < length; i++)
    to[i] =
      i < fade
        ? from[skip + i] * Math.sqrt(i / fade) + from[skip + length + i] * Math.sqrt(1 - i / fade)
        : from[skip + i];
  return loop;
}

// Everything that plays by itself. `set` takes a mix from soundscape.js, and `plan`, called a
// few times a second, starts what comes next.
/**
 * @param {Ctx} ctx
 * @param {AudioNode} speakers
 * @param {number} seed
 */
export function createBackground(ctx, speakers, seed) {
  // Falling snow muffles everything: it takes away the high part of the sound and some of the rest.
  const out = ctx.createBiquadFilter(),
    second = ctx.createBiquadFilter(),
    hush = ctx.createGain();
  out.type = 'lowpass';
  out.frequency.value = 18000;
  out.Q.value = 0.3;
  second.type = 'lowpass';
  second.frequency.value = 18000;
  second.Q.value = 0.5;
  out.connect(second).connect(hush).connect(speakers);
  const chance = makeChance(seed);
  const loopNoise = (
    /** @type {BiquadFilterType} */ kind,
    /** @type {number} */ hz,
    /** @type {number} */ narrow,
    rate = 1,
  ) => {
    const source = ctx.createBufferSource(),
      filter = ctx.createBiquadFilter(),
      level = ctx.createGain();
    source.buffer = noiseOf(ctx);
    source.loop = true;
    source.playbackRate.value = rate;
    filter.type = kind;
    filter.frequency.value = hz;
    filter.Q.value = narrow;
    level.gain.value = 0;
    source.connect(filter).connect(level).connect(out);
    source.start();
    return { source, filter, level: level.gain };
  };
  const air = loopNoise('lowpass', 260, 0.4),
    wind = loopNoise('bandpass', 420, 0.9, 0.83),
    bugs = loopNoise('bandpass', 5200, 9, 0.91),
    howls = [loopNoise('bandpass', 430, 22, 0.77), loopNoise('bandpass', 640, 26, 0.7)];
  /** @type {AudioParam | null} */
  let rain = null;
  /** @type {Mix | null} */
  let planned = null; // the mix that is playing
  let next = {
    gust: 0,
    bird: 0.6,
    bug: 1.5,
    owl: 2,
    crickets: [0, 0.2],
    drop: 0,
    thunder: 1.5,
    note: 1,
  };
  const placed = (
    /** @type {number} */ side,
    /** @type {number} */ loud,
    /** @type {number} */ muffled,
  ) => {
    // somewhere to the left or right, near or far
    const pan = ctx.createStereoPanner(),
      level = ctx.createGain(),
      filter = ctx.createBiquadFilter();
    pan.pan.value = side;
    level.gain.value = loud;
    filter.type = 'lowpass';
    filter.frequency.value = muffled;
    filter.connect(level).connect(pan).connect(out);
    return filter;
  };
  const crickets = [
    [-0.6, 0.012, 4350, 0.62],
    [0.5, 0.007, 4080, 0.83],
  ].map(([side, loud, hz, every]) => ({ to: placed(side, loud, 8000), hz, every }));
  const drops = [-0.6, 0, 0.6].map(side => placed(side, 1.1, 3500));
  // A whistle that glides from pitch to pitch. The numbers after `loud` come in pairs: seconds
  // after the start, and Hz.
  /**
   * @param {AudioNode} to
   * @param {number} t
   * @param {number} loud
   * @param {...number} glide
   */
  function slide(to, t, loud, ...glide) {
    const wave = ctx.createOscillator(),
      level = ctx.createGain(),
      end = glide[glide.length - 2];
    wave.frequency.setValueAtTime(glide[1], t);
    for (let i = 2; i < glide.length; i += 2)
      wave.frequency.linearRampToValueAtTime(glide[i + 1], t + glide[i]);
    level.gain.setValueAtTime(0, t);
    level.gain.linearRampToValueAtTime(loud, t + Math.min(0.02, end / 3));
    level.gain.setValueAtTime(loud, t + end * 0.65);
    level.gain.linearRampToValueAtTime(0, t + end);
    wave.connect(level).connect(to);
    wave.start(t);
    wave.stop(t + end + 0.01);
  }
  /** @type {Record<Song, (to: AudioNode, t: number) => void>} */
  const SONGS = {
    slurred(to, t) {
      // like an American robin
      for (let i = 0, n = 2 + Math.floor(chance() * 3); i < n; i++) {
        const hz = 2100 + chance() * 700;
        slide(to, t, 1, 0, hz, 0.1, hz + 450 * (chance() - 0.3), 0.22, hz - 250);
        t += 0.34 + chance() * 0.1;
      }
    },
    twoNotes(to, t) {
      // like a chickadee's song
      slide(to, t, 0.8, 0, 3750, 0.38, 3700);
      slide(to, t + 0.45, 0.75, 0, 3230, 0.42, 3200);
    },
    trill(to, t) {
      // like a sparrow
      const hz = 2900 + chance() * 500;
      for (let i = 0; i < 9; i++) slide(to, t + i * 0.085, 0.6, 0, hz + 500, 0.055, hz - 200);
    },
    coo(to, t) {
      // like a mourning dove
      slide(to, t, 1.5, 0, 460, 0.18, 620, 0.4, 480);
      for (const after of [0.75, 1.4, 2.05]) slide(to, t + after, 1.3, 0, 470, 0.1, 485, 0.42, 465);
    },
    geese(to, t) {
      // a few geese far overhead
      for (let i = 0, n = 5 + Math.floor(chance() * 4); i < n; i++) {
        const hz = 430 + chance() * 90,
          after = i * 0.3 + chance() * 0.12;
        for (const [k, loud] of [
          [1, 0.5],
          [2, 0.5],
          [3, 0.25],
        ])
          slide(to, t + after, loud, 0, hz * k, 0.06, hz * k * 1.25, 0.2, hz * k * 1.1);
      }
    },
    chirps(to, t) {
      for (let i = 0, n = 2 + Math.floor(chance() * 3); i < n; i++)
        slide(to, t + i * 0.27, 0.7, 0, 3300, 0.04, 4200, 0.09, 3100);
    },
  };
  return {
    /** @param {AudioBuffer} buffer */
    setRain(buffer) {
      if (rain) return;
      const source = ctx.createBufferSource(),
        level = ctx.createGain();
      source.buffer = buffer;
      source.loop = true;
      level.gain.value = 0;
      source.connect(level).connect(out);
      source.start();
      rain = level.gain;
      if (planned) this.set(planned);
    },
    /**
     * @param {Mix} m
     * @param {number} [t]
     * @param {number} [smooth] seconds a change takes, about
     */
    set(m, t = ctx.currentTime, smooth = 0.6) {
      if (planned && (planned.season !== m.season || planned.weather !== m.weather)) {
        for (const { level } of [wind, bugs, ...howls]) {
          level.cancelScheduledValues(t);
          level.setTargetAtTime(0, t, 0.5);
        }
        Object.assign(next, {
          bird: t + 0.4,
          bug: t + 0.8,
          owl: t + 2,
          note: t + 1,
          gust: t + 0.8,
          thunder: t + 0.8,
        });
      }
      planned = m;
      for (const filter of [out, second])
        filter.frequency.setTargetAtTime(m.muffled ? 1000 : 18000, t, smooth * 1.5);
      hush.gain.setTargetAtTime(m.muffled ? 0.65 : 1, t, smooth * 1.5);
      air.level.setTargetAtTime(0.009 * m.air, t, smooth);
      rain?.setTargetAtTime(0.035 * m.rain, t, smooth);
    },
    // Plans what starts before `until`. Called a few times a second.
    /**
     * @param {number} from
     * @param {number} until
     */
    plan(from, until) {
      if (!planned) return;
      const mix = planned;
      if (next.gust < from - 1)
        next = {
          gust: from,
          bird: from + 0.3,
          bug: from + 1,
          owl: from + 1.5,
          crickets: [from, from + 0.2],
          drop: from,
          thunder: from + 1.5,
          note: from + 1,
        };
      while (next.gust < until) {
        // one gust: it rises, holds for a moment, and dies down to nothing
        const t = next.gust,
          { every, loud, pitch, rise } = mix.wind,
          strong = 0.45 + 0.55 * chance(),
          hold = rise * (1.5 + chance());
        wind.level.setTargetAtTime(loud * strong, t, rise);
        wind.level.setTargetAtTime(0, t + hold, rise * 0.9);
        wind.filter.frequency.setTargetAtTime(pitch * (0.7 + 0.6 * strong), t, rise);
        wind.filter.frequency.setTargetAtTime(pitch * 0.6, t + hold, rise * 1.5);
        if (mix.howl)
          howls.forEach(({ level, filter }, i) => {
            // a narrow band of noise that slides up and down
            const low = [380, 560][i],
              start = t + 0.3 + i * 0.7;
            level.setTargetAtTime([0.2, 0.09][i] * strong * mix.howl, start, 0.7);
            level.setTargetAtTime(0, start + 1.6 + chance(), 0.8);
            filter.frequency.setTargetAtTime(low * (1.2 + 0.35 * strong), start, 0.9);
            filter.frequency.setTargetAtTime(low * 0.9, start + 1.6, 1.1);
          });
        const rustles = Math.floor(34 * mix.leaves * strong); // dry leaves, one by one
        for (let i = 0; i < rustles; i++) {
          const near = chance();
          puff(ctx, drops[Math.floor(chance() * 3)], t + 0.4 + 3 * chance(), {
            hz: 2200 + chance() * 1800,
            narrow: 1.2,
            loud: 0.02 + 0.07 * near ** 2,
            seconds: 0.05 + chance() * 0.09,
            attack: 0.012,
          });
        }
        next.gust = t + every * (0.7 + 0.6 * chance());
      }
      while (next.thunder < until) {
        // a few overlapping rolls, the first the strongest
        const t = next.thunder;
        if (mix.thunder) {
          const near = (0.5 + 0.5 * chance()) * mix.thunder;
          for (let i = 0, after = 0; i < 6; i++) {
            puff(ctx, out, t + after, {
              kind: 'lowpass',
              hz: (330 - i * 38) * (0.6 + 0.4 * near),
              narrow: 0.5,
              loud: (0.3 * near) / (1 + i * 0.45),
              seconds: 1.6 + chance() * 1.4,
              attack: 0.05 + 0.12 * i,
            });
            after += 0.25 + chance() * 0.6;
          }
        }
        next.thunder = t + 8 + chance() * 8;
      }
      while (next.bird < until) {
        const t = next.bird;
        if (mix.birds > 0.02) {
          const far = chance(),
            to = placed(chance() * 1.6 - 0.8, 0.02 * (1 - 0.7 * far), 5000 - 2200 * far);
          SONGS[mix.songs[Math.floor(chance() * mix.songs.length)]](to, t);
          next.bird = t + (3 + chance() * 6) / Math.max(0.2, mix.birds);
        } else next.bird = t + 1;
      }
      crickets.forEach((c, i) => {
        while (next.crickets[i] < until) {
          const t = next.crickets[i];
          if (mix.crickets > 0.35 * i + 0.02)
            for (let k = 0; k < 3; k++)
              slide(
                c.to,
                t + k * 0.042,
                Math.min(1, 0.4 + mix.crickets * 0.6),
                0,
                c.hz,
                0.03,
                c.hz + 60,
              );
          next.crickets[i] =
            t + c.every * (1 + (1 - mix.crickets) * 0.8) * (0.96 + chance() * 0.08);
        }
      });
      while (next.drop < until) {
        // single drops on leaves and roofs
        const t = next.drop;
        if (mix.rain) {
          const near = chance();
          puff(ctx, drops[Math.floor(chance() * 3)], t, {
            hz: 700 + chance() * 1500,
            narrow: 2.5,
            loud: 0.05 + 0.2 * near ** 3,
            seconds: 0.03 + chance() * 0.03,
            attack: 0.003,
          });
        }
        next.drop = t + (mix.rain ? -Math.log(1 - chance()) / (6 * mix.rain) : 0.3); // about 6 a second in rain, 14 in a storm
      }
      while (next.bug < until) {
        // cicadas swell for a few seconds and stop
        const t = next.bug;
        if (mix.bugs > 0.1) {
          bugs.level.setTargetAtTime(0.025 * mix.bugs, t, 1.2);
          bugs.level.setTargetAtTime(0, t + 4, 0.8);
        }
        next.bug = t + 8 + chance() * 6;
      }
      while (next.note < until) {
        // the quiet music, higher by day than by night
        const t = next.note,
          { notes, chord, every, long, attack, tones, echo, loud } = mix.music;
        const low = mix.day < 0.5 && mix.season !== WINTER ? 0.5 : 1,
          first = Math.floor(chance() * notes.length);
        for (let i = 0; i < chord; i++) {
          // chords skip every other note, and start one after the other
          const hz = notes[(first + 2 * i) % notes.length] * (chord === 3 ? 1 : low);
          for (const [times, part] of [[1, 1], ...tones])
            for (const { to, much } of [
              { to: out, much: 1 },
              { to: roomOf(ctx, out), much: echo },
            ])
              tone(ctx, to, t + i * attack * 0.6, {
                hz: hz * times,
                loud: loud * part * much,
                seconds: long / Math.sqrt(times),
                attack,
              });
        }
        next.note = t + every * (0.6 + 0.8 * chance());
      }
      while (next.owl < until) {
        // like a great horned owl
        const t = next.owl;
        if (mix.owl > 0.1) {
          const to = placed(chance() * 1.4 - 0.7, 0.017 * mix.owl, 900);
          for (const [after, long] of [
            [0, 0.16],
            [0.32, 0.12],
            [0.52, 0.42],
            [1.25, 0.4],
            [1.95, 0.4],
          ])
            slide(to, t + after, 1, 0, 325, long / 2, 345, long, 318);
          next.owl = t + 13 + chance() * 12;
        } else next.owl = t + 3;
      }
    },
  };
}
