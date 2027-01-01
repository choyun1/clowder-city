# The workday and the screen

Status: built 2026-12-30, after Cho said yes to both parts and to the sketch of the new screen. Written with AI help.

## In short

- **Two problems, both reported by Cho while playing.** Staff got almost nothing done in a day. And the map was small, with
  everything else in a sidebar that needed a lot of scrolling.
- **The workday.** A day lasts three times as long to watch, each job is shorter, and staff check on cats that are close by first. (Staff also walked three times as fast at first; see section 2.) There are four speeds,
  the time of day is shown, and the clock keeps winter afternoons light until about 5.
- **The screen.** The map fills the window. Money, confidence, the clock, and your staff stay in view. Everything else opens in one small window at a time.
- **The result.** In a year played by a fixed plan, staff check on 8.5 cats a shift instead of 3.2. Confidence, money, and the number of cats did not clearly change. More cats starved, and the cause is not known.

## Terms

- **Step**: the simulator moves everything once. A day is 1,200 steps, so an hour is 50.
- **1x**: 20 steps a second here. It was 60 before.
- **Check**: someone on your staff spends time with one cat. They may notice that it is ill, and you learn about the cat.
- **Fact**: one of the hidden things about a cat that you can find out, such as whether it is bold.
- **±**: standard error over the streets played.

## What was wrong

`tools/workday-check.mjs` followed one person who never misses a day for 9 days on each of 4 streets (1001 to 1004). Of an 8-hour shift, 4.2 hours went to
walking on average. They filled 2 bowls and checked on 2.6 cats a day. On street 1002 they were also asked to trap, and then checked on none. There were two causes:

- The simulator's caretaker walks 6 px a step, or 300 px an hour, so crossing the 1,000 px map takes over 3 hours. That is no problem for
  one round a day, which is all the simulator asks. The game gives people a whole shift.
- A day lasted 20 seconds at 1x, so all of that went by in 7 seconds.

## 1. How long is a day?

- **A minute at 1x (chosen).** A year is 56 minutes at 1x, 19 at 3x, and 7 at 8x.
- Keep 20 seconds, with the same faster walking and shorter jobs. Staff would get as much done, but would cross the map in about a second, too fast to follow.
- Keep 20 seconds and the walking speed, and only shorten the jobs. Crossing the map would take 2.8 seconds and still over 3 hours of the shift.

The pictures are drawn between two steps, so that people and cats still move smoothly at 13 steps a second.

## 2. How much can someone do in a shift?

| | Before | Now |
|---|---|---|
| Walking | 300 px an hour | up to 900 px an hour |
| Filling a bowl | 24 minutes | 15 minutes |
| Checking on a cat | 1 hour | 30 minutes, later 5 (see below) |

With these, the same person on the same 4 streets walks 3.2 hours a shift, fills 2 bowls, and checks on 8.3 cats a day. When they also trap on street 1002, they check on 3 to 4.
The numbers are guesses. The extra walking is done in `src/colony.js`, with the simulator's own rule for going around things, so the simulator's copy is unchanged.
People still do one job at a time, in the order you set.

**What changed since (2026-12-30).** Cho saw their figure get stuck across the water, and stand in the road at night while a car drove through it. The simulator's rule
follows the bank, which can lead into a bend with no way out. `src/colony.js` now plans a way round the water with the simulator's route finder, which its cats
already use. People also never wait in the road: they go to the side of it, wait at the curb while a car is coming, and step aside if one comes while they are crossing.
Cars still take no notice of people.

**Slower walking (2026-12-30).** Cho found that staff walk far too fast. On street 1002 they moved 18 px a step, and a typical walking cat 2.1. They now walk at the simulator's own 6 px, which is what they did before this note.
To still leave them a useful day, they choose which cat to check in another way: of the half that nobody has checked for longest, they take the nearest. Before, they went to the one unchecked for longest, wherever it was.
A cat close by also no longer counts as a reason to put off a bowl. The table shows averages a shift for one person who never misses a day, over 9 days (`tools/workday-check.mjs`):

| | Checks, streets 1001 to 1004 | Checks, street 1002 | Checks when also trapping, street 1002 |
|---|---|---|---|
| 18 px a step | 8.3 | 8.8 | 3.4 |
| 6 px a step, nothing else changed | 4.0 | 5.3 | 0.9 |
| 6 px a step, nearer cats first (chosen) | 8.0 | 10.3 | 2.4 |

They fill both bowls every day in all of these on street 1002, the one in the game. On some other streets, someone who also traps now fills only one of the two (1.5 a day on average, against 2.0).
In 6 test years of the main plan (streets 1001 to 1006), confidence changed by +3 ± 6, money by +$43 ± 221, and starved cats by +0.2 ± 3.0, so no clear change was seen. The results are in `results/pace-play-2026-12-30.jsonl`.

**Bowls closer together (2026-12-30, not built).** Cho asked if the bowls are too far apart. On street 1002 they are 161 px apart, about half an hour's walk. On streets 1001 to 1010 the distance is between 103 and 549 px.
With the second bowl moved to about 60 px from the first, one person checked on 11.2 cats a shift on street 1002 instead of 10.9, and on 11.0 instead of 8.6 on average over streets 1001 to 1004. In 6 test years, complaints changed by −0.8 ± 1.4.
So it would save little on the street in the game, but it would matter on others. These trials were made just before the last change to how jobs are chosen.

## 3. What time is it?

In the simulator it gets light at the same time all year, and the evening comes earlier in winter. With a clock that starts every day at 6, the
shortest days would be dark by 3 in the afternoon. So the game's clock slowly moves against the simulator's, by a few minutes a day, and keeps the middle of the day at 12:15.

| | First light | Last light |
|---|---|---|
| Day 1 (spring) | 5:45 am | 6:45 pm |
| Day 15 (summer) | 4:15 am | 8:15 pm |
| Day 29 (fall) | 5:45 am | 6:45 pm |
| Day 43 (winter) | 7:15 am | 5:15 pm |

The times are rounded to 5 minutes.

Work hours follow the clock. The date at the top right follows the simulator's own day, on which food and money are counted. It now changes between 5 and 8 in the morning, so at 7:30 on a winter morning the page still shows the day before.

## 4. Speeds

Cho asked for pause and four speeds, with the symbols of a video recorder: 0.66x, 1x, 3x, and 8x. They have one to four triangles, from slow to fast.
The game starts at 0.66x, where a day lasts 91 seconds and a year 85 minutes. The space bar still pauses and plays.
Shift + > is one speed faster and Shift + < is one speed slower, as on YouTube. A paused game stays paused, and an outline marks the speed it will play at.

Cho's message drew three play symbols for four speeds. The fourth, for the fastest, is an addition.

## 5. The screen

- **The map fills the window.** Drag it, and zoom with the wheel, the + and − buttons, or the same keys. The arrow keys move it too.
- **The top left** shows confidence, money, and the number of cats. Each opens its window.
- **The top right** shows the time, the date, and the speeds. A bar shows the night, the day, and where you are in it.
- **The left side** lists you and your staff, with what each is doing. Your own row turns orange when you are free. Under them are the people who ask for a job.
- **The bottom** has buttons for Your time, Staff, Food, Traps & bowls, Neighbors, Money, and Cats. One window is open at a time, and Esc closes it.
- **The longest windows have tabs,** so that there is less to scroll. A person on your staff has Priorities, Hours, Work, and About. Traps & bowls has one tab for each. Money has Yesterday, Loans, and The city.
- **A click on the map** opens the window of the person, cat, trap, bowl, or house that was clicked.
  _Changed 2026-12-30:_ other animals have a card too (`other-animals.md`).
- **A sign over each food bowl** shows how full it is (added 2026-12-30, after Cho found the bowls hard to see). A click on the sign opens the Bowls tab.
- **The bottom left** shows the last four things that happened. A click on one opens the window it is about.

**Changed after Cho's playtest (2026-12-31).** Cho said that playing did not feel fun, perhaps because of the interface and the controls.

- The corner shows the newest news on top. "Dismiss all" empties it, and "All news" still opens everything that happened.
- Clicks were being lost. The list of cats was rebuilt almost 4 times a second, even while paused, because each portrait gets a new number whenever it is made. A press during which the list was rebuilt did nothing:
  with presses of 90 ms on a cat in the list, 43 of 177 did nothing before (at a pause, 0.66x, and 8x), and 0 of 119 do now (at 0.66x and 8x).
- The mouse shows whom a click will pick, with a ring, a name, and how many others are within reach. Another click on the same spot picks the next one, so every cat in a pile can be reached.
- A click may move by 8 px before it counts as a drag. It was 5. This is a guess.
- The list of cats shows each one's sex and age (kitten, young, adult, or old), which anyone could see. The C key opens and closes it.
- Lines separate the cats in the list, and everything that can be clicked in the windows, the bars, and the row at the bottom has an outline.
- People, cats, and other animals are smaller, after Cho compared pictures. At first only people shrank, to 72% of their size before, and then the cats looked as large as a person.
  Now people, cats, and other animals except mice are at 50%, food bowls are at 40%, and mice are at 35%. Cho confirmed 50% for cats, and had found the bowls as large as a shed. Traps, cars, roads, and houses keep their size. Only the drawing changed: animals still meet, eat, and hunt at the same distances.
  These sizes are guesses until played. A cat is still large beside a person: about 18 px for each meter, against about 28 for people. At true scale its coat could not be seen.

**Replaced later the same day.** The numbers, the buttons, the clock, and the windows described above are now in a bar along the bottom and a tray above it, and your staff are faces at the top left. See `command-bar.md`.

The sketch had "You are free" at the bottom right. It is now in your own row, above the staff.

It is made for a desktop browser. It was looked at in windows of 1440 × 810, 1280 × 760, and 1024 × 640 px. A long list of cats and the Loans tab still scroll, and so does the Traps tab in the smallest of these windows.

## 6. Jobs in any order (added 2026-12-30)

After seeing the new screen, Cho asked for every job to be optional and in any order, on cards that can be dragged. Before, three jobs were always on the list and only trapping could be left out.

- Each person has two outlined lists: the jobs they do, and the jobs they do not do. Cards can be dragged within the first list and between the two. The buttons on each card do the same with the keyboard.
- Someone new fills bowls, checks on cats, and guards the bowls. Trapping starts in the second list, because traps have to be placed first.
- Someone with no jobs does nothing and is still paid. The list says so when it is empty.
- When a job is taken away, the person finishes what they are doing. If it is trapping, they close the traps at once.

**Short checks, and playing with cats (2026-12-30).** Cho said that a real person could check on a cat in about 5 minutes, and asked for playing with cats, depending on the temperament of both.

- A check takes 5 minutes (about 13 since 2026-12-31, so that the player can see it), and each cat is checked once a day (not again for 16 hours). A check teaches a sixth of what a half-hour check did (40% more than that since 2026-12-31, as there are fewer checks).
- After a check, or with nothing else to do, someone may play with a cat for 10 to 30 minutes. The chance grows with how much the person likes cats, how playful the cat is, and how tame it is toward that person. Someone who likes cats least never plays.
- A cat plays only when it is awake, out, not nursing, not tired, and not busy. Nobody plays while a bowl they could fill is empty. The map shows a feather on a string.
- Playing shows first how playful the cat is. The first time, and the fifth time with the same person, go into the cat's story.
- All of these times, chances, and amounts are guesses until played.

The same 10 streets (1001 to 1010) were played for a year before and after, in the main plan described below. The results are in `results/short-checks-2026-12-30.jsonl`, as averages with standard errors:

| | Half-hour checks | 5-minute checks and playing | Difference |
|---|---|---|---|
| Checks, per shift | 8.1 ± 0.4 | 15.7 ± 1.1 | +7.6 ± 0.8 |
| Times playing, per shift | 0 | 1.7 ± 0.2 | +1.7 ± 0.2 |
| Facts learned, per cat | 3.0 ± 0.3 | 1.5 ± 0.2 | −1.5 ± 0.2 |
| Confidence at the end | 84 ± 5 | 80 ± 5 | −4.4 ± 2.2 |
| Money at the end | $902 ± 174 | $1,176 ± 234 | +$274 ± 110 |
| Days that cost confidence for an empty bowl | 0.7 ± 0.3 | 1.1 ± 0.3 | +0.4 ± 0.2 |
| Cats at the end | 48.8 ± 5.0 | 44.0 ± 5.4 | −4.8 ± 4.2 |
| Cats starved | 6.9 ± 2.2 | 6.1 ± 1.4 | −0.8 ± 2.2 |
| Trips to the vet | 12.2 ± 1.8 | 11.7 ± 1.9 | −0.5 ± 2.1 |

Cats' traits now come out half as fast, because there are twice as many checks and each teaches a sixth. Confidence may be a little lower and money a little higher; both differences are only 2 to 2.5 standard errors on 10 streets, and the cause was not looked into. No clear change was seen in the number of cats, starving, or trips to the vet.

## What came of it (2026-12-30)

`tools/play-check.mjs` played the same years with the old workday and with the new one, on the same streets and with the same people. The results are in `results/workday-play-2026-12-30.jsonl`.
In the main plan two people work, and one of them traps on days 2 to 20. You raise money, talk to neighbors, and move bowls. These are the averages of 20 streets (1001 to 1020):

| | Old workday | New workday | Difference |
|---|---|---|---|
| Checks on cats, per shift | 3.2 ± 0.1 | 8.5 ± 0.2 | +5.4 ± 0.1 |
| Confidence at the end | 85 ± 5 | 82 ± 3 | −2 ± 4 |
| Money at the end | $878 ± 93 | $850 ± 146 | −$28 ± 107 |
| Cats at the end | 52.2 ± 2.9 | 52.6 ± 4.0 | +0.4 ± 3.0 |
| Cats neutered | 7.0 ± 0.7 | 7.0 ± 0.6 | 0.0 ± 0.8 |
| Complaints | 1.4 ± 0.7 | 1.7 ± 0.5 | +0.3 ± 0.6 |
| Cats starved | 3.0 ± 0.8 | 7.8 ± 1.5 | +4.8 ± 1.4 |

- **Prices, wages, and penalties stay as they were.** The new workday did not make these plans clearly easier or harder, and two people still leave you short: the $850 at the end comes with about 3 fundraisers.
  With one person, or with two who do not trap, no clear change in confidence was seen either, but only 4 to 12 streets were played.
- **What a check teaches you was halved.** With the new day you learned 4.8 facts a cat in a year instead of 1.4 (two people, no trapping, 4 streets), which gives the cats' hidden traits away fast. A check
  is now half as long, so it now teaches half as much. With that change it was 2.6 ± 0.4 facts a cat, against 1.5 ± 0.3 with the old workday (the main plan, streets 1005 to 1020).
- **More cats starve, and the cause is not known.** The review found this on the first 10 streets, and 10 new streets gave about the same (+4.6 ± 1.2 and +5.0 ± 2.5). In 3 games looked at one death at a time, 26 of the 30 were kittens, and most died in winter.
  With two people who do not trap the difference was +1.4 ± 2.3 on 12 streets. Putting back the old walking, the old clock, or the old job lengths, one at a time on 8 streets, left +4.4 ± 4.3, +2.4 ± 2.3, and +3.1 ± 1.5, against
  +4.1 ± 2.6 with everything new. That is too uncertain to blame one of them. The number of cats at the end is the same, so nothing was changed for it. It is now part of [#9](https://github.com/choyun1/clowder-city/issues/9).
- **These are fixed plans, not a player.** A player who uses the extra time better may find the game easier. Whether the game is too easy with every tool is still [#6](https://github.com/choyun1/clowder-city/issues/6).

## Review (2026-12-30)

A new agent, given only this note, the data, and the code, tried to break it. It found:

- the extra starving, which the note had left out (now in the table above)
- a click on staff news that opened the wrong person's card (fixed)
- shifts starting at 5, 6, or 7 that were listed under the wrong day twice a year (fixed, with a test)
- an option in section 1 described in its weaker form (both forms are now there)
- clock times rounded in different ways, two missing conditions of the test games, and windows that still scroll (corrected)
- a reason given for why the game is not easier, which nothing had measured (removed)
- that street 1002 flattered the result for walking (now the average of 4 streets)

No point is disputed. The numbers in the table, the arithmetic, and three repeated games held up. Section 6 and the last 60 games came after the review. It is Claude checking Claude, and does not replace a review by Cho.

## 7. Past the edges of the map (added 2027-01-01)

Cho asked for something better than plain green past the edges of the map, with the playing area clearly marked.

- The roads and streams carry on past the edges, and so do woods that reach an edge. There are more houses along the road, with lawns, and groves of trees. All of it follows the seasons, the snow, the rain, and the night.
- A light line with a shadow goes around the playing area, and everything past it is darker and grayer.
- It is only to look at. No cats, people, or cars are drawn there, and nothing there can be clicked. The windows of its houses stay dark at night.
- How dark it is, how far it goes, and how many houses and trees there are were chosen by eye.

**Coming and going (2027-01-01).** Cho then asked what this means for those who come from outside the map, and said yes to drawing them past its edge. In the simulator they appear and vanish at the edge. `src/passing.js` gives them a stretch of way outside, for the drawing only, so the game plays the same.

- New cats and loose dogs that appear at the edge walk in from about 60 px outside. They cannot be clicked until they have come in. Cats and dogs that leave walk on past the edge and fade.
- Cars that leave drive on along the road to the end of the painted land. Cars that come in fade in just outside the edge, because the simulator does not say beforehand from which end the next one comes.
- Raccoons, opossums, skunks, foxes, and coyotes have their dens on the map, so nothing changes for them. Mice and birds still vanish at the edge.
- The map cannot be dragged past the painted land, so there is no plain green left on small windows.
