# A workday for the player

Status: written 2027-01-01 with AI help. Cho said "Build it" the same day, and it is built in the same pull request. See "What came of it" near the end. Ticket: [#75](https://github.com/choyun1/clowder-city/issues/75).

## In short

**The problem.** You work around the clock while your staff have set hours, and nearly every task of yours takes a whole day or more. On the first day you can fill the bowls or interview someone, but not both. Cho found both odd (2027-01-01).

**The proposal.** You work from 8 am to 6 pm. Each task takes a set number of hours, and some can only begin at certain times. A task that runs past 6 is finished late, and those hours come off your next morning. Fundraisers and adoption days can be put down and taken up again, and they slowly lose progress if you leave them alone for more than a day.

**What the trials say.** The first day then fits the bowls and two interviews. For a scripted player with two staff, a year comes out about as hard as now, or slightly easier. The main risk is that running everything alone, with no staff, gets clearly easier.

## Terms

- **Short task**: one you do in one go, such as an interview. **Long task**: one that can be put down and taken up again.
- **Fade**: lose progress while left alone.
- **The scripted player**: `tools/play-check.mjs`, changed for these trials so that it always takes up something useful within about half an hour. It is busier and more alert than a person.
- **±**: standard error over the streets played, one game each. Differences are paired by street. A dismissed player counts as 0 confidence.

## 1. What has Cho said?

- "maybe some things should only be possible certain times of the day?"
- "right so each task would have a set hour for completion requirement", which this note reads as a set number of hours for each task.
- For longer tasks such as fundraising: "steady decay of progress bar if left alone for too long".

The numbers, and everything else below, are suggestions. The numbers are guesses until played.

## 2. Which way?

| Option | For | Against |
|---|---|---|
| **A. Your own workday (recommended)** | It answers both complaints, and with two staff a year stays about as hard | More to decide each day, and nothing for you to do at night |
| B. Short tasks at any hour | The simplest rule, and you are never made to wait | You still never sleep, which is what Cho found weird. And there is more to decide: about 170 tasks a year in the trials, against 80 with a workday |
| C. Only filling the bowls gets shorter | The smallest change. The round takes 2 to 4½ hours in the game already, and then you stand idle until the next day | An interview still takes a day and a night, so it does not fix what Cho found weird. Not tried |
| D. Keep it as a hard choice | It is a real dilemma: feed, or hire well | In the trials, interviewing first was never worth it: see section 6 |

## 3. Your day

**8 am to 6 pm**, every day. Staff work 8 hours and have a day off. You have 10 hours and none, because a week of the game is short and a day off would mostly be waiting.

| Task | Now | Proposed | When it can begin |
|---|---|---|---|
| Fill the bowls | 1 day | 4 hours, or longer if the round is | Any time in your day |
| Interview someone | 1 day | 4 hours, with a walk around the bowls | Noon to 5 pm |
| Talk with a neighbor | 1 day | 2 hours | 4 to 6 pm, when people get home |
| Trap cats | 1 day | 5 hours | Any time. Early is better, before the bowls are filled |
| Show the inspector round | 1 day | 4 hours | 9 am to 4 pm on the day of the visit |
| Check on cats | 1 day | 4 hours | Any time. You can stop at any moment and keep what you learned |
| Run a fundraiser | 3 days | 30 hours | Any time; long task |
| Hold an adoption day | 2 days | 20 hours | Any time; long task |
| Work on a plan | 1 day at a time | As many hours as the plan still needs | Any time; long task |

- **Fundraisers and adoption days still take 3 and 2 full days of work,** so a day of your time is still worth about $200.
- **An hour of yours on a plan counts as an hour of work,** the same as for staff. Now a day and a night count as 8 hours.
- **Trapping showed no loss.** Traps stay open for 3 hours and are set once a day. With 2 traps, over 6 days on each of 4 streets, 5 hours a day caught 16 cats and whole days caught 16, always starting at 8 am or earlier. Three traps were not tried.

**The first day, as it would go:**

| Time | What you do |
|---|---|
| 8 am to noon | Fill the bowls |
| Noon to 4 pm | Interview the first applicant |
| 4 to 6 pm | Hire now. Or begin a second interview, finish at 8 pm, and start tomorrow at 10 am |

## 4. Working late

**Recommended: what you work past 6 comes off the next morning.** Nothing new begins after 6, and long tasks and checking on cats stop then. Everything else runs until it is done. There is no new meter and no button, and the cost is easy to see: you begin later.

- *Another option:* a harder price, such as 3 hours off for every 2 worked late, like the staff's overtime. This is the first thing to try if everyone works late every day.
- *Another option:* set your own hours on a card, as for staff. It is the most flexible, and it would allow night work. But it is one more thing to manage before the first day is even over.

## 5. Long tasks and fading

A long task keeps its progress when you put it down. After 24 hours alone, a fundraiser or an adoption day loses 5 hours of work a day, which is half of a day's work. The bar goes down where you can see it.

> You have put 15 hours into a fundraiser and stop on Monday at 6 pm. Until Tuesday at 6 pm nothing is lost. By Thursday at 6 pm, 5 hours are left. By Friday at 6 pm it is all gone.

- **A night never counts as leaving it alone,** since it is only 14 hours.
- **A bit every day works, and a bit every other day does not.** With 5 hours each morning it is done in 6 days. With 5 hours every other morning, you lose about 4 of them before you are back. With 10 hours every other day you lose about 3 each time, and it is done on day 7.
- **A quick click does not count.** Only 2 hours of work or more start the 24 hours again. Otherwise you could start and stop a fundraiser once a day, and hold it nearly finished for as long as you like.
- **It is a gentler rule than now,** when stopping a fundraiser loses everything. That is also why it needs fading: without it, you could fill every spare hour with fundraising at no risk.
- **Plans do not fade at first.** You pay for them at the start, staff work on them too, and the game promises that no work on them is lost. Cho may want to try it later.
- **In the trials, fading cost work but changed little else.** Two staff, 8 streets, with and without it: about 51 hours a year went into fundraisers and never paid off, against 13. That is about 4 of your days. Confidence did not change, and money showed no clear change (+$98 ± 94). These games came before the rule about 2 hours, and the bowls took 6 hours in them.

## 6. What the trials showed

The data and the trial's code are `results/your-workday-2027-01-01.*`.

**The first 10 days,** on 16 streets. You hire two people with a balanced start, and always fill the bowls when there is time:

| | Hired on day | Days that cost confidence for empty bowls | Confidence on day 10 |
|---|---|---|---|
| Now, hire without an interview | 1 | 0.1 ± 0.1 | 48.9 ± 0.7 |
| Now, 1 interview | 2 | 1.1 ± 0.1 | 46.0 ± 0.5 |
| Now, fill the bowls on day 1, then 1 interview | 3 | 1.1 ± 0.1 | 45.7 ± 0.5 |
| Now, 3 interviews | 4 | 3.2 ± 0.1 | 40.9 ± 0.2 |
| Workday, 1 interview | 1 | 0.1 ± 0.1 | 48.9 ± 0.7 |
| Workday, 2 interviews | 1 | 0.0 ± 0.0 | 48.4 ± 0.8 |
| Workday, 3 interviews | 2 | 0.1 ± 0.1 | 48.4 ± 1.0 |

- **Now, every interview before the first hire costs a day of empty bowls,** or 3 confidence. Of the openings tried, the best is to hire two people you know nothing about. Hiring one at once and interviewing for the second was not in this trial. The reviewer tried it on two streets, with mixed results.
- **With a workday, interviews no longer cost confidence.**
- **But they do not help much either.** The two people hired overlooked 1.3 to 1.4 bowls in 10 on average, with or without interviews. The first three are made to be about equally good, and you take two of them. Interviews also tell you other things, which the script ignores. This is a separate problem that the workday only makes easier to see.

**A whole year,** on 8 streets. The script hires on day 1 without interviews. With two staff, one traps until day 20 and the other cleans up first. With one, that person traps. The player fills the bowls when nobody else comes, talks to annoyed neighbors, holds adoption days, raises money when it is short, works on plans, and checks on cats in the time that is left.

| | Confidence at the end, now | With a workday | Difference | Money, difference |
|---|---|---|---|---|
| Two staff | 92 ± 5 | 98 ± 2 | +6 ± 4 | −$104 ± 116 |
| One | 84 ± 7 | 92 ± 5 | +8 ± 7 | +$165 ± 206 |
| None | 55 ± 11 | 80 ± 7 | +25 ± 8 | +$452 ± 448 |
| Two, option B | 92 ± 5 | 97 ± 3 | +5 ± 7 | −$32 ± 144 |

These games use the hours and the fading proposed above. For option B, a fundraiser takes 72 hours, an adoption day 48, and a day and night on a plan counts as 8 hours, as now. One player was dismissed, in the game as it is and without staff.

- **With one or two staff there is no clear change.** But confidence cannot go above 100, and it is close to that already. So these games could hide a workday that is easier. That the game may be too easy for a player who does everything is [#6](https://github.com/choyun1/clowder-city/issues/6).
- **Going without staff gets easier.** Now, filling the bowls takes all of your time. With a workday the script also finishes 4 plans and holds 14 talks. It has about $9,500 left at the end, against $9,000 now, so money does not hold it back in either. Having staff still gives higher confidence on average.
- **If that is too easy, filling the bowls could take longer.** In an earlier round of games, 6 hours gave +12 ± 8 without staff, and the plain length of the round (about 3½ hours) +20 ± 9. Eight streets are too few to tell these apart, so this is only the first thing to try.
- **If long tasks were shortened too, option B would be too generous.** With 30-hour fundraisers at any hour, it brought in $790 ± 144 more in a year.

## 7. What it changes about earlier choices

- **"Mostly whole days"** becomes hours. Cho's messages already point that way.
- **How often you decide.** Whole days were chosen so that a game has 25 to 35 decisions. The script with two staff finished about 79 tasks a year, against 38 now. About 57 of them were 4-hour blocks of plans and of checking on cats. Two things keep this down: work on a plan goes on until the plan is done, and the next point.
- **"Noticing that you are free is a skill"** stays, with one exception. If you were on a long task at 6 pm, you go on with it at 8 am without being asked. After a short task you have to take it up again yourself.
- **Choosing ahead.** In the evening you can pick what you begin at 8 am. Otherwise you would have to wait for the morning and click at the right moment. One task can wait, no more. This and the point above are not in the trials, where the script picked every task itself.
- **"Staff jobs should soon be a poor use of your time"** gets weaker. Filling the bowls costs you a day now, which is worth $200 of fundraising. It would cost 4 hours, worth $80, against $60 for 4 hours of someone's wages.
- **Starting with empty bowls** stays.

**How fast it goes by.** A task of 4 hours lasts 15 seconds at normal speed, 10 at 1x, 3 at 3x, and 1¼ at 8x. At 8x nobody can plan each day, so that speed would be for stretches with a long task under way. The night, from 6 pm to 8 am, lasts 53 seconds at normal speed, and you can only watch. If that drags, a button that skips to the morning is the first thing to add.

**The rest of the year.** Another note is being written about events and the city's last warning. A task in it that takes 1 day would take about 4 hours here, and one of 3 days about 30.

## 8. What would be on the screen

- Each task shows its hours and when it would end: "4 hours, until noon". One that cannot begin now says when it can: "From noon".
- Your own face shows the bar, as now. A long task that you put down keeps a small bar in your window, which goes down when it fades.
- The bar with the day and night marks your hours.

## 9. Questions for Cho

1. **Build it as in sections 3 to 5?** Recommended. Nothing else in the game has to change first.
2. **Should adoption days fade too, like fundraisers?** Recommended, so that there is one rule for both. Cho named only fundraisers.

**Not tested:** whether it is more fun, what a slower player does, waiting for the right hour, and any other hours than 8 to 6.

**What Cho answered (2027-01-01):** "Build it", with the same fading for adoption days and fundraisers.

## What came of it (2027-01-01)

It is built as described, in `src/your-day.js` and `src/program.js`. These details were settled while building:

- **Picking another task puts down a long one,** or checking on cats, so you do not have to press Stop first. A short task still has to be stopped or finished.
- **The 2 hours of work that stop the fading** can be made up of shorter pieces.
- **A street meeting after a petition** (`rest-of-the-year.md`) was built at the same time, with a length of 2 days. It is now a long task of 20 hours that fades like the others.
- **A round of the bowls that somehow never ends** is stopped after 12 hours.
- **The first day begins before 8 am.** You can pick a task at once, and it waits about 7 seconds at normal speed.

The scripted player was run again in the real game, on the same 8 streets. Differences are from the game before the workday:

| | Confidence at the end | Difference | Money, difference |
|---|---|---|---|
| Two staff | 98 ± 2 | +6 ± 6 | +$223 ± 147 |
| One | 86 ± 6 | +3 ± 6 | +$45 ± 288 |
| None | 87 ± 6 | +32 ± 7 | +$588 ± 494 |

- **With staff there is no clear change,** as in the trials.
- **Without staff it is now about as good as with one person.** That is a bigger gain than the +25 in the trials, though the two do not clearly differ. A person is slower than the script, but the reason to hire someone is weaker than before. What to do about it is open.

The results are in `results/your-workday-built-2027-01-01.jsonl`. The page was looked at in a window of 1280 × 760 px. Nobody has played it yet. Traps have to be bought since then (`traps-and-neighbors.md`), and these games came before that.

## Review (2027-01-01)

A second Claude that had not seen the reasoning tried to break this note and the trial's code. It recomputed the tables, which held up, and raised 9 points. All are fixed, and 48 more years were played for it:

- Option B had been tried with shorter fundraisers than now, so its extra $790 came from that. In a fair form it earns no more, and the reason against it in section 2 changed.
- A click a day would have stopped all fading. Work now has to last 2 hours to count.
- The note said that the script seldom leaves a fundraiser alone. It does, and the hours lost are now given.
- None of the games used the proposed 4 hours for the bowls together with fading. The table in section 6 now does.
- In the game as it is, the script never stopped work on a plan when the bowls were empty, as a player can. Played again with the proposed hours, the difference with one staff member shrank from +14 to +8, and with two they were +6 instead of +4.
- An opening was missing, "best" was too strong, checking on cats was not described as it was tried, the rule about every other day held only for short mornings, and two sentences were misleading.

The changes made after the review, and the code, were not reviewed again. This is Claude checking Claude, and it does not replace Cho's review.
