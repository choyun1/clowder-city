# First playable version: "The feeder quit"

Status: waiting for Cho's answers (section 8). No game code exists yet.
Written 2026-12-29 with AI help; Cho has not reviewed it.

## In short

You run the cat program for one suburban colony. The person who fed the cats has just moved
away. You have $500 and one year (40 game days, about 4 and a half minutes at 3x) to keep **the city's
confidence** in you. If it runs out, you are dismissed.

I played this opening in the simulator on 4 maps, with no player. Four results shape the design:

1. **It is a real emergency.** With no new caretaker, 36 cats fell to about 15 in a week and
   about 3 in a year. The first cats leave on day 4, which is 60 to 80 seconds in at 1x.
   So the game should **start paused**.
2. **It can be saved.** With a new caretaker from the third day, every colony was still whole
   after a week.
3. **Trapping early roughly pays for itself.** 30 neutering traps in spring cut the year's food
   by 19%, a little more than the traps cost at the prices below.
4. **The simulator's surprises are too harsh.** Four days with nobody feeding took one colony
   from 66 cats to 37, with no warning. The game should announce such events and offer a way out.

The proposal is a small game with five actions, one map and one screen. It uses the simulator
unchanged.

## Terms

- **Day**: 1,200 simulator steps: 20 seconds at 1x, 7 at 3x. A **season** is 10 days, a
  **year** 40.
- **Caretaker**: the person in the simulator who fills the bowls every day.
- **Energy**: the simulator's unit of food. A resting adult cat uses about 30 a day.
- **Thin**: body condition under 0.8, where 1 is normal.
- **Confidence**: how far the city trusts you to handle the situation, 0 to 100. The main bar, the
  score and the way to lose (decision 5).
- **Annoyance**: how close a neighbor is to complaining. At 100% they complain.
- **±**: standard error over the 4 maps. Four maps is a small sample, so read every result here
  as a rough guide.

## 1. Already decided by Cho

| Question | Answer |
|---|---|
| Tone | Neutral and gentle for now: "Biscuit has passed away." |
| Can you lose? | Yes, and trying again is quick |
| Platform | Desktop browser first |
| Look | The simulator's top-down drawing until the game is fun |
| Length | 5 to 15 minutes a game |
| How do you lose? | The city loses confidence in you and you are dismissed, as in Frostpunk |
| Can animal control take cats away? | Yes, and each one costs confidence |

Two consequences. All messages go in **one file**, `src/messages.js`, so the tone can change
without touching the game. And a year at 3x is a little under 5 minutes before pauses, so with
time spent deciding it should land inside 5 to 15 minutes. That is an estimate.

## 2. What the test runs showed

One Suburban edge patch, seeds 1001 to 1004, one year each. Adopters and automatic traps were
off, and the first caretaker left at the start.

**When does help have to arrive?** Here the simulator could still send caretakers away at random,
and caretakers could neuter trusting cats by hand.

| New caretaker starts | Cats after 7 days | Cats after a year, by map |
|---|---|---|
| Never | 15.2 ± 1.9 | 2, 3, 3, 3 |
| Day 15 | 15.2 ± 1.9 | 19, 21, 27, 18 |
| Day 8 | 15.2 ± 1.9 | 43, 29, 57, 27 |
| Day 5 | 26.5 ± 1.7 | 49, 51, 45, 66 |
| Day 3 | 36.0 ± 1.1 | 54, 81, 57, **15** |
| The first one never left | 35.2 ± 0.5 | 74, 85, 89, 64 |

With no caretaker, about 35 cats a map **left** over the year and 13 starved. That suits a gentle tone: "Biscuit has
moved on to look for food."

The bold 15 is the map where the new caretaker was sick twice, 4 days each time, with nobody
filling in. It had 66 cats on day 10, 37 on day 15 and 10 on day 20.

**Does neutering pay?** Here caretakers never left at random and only the player neutered. The new
caretaker started on day 3. "Traps" means 3 a day for 10 days.

| After one year | No traps | Traps | Difference, same maps |
|---|---|---|---|
| Cats | 76.8 | 60.5 | −16.2 ± 2.8 |
| Births | 85.2 | 59.0 | −26.2 ± 4.8 |
| Food put out (energy) | 105,600 | 85,600 | −20,000 ± 7,000 |

On one of the 4 maps the traps saved no food. Of 30 traps, 9 to 15 caught a cat.

*Is this at odds with the handoff's finding that neutering does not clearly shrink a colony?*
No. That was 20 years with newcomers filling the gaps. This is the first year, when most growth
is kittens. The game should still never promise "fewer cats forever".

**Do neighbors matter?** Hardly, as the simulator stands: 6, 0, 1 and 0 complaints in the year
without traps. With every neighbor putting up with half as much, there were 8, 12, 4 and 12.

## 3. How a game goes

1. **Opening, paused.** Three sentences set the scene, the bowls are empty, and three
   recruits are offered. Five named cats are introduced, and the player picks one to follow.
2. **Spring.** Recruit someone within a few days. Then choose: trap now, while money is tight, or
   save it. Kittens arrive from about day 8.
3. **Summer.** The colony peaks and neighbors start to notice.
4. **Fall and winter.** Food costs climb. A caretaker gets sick. Early choices pay off or bite.
5. **Year's end.** A report with your confidence, what moved it, what became of the cat you followed, and
   "Try again" with the same map or a new one.

**Always on screen:** confidence, largest of all. Then money, share of cats healthy, highest
neighbor annoyance, day and season.

## 4. Actions

Every price is an invented game number, to be tuned by playing.

| Action | Price | What you get | The catch |
|---|---|---|---|
| Recruit a caretaker | $100 | Daily feeding. Three candidates, who differ in generosity and reliability | You pay for food from then on. Generous people cost more |
| Set a neutering trap | $2, plus $8 per cat neutered | Fewer kittens next season | About 6 in 10 traps catch nothing |
| Add or move a bowl | $20 to add, $5 to move | Food where you want it | Near houses, neighbors get annoyed. An added bowl also adds food, which you pay for |
| Pay for a vet visit | $60 | One sick or hurt cat is cured | The same money traps and neuters 4 or 5 cats |
| Talk to a neighbor | Free, once a day | Halves their annoyance | It comes back if the cause is still there |

**Left out: the shelter.** The handoff lists it, but drawing one added mid-game is untested, and
these five already pull against each other. It is first in line for the next version.

## 5. A worked budget

**Prices:** 100 energy of food costs $1. **Income:** $500 at the start, $170 at the start of
summer, fall and winter, and donations of $1 a day for every 20 points of confidence.

Food is the average from the test runs. Donations assume confidence
averages about 65 either way, which is $33 a season.

| | Feed only: in | out | left | Feed and trap: in | out | left |
|---|---|---|---|---|---|---|
| Spring | 500 + 33 | 100 + 123 | **310** | 500 + 33 | 100 + 160 + 130 | **143** |
| Summer | 170 + 33 | 218 | **295** | 170 + 33 | 157 | **189** |
| Fall | 170 + 33 | 319 | **179** | 170 + 33 | 250 | **142** |
| Winter | 170 + 33 | 397 | **−15** | 170 + 33 | 319 | **26** |

The $100 is the caretaker, and $160 is 30 traps ($60) plus 12.5 surgeries ($100; the real number is a
little lower, since some caught cats are let go).

**What this says.** Only feeding feels comfortable until fall, then runs out in the last days of
winter. Trapping early leaves you short in spring, but saves $200 of food for $160, so you finish with
a little money. Neither plan can pay for much else, so each vet visit or stand-in is a real choice, and
higher confidence, which brings more donations, is the way to afford them.

**What it does not say.** Food varied a lot by map: $825 to $1,197 for the year without traps.
A fixed budget will be easy on some maps and hard on others, so start with one hand-picked map.

## 6. Decisions

### 1. How does the emergency start?

- **A. Start paused, bowls empty.** The player can act before anything moves.
- B. Start running, with two days of food left out.
- C. Start a week earlier, so the player meets the cats first.

**Recommend A.** Cats start leaving after about a minute at 1x, and a new player is still reading.
C is nicer, but it delays the first decision; try it later.

### 2. Who causes the surprises?

- A. The simulator, at random, as now.
- **B. The game.** It turns off the simulator's caretaker life events and sends its own, with a
  pause and a choice.
- C. No surprises.

**Recommend B.** For example: "Priya has the flu and will be out for 4 days. Pay a stand-in $40, or
leave the bowls empty?" It is the same event that wrecked a test colony, but now it is the
player's call. Two or three events a year, never in the first 5 days.

### 3. Who neuters cats?

- **A. Only the player.** Turn off automatic traps and caretakers neutering by hand.
- B. Caretakers also neuter cats that trust them, free.

**Recommend A.** Otherwise the game quietly does the player's job at no cost. Caretakers would
still take a trusting cat to the vet now and then, 0 to 2 times a year without traps, as a small
free kindness.

### 4. How do neighbors matter?

- A. Leave them as they are.
- **B. Halve how much each puts up with, and show their annoyance on the map.**
- C. Write a new neighbor system for the game.

**Recommend B.** It gave 4 to 12 complaints a year with nobody managing them, which leaves something
to fix. It changes people's patience, not cats, so it fits "fun first, believable cats".

A complaint can bring animal control, whose traps can take cats away for good. **Cho decided to keep
this (2026-12-29), with a penalty for each cat taken.** The game warns the player first. With patience
halved and nobody managing the neighbors, 4 to 10 cats a map were taken in the year.

### 5. How does the city's confidence work?

**Decided by Cho (2026-12-29):** confidence is the main bar and the score, you lose when the city
dismisses you, and each cat taken by force costs some. This replaces the three goals in the first
draft. The numbers and the ultimatum below are proposals.

Confidence starts at 60.

| What happens | Change |
|---|---|
| A day with at least 80% of cats healthy | +0.5 |
| A day with 60 to 79% healthy | −0.5 |
| A day with under 60% healthy | −2 |
| A cat leaves because it is hungry | −1 |
| A cat starves | −2 |
| Animal control takes a cat | −4 |
| A neighbor complains | −5 |

**The ultimatum.** In Frostpunk, a leader whose city is in crisis can get
[two days to improve things or be banished](https://www.gamepressure.com/frostpunk/what-happens-when-discontent-or-hope-reach-critical-values/zfad7c).
I would copy that last chance: under 20, the city gives you 5 days to get back to 30. Miss it, or reach 0, and you are dismissed.
A sudden loss would feel unfair, and those 5 days should be the tensest in the game.

**Running out of money no longer ends the game.** The bowls go empty instead, and confidence follows.
Falling confidence also cuts donations, so trouble feeds on itself. That can become a spiral with no
way out, so tuning has to watch it.

**At year's end:** 70 or more, you are kept on with praise; 30 to 69, kept on; under 30, let go.

**Colony size is never scored.** Rewarding more or fewer cats would push players toward something
odd. Losing cats to hunger costs points, so neglect is not a way to a small, healthy colony.

*Do the numbers behave?* I applied them on paper to the saved runs, without the ultimatum:

| Run, nobody managing neighbors | Confidence at year's end, by map |
|---|---|
| No new caretaker | 0, 0, 0, 0 |
| New caretaker on day 3 | 26, 76, 65, 77 |
| The same, plus 30 traps | 0, 75, 76, 70 |
| New caretaker on day 3, neighbors half as patient | 0, 0, 28, 0 |

So neglecting cats loses, and so does ignoring impatient neighbors. Whether talking to them is enough
to win is not tested. The first map has one or two very unhappy neighbors, so it is a hard one and
should not be the first level.

### 6. How are the two repos connected?

- **A. Copy the simulator in at a fixed commit** (`61ca3e0`), never edited by hand.
- B. A git submodule or package.

**Recommend A,** as the handoff does. One file, `src/colony.js`, is the only game code allowed to
touch the simulator. If fed cats start hunting for fun, the game picks that up at the next
copy, on purpose.

### 7. What is the page built with?

- **A. Plain JavaScript modules, bundled with esbuild into one page,** like the simulator.
- B. A framework such as React.

**Recommend A.** The screen has four numbers, five buttons and a message list. You also already
know this setup.

## 7. Build order and how to tell if it works

| Step | You can | Size |
|---|---|---|
| 1. Colony on a page | Watch the empty-bowl opening, pause it and change speed | Small |
| 2. Recruit and pay for food | Keep or lose the city's confidence by feeding alone | Small |
| 3. Traps, bowls, vet, neighbors | Make every choice in section 4 | Medium |
| 4. Events, names, year-end report | Play the whole game | Medium |
| 5. Tuning | Play it and change prices | Until it is fun, or clearly is not |

Each step is one pull request that you can play. If step 2 is already dull, we stop and rethink.

**Automatic checks:** the same seed and the same choices give the same game; "feed only" runs out
of money in winter and "feed and trap" does not, on the chosen map; doing nothing gets you dismissed.

**The real test:** you and a few others play it twice. Do they start a second game without
being asked? Can they say what they would do differently?

**Not in this version:** saving, several maps, unlocks, shelters, sound, new art, phones.

## 8. Questions for Cho

Answered 2026-12-29: animal control can take cats away, at a cost for each; confidence is the score and
the way to lose. Two are left, and "go with your picks" is enough:

1. **Start paused with empty bowls** (decision 1)?
2. **A 5-day ultimatum before you are dismissed** (decision 5), instead of losing on the spot?

## 9. What this rests on

- Test script: `tools/opening-check.mjs`. Results: `results/opening-check-2026-12-29.jsonl`, 36
  runs on simulator commit `61ca3e0`, in Node 22. Food is left out for the day 5, 8 and 15 runs,
  because an early version of the script counted it wrongly. The runs were made with working
  versions of the script; I re-ran 4 of the 36 with the final one and they matched exactly.
- The confidence table: `tools/confidence-check.mjs`, on the same results. It counts a cat as healthy
  if it is not thin, because sickness was not recorded, and reads health on 11 days of the 40. It counts
  every cat that left, whether or not it was hungry.
- **Not tested:** adding or moving bowls, paid vet visits, talking to neighbors, stand-ins, prices
  and donations. The combination of halved patience and traps was not run either.
- **Not known:** whether any of it is fun. Only playing it can tell.
