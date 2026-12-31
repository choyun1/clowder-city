# Sound

Status: written 2026-12-31 with AI help, for [#47](https://github.com/choyun1/clowder-city/issues/47). Cho chose the recommended answer to every question in section 4 the same day, which is a go for building it. It is built, on top of the new bottom bar (section 7). Cho listened to three rounds of
[samples](https://claude.ai/artifact/VfUrRP6DVjoYwRgLWc2a5P) that day and decided what section 1 lists. The fourth round, with the wind and the storms, is on the same page.

## In short

**The problem.** The game makes no sound, and Cho said after playing that this does not help. A street full of cats feels far away when it is silent.

**The proposal.** Add the sounds Cho has heard: soft clicks, a quiet background that follows the season, the hour, and the weather, a few sounds from the one cat you follow, a trap that
closes, and coins. News stays silent. A mute button and two volumes control it. Sound only listens to the game and never changes it, so the same seed and the same choices still give the same game.

## Terms

- **Background**: everything that plays by itself: birds, crickets, cicadas, an owl, wind, rain, thunder, and the quiet notes.
- **Quiet notes**: the sparse music under the background.
- **Followed cat**: the one cat the player can choose to follow. Its big moments already become news.
- **Storm**: the heaviest weather in the simulator. The game shows it as heavier rain and a darker map.
- **Snowfall**: snow in winter with no break longer than 3 hours.

## 1. Decided by Cho (2026-12-31)

| Question | Answer |
|---|---|
| News | No sounds, because there are too many. A notification has to be clear by sight |
| Clicks | Round and quiet |
| Birds and rain | Sparse and quiet |
| Seasons | Each sounds different: spring is warm, summer vibrant, fall cozy, and winter crystalline |
| Wind | It comes and goes. A zephyr in spring, hardly any in summer outside thunderstorms, dry rustling in fall, and more in winter |
| Snow | It muffles the background, clearly enough to notice |
| Winter storms | The wind sometimes howls, not too loudly. Some snowfalls count as storms for the sound, because real winter storms are uncommon (section 3) |
| Cats | Silent on the map. Perhaps the followed cat makes sounds |
| Traps and coins | Both make a sound, the coins with a little reverb |
| Filling a bowl | No sound |

## 2. What plays, and when

| Sound | When | At 3x and 8x |
|---|---|---|
| Click | A button is pressed | Yes |
| Trap | A cat walks into one of your traps, at that moment and not when the trap is checked | Yes |
| Coins | A grant, a fundraiser, a loan, or the council's emergency money arrives. Not the daily donations | Yes |
| Meow | You start to follow a cat. Young cats have another voice | Yes |
| Asking meow | The followed cat goes hungry | No |
| Purr | You or someone on your staff starts to play with the followed cat | No |
| Hiss | The followed cat gets into a fight | No |
| Background | All the time | Yes |

- **The followed cat is heard at most once in 30 seconds,** apart from the meow when you choose it. The 30 seconds are a guess.
- **While the game is paused,** the background plays at half its loudness, and clicks still sound.
- **In another browser tab,** the game already stops. The sound would go on by itself, so it is stopped too.
- **A browser allows sound only after a click.** The button on the opening card is that click.

## 3. The background

It reads three things from the game, a few times a second: the season, the hour with the times of first and last light, and the weather. All of them already exist in the simulator.

| | By day | By night | Wind | Quiet notes |
|---|---|---|---|---|
| Spring | Songbirds, most around first light | A few crickets | A zephyr about every 11 seconds | Soft pairs of notes |
| Summer | Lively birds, a dove, cicadas | Many crickets | None on a clear day | Bright and plucked |
| Fall | A few chirps, geese far away | Slow crickets, an owl | Gusts that rustle dry leaves | Low, close chords |
| Winter | A chickadee once in a while | An owl | Stronger gusts | Small glass bells |

**Weather.** You hear what the map shows. The simulator draws all wet weather as snow in winter and as rain in the other seasons, so the sound follows the same rule. I ran only the weather, with nobody playing, for a
year on each of 16 streets (`tools/weather-check.mjs`, seeds 1001 to 1016; `results/weather-check-2026-12-31.jsonl`). A season is 14 days, or 336 hours:

| | Falls of rain or snow, on average | Hours of it, on average | Streets with a storm |
|---|---|---|---|
| Spring | 4.2 | 91 | 7 of 16 |
| Summer | 3.6 | 94 | 6 of 16 |
| Fall | 4.7 | 101 | 9 of 16 |
| Winter | 3.9 | 82 | 4 of 16 |

- **Rain is heard for more than a quarter of the time outside winter,** so it has to stay quiet.
- **Snow has no sound of its own, but it muffles the background while it falls,** as Cho asked. Birds, wind, and the quiet notes lose nearly all of their high part and seem far away. (Cho found a first, weaker version too weak.) Clicks and the other sounds stay as they
  are. Snow that only lies on the ground muffles nothing, because otherwise much of the winter would lose its crystalline sound.
- **The wind howls in every winter storm and in half of the other snowfalls,** which makes about 2 a winter. The seed and the day the snowfall began decide which, so it does not
  change halfway, and a game that is played again sounds the same. The half is a guess.
- **A storm in spring or summer has thunder,** quieter in spring. A storm in fall has heavy rain and gusts. Nothing flashes on the map.

**At high speeds.** At 8x a day lasts 7.5 seconds, so birds and crickets would take turns every few seconds, and a storm of 6 hours would be over in 2. At 3x and 8x, therefore:

- the background plays the daytime mix of the season all the time, a little quieter
- weather that has begun is heard for at least 5 seconds, and fades in and out over 2 (guesses)
- the first thunder comes within a second of the storm

## 4. Questions for Cho

Cho chose the recommended answer to each on 2026-12-31.

1. **Which click?**
   - **Round tap (recommended).** It is low and short. Of the two, it should be the harder one to tire of.
   - Water drop. It rises, which makes it more playful and easier to notice.
2. **Do windows get their own sounds?**
   - **No (recommended).** The click that opens a window is already heard, and a second sound on top doubles the number of sounds.
   - Yes: a short rise when a window opens and a fall when it closes. That would tell the two apart without looking.
3. **Does the followed cat make sounds?**
   - **Yes, as in section 2 (recommended).** Hearing only that cat gives you a reason to follow one, and it stays seldom.
   - No cat sounds at all. That is the calmest choice, and saves about 170 KB.
4. **How do you control the sound?**
   - **A mute button beside the speeds, the M key, and two volumes in a small window (recommended):** one for the background and one for everything else. The browser remembers them.
   - A mute button and one volume. That is simpler, but anyone who likes the clicks and not the birds has to lose both.
   - Either way, the sound is on in a new game.

## 5. How it is built

- **`src/sounds.js`** makes the sounds. It comes from the samples page, knows nothing about the game, and has its own seeded random numbers, so it never uses `Math.random` or the game's numbers.
- **`src/soundscape.js`** decides what to play from what the game tells it. It has no access to the page, so it can be tested in Node.
- **`src/colony.js`** gets one new function that reports the sky as the map draws it: rain, snow, or storm.
- **`src/stories.js`, `src/traps.js`, and `src/program.js`** report the moments in section 2 as they happen. What they report today is not enough: a catch is known only when the trap is checked, up to 3 hours later;
  playing with a cat is reported when it ends; and the news leaves out a second fight on the same day.
- **`src/speaker.js`** plays the sounds in the browser. It keeps the volumes and stops the sound when the tab is hidden.
- **`src/main.js`** connects the clicks and the controls.
- **Recordings** go in `src/recordings/`, with a list of the source, author, and license of each. All are CC0 or public domain. The build puts them into the page, which stays one file.
- **Size.** With the five cat recordings and the rain, the recordings are 259 KB, or 345 KB once they are inside the page. The page grows from 776 KB to about 1.1 MB. Everything else is made in code.
- **Order.** The controls belong in the new bottom bar (pull request 49), so that has to be merged first.

**Checks.** A test plays the same seed and choices with the sound on and off and compares the two games. Others check that a muted game starts no sounds, that the followed cat keeps to its 30 seconds,
that a trap is heard in the step the cat walks in, and that every recording is in the list of licenses. `npm run smoke` checks in Chromium that the background starts, the mute button works, and a hidden tab is silent. No test can tell whether it sounds good: that is for Cho, in the game.

## 6. Left out for now

Sounds for news and for a cat that passes away, footsteps, cars, dogs and other animals, and lightning on the map.

## 7. What came of it (2026-12-31)

- Everything in section 2 is in the game. The two volumes appear above the mute button while the mouse or the keyboard is on it, and a click on the button mutes.
- The page grew from about 776 KB to about 1.1 MB, as expected.
- While the sound is muted or the tab is hidden, the browser's sound engine is stopped altogether, so it costs nothing.
- The first click, on the opening card, starts the sound but is not heard itself.
- The volumes at the start (60 for the background and 70 for everything else, of 100) are guesses. Cho has heard the sounds only on the samples page, and not yet in the game.

## Review (2026-12-31)

A new agent, given only this note, the code, the data, and the samples, tried to break it. It found:

- winter rain and fall snow that would not have matched what the map draws (the sound now follows the map)
- weather that would pass too fast to be heard at 8x (now a shortest length)
- that winter storms do happen: the first 8 streets had none, and 4 of 8 more did (now 16 streets in the table, and a rule for winter storms)
- a howl that could have started or stopped in the middle of a snowfall (now decided once)
- a trap that would have been heard up to 3 hours late, and a purr that would have come after the play was over (now their own signals)
- changes to three files that the note had left out, a wrong reason for silence in a hidden tab, the council's money missing from the coins, and an overstated share of rain (corrected)

No point is disputed. The muffling by snow was added after the review. The review confirmed the sizes and the numbers of the first 8 streets. It is Claude checking Claude, and does not replace a review by Cho.
