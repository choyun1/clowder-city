# Names and portraits that fit

Status: built on 2026-12-31. Cho asked for it, chose the version with ethnicity, and then asked for more varied faces and bodies, more names from the web, and figures on the map that match the portraits. Written with AI help. Ticket: [#33](https://github.com/choyun1/clowder-city/issues/33).

## In short

A person's name, age, and portrait were drawn separately by chance, so a man's name could go with a woman's face. Cats have a sex and a coat, but their names took no account of either, and two cats with the same coat had the same portrait. All eyes were dots or plain ovals.

Now the game first decides who someone is (gender, age, and background), and then picks a name and a face that fit. Cats already had a sex, an age, and a coat, so for them it picks a name that fits and draws a more varied face. Nothing else in a game changes.

## Terms

- **Background**: the part of the world, or the community, that a person's name comes from. It is used only to pick a name and a range of looks. The page never says it.
- **Coat**: a cat's fur colors and pattern, which come from its genes in the simulator.
- **Ear tip**: the top of one ear, removed while a street cat is neutered, so that people can see from a distance that it has been done.

## The portraits

`tools/portrait-sheet.mjs` draws both pictures with the game's own code.

![The first 40 people that the game draws, each with their figure on the map, and the same faces at 34 px](portraits/people.png)

![The 36 cats that a street starts with, each with its figure on the map, and some of them neutered, as kittens, and asleep](portraits/cats.png)

## 1. How a person's name is chosen

| Option                                             | For                                            | Against                                                                             |
| -------------------------------------------------- | ---------------------------------------------- | ----------------------------------------------------------------------------------- |
| **A. Gender, age, and background (chosen by Cho)** | Name and face agree in every way Cho asked for | Someone has to sort 341 names, and a careless version would be a set of stereotypes |
| B. Gender and age only                             | Less sorting, and no judgment about ethnicity  | A name such as Hiroshi still goes with any skin and hair                            |

- A person is a woman or a man with equal chance.
- There are 9 backgrounds in `src/people-names.js`. How common each is follows a large American city, roughly. These shares are guesses and easy to change.
- Each name is listed with the ages it is used for, such as Aaliyah up to 32 and Mildred from 70. There are 967: the 341 of the simulator's list and 626 more. Every background, gender, and age from 25 to 80 has at least 20 names.
- Many of the added names come from two pages: the 50 most common names for girls and for boys in the United States in each of the 1940s, 1960s, 1970s, 1980s, and 1990s ([namecensus.com](https://namecensus.com/decades/1960s/), which counts Social Security records), and the most common names by country ([Wikipedia](https://en.wikipedia.org/wiki/List_of_most_popular_given_names)). Some Black American names are from [another Wikipedia page](https://en.wikipedia.org/wiki/African-American_names). The American lists are used for two backgrounds, at about the ages that the decades give. The country lists are mostly of babies born lately, so I left out names that seemed too new for an adult, and filled gaps with names I know. I did not mark which are which.
- **The sorting is Claude's judgment, not data.** Cho should read the table.
- Two people who are there at the same time never get the same name, and staff and applicants do not share one with a neighbor.

## 2. How people look

**What depends on the background:** only skin, hair color, hair texture, and eye color. Each is a range, and most of them overlap.

**What does not:** the shapes of heads, jaws, eyes, noses, and mouths, and weight. They come from the same ranges for everybody. Drawing those by background is where a cartoon face turns into a caricature.

After seeing the first samples, Cho asked for much more variation in the shape of faces, for skin features and more hairstyles, for body shape and weight, and for all of it in the proportions of a real population. So:

- There are seven kinds of heads: oval, round, square, long, heart-shaped, diamond-shaped, and pear-shaped. Each person's head differs from its kind by chance, and the size and place of every feature vary separately. How common each kind is, is a guess.
- There are 30 hairstyles, 6 kinds of facial hair, and 4 kinds of glasses.
- Weight shows in the cheeks, chin, neck, and shoulders, and a little on the map.

| What                                                   | How common in the game                                       | From                                                                                                                                                                                                          |
| ------------------------------------------------------ | ------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Weight                                                 | Women: 43% obese. Men: 42%. All: 32% overweight              | Americans in 2021 to 2023: 41%, 39%, and 32% ([CDC table](https://www.cdc.gov/nchs/data/hestat/hestat111.htm), [CDC brief](https://www.cdc.gov/nchs/products/databriefs/db508.htm))                           |
| Facial hair                                            | 70% of men under 40, 55% of all men                          | British men: 69% from 18 to 39, and 54% ([YouGov](https://yougov.com/en-gb/articles/47434-most-british-men-now-have-facial-hair)). I found no such figures for Americans                                      |
| Hair loss in men                                       | 18% in their late twenties, 53% in their forties             | 16% from 18 to 29 and 53% in their forties ([Rhodes and others 1998](https://pubmed.ncbi.nlm.nih.gov/9865198/))                                                                                               |
| Gray hair                                              | Starts at about 48, then about 3% more of the hair each year | 74% of people from 45 to 65 have some, on 27% of the head on average ([report on a L'Oréal study](https://www.siliconindia.com/shownews/10-percent-of-60yearolds-dont-have-grey-hair-nid-130643-cid-51.html)) |
| Glasses                                                | 45%, more with age                                           | 64% of American adults have them ([Vision Council 2022](https://thevisioncouncil.org/sites/default/files/assets/media/TVC_OrgOverview_sheet_2022.pdf)). Not all wear them all day, so the share is a guess    |
| A mole that shows                                      | 10%                                                          | A guess. Small moles on the face are common, but too small to draw                                                                                                                                            |
| Freckles, age spots, dyed hair, lipstick, and earrings | See `src/people-looks.js`                                    | Guesses                                                                                                                                                                                                       |

The shares in the game were counted in 6,000 people aged 25 to 65, and `tests/looks.test.mjs` checks the first three rows within 4 points. Of the sources, I read the two CDC pages and the YouGov page. For the others I have seen only what a search showed of them.

Hair loss and facial hair may differ between backgrounds. I found no firm figures, so here they do not.

- Wrinkles come with age, at a different pace for each person.
- As before, looks and names say nothing about how someone works.
- The figure on the map has the skin, hair, clothes, hood, beard, glasses, nose, ears, and shoulders of the portrait, a head as broad and as long, and a shape for each hairstyle.
- Clothes stay plain. Religious or traditional clothing is left out of this version.

Texts keep saying "they" for staff and neighbors. Changing that to "she" and "he" would touch many sentences in `src/messages.js` and was not asked for.

## 3. Neighbors

Neighbors had a name but no age and no portrait. They now have a fitting name and a portrait, in the list and on their card. Their age, from 25 to 80, is used only for that. The same seed gives the same neighbors.

## 4. Cats' names

- Names that are clearly for one sex, such as Duke, Duchess, and Lady Marmalade, go only to that sex. Such a name gives a kitten's sex away, and so do "she" and "he" in its story, so the card now says "male kitten" instead of "kitten". Most names fit both.
- Names that describe a coat, such as Midnight, Ginger, Snowball, and Patches, go only to cats with such a coat. The lists are in `src/cat-names.js`.
- There are 550 names: the simulator's 390, and 160 more from lists by [Chewy](https://www.chewy.com/education/cat/general/cat-names), [Young House Love](https://www.younghouselove.com/girl-cat-names/), and [Adopt a Pet](https://www.adoptapet.com/blog/lifestyle/best-cat-names), and from [Wikipedia's list of famous cats](https://en.wikipedia.org/wiki/List_of_individual_cats). Names that people in the game have were left out.
- The list is shuffled as now, and each cat takes the first unused name that fits it. If none fits, it takes a used one with a number, as happens now when names run out.
- A kitten keeps its name for life, so names do not follow age.

## 5. Cats' portraits

| What shows                                                                                                                                                                           | What it comes from                                                                                                                                                                                                                                                                                               |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Colors, stripes or blotches, patches, and white                                                                                                                                      | The coat, as now. Mackerel stripes and classic blotches now differ                                                                                                                                                                                                                                               |
| Where the patches and the white are                                                                                                                                                  | Chance, fixed for each cat                                                                                                                                                                                                                                                                                       |
| The head (usual, round, wedge-shaped, square, broad, or long), the height, width, and angle of the ears, the size, shape, and color of the eyes, the nose and muzzle, and longer fur | Chance, fixed for each cat. How common each is, is a guess                                                                                                                                                                                                                                                       |
| Kitten: smaller head and larger, blue eyes                                                                                                                                           | Age. Real kittens' eyes start to change at about 7 weeks ([Catster](https://www.catster.com/kittens/when-do-kittens-eyes-change-color)), but here they stay blue for as long as the card says "kitten". That is a simplification: a change at weaning would tell the player that the mother can be trapped again |
| Full cheeks                                                                                                                                                                          | A grown male that is not neutered. Real toms neutered as adults often keep their cheeks ([cats.com](https://cats.com/what-are-tomcat-jowls-cheeks-in-male-cats)), so losing them is a simplification that makes the cats easier to tell apart                                                                    |
| Tip of the left ear cut                                                                                                                                                              | Neutered. Cho asked for a smaller cut than in the first samples. The left ear is the usual one ([Alley Cat Allies](https://www.alleycat.org/community-cat-care/why-the-eartip-on-outdoor-cats/))                                                                                                                 |

Everything in the table that is not chance is already on the cat's card or can be seen on the map. Hidden traits are never used, so a sleepy or wide-eyed look means nothing.

No cat gets old within the game's year: on the street with seed 1002, the oldest at the start is not yet 5. So the paler face of an old cat, which was in the first samples, was left out.

At 26 px, the size in the list of all cats, two black cats still look much alike. The differences show on a cat's card.

**On the map**, each cat has a figure that goes with its portrait. The head is seen from above, with the nose ahead and the ears at the sides. It has the width, jaw, ear size, nose color, and markings of the portrait, so a white muzzle or a patch on the forehead can be found there. The eyes look ahead, so they do not show. The first version drew the portrait's face on top of the head, and Cho said that the heads looked turned backward. The body has patches, stripes, and white that go with the face, and a tail. Cats that are awake, curled up, sitting with their paws tucked in, or stretched out differ as before. The figures have the simulator's sizes, and fade in high grass and under trees as before.

**Where the drawing is.** The game drew the cats itself at first, over the simulator's map, so a cat covered cars and the dust clouds of fights. On 2026-12-31 the drawing moved to the simulator (`src/ui/cat-looks.js` there, [cat-colony-sim #166](https://github.com/choyun1/cat-colony-sim/issues/166)), and the game uses its copy of that, so cars, people, and dust clouds cover cats again. Every cat kept its face. Tabbies have rings on the tail, and also on the legs when they lie stretched out, unless they have white. `src/main.js` turns off what the player should not see: collars in the colors of the personalities, and open wounds. It also keeps kittens' eyes blue until they are grown, where the simulator changes them at weaning.

**Builds.** Cats' bodies differ a little in length and width, and their tails in length and in how they curl. A few have a short stump. Width varies least, so that a narrow cat still means a thin one.

**Marks of a cat's life** (`src/scars.js`). Cho asked for crooked tails and whiskers from age and fighting.

- A crooked tail and nicks in the right ear last. The left ear is kept for the ear tip, so that the two are not confused. About 1 in 5 of the cats that a street starts with have one, older males most often.
- After that, new ones come only from fights and accidents that really happen in the game. The cat's story gets a line, such as "His tail is crooked now. Nobody saw how it happened." If someone saw it, the line before tells how.
- Whiskers can break in a fight, and grow back in 14 days. Those of cats older than 3 years start to bend.
- The card lists the marks that a cat has. A nick is hard to see on the map unless you zoom in.
- They have no effect on the cat, and all chances are guesses.

**Fresh wounds** are no longer drawn on the map, which showed them even when nobody had looked. The card now says what the last check found, such as "Had a deep wound when checked on day 5." Cho agreed to this split on 2026-12-31. Showing a badly hurt cat by a limp is an idea for later.

## 6. How people and cats move on the map

Cho asked on 2026-12-31 for animation in phases, for people too, "like when they're filling the bowl" ([#44](https://github.com/choyun1/clowder-city/issues/44)). All five phases are built. Cho looked at a moving sample of each first. For walking, Cho asked for arms and legs that stay closer to the body. For people's other jobs, Cho asked for people to come closer to a cat they play with, for a yard to take about 1.2 seconds, and for a look at a cat to take 0.8 seconds. For what cats do besides walking, Cho asked for eyes on the map: colored, a bit smaller than in the first sample, level across the face, and placed as in the portrait. For the other animals, Cho asked for owls, a swoop when a hawk or owl catches something, eyes that suit each species, and smaller rabbits. Cho approved all four.

- **Cats** step with their paws, sway their tails, and turn smoothly. This is drawn by the simulator's own file, so it is described there (`notes/2026-12-31-cats-walk.md` in cat-colony-sim).
- **What cats do besides walking** can be seen too, also drawn by the simulator's file (`notes/2026-12-31-cats-wash-play-and-sleep.md` there). Cats have eyes in the color of their portraits. They sit down to wash, leap at what they play with, turn around before they curl up, breathe in their sleep, and stretch when they wake. They lower their heads to eat.
- **The other animals** walk, hop, or fly, have eyes that suit their species, and can be seen to do what the simulator has them do: a dog gallops after a cat, a raccoon feels about in its food, and a skunk turns its back and sprays. A hawk or owl dives and carries off what it caught. This too is drawn by the simulator (`src/ui/animal-looks.js` and `notes/2027-01-01-other-animals-move.md` there). A click on a hawk or owl counts where it is seen in the air.
- **People** swing their legs and arms as they walk, and turn smoothly (`src/people-walk.js`).
- **At a bowl,** someone faces it and pours food from a bag, and the bowl fills up little by little. In the game, all of the food counts at once when they arrive, as before.
- **Closer to the bowl.** The bowls are drawn smaller than they were, but people still stop 23 px away. They are drawn up to 8 px closer, so that they reach it. Their real place stays the same.
- **While the game is paused,** everybody stands still in mid-step.

- **At their other jobs,** people take up a pose (`src/people-jobs.js`):

| Job | What the map shows |
| --- | --- |
| Opening a trap | They kneel at its door, slide a can of food in, and lift the door |
| Cleaning a yard | They sweep, and litter between them and the house goes bit by bit |
| Burying a cat | They cover it with earth. A small mound with a white flower stays for about 2 seconds |
| Checking on a cat | They kneel and hold out a hand |
| Guarding a bowl | They look away from the bowl and around them, with a flashlight in the dark |
| Playing | They kneel and swing a toy on a string, and the cat runs after it |

- **Beside a trap or a dead cat.** In the game, people walk right onto these. They are drawn at the trap's door, or 25 px from the cat on the side they came from. A cat that died inside a building is shown being buried outside, beside where they stand.
- **A name moves below someone** who works on something above them, so that it does not cover the cat.

People take at most 2.7 strides a second, since quicker legs would only flicker. At Normal speed they walk faster than that, so their feet slide a little. Strides, reach, and sway are guesses, set by eye. Staff spend a quarter of an hour at a bowl, which is about 1 second at Normal speed.

The drawing does not change a game. One test feeds the cats for a day with and without drawing, and compares the cats' places and energy and the food in the bowls. Another has two people work for 3 days, and compares the cats, the people, the money, and the confidence.

Three things that Cho asked for do change it:

| | Before | Now |
| --- | --- | --- |
| Checking on a cat | 5 minutes (0.3 seconds at Normal speed) | about 13 minutes (0.8 seconds) |
| Cleaning a yard | 30 minutes (1.9 seconds) | about 19 minutes (1.2 seconds) |
| How far people are from a cat they play with, half of the time | 36 px or less | 17 px or less |

A cat also stops washing itself when someone plays with it. Before, it stood still for about a third of the time.

**Meals last 1.2 seconds,** since 2026-12-31. Before, cats ate in passing, often in a single step, so eating could hardly be seen. Now a cat that gets food goes up to the bowl and eats there for 16 steps, which are 19 minutes of its day (`MEAL_STEPS` in `src/colony.js`). It is served all through the meal. Cho chose the time, and also this rule over one in which cats eat only as much as before. The simulator's own colonies keep the old way. The reasons and the first trials are in `docs/design/longer-meals.md` in cat-colony-sim.

I played a year on 24 streets (1101 to 1124) with the finished version and without it (`node tools/play-check.mjs <seed> 2+ma`; `results/longer-meals-2026-12-31.jsonl`). The ranges are two standard errors of the difference.

| In a year | Before | Now | Difference |
| --- | --- | --- | --- |
| Cats at the end | 56 | 61 | +5 ± 4 |
| Cats that starved | 9.8 | 6.4 | −3.4 ± 2.8 |
| Complaints from neighbors | 4.2 | 4.7 | +0.5 ± 1.0 |
| Things known about each cat | 1.2 | 1.1 | −0.1 ± 0.1 |
| Confidence at the end | 62 | 62 | 0 ± 7 |
| Money at the end | $660 | $748 | +$88 ± $343 |

So there are more cats, and fewer of them starve. Both sides have the simulator in which cats make quicker trips and rest in between (cat-colony-sim pull request 189). An earlier run on the same streets, without that, showed 1.5 ± 1.2 more complaints and 7 ± 9 points less confidence. That did not repeat here.

The distances come from 3 streets over 20 days with two people. People now walk up to 22 px from the cat instead of 40, and the cat runs to and fro before them instead of up to 55 px away.

I played a year on 16 streets (1002 to 1017) with the code before and after, with two people hired, one of whom cleans up first (`node tools/play-check.mjs <seed> 2c+`; `results/people-at-work-2026-12-31.jsonl`). The ranges are two standard errors of the difference.

| In a year | Before | Now | Difference |
| --- | --- | --- | --- |
| Checks on cats | 1,485 | 1,132 | −352 ± 80 |
| Times someone played | 189 | 147 | −42 ± 13 |
| Things known about each cat | 1.1 | 0.8 | −0.3 ± 0.2 |
| Confidence at the end | 65 | 70 | +6 ± 13 |
| Money at the end | $1,120 | $918 | −$202 ± $323 |

So the longer checks mean about a quarter fewer checks, and the player got to know cats about a quarter more slowly. To make up for that, each check now teaches 40% more (`CHECKED` in `src/stories.js`, 3.5 instead of 2.5). In the same games, 1.1 things are then known about each cat, and everything else in the table stays the same. This was Claude's choice, not Cho's. These games were played before main brought a newer copy of the simulator and before cats stopped washing during play, and were not repeated. The differences in confidence and money are too small to tell from chance. No yard was cleaned in these games, since the plan never talks to neighbors, so the effect of quicker yards was not measured.

## 7. What stays the same

New names and looks use random numbers of their own. The simulator's name for an applicant still decides whether that applicant is skipped as a namesake, so the same people with the same traits come in the same order. The name the player sees is the new one everywhere, also in the stories of animals that someone scared off, which use the simulator's name today. No animal may share a name with anybody in the new table. I played two games of 12 days with the code before and after (seeds 1002 and 1003, with two people hired and traps out), and compared the cats' places and energy, staff, applicants' traits, money, confidence, neighbors' moods, and the number of story entries every 200 steps. All were identical. After the marks were added, I compared one of them again without the story entries, since a new mark adds a line there.

Dogs and other animals have no portraits. They are left as they are.

## Review

This was a review of the proposal, before the changes that Cho then asked for: more varied faces and bodies, more names, and the figures on the map. A second Claude, which had not seen how this note was written, tried to break it on 2026-12-31. This is still Claude checking Claude, and does not replace Cho's own look. It found seven points, all fixed:

- The note said that skin ranges overlap widely, but 6 of 28 pairs in the sketch had no tone in common. They were made wider, and the note no longer says how much they overlap.
- Its source on full cheeks says that toms neutered as adults tend to keep them. This is now called a simplification, and a cat's own head width no longer changes when it is neutered.
- Blue eyes until weaning would have told the player something the card does not.
- The simulator's name for a person would still have appeared in animals' stories, and nothing said that two people may not share a new name.
- Names for one sex give away a kitten's sex.
- Cats were not shown at 26 px, the size in the list of all cats.
- "Equally many women and men" did not say whether it meant people or names.

It could not open the Catster page on kittens' eyes, and I have seen only a search result for each of the three pages linked in section 5.
