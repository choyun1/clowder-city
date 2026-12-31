# Days off, and careful or careless work

Status: approved by Cho on 2026-12-31, with one day off a week, and built the same day in PR 63. See "What came of it" near the end. Written with AI help. Ticket: [#62](https://github.com/choyun1/clowder-city/issues/62).

This replaces the traits "missed days" and "rain" in section 3 of `staff.md`.

## In short

**The problem.** Staff stay home because it rains, or for no reason at all. The worst applicants miss half of their days. Cho called this outlandish, since a real employee would soon be fired for it. But the missed days do matter to the game: they are why a second person who fills bowls is worth paying for, and why it matters whom you hire.

**The proposal.** Everyone has one day off a week, which you pick, and is rarely sick. Rain keeps nobody home. What differs between people is how carefully they work: a careless person overlooks a bowl now and then. You can plan around the first and learn about the second by watching. Cho chose this direction on 2026-12-31. The details below are for Cho to agree to or change.

## Terms

- **Day off**: a day of the week on which someone does not work and is not paid.
- **Overlook a bowl**: come to work, but not fill that bowl all day. Someone else can still fill it.
- **Carefulness**: a hidden trait, given here as how many bowls in 10 someone overlooks. It is not an overall rating of a person.
- **Careful, middling, and careless** in the trial: someone who overlooks 0, 2, and 4 bowls in 10.
- **±**: standard error over 8 streets (seeds 1001 to 1008), one game each. Differences are paired by street. A dismissed player counts as 0 confidence. A game that ends early has fewer days to count, and its cats are those at the end of its last full season.

## 1. When are people away?

| | Proposed | Why |
|---|---|---|
| Day off | 1 day in 7 | A game year is 56 days, so 8 days off each. Today's first three applicants in a balanced game miss 0.5 to 2.5 days in 10 when it is dry, and more in rain |
| Sick | 3 days in 100, one day at a time | In the US in 2025, people who work full time in personal care and service jobs lost 1.4% of their working hours to illness or injury, and 2.1% to all absences other than vacation, personal days, and holidays ([Bureau of Labor Statistics, table 47](https://www.bls.gov/cps/cpsaat47.htm)). 3% is a guess. It is about twice the 1.4%, so that it happens once or twice a year for each person |
| Rain | No effect | |

- **Two days off a week** would be more like a real job. In a first trial with one person hired, on 4 streets, it gave 5.3 days a year that cost confidence for empty bowls, against 4.0 in the game at the time and 1.8 with one day off (`results/attendance-trials-2026-12-31.jsonl`). One day off is the gentler start. A game week is also only 7 minutes long at 1x speed.
- **Sickness is the same for everyone.** Being ill is not a fault, so it is not something to judge an applicant by.
- **Nobody is paid for a day they are away,** as now.

**How you set it.** Under "Work hours" on someone's card there is a row of seven days, Monday to Sunday, with the day off marked. A click on another day moves it. Day 1 of the game is a Monday. Someone new gets the day that the fewest others have off, and the latest of those days in the week if there are several: Sunday for the first person, Saturday for the second. A shift belongs to the day it starts on, so a night shift that starts on Monday at 10 pm is Monday's, although it ends on Tuesday.

**A loophole to close.** If you moved the day off every week, someone could work for 12 days in a row. So nobody works more than 6 days in a row: whoever has worked 6 takes the next day off, whatever the calendar says.

**What it does to the game.** With one person, the bowls stay empty one day a week unless you fill them yourself, and you know which day it will be. With two people, you give them different days. That is a choice a player can get right, where a missed day was only bad luck.

## 2. What does carefulness do?

Bowls are to be filled once a day, and a new day for them begins in the early morning, between 5 and 8. For each such day, chance decides for each person and each bowl whether they will overlook it. Someone whose night shift runs past that hour gets a new draw for the new day. The game does this with its seeded random numbers, so the same seed and the same choices still give the same game. An overlooked bowl stays unfilled unless somebody else fills it, so a second person also covers for a careless one.

People overlook between 0 and 4 bowls in 10. The trial used one person who did all the jobs a new person does, on streets that start with 2 bowls and get up to 4 when there are many cats:

| One person hired, averages for the year | Now | Careful (0 in 10) | Middling (2 in 10) | Careless (4 in 10) |
|---|---|---|---|---|
| Days nobody came | 7.3 | 8.0 | 8.4 | 7.8 |
| Days with a bowl left unfilled | 7.4 | 8.9 | 26.3 | 33.5 |
| Days that cost confidence for empty bowls | 2.5 ± 1.0 | 1.9 ± 0.2 | 3.0 ± 0.5 | 6.0 ± 0.4 |
| Cats at the end | 70 ± 9 | 69 ± 4 | 57 ± 4 | 42 ± 6 |
| Confidence at the end | 31 ± 8 | 38 ± 12 | 32 ± 8 | 22 ± 8 |
| Streets where the player is dismissed, of 8 | 2 | 3 | 2 | 3 |

- **A careless person does clearly worse than a careful one.** There were 27 ± 3 fewer cats and 4.1 ± 0.5 more days that cost confidence. Some of these games ended early, which blurs the averages. On the three streets where both games lasted the whole year (1004, 1006, and 1008), the careless person had 41, 21, and 36 fewer cats.
- **It is about as hard as now with a careful person, and probably somewhat harder with a middling one.** The middling person had 12 ± 7 fewer cats than the game has now, but no measurable difference in confidence (+1 ± 7). If the change feels too hard when played, the first thing to lower is the 4 in 10.
- **The first three applicants of a balanced game are much closer together** than these three people: they overlook 0.7 to 2 bowls in 10 (section 4). How much the choice among them matters was not tried, and it is probably much less.

With two people, each as careless in the trial as the missed-days trait would have made them (up to 2 bowls in 10):

| Two people hired, averages for the year | Now | Proposed |
|---|---|---|
| Days nobody came | 1.0 | 0.4 |
| Days with a bowl left unfilled | 1.0 | 6.4 |
| Days that cost confidence for empty bowls | 0 | 0.3 |
| Cats at the end | 71 ± 6 | 72 ± 6 |
| Confidence at the end | 41 ± 12 | 30 ± 9 |

- **A second person still covers.** Bowls were almost never all empty, with either rule. Single bowls were left unfilled more often than now, and the number of cats was about the same. Confidence was 12 ± 8 lower, which may be chance or may mean that this is somewhat harder than now.

**Other ways a careless person could differ:**

- *Slower work.* It is easy to see on the map, but staff already have time left over after the bowls, so it would change little. This is a judgment and was not tried.
- *Coming late or leaving early.* This is still a kind of not showing up, which is what Cho objected to.
- *Putting out the wrong amount of food.* The traits "food" and "eye" already do this.

## 3. How does the player see and learn it?

| Where | What you see |
|---|---|
| Interview | One line of stripes, from "Forgets bowls" to "Thorough", in the place of the two lines "Shows up" and "Braves rain". As with the other traits, the truth is somewhere in the stripes, and a second interview halves them |
| What they say of themselves | "I never forget a bowl." It may not be true |
| The map | The sign over a bowl gets a small check mark once it has been filled that day. A bowl that still has none in the evening was overlooked, or nobody came. There is no message, because noticing it is part of the game |
| Their card, "Their work so far" | "Overlooked 5 of 40 bowls." For each day they were at work, it counts the bowls they overlooked and nobody else filled before the next day began |
| Their card, "Their last days" | "Filled 2 bowls and overlooked 1." On other days "Day off." or "Was sick." |
| The bar and the map | "Amir has the day off" is not news, because you planned it. "Amir is sick today" is a notification, like "Amir is absent" now |
| Traps | The sign over a trap whose person is away says "Amir has the day off" or "Amir is sick" |

The check mark is needed because the sign now shows only how much food is left. When the reviewer replayed one game with a careless person, 65% of the time an overlooked bowl still had food from the day before in the afternoon, so its sign did not look empty.

So there is no score and no word like "reliable" on anyone. An applicant has four lines instead of five: carefulness, food, eye for cats, and favorite work.

**What can you do about a careless person?** Hire a second one, fill the bowl yourself, or let them go and pay to hire again, all of which the game has. Asking someone on the street to fill a certain bowl by clicking it could come later; it would be a ticket of its own.

## 4. What happens to a balanced start?

The first three applicants now share out 3.2 points: 3 for reliability, 1 for not minding rain, and 1 for noticing things about cats, each times how good they are, from 0 to 1. Without the first two, it becomes **2.5 points: 3 for carefulness and 1 for noticing.** Carefulness is then between 0.5 and 0.83, which means that they overlook 0.7 to 2 bowls in 10, and the three differ by at least 0.08. Today's gap of 0.1 would not work in the narrower range: two people could leave no room for a third, and the game would look for one forever. At 0.08 there is always room, because two people rule out at most 0.32 of the 0.33.

These weights are guesses. Ticket [#17](https://github.com/choyun1/clowder-city/issues/17) already asks whether noticing counts for too much, and it needs to be tested again after this change.

## 5. What changes in the code?

- `src/program.js` decides who is away and which bowls are overlooked. `chanceToCome` and `RAIN_KEEPS_HOME` leave `src/colony.js`.
- The simulator needs no change. Its own caretaker still minds rain, but the game does not use that rule.
- The same seed gives different applicants and a different year than before.
- The staff card in `src/main.js` changes. Pull request 54, which redrew it, is merged.

## 6. What was tried, and what was not

The trial used `tools/play-check.mjs` on commit `0e6a5f3` with the changes in `results/days-off-trials-2026-12-31.patch`; the results are in `results/days-off-trials-2026-12-31.jsonl`. The scripted player hires the first one or two applicants on day 1, keeps food in the storeroom, and with "+" runs a fundraiser when money is under $600. It does not fill bowls on days off, trap cats, or talk to neighbors, so a person should do better.

**Not tried:** moving the day off, the 6-day limit, the new balanced start, night shifts, two days off with careless work, and whether any of it is fun. One game per street is a small sample.

## Questions for Cho

**Answered 2026-12-31:** Cho chose to build it with one day off. Cho did not ask for a message about overlooked bowls, so there is none.

1. **One day off a week, or two?** One is recommended, because two leaves the bowls empty more often than now.
2. **Should you be told when someone overlooks a bowl?** The recommendation is no: the missing check mark over the bowl shows it, and the card counts it.

## What came of it (2026-12-31)

It is built as described, with these details added:

- Someone new does not get the day they start as their day off, so that "Naomi starts on day 3" stays true.
- "Overlooked 5 of 40 bowls" counts the bowls that they filled or overlooked, not those that somebody else filled.
- The line in the interview goes from "Forgets bowls" to "Thorough", because "Overlooks bowls" did not fit on one line.

The scripted player played the game before and after the change, on the same 8 streets, with a balanced start (`results/days-off-built-2026-12-31.jsonl`):

| Averages for the year | One person, before | One person, now | Two people, before | Two people, now |
|---|---|---|---|---|
| Confidence at the end | 34 ± 9 | 26 ± 9 | 24 ± 8 | 26 ± 11 |
| Cats at the end | 67 ± 6 | 61 ± 4 | 73 ± 5 | 77 ± 4 |
| Days that cost confidence for empty bowls | 2.6 ± 0.9 | 2.8 ± 0.5 | 0 | 0.1 ± 0.1 |
| Money at the end | $3,299 ± 197 | $3,903 ± 206 | $731 ± 346 | $1,216 ± 450 |
| Streets where the player is dismissed, of 8 | 2 | 3 | 3 | 3 |

- **No clear change in difficulty.** Paired by street, confidence changed by −8 ± 10 with one person and by +2 ± 10 with two, so a difference of that size could be chance or could be hidden.
- **With one person you end the year with about $600 more** (± 260). Part of this may come from paying fewer days of wages; that was not looked into.
- **The people differ more than the rule does.** Each street has other applicants than before, because the game's random numbers changed.
- **Not tried:** whether it is fun, and whether players notice the check mark.

## Review (2026-12-31)

A second Claude, which had not seen how this note was written, tried to break it. This is still Claude checking Claude, so it can share blind spots with the author, and it does not replace a review by Cho.

**Found and fixed in the text above:**

1. The new balanced start could have searched for a third applicant forever, in about 9% of games. The gap between applicants is now 0.08.
2. An overlooked bowl usually does not look empty, because of food left from the day before. The sign now gets a check mark when a bowl has been filled.
3. Games that ended early were averaged with full years without saying so. The streets with two full years are now given too.
4. "Harder with a middling person" rested only on the number of cats. It now says that confidence showed no difference.
5. The trial compared people who are further apart than the first three applicants of a balanced game.
6. Night shifts were not defined.
7. Days with 4 unfilled bowls were not counted. The counts were 0.4 to 1.1 days too low in four of the six columns of the two tables.
8. The default day off for a second person was unclear, and two details of the labor statistics were missing.

**Still disputed:** nothing.

**Held up:** the other figures in the tables, the 5.3, 4.0, and 1.8 days for the first trial, and the labor statistics. **Not checked:** the length of a week at 1x speed, and moving a bowl or changing someone's hours in play.
