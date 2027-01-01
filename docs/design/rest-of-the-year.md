# The rest of the year: a last warning, events, vet trips, and a review

Status: written 2027-01-01 with AI help, for Cho to decide on. Cho chose to build all of it on the same day, which says yes to the four questions in section 6. All of it is built (see "What came of it" at the end). Ticket: [#5](https://github.com/choyun1/clowder-city/issues/5).
It also proposes an answer to [#16](https://github.com/choyun1/clowder-city/issues/16), and bears on [#6](https://github.com/choyun1/clowder-city/issues/6). It replaces the lines about vets, events, the ultimatum, and the end of the year in `first-playable-version.md`.

## In short

**The problem.** A careful player has little to worry about after spring, and a struggling player is dismissed without a last chance. Sick cats are treated for free, without you. And the year ends with two sentences, whatever happened in it.

**The proposal.** Four parts:

1. **A last warning.** When confidence falls under 20, the city names what went wrong and gives you 7 days to put it right.
2. **Three events a year,** one each in summer, fall, and winter, drawn from four to start with. Each one comes with notice and a choice, and is easier if you prepared for it.
3. **Vet trips that you decide on and pay for.** Staff no longer take sick cats by themselves. They tell you, and you choose.
4. **A review at the end of the year:** the city's verdict, what moved its confidence, what you chose, and what became of the cats.

I played 240 years by script to see what these would do. Two results shaped the note. A hard frost cost a street with two bowls and no cat houses 11 cats, and a well-equipped one none. And ten extra cats or an outbreak of cat flu showed no clear effect on the city's confidence, so what makes an event tense is mostly neighbors, time, and money.

## Terms

- **Confidence**: how far the city trusts you, 0 to 100. At 0 you are dismissed.
- **Annoyance**: how close a neighbor is to complaining. At 100% they complain. The map marks them as annoyed from 50%, and as close to complaining from 80%.
- **Portion**: the food you ask staff to put out for each cat.
- **Four players, all scripts** (`tools/play-check.mjs`), which hire on the first day and raise money when it runs low:
  - _One feeder_ (`1+`): one person works, and nobody traps or talks to neighbors.
  - _Two, and traps_ (`2+t`): two people work, and one traps until day 20.
  - _Careful_ (`2+tmac`): the same, and the script also talks to neighbors, moves bowls, and has someone clean up.
  - _Careful, with everything_ (`2+tmacvbu`): also two more bowls, four plans, two cat houses, neutering by the vet partner, and adoption days.
- **±**: standard error over 8 streets (seeds 1001 to 1008), one year each, unless another number is given. Differences are paired by street. A dismissed player counts as 0 confidence.
- **Days of your time**: lengths are given in whole days, as tasks are now. They may become hours if the player gets working hours, which is being designed separately. (2027-01-01: they did, in `your-workday.md`. A day here is then one working day of 10 hours.)

Every price, length, and number of points below is a guess unless it says otherwise.

## 1. The last warning

**What happens now.** Under 40 an inspector comes, under 30 the city asks the neighbors, and under 20 you read that the council is losing patience. After that, nothing until you are dismissed.

### What does the city ask for?

It adds up what cost you confidence in the last 14 days and names the largest of these three. Only a loss of one of these kinds can start a warning.

| What cost you most                                  | What the city asks                                                                             | How you see it            |
| --------------------------------------------------- | ---------------------------------------------------------------------------------------------- | ------------------------- |
| Empty bowls, thin cats, or a poor inspection        | Food in the bowls at the end of 5 of the 7 days, and under a third of the cats thin on the 7th | A row of 7 marks          |
| Complaints, cats taken away, or what neighbors said | On the 7th day, nobody is close to complaining, and nobody has complained in the last 3 days   | The marks over the houses |
| Loans paid back late                                | Nothing is overdue on the 7th day                                                              | The line with each loan   |

> The game pauses. "The council has had enough. Two neighbors complained, and animal control took a cat. By the evening of day 31, nobody on this street may be close to complaining."

**If you do it,** you gain 15 confidence. **If not,** you are dismissed on the evening of the 7th day. The first day is the one after the warning. It comes once a year.

**What should it ask of you about neighbors?** I tried two demands with the two weaker players, in two ways each: they go on as before, or they spend every day of the warning talking to the angriest neighbor. The third row was not played. It is worked out from the same games as the second.

| The demand                                                               | Streets      | Warnings about neighbors | Passed, going on as before | Passed, talking every day |
| ------------------------------------------------------------------------ | ------------ | ------------------------ | -------------------------- | ------------------------- |
| Nobody is annoyed (50%)                                                  | 1001 to 1008 | 9                        | 0                          | 2                         |
| Nobody is close to complaining (80%)                                     | 1001 to 1016 | 15                       | 3                          | 9                         |
| **The same, and nobody has complained in the last 3 days (recommended)** | 1001 to 1016 | 15                       | 3                          | 6                         |

- **Why the last 3 days?** A neighbor who complains has let off steam, and is 70% less annoyed right after. So a complaint just before the end would pass the demand by itself. Three of the 9 passed that way, and all three were dismissed later in the year anyway.
- **Talking alone is a weak answer,** with 6 of 15 against 3 of 15. A person can also move a bowl, clean yards, or trap, which the script did not try. If play shows that you cannot turn it around in 7 days, give it more days.
- **Passing does not mean you are safe.** Of those 6, one was dismissed later. The others ended the year at 65, 32, 31, 21, and 9, and the last two would be let go by the review (section 4). These are the weakest players, so I would keep the 15 points and look at them first when tuning.
- **"No complaints" was the demand in the first design** (for 5 days). I would not use it alone, because it can be failed on the first day with nothing left to try.
- **Hardly any warning was about something else.** Street 1012 was asked for food, and so is a player who does nothing at all. Nobody was asked about loans, and the part about thin cats was not tried.

### What if confidence reaches 0 during the 7 days?

- **A. You are dismissed at once.** Simple, but one complaint at 4 confidence could end the last chance on its first day.
- **B. The city waits until the 7th day (recommended).** It said 7 days, and it keeps its word. In the trials confidence often touched 0 on the way.

**What else has to be settled, with B:**

- **Emergency money** costs 10 confidence, which is nothing once you are at 0. So the council gives none during a warning. Asking for it cannot start a warning either, or a player with full bowls could take $1,000 and pass at once.
- **Other losses,** such as bankruptcy or saying no to an event, cannot start a warning. At 0 they get you dismissed, as now.
- **No inspector comes during a warning.** In the trials the script talked to neighbors, left the inspector standing, and lost 4 more.
- **A petition ends when a warning begins** (section 2). Otherwise everyone would be harder to calm just then.
- **The end of the year.** No warning starts that could not finish by day 56. In the last 7 days nobody is dismissed before the year ends, whether they had a warning or not. The review decides (section 4). This was not tried.

**The feeding permit.** `plans.md` says that with a permit the city gives you more days. I would make it 9 days instead of 7, and still 5 days of full bowls.

### The survey that rescues a player who does nothing ([#16](https://github.com/choyun1/clowder-city/issues/16))

Each calm neighbor gives 1 confidence when the city asks around, and a street without cats is calm.

- **A. Calm neighbors give nothing.** But then a player who feeds the cats well and is unpopular with one house loses a way back up.
- **B. Calm neighbors count only while there is food in the bowls (recommended).** I tried it with a player who does nothing. They were dismissed on day 14 on 6 streets, and on days 10 and 13 on the others. The ticket found days 17 to 21 before, on four of these streets.

With B and the last warning together, doing nothing ends on day 16 or 17, which is still clearly a loss.

## 2. Events

**The rules for every event:**

- **Three a year,** one each in summer, fall, and winter. Spring has its own emergency. The seed decides which ones and when, and none comes twice.
- **You hear of it some days before,** and the game pauses for the choice. `staff.md` says that the game otherwise never pauses for you. Three pauses a year seem few enough, and the choice shapes the next weeks.
- **No choice is free or plainly right.**
- **None comes during a last warning or while collectors are there.** It is left out, not put off.

### Which events make a difference?

I put each one into the game without any choice, and the script did not know about it.

| Trial                                                                     | Player                   | Cats at the end | Starved    | Complaints | Confidence |
| ------------------------------------------------------------------------- | ------------------------ | --------------- | ---------- | ---------- | ---------- |
| Hard frost: the cold costs cats 4 times as much, days 46 to 50            | Careful                  | −11 ± 3         | +9.2 ± 2.5 | +0.2 ± 0.2 | −4 ± 2     |
|                                                                           | Careful, with everything | 0 ± 1           | +0.5 ± 0.3 | −0.1 ± 0.1 | +2 ± 1     |
| Petition: neighbors complain at 60% of the usual annoyance, days 30 to 43 | Careful                  | −2 ± 3          | −2.2 ± 1.7 | +2.4 ± 0.8 | −18 ± 7    |
|                                                                           | Careful, with everything | 0 ± 3           | 0.0 ± 0.2  | +0.8 ± 0.7 | −4 ± 4     |
| Ten more grown cats, not neutered, day 20                                 | Careful                  | +14 ± 3         | +0.1 ± 1.8 | +0.1 ± 0.5 | −1 ± 4     |
|                                                                           | Careful, with everything | +13 ± 3         | +0.2 ± 0.2 | 0.0 ± 0.0  | 0 ± 1      |
| Ten more cats, already neutered                                           | Careful, with everything | +12 ± 3         | +0.4 ± 0.2 | +0.1 ± 0.1 | −1 ± 0     |
| Cat flu: 10 cats fall ill at once, day 30                                 | Careful                  | +2 ± 3          | −2.6 ± 1.3 | 0.0 ± 0.2  | +1 ± 2     |
|                                                                           | Careful, with everything | −1 ± 3          | 0.0 ± 0.2  | −0.1 ± 0.1 | +1 ± 1     |
| Cat flu, with half the cats vaccinated first                              | Careful, with everything | −2 ± 2          | −0.1 ± 0.1 | −0.1 ± 0.1 | +1 ± 1     |

- **A frost and a petition reward preparation.** They hurt the careful player and not the one with everything. That player differs in several ways, such as 4 bowls instead of 2, so this does not say which of them helps against the cold.
- **The player with everything can hardly show an effect on confidence.** Five of the 8 streets end at 100 without any event, and street 1005 is lost on day 21, before most of them. So for confidence, the rows of the careful player say more.
- **Ten more cats cost mostly food.** It was 42 ± 10 lb for the careful player, or about $210, and 24 ± 5 lb for the other. The other also paid $197 ± 119 more to the clinic, because it goes on neutering. No clear effect on confidence showed.
- **Cat flu made no difference that shows.** It killed about 2 more cats (2.0 ± 1.3 and 1.6 ± 1.4), where 7 to 9 a year die of it anyway.
- **Chance matters here.** Changing only the random numbers once moved confidence by 12 ± 7 on 8 streets (`plans.md`). The petition's effect on complaints is the clearest of those on the city. I compared many things, so one clear result could be luck.

### The four to start with

| Event                      | When         | Notice | Your choices                                                                                                                                                                                       |
| -------------------------- | ------------ | ------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Ten cats need a street** | Summer, fall | 3 days | A building site is closing in on another colony, and the city asks you to take its cats. _Take all ten:_ +4 confidence. _Take five:_ +1. _Say no:_ −4                                              |
| **Another offer**          | Summer, fall | 3 days | Someone on your staff is offered $3 an hour more elsewhere. _Match it_ for the rest of the year, or _let them go_ and hire again                                                                   |
| **A petition**             | Fall, winter | 2 days | Neighbors collect signatures, and for 14 days everyone has less patience. _Hold a street meeting:_ 2 days of your time, and everyone is a third less annoyed. Or _talk to them one by one,_ as now |
| **A hard frost**           | Winter       | 4 days | 5 days of cold. _Borrow two winter boxes_ for $150, which you place and which are taken back after the frost. Or only raise the portion, and place the houses and bowls you can afford             |

- **Worked example, another offer.** It comes on day 30 to someone who works 8 hours on 6 days of 7. About 23 work days are left, so matching costs 23 × 8 × $3 = $552. Hiring again costs $200, and $50 for an ad if nobody good is waiting. But the new person starts a day later, and no cat trusts them yet, so they cannot carry one to the vet.
- **Worked example, ten cats.** About $120 to $210 of food, and $75 for each one you trap and neuter, or $45 with the vet partner: up to about $960 in all. Neutering ten cats brings 4 confidence by itself, as now, so that is 8 in all. Saying no is right when you are short of money. Whether _take all ten_ is simply the best choice for everyone else has to be seen in play.
- **Worked example, a frost.** I tried the boxes with the careful player. 9 to 12 cats at a time were in them. The frost then cost 7 ± 2 cats instead of 11 ± 3, so they may save about 5 (± 3). Straw was my first idea, but cats in a shed already feel only a fifth of the cold, so it would have helped those who need it least.
- **Is it believable?** Alley Cat Allies says to [increase portions in winter and to put out shelters](https://www.alleycat.org/top-10-winter-weather-tips-for-community-cats/). It calls moving a colony [an absolute last resort](https://www.alleycat.org/Relocation), and advises asking builders for a plan that keeps the cats where they are. So the city asks you only after that has failed, and the card says so. I read search summaries of these pages, not the pages.
- **The ten cats in the trial were fairly tame.** Cats from another colony would be warier, and harder to trap or to find homes for.

**Left out, and why:**

- _An outbreak of cat flu:_ no effect that shows (above). A stronger one would mostly kill kittens, which is sad without giving you much to do.
- _A stray dog,_ which `plans.md` mentions: the simulator already sends a loose dog about every third day.
- _Food gets dearer:_ a careful player buys about 180 lb a year for $900. Twice the price for 10 days would cost about $160, and there is nothing to decide but when to order.

**Later:** something good, such as a reporter who wants to meet a cat you know well, and a cheaper plan that the city offers.

_Another option:_ many small events without a pause, as in RimWorld. It would surprise you more often. But each one needs words and a picture, and Cho found the game too heavy on text.

## 3. Vet trips

**What happens now.** When a cat with cat flu or a bad wound trusts someone on your staff, they take it to the vet, unasked and for free, about 5 times a year. Vet partner, a plan, lets you send a cat yourself for $60.

**Does the free care matter?** I switched it off for both careful players. Cats at the end changed by +3 ± 4 and +1 ± 3, and confidence by +2 ± 3 and 0 ± 1. Deaths rose by 9 ± 4 for the first player and 1 ± 3 for the second, so a small harm is possible. Deaths from cat flu rose by about 1 in both (1.2 ± 1.2 and 1.2 ± 0.7).

So vet trips are not about the score. They are about one cat that you care about, and the choice should be yours.

| Option                                               | What is good about it                                                | What is not                                                            |
| ---------------------------------------------------- | -------------------------------------------------------------------- | ---------------------------------------------------------------------- |
| A. Leave it free                                     | Nothing to build, and cats get care while you look elsewhere         | You never decide, and paying $60 for the same thing makes little sense |
| B. Staff go by themselves, and you pay $60 each time | No extra clicks                                                      | About $300 a year leaves without a choice                              |
| **C. Staff tell you, and you decide (recommended)**  | "Save a favorite, or neuter several others?", as in the first design | A handful of notes a year, perhaps more                                |
| D. No care at all until you have the plan            | The plan unlocks the most                                            | A cat you follow falls ill on day 5, and you can only watch            |

**How C works.** Someone checks on a cat that trusts them and finds it ill. A note says "Amir thinks Biscuit has cat flu", with a button, "Vet, $120". The same button is on the cat's card. With Vet partner it costs $60, and the plan still adds neutering by hand, as now. You do not have to answer. Many cats get better by themselves.

- **$120 is twice the partner's price,** so the $150 for the plan come back after 3 trips. It also takes 5 work days, which would be $600 in wages if staff do it. Cheaper neutering pays for part of that.
- **Real prices are higher.** A search summary gave about [$219 for a cat's breathing infection](https://www.catster.com/cat-health-care/costs-of-treating-cat-diseases-and-injuries/) and [$300 to $700 for an abscess](https://www.thepricer.org/cat-abscess-treatment-cost/). I did not check how these pages got their numbers.
- **The card of the plan changes** from "Send cats to the vet" to "Vet at half price, and neuter without traps".

## 4. The review at the end of the year

**What it shows,** on one card, short lines only:

> **A year on Maple Street**
> **The city keeps you on.** Confidence 74.
>
> **What helped:** filled bowls +32, quiet seasons +12, neutering +8
> **What hurt:** complaints −15, empty bowls −9
>
> **The cats:** 36 at the start, 46 now. 64 born, 41 died, 9 left, 4 found a home.
>
> **You chose:** took in five cats in summer. Matched Amir's offer. Borrowed boxes for the frost.
> **Plans finished:** vet partner, cat houses
>
> **To remember:** _Biscuit,_ who lost 3 fights to Gus and still eats first. _Two more names, each with a line, that open the cat's story._
>
> [New street] [Same street again]

(The numbers are made up, to show the card.)

- **The verdict has three levels,** as in the first design: 70 or more, kept on with praise. 30 to 69, kept on. Under 30, let go. The last is new: now you can end at 5 and nothing happens. Of the 16 years that the two weaker players played in the game as it is, 6 ended in a dismissal and 10 were finished. Of those 10, 2 ended under 30.
- **The number of cats is never judged,** as decided in the first design.
- **Cats to remember** are the three still here or gone whose stories have the most lines you know. Cho wants attachment to come from the player's own story about a cat, so the card only points to them.
- **Dismissed and bankrupt games get the same card** with their own first line, since that is when you most want to know what went wrong.

_Another option:_ a grade from A to F, or stars. It is quicker to read and to compare, but it tells you less about what to do next time, and it would have to weigh cats against the city.

**"Stay another year"** was agreed for this card in `plans.md`. I would leave it out until the second year has its own note, because there is little at stake in one yet.

## 5. Is the game still too easy? ([#6](https://github.com/choyun1/clowder-city/issues/6))

The player with everything ended at 100 on 5 of 8 streets, and was dismissed on one (1005). Four seasons of filled bowls and no complaints give 48 points alone, and you start at 50.

I worked out what three rules would do to the saved games (`tools/replay-confidence.mjs`, average confidence at the end). This leaves out that lower confidence also brings less money.

| Rule                                                     | Careful, with everything | Careful | Two, and traps | One feeder |
| -------------------------------------------------------- | ------------------------ | ------- | -------------- | ---------- |
| As now                                                   | 83                       | 84      | 31             | 19         |
| Gains count half above 80                                | 80                       | 80      | 31             | 19         |
| At the end of a season, half of what is above 60 fades   | 82                       | 80      | 30             | 19         |
| The bonuses for a season shrink: 100%, 75%, 50%, and 25% | 76                       | 68      | 21             | 13         |

**Recommended: change none of these yet.** The shrinking bonus takes 16 points from the careful player, but also 10 from a weak one. Events come first, and Cho has to play a year before we know if it is too easy for a person. If it still is, "gains count half above 80" is the first to try, because it leaves weak players alone.

## 6. Questions for Cho

1. **The last warning:** 7 days, a demand that names what went wrong, and no dismissal before the 7th day? Recommended: yes.
2. **Events:** three a year, with a pause and a choice, and these four to start? Recommended: yes.
3. **Vet trips:** staff tell you, and you pay $120, or $60 with the plan? Recommended: yes.
4. **The review:** can you be let go at the end of the year, with under 30? Recommended: yes.

## 7. Build order

Each part is one pull request that you can play.

1. **The last warning, the survey, and the review.** They share the list of what moved confidence.
2. **The four events.**
3. **Vet trips.**

After each part, the script plays 8 streets again.

**Where it goes in the code.** The warning and the events are rules, so they get files of their own beside `src/plans.js`, and `src/program.js` calls them. The frost and the ten cats need `src/colony.js`, which did both in the trials without a change to the simulator. So did keeping staff from going to the vet. All words go in `src/messages.js`.

## What this rests on

- **The trials:** `results/rest-of-the-year-2027-01-01.jsonl`, with a note and the changes to the game beside it.
- **Not tried:** the choices in the events other than the winter boxes and taking all ten cats, another offer, the street meeting, paying for vet trips, the council's money being closed, the permit's extra days, and the review. Events were tried one at a time.
- **The script is not a person.** In a last warning it only talks or fills bowls. A person could also move a bowl, clean yards, or hire.
- **Not known:** whether any of this is fun.
- **Some trial warnings lasted 8 days instead of 7,** because of how the trial counted when a warning came at midnight. So the numbers passed may be a little high.

## Review (2027-01-01)

A second Claude, which had not seen how this note was written, tried to break it. This is still Claude checking Claude, so it can share blind spots with the author, and it does not replace a review by Cho. It found the following, and all of it is changed above:

1. **Straw would have done almost nothing.** Winter boxes replace it, and were tried.
2. **Ten cats and cat flu were tried only with a player whose confidence could hardly move.** Both were tried again with the careful player.
3. **Half of those who passed a warning and finished the year would still be let go.** The note now says how they ended.
4. **A warning could be started on purpose and passed at once,** by asking for emergency money with full bowls. Only three kinds of losses start one now.
5. **A complaint just before the end helped you pass.** The demand now looks at the last 3 days too.
6. **A warning about food was counted among those about neighbors,** and some lasted 8 days.
7. **The ten cats bring more confidence than the example said,** if you neuter them.
8. **Rules met each other without an answer:** a petition and a warning, the permit near the end of the year, and the inspector.
9. **The vet partner's price left out the work** that the plan takes.

No point is disputed. **Held up:** the tables, the other counts, and the claims about what the game does now. The reviewer played 3 of the games again with the same results. **Not checked by the reviewer:** the web pages, and everything changed after the review, including the 24 added games.

## What came of it (2027-01-01): the last warning, the survey, and the review

Built as proposed, in `src/last-warning.js` and `src/review.js`. What differs, or had to be settled on the way:

- **A day counts as fed when somebody put food out, or when food is left at the end.** The note said that food has to be left at the end. But hungry cats can empty a bowl by evening, and the trials counted it this way already. The survey uses the same rule for calm neighbors.
- **A warning that starts overnight begins at once,** because that day is still whole. One that starts in the middle of a day begins the next day. So you always have 7 full days.
- **With a feeding permit you get 9 days, or 7 if 9 would not fit before the year ends.**
- **If a warning runs out in the last week,** you are not dismissed. You miss the 15 points, and the review decides.
- **After the warning's card the game stays paused,** with the window open that helps most: food, neighbors, or money. The ring around your confidence is red until it is over, and a click on it shows how far you are.
- **The review opens a cat's story on the card itself,** because the map and its windows cannot be used while the card is open.
- **The sums in the review are of what each thing was worth.** At 100 or at 0, confidence cannot go further, so they need not add up to the change over the year.

**The script played 8 streets again,** with three players each (`results/last-warning-2027-01-01.jsonl`):

| Player                                                                           | Streets with a warning  | What came of it                                                                           |
| -------------------------------------------------------------------------------- | ----------------------- | ----------------------------------------------------------------------------------------- |
| Does nothing                                                                     | 8 of 8, about food      | Dismissed on day 15 or 16                                                                 |
| One feeder, who spends every day of a warning with the angriest neighbor (`1+r`) | 6 of 8, about neighbors | 1 passed, 4 were dismissed, and 1 ran out on the last day of the year, with 22 confidence |
| Careful (`2+tmac`)                                                               | 0 of 8                  | All finished, with confidence from 57 to 100                                              |

- **A last warning about neighbors is hard to pass by talking alone,** as the trials said. It should be the first thing to look at in play. More days, or a demand that only looks at complaints, are the two things to try.
- **The script is not a person,** and it does not clean yards, trap, or move a bowl during a warning.

## What came of it (2027-01-01): the four events

Built as proposed, in `src/events.js`, with the choices on a card. What differs, or had to be settled on the way:

- **You choose when you hear of an event, and it begins some days later.** Confidence for the ten cats changes at once. In between, you can prepare.
- **A street meeting does not stop what you are doing.** If you are busy when you choose it, it waits under "Your day" until you are free, or until the petition is over. (Later on 2027-01-01: with the player's working hours it takes 20 hours, which is two working days, and it can be put down and fades like a fundraiser. A meeting you are working on when the petition ends can still be held.)
- **The offer goes to someone by chance,** and not to your best person. With nobody on your staff, it is left out.
- **The ten cats keep the wariness they were born with.** In the trial they were fairly tame. They arrive beside your bowls.
- **Winter events come early in the season,** so that a frost is over before the year is. A petition in winter may run until the last day.
- **An event can be tried on day 2** by adding `?event=frost` (or `cats`, `offer`, or `petition`) to the address of the page. The test of the page uses this.

**The careful player played 8 streets again,** once saying no to everything and once saying yes to everything (`results/events-2027-01-01.jsonl`). The first row is from `results/last-warning-2027-01-01.jsonl`, on the same streets. ± is the standard error of the difference from the first row, paired by street.

| Player                 | Confidence at the end | Complaints       | Cats at the end | Money at the end       |
| ---------------------- | --------------------- | ---------------- | --------------- | ---------------------- |
| No events              | 81                    | 2.1              | 51              | $641                   |
| Says no to everything  | 59 (−21 ± 3)          | 4.5 (+2.4 ± 0.7) | 38 (−13 ± 5)    | $1,862 (+$1,221 ± 506) |
| Says yes to everything | 78 (−3 ± 5)           | 2.8 (+0.6 ± 0.5) | 53 (+2 ± 3)     | $412 (−$229 ± 86)      |

- **Events make the year harder for a player who turns everything down** (#6). Nobody was dismissed, but two of these streets got a last warning, where none did before. Both passed it.
- **Saying yes to everything looks like the better choice, if you can pay for it.** It ended 19 ± 4 confidence higher than saying no. Up to 8 points of that are the answer about the ten cats itself, +4 against −4. So the note's rule that no choice is plainly right may not hold yet. If it feels that way in play, the prices are the first thing to raise.
- **The script takes everything or nothing.** It does not weigh one choice against another, and it does not hire again after someone leaves. That is part of why saying no leaves so much money and ends lower.

## What came of it (2027-01-01): vet trips

Built as proposed: staff no longer take sick cats by themselves, they tell you, and you pay $120, or $60 with the vet partner. What had to be settled on the way:

- **Only someone who could carry the cat tells you about it.** Otherwise you would read about cats that nobody can help.
- **They tell you about the same cat again after 7 days at the earliest,** if it is still ill.
- **The button is on the notification,** beside its words. If the cat cannot go just then, a click opens its card, which says why.
- **On the card of a cat, the button is there when you know that it is ill,** or always once you have the vet partner.
- **Cats that trust someone on your staff have a 🩺 in the list from the start,** because that now matters without the plan too.

**The careful player played 8 streets again,** and turned every event down (`results/vet-trips-2027-01-01.jsonl`). ± is the standard error of the difference from the first row, paired by street.

| Sick cats                           | Confidence at the end | Cats at the end | Money at the end     |
| ----------------------------------- | --------------------- | --------------- | -------------------- |
| Staff take them for free, as before | 59                    | 38              | $1,862               |
| Nobody takes them                   | 65 (+6 ± 3)           | 37 (−1 ± 2)     | $1,953 (+$91 ± 97)   |
| The script pays for every one       | 58 (−2 ± 4)           | 34 (−4 ± 2)     | $1,657 (−$205 ± 153) |

- **No clear effect on the score showed,** as in the trials. That is what was wanted: the choice is about one cat.
- **Staff told the player about 5 sick cats a year,** from none on two streets to 16 on one.
