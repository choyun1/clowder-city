# Loans

Status: built 2026-12-30, after Cho said yes. See "What came of it" at the end. Written with AI help, after Cho asked
whether the player should be able to borrow from about 3 lenders, in small to large amounts, for different lengths of time.

**Corrected 2026-12-30.** Some statements below went further than the tests. They are marked "see Review", and the last section says what is right.

## In short

- **Why.** Two people leave you about $1,065 short in the first year (see Review, point 1), and most of the need comes just before a grant. A loan
  covers that gap without taking days of your time, which a fundraiser does.
- **Three lenders** that differ in what they ask of you, and not only in price.
- **Everything is due within the year,** so that borrowing is never free money.

## Terms

- **Fee**: what a loan costs in all, as a share of the amount borrowed, however long it runs.
- **Due day**: when the amount and the fee are paid back, all at once.

## Who is borrowing? (Cho, 2026-12-30)

Cho asked whether loans and a cat cafe suit a cat program. The player directs a small nonprofit with a city agreement, and the game now says so. How true to life the parts are:

- **Nonprofits do this work for cities.** A volunteer group in [Fairborn, Ohio](https://www.daytondailynews.com/local/cat-control-group-concerned-about-fairborn-contract-talks-with-greene-county/IX553KWQLFBCXALKP26646O5QE) works with the city on about $20,000 a year, which is not guaranteed.
- **Nonprofit cat cafes exist,** such as [Tail Town Cats](https://www.idealist.org/en/nonprofit/d4374c8b754c4414b281ef81be43161e-tail-town-cats-pasadena) in Pasadena.
- **Nonprofits take [bridge loans](https://denverfoundation.org/wp-content/uploads/2025/10/Nonprofit-Bridge-Loan-Final.pdf)** while they wait for government money. No example was found of a cat charity using a lender like QuickCash.
- **The collectors are invented.** In the US, creditors [generally cannot force a charity into bankruptcy](https://pillsburylaw.com/en/news-and-insights/creditors-face-limits-on-involuntary-bankruptcy-petitions.html).

These come from search summaries of the pages, not a full reading.

## 1. The lenders

|                | Neighborhood fund        | City bank                                   | QuickCash                |
| -------------- | ------------------------ | ------------------------------------------- | ------------------------ |
| Amounts        | $500 or $1,000           | $1,500 or $3,000                            | $1,000, $2,500 or $5,000 |
| Due after      | 14 days                  | 28 days                                     | 14 days                  |
| Fee            | 3%                       | 6%                                          | 25%                      |
| Who can borrow | Confidence of 40 or more | Confidence of 60 or more, and no other loan | Anyone                   |
| Money arrives  | The next morning         | After 3 days                                | At once                  |

- **Worked example.** $1,000 from QuickCash costs $250. A fundraiser brings $200 a day, so that is a bit more than one day of your time.
  The same $1,000 from the fund costs $30, if the city still trusts you.
- **The trade.** The cheap money is there when things go well. When you need it most, only QuickCash is left.
- **Real rates.** Published 2026 figures vary, and most come from lenders' own blogs: about 6 to 12% a year at
  [banks](https://www.unitedcapitalsource.com/blog/business-loan-interest-rates/), and from 14% to as much as 99% at
  [online lenders](https://www.unitedcapitalsource.com/blog/business-loan-interest-rates/). A game year stands for a real one, so real rates would make a 14-day loan
  almost free: 8% a year on $1,000 for a quarter is $20. The fees above are higher on purpose, and are guesses. (See Review, point 5.)

## 2. What if you cannot pay?

1. On the due day, the lender takes what you have. The rest is due 7 days later, with 10% added, and confidence falls by 5.
2. If you still cannot pay, half of your donations and grants go to the lender until it is paid.
3. On the last day of the year, lenders take what they can. Every $100 still owed then, rounded up, costs 1 confidence. Cho asked for this
   on 2026-12-30, because late in the year there was little reason to care about an unpaid loan.

You can also pay a loan back early, for the same fee. One loan from each lender at a time. No loan can be due after day 56, so the bank stops lending on day 28.

_Another option:_ paying back a little every day. It is gentler, but easy to forget about, and a due day is something to plan around.

## 3. Where does it go?

A "Borrow" part in the Program tab, closed until you open it, and a line with each loan and its due day beside the money. A corner note warns 3 days before.

## 4. Bankruptcy (built)

Cho asked on 2026-12-30 whether collectors should take your assets, at a severe penalty, until the debt is paid or nothing is left.

Cho said yes on 2026-12-30. **It is a last stand of 7 days,** and comes after "half of donations and grants".

| Step       | When                                         | What happens                                                                         |
| ---------- | -------------------------------------------- | ------------------------------------------------------------------------------------ |
| Late       | The due day                                  | As now: 10% added, −5 confidence, 7 more days                                        |
| Late again | 7 days later                                 | As now: 10% added, −5 confidence, and half of donations and grants                   |
| Collectors | 7 days after that, if anything is still owed | 25% added, all your loans are due together, and the collectors stay for up to 7 days |

While the collectors are here:

- They take all your money at the end of each day, and everything that comes in. (See Review, point 4.)
- On the first day they sell the food in the storeroom at half price: $50 a bag. The bowls keep what is in them.
- Nobody lends to you, and you cannot hire. Staff are not paid, so they quit after 3 days, as they do now. (See Review, point 4.)
- You can still run fundraisers and fill the bowls, if there is food.

**It ends** when the debt is paid, which costs 15 confidence but lets you go on, or on the 7th day, when the game is over with an ending of its own.

> You owe $1,600, which becomes $2,000. The collectors take $300 and sell a bag and a half of food for $75. Donations bring about $70 in 7 days. Two fundraisers
> bring $900, since the second comes too soon after the first. That is $1,345, so it is over. Had you owed $1,000, which becomes $1,250, you would have made it. (See Review, point 4.)

So it is close to a game over, but someone with a small debt can fight their way out. Property the player can own later, such as a cat cafe, fences, or cat houses, should be taken too (Cho, 2026-12-30). It belongs in `bankrupt()` in `src/program.js`, beside the food.

_Another option:_ game over at once. Simpler, but there is nothing left to try.

## What came of it (2026-12-30)

Built as above, in `src/loans.js`, in PR 3. Tests check that no loan is free, that none can be due after the year, and what happens when you fall behind.

A year each on 2 streets by script (`tools/play-check.mjs`, results in `results/loans-play-2026-12-30.jsonl`), with two staff, and fundraisers when money is under $600:

| Borrowing                                                | Seed 1001                             | Seed 1003                             |
| -------------------------------------------------------- | ------------------------------------- | ------------------------------------- |
| None (from `staff.md`)                                   | 40 cats, confidence 79, 5 fundraisers | 66 cats, confidence 82, 3 fundraisers |
| The fund or the bank, taking the next loan once one ends | 45 cats, confidence 79, 4 fundraisers | 78 cats, confidence 82, 3 fundraisers |
| $5,000 from QuickCash whenever possible                  | Dismissed on day 53                   | 43 cats, confidence 64, 5 fundraisers |

- **The cheap lenders are safe,** and cost $90 in all over the year. They change little, because the script borrows on a schedule and not when it needs to. (See Review, point 3.)
- **Leaning on QuickCash hurts.** On both streets, loans were paid back late twice, and staff left. (See Review, point 3.)
- **Doing nothing about being short is dangerous too.** On seed 1001, two staff with no fundraisers and no loans ended with nobody working and 4 cats.
- Two streets are too few to say how large these effects are. Fees, waits, and limits are guesses until played.

**Bankruptcy** was built the same day, also in PR 3. Tests cover the third missed payment, the food sale, the closing after 7 days, and paying a small debt off. On the page, the collectors and the ending were checked with a much harsher QuickCash (a fee of 900% and 1 day to pay), so that they came on day 5.

In three scripted games (`results/bankruptcy-play-2026-12-30.jsonl`) that took the largest QuickCash loan whenever possible, collectors never came: two were dismissed first, on days 47 and 53, and one finished the year. So bankruptcy may be rare in play. It needs three missed payments in a row, 14 days from the first to the last, and by then confidence is often gone. (See Review, point 2.)

## Played again with neighbors (2026-12-30)

The games above were played before neighbors could complain. These are one year each on 4 streets with the game after step 3. The script also moves bowls and talks to
neighbors, but does not trap (`tools/play-check.mjs` at commit `c315845`, results in `results/loans-with-neighbors-2026-12-30.jsonl`).

| Borrowing: confidence at the end       | Seed 1001         | 1002              | 1003 | 1004                 |
| --------------------------------------- | ----------------- | ----------------- | ---- | -------------------- |
| None                                    | 35                | 86                | 98   | 86                   |
| The fund or the bank, one after another | 56                | 81                | 98   | 86                   |
| $5,000 from QuickCash whenever possible | dismissed, day 46 | dismissed, day 51 | 63   | 71, still owing $420 |

- **The conclusions above still hold.** Loans from the fund and the bank were always paid back on time. QuickCash loans were paid back late twice on every street, and confidence ended lower than without them.
- **Collectors still never came** (see Review, point 2), in 4 more games that leaned on QuickCash. All bankruptcies so far were made on purpose, in tests.
- One game per street, so the difference between 35 and 56 on seed 1001 may be chance.

## Review (2026-12-30)

A second Claude, which had not seen how this note was written, tried to break it. Its main points were checked again before they were added here. This is still Claude checking
Claude, so it can share blind spots with the author, and it does not replace a review by Cho.

1. **The gap is smaller, and a loan cannot close it.** Two people leave you about $615 ± 632 short, not $1,065, and one street of four had money left over (`staff.md`, Review). A loan that is due within the year only moves
   money to an earlier day. In 6 pairs of games, cheap loans saved 2 fundraisers in all.
2. **The tests cannot say how rare bankruptcy is.** The script borrows on days 1 and 16, so payments fall due just after the city's grants on days 14, 28, and 42, which pay them. In the two games
   that were followed day by day, the debt was already paid when the player was dismissed, on days 47 and 53. So low confidence did not get there before the collectors, as the note says. Borrowing at other times was not tested ([#7](https://github.com/choyun1/clowder-city/issues/7)).
3. **Each kind of loan was tested in one way only.** The first table has no bank loan in it: the $90 is three loans of $1,000 from the fund. In all the games together, the bank lent once. And QuickCash was only ever used in the worst way,
   $5,000 on day 1 with $3,000 in hand. A small loan just before a grant was not tried.
4. **The collectors are milder in the game than in section 4.** They take what is left at the end of each day, after wages, so staff can stay, and you can still order food ([#18](https://github.com/choyun1/clowder-city/issues/18)). They also take your money before
   they add 25%, not after. In the example, $1,600 becomes $1,625 and not $2,000 less $300, and $1,000 becomes $875. Both examples still end the same way.
5. **The fund and the bank do not cost more than real banks.** If a game year stands for a real one, both cost 12% a year, the top of the 6 to 12% quoted. Only QuickCash is higher, at 100%. The link for 99% went to the wrong page and is fixed.

**Held up:** both tables, and the amounts, fees, waits, and late steps in the code. **Not checked:** the Fairborn article, which could not be opened, and the page in a browser.
