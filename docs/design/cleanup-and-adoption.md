# Step 4, first part: cleaning up and finding homes

Status: written 2026-12-31 with AI help. Cho chose to build both parts the same day, which says yes to the four questions in section 7. Both are built; what came of them is at the end.
It is part of [#5](https://github.com/choyun1/clowder-city/issues/5), and replaces the lines about cleaning up and adoption drives in `first-playable-version.md`, whose prices
were set before staff had hourly pay.

## In short

**The problem.** Both things already happen in the game, without the player. Staff bury a dead cat when they happen to walk past it, and nothing says so. They also give 4 or 5 cats a year away to new homes
without asking. And as the simulator has it, cleaning up could not help: a dead cat annoys the neighbors at the moment it dies, not while it lies there.

**The proposal.** Make both the player's choice.

- **Cleaning up** becomes a fifth job for staff. A dead cat annoys the neighbors more and more while it lies in daylight, so getting there early matters. Staff can also clean the yard of a neighbor who
  told you about the mess.
- **Finding homes** becomes yours. You choose which cats are up for adoption, and spend two days on an adoption day. Friendly cats find homes, so what you have learned about each cat finally has a use.

In trials, cleaning up from 6 in the morning raised confidence at the end of the year by about 17 ± 7 points. Expect less in play: nobody in that plan talked to neighbors or moved bowls, and the cleaner was an extra
person who cost nothing, never missed a day, and did not have to walk. Finding homes did little for confidence on its own, so its reward has to come from points, and
from the cats' stories.

## Terms

- **In the open**: a dead cat in a yard or on the road. One that crawled into cover first annoys nobody.
- **Annoyance**: how close a neighbor is to complaining. At 100% they complain.
- **Mess**: the part of annoyance that comes from spraying, digging, nests, and raccoons.
- **Tameness**: how a cat acts toward a stranger, from 0 to 1. The player never sees the number, only a sentence such as "Likes people".
- **Listed**: a cat you have put up for adoption.
- **±**: standard error over 8 streets (seeds 1001 to 1008), one year each. Differences are paired by street.

## 1. What happens now

`tools/play-check.mjs` played the main plan (`2+tma`): two people work 9 to 5, one traps on days 2 to 20, and the script raises money, moves bowls, and talks to neighbors. The new counts are in
`tools/bodies-and-homes.mjs`, and the results are in `results/cleanup-adoption-2026-12-31.jsonl`.

| In a year, average of 8 streets                                   |                                                                          |
| ----------------------------------------------------------------- | ------------------------------------------------------------------------ |
| Cats that died and left a body                                    | 41                                                                       |
| Of those, in the open                                             | 27 (20 to 32), of which 86% kittens                                      |
| How long one in the open lies there                               | half are gone within 7 hours, a third stay 12 hours or more              |
| Homes found without you                                           | 4.6 ± 0.2: staff find 4.4, and the rest are tame kittens caught in traps |
| Tame grown cats (0.6 or more) at the end of spring, and of winter | 11.0 ± 0.9, and 19.0 ± 2.0                                               |

- **Of all bodies,** foxes, raccoons, and other animals eat about half, staff bury 28%, the city collects 19%, and the rest decay.
- **Do staff have time?** Only 0.3% of a shift is spent with nothing to do, because there is nearly always another cat to check on. Checks take about half of the shift, walking included. So there is time for
  another job, but it comes out of checking on cats, and a job placed _below_ checks on someone's list would almost never be reached.
- **Dead cats are about a quarter of what neighbors complain about.** At the 50 complaints in the plan below, annoyance came from mess (34%), crowding (27%), dead cats (25%), and noise (13%), on average.

**What could cleaning up do?** These trials use a plan that needs help more: two people, trapping, and fundraisers, with no talks and no bowl moves (`2+t`). A dismissed player counts as 0 confidence.

| Trial                                             | Complaints | Difference | Confidence at the end | Difference | Dismissed, of 8 |
| ------------------------------------------------- | ---------- | ---------- | --------------------- | ---------- | --------------- |
| Nothing changed                                   | 6.2 ± 1.7  |            | 44 ± 11               |            | 2               |
| Dead cats never annoy anyone                      | 3.1 ± 1.9  | −3.1 ± 0.8 | 74 ± 13               | +30 ± 6    | 1               |
| A third less mess a day at every annoyed neighbor | 4.6 ± 2.2  | −1.6 ± 1.2 | 64 ± 14               | +19 ± 8    | 2               |
| **First rule**, nobody cleans up                  | 4.2 ± 1.7  | −2.0 ± 0.5 | 58 ± 14               | +13 ± 6    | 2               |
| First rule, cleaned up 9 to 5                     | 4.2 ± 1.6  | −2.0 ± 1.1 | 61 ± 13               | +17 ± 8    | 1               |
| **Second rule**, nobody cleans up                 | 5.5 ± 1.3  | −0.8 ± 0.9 | 48 ± 12               | +4 ± 3     | 2               |
| Second rule, cleaned up 9 to 5                    | 4.4 ± 1.4  | −1.9 ± 1.3 | 58 ± 13               | +14 ± 7    | 1               |
| Second rule, cleaned up 6 to 2                    | 3.8 ± 1.5  | −2.5 ± 0.9 | 65 ± 12               | +20 ± 7    | 1               |

- **"Never annoy anyone" shows the most that cleaning up bodies could ever do.** Nobody can be that quick.
- **The two rules** are explained in section 2. In the trials, someone reaches each body within an hour while they are at work.
- **None of the trials charged for the work.** Nobody walked to the bodies or the yards, no checks were given up for it, and the cleaner never missed a day. Hired staff missed about 1 day in 6.
- **Cleaning up was not tried in the main plan.** With 1.1 ± 0.4 complaints a year there, it has less to gain.
- Games that end early have fewer days for complaints. Two of the 8 streets (1001 and 1005) are much harder than the rest and make most of the ±.
- Eight streets are few, and I compared several trials. Read a difference of less than about 2 standard errors as not shown.

**What could adoption days do?** On top of the main plan, the 4 tamest cats found a home on each of days 12, 24, 36, and 48, at no cost in time.

|                                                 | Without    | With 16 more homes | Difference  |
| ----------------------------------------------- | ---------- | ------------------ | ----------- |
| Cats at the end                                 | 47.8 ± 5.3 | 32.6 ± 4.7         | −15.1 ± 2.4 |
| Births                                          | 78.6 ± 5.1 | 64.9 ± 5.1         | −13.8 ± 6.2 |
| Complaints                                      | 1.1 ± 0.4  | 1.1 ± 0.4          | 0.0 ± 0.4   |
| Confidence at the end, with no points for homes | 86 ± 4     | 88 ± 4             | +2 ± 3      |
| Money at the end                                | $340 ± 84  | $649 ± 90          | +$309 ± 115 |

- **Each home means about one cat fewer at the end of the year.** Newcomers did not fill the places within the year.
- **16 is too many.** One street was left with 14 cats, and there was no shortage of tame ones to stop it. So the number has to be limited.
- **It does not calm the neighbors** in this plan, which already had few complaints.

## 2. When does a dead cat bother the neighbors?

**A. As now, at the moment of death.** Nothing to build. The answer to "There was a dead cat near my house" stays feeding well and talking. A cleanup job would then be only for show.

**B. While it lies there (recommended).** I tried two rules. In both, nobody notices it after dark.

- **First rule:** the same annoyance as today, spread over the first 6 hours of daylight. This made the game milder even when nobody cleaned up, since animals and the city take many bodies away before the 6 hours are over.
  A cleaner then added little: 0.0 ± 1.0 complaints and +4 ± 8 confidence.
- **Second rule (recommended):** the same pace, but it goes on for as long as the body lies there. After 12 hours of daylight it has annoyed them twice as much as today. Staff no longer bury cats in passing. Only someone with the job does.
  If nobody cleans up, the game is about as hard as now (+4 ± 3 confidence). Compared with that, a cleaner from 9 to 5 gave −1.1 ± 1.1 complaints and +10 ± 8 confidence, which is not a clear gain. One from 6 to 2 gave −1.8 ± 0.7 and
  +17 ± 7.

> A kitten dies at 2 am in a yard. It gets light at about 6. Someone who starts at 9 and goes there first arrives at about 9:30, and the neighbor has had a bit over half of what a death costs today. Someone who
> starts at 6 prevents nearly all of it. If nobody comes and it lies there until dark, it is about twice as much as today.

So hours and the order of jobs matter, as they do for trapping. Neighbors decide once a day, at about 1 pm, whether to complain, so what is cleaned up before then may count for more. That was not tested on its own. I chose the second rule because the first one did not reward cleaning up, so its numbers are a little flattered. The 6 hours are a guess.

**C. As in the first design, −3 confidence for each body people see.** With 27 a year in the open that would be about −80, far too much. A smaller number would work, but it would punish the player for the
same body twice, once through the neighbor and once directly.

## 3. Who cleans up, and what?

**Who: staff, as a fifth job, "Clean up" (recommended).** It works like trapping: off at first, and it goes to the top of the list when you add it, because below "Check on cats" it would not be reached.
It takes 15 minutes at the spot. Someone minding an open trap stays with it, for up to 3 hours, and only then goes to clean up. So one person can do both jobs, but two are better.

_Another option:_ a cleanup crew you pay per visit, as in the first design. It is simpler,
but with staff around it is one more price to compare for the same thing.

**What counts as cleaning up?**

|                                                                                 | Work                       | What it means for the game                             |
| ------------------------------------------------------------------------------- | -------------------------- | ------------------------------------------------------ |
| A. Bodies only                                                                  | About one every second day | Simple. The job is rarely needed                       |
| B. Bodies, and the yards of all annoyed neighbors                               | About 60 yards a year more | The strongest. It treats mess without neutering anyone |
| **C. Bodies, and the yards of neighbors who told you about mess (recommended)** | Depends on your talks      | A talk leads to something you can do                   |

With C, a neighbor who says "They spray and dig" in a talk is on the cleaning list for the next 14 days. Someone with the job goes there once a day for 30 minutes, which takes away a third of the mess that has built up.
The San Francisco SPCA suggests the same to people who care for cats: [offer to clean a neighbor's yard now and then](https://www.sfspca.org/wp-content/uploads/2024/06/sfspca-community-cats-conflicts-with-neighbors-r3.pdf).

- **It only treats the symptom.** Neutering is still what stops the spraying.
- **It costs wages, not money up front.** 14 visits of 30 minutes are 7 hours, or $105, plus the walks. (Since 2026-12-31 a visit takes about 19 minutes, so that it lasts 1.2 seconds at Normal speed, as Cho asked. That makes 14 visits about 4.5 hours, or $67.)
- **The risk is an easier game** ([#6](https://github.com/choyun1/clowder-city/issues/6)). B gave −1.6 ± 1.2 complaints and +19 ± 8 confidence in the trials, at no cost. C has not been tried. To keep it from growing larger than B, staff stop going once
  that neighbor is under 50% annoyed.

**What you read.** "Amir buried Biscuit by the hedge." The tone stays neutral and gentle, and the cat's story ends with it.

## 4. Should staff still find homes by themselves?

- **A. Yes, as now.** Nothing to build, and it costs nothing. But a cat you follow can be gone one morning without anyone asking you.
- **B. They ask you first.** "Amir knows someone who would take Biscuit." You say yes or no. A small story each time, about 5 times a year, but a question that interrupts.
- **C. No. Only cats you have listed find homes (recommended).** One way to find homes, and the choice is yours. This includes tame kittens caught in your traps, which now go to a home at once. They would be neutered and come back like
  other cats, and the news would say that this one is friendly.

B is the best alternative, and could be added to C later: staff could _suggest_ a cat for the list. C leaves about 5 more cats on the street each year than now if you never hold an adoption day.

## 5. How does a cat find a home?

**A. Visitors walk the street,** as in the simulator, and take a tame cat they meet. Good to watch, but you would only decide how many come. They could take a cat you wanted to keep.

**B. You list cats, and hold an adoption day (recommended).**

1. **List up to 6 cats** on their cards. Nursing mothers and kittens that are not weaned cannot be listed.
2. **Hold an adoption day.** It takes 2 days of your time. 6 visitors come.
3. **Each visitor looks at one listed cat,** a kitten twice as often as a grown cat. They take it with a chance of 59% × its tameness. The 59% is the simulator's, from a study of dogs at a shelter.
4. **A cat that is not neutered** goes to the clinic first, for $75.
5. **Each home gives +2 confidence.** The next adoption day can be held 14 days after the last one at the earliest.

> You list 6 cats that like people, with a tameness of about 0.75. Each visitor takes one with a chance of 44%, so 6 visitors find about 2.7 homes: about +5 confidence for 2 days. A fundraiser would have brought
> $400 in those 2 days. With 6 cats that keep away from people (about 0.2), it would be 0.7 homes and +1.

- **What you know about a cat matters.** "Likes people" is one of the six things you can learn by watching. List cats you know nothing about, and you may waste two days.
- **It costs you the cats you know best.** Tame cats are the ones that play with your staff. That is the choice this is meant to give.
- **The number stays small.** With 14 days between them, there are at most 4 adoption days a year, so about 11 homes. The reviewer tried it on 3 streets and got 12 on each. The wait has to be fixed: when adoption days could be
  held every 2 days, 38 to 46 cats found homes, and one street was left with 7.
- **It gives no money.** A fee would make it a second fundraiser.

**C. Listed cats find homes over time,** with no day and no cost in time. Simplest, but then you would list every tame cat on day 1 and never think about it again.

**Is it believable?** For kittens, yes. For friendly grown cats, advice differs: the University of Florida's shelter program says that the preferred outcome for
[friendly kittens under 6 months is a home, and for friendly adult cats a return to where they came from](https://sheltermedicine.vetmed.ufl.edu/shelter-services/the-right-outcome/the-community-cat-superhighway).
The game would let you do either.

## 6. What becomes of them?

**Recommended: one letter for each cat, 3 to 10 days later.** "A letter came about Biscuit. He sleeps on the windowsill." It is the last line of the cat's story. It says only what somebody could see, and changes nothing in the game.

_Another option:_ some cats come back. In a [study of 2,642 adopted shelter cats](https://pmc.ncbi.nlm.nih.gov/articles/PMC9854428), 11.7% were returned. With about 10 homes a year that would be one cat a
year, too rare to plan around, so not in the first version.

## 7. Questions for Cho

1. **Does a dead cat bother the neighbors only while it lies there, with "Clean up" as a new job for staff?** Recommended: yes.
2. **Do staff also clean the yards of neighbors who told you about mess?** Recommended: yes.
3. **Do staff stop giving cats away on their own?** Recommended: yes.
4. **Do you find homes by listing cats and spending 2 days on an adoption day?** Recommended: yes.

## 8. Build order, and what is left for later

Two pull requests, each of which you can play: first cleaning up, then finding homes. After each, the script plays 8 streets again, and the points are changed if the game became much easier.

- **The simulator's copy stays as it is.** `src/colony.js` can take back the annoyance of a death, give it out over time, and keep staff from burying cats in passing, as the trials did. It can also keep staff from finding homes, by a date the simulator
  already keeps for each of them. That was read in the code and not tried. A setting does the same for trapped kittens.
- **The list of job scores** in `src/program.js` has four entries and needs a fifth.
- **Not in this note:** paid trips to the vet, announced events, the ultimatum, and the review at the end of the year. They are the rest of #5 and need a note of their own.
- **For that note:** staff already take sick cats to the vet by themselves, 9.1 ± 2.1 times a year in the main plan, and it costs nothing.

## What this rests on

- **Guesses:** the 6 hours, all times and points, the number of visitors, and the 14 days.
- **Not tested:** cleaning up as a real job that takes time from others and needs walking, cleaning only the yards from section 3 C, adoption days with visitors and points, and how any of it feels to play.
- The 59% is from a study of dogs, and was read in the simulator's notes, not in the paper.

## What came of it (2026-12-31): cleaning up

Built as recommended: the second rule from section 2, the job from section 3, and yards as in section 3 C. The script played 8 streets again with five plans (`results/cleanup-built-2026-12-31.jsonl`). A dismissed player counts as 0 confidence.

| Plan                                                     | Complaints | Confidence at the end | Dismissed, of 8 |
| -------------------------------------------------------- | ---------- | --------------------- | --------------- |
| Main plan before this change                             | 1.1 ± 0.4  | 86 ± 4                | 0               |
| Main plan now, nobody cleans up                          | 3.2 ± 0.6  | 67 ± 8                | 0               |
| Main plan now, one of the two cleans up first            | 1.5 ± 0.6  | 81 ± 7                | 0               |
| Without talks and bowl moves, before this change         | 6.2 ± 1.7  | 44 ± 11               | 2               |
| Without talks and bowl moves now, nobody cleans up       | 5.8 ± 1.5  | 49 ± 12               | 2               |
| The same, one cleans up first, 9 to 5                    | 5.1 ± 1.8  | 57 ± 14               | 1               |
| The same, one cleans up first, and starts at 6           | 5.2 ± 1.4  | 50 ± 13               | 2               |

- **The game did not get easier.** In the main plan, ignoring dead cats now costs 19 ± 6 confidence compared with before, and cleaning up wins back 14 ± 7. With cleaning up, it is about as hard as it was (−4 ± 5).
- **The trials had suggested otherwise for a player who ignores it.** They used the plan without talks, where the new rule changes little (+5 ± 6). In the main plan it costs more than I expected.
- **Without talks and bowl moves, there is no clear gain** from cleaning up (+8 ± 7 confidence), and starting at 6 did not help (+1 ± 8), although the trials gave +17 ± 7 for that. There the cleaner was an extra person who did not have to walk.
- **It takes little time:** 2 to 4% of all shifts. Staff buried about 15 cats a year. In the main plan they cleaned 5 ± 3 yards.
- **Adding a job:** "Clean up" and "Trap cats" now both go to the top of the list when you add them.
- **Not tested:** how it feels to play, and whether a third person who mostly cleans up is worth the wages.

## What came of it (2026-12-31): finding homes

Built as recommended in sections 4 to 6, with the numbers given there. The script added adoption days to the main plan with cleaning up, on the same 8 streets (`results/homes-built-2026-12-31.jsonl`). It holds one whenever it can and at least 3 cats are listed.

| Which cats the script lists                                          | Homes a year | Adoption days | Confidence at the end | Dismissed, of 8 |
| -------------------------------------------------------------------- | ------------ | ------------- | --------------------- | --------------- |
| No adoption days, and staff still give cats away                     | 4.5 ± 0.4    | 0             | 81 ± 7                | 0               |
| Only cats known to like people, or to put up with them               | 2.2 ± 1.2    | 1.1 ± 0.4     | 82 ± 12               | 1               |
| Those first, then cats nothing is known about                        | 6.6 ± 1.0    | 3.9 ± 0.1     | 84 ± 12               | 1               |
| The tamest cats, known or not, which no player could do              | 12.2 ± 0.6   | 4.0 ± 0.0     | 100 ± 0               | 0               |

- **Knowing your cats pays.** With perfect knowledge there are about twice as many homes as with little.
- **The script learns too little.** At the end of the year it knows about 1.3 of the 6 things about each cat, so it often cannot find 3 cats to list. A player who watches and follows cats should do better than its second and third plans.
- **Finding homes may make the game too easy ([#6](https://github.com/choyun1/clowder-city/issues/6)).** On average the third plan gained nothing (+2 ± 12), but that hides two things: 5 of 8 streets ended at 100, against 1 without adoption days, and street 1005 was lost, which it was not before. Why 1005 was lost was not looked into. I kept the +2 for each home until somebody has played it. +1 is the first thing to try.
- **The clinic says when a kitten caught in a trap is friendly,** and you then know how it is with people.
- **Not tested:** how it feels to play, and whether the letters are good to read.

## Later change (2026-12-31): homes are harder to find

After reading the results above, Cho asked for homes that are harder to find and give less confidence, and how long cats stay in shelters. An adoption day now has **4 visitors instead of 6**, and each home gives **+1 confidence instead of +2**. This replaces those numbers in section 5.

**How long do cats stay in shelters?** Usually about a month, and shy cats much longer. In [a study of 645 grown cats in 31 American shelters](https://avsab.org/does-behavior-affect-how-long-cats-stay-in-shelters/), half were adopted within 25 days. Cats that came up to people waited 37 days on average, and those that hid or kept away 119. (I read a summary of the study, not the paper.) At [a shelter in Sydney](https://pmc.ncbi.nlm.nih.gov/articles/PMC6912321/), half of the cats were gone within 18 to 40 days, depending on their age.

With 4 visitors and a full list, a cat that likes people (tameness 0.75) finds a home on about 30% of adoption days, so it waits about 47 game days on average. With 6 it was about 32. For a cat that keeps away from people (0.2), it is about 180. That a street cat waits longer than one in a shelter is a guess.

The script played the 8 streets again (`results/homes-harder-2026-12-31.jsonl`):

| Which cats the script lists                             | Homes a year | Confidence at the end | Ended at 100, of 8 | Dismissed, of 8 |
| ------------------------------------------------------- | ------------ | --------------------- | ------------------ | --------------- |
| No adoption days, and staff still give cats away        | 4.5 ± 0.4    | 81 ± 7                | 1                  | 0               |
| Friendly ones first, then unknown ones: before          | 6.6 ± 1.0    | 84 ± 12               | 5                  | 1               |
| The same: now                                           | 5.5 ± 1.2    | 89 ± 5                | 4                  | 0               |
| The tamest cats, which no player could do: before       | 12.2 ± 0.6   | 100 ± 0               | 8                  | 0               |
| The same: now                                           | 8.1 ± 0.6    | 92 ± 4                | 4                  | 0               |

- **Perfect knowledge no longer always ends at 100.** It gives +11 ± 6 over no adoption days, where it gave +19 ± 7.
- **For the plan closer to a player, no clear change shows.** Whether street 1005 is lost moves its average more than the new numbers do.

## Review (2026-12-31)

A second Claude, which had not seen how this note was written, tried to break it. This is still Claude checking Claude, so it can share blind spots with the author, and it does not replace a review by Cho.
It found the following, and all of it is corrected above:

1. **Adoption days had no real limit.** The first version only halved the visitors within 14 days. The reviewer held one every 2 days and found homes for 38 to 46 cats a year. There is now a fixed wait. (Its games are not saved.)
2. **Tame kittens caught in traps also find homes by themselves,** which the note had missed.
3. **Someone minding a trap would not leave to clean up,** and a fifth job needs a fifth score.
4. **The opening gave the 17 points without the conditions** they were measured under.
5. **"Cleaning only some yards is weaker" was not shown.** The claim is gone, and visits now stop when the neighbor has calmed down.
6. **Neighbors decide at about 1 pm,** which may favor an early shift.

No point is disputed. **Held up:** the averages, errors, and differences in the tables, the example for adoption days, and the three web sources. **Not checked:** the study behind the 59%, and any of the new rules in real play.
