# Clowder City handoff

Written 2026-12-30 in the cat-colony-sim project, for whoever starts work here. It assumes
you have seen none of that project. Written with AI help; Cho has not reviewed it yet.

**What changed since (2026-12-30).** This handoff is kept as it was written, before any game code existed. Much of it is now decided and built:
three of five steps can be played. The current rules are in `docs/design/`, the standards are in `AGENTS.md`, and the open work is in the
[tickets](https://github.com/choyun1/clowder-city/issues). Sections 3 to 5 and 8 still describe the simulator at commit `61ca3e0`.
The game has used a newer copy since 2026-12-30; `vendor/cat-colony-sim/VERSION.json` names it.

## In short

- **The game:** a city-builder style sim game in the spirit of Cities: Skylines. You run a
  neighborhood's cat program on a limited budget.
- **What exists:** a working simulator of a feral cat colony,
  [cat-colony-sim](https://github.com/choyun1/cat-colony-sim)
  ([play it](https://choyun1.github.io/cat-colony-sim/)). It has the cats, the people, the
  maps, and the drawing. It has no money, goals, or way to lose.
- **What is missing:** choices that cost something, goals, and a reason to keep playing.
- **The simulator can be used as it is.** It already runs without its page, and a script
  could add bowls, traps, a shelter, and a caretaker to a running colony (section 4). The
  first version should not need any change to it.
- **Next step:** a short design note for the first playable version. Section 6 is a draft
  to start from. Cho has not approved it, and no game code has been asked for yet.

## 1. What is decided and what is not

| Question | Status |
|---|---|
| Who is the player? | **Decided by Cho:** the person running the cat program |
| Fun or teaching? | **Decided by Cho:** fun first, with believable cats |
| Name | **Decided by Cho:** Clowder City (a clowder is a group of cats). No trademark or store check has been done |
| Where it lives | **Decided by Cho:** its own project and this repo, apart from the simulator |
| How it uses the simulator | Recommended: a fixed copy, updated only on purpose (section 5) |
| First version | Recommended: one map, a budget, a few actions, one goal (section 6) |
| Look, platform, tone, failure | Open (section 7) |

"Fun first" means the game may bend numbers. "Believable cats" means it should bend prices,
money, goals, and how often events happen before it bends how a cat behaves.

## 2. How Cho works

These are Cho's standing rules from the simulator project. Treat them as in force here until
Cho says otherwise.

1. **Answer questions first, and do no work until Cho says go.** "Do it", "go", and "run it"
   are a go. "Ok", "sounds good", and "makes sense" are not.
2. **Anything bigger than a fix starts as a design note**: "In short", "Terms", then
   numbered decisions, each with options and a recommendation. Then wait for answers.
3. **Explain plainly, with worked numbers.** Say when a number is a guess or unchecked.
4. **American spelling everywhere**, code included.
5. **When a default could go either way, lean toward slightly more cats.**
6. **Look before a long batch run:** say what will run, how long it takes, and what it will
   compare, then wait.
7. **Work on `claude/...` branches.** Cho reviews and merges every pull request. Bodies have
   What, Checks, and Also sections and say that AI was used. Commit subjects are plain and
   imperative, with no `fix:` prefix.
8. **Do not copy GPL or other incompatible code.**

One rule needs a new version here. In the simulator, every rate must come from a study or be
marked as a guess. *Proposed for the game:* game numbers may be invented, but keep them in
one file, apart from the simulator's, so it is always clear which is which.

## 3. The simulator in five minutes

**Time.** One step is a *tick*. A day is 1,200 ticks, a season 10 days, a year 40 days. At
normal speed the page runs 60 ticks a second:

| Speed | A day | A season | A year | Ticks needed per second |
|---|---|---|---|---|
| 1x | 20 s | 3 min 20 s | 13 min 20 s | 60 |
| 3x | 7 s | 67 s | 4 min 27 s | 180 |
| 8x | 2.5 s | 25 s | 1 min 40 s | 480 |
| 20x | 1 s | 10 s | 40 s | 1,200 |

**Space.** A *patch* is one colony's ground, 1,000 x 650 px. A map is 1 patch, or a square
of 2 x 2 or more. Landscapes are Farmstead, Suburban edge, Industrial lot, Old city, Mix, and
Classic. The same seed and settings always build the same map and play out the same way.

**Cats.** A patch starts with 36. Each has one of six personality types (Bully, Gremlin, Bold,
Mellow, Loner, Hider), inherited traits, a coat, friends, rivals, a mother, and a memory of
where food is. They choose what to do from what they can sense and remember; nobody
steers them. They hunt, eat, sleep, fight, breed, get sick, and die or leave.

**People.** Each patch has one caretaker with a personality, who makes a daily round, fills
the bowls, gets to know cats, takes trusting ones to be neutered or to the vet, and
sometimes quits. Neighbors get annoyed by mess, noise, crowding, and dead cats, then call animal
control, which sets traps. Adopters visit and sometimes take a cat.

**The world.** Mice, birds, rats, and rabbits; coyotes, foxes, hawks, owls, raccoons, and dogs;
cars; rain, floods, snow, and heat; disease.

### Findings that should shape the game

- **Neutering does not clearly shrink a colony that newcomers can join.** On 24 suburban maps,
  neutering half the intact adults every half year for 20 years left 93 ± 7% of the cats of
  untreated maps (± standard error). What it does change is births, from 135 to 26 a year,
  and adult deaths, from 30.6 to 16.5 per 100 adult-years (one adult
  living one year). So reward neutering with fewer kittens and longer lives. If the goal is "fewer cats", the player will feel cheated.
- **Losing the caretaker is the real crisis.** I ran 4 suburban maps for a year with the
  caretaker gone from the first day, nobody taking over, and neutering traps and adopters off.
  They went from 36 cats to 7, 1, 3, and 3. With a caretaker, the same maps ended with
  47, 68, 76, and 71.
- **A colony left alone does not fall apart in its first year.** Those
  47, 68, 76, and 71 cats had no neutering traps or adopters. With both on, the maps ended with
  45, 67, 93, and 68, no clear difference. A player who does nothing would see little go wrong, so
  a level needs a crisis built in. (4 maps is a small sample.)
- **Neighbors are quiet.** The maps with a caretaker but no traps or adopters had 6, 2, 1,
  and 1 complaints in the year, and the maps with no caretaker had none. The game probably needs more, or needs
  to show annoyance building up.
- **More food means more cats.** Caretakers put out more as they see more cats. "Just feed
  them" works at first and costs more later, which is a natural budget trap.
- **Removing cats draws new ones in.** Each cat animal control removes leaves a gap that
  raises the chance of a newcomer for a week or two.

Results from the simulator were made with AI help and are still under review.

## 4. What the game needs from the simulator

I tested these on 2026-12-30 with throwaway scripts on simulator commit `61ca3e0`. They show
that each thing is possible, not that it is balanced or finished.

| The game needs to | How | Tested? |
|---|---|---|
| Run without the simulator's page | Import `src/sim/`; set `P`, call `reset()`, then `step()` once per tick; read `S` | **Works** in Node 22 and Chromium |
| Draw the map and cats | `resize()` in `src/ui/paint.js` once, then `draw()` in `src/ui/draw.js`. The page needs a `<canvas id="map">` | **Works** with only that canvas on the page; about 6 ms a frame |
| Add a bowl | Add one to `S.stn` with `q: -1`, which keeps it always in use | **Works.** The caretaker filled it, and 16 of 58 cats knew it after 5 days |
| Set a neutering trap | Add one to `S.traps` with `kind: 'tnr'` | **Works.** 18 traps over 6 days caught 6 cats; 3 were neutered |
| Lose or recruit a caretaker | `vacateHouse()`; put `makeCarer()` into `S.carers` | **Works.** Bowls were empty 3 days after one left, and filled again after a recruit |
| Add a cat shelter | Add one to `LY[patch].sheds` with `k: 'cathouse'` | **Cats use it:** 2.9 inside on average, 7 at most, over 12 autumn days. Drawing one added mid-game is untested |
| Save and load | See below | **Works** within one running program; loading in a fresh page is untested |
| Run an adoption drive | Raise `P.rate` (adopter visits a week) for a while | Not tested mid-game |
| Pay for a vet visit | Copy what `carerHands()` in `src/sim/trust.js` does to a sick cat | Not tested |

### Things that will trip you up

- **Bowls:** each patch has 4 built-in places for bowls, and the caretaker decides how many
  are in use. Setting `carer.bowls` yourself does not last, because it is worked out
  again on each round. An added bowl also gets a full share of food, so it adds food instead
  of splitting it. That may be what you want, but it must cost the player something.
- **Turning neutering off:** `P.tnrMode = 'Off'` also stops caretakers from neutering cats by
  hand. To stop only the automatic traps, use `P.tnrMode = 'Steady'` with `P.tnr = 0`.
- **Automatic help:** by default the program traps 4 times a week and adopters come 3 times
  a week. Turn these off when the player is meant to do them.
- **Saving:** a save needs a copy of `S`, the danger grid `DG` (without it the colony played
  out differently), the settings `P`, anything added to `LY`, and the position of the random
  generator. The simulator's own generator hides its position, so give it your own with
  `setSR()` right after `reset()`. `S` holds Maps, Sets, and shared references, so copy it with
  `structuredClone` or store it in IndexedDB; plain JSON loses them.
- **Randomness:** give game events their own seeded generator. Drawing from the simulator's
  `SR()` changes everything the cats do afterward.
- **One colony at a time:** the state lives in module variables, so a program can hold only one
  running world. A second one needs its own web worker (untested).
- **No event feed:** nothing announces "a cat died". Compare `S.arch` (every cat ever, with
  its cause of death), the running totals in `S`, and `carer.log` (last 7 lines) from one
  check to the next. "Adopted", "Dispersed", and "Removed" are recorded like causes of death,
  but those cats are not dead.
- **Cats at the clinic** are in `S.held`, not `S.cats`. Do not show them as missing.
- **Short names:** `P`, `S`, `TY`, `c.E` and the rest are explained in the simulator's
  `docs/GLOSSARY.md`, and every cat, bowl, and caretaker field in `src/sim/types.js`.

### How big a city can be

Ticks per second with nothing drawn, one run each on a cloud machine. A phone will be slower.

| Map | Cats | Ticks per second | Fastest speed it could keep up |
|---|---|---|---|
| 1 patch | 39 to 119 | 2,000 to 4,100 | 20x, with room to spare |
| 2 x 2 patches | 203 to 240 | 510 to 580 | about 8x |
| 3 x 3 patches | 520 | 280 | about 4x |

Drawing comes on top of this. One patch is comfortable and four are playable. A real city
needs a simpler model for colonies the player is not looking at. Do not build that until the
small version is fun.

## 5. How to connect the two repos

**Recommended: copy the simulator in at a fixed commit.** A small script copies `src/sim/`, the
drawing files (`looks.js`, `trees.js`, `buildings.js`, `land.js`, `paint.js`, `draw.js`, and `cat-looks.js` in `src/ui/`), and `LICENSE` into
`vendor/cat-colony-sim/`, and records the commit. Never edit the copy by hand.

- *Why not a git submodule or package?* Both work, but bring along about 70 MB of saved
  results the game never uses.
- *Which commit?* `61ca3e0` is the one tested here. The simulator is still changing: a change
  that makes fed cats hunt for fun is under discussion. Pick the version when you start.
- *License:* the simulator is MIT, copyright Adrian Cho, so keep its license file with the copy.

**Keep one file between the game and the simulator.** Put `placeBowl`, `setTrap`,
`recruitCaretaker`, `save`, and the like in a single adapter file, and let no other game code
touch `S` or `P`. When the simulator changes, only that file needs fixing.

**Bugs in how cats behave get fixed in the simulator's repo**, by its rules, and the game picks
them up at the next copy. Game balance never goes there.

## 6. Draft of the first playable version

**The question it answers:** is it fun to look after one colony on a budget? Leave out anything
that does not help answer that. All numbers here are guesses to be tuned by playing.

**Scene: "The feeder quit."** One Suburban edge patch in spring. The person who fed the cats
has just moved away and the bowls will be empty within days. You
have a small grant and one year: about 13 minutes at 1x, or 4 and a half at 3x.

*Why this scene?* It starts with the one event that wrecked all 4 test colonies, so the first
minute has a real decision in it. To set it up, call `vacateHouse()` and set `noRepl` on that
caretaker, or someone may take over on their own. Neighbors will need a push from the game,
since the simulator gave no complaints in this scene.

**Actions:**

| Action | Cost | What makes it a choice |
|---|---|---|
| Recruit a caretaker | One-time, plus food each week | Without one, cats starve. With one, food costs grow with the colony |
| Add or move a bowl | Small | Close to houses it annoys neighbors; far away, fewer cats find it |
| Set neutering traps | Per trap, plus per surgery | Slow to pay off: fewer kittens next season, not fewer cats today |
| Place a shelter | Medium | Cats gather there, so where it goes decides whose porch they are near |
| Pay for a vet visit | High, for one cat | Save a favorite, or neuter several others? |
| Talk to a neighbor | Your time | Buys patience, but does not fix the cause |

**Money** comes from a monthly grant, plus donations that rise when cats are healthy and
neighbors are calm. That gives a loop: good care brings in money, money buys care, and a growing
colony costs more to feed.

**Goal at the end of the year:** most cats healthy, no more than a few complaints, and money
left over. Show all three on screen the whole time. **You lose** if the money runs out or the
last cat is gone.

**Make players care about individual cats.** This is what the simulator offers that other city
builders do not. Give each cat a name from the start, let the player follow one and pin
favorites, and report news by name: "Biscuit had four kittens under the porch."

**Leave out for now:** several maps, unlocks, map building, sound, new art, and mobile layout.

**How to tell if it worked:** Cho and a few others play it twice. Do they start a second game
without being asked? Can they say what they would do differently? If not, change the choices
before adding content.

**After that:** (1) more scenes, saving, and unlocks; (2) several neighborhoods; (3) map building
and a city, with the simpler distant colonies from section 4.

## 7. Questions for Cho

Each has a recommendation, so work can start from "go with your picks".

1. **How sad may it get?** Cats die in the simulator, kittens included. *Pick:* deaths happen
   and are reported gently, with no gore and a setting to soften them.
2. **Can you lose?** *Pick:* yes, but a short scene makes trying again cheap.
3. **Where does it run?** *Pick:* a desktop browser first, since the simulator already does.
4. **What does it look like?** *Pick:* reuse the simulator's top-down drawing until the game is
   fun, then decide on art.
5. **How long is one game?** *Pick:* 5 to 15 minutes for the first scene.

## 8. Where to look in the simulator

| For | Read |
|---|---|
| What each source file holds | [`src/README.md`](https://github.com/choyun1/cat-colony-sim/blob/main/src/README.md) |
| Short names and units | [`docs/GLOSSARY.md`](https://github.com/choyun1/cat-colony-sim/blob/main/docs/GLOSSARY.md) |
| Where each rate comes from, and which are guesses | [`docs/SOURCES.md`](https://github.com/choyun1/cat-colony-sim/blob/main/docs/SOURCES.md) |
| Everything that happens in a tick, in order | `step()` at the end of [`src/sim/step.js`](https://github.com/choyun1/cat-colony-sim/blob/main/src/sim/step.js) |
| Settings and their defaults | [`src/sim/constants.js`](https://github.com/choyun1/cat-colony-sim/blob/main/src/sim/constants.js) |
| Neighbors and complaints | [`src/sim/people.js`](https://github.com/choyun1/cat-colony-sim/blob/main/src/sim/people.js) |
| Caretakers coming and going | [`src/sim/caretaker-lives.js`](https://github.com/choyun1/cat-colony-sim/blob/main/src/sim/caretaker-lives.js) |
| The neutering result in section 3 | [`notes/2026-12-28-neutering-suburbs-24-seeds.md`](https://github.com/choyun1/cat-colony-sim/blob/main/notes/2026-12-28-neutering-suburbs-24-seeds.md) |

The simulator's own `docs/HANDOFF.md` describes an older version. Start with the files above.
