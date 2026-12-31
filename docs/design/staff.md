# Staff, interviews, getting to know cats, and city oversight

Status: built 2026-12-30, after Cho said go. See "What came of it" at the end. Written with AI help, after
Cho played step 2. It changes sections 4 to 6 of `first-playable-version.md`.

**Changed 2026-12-31.** Staff no longer miss days at random or because of rain. They have a weekly day off, are rarely sick, and may overlook a bowl. `days-off-and-careless-work.md` replaces what this note says about missed days, rain, and the balanced start.

**Corrected 2026-12-30.** Some statements below went further than the tests. They are marked "see Review", and the last section says what is right.

## In short

- You are the **director**. You can hire several people, for a one-time cost and an hourly wage, and set their hours.
- Every staff member has a **list of jobs in an order you set**. The order counts most, but liking and nearness count too.
- **One interview tells you about the whole person**, but how sure you can be varies.
- **Food comes from a storeroom you stock.** You say how much each cat should get, and staff come more or less close to it.
- **Raccoons and other wild animals steal** from the bowls at night. Someone on a night shift can guard them.
- **The game no longer pauses when you are free.** A note in the corner tells you, and noticing it is up to you.
- **A cat's story holds only what somebody saw.** You can follow one cat at a time.
- **Low confidence brings the city to your door,** and its emergency money comes with strings.
- Seasons are **14 days**, so a year is 56. Hiring happens at the **office**, the house on the map.

The simulator needs no changes. Every price, chance, and wage below is a guess, to be tuned by playing.

## Terms

- **Staff member**: someone you pay by the hour.
- **Job**: work a staff member does, such as filling the bowls.
- **Task**: something you do in person. One at a time, as now.
- **Applicant**: someone who would like to work for you.
- **Follow**: mark a cat to keep an eye on. Optional, for one cat at a time.
- **±**: standard error over 3 streets, paired by street. Three is a small sample, so read these as rough guides.

## Decided by Cho (2026-12-30)

| Question | Answer |
|---|---|
| Season length | 14 days |
| Who works for you | Staff who do various jobs, not one caretaker per plot. You set the order of their jobs |
| What staff cost | A one-time cost and an hourly wage. You set each person's hours. Night hours cost 20 to 25% more, and overtime costs extra |
| How they pick a job | Mostly your order, but also how much they like the job and how close it is |
| Money | Two people should leave you just a bit short in the first year |
| Food | A storeroom, and a target per cat that staff meet more or less well |
| Raiders | Animals that steal food are another opponent |
| Cats' stories | They go on, but you only learn what somebody saw. You follow one cat at most |
| What only you can do | Leadership: interviews, neighbors, fundraising, dealing with the city, setting direction |
| Can you do staff jobs? | Yes, but it should soon be a poor use of your time |
| What a second feeder adds | Mostly cover for missed days, not twice the food |
| When a task ends | No pause. A note in the corner of the screen |
| Interviews | One tells you about the whole person, with luck in how much |
| Applicants | Can be dismissed |
| Low confidence | Should bring more trouble, such as closer oversight or the city asking the neighbors |
| Getting to know a cat | Time, luck, and how closely you follow it. Research may speed it up later |

## What the test runs showed

One year of 14-day seasons on 3 suburban streets (seeds 1002 to 1004), with no trapping. The feeder turned up on
75% of dry days, and less often in rain. These runs came before staff were built. The script is in
the history, at commit `5db9315`; results are in `results/staff-check-2026-12-30.jsonl`. Food was then $1 for 100 of the simulator's energy points.

| Average for the year | One feeder | A second fills in on missed days | Both feed every day |
|---|---|---|---|
| Days with empty bowls | 3.3 | 0 | 0 |
| Cats at year's end | 68 | 76 (+8 ± 2) | 68 (0 ± 9) |
| Food | $1,245 | $1,683 (+$438 ± 50) | $1,283 (+$38 ± 142) |
| Trips to the vet | 2 | 2 | 8 (+6 ± 2) |

1. **Cover works.** The bowls were never empty, and there were more cats on all 3 streets.
2. **Steady feeding costs more food,** about $440 a year. A missed day saves money, which is a real temptation.
3. **Two feeders do not double the food,** because a bowl holds only so much.
4. **More people near the cats means more trips to the vet.** Cats learn to trust each person separately, and
   anyone a cat trusts enough can pick it up when it is sick.

**A correction.** I told Cho that trust and picking up sick cats belong to the simulator's one caretaker. They do not. Point 4
already works for anyone on a feeding round. Only small things belong to that one person: tame cats waiting for breakfast,
talking a neighbor out of a complaint, and clearing away bodies near the bowls.

## 1. How do staff decide what to do?

Each time someone finishes something, every job they could do next gets a score, and they take the highest.

| What counts | Points |
|---|---|
| Your order: first, second, third | 100, 60, 35 |
| How much they like the job | −15 to +15 |
| How close it is | +50 right beside it, down to 0 from 400 px away (the map is 1,000 px wide) |

> Amir's list is *check on cats*, *fill the bowls*. The next cat to check on is across the street: 100. He is standing
> beside an empty bowl: 60 + 50 = 110. So he fills it first, and the office says "Filling a bowl, because it was close by."

| Job | What it does | When |
|---|---|---|
| Fill the bowls | Fills each bowl once a day, whoever gets there first | Now |
| Check on cats | An hour with the cat nobody has looked at for longest | Now |
| Guard the bowls | At night, stays by a bowl that still has food in it | Now |
| Clean up; set traps | As before | Step 3 |
| Take cats to the vet | As before | Step 4 |

So a second person covers for missed days without any extra rule. The bowls are still empty, so they fill them.

## 2. Hours, pay, food, and money

**Hours and pay**

| | In the game | In real life |
|---|---|---|
| Wage | $15 an hour | An Atlanta program advertised a [community cat field coordinator](https://www.workforgood.org/job/595262/community-cat-field-coordinator/) from $15 an hour |
| Hours | 9 to 5, until you change them. 1 to 12 hours, at any time of day | Best Friends in Utah advertised a [coordinator](https://bestfriends.org/careers/job-posting/community-cat-program-coordinator-utah-jr100564) for weekdays, 9 to 5 |
| Night, 10 pm to 6 am | 20% more | Shift premiums are usually [5 to 15%](https://shrm.org/topics-tools/news/benefits-compensation/shift-differential-pay-practices) (a 2008 survey of 222 organizations; it adds that many pay more for overnight work). US federal hourly workers get [10%](https://www.opm.gov/policy-data-oversight/pay-leave/pay-administration/fact-sheets/night-shift-differential-for-federal-wage-system-employees/) overnight |
| Overtime | 50% more after 8 hours in a day | Federal law: 50% more after 40 hours in a week. [California](https://shrm.org/topics-tools/employment-law-compliance/californias-overtime-rules-may-supersede-federal-law) also counts hours after the 8th in a day |

- 20% is the low end of Cho's 20 to 25%, and already generous.
- Overtime goes by the day because a game day is short and there are no days off yet. Real staff would not work 7 days a week.
- Someone who does not turn up is not paid. Someone you cannot pay stays home until you can, and quits after 3 days.

**Food**

- A bag is 20 lb, costs $100, and comes the next morning. The storeroom starts with one, about 6 days' worth. $5 a pound is a guess, and far more than dry food costs in a shop, so that food matters beside wages.
- You ask for an amount per cat, 1.5 oz a day to begin with. The simulator's normal is about 1.3 oz (38 g), from the feeders in Gunther et al. 2016.
- What goes into the bowls is that, times the cats staff have counted in the last 7 working days, times the person: up to 30% more or less by how generous they are, and up to
  30% more or less each day for someone who notices nothing, less for someone who notices a lot.
- Bowls hold only so much. Food left over at night is there for raccoons.

**Raiders.** The simulator already sends raccoons, opossums, and skunks to the bowls, but they eat almost nothing: 0.6 oz a night for a raccoon. Wild raccoons
kept outdoors [for a study](https://seafwa.org/journal/1992/evaluation-outdoor-facility-maintaining-wild-raccoons) were given 250 to 300 g of dry dog food a day, about 10 oz. So the game makes
raiders eat 16 times as much as in the simulator. They run home when a person comes within 120 px, which is a guess.

**Money.** All sums are larger than before, because $15 an hour is a wage people recognize. You start with $3,000, the city pays $2,400 at 60 confidence at the start of summer, fall, and winter,
donations bring $15 a day at 60 confidence, a fundraiser brings $600, and hiring costs $200.

## 3. What does an interview tell you?

**Recommended: a range for each trait. The truth is always inside it, but not always in the middle.** An interview takes a day.

| Trait | A lucky interview | An unlucky one |
|---|---|---|
| Missed days | "Misses 1 to 2 days in 10" | "Misses 0 to 5 days in 10" |
| Rain | "Stays home in heavy rain 2 or 3 days in 10" | "Hard to say about rain" |
| Food | "Puts out up to 10% more food than you ask for" | "Puts out anything from less to a lot more" |
| Eye for cats (new) | "Notices everything" | "Hard to say" |
| Favorite work (new) | "Would rather fill bowls" | "Hard to say" |

Each trait gets its own luck: narrow, medium, or wide, with equal chance. Someone may be an open book about rain and a mystery about
missed days, so you may turn down a person because you are unsure and not because they are bad.

- **The claim** ("I never miss a day") stays as the only thing you know before an interview.
- **A second interview** halves every range, for another day.
- **Working with someone** shows the truth too: "Came 9 of 11 days".
- **Dismissing an applicant** is free. The next one appears after 2 to 5 days, at random. At most 3 wait at a time.

*Another option:* interviews that are sometimes simply wrong. That feels unfair, because you cannot tell bad luck from a bad choice.

## 4. How do you get to know a cat?

**A cat's story goes on whether or not anyone is watching. You only read what somebody knows.**

| Who was there | What you read |
|---|---|
| You follow the cat | Everything |
| Staff within 160 px | Usually everything: 40% of the time for someone who notices nothing, always for someone who notices everything |
| Nobody, but it was loud | 30% of the time, "Could be heard in a noisy fight." |
| Nobody, but it left a mark | "Came back limping." |
| Nobody, and no mark | Nothing |

Arrivals, births, departures, and deaths are always known.

**What a cat is like** is 6 things, such as "Keeps away from people". They are true, and come in random order as attention adds up: about every 4 days for the cat you follow,
and after 1 to 4 visits by staff, depending on their eye for cats. (See Review, point 4.) An event someone saw counts for a fifth of a thing. There is no separate roll of the dice. Research could speed this up later.

## 5. Where does it all go on the screen?

- **The office** is the caretaker's house. Click it, or a button with the same name, to see staff, their job lists, and applicants. A
  badge shows how many people are waiting. The button is there because nothing else tells a new player that the house can be clicked.
- **The Program tab** keeps what you are doing, what you could do next, food, yesterday's money, and what the city noticed.
- **Corner notes** appear at the bottom left of the map for about 8 seconds: "You finished interviewing Gloria." Clicking one opens
  the right place. **"You are free"** stays until you start something.
- **What still pauses the game:** you (the space bar), the opening, and the end. The ultimatum in step 4 should pause too.

The word "Caretaker" on the map is drawn by the simulator, so the game puts its own "Office" sign over it.

## 6. What does your own time go to?

| Yours only | Anyone's |
|---|---|
| Interviews, fundraising, dealing with the city, ordering food | Filling the bowls, checking on cats, guarding |
| From step 3: talking to neighbors, choosing where traps and bowls go | From step 3: cleaning up, setting traps |

Filling the bowls yourself takes your whole day. A fundraiser brings $200 a day, so your day is worth more than the $120 a full day of staff costs. (See Review, point 5.)

## 7. What does low confidence do?

**The problem** (raised by Cho, about the step 2 prices): asking the city for $100 on day 1 is nearly free. It costs 10 confidence, which lowers donations by
$20 over a 40-day year and the 3 later grants by $30 in all. You are $50 better off and 10 points lower at the end, and nothing else happens.

**Recommended: oversight that mostly costs your time.**

| Confidence | What the city does | When |
|---|---|---|
| Under 40 | Announces an inspector, at most every 10 days. Spend a day showing them around, or lose 4 confidence | Now |
| Under 30 | Asks the neighbors how it is going. Each annoyed neighbor costs 2 confidence, each happy one gives 1 | Step 3 |
| Under 20 | The ultimatum, which names what you did wrong | Step 4 |

- **There is a way back up.** An inspector who finds food in the bowls and under a third of the cats thin gives 4 confidence. If not, you lose 2.
  Without this, one bad week would lead to the next and sink the game.
- **You get 2 days' notice,** so you can fill the bowls or finish what you are doing.
- **Emergency money comes with strings:** for the next 14 days, the city must approve every hire, and each new person starts a day
  later. On day 1 that hurts, because it is when you need to hire fast. It also still costs 10 confidence, which puts you at 40, one bad day from an inspector.

*Another option:* a loan, taken back from later grants. Simpler, but it only moves money around and does not make you feel watched.

## What came of it (2026-12-30)

All of it is built, in PR 2. After trying the first version, Cho asked for raiders and food to matter more, so raiders went from eating 7 times
as much as in the simulator to 16, a bag from $60 to $100, and the grant from $2,300 to $2,400 to make up for it.

One year each on 4 streets (seeds 1001 to 1004), by script: `tools/play-check.mjs`, results in `results/staff-play-2026-12-30.jsonl`.
The script hires the first two applicants on day 1 without an interview, keeps the storeroom filled, and runs a fundraiser when money is under $600.

| Two people, 9 to 5 | Seed 1001 | 1002 | 1003 | 1004 | Average ± standard error |
|---|---|---|---|---|---|
| Money at the end, without what fundraisers brought | −$2,473 | −$1,645 | −$1,266 | +$1,125 | **−$1,065 ± 772** |
| Fundraisers it ran | 5 | 3 | 3 | 1 | 3 |
| Days the two came, of 110 | 98 | 91 | 87 | 71 | 87 |
| Cats at year's end | 40 | 68 | 66 | 60 | 59 |
| Food put out | 203 lb | 192 lb | 218 lb | 204 lb | 204 lb |
| Of that, stolen | 32 lb | 12 lb | 27 lb | 29 lb | 25 lb |

- **Two people leave you about $1,065 short**, or about 2 fundraisers. (See Review, point 1: it is about $615.) With traps, bowl moves, and talks (step 3) it is about $1,200, from
  `results/step3-play-2026-12-30.jsonl`. The more reliable they are, the more they cost.
- **Raiders take about 12% of the food,** up from 7%.
- **An evening guard pays off a little.** With the second person working 2 pm to 10 pm and guarding first, raiders took 14 lb instead of 25, at no extra wage. That is about $55
  of food a year. (See Review, points 1 and 6.) Money at the end was about the same (−$967 ± 875). Guarding after 10 pm costs 20% more, and more than it saves.
- **Wages are still the big cost,** about $10,300 against $1,075 for food.
- **Doing nothing** gets you dismissed on day 14 (2 streets).
  Since step 3 (2026-12-30) it takes until day 17, 21, 19, and 19 on the 4 streets, probably because a season with no complaints now adds 4 confidence on day 14
  (`results/loans-with-neighbors-2026-12-30.jsonl`). (See Review, point 2: that is not the main cause.)
- **Someone jumps their order** for a closer or nicer job in about 2% of the jobs they take, because most jobs are far away.

Every number is a guess until played, apart from those with a source.

## New people every game (2026-12-30)

Every game used to have the same applicants. Cho asked for random ones, and for a choice between a balanced start and chance. Built in PR 4.

- **New people each game,** on the same street. At the end, "Same people again" brings back the ones you had.
  Since 2026-12-31 the street is new each game too, and one seed decides both: see `first-playable-version.md`, section 6.
- **Balanced start,** a box on the opening screen, ticked at first. The first three applicants get 3.2 points each: 3 for reliability, 1 for not minding
  rain, 1 for noticing things about cats, each times how good they are, from 0 to 1. How much food they put out and what they like doing stay random.
- **Without the box,** the first three are drawn at random. Later applicants are always random.

**An example:** someone who misses 1 day in 10 has 0.8 × 3 = 2.4 points, so 0.8 is left. They may mind rain a lot and notice most things, or the other way around. Someone who misses
2.5 in 10 has 1.5 points, so they are good at both.

**Are balanced people equally good?** Each was the only person hired for a year on seed 1002, and the script moved bowls and talked to neighbors. Four groups of three each way:
`tools/play-check.mjs`, results in `results/applicants-play-2026-12-30.jsonl`.

| | Balanced, 12 people | Random, 12 people |
|---|---|---|
| Days missed in the year | 10.8 (3 to 16) | 16.2 (6 to 30) |
| Cats at the end | 65.7 ± 3.4 (37 to 79) | 55.9 ± 5.0 (19 to 84) |
| Confidence at the end | 76.8 ± 4.7 (39 to 95) | 72.8 ± 4.8 (39 to 95) |

- **The worst hires are gone,** such as the one who missed 30 days and left 19 cats. The number of cats varied less (standard deviation 12 against 17).
- **They are not perfectly equal.** Confidence varied as much either way, so much of what happens is luck, not the person. (See Review, point 3.)
- **A balanced start is also a bit easier,** since nobody in it misses more than 2.5 days in 10. (See Review, point 3.)
- The first try, with reliability counting double and no lower limit, still made reliable people the better choice, so it was changed.
- One street, one game per person. The points are guesses.

## Only money limits hiring (2026-12-31)

Cho wants to hire as many people as the money allows, for research and other work. The code has no maximum, but only about 18 people
a year applied by themselves. **What came of it:** a job ad in the staff window brings 3 more people the next morning. It costs $50,
which is a guess, and can be placed as often as you like. People still apply by themselves for free, while fewer than 3 are waiting. The faces at the top left
now go on in new rows instead of running across the map.

## Faces, clicks, and arrivals (2026-12-30)

Cho could not find where to set staff priorities, and asked to click on staff, to be told when they show up, and for portraits that match the people on the map. None of this changes how
staff or cats behave.

- **Faces.** Every applicant has a drawn face: skin, hair, sometimes glasses, and clothes. They come from random numbers of their own, so they say nothing about someone's traits, and "Same people again"
  brings the same faces back. Since 2026-12-31 names and faces fit each other (`names-and-portraits.md`). Hair could be gray from age 40 and always was by 70; that rule was a guess. People who are there at the same time wear different colors.
- **On the map,** staff have the same clothes, skin, and hair as their portrait. The simulator draws everyone in the same green, so the game draws its staff again on top, darkened at night and in rain
  as the simulator does it. You stay green.
- **A click on someone on the map** opens their card in the Office tab and puts a ring around them.
- **"Priorities"** is now written above the list of jobs, with a line on what the order means.
- **"Amir came to work."** shows in the corner for 3 seconds. It is not kept in the "On the street" list, because two people over 56 days would fill it. Their card says "At work since 9 am",
  "Not at work. Starts at 9 am", "Did not come today", or "They are waiting to be paid".

## A fuller card (2026-12-30)

Cho asked that a click on someone shows what they are doing, their history, what is known about how they work, and their priorities. The card now has, from the top:

- what they are doing now, how many days they came, and their pay;
- **"Their work so far":** days missed when it was dry and when it was wet, and from their fifth day of filling bowls, how much food they put out against what you asked for, to the nearest 5%. These are counted from what they
  did, so they get better with time. They are separate from the interview, whose ranges stay as they are;
- **priorities,** then work hours;
- **"Their last days":** what they finished on each of the last three days they were due, such as "Filled 2 bowls and checked on cats 3 times.";
- what they said and what interviews showed. It is open when you come from the map.

How observant someone is and which work they like are not shown this way.

## Review (2026-12-30)

A second Claude, which had not seen how this note was written, tried to break it. Its main points were checked again before they were added here. This is still Claude checking
Claude, so it can share blind spots with the author, and it does not replace a review by Cho.

1. **Two people leave you about $615 short, not $1,065.** The script counted a fundraiser when it began, but the last one on 3 of the 4 streets began too late to bring money. What fundraisers really paid can be worked out from
   the saved totals. The shortfall is then $1,873, $1,045, and $666 on three streets, and $1,125 is left over on the fourth: −$615 ± 632 on average, or about one fundraiser. In the same way, the evening guard's −$967 becomes −$742 ± 675, and
   the $1,200 with traps, bowl moves, and talks becomes $828 ± 457.
2. **Doing nothing lasts longer mainly because of the neighbors.** Under 30 confidence the city asks them, and calm ones add 7 or 8 points, twice. With calm neighbors adding nothing, the player is dismissed on day 14 on all 4 streets. A survey meant
   as pressure therefore helps someone whose cats have all left. This is ticket [#16](https://github.com/choyun1/clowder-city/issues/16).
3. **The applicant test does not show that luck matters more than the person.** Among the 12 random people, missed days and confidence at the end go closely together (correlation −0.92). Among the 12 balanced people, those who
   notice more ended with less confidence (−0.77), so noticing may count for too much in the points ([#17](https://github.com/choyun1/clowder-city/issues/17)). The table also left out money: the balanced group ended with $4,268 ± 99 and the random group with $5,052 ± 184, since
   reliable people are paid for more days. So "easier" holds for missed days, but not for money. It is one street, and one game per person.
4. **Someone who notices almost nothing needs far more than 4 visits** to learn a thing about a cat. That is about 1 in 6 random applicants.
5. **A fundraiser within 10 days of the last brings half,** or $100 a day, which is less than the $120 a full day of staff costs. The note did not say so.
6. **The guard saves food for the cats, not money.** About 11 lb less was stolen, but nearly as much was bought.

**Held up:** the first test table, wages, thefts of about 12%, the job scores, and the pay, interview, and inspector rules. **Not checked:** the two job advertisements, one of which is no longer online, the federal and California pay pages, and the feeding study.
