# Step 3: traps, bowls, and neighbors

Status: built on 2026-12-30, after Cho chose "Build all of it". What came of it is at the end, with what differs from the plan. Written with AI help. It replaces the parts of
`first-playable-version.md` (sections 4 and 7) about traps, bowls, and neighbors, whose prices were set before staff had hourly pay.

**Corrected 2026-12-30.** Several statements below went further than the test runs. They are marked "see Review", and the last section says what is right.

## In short

Step 3 gives you three ways to act on the street, and people who judge the result.

- **Traps:** you choose the spots on the map. Staff set the traps and wait by them. Caught cats are neutered and come back.
- **Bowls:** you can move one, to draw cats away from an annoyed neighbor.
- **Neighbors:** you see how each one feels, and can spend a day talking to one to find out why.
- **Complaints** cost confidence. A second one within 14 days brings animal control, which takes cats that are not neutered.

Four test games suggest that no single tool is enough. Left alone, neighbors complained 7.5 times a year on average. Traps, moves, or
talks alone left 4 to 6 complaints. All three together left 1. (See Review, point 2.)

**A problem in the game before this step:** animal control already came, and you were never told why. Over a year with two staff on 4 streets, it took 13, 3, 0,
and 2 cats. The simulator does this by itself, and also moves bowls. Step 3 takes both over, so that you see them coming.

## Terms

- **Annoyance**: how close a neighbor is to complaining. At 100% they complain. It fades over about 4 days.
- **Neutered cat**: also ear-tipped, a small cut in one ear that shows it has been done.
- **Trap-shy**: a cat caught once never enters a trap again. _Changed 2026-12-30:_ fear of traps now fades in most cats. See "Fear of traps" at the end.
- **±**: standard error over 4 streets (seeds 1001 to 1004). Four is few, so every result is a rough guide.

## What the test runs showed

Script: `tools/step3-check.mjs`. Results: `results/step3-check-2026-12-30.jsonl`. Two people work 9 to 5, and the script plays the rest.

**When and where should traps go?** 3 traps a day on days 3 to 14, so 36 a street and 144 in all.

| Traps                                                           | Cats caught, by street | Share of traps that caught a cat |
| --------------------------------------------------------------- | ---------------------- | -------------------------------- |
| By a random bowl, 6 am to 6 pm                                  | 10, 14, 10, 13         | 33%                              |
| By a random bowl, 6 am to noon                                  | 6, 8, 10, 9            | 23%                              |
| By the bowl with most unneutered cats living near, 6 am to noon | 8, 5, 6, 13            | 22%                              |
| By a random bowl, 7 pm to 1 am                                  | 8, 6, 4, 8             | 18%                              |
| By a random bowl, 1 pm to 7 pm, after feeding                   | 3, 2, 4, 8             | 12%                              |
| Anywhere on the street, 6 am to noon                            | 6, 3, 2, 6             | 12%                              |

So trapping **before the bowls are filled** catches about twice as many cats as trapping in the afternoon, and trapping **by a bowl** about twice as
many as a random spot. Guessing which bowl is best by where cats live did not help.

**Correction (2026-12-30).** The table above does not come out again with the script that was saved beside it. All 24 runs repeated at commit `7ba0e2f`
(`results/trap-timing-rerun-2026-12-30.jsonl`) gave:

| Traps                                                           | Cats caught, by street | Share, repeated | Share, above |
| --------------------------------------------------------------- | ---------------------- | --------------- | ------------ |
| By a random bowl, 6 am to 6 pm                                  | 8, 9, 8, 12            | 26%             | 33%          |
| By a random bowl, 6 am to noon                                  | 3, 8, 5, 10            | 18%             | 23%          |
| By the bowl with most unneutered cats living near, 6 am to noon | 6, 1, 9, 11            | 19%             | 22%          |
| By a random bowl, 7 pm to 1 am                                  | 6, 5, 4, 9             | 17%             | 18%          |
| By a random bowl, 1 pm to 7 pm, after feeding                   | 3, 2, 3, 5             | 9%              | 12%          |
| Anywhere on the street, 6 am to noon                            | 8, 5, 2, 3             | 12%             | 12%          |

Trapping before the bowls are filled still catches about twice as many as in the afternoon (26 cats against 13). A bowl beats a random spot by about 1.5 times (26 against 18), not 2, and on
4 streets that difference could be chance. The table of what each tool does in a year was checked in 4 of its 20 games, which came out the same.

**What does each tool do in a year?** Difference from doing nothing about traps or neighbors, same streets.

|                                   | Complaints        | Cats taken by animal control | Births          | Cats at year's end |
| --------------------------------- | ----------------- | ---------------------------- | --------------- | ------------------ |
| Nothing (the actual numbers)      | 7.5 (18, 8, 2, 2) | 5.2 (10, 9, 2, 0)            | 81.5            | 60.5               |
| Traps, 6 am to 6 pm, days 3 to 14 | −1.5 ± 1.3        | −0.8 ± 2.3                   | **−19.5 ± 3.7** | +0.2 ± 3.6         |
| Moving bowls, 1 to 3 a year       | −2.8 ± 1.0        | −4.5 ± 2.1                   | +4.2 ± 3.9      | +1.8 ± 7.8         |
| Talking, 8 to 31 days a year      | −3.5 ± 1.5        | −2.8 ± 2.1                   | −3.0 ± 5.6      | +6.8 ± 3.1         |
| All three                         | **−6.5 ± 3.1**    | −5.0 ± 2.3                   | −22.5 ± 5.4     | −8.8 ± 9.4         |

- **Traps mean fewer kittens,** clearly. Their effect on complaints within one year is unclear. (See Review, point 4.)
- **Traps do not pay for themselves in food** (−1 ± 11 lb of about 200). An earlier note said they roughly do; at today's prices and season length they do not. They have
  to earn their cost through confidence and through safety from animal control.
- **Streets differ a lot.** Seed 1001 had 18 complaints with nothing done and 16 with talks alone, because one or two neighbors there put up with little.
- **Talks help most** but take up to 31 of your 56 days on that street, so they are a stopgap. (See Review, point 2.)

## 1. Who sets the traps?

**Recommended: you choose the spots, and staff do the work.**

- Click "Place a trap", then the map. You own 3 traps, and they stay where you put them until you move them.
  _Changed 2027-01-01:_ you start with none and buy each one. See "Buying traps" at the end.
- **"Trap" becomes a fourth job** that staff can have, beside feeding, checking on cats, and guarding. It is off at first.
- Someone with that job baits the traps and stays with them for up to 3 hours. Trapping guides say
  [never to leave a trap alone](https://www.sfspca.org/wp-content/uploads/2024/06/sfspca-community-cats-cat-trapping-101-r3.pdf). So trapping costs wages: 3 hours is $45.
- **The order of jobs becomes a real choice.** Trap first, then feed: more cats caught, but breakfast is late. Feed first: the traps catch about half as many. Guides also
  say to [hold back food for a day](https://www.sfspca.org/wp-content/uploads/2024/06/sfspca-community-cats-cat-trapping-101-r3.pdf) first.
- You can also trap for a day yourself, before you have staff or money.

_Another option:_ only you trap. Simpler, but you wanted staff work to become a poor use of the director's time.

## 2. What happens to a caught cat?

- It is neutered and vaccinated, and is back the next morning. **$75 each.** Real packages for community cats run from about
  [$46](https://minerva.oh.us/tnr/) to $150.
- **Already neutered:** let go, free. **Nursing mother:** let go, so her kittens survive. Trapping guides say to wait
  about 8 weeks. That makes early spring the best time.
  _Changed 2026-12-30 ([#8](https://github.com/choyun1/clowder-city/issues/8)):_ as first built, she could never be caught again. Now she can be, once her kittens are weaned
  (9 days in the game, 0.16 of a year) or have died, and her story says so. See "Nursing mothers" below.
- **Tame kittens** find a home, as the simulator already does. It did not happen in these runs. (See Review, point 6.)
- The cat's story says what you did: "You had her neutered on day 6." You are not told beforehand which cats are wary of traps.

**Worked example.** Trapping on 12 days in spring costs about 12 × $45 = $540 in wages and 9 cats × $75 = $675, so about $1,215, or two fundraisers. Two staff already
leave you about $1,065 short. So you cannot do everything in the first spring. Whether that is too harsh is the first thing to tune. (See Review, point 3.)

## 3. Moving a bowl

**Recommended: pick a bowl, then a new spot within 250 px (about a quarter of the map's width). Whoever fills it next moves it. Free, but only one move every 7 days.**

- Away from houses, roads, and other bowls is best. The map shows which houses are near enough to be bothered.
- Cats forget the bowl and have to find it again. In the test, nobody went thin because of it. (See Review, point 6.)
- The script picked the spot farthest from every house.

_Another option:_ it takes a day of your time. The test says 1 to 3 moves a year are enough, so that would hardly matter.

## 4. Neighbors

**Each house gets a mark** for calm, annoyed (over 50%) or close to complaining (over 80%). You do not see why.

**Talking to a neighbor takes a day.** It halves their annoyance and tells you the reason, which points to the fix:

| They say                            | It comes from                          | What helps                             |
| ----------------------------------- | -------------------------------------- | -------------------------------------- |
| "They yowl all night."              | Females in heat, fights                | Neuter                                 |
| "They spray and dig in the beds."   | Mostly unneutered males, also raccoons | Neuter, guard at night                 |
| "There are too many."               | Many adults living near that house     | Move a bowl                            |
| "There was a dead cat on the lawn." | A cat dying in the open nearby         | Feed well. Cleaning up comes in step 4 |

This is a director's job: only you can do it. It is also real that neutering lowers complaints: Wichita Falls, Texas,
[reports a drop of over 90%](https://bestfriends.org/sites/default/files/2024-06/5864-BFAS-NuisanceReductionHandout-CO-JM-2-1.pdf) in two years. That comes from a group that promotes it.

## 5. Complaints and animal control

| What happens                                                    | Confidence                                    |
| --------------------------------------------------------------- | --------------------------------------------- |
| A neighbor complains, at most once in 5 days each               | −5                                            |
| Animal control takes a cat                                      | −4 each                                       |
| Every 10 cats neutered                                          | +4                                            |
| A season with no complaints                                     | +4                                            |
| Under 30 confidence, the city asks the neighbors, once a season | −2 for each annoyed one, +1 for each calm one |

- **Animal control comes the morning after a second complaint within 14 days,** at most once a week, with 5 traps by that house and the bowls. You are told
  the evening before. Cats with a tipped ear are let go, so **neutering protects them**. The rest are gone for good.
- **What this would do** to someone who ignores it: on average 7.5 × 5 + 5.2 × 4 = about 58 confidence a year. By street that is 130, 76, 18, and 10. The
  first two would be dismissed. That is harsh on those streets and mild on the others, so the numbers need tuning. (See Review, point 1.)

_Another option:_ a fine instead of cats taken. Gentler, but you chose cats taken on 2026-12-29.

## 6. Build order

One pull request, in three parts you can play in turn: neighbors and complaints, then traps, then moving bowls. After each part the script plays 4 streets again.

**Not in this step:** vets, cleaning up, adoption drives, deterrents such as sprinklers, the ultimatum (step 4), and the cats' stress meter, which is still being built in the simulator.

## 7. Questions for Cho (all answered yes, 2026-12-30)

1. **Staff set the traps you place?** Recommended: yes, as a fourth job.
2. **Is a neighbor's reason hidden until you talk to them?** Recommended: yes.
3. **Does animal control come after the second complaint?** Recommended: yes, with a warning the evening before.

## What this rests on

- **Not tested:** staff setting traps from 9 am, three-hour trapping, trapping yourself, holding food back, traps later in the year, the costs in money, and the confidence numbers in play.
- In the script, traps were set at the stated hour without anyone walking to them, so real catches will probably be lower.
- In the simulator a trap catches a cat about 1 time in 3 to 8. In one
  [study of 107 cats](https://pubmed.ncbi.nlm.nih.gov/15552316), it took about 9 trap-nights a cat. So ours are more generous than life. (See Review, point 7.)
- The sources were read as search summaries, not in full.
- Prices, distances, waiting times, and scores are guesses unless a source is given.

## What came of it (2026-12-30)

All of it is built, in PR 4: `src/neighbors.js`, `src/traps.js`, and the street part of `src/program.js`.

One year each on 4 streets by script (`tools/play-check.mjs`, results in `results/step3-play-2026-12-30.jsonl`). Two staff work 9 to 5, the
storeroom is kept filled, and a fundraiser runs when money is under $600.

| Plan                                     | Seed 1001         | 1002    | 1003    | 1004    |
| ---------------------------------------- | ----------------- | ------- | ------- | ------- |
| Ignore the neighbors: confidence         | dismissed, day 28 | 26      | 76      | 77      |
| complaints; cats taken                   | 9; 4              | 8; 9    | 2; 2    | 2; 0    |
| Trap on days 2 to 20: confidence         | dismissed, day 38 | 86      | 80      | 83      |
| complaints; cats taken                   | 10; 4             | 1; 0    | 2; 1    | 1; 0    |
| Trap, move bowls, and talk: confidence   | 93                | 95      | 98      | 92      |
| complaints; cats taken                   | 0; 0              | 0; 0    | 0; 0    | 0; 0    |
| cats at the end (ignoring the neighbors) | 31 (63 on day 28) | 69 (65) | 49 (73) | 63 (58) |

- **Ignoring the neighbors is now risky, and dealing with them works.** It may work too well: the script that uses every tool never had a complaint.
- **It costs little time:** 1 to 8 talks and 2 to 7 bowl moves a year. A player who does not check every day, as the script does, will do worse.
- **Seed 1001 ended with 31 cats** after 7 bowl moves, more than on any other street. Whether the moves caused it was not tested.

**What differs from the plan**

- **Traps needed a stronger lure.** With real people walking to them, 3-hour traps caught a cat 7% of the time. So the game adds its own chance that a hungry cat
  within 200 px goes to look. Traps then caught a cat about 3 times in 10
  (counted again on 2026-12-30: 27 of 86 openings on 4 streets, days 2 to 20). That is far better than life, so that trapping is worth a day's wages. The rate is a guess.
- **A bowl is not filled while a trap is open beside it.** Otherwise the second person feeds the cats while the first waits for them.
- **Cats that live or are within 400 px of a bowl's new spot know it at once.** An earlier version, in which every cat had to find it again and leftovers were taken in before trapping, starved 23 cats over the 4 streets instead of 3.
- **"Trap cats" goes to the top of someone's list** when you add it, since anything below checking on cats would never be reached.
- **No trap opens without $75 in hand** for each cat it could catch.

The 7% and the 23 cats come from versions that were not saved, so they cannot be checked now (added 2026-12-30).

**Not tested:** a full year played on the page, other hours for trapping, and other browsers than Chromium.

**Nursing mothers (2026-12-30, [#8](https://github.com/choyun1/clowder-city/issues/8)).** With traps set every day of the year on streets 1001 to 1004 (`tools/nursing-check.mjs`, results in
`results/nursing-check-2026-12-30.jsonl`), 0 of 11 nursing mothers that were let go were neutered later before the fix, and 3 of 8 after it. The other 5 were not caught again
before the game ended. This shows that it can happen, not how often. It is too few games to say anything about births or the number of cats. Until she is
neutered, animal control's traps can catch her again too.

## Review (2026-12-30)

A second Claude, which had not seen how this note was written, tried to break it. It read the note, the code, the results, and some of the sources. This is still Claude
checking Claude, so it can share blind spots with the author. It does not replace a review by Cho. What it found, corrected here:

1. **Only one street, not two, is dismissed for ignoring the neighbors.** Section 5 took the losses from the 50 points at the start and forgot what is gained in a year. In the built
   game, seed 1002 lost the same 76 points and ended at 26. Only seed 1001 was dismissed.
2. **"No single tool is enough" holds only for seed 1001.** With talks alone, the four streets had 16, 0, 0, and 0 complaints. Nor do talks clearly help most: −3.5 ± 1.5 complaints
   against −2.8 ± 1.0 for bowl moves. The talks in that test also took no time and followed a neighbor's exact annoyance, which a player cannot see, so they show the most that talks could do. The games in
   "What came of it" do charge a day for each talk.
3. **The worked example mixes two plans.** The 9 cats come from traps open 12 hours a day, and the $45 from 3 hours of waiting. In the built game, trapping alone on days 2 to 20 neutered 5 to 8 cats a
   street. A script that used every tool finished the year on all 4 streets with money left, after 2 to 5 fundraisers.
4. **Fewer kittens is not clear in the built game.** The −19.5 ± 3.7 births is for 12-hour traps. With the built 3-hour traps and nothing else, births changed by −9, −16, and +8 on seeds 1002 to 1004.
   Seed 1001 cannot be compared, because both games ended early.
5. **Trapping before feeding was tested from 6 am, but staff start at 9.** They filled most bowls between 9 and noon, while the traps were open, and 17 of the 26 cats were caught before 9. So the test cannot tell hunger from the hour of the day,
   and "the traps catch about half as many" after feeding is a guess for a 9-to-5 worker. On 9 more streets (seeds 1005 to 1013, 35 of 48 planned games finished, results not saved) morning traps by a bowl again caught about twice as many as afternoon ones.
6. **Two claims about the test were wrong.** One tame kitten did find a home (seed 1001, all three tools). And the script did not record single thin cats after a bowl move, only days on which more than a third were thin; there were no more of
   those days than without moves.
7. **Traps are not shown to be more generous than life.** The study's 9 trap-nights a cat is the effort to catch 90% of a colony, which includes the hardest cats. The game's figure covers the first days, when catching is easiest. The rate
   before the game's own lure was about 1 in 4 to 1 in 11 in the repeated runs, not 1 in 3 to 8.
8. **A source did not say what it was linked for.** The advice never to leave a trap alone is in the San Francisco SPCA guide, and the link now goes there. The town behind the $46 package also offers one for $25 to its residents.

It also found differences between this note and the game, which are now tickets: a nursing mother let go can never be caught again ([#8](https://github.com/choyun1/clowder-city/issues/8)),
more cats may starve when staff only trap ([#9](https://github.com/choyun1/clowder-city/issues/9)), and four small ones ([#10](https://github.com/choyun1/clowder-city/issues/10)).

**One point was not accepted as given.** The review said 19 cats starved with trapping alone. The saved results say 11 (0, 0, 8, and 3), against 4 when ignoring the neighbors, and most of that is one street.

**Held up:** the averages and errors in the tables, 4 year-long games played again, the final table, "27 of 86 openings", and that traps do not pay for themselves in food.
**Not checked:** the other 16 year-long planning games, and the page in a browser.

## Fear of traps (2026-12-30)

Cho asked if neutered cats are ever caught again in real life, and said that losing the fear should depend on personality. This is the first part of
[#14](https://github.com/choyun1/clowder-city/issues/14). The rest of that ticket (cats that learn from what they see) is not built.

**What the sources say**

- Trappers are told to expect cats that are already ear-tipped, and to hold them until the others are caught ([ASPCA workshop handbook](https://www.aspcapro.org/sites/default/files/TNR_workshop_handbook.3.pdf)).
  It gives no rate. It also says that some cats become trap-shy, and to take a break of a week or two with a cat that will not go in.
- In a study of wild-living feral cats in Australia, 23 were never trapped again, 21 were trapped once more, and a few up to 13 times ([Molsher 2001](https://www.gwern.net/doc/cat/psychology/drug/catnip/2001-molsher.pdf), page 633).
  They were trapped over 22 months, and not for neutering.
- No study was found of how long a cat stays afraid, or of how that depends on its personality. For other animals the results differ: personality made no difference for a rodent
  ([Jolly et al. 2019](https://link.springer.com/article/10.1007/s00265-019-2742-4)). For stoats, bolder ones were caught more easily by some kinds of trap and less easily by another
  ([Johnstone et al. 2024](https://besjournals.onlinelibrary.wiley.com/doi/full/10.1111/1365-2664.14724)). Only search summaries of these two were read, not the papers.

**The rule.** A caught cat avoids traps for 5 days plus 40 × its caution (0 to 1). A cat with a caution over 0.8 never goes in again. So a bold cat (0.1) stays away for 9 days, and a typical one (0.44) for about 23.
All three numbers are guesses. A neutered cat that walks in is let go for free, but nothing else goes into that trap for the day. Nursing mothers keep their own rule: they can be caught once their kittens are weaned.

**What it does.** `tools/trap-fear-check.mjs`, one year on each of 12 streets (seeds 1002 to 1013), with the old rule and the new. One person, who never misses a day, opens 2 traps every day, one by each bowl, and you raise money all year.
Seed 1005 ended early with both rules and is left out. Results are in `results/trap-fear-check-2026-12-30.jsonl`. Mean ± standard error of 11 streets:

| | Old rule | New rule | Difference |
|---|---|---|---|
| Cats neutered in the year | 23.6 ± 1.4 | 20.6 ± 1.3 | −3.0 ± 1.2 |
| Neutered cats caught again | 0.1 ± 0.1 | 3.1 ± 0.6 | +3.0 ± 0.5 |
| Cats at the end | 58.4 ± 2.5 | 56.2 ± 1.9 | −2.2 ± 1.9 |

- **It costs a few neutered cats.** About 3 of 110 trap openings go to a cat that is already neutered. Those alone can hardly cost more than 3 cats, so part of the difference may be chance; one street (seed 1006) accounts for 12 of the 33.
- **The number of cats at the end is not clearly different.**
- **Far fewer than half are caught again:** 34 catches against 227 cats neutered on these streets. Many are neutered late in the year, and careful cats are both afraid longer and tempted less. Lower numbers would bring more back.
- The one catch under the old rule, and one under the new, were neutered cats that these traps had not caught before.

## Signs on traps (2026-12-31)

Cho set out a trap, caught nothing for two or three days, and could not tell if that was meant to happen. Cho also asked for less text in the game, and on 2026-12-31 chose to add short signs.

**What was measured.** `tools/trap-spot-check.mjs` has one person open one trap a day on days 2 to 22, on streets 1101 to 1112 (the first two rows) or 1101 to 1108 (the others). Both people always
turn up unless the table says otherwise. Results are in `results/trap-spot-check-2026-12-31.jsonl`. The share is the mean of the streets ± standard error. The difference is from the first row, on the same streets.

| One change at a time | Traps that caught a cat | Difference |
|---|---|---|
| 35 px from a bowl, opened about 10 am | 43 ± 3% | |
| At a random spot | 16 ± 3% | −27 ± 4 |
| 400 px or more from any bowl | 4 ± 2% | −39 ± 4 |
| At the other bowl every second day | 33 ± 4% | −10 ± 6 |
| Opened about 6 am | 50 ± 6% | +7 ± 4 |
| Opened about 2 pm | 43 ± 6% | +1 ± 7 |
| Opened about 2 pm, bowls filled from 11 am to 1 pm | 42 ± 6% | −1 ± 7 |
| Opened about 7 pm | 52 ± 7% | +9 ± 6 |
| Opened about 11 pm | 31 ± 2% | −12 ± 4 |
| Cats forget their fear of traps at once | 41 ± 4% | −2 ± 4 |
| Nobody fills the bowls for three weeks | 18 ± 5% | −25 ± 5 |

- **Empty days are normal.** Beside a bowl, 14% of all runs of 3 days caught nothing. At a random spot 62% did.
- **"Trap before the bowls are filled" is not supported.** The bowls were seldom empty when the trap opened, so holding food back for a day was not tested.
- **Some empty days had no open trap.** With staff who miss days as usual, nobody opened it on 58 of 168 days. If nobody had trapping on their list, the game never said so.
- **Tempted cats often give up on the way** ([#43](https://github.com/choyun1/clowder-city/issues/43)). That is not changed here.

**What was added**

The first version kept words beside every trap. Cho found that too much and asked for symbols, hints that fade, and news of a losing streak (2026-12-31). So:

- **Placing a trap.** The map shows a good (100 px) and a fair (300 px) circle around each bowl, and the line at the bottom says how good the spot under the pointer is.
- **Symbols that stay.** A trap is drawn shut, or open with its door up. A sign over it shows a crossed-out person when nobody is there to open it, a crossed-out dollar when there is no money for the clinic or for the person's pay, a crossed-out paw when few cats come there, and a
  check mark when it caught a cat to neuter that day. The sign is gone when the trap is opened again.
- **A cat walks in.** A red exclamation mark pops up and fades after 1.4 seconds. Then the trap rattles in short bouts, as if the cat were trying to get out, until it is closed (Cho's idea). It holds still at a pause, and always for players whose computer is set to show less movement.
- **Words that fade.** When a trap's state changes, a few words appear below it for 4.5 seconds, such as "Empty: few cats here". They are also in the window for as long as they are true.
- **News.** "Trap 1 has caught nothing 3 times in a row.", with "Few cats come there." if that is so, and "Nobody has opened trap 1 for 3 days." Each comes again after 3 more. They replace the message on every day without a catch.
- **"Few cats"** means that fewer than 10 came within 200 px while the trap was open, and that it is more than 100 px from every bowl. In the runs above, 160 of 161 empty traps far from any bowl had fewer than 10, and 1 of 144 by a bowl.
- One line replaces the long text in the window.

The edges of the circles and all the times are guesses. A cat's own fear or hunger is not shown, since traits stay hidden. This section had no adversarial review.

## Buying traps (2027-01-01)

Cho asked for traps to be something you buy, with none at the start. Cho also asked what happens if someone covers the whole map with them, and thought that with endless money that might be the logical outcome.

**The rule.** A trap costs $90, and you choose where it stands. There is no set limit. It stands there at once, and moving it or taking it in is free. None can be bought while collectors are there. Whether collectors sell traps is not decided; they do not now.

**The price is a guess.** Two real prices were found in one web search on 2027-01-01, both only in search summaries: [about $88](https://trapandreturn.com/?p=3615) and [about $145](https://www.domyown.com/tomahawk-606nc-3034-neighborhood-cats-trap-p-24373.html).

**What limits many traps now:** the price, $75 for each cat neutered (and no trap is opened without the money for its catch), 15 minutes of somebody's time to open each one, and how many cats come to the spot.

**What scripted games showed.** `tools/play-check.mjs`, one year on each of 12 streets (seeds 1002 to 1013), with two people, one of whom traps on days 2 to 20. Results are in `results/bought-traps-2027-01-01.jsonl`. Mean ± standard error; a dismissed player counts as 0 confidence.

| | 3 traps at the start | 3 bought on days 1 and 2 | None bought |
|---|---|---|---|
| Cats neutered by traps | 11.4 ± 0.7 | 11.2 ± 0.8 | 0 |
| Births | 71 ± 5 | 68 ± 5 | 90 ± 6 |
| Complaints | 2.3 ± 0.8 | 1.5 ± 0.6 | 3.7 ± 1.3 |
| Fundraisers | 5.3 ± 0.3 | 5.8 ± 0.5 | 3.8 ± 0.2 |
| Confidence at the end | 77 ± 8 | 79 ± 9 | 64 ± 11 |
| Dismissed | 1 of 12 | 1 of 12 | 2 of 12 |

- **Paying for 3 traps makes no clear difference** (confidence +2 ± 4, and 0.5 ± 0.3 more fundraisers, paired by street). $270 is little beside $10,000 to $11,000 a year in wages.
- **Never buying one is worse:** 15 ± 6 less confidence than with 3 bought, and 23 ± 7 more births. So a new player has to notice that traps can be bought.

**A map full of traps.** On 8 streets (seeds 1002 to 1009) the player started with $1,000,000 and three people, two of whom trapped all year.

| | 3 traps by the bowls | About 25 all over the map |
|---|---|---|
| Cats neutered by traps | 30 ± 2 | 45 ± 3 |
| Share of cats neutered at the end | 45 ± 4% | 71 ± 4% |
| Births | 66 ± 8 | 42 ± 7 |
| Cats at the end | 60 ± 6 | 56 ± 5 |
| Confidence at the end | 90 ± 7 | 98 ± 1 |

- **It does not break the game.** Most cats are neutered by the end, but not all, and the street still has about as many cats as with 3 traps (4 ± 3 fewer).
- **Eight times the traps neuter about one and a half times the cats.** Many of the extra catches, 20 ± 5 a year, are cats that were neutered before.
- **It costs about $2,300 for the traps and $3,300 at the clinic,** besides wages. In the games with ordinary money, the most anyone had at the end of a season was about $3,600, and $760 was usual at the end of the year. Someone could buy 25 traps on day 1, but would then have little left for wages.
- **Two things were corrected for it.** One trap after another was in the news for staying empty, several times a day. With more than 3 traps, one message a day now covers them all. The list of traps also pushed the bowls out of the window.

**Not tested:** more than 30 traps, more than two trappers, a game that becomes rich by playing well, and whether buying them is fun. This section had no adversarial review.
