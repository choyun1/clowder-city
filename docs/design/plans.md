# Plans: a tree of unlocks

Status: written 2026-12-31 with AI help. Cho agreed to part 1 of section 8 the same day, and it is built (see "What came of it"). Parts 2 to 4 wait until Cho has played it. Ticket: [#42](https://github.com/choyun1/clowder-city/issues/42).

## In short

**The problem.** Cho played the game and missed "a sense of progression". Day 40 offers the same choices as day 4. The scripted player is also free on 39 of 56 days, so there is little to spend those days on.

**The proposal.** A small tree of **plans**, in four branches: Care, Street, City, and Supporters. You run one plan at a time. It costs a little money and takes 8 or 14 days, and a day of your own time makes it go twice as fast that day.
In a year you finish about 5 or 6 of 8, so two games can go differently. Most plans give you something to do or to see on the map. The last step of each branch waits for a second year.

![The Plans window, drawn over an older picture of the game. Vet partner is done, Cat houses is under way, and the rest are open or locked.](plans/plans-window.png)

This picture is a sketch, not the game. The symbols are stand-ins.

## Terms

- **Plan**: one unlock, from choosing it to having it.
- **Help**: a day of your own time spent on the plan.
- **The scripted player**: `tools/play-check.mjs` with plan `2+tmac`. Two people work, one traps until day 20, and the other cleans up first. The script raises money, moves bowls, and talks to neighbors. It never interviews anyone or watches cats.
- **±**: standard error over 8 streets (seeds 1001 to 1008), one year each. Differences are paired by street. A dismissed player counts as 0 confidence.

## 1. What a year has room for

Results are in `results/plans-trials-2026-12-31.jsonl`, made with the game at commit `915caef` and the changes in `results/plans-trials-2026-12-31.patch`.

| The scripted player, no plans     | Average of 8 streets |
| --------------------------------- | -------------------- |
| Days with no task of your own     | 39 ± 3 (22 to 49)    |
| Money at the end                  | $1,034 ± 251         |
| Things known about each cat, of 6 | 1.2 ± 0.2            |

**Three ways to pay for plans**, up to five plans in each:

| Trial                                                        | Confidence, difference | Money, difference | Dismissed, of 8 |
| ------------------------------------------------------------ | ---------------------- | ----------------- | --------------- |
| $300 each, and each one locks you in for 3 days              | −28 ± 12               | +$1,097 ± 607     | 3               |
| $200 each, no time                                           | +1 ± 3                 | −$207 ± 168       | 0               |
| $200 each, and up to 15 single days of help when all is calm | +2 ± 1                 | −$453 ± 141       | 0               |

Differences are from the average of two sets of games without plans (see "How much is chance" below).

- **Being locked in is dangerous.** Three games ended early, on days 20, 45, and 51, which also left more money unspent. On street 1008 the staff had quit, and there were 23 days with empty bowls. The script does not hire again, so a person
  would do better. Still, it says that plans should never hold you for days. The first trial also cost $500 more than the others, so I cannot tell what the price did and what the lock-in did.
- **About $1,000 a year is affordable.** The script held about one more fundraiser and was never dismissed.
- **Fifteen days of help cost nothing that shows,** apart from money that the script did not raise in that time.

**How long does it feel?** Cho wants a game of 5 to 15 minutes. At 8x a year takes 7 minutes without pauses, and only 8x, or a mix of speeds, fits that.

| Speed         | A year | An 8-day plan | A 14-day plan |
| ------------- | ------ | ------------- | ------------- |
| 0.66x, normal | 85 min | 12 min        | 21 min        |
| 3x            | 19 min | 2 min 40 s    | 4 min 40 s    |
| 8x            | 7 min  | 1 min         | 1 min 45 s    |

Help every day halves these. At normal speed the first plan is a long wait. If you mostly play at that speed, the plans, or the days, should be shorter.

## 2. How does a plan move ahead?

_Replaced on 2026-12-31: people work on plans now. See "What came of it"._

**A. By itself, and twice as fast on days you help (recommended).** You pay at the start. The plan moves ahead one day each day. "Help" is a task of one day that adds one more, and you can cancel it like any task.

> Cat houses take 8 days. You start on day 3 and do other things for 4 days, so 4 days are left. Then you help for 2 days in a row: they count as 4, and the plan is done on day 9 instead of day 11.

- There is always something on the way, and a free day is always worth something.
- One at a time, as Cho asked. In Frostpunk, too, [you research one thing at a time](https://twinfinite.net/guides/frostpunk-research-technology-how/), and it costs resources.
- You can switch plans. The old one keeps its progress and its price is not paid twice.

**B. Only money, at once: a shop.** The strongest case for it is that nothing is simpler, and each purchase pays off on the spot. But then money is the only limit, you would buy everything the day a grant arrives, and there is nothing to look forward to.

**C. Only your own days.** This makes your time precious. But the first trial above shows how it goes wrong, and a player with a crisis on the street would see the tree stand still.

**How many fit?** The eight plans of the first year take 88 days in all.

| You start on day 3 and          | Plan days | You finish                                                                        |
| ------------------------------- | --------- | --------------------------------------------------------------------------------- |
| never help                      | 53        | 5: all 4 first steps and 1 second step, or 2 whole branches and 1 more first step |
| help on 15 days                 | 68        | 6: all 4 first steps and 2 second steps, or 3 whole branches                      |
| help on all of the 39 free days | 92        | all 8, the last one just before the end                                           |

**Is there time to use them?** An earlier note of ours said that ["one 10-minute year is too short to use what you unlock"](first-playable-version.md), so that the tree belongs to a campaign. That was partly right, so the first year has only two steps in each branch. A first step
can be ready on day 11, or day 7 with help every day. A second step can be ready on day 25, or day 14 with help. That leaves 31 to 49 of the 56 days to use it, if you begin with it.

## 3. What is in the tree?

**The rule for each plan:** it adds something you can do or see, and it has a downside. A plan that only changes a number is a last resort. The words on the cards are short, as Cho asked on 2026-12-31. Longer ones belong in an encyclopedia, if anywhere.

Every price and length is a guess.

| Plan              | Days, price | On the card                 | What it does                                                                                                                                        | The downside                                   |
| ----------------- | ----------- | --------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------- |
| **Care**          |             |                             |                                                                                                                                                     |                                                |
| 1. Vet partner    | 8, $150     | Send cats to the vet        | You pick a tame cat, and staff carry it in: $60 to treat it, $45 to neuter it. No trap needed. Neutering after a trap also costs $45 instead of $75 | Only cats that trust your staff can be carried |
| 2. Foster homes   | 14, $250    | Kittens grow up safe        | Send up to 4 weaned kittens indoors for 10 days. They come back tamer, or go to an adoption day                                                     | $2 a day for each kitten                       |
| 3. Volunteers     | second year |                             | A helper who works for free on some days                                                                                                            | Not designed                                   |
| **Street**        |             |                             |                                                                                                                                                     |                                                |
| 1. Cat houses     | 8, $200     | Place 2 dry beds            | You place two small houses. Cats sleep there                                                                                                        | Crowds gather, so whose yard is it near?       |
| 2. Night lights   | 14, $250    | Scare off night animals     | You place two lights. Foxes and raccoons turn back within 150 px                                                                                    | More cats live, so there are more to feed      |
| 3. Cat garden     | second year |                             | A fenced corner with cat trees                                                                                                                      | Not designed                                   |
| **City**          |             |                             |                                                                                                                                                     |                                                |
| 1. Feeding permit | 8, $100     | Complaints −3, not −5       | A complaint costs 3 confidence instead of 5                                                                                                         | A day of empty bowls costs 4 instead of 3      |
| 2. Return deal    | 14, $150    | Animal control returns cats | Animal control neuters healthy grown cats and brings them back, so they cost no confidence. Thin, sick, and badly hurt cats are still taken         | You pay $45 for each                           |
| 3. Slow street    | second year |                             | Speed bumps, so fewer cats are hit                                                                                                                  | Not designed                                   |
| **Supporters**    |             |                             |                                                                                                                                                     |                                                |
| 1. Cat records    | 8, $100     | Learn cats 2× faster        | Each check teaches staff twice as much. Helps you choose cats for adoption                                                                          | It pays off slowly                             |
| 2. Sponsors       | 14, $100    | Known cats earn money       | Pick up to 3 cats. Each brings $2 a day for every thing you know about it                                                                           | If one dies or leaves, you lose 2 confidence   |
| 3. Cat cafe       | second year |                             | Friendly cats move in, and visitors pay                                                                                                             | Not designed                                   |

**Things you own can be taken.** Cho decided on 2026-12-30 that collectors take property too (`loans.md`). So cat houses and lights are sold for half their price if you go bankrupt.

**What the trials say about three of these.** Each was given for free, and nothing else was changed.

| Trial                                                          | What changed                                                                                                                 | Confidence, difference |
| -------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------- | ---------------------- |
| Two cat houses from day 11, near the bowls and away from homes | 9 to 11 cats at a time were in them, against 0.1 in the same spots without houses. Complaints fell by 1.2 ± 0.5              | +10 ± 4                |
| Two lights from day 25, beside the bowls                       | Foxes took 5.4 ± 2.3 fewer cats (of 15), raiders took 15 ± 3 lb less food (of 27), and there were 7 ± 2 more cats at the end | 0 ± 2                  |
| Slow street from day 10: 40% of the traffic                    | Cars killed 1.6 ± 0.3 fewer cats (of 1.9)                                                                                    | +2 ± 2                 |

The houses are 22 × 16 px, the size of those in the simulator's old city.

- **You will see cat houses and lights at work.** Houses may help the score too, but that is not certain (see "How much is chance?").
- **Slow street is weak.** It saves fewer than 2 cats a year. That is one reason why it waits.
- **How much is chance?** I played the 8 streets once more with nothing changed but the random numbers from day 10. Confidence came out 12 ± 7 higher and the number of cats 6 ± 4. So 8 streets cannot show an effect on confidence of that size.
  For that reason I compare with the average of the two sets.
- **Raccoon-proof feeders were tried and left out.** They saved 22 ± 4 lb of food, about $110, and lights save most of that.

**Worked out on paper, not tried:**

- **Feeding permit:** the script had 2.0 ± 0.9 complaints a year, so it would save 4 confidence. In an earlier test, a player who neither talked to neighbors nor moved bowls had about 6, so it would save 12 (`cleanup-and-adoption.md`).
- **Return deal:** animal control took 3 cats on one of the 8 streets, 4 on another, and none on the rest. It is insurance, and worth little to a careful player.
- **Vet partner:** the cheaper neutering alone does not pay. After day 10 the script neutered 3.3 cats a street, which would save about $98 of the $150. What you pay for is choosing the cat.
- **Sponsors:** with 3 cats and 2 things known about each, $12 a day from day 25, or about $370 in all. With cat records from day 11, the script knew at least 1 thing about 3 or more cats on day 24 on 7 of 8 streets, and 2 things on 3 streets.
  It does not watch cats itself, so a player who does should know more.

**The simulator stays as it is.** Cat houses exist in it, and cats used the ones added in the middle of a game. The game already sends raccoons home when a person comes near, and lights worked the same way for foxes.
That corrects `first-playable-version.md`, which said that keeping animals out needs a change to the simulator. Foster homes and drawing a cat house in the middle of a game were not tried.

_Another option:_ either-or plans, where choosing one closes the other, as with laws in Frostpunk. It makes games differ more. With 5 or 6 of 8 plans in a year, you already leave some out, so I would wait.

## 4. How it feels

- **The command bar** shows the plan under way: its symbol and a ring that fills. When no plan is running, it wiggles now and then. A click opens the tree. The bar is being designed in another thread.
- **Choosing takes two clicks:** the card, then "Start". The map shows behind the window.
- **When a plan is done,** a note bounces in with the symbol and the name, such as "🏠 Cat houses!", and a button, "Place". The game does not pause, as Cho decided for tasks.
- **A plan leaves something on the map** where it can: houses, lights, a heart over a sponsored cat.

## 5. Does anything carry past the first year?

**A. Nothing, for now (recommended for the first part).** Plans belong to one game. It is the quickest way to learn if they are fun.

**B. "Stay another year" (recommended next).** The review at the end of the year offers to go on with the same street, cats, staff, and plans. The last steps open: volunteers, cat garden, slow street, and cat cafe. You can also stop there, so a game can still be short.

I let the scripted player go on for a second year on 6 streets (1001 to 1006). It works, but little is at stake. Nobody was dismissed, and confidence ended at 80 to 100. The four easier streets were at 94 or more at the end of every season of that year. The two hard ones (1001 and 1005) climbed from 41 and
31 to 80 and 82. Street 1002 ended with 154 cats. So a second year needs new demands from the city, and not only new plans.

**C. Rewards that carry into every new game.** Many games do this, and it gives a reason to start again. But stronger players would start with more, the first game would have to be weak on purpose, and the same seed and choices would no longer give the same game.
In its best form it would add variety and not strength, such as new kinds of streets. That could come later.

## 6. Where the rest of step 4 connects

| Part ([#5](https://github.com/choyun1/clowder-city/issues/5)) | Where it meets the plans                                                                                                                                               |
| ------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Paid vet trips                                                | They become part of "Vet partner". Today staff take sick cats by themselves for free, about 8 times a year. Whether that should cost money is a question for that note |
| Events                                                        | Plans soften them: a stray dog meets the lights, a cold week meets the cat houses. Some can offer a cheaper plan                                                       |
| The ultimatum                                                 | With a permit, the city gives you more days                                                                                                                            |
| The year-end review                                           | It lists the plans you finished and offers another year                                                                                                                |

**Will the game get too easy?** It may already be ([#6](https://github.com/choyun1/clowder-city/issues/6)). Plans give no confidence of their own, and their price is real. After each part, the script plays with and without plans.
Events should then bring the pressure back.

## 7. Questions for Cho

1. **Do plans move ahead by themselves, with your own days making them faster?** Recommended: yes.
2. **Is this the right set of eight for the first year?** Recommended: yes. Any of them can be swapped.
3. **Does everything stay within one year at first, with "Stay another year" built together with the year-end review?** Recommended: yes.

## 8. Build order

Each part is one pull request that you can play.

1. **The tree, the ring in the bar, and the four first steps:** vet partner, cat houses, feeding permit, and cat records. If this does not make the year feel better, we stop and rethink.
2. **The four second steps:** foster homes, night lights, return deal, and sponsors.
3. **The rest of step 4,** with its own note. The year-end review offers another year.
4. **The second year:** new demands and the last steps, with their own note.

## What came of it

**2026-12-31, part 1.** Cho answered "ok fine for now to start". The tree, the ring, vet partner, cat houses, feeding permit, and cat records are built. The rules are in `src/plans.js` and `src/program.js`.

**Decided while building:**

- **Help counts from moment to moment.** The plan moves twice as fast while you help, so stopping halfway keeps the work. If the plan is finished while you help, you are free at once.
- **Vet partner:** you press a button on the cat's card. The next free staff member it trusts fetches it, whatever their list says, and you pay then. "Trusts" means 0.65 of 1, the simulator's own limit. Treating takes 2 days and neutering 0.6. A stethoscope in the list of cats marks those that trust your staff.
- **Cat houses** can be moved at any time for free. While you place one, the areas close to homes are shaded, as for bowls. They have a tab under "Traps & bowls".
- **Feeding permit:** its card also says what gets worse: "Complaints −3, empty days −4".
- **Cat records** also show dots in the list of cats for how much you know about each.
- The second steps say "Soon", and the last ones "Year 2".

**What the script shows** (`results/plans-first-steps-2026-12-31.jsonl`, plan `2+tmac` against `2+tmacv`, 8 streets). With "v" the script does all four, cat houses first, helps on free days, and has trusted cats neutered.

| At the end of the year | Without plans | With plans | Difference  |
| ---------------------- | ------------- | ---------- | ----------- |
| Confidence             | 76            | 97         | +20 ± 7     |
| Complaints             | 2.0           | 0.5        | −1.5 ± 0.6  |
| Things known per cat   | 1.2           | 2.3        | +1.1 ± 0.2  |
| Cats                   | 50            | 54         | +3 ± 3      |
| Money                  | $1,034        | $759       | −$275 ± 214 |

- **The game gets easier.** Confidence was higher on all 8 streets, and 7 of them ended at 98 or more. Part of that may be chance (see "How much is chance?"), but it fits with [#6](https://github.com/choyun1/clowder-city/issues/6). Prices, or more pressure from events, have to answer it.
- **All four plans were done between days 20 and 32.** After that there is nothing left to choose until part 2 is built.
- 7 to 9 cats at a time were in the houses, and staff took 2 to 8 cats a street to the vet.
- The four plans were tried only together, so this does not say which of them helps.

**2026-12-31, after Cho saw part 1.** Cho: "the plans should unlock options that you still have to pay for right? like the dry beds".

- **You buy each cat house.** The plan now costs $100 instead of $200 and brings no house by itself. Each house costs $100, paid once it stands, and you can own up to 4. All three numbers are guesses. Collectors sell each for $50.
- The vet already worked this way: $60 or $45 a visit. The feeding permit and cat records change a rule, so there is nothing to buy after them.
- Later plans that place something, such as night lights, should follow the same pattern.
- The tree moved into the tray above the new bar ([`command-bar.md`](command-bar.md)), as command 8.

The same 8 streets again, with two houses bought (`results/plans-paid-houses-2026-12-31.jsonl`), against the games without plans above: confidence +15 ± 4, complaints −1.3 ± 0.5, money −$418 ± 159, and 6 of 8 streets at 98 or more. All four plans were done between days 20 and 30. So paying for the houses costs money, but the game is still easier with plans.

**2026-12-31, people work on plans.** Cho asked for researchers: "you could do it, or a staff member, or both, as many as you want but with diminishing returns (see frostpunk for this model of workshops)", and "so plans don't advance on their own". This replaces option A of section 2. Cho also expected that the plans should then take a bit less time.

- **A plan moves only while someone works on it.** "Work on plans" is a job like the others, done at the office. The Plans tray shows you and each of your staff, and a click puts somebody on the plan or takes them off. A click puts the job on their list after filling the bowls, and before the jobs that never end.
- **Each person adds less.** One is 100%, two are 130%, three are 150%, and each one after that adds 10%. These are the shares of the first, second, third, and later workshops in Frostpunk, according to a summary of [its wiki](https://frostpunk.fandom.com/wiki/Workshop).
- **Your own day** counts as one work day of 8 hours, spread over the whole day, and you count as the first person.
  _Changed 2027-01-01:_ an hour of yours counts as an hour of work, in your own working day (`your-workday.md`).
- **Plans are shorter:** 5 work days for a first step and 8 for a second, instead of 8 and 14 days. That is a guess, set after trying 6 work days.
- **Cards say more.** The plan cards, the cat houses tray, and the vet buttons say in a few words what you get. A mark shows cats known to have a wound or cat flu, and news tells you when a cat is back from the vet.
- Unlocks that make plans faster are for later: [#55](https://github.com/choyun1/clowder-city/issues/55).

The 8 streets once more (`results/plans-researchers-2026-12-31.jsonl`). The differences are from games without plans. The staff member is the last one hired, who also cleans up and feeds.

| Who works on plans | Days for each plan | Confidence (88 without plans) | Money       | Days with empty bowls (1 without plans) |
| ------------------ | ------------------ | ----------------------------- | ----------- | --------------------------------------- |
| You, on free days  | 12                 | +5 ± 2                        | −$379 ± 183 | 2                                       |
| One of two staff   | 11                 | +1 ± 5                        | −$604 ± 198 | 3                                       |
| Both               | 6                  | +7 ± 5                        | −$345 ± 187 | 3                                       |

- **Staff fill the bowls before they work on a plan.** At first a click put plans at the top of their list. Then one of two staff finished a plan every 7 days, but there were 6 days with empty bowls, and confidence ended 9 ± 6 lower than without plans (`results/plans-researchers-first-2026-12-31.jsonl`). You can still drag plans to the top yourself.
- **The tree now lasts most of the year.** With both on it, all four plans were done between days 21 and 36. With you alone, or one of the staff alone, that took until day 32 to 51, and on two streets they did not all get done.
- **The script is not a person.** It never hires a third person for the plans.
- The games without plans end higher here than above (88 against 76), because the game itself has changed since.

## What this rests on

- **Guesses:** every price, length, and amount in section 3, and the distance of the lights.
- **Not tried when this was written:** any plan as the player would get it, several plans together, foster homes, carrying a chosen cat to the vet, sponsors, the permit, and the return deal. The four in part 1 have been since.
- **The scripted player is not a person.** It looks at every neighbor many times a day and never watches a cat. Someone who does watch has fewer free days.
- **Not known:** whether this is what was missing. Only playing can tell.
- The claims about Frostpunk come from web search summaries, not from the game.

## Review (2026-12-31)

A second Claude, which had not seen how this note was written, tried to break it. This is still Claude checking Claude, so it can share blind spots with the author, and it does not replace a review by Cho. It found the following, and all of it is changed above:

1. **Several plans came too late in the year.** Foster homes could be ready on day 41 at the earliest without help, too late for a kitten to grow up. There are now two steps in each branch instead of up to three, and 8 plans instead of 9. The note had also not mentioned that an earlier note called one year too short.
2. **Sponsors would have done nothing for weeks,** because they needed cats you know 3 things about, and there are hardly any by then. They now come after cat records, and pay for each thing known.
3. **Vet partner would not have paid for itself.** It now comes first and lets you choose a cat.
4. **The lights were tried from day 10,** before anyone could have them. From day 25 there are 7 more cats, not 17.
5. **The cat houses in the first trial were too big.** They are now the simulator's size, and hold about 10 cats instead of 15.
6. **The second year was tried only on easier streets,** and the 154 cats were left out.
7. **Cho's decision that collectors take property was missing** for houses and lights.
8. **The first trial of payment was described wrongly,** the pace was given only at 3x, and the picture showed day 4 with a plan done.

No point is disputed. **Held up:** the averages and errors in the tables and the worked example. **Not checked by the reviewer:** the claims about Frostpunk, the changes made after the review, and the plans in play.
