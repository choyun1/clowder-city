# Names and portraits that fit

Status: proposed on 2026-12-31, on Cho's request. Nothing in the game has changed yet. Written with AI help. Ticket: [#33](https://github.com/choyun1/clowder-city/issues/33).

## In short

A person's name, age, and portrait are drawn separately by chance, so a man's name can go with a woman's face. Cats have a sex and a coat, but their names take no account of either, and two cats with the same coat have the same portrait. All eyes are dots or plain ovals.

I propose that the game first decides who someone is (gender, age, and background), and then picks a name and a face that fit. Cats already have a sex, an age, and a coat, so for them it only has to pick a name that fits and draw a more varied face. Nothing else in a game changes.

## Terms

- **Background**: the part of the world, or the community, that a person's name comes from. It is used only to pick a name and a range of looks. The page never says it.
- **Coat**: a cat's fur colors and pattern, which come from its genes in the simulator.
- **Ear tip**: the top of one ear, removed while a street cat is neutered, so that people can see from a distance that it has been done.

## The samples

`tools/portrait-sketch.mjs` draws both pictures. It is a sketch to look at, and the game does not use it. Its name table is short, and its chances and ranges are guesses.

![People: today's portraits, 32 proposed ones, and the same faces at 34 px](portraits/people.png)

![Cats: today's portraits, 16 proposed ones, eight cats that share a coat, and all of them at 26 px](portraits/cats.png)

## 1. How a person's name is chosen

| Option | For | Against |
|---|---|---|
| **A. Gender, age, and background (recommended)** | Name and face agree in every way Cho asked for | Someone has to sort 341 names, and a careless version would be a set of stereotypes |
| B. Gender and age only | Less sorting, and no judgment about ethnicity | A name such as Hiroshi still goes with any skin and hair |

With option A:

- A person is a woman or a man with equal chance. Each background has names for older people, for younger people, and for any age. The sketch puts the line at 50.
- Backgrounds are broad (the sketch has 8), and all are equally likely. Both are guesses. The full list may need more, for example separate ones for Korean, Japanese, Chinese, and Vietnamese names, so that ages are sorted well in each.
- A name used by women and men can be in both lists.
- Two people who are there at the same time never get the same name. The same goes for the neighbors on a street.
- The game gets its own table of names, because the simulator's list has no such information and `vendor/` may not be edited. It starts from the simulator's 341 names. Names too old for the people in the game are left out: applicants are 25 to 65.
- **Sorting by age is a judgment.** The United States publishes how many babies got each name by year, but that says little about names from elsewhere, and I could not download it here. Cho should read the finished table.

## 2. How looks follow from the background

- Only skin, hair color, hair texture, and eye color depend on the background. Each is a range. Of the sketch's 28 pairs of backgrounds, 23 share at least two of the 10 skin tones, and 3 share none, so skin alone seldom settles where someone's name comes from.
- The shapes of eyes, noses, mouths, and heads come from the same ranges for everybody. Drawing those by background is where a cartoon face turns into a caricature.
- Age shows as gray hair (today's rule), lines in the face from 45, more often glasses, and in men thinner hair.
- Gender changes hairstyles, facial hair, lashes, jaw, and brows.
- As now, looks and names say nothing about how someone works. A test will check that a person's traits are the same whatever they look like.
- The figure on the map gets the same skin, hair, and clothes as the portrait, so each new hairstyle needs a shape from above.
- Clothes stay plain. Religious or traditional clothing is left out of this version.

Texts keep saying "they" for staff and neighbors. Changing that to "she" and "he" would touch many sentences in `src/messages.js` and was not asked for.

## 3. Neighbors

Neighbors have a name but no age and no portrait. I recommend giving them both a fitting name and a portrait on their card, drawn by the same code. Their age is used for the drawing only.

## 4. Cats' names

- Names that are clearly for one sex, such as Duke, Duchess, and Lady Marmalade, go only to that sex. The card of a kitten says only "kitten" today, so such a name would give its sex away. I would add the sex to the card, since "she" and "he" in a kitten's story can already tell. Most of the 390 names fit both.
- Names that describe a coat, such as Midnight, Ginger, Snowball, and Patches, go only to cats with such a coat.
- The list is shuffled as now, and each cat takes the first unused name that fits it. If none fits, it takes a used one with a number, as happens now when names run out.
- A kitten keeps its name for life, so names do not follow age.

## 5. Cats' portraits

| What shows | What it comes from |
|---|---|
| Colors, stripes or blotches, patches, and white | The coat, as now. The sketch also tells mackerel stripes from classic blotches, which today's portrait does not |
| Where the patches and the white are | Chance, fixed for each cat |
| Eye color, head, ears, nose, and longer fur | Chance, fixed for each cat |
| Kitten: smaller head and larger, blue eyes | Age. Real kittens' eyes start to change at about 7 weeks ([Catster](https://www.catster.com/kittens/when-do-kittens-eyes-change-color)), but here they stay blue for as long as the card says "kitten". That is a simplification: a change at weaning would tell the player that the mother can be trapped again |
| Old: paler muzzle and brows | Age. From what age is still to be set |
| Full cheeks | A grown male that is not neutered. Real toms neutered as adults often keep their cheeks ([cats.com](https://cats.com/what-are-tomcat-jowls-cheeks-in-male-cats)), so losing them is a simplification that makes the cats easier to tell apart |
| Cut left ear | Neutered. The left ear is the usual one ([Alley Cat Allies](https://www.alleycat.org/community-cat-care/why-the-eartip-on-outdoor-cats/)) |

Everything in the table that is not chance is already on the cat's card or can be seen on the map, except old age. Hidden traits are never used, so a sleepy or wide-eyed look means nothing.

At 26 px, the size in the list of all cats, cats with the same coat still look much alike. The differences show on a cat's card.

Portraits can show more than the map does. The map draws one pattern for each coat, so a patch over the left eye cannot be found there.

## 6. What stays the same

New names and looks use random numbers of their own. The simulator's name for an applicant still decides whether that applicant is skipped as a namesake, so the same people with the same traits come in the same order. The name the player sees is the new one everywhere, also in the stories of animals that someone scared off, which use the simulator's name today. No animal may share a name with anybody in the new table. I will check this by playing the same games before and after, and comparing everything except names and looks.

Dogs and other animals have no portraits. They are left as they are.

## Questions for Cho

1. Shall I build this, with background included (section 1, option A)?
2. Anything in the samples that should look different?

## Review

A second Claude, which had not seen how this note was written, tried to break it on 2026-12-31. This is still Claude checking Claude, and does not replace Cho's own look. It found seven points, all fixed above and in the sketch:

- The note said that skin ranges overlap widely, but 6 of 28 pairs in the sketch had no tone in common. The ranges are wider now, and the note gives the count.
- Its source on full cheeks says that toms neutered as adults tend to keep them. This is now called a simplification, and a cat's own head width no longer changes when it is neutered.
- Blue eyes until weaning would have told the player something the card does not.
- The simulator's name for a person would still have appeared in animals' stories, and nothing said that two people may not share a new name.
- Names for one sex give away a kitten's sex.
- Cats were not shown at 26 px, the size in the list of all cats.
- "Equally many women and men" did not say whether it meant people or names.

It could not open the Catster page on kittens' eyes, and I have seen only a search result for each of the three pages linked in section 5.
