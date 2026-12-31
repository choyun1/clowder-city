# Animals other than cats

Status: built on 2026-12-30, on Cho's request that every animal can be clicked. Cho chose "Dogs and night visitors" from three options (section 2). Written with AI help. Ticket: [#27](https://github.com/choyun1/clowder-city/issues/27).

## In short

A click on the map opened a card for people and cats, but not for other animals. Players may also want to know a dog or a raccoon that keeps causing trouble. In the simulator that is not possible, because every visit is made by a new animal that is forgotten when it leaves.

Now every animal has a card. Dogs, raccoons, opossums, skunks, foxes, and coyotes also come back as the same individuals. Each has a name, something to tell it by, and a history. As with cats, the history holds only what somebody saw.

## Terms

- **Visit**: the time from when an animal comes onto the map until it leaves.
- **Regular**: an animal that the game treats as the same one on several visits.
- **Drive**: the simulator's number for how keen a dog is to chase cats, from 0 to 1.
- **px**: a distance on the map. A grown cat is about 18 px long.

## 1. Who visits the street

`tools/animals-check.mjs` counted visits in a year of 56 days on 4 streets (seeds 1001 to 1004), with one person hired. The results are in `results/animals-check-2026-12-30.jsonl`. These are the counts for the rows with `"regulars": false`:

| Animal | Visits in a year, by street |
|---|---|
| Dog | 19, 18, 14, 13 |
| Raccoon | 21, 35, 69, 74 |
| Opossum | 22, 29, 17, 37 |
| Skunk | 5, 13, 42, 27 |
| Fox | 63, 63, 58, 62 |
| Coyote | 35, 81, 84, 94 |

Dogs arrive by day and stay for about a day, the night included. The others come at night. Mice, rats, rabbits, and birds are on the map all the time, and hawks and owls are seen only while they swoop.

## 2. Which animals get a history

| Option | For | Against |
|---|---|---|
| **A. Dogs and night visitors (chosen)** | A raccoon you know makes a better adversary, and most of the work is shared with dogs | More names to keep apart |
| B. Dogs only | The fewest names, and dogs can belong to neighbors | Raccoons take the food and stay strangers |
| C. A card for each visit | The least work | Nobody can be recognized, so there is no history |

The smaller animals get a card without a history. They are many, and most live for a short time.

## 3. How a visit gets its regular

- When an animal arrives, the game picks at random among the regulars of its kind that are not on the map. If all of them are there, it makes a new one. So there are as many raccoons as have ever been out at the same time.
- There are 4 dogs from the start. This is a guess: with about 16 visits a year, each comes about 4 times.
- Each dog belongs to a different neighbor. Nothing follows from that yet.
- The choice uses the game's own random numbers, so the same street gives the same animals.

**One thing changes on the street.** A dog keeps the drive it had on its first visit, so one that likes to chase cats does so every time. The average drive should stay the same, but a street can now have four keen dogs or four calm ones. On the 4 streets above, dogs began 41, 28, 34, and 20 chases without this and 68, 33, 20, and 21 with it, which is 31 and 36 a year on average. Four streets are too few to rule out a difference.

## 4. What gets into a history

- **First time seen,** and "Came by" for a visit on which nothing else was seen.
- **Food:** it ate from a bowl, or left because someone came close.
- **Cats:** it chased, bit, fought, sprayed, or killed one, or was driven off by one. The simulator does not say which animal it was. The game takes the nearest one of that kind within 80 px (a guess), or the dog that was chasing that cat. This can be wrong: in 28 days on each of 3 streets, 4 of 29 raccoon fights had two raccoons that close (counted before staff walked round the water, see Review).

An animal is seen when someone who works for you, or you yourself, is within 160 px. That is the distance used for cats, but there people also overlook things, and here they do not. It is also seen while you have its card open, as when you follow a cat. A click on an animal counts as seeing it.

What it did to a cat is seen if it got into the cat's own story as seen, so that the two agree. That includes everything that happens to a cat you follow. If you had the animal's card open, only the animal's history may have it.

**A limit of this:** staff work by day unless you change their hours, so they see few night visitors. In the 4 test years, with nobody clicking, 1 raccoon, 2 opossums, and 1 fox were seen at all. You get to know the night visitors by clicking on them, or by having someone guard the bowls at night.

## 5. The page

- An animal has a white ring while its card is open.
- The Cats window has a second tab, "Other animals", with every regular somebody has seen.
- A small animal, such as a rat, has to be clicked more exactly than a cat (14 px instead of 26), so that it does not get in the way.
  _Changed 2026-12-31:_ mice have no card any more. They are drawn tiny, as a crowd, because Cho suggested that they need not be picked one by one.
- The map draws all animals of a kind alike. What the card says about a dog's collar or a raccoon's tail cannot be seen on the map.

## What it leaves out

- Asking a neighbor to keep a dog in.
- Drawing each regular differently.
- Dogs that remember cats between visits. In the simulator a dog gets used to the cats it sees and chases them less. It still forgets them when it leaves.

## Review (2026-12-30)

A fresh Claude agent tried to break this note and the code. It is still Claude checking Claude, and does not replace a review by a person. It found these points, and all are fixed:

- "Came by" was dated to the day an animal left, and that day counted as seen even if nobody saw it.
- A chase that was under way when somebody first saw it was never told.
- The note said that dogs come only by day.
- A dog's history could say that it bit a cat while the cat's story said that nobody saw it.
- A raider that had eaten its fill was said to be looking for food.
- Two animals can be close enough for the wrong one to be named. The dog that was chasing the cat is now preferred, and the note says how often it is unclear.

After the review, `main` was merged in, where staff now walk round the water and keep out of the road. That changes what happens on every street, so the counts in sections 1, 3, and 4 were made again with the same script. Only the count of raccoon fights in section 4 is from before.
