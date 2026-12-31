# The command bar

Status: approved by Cho on 2026-12-31, after trying a playable mockup, in three steps. All three are built. Written with AI help.

## In short

- **The problem.** After playing, Cho said that the game "just doesn't feel so fun", perhaps because of its interface and controls: panes cover the map, notifications do not stand out, the cat list is slow to use, there is too much text, and choices have no outlines.
- **The proposal.** A bar along the bottom holds all the numbers, commands, and speeds. A command opens a low tray just above the bar. Notifications drop in at the top right as a few words each. Long explanations move to a guide.
- **What it does not fix.** A better interface does not give the year a goal. The tech tree is designed separately, and the bar has a place for it, called Plans.

## Terms

- **Bar**: the strip along the bottom, 72 px high. The map ends where it begins.
- **Tray**: the box above the bar that shows one command, or whoever was clicked.
- **Notification**: a line of news shown at the top right until it is dismissed or fades.
- **Trust**: a shorter word for the city's confidence.

## 1. Where do the controls go?

- **A bar with a tray (recommended).** Left: trust, money, food, and cats. Middle: eight commands with a picture, a name, and a number key. Right: the clock, the speeds, the history, and the guide.
- **The current windows, made smaller,** together with the faces at the top left and the short notifications from this note. That is less work, and it would free much of the same space. What it lacks is one fixed place for everything: windows would still open over the middle of the map or a side of it, and the buttons, the numbers, and the clock would stay in different corners. This rests on judgment, not on a measurement.
- **A bar that is always tall, with the details in it,** as in StarCraft. Nothing would ever cover the map, but the map would always be shorter.

The table shows how much of a 1440 × 810 window is map that can be seen and clicked. It was measured once for each version, on street 1002, about 7 seconds into the fastest speed with two people hired, by testing a point every 10 px. The current game is pull request 41. One moment on one street is thin evidence, and notifications come and go.

| Open | Current game | Mockup |
|---|---|---|
| Nothing | 84% | 88% |
| Food | 75% | 78% |
| Staff | 74% | 82% |
| Money | 81% (one of three tabs) | 74% (yesterday and loans together) |
| Cats | 66% | 65% |

The bar therefore frees only a little more of the map. What changes is that everything opens in one place, at the bottom, and the rest of the map stays free.

## 2. Notifications

- Each is a picture and two to five words, such as "Cotton left, hungry". The full sentence shows while the mouse is on it.
- Cho decided that news makes no sound (2026-12-31), so a notification has to be clear by sight. It drops in, lands with a bounce, and settles. Red (trouble) and orange (needs you) ones also shake their picture, and so does the bell in the bar. The newest is on top.
- A click opens what it is about. The × or a right click dismisses it. X or "Clear all" dismisses all of them.
- White ones leave after 9 seconds and green ones after 14. Orange ones leave when the day after is over. Red ones, and dark ones for a death, stay until they are dismissed. These times are guesses until played.
- A newer word on the same subject replaces the older one: "Inspector is here" takes the place of "Inspector on day 8".
- When a second cat leaves on the same day, the notification changes to "2 cats left, hungry" and bounces again.
- At most seven show. White and green ones make room first. If there are still more, the button says how many are waiting, as in "+5 more. Clear all". Everything is kept in the history, behind the bell.
- Someone coming to work no longer makes a notification. Their face at the top left bounces.

## 3. The feel of the controls

- Commands have number keys, 1 to 8. C opens the cats, H the history, and ? the guide. The space bar and Esc work as before.
- Numbers in the bar jump when they change and show by how much.
- Your face turns orange and bounces when you are free. A ring around it shows how far a task is.
- Everything that can be clicked has an outline. Buttons and notifications move a little under the mouse. Rows in the cat list change color instead.
- All movement is off for people who ask their computer for less of it.
- Sounds for clicks and windows are designed separately. They are not in the mockup.

## 4. Cats

- The tray shows about 40 cats at once, with face, name, sex, and age. A year here ends with 44 to 53 cats in the runs the reviewer looked at, so a full list scrolls a little. An orange dot means hungry and a red one thin.
- Filters show only those that are hungry or thin, kittens, not neutered, or up for adoption, with a count on each. Two more show cats that are no longer here, and other animals.
- A cat's card shows a "?" for each thing still to find out, instead of a sentence. Traits stay hidden until they are earned. The whole story of the cat scrolls beside it.

## 5. Words

- Text in the tray is a name, a number, or a few words. No sentence explains a rule there. A lasting state is a symbol or a color, short text on the map fades, and things that build up over days become news, as Cho asked for traps (2026-12-31).
- A small ? beside a heading opens the guide at that subject. The guide holds the long text and stops the clock.
- Loans are three cards. For example: "Neighborhood fund. 14 days, tomorrow. $500, owe $515."
- What an interview showed is a bar for each trait instead of a sentence.
- The opening card has three pictures and one line instead of three paragraphs.
- A tutorial is not part of this. Whether one is needed is easier to tell once the new screen has been played.

## 6. What is left out of the mockup

- Jobs are moved with small buttons. Dragging them, as now, would be kept in the real version.
- Plans shows an empty row. The tech tree has a design of its own (pull request 46). It asks for a ring in this button that fills while a plan is under way, and for one button on the notification when it is done, such as "Place". Both fit, but neither is in the mockup.
- The signs on traps from pull request 45, and moving people and cats, are not in it.
- It was looked at in windows of 1440 × 810 and 1280 × 720 px only.
- Playing by touch, less movement for people who ask for it, and a full year were not tried.
- The mockup finds the short words by matching the sentence. In the game, each message gets its own short words and color in `src/messages.js`, next to its sentence.

## 7. How it would be built

1. The bar, the tray, and the faces, with the content of today's windows rearranged.
2. Notifications and the history.
3. The short text and the guide.

Each is a pull request of its own, and the game can be played after each. Pull request 41 goes first. The rules of the game do not change.

## Review

A fresh Claude reviewed this note and the mockup once (2026-12-31). This is still Claude checking Claude, so it can share blind spots with the author. It found no conflicts between keys. It measured the table again and got the same numbers, before the mockup changed.

It raised ten points, and all of them were accepted. These are fixed in the mockup:

- Some short words were wrong or hid the news. A cat taken by a coyote showed only its name, and "the collectors have left" showed as "Loan due". Every message the game can send was then put through the mockup and read.
- Red notifications could be pushed out by newer ones.
- A notification did not change when more cats left on the same day.
- The city's money could not be asked for during another task. Its condition, two weeks in which each hire takes an extra day, was not shown, and neither was the day of the inspection.
- The deadline in a bankruptcy was missing.
- Cats' stories were cut to three lines, and coats, scars, friends, and rivals were missing.
- Smaller things were missing: yesterday's food, what an interview showed after hiring, the fifth trait, advice about neighbors, how adoption days work, the length of the year, the seed, and the zoom buttons.
- Some buttons had no outline.

These are fixed in this note: the claim that every cat fits without scrolling, the claims about the table, and the option of smaller windows, which was judged by its weakest form.

The changes after the review were tried in the browser but not reviewed again. The bankruptcy section was not seen on screen.

## What came of it (2026-12-31, step 1)

- The bar, the tray, and the faces are built, with the sentences of the old windows still in the tray. They are shortened in step 3.
- The bar has seven commands. Plans gets its button when there are plans, because a button that opens nothing would mislead. The guide's ? comes with the guide.
- The news keeps its old look until step 2 and moved to the top right, since the tray took its place.
- Jobs are still dragged between two lists, which are now side by side.
- The list of cats has the filters from section 4. A cat's card and an interview still use sentences.
- Asking the city for money moved from "Your time" to the window behind the confidence dial, since it takes no time.
- It was looked at in windows of 1440 × 810, 1280 × 720, and 1024 × 640 px. In the smallest one the commands show only their pictures, and a staff member, the loans, and the traps scroll.
- The tray can lie over what was clicked near the bottom of the map. Esc closes it.
- Cho found the notifications of the mockup too large. They are now about half the area there, and step 2 uses that size.

## What came of it (2026-12-31, step 2)

- Notifications work as in section 2, at the smaller size, about half the area of the first mockup. Each message has its short words, look, and picture beside its sentence in `src/messages.js`, and a test goes through all of them.
- When cats leave hungry on several days, the newest notification replaces the older ones. In a trial game without food, one such line for each day filled the corner by day 7. The history keeps every line.
- The times for leaving, 9 and 14 seconds, count only while the game is playing, and start again while the mouse is on the notification.
- The newest notification is always shown, even when seven others are waiting.
- A click on "3 cats left" opens the list of cats that are no longer here.
- Someone coming to work bounces their face and is not a notification. Your own face bounces when you are free, and the + when somebody asks for a job.
- The numbers for confidence, money, food, and cats bounce and say by how much they changed.
- The clock does not stop for red news.
- While the player picks a spot for a trap or a bowl, the faces and notifications are hidden again. Step 1 had lost this by mistake.
- The button on a notification for a finished plan is left for the pull request that adds plans.

## What came of it (2026-12-31, step 3)

- No sentence in the tray explains a rule. A small ? beside a heading opens the guide at that subject, and the ? in the bar or the ? key opens its first page. The clock waits while the guide is open.
- The guide has 15 subjects. Its text is in `src/messages.js`, and most of it is what the windows used to say. Prices and days in it come from the rules, so that they stay right when those change, except the pay and what late loans cost.
- A lender shows its terms as "14 days, +3%, tomorrow" and its loans as "$500, owe $515".
- An interview shows five lines with an end on each side, such as "Misses days" and "Shows up". The truth is in the striped part. Cho liked these lines but could not tell what they meant (2026-12-31), so a ? now wanders through the stripes, one short line below says what the stripes mean, and that line shows the old sentence for the trait under the mouse. A part shorter than 14% of the line, which is a guess, is a plain dot. A line nobody has asked about yet is dashed and empty.
- Two of those lines are not better on one side: how much food someone puts out, and whether they prefer bowls or cats.
- A cat's card shows what is known as labels, and a ? for each thing still to find out.
- The opening card has three pictures and one line. Its longer story is the first page of the guide. Cho liked the earlier card with its paragraphs better, at least for now (2026-12-31), so it is back. The guide keeps its first page.
- Other animals have a few words on their card. The rest is in the guide.
- Stories, news, and what neighbors say are still sentences, since they tell what happened.

## Questions for Cho

Cho answered the first with yes (2026-12-31). The second was built as recommended, and Cho has not answered it.

1. Build it as in the mockup? I recommend yes, in the three steps above.
2. Should the clock stop when something red happens? I recommend no, since noticing it is part of the game (decided 2026-12-29).
