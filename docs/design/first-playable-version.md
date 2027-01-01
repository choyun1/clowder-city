# First playable version: "The feeder quit"

Status: steps 1 and 2 are built (section 8). After playing step 2, Cho asked for changes to people, interviews, and
season length: `staff.md` has them, is built, and replaces parts of sections 4 to 6. Step 3 is built; see `traps-and-neighbors.md`, which replaces the parts about traps and neighbors. `workday-and-screen.md` replaces the length of a day and the layout of the page. Of step 4, cleaning up and finding homes are built; see `cleanup-and-adoption.md`, which replaces the lines about them. The rest of step 4 is designed in `rest-of-the-year.md`, which replaces the lines about the ultimatum, vets, events, and the end of the year. Its first part, the last warning and the review, is built. Step 5 is not started.
Written 2026-12-29 with AI help and revised that evening after discussion with Cho, who has not
reviewed this version.

## In short

You run the cat program for one suburban colony. The person who fed the cats has just moved
away. You have one year (40 game days) and three things to manage:

- **The city's confidence in you.** This is the score. If it runs out, you are dismissed.
- **Money.** You start with $500, and feeding cats costs more every season.
- **Your own time.** You can do one task at a time, and there is always more to do than time for.

The skill is in where you spend your time, and in doing each task well: where a trap goes, when you
set it, whom you hire.

I played the opening in the simulator on 4 maps, with no player. What shaped the design:

1. **It is a real emergency.** With no new caretaker, 36 cats fell to about 15 in a week and
   about 3 in a year. Cats start leaving on day 4.
2. **It can be saved.** With a new caretaker from day 3, every colony was still whole after a week.
3. **Trapping early roughly pays for itself.** 30 neutering traps in spring cut the year's food
   by 19%, a little more than the traps cost at the prices below.
4. **The simulator's surprises are too harsh.** Four days with nobody feeding took one colony
   from 66 cats to 37, with no warning. The game should announce such events and offer a way out.
   (See Review, point 1.)

The simulator itself is used unchanged.

**What changed since (2026-12-30).** The text above is kept as it was written. In the game now:

- Your tasks take hours, in a working day from 8 am to 6 pm, and no longer whole days (2027-01-01, `your-workday.md`).
- A season is 14 days and a year 56, you start with $3,000, and prices are higher (`staff.md`).
- **Trapping does not pay for itself in food.** At the new prices and season length, traps changed the year's food by −1 ± 11 lb of
  about 200 lb on 4 streets (`traps-and-neighbors.md`). Point 3 does not hold there. (See Review, point 4.)
- The game no longer pauses when a task ends, and you hire several staff instead of one caretaker (`staff.md`).
- A day lasts a minute at 1x, and the page is laid out around the map (`workday-and-screen.md`).

## Terms

- **Day**: 1,200 simulator steps: 20 seconds at 1x, 7 at 3x. A **season** is 10 days, a
  **year** 40.
- **Caretaker**: the person in the simulator who fills the bowls every day.
- **Confidence**: how far the city trusts you to handle the situation, 0 to 100.
- **Task**: something you do in person. It takes your time until it is finished.
- **Energy**: the simulator's unit of food. A resting adult cat uses about 30 a day.
- **Thin**: body condition under 0.8, where 1 is normal.
- **Annoyance**: how close a neighbor is to complaining. At 100% they complain.
- **±**: standard error over the 4 maps. Four maps is a small sample, so read every result here
  as a rough guide.

## 1. Decided by Cho (2026-12-29)

| Question                           | Answer                                                                                                       |
| ---------------------------------- | ------------------------------------------------------------------------------------------------------------ |
| Opening                            | Paused, with the bowls empty                                                                                 |
| Score, and how you lose            | The city's confidence in you. You lose by being dismissed, as in Frostpunk                                   |
| What moves confidence              | Only what the city sees. How the cats are really doing is shown separately                                   |
| Can animal control take cats away? | Yes, and each one costs confidence                                                                           |
| Other resources                    | Money, and your own time: one task at a time                                                                 |
| Task length                        | Mostly whole days                                                                                            |
| Last warning                       | The ultimatum names what you did wrong                                                                       |
| Caretakers                         | You interview candidates, and can fire one and look again, at a cost in time                                 |
| Cats' traits                       | Hidden, at least at first. You learn a cat's character from what it does, and perhaps later through research |
| Attachment                         | Players should be able to turn a cat's life into a story, as in RimWorld                                     |
| Tone                               | Neutral and gentle for now: "Biscuit has passed away."                                                       |
| Platform                           | Desktop browser first                                                                                        |
| Look                               | The simulator's top-down drawing until the game is fun                                                       |
| Length                             | 5 to 15 minutes a game                                                                                       |

All messages go in **one file**, `src/messages.js`, so the tone can change without touching the game.

## 2. What the test runs showed

One Suburban edge patch, seeds 1001 to 1004, one year each. Adopters and automatic traps were
off, and the first caretaker left at the start.

**When does help have to arrive?** Here the simulator could still send caretakers away at random,
and caretakers could neuter trusting cats by hand.

| New caretaker starts     | Cats after 7 days | Cats after a year, by map |
| ------------------------ | ----------------- | ------------------------- |
| Never                    | 15.2 ± 1.9        | 2, 3, 3, 3                |
| Day 15                   | 15.2 ± 1.9        | 19, 21, 27, 18            |
| Day 8                    | 15.2 ± 1.9        | 43, 29, 57, 27            |
| Day 5                    | 26.5 ± 1.7        | 49, 51, 45, 66            |
| Day 3                    | 36.0 ± 1.1        | 54, 81, 57, **15**        |
| The first one never left | 35.2 ± 0.5        | 74, 85, 89, 64            |

With no caretaker, about 35 cats a map **left** over the year and 13 starved. That suits a gentle tone: "Biscuit has
moved on to look for food."

The bold 15 is the map where the new caretaker was sick twice, 4 days each time, with nobody
filling in. It had 66 cats on day 10, 37 on day 15, and 10 on day 20.

**Does neutering pay?** Here caretakers never left at random and only the player neutered. The new
caretaker started on day 3. "Traps" means 3 a day for 10 days.

| After one year        | No traps | Traps  | Difference, same maps |
| --------------------- | -------- | ------ | --------------------- |
| Cats                  | 76.8     | 60.5   | −16.2 ± 2.8           |
| Births                | 85.2     | 59.0   | −26.2 ± 4.8           |
| Food put out (energy) | 105,600  | 85,600 | −20,000 ± 7,000       |

On one of the 4 maps the traps saved no food. Of 30 traps, 9 to 15 caught a cat.

_Is this at odds with the handoff's finding that neutering does not clearly shrink a colony?_
No. That was 20 years with newcomers filling the gaps. This is the first year, when most growth
is kittens. The game should still never promise "fewer cats forever".

**Do neighbors matter?** Hardly, as the simulator stands (see Review, point 3): 6, 0, 1, and 0 complaints in the year
without traps. With every neighbor putting up with half as much, there were 8, 12, 4, and 12.

## 3. How a game goes

1. **Opening, paused.** Three sentences set the scene. Three people are willing to take over.
   All 36 cats are listed by name. You are looking after the whole colony; following a cat is optional.
2. **First days.** Hire fast or hire well? You can fill the bowls yourself meanwhile, but that takes
   your whole day.
3. **Spring.** Trap before the kittens come, while money and time are both short. Kittens arrive from
   about day 8.
4. **Summer.** The colony peaks and neighbors start to notice.
5. **Fall and winter.** Food costs climb. Your caretaker gets sick. Early choices pay off or bite.
6. **Year's end.** The city reviews you: your confidence, what moved it, what became of the
   cats, and "Try again" with the same map or a new one.

**Always on screen:** confidence, largest of all. Then money, what you are doing and when it ends, how
the cats are, the angriest neighbor, and the date.

## 4. Your time

**The rule:** you do one task at a time. People you pay work in the background. You can cancel a task,
but lose the time spent. When a task ends, the game pauses and asks what is next (a setting can turn the
pause off).

Every number here is invented, to be tuned by playing.

| Task                    | Your time | Money                                                     | What doing it well means                                     |
| ----------------------- | --------- | --------------------------------------------------------- | ------------------------------------------------------------ |
| Interview a candidate   | 1 day     |                                                           | Choosing whom, and when to stop looking                      |
| Fill the bowls yourself | 1 day     | Food                                                      | Keeping cats alive while you search                          |
| Set 3 traps             | 1 day     | $2 each, plus $8 per cat neutered                         | **Where and when.** See below                                |
| Place or move a bowl    | 1 day     | $20 new, $5 to move                                       | **Where.** Near where cats sleep, away from houses and roads |
| Take a cat to the vet   | 1 day     | $60                                                       | Which cat                                                    |
| Talk to a neighbor      | 1 day     |                                                           | Finding the real cause. It buys time but fixes nothing       |
| Clean up                | 1 day     |                                                           | Getting to a body before the neighbors do                    |
| Run a fundraiser        | 3 days    | Brings in about $80, half that within 10 days of the last | Doing it when nothing is on fire                             |
| Run an adoption drive   | 3 days    |                                                           | Friendly cats go first, maybe one you follow                 |

**Paying to save time:** a trapper sets your traps for $5 a day on top; a cleanup crew costs $15 a visit; a
stand-in feeder costs $10 a day. You still choose where the traps go.

**Is there really too much to do?** A player who wants everything might plan:

|                                  | Days   |
| -------------------------------- | ------ |
| 2 interviews                     | 2      |
| 10 days of trapping              | 10     |
| 10 talks with neighbors          | 10     |
| 3 fundraisers                    | 9      |
| 2 adoption drives                | 6      |
| 3 vet trips, 3 cleanups, 2 bowls | 8      |
| **Wanted**                       | **45** |
| **Available**                    | **40** |

So something has to give, and paying the trapper $50 frees 10 days. The plan is my guess at what players
will want.

**Why whole days and not hours?** At 3x a day lasts 7 seconds. Half-day tasks would ask for a decision
every 3 or 4 seconds, which is frantic. With these lengths there are about 25 to 35 decisions a game. At
10 seconds each plus 4 and a half minutes of running time, a game takes about 9 to 10 minutes.

### Trapping, the most skilled task

These come from how the simulator already works:

- **Hungry cats walk in.** A cat over 85 energy (of 100) ignores traps, and hunger makes one more
  tempting. So trap before the bowls are filled, not after.
- **Cats must see the trap,** from at most 350 px, about a third of the map's width.
- **Cautious cats rarely fall for it,** and a cat caught once avoids traps afterward.
- **Nursing mothers are let go** unspayed. Trap before kittens arrive, or wait until they are weaned.
- About 6 in 10 traps caught nothing in the test runs, where they were placed at random by the bowls. A
  thoughtful player should do better; how much better is not tested.

## 5. People

**Candidates.** Caretakers in the simulator already differ. The game shows a claim for each, and an
interview reveals the truth about one trait.

| Trait       | A claim you might hear         | What it really changes                     |
| ----------- | ------------------------------ | ------------------------------------------ |
| Reliability | "I never miss a day."          | How often the bowls go unfilled            |
| Hardiness   | "A bit of rain won't stop me." | Whether they go out when it is wet         |
| Generosity  | "I know how much cats need."   | More food and more cats, and a bigger bill |
| Taste       | "I love them all."             | Which cats they get close to               |

**Hiring** costs $100. **Firing** is free, but a new caretaker starts with no trust from the cats, and
trust is what lets a caretaker pick up a sick cat. The bowls also sit empty while you search.

**One caretaker at a time.** The simulator has one per neighborhood. More of them belong with more
neighborhoods, later.

**The hiring dilemma,** from the runs in section 2: a caretaker starting on day 3 kept colonies whole after
a week. One starting on day 5 left about 26 of 36 cats. So there is time for two interviews, or more if you
feed the cats yourself in between, which costs the days you wanted for interviews.

### The cats

RimWorld's designer calls it
[a story generator rather than a game](https://gdcvault.com/play/1024686/-RimWorld-Contrarian-Ridiculous-and): the
game supplies names, relationships, and events, and players make the story. The simulator already produces the events. The
game's job is to keep them and tell them well.

- **Every cat has a name,** and a page with its life story: the big moments only.
- **You start with what you could see from the porch:** name, sex, and coat. Impressions such as "Often pushes others off
  the food" appear once you have seen the cat do it several times. There are no numbers and no labels like "Bully".
- **Events remember the past:** "Lost a fight to Gus. That makes 3 losses to Gus."
- **Your part is in it** (from step 3): "You set the trap that caught her."
- **No cat is chosen for you** (Cho, 2026-12-29). The colony comes first. You can follow any number of cats, or none; their
  names show on the map and their big moments join the news.
- **When a cat leaves or dies,** its whole life stays readable in the list of cats no longer here. The game does not pause.
- **Report what a cat did, not what it felt.** Players supply the feeling.

## 6. Money

**Prices:** 100 energy of food costs $1. **Income:**

- **City grant:** $500 at the start, then about $170 each season, more or less by $1 for each point of
  confidence above or below 60.
- **Donations:** $1 a day for every 20 points of confidence.
- **Fundraisers:** see section 4.
- **Emergency money:** $100 from the council at once, for 10 confidence. Once a year.

**A worked year,** with food averaged from the test runs, confidence around 60, and no fundraiser:

|        | Feed only: in | out       | left    | Feed and trap: in | out             | left    |
| ------ | ------------- | --------- | ------- | ----------------- | --------------- | ------- |
| Spring | 500 + 30      | 100 + 123 | **307** | 500 + 30          | 100 + 160 + 130 | **140** |
| Summer | 170 + 30      | 218       | **289** | 170 + 30          | 157             | **183** |
| Fall   | 170 + 30      | 319       | **170** | 170 + 30          | 250             | **133** |
| Winter | 170 + 30      | 397       | **−27** | 170 + 30          | 319             | **14**  |

The $100 is the caretaker, and $160 is 30 traps ($60) plus 12.5 surgeries ($100; the real number is a
little lower, since some caught cats are let go).

**What this says.** Only feeding feels comfortable until fall, then runs out in the last days of winter.
Trapping early leaves you short in spring but ends just above zero. Either way there is nothing for vets,
stand-ins, or a trapper unless you give up 3 days for a fundraiser. That trade is the heart of the game.

**What it does not say.** Food varied a lot by map: $825 to $1,197 for the year without traps.
A fixed budget will be easy on some maps and hard on others, so start with one hand-picked map.

**What came of it (2026-12-31).** Cho found testing on the same map over and over boring, and asked for maps made from a seed.
Each game now gets a seed by chance, from 1 to 99999. It decides the street, its cats, and who applies. It is shown at the start and at the
end, and in the list of news, and you can type another one at the start or add `?seed=1002` to the address. "Same street again" keeps the seed.
These replace "Same people again".

- **Do all maps work?** Seeds 1 to 2000 were set up without an error. Each had 36 cats, 2 bowls, and 1 to 8 homes with neighbors.
  On seeds 1 to 240, filling both bowls yourself on day 1 worked every time and was done 1.1 to 3.4 hours into the day.
- **Are they equally hard?** No, and nothing evens them out. `tools/play-check.mjs` played seeds 2001 to 2012 for a year with plan `2+tma` and
  balanced applicants (`results/seeds-play-2026-12-31.jsonl`). Eleven ended with 63 to 98 confidence and $108 to $939. Seed 2004 got 8 complaints
  and was dismissed on day 50. That is one game per map, by a script that hires without interviews, so it does not show how often a player would lose.

**Running out of money does not end the game.** The bowls go empty, and the city notices.

## 7. The city's confidence

**The principle:** the city reacts to what it can see. A sick cat under a porch costs nothing until it
dies on someone's lawn. What is good for the cats and what looks good usually match, but not always.

Confidence starts at 50.

| Pushes it up                                    |     | Pushes it down                       |     |
| ----------------------------------------------- | --- | ------------------------------------ | --- |
| A season with no complaints, bowls kept filled  | +8  | A neighbor complains                 | −5  |
| Every 10 cats neutered                          | +4  | Animal control takes a cat           | −4  |
| A cat or kitten adopted                         | +1  | A cat dies where people see it       | −3  |
| Calming a neighbor who was close to complaining | +2  | A day with every bowl empty          | −3  |
| Meeting the council's ultimatum                 | +10 | A day with over a third of cats thin | −1  |

**What annoys neighbors, and what fixes it.** This is already in the simulator:

| Annoyance | Comes from                                                           | Fix                                |
| --------- | -------------------------------------------------------------------- | ---------------------------------- |
| Noise     | Females in heat at night, fights                                     | Neuter                             |
| Mess      | Unneutered males, at over 3 times the rate of other adults; raccoons | Neuter                             |
| Crowding  | Too many adults living near one house                                | Move a bowl to draw cats elsewhere |
| Bodies    | A cat dying in the open nearby                                       | Feed, pay the vet, clean up fast   |

Left alone, neighbors in the simulator are quiet: 0 to 6 complaints a year. I would halve their patience,
which gave 4 to 12 with nobody managing them.

**The ultimatum.** Games often give a failing leader a last chance. Frostpunk can give you
[two days to improve things or be banished](https://www.gamepressure.com/frostpunk/what-happens-when-discontent-or-hope-reach-critical-values/zfad7c);
Prison Architect's boss [warns you before firing you](https://prison-architect.fandom.com/wiki/Alpha_20) and
says what for. I would combine them. Under 20, the city names whatever has cost you most and gives you 5 days:
"Six cats were taken by animal control. The council wants no complaints from Maple Street for 5 days." Do it and
you gain 10. Fail, or reach 0, and you are dismissed.

**At year's end:** 70 or more, kept on with praise; 30 to 69, kept on; under 30, let go.

**Colony size is never scored.** Rewarding more or fewer cats would push players toward something odd.

### Do the numbers behave?

I applied these rules on paper to the saved runs, leaving out what was not recorded: bodies in view, sick
cats, adoptions, talks, and the ultimatum.

| Run, nobody managing neighbors                    | Confidence at year's end, by map |
| ------------------------------------------------- | -------------------------------- |
| No new caretaker                                  | 0, 0, 0, 0                       |
| New caretaker on day 3                            | 0, 76, 63, 76                    |
| The same, plus 30 traps                           | 0, 80, 80, 67                    |
| New caretaker on day 3, neighbors half as patient | 0, 0, 6, 0                       |

- **Neglect loses, but only because empty bowls count.** Neighbors never complained about a starving colony,
  because hardly any cats were left to annoy them. If the city judged by complaints alone, letting the cats
  vanish would be the best strategy. This is the biggest trap in "only what the city sees", so empty bowls and
  thin cats must be things the city sees.
- **Ignoring impatient neighbors loses too.** Whether a good player can win that way is not tested.
- **The first map is hard** (seed 1001): it has one or two very unhappy neighbors. It should not be the first level.
- **Watch for spirals.** Low confidence cuts income, which empties bowls, which cuts confidence.

## 8. How it is built

| Decision                     | Recommendation                                                                                                                                                 | Why                                                                              |
| ---------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------- |
| Who causes surprises?        | The game. Turn off the simulator's random caretaker absences and send announced ones, with a pause and a choice. Two or three a year, none in the first 5 days | It is the same event that wrecked a test colony, but now it is the player's call |
| Who neuters?                 | Only the player. Turn off automatic traps and caretakers neutering by hand                                                                                     | Otherwise the game does the player's job for free                                |
| How are the repos connected? | Copy the simulator in at commit `61ca3e0`, never edited by hand. Only `src/colony.js` may touch it                                                             | The simulator can change without breaking the game                               |
| What is the page built with? | Plain JavaScript modules bundled with esbuild, like the simulator                                                                                              | One screen does not need a framework                                             |

**The simulator copy since then.** It moved from `61ca3e0` to `6741610` on 2026-12-30, so that animals no longer go back and forth on the
spot. The new copy also lets stress build up in cats, lets fed cats hunt for fun, and makes kittens that people handle grow up tamer. In 80 games with fixed plans
(`results/new-simulator-play-2026-12-30.jsonl`) no clear change in how the game goes was seen. With two people who do not trap, on 16 streets,
confidence at the end went from 52.8 to 48.1 (-4.7 ± 7.8, mean ± standard error, paired by street).

**Cats come up to people only at bowls (2026-12-31).** In the simulator, tame, hungry cats come up to a caretaker who stands still. In the
game, people also stop for a few minutes beside each cat they check on, so cats set off toward them and turned back, over and over
([#31](https://github.com/choyun1/clowder-city/issues/31)). Now they come only to someone filling or guarding a bowl.

**Build order.** Each step is one pull request that you can play.

| Step                                       | You can                                                                                 | Size                               |
| ------------------------------------------ | --------------------------------------------------------------------------------------- | ---------------------------------- |
| 1. Colony on a page (**built**)            | Watch the empty-bowl opening, pause it, change speed, and read any cat's story          | Small                              |
| 2. Time, hiring, and food (**built**)      | Interview, hire, feed, and pay, one task at a time                                      | Medium                             |
| 3. Traps, bowls, and neighbors (**built**) | Use placement and timing; see confidence move                                           | Medium                             |
| 4. Everything else                         | Vet, cleanup, fundraisers, adoption, firing, events, the ultimatum, the year-end review | Large                              |
| 5. Tuning                                  | Play it and change numbers                                                              | Until it is fun, or clearly is not |

**What step 1 showed (2026-12-29).** With the bowls truly empty from the first minute, the emergency is faster than in
section 2, where the bowls started with half a day's food. Cats still here at the end of day 7: 10, 14, 4, and 15 on the
4 maps, against about 15 before. On 3 of the 4 maps the first cats leave on day 3. So the hiring window is probably shorter than section 5
says, and step 2 has to measure it before the interview length is fixed.

**What came of step 2 (2026-12-30).** You interview, hire, let go, fill the bowls yourself, and pay for food, one task at a
time. The city's confidence moves for empty bowls, many thin cats, and a season of filled bowls. Neighbor complaints and
animal control do not count yet, because there is nothing you can do about them before step 3. Three things came earlier than
planned, so that there is something to do after hiring: fundraisers, the city's emergency money, and letting a caretaker go.

- **How long you have:** with truly empty bowls, 36 cats are nearly all still here on day 3 (32 to 37 on 4 streets) and
  leave from about then: 24 to 30 on day 4, 16 to 23 on day 5. A new caretaker starts the morning after you hire them. So one
  question is nearly free, and three cost you cats. One question a day therefore stays.
- **Reliability matters most.** (See Review, point 2.) Candidates turn up on 50% to 100% of dry days. The simulator's own caretakers are at 75% to
  100%; the wider range is ours, because nobody has vetted these people. On 3 streets, someone at 50% left 27, 41, and 12 cats after a
  year if they also hated rain, against 85, 81, and 71 with someone who never missed.
- **Fixed plans on 4 streets** (`tools/play-check.mjs`, `results/play-check-2026-12-30.jsonl`). A plan does nothing after hiring:

| Plan                   | Cats after a week | Confidence at year's end        | Money at year's end |
| ---------------------- | ----------------- | ------------------------------- | ------------------- |
| Do nothing             | 10, 14, 4, 15     | dismissed on day 16, 16, 15, 15 |                     |
| Hire the first at once | 34, 36, 27, 34    | 79, 56, 30, 59                  | $4, 133, 397, 92    |
| Ask one                | 36, 35, 28, 35    | 70, 76, 61, 76                  | $3, 14, 82, 3       |
| Ask three              | 30, 28, 18, 26    | 56, 58, 53, 54                  | $2, 71, 373, 203    |

"Ask one" asks about missed days and takes the next person if the first misses more than a quarter. "Ask three" hires the most
reliable of three. These are one game per street, so small differences between plans mean nothing.

**Tickets (2026-12-30):** step 4 is [#5](https://github.com/choyun1/clowder-city/issues/5). For tuning: [#6](https://github.com/choyun1/clowder-city/issues/6) (perhaps too easy)
and [#7](https://github.com/choyun1/clowder-city/issues/7) (bankruptcy may never happen).

If step 3 is dull, we stop and rethink before step 4.

**Automatic checks:** the same seed and the same choices give the same game; doing nothing gets you
dismissed; "feed only" runs out of money in winter and "feed and trap" does not, on the chosen map.

**The real test:** you and a few others play it twice. Do they start a second game without
being asked? Can they say what they would do differently?

**Not in this version:** several maps, several caretakers, saving, unlocks, shelters, taking bowls in at
night, sound, new art, phones.

## 9. Questions for Cho

None open. Cho agreed on 2026-12-29 to whole-day tasks and to an ultimatum that names what you did wrong.

### Later: a campaign with unlocks

_Added 2026-12-31:_ `plans.md` designs the tree of unlocks and replaces this section. It puts two steps of each branch in the first year.

**A cat cafe** (raised by Cho). Friendly cats move in, visitors pay, and some adopt. It would be a
long-term investment that earns money and finds homes, but needs tame cats and staff. Not designed or tested.

**A tree of unlocks** (raised by Cho, with Prison Architect as the model). One 10-minute year is too short to use what you
unlock, so this belongs to a campaign of several years. You work on one unlock at a time; each takes about a season, plus
money or your own time. A first sketch, each column unlocked from top to bottom:

| Grounds                 | Care                     | Legal               | Money            |
| ----------------------- | ------------------------ | ------------------- | ---------------- |
| Insulated shelters      | Vet discount             | Feeding permit      | Donation page    |
| Hiding spots, cat trees | Vaccination days         | Return-to-field law | Sponsor a cat    |
| Raccoon-proof feeders   | Foster homes for kittens | Slow-traffic zone   | Nonprofit status |
| Predator fencing        | Mobile clinic            | Seat on the council | Cat cafe         |

Studying behavior could be another unlock, one that reveals a cat's character sooner. Each unlock should have a downside.
Shelters already exist in the simulator, and so does a return-to-field policy for animal control (on its old city map).
Fencing that keeps raccoons or coyotes out does not, and would need a change to the simulator.

## 10. What this rests on

- Test script: `tools/opening-check.mjs`. Results: `results/opening-check-2026-12-29.jsonl`, 36
  runs on simulator commit `61ca3e0`, in Node 22. Food is left out for the day 5, 8, and 15 runs,
  because an early version of the script counted it wrongly. The runs were made with working
  versions of the script; I re-ran 5 of the 36 with later versions and they matched.
- The confidence table: `tools/confidence-check.mjs`, on the same results. It reads the cats' condition
  on 11 days of the 40, and assumes each complaint spoiled a different season.
- **Not tested:** moving bowls, paid vet visits, talks, stand-ins, adoption drives, player-chosen trap spots,
  feeding by the player, and every price and length of time. Halved patience together with traps was not run.
- **Not known:** whether any of it is fun. Only playing it can tell.

## Review (2026-12-30)

A second Claude, which had not seen how this note was written, tried to break it. It looked at the measurements, and at what later notes do not replace. This is still Claude checking
Claude, so it can share blind spots with the author, and it does not replace a review by Cho.

1. **The colony that shrank from 66 cats to 37 went unfed for longer than four days.** The two illnesses of 4 days each came one after the other, and no food was put out from day 10 to day 18. The 37 cats were counted on day 15, after about six
   days without food. After four days there were 54. The saved results show the same amount of food on day 10 and day 15. The event is still harsh and comes without warning, so the decision to announce such events stands.
2. **"Reliability matters most" was not shown.** The people compared differed in two ways, in missed days and in how much they mind rain, and nothing was compared with how generous they are. The numbers (27, 41, and 12 cats against 85, 81, and 71) were not
   saved. A later test points the same way: among 12 random people, missed days and confidence at the end went closely together (`staff.md`, Review, point 3).
3. **Neighbors complain up to 10 times a year in the simulator, not 6.** The runs quoted had random absences and neutering by caretakers switched off. With both on, there were 10, 1, 1, and 0 complaints when a new caretaker started on day 3, and
   8, 1, 1, and 2 when the first one stayed. Only street 1001 has many.
4. **Why trapping stopped paying for itself is not known.** Prices cannot explain why the food saved fell from 19% to about nothing. The later test also had other staff, another way of feeding, and other days for trapping. The first result was weak
   too: after the cost of the traps, the four streets came out at +$111, +$109, −$168, and +$109.

**Held up:** the tables in section 2, the worked year, the 45-day plan, and the confidence table. **Not checked:** the articles on RimWorld, Frostpunk, and Prison Architect, and the page in a browser.
