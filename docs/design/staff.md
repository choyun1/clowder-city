# Staff, interviews, getting to know cats, and city oversight

Status: waiting for Cho's answers. Nothing here is built. Written 2026-12-30 with AI help, after
Cho played step 2. It changes sections 4 to 6 of `first-playable-version.md`.

## In short

- You are the **director**. You can hire several people, each for a one-time cost and a daily wage.
- Every staff member has a **list of jobs in an order you set**. They work down it each day.
- **One interview tells you about the whole person**, but how sure you can be varies.
- **The game no longer pauses when you are free.** A note in the corner tells you, and noticing it is up to you.
- **You get to know cats over time**, with some luck, and faster for the cats you follow.
- **Low confidence brings the city to your door,** and its emergency money comes with strings.
- Seasons become **14 days**, so a year is 56.
- Hiring moves to an **office**, the caretaker's house on the map.

The simulator needs no changes. Every price, chance and wage below is a guess, to be tuned by playing.

## Terms

- **Staff member**: someone you pay by the day.
- **Job**: work a staff member does, such as filling the bowls.
- **Task**: something you do in person. One at a time, as now.
- **Applicant**: someone who would like to work for you.
- **Follow**: mark a cat to keep an eye on. Optional, for any number of cats.
- **±**: standard error over 3 streets, paired by street. Three is a small sample, so read these as rough guides.

## Decided by Cho (2026-12-30)

| Question | Answer |
|---|---|
| Season length | 14 days |
| Who works for you | Staff who do various jobs, not one caretaker per plot. You set the order of their jobs |
| What staff cost | A one-time cost and a daily wage |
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
75% of dry days, and less often in rain. Script and results: `tools/staff-check.mjs`, `results/staff-check-2026-12-30.jsonl`.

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

**Recommended: two jobs a day each, down their own list.** Every morning each person takes the first job on their list that
nobody has taken, and at midday the next one.

> Gloria's list is *feed, watch cats*. Amir's is *feed, watch cats* too. On a normal day Gloria feeds, so Amir watches cats
> and Gloria joins him in the afternoon. If Gloria does not turn up, Amir feeds.

So cover for missed days comes from the order you set, with no extra rule.

*Another option:* jobs by the hour, as in RimWorld. It is richer, but a day lasts 7 seconds at 3x, too short to follow it.

**Jobs, and when they arrive:**

| Job | What it does | When |
|---|---|---|
| Feed | Fills the bowls once | Now |
| Watch cats | You learn about cats faster (section 4) | Now |
| Clean up | Clears bodies and mess before neighbors see them | Step 3 |
| Set traps | Sets them where you have marked. You choose the places | Step 3 |
| Take cats to the vet | Looks for sick cats, not only those met at the bowls | Step 4 |

With only two jobs at first, a third person adds little. That is expected until step 3.

**In the simulator,** its one caretaker is whoever is feeding that day. The others walk their own rounds beside them, as
your own feeding round already does.

## 2. What do staff cost?

**Recommended: $50 to hire and $5 a day,** with a grant of $400 at the start of summer, fall and winter, and $150 per fundraiser.

| A year (56 days) | One person | Two people | Three people |
|---|---|---|---|
| Hiring | $50 | $100 | $150 |
| Wages, from day 2 | $275 | $550 | $825 |
| Food, from the runs above | $1,245 | $1,683 | $1,683 |
| **Cost** | **$1,570** | **$2,333** | **$2,658** |
| Start, grants and donations | $1,868 | $1,868 | $1,868 |
| **Left without a fundraiser** | **+$298** | **−$465** | **−$790** |
| Fundraisers to break even | 0 | about 3 (9 days) | about 5 or 6 (16 to 18 days) |

Income is $500 at the start, 3 grants of $400, and donations of $3 a day at 60 confidence. Trips to the vet stay free until step 4.

- **One person is safe but patchy.** Two are steady, and cost you 9 days of fundraising. That is the trade.
- **Today's income would not work.** At $170 a grant and $80 a fundraiser, two people would need about 14 fundraisers.
- **If you cannot pay,** that day's wage goes unpaid and the person does not come the next day. After 3 unpaid days they quit.
- **Letting someone go** is free and takes effect at once.

*Another option:* wages that depend on the person, so good people cost more. Realistic, but it would give away the
truth the interview is meant to uncover. Better kept for later.

## 3. What does an interview tell you?

**Recommended: a range for each trait. The truth is always inside it, but not always in the middle.** An interview takes a day.

| Trait | A lucky interview | An unlucky one |
|---|---|---|
| Missed days | "Misses 1 to 2 days in 10" | "Misses 0 to 5 days in 10" |
| Rain | "Stays home in heavy rain 2 or 3 days in 10" | "Hard to say about rain" |
| Food | "Puts out about as much food as you would" | "Puts out anything from less to a lot more" |
| Eye for cats (new) | "Notices everything" | "Hard to say" |

Each trait gets its own luck: narrow, medium or wide, with equal chance. Someone may be an open book about rain and a mystery about
missed days, so you may turn down a person because you are unsure and not because they are bad.

- **The claim** ("I never miss a day") stays as the only thing you know before an interview.
- **A second interview** halves every range, for another day.
- **Working with someone** shows the truth too: "Came 9 of 11 days".
- **Dismissing an applicant** is free. The next one appears after 2 to 5 days, at random. At most 3 wait at a time.

*Another option:* interviews that are sometimes simply wrong. That feels unfair, because you cannot tell bad luck from a bad choice.

## 4. How do you get to know a cat?

Today a line such as "Wins fights" appears once a cat has done the same kind of thing often enough, whether or not anyone was watching.

**Recommended: each day there is a chance to notice one new thing about each cat.**

| | Chance a day | One new thing about every |
|---|---|---|
| Every cat | 3% | 33 days |
| A cat you follow | plus 20%, shared among all the cats you follow | 4 days if you follow one, 13 if you follow four |
| Staff watching cats | plus 5% for every cat, more or less with their eye for cats | 13 days |

- **Sharing the 20% is the limit on following.** You can follow everyone, but then it does almost nothing.
- **What you notice is true.** It comes from the cat's hidden traits, in plain words: "Keeps away from people", "A good hunter",
  "Starts fights over food". There are about 6 things to learn about each cat, in random order.
- **The life story does not change.** Events are still recorded as they happen.
- **"You don't know much about this cat yet"** goes away with the first thing you notice. Then the page says how much is left: "2 of 6 things known".
- **It should matter.** From step 3, knowing a cat tells you which ones are wary of traps or friendly enough to be adopted.
- **Research** could later raise these chances.

## 5. Where does it all go on the screen?

- **The office** is the caretaker's house. Click it, or a button with the same name, to see staff, their job lists and applicants. A
  badge shows how many people are waiting. The button is there because nothing else tells a new player that the house can be clicked.
- **The Program tab** keeps what you are doing, what you could do next, money in and out per day, and what the city noticed.
- **Corner notes** appear at the bottom left of the map for about 8 seconds: "You finished interviewing Gloria." Clicking one opens
  the right place. **"You are free"** stays until you start something.
- **What still pauses the game:** you (the space bar), the opening, and the end. The ultimatum in step 4 should pause too.

The word "Caretaker" on the map is drawn by the simulator, so the game would put its own "Office" sign over it.

## 6. What does your own time go to?

| Yours only | Anyone's |
|---|---|
| Interviews, fundraising, asking the city for money | Filling the bowls, watching cats |
| From step 3: talking to neighbors, choosing where traps and bowls go | From step 3: cleaning up, setting traps |

Filling the bowls yourself takes your whole day. For a staff member it is half a day at $5, so $2.50. That makes it an emergency measure
soon after the start.

## 7. What does low confidence do?

**The problem** (raised by Cho): asking the city for $100 on day 1 is nearly free. It costs 10 confidence, which lowers donations by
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

## Build order

One pull request before step 3, in this order, so that each part can be tried alone:

1. 14-day seasons, no pausing, corner notes, and dismissing applicants
2. Staff with wages and job lists, and the office
3. Interviews with ranges
4. Getting to know cats
5. The inspector, and strings on emergency money

**Checks:** the same choices still give the same game; doing nothing still gets you dismissed; two staff who both put feeding
first never leave the bowls empty while either turns up; an interview's range always contains the truth; money over a year matches the table in section 2 to
within the spread between streets.

## Questions for Cho

1. **Two jobs a day down a list** (section 1): is that the kind of priority order you meant?
2. **Ranges that are always true** (section 3), or should an interview sometimes mislead you?
3. **Sharing your attention among the cats you follow** (section 4): does that feel right as the limit?

Everything else follows the recommendations unless you say otherwise.
