# Buying bowls

Status: Cho chose "Buy bowls, no free ones" on 2026-12-31, and it is built in the pull request that adds this note. Written with AI help. Ticket: [#67](https://github.com/choyun1/clowder-city/issues/67).

## In short

**The problem.** Every street starts with 2 bowls, and the player could not buy more. The game added a third by itself once staff had seen more than 60 cats in the last 7 working days, and a fourth above 90. It took them away again when there were fewer cats. It never said so, and the player did not choose the spots. Cho found the number arbitrary and asked to be able to buy bowls.

**What is built.** Another bowl costs $20, and you choose where it stands. There is no set limit. No bowl appears or disappears by itself. In scripted games, a player who buys none now loses more cats to hunger than before, with no clear change in confidence. Buying two on day 2 is clearly better than buying none.

## Terms

- **px**: a distance on the map, which is about 1,000 px wide.
- **±**: standard error over 12 streets (seeds 1002 to 1013), one game each. Differences are paired by street. A dismissed player counts as 0 confidence.

## 1. What did Cho choose?

| Option                                                | What it means                                                                                                                               |
| ----------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------- |
| **Buy bowls, no free ones (chosen, and recommended)** | The number of bowls is the player's choice. The start stays at 2 bowls and 3 applicants                                                     |
| Buy bowls, and vary the start                         | The same, and a street also starts with 1 to 3 bowls and 2 to 4 applicants. Random numbers would still be arbitrary, and can be added later |
| Buy bowls, keep the free ones                         | Bowls can be bought, and free ones still come as the colony grows, with a notice                                                            |

## 2. How does it work?

- **Where to buy.** "Buy a bowl" is above "Move a bowl", under "Traps & bowls". You then click the map. The areas close to homes are shaded, as when you move a bowl, and a dot under the pointer is green where a bowl can stand and red where it cannot.
- **Where it can stand.** On dry ground, off the road, outside buildings, and at least 50 px from any other bowl, so that each can be clicked. The same now holds when you move one. The 50 px is a guess.
- **It stands there at once,** as cat houses do, and it is empty until someone fills it.
- **Price.** $20 is a guess from `first-playable-version.md`, section 4. There it also took a day of the player's time, in a game that began with much less money. The real cost is the time that staff take to fill it.
- **Cats find it by themselves** when they see it. When a bowl is moved, cats that live within 400 px know the new spot at once, because more cats starved in an earlier version without this, which also took in leftovers. A new bowl takes nothing away from them, so it does not need that.
- **Food.** The amount you ask for each cat is shared out over all the bowls, as before.
- **How many are enough?** The window says "2 bowls for about 62 cats", using the number of cats that staff have seen lately. The guide says that about one for every 15 cats is a fair start, which is a guess from the games in section 4, where 4 bowls for about 57 cats did better than 2. The free bowls came at one for every 30. There is no notification, because noticing is part of the game.
- **While collectors are there,** no bowl can be bought.

## 3. What changes in the code?

The simulator has 4 places for bowls on this street and uses the first 2. The game now leaves the other two out at the start, so the faint bowls that marked them on the map are gone. It no longer asks the simulator how many bowls there should be. The simulator itself does not change.

## 4. What the scripted games showed

`tools/play-check.mjs` hires two people, traps until day 20, raises money, moves bowls, and talks to neighbors. The new plan letter "b" buys two bowls on day 2, each within 300 px of one of the first two, more than 100 px from the others, and as far from homes as it can. The results are in `results/bought-bowls-2026-12-31.jsonl`.

| Averages for the year                   | Before, free bowls | Now, none bought | Now, two bought |
| --------------------------------------- | ------------------ | ---------------- | --------------- |
| Most bowls                              | 2.8                | 2                | 4               |
| Cats that starved                       | 6.2 ± 1.6          | 10.7 ± 1.3       | 4.4 ± 1.4       |
| Cats at the end                         | 56 ± 4             | 49 ± 3           | 57 ± 4          |
| Complaints                              | 2.5 ± 0.9          | 2.3 ± 0.7        | 1.3 ± 0.7       |
| Confidence at the end                   | 76 ± 6             | 73 ± 7           | 87 ± 6          |
| Share of staff time spent filling bowls | 23%                | 20%              | 32%             |

One of the 36 games ended early: on street 1005, with none bought, the player was dismissed on day 26. Its starved cats and complaints cover only those days, and its cats are those of day 14. Without that street, buying two still means 6.6 ± 1.4 fewer starved cats and 12 ± 5 more confidence than buying none.

- **Without buying, more cats starve than before:** 4.5 ± 2.0 more. Confidence shows no clear change (−3 ± 3). This is what taking away the free bowls costs a player who does not notice.
- **Buying two is well worth $40.** Against buying none, 6.3 ± 1.3 fewer cats starved and confidence was 14 ± 5 higher.
- **Against the old game, two bought bowls make no clear difference in cats,** with 1.8 ± 2.1 fewer starving, but confidence was 11 ± 5 higher. The script puts them far from homes, which the free ones did not try to be. That may be why there were 1.3 ± 0.7 fewer complaints.
- **$20 may be too cheap,** since everyone will want two. A higher price is the first thing to try if buying them feels automatic.

**Can staff reach every spot?** On 32 streets (seeds 1001 to 1008, 1011 to 1018, 1021 to 1028, and 1031 to 1038), about 12 bowls were put on open spots all over the map, and the player filled them for a day. Of these, 6 were left unfilled. Four of the 6 were tried again alone and were filled, so a round that is too long for one day is the likely reason. The other two were not tried again. The reviewer bought one bowl a game on 72 other spots (12 streets), and all were filled. Neither script was saved.

**Not tested:** more than 4 bowls, bowls far from where cats live, why more bowls keep more cats fed, and whether choosing the spots is fun.

## 5. Left for later

- **Taking a bowl in, and whether collectors sell bowls:** ticket [#68](https://github.com/choyun1/clowder-city/issues/68). Until then a bowl stays for the rest of the game.
- **Starting numbers that differ by street,** if Cho wants them.

## Review (2026-12-31)

A second Claude that had not seen the reasoning tried to break this note and the code. It recomputed every number and replayed two of the games with the same result. It raised 8 points, all fixed:

- The guide advised one bowl for every 30 cats, which is about what the games without bought bowls had, and they did worse.
- The note said that not buying is worse without saying that only hunger showed it, and left out the dismissed player.
- A bowl could be moved onto another one, or bought where one was about to be moved.
- If the money ran out while choosing a spot, the click did nothing and gave no reason.
- Four statements went beyond their sources: the reachable spots, why moved bowls are known at once, where the $20 comes from, and that only money sets a limit.

This is Claude checking Claude, and it does not replace Cho's review.
