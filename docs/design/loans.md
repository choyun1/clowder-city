# Loans

Status: built 2026-12-30, after Cho said yes. See "What came of it" at the end. Written with AI help, after Cho asked
whether the player should be able to borrow from about 3 lenders, in small to large amounts, for different lengths of time.

## In short

- **Why.** Two people leave you about $1,065 short in the first year, and most of the need comes just before a grant. A loan
  covers that gap without taking days of your time, which a fundraiser does.
- **Three lenders** that differ in what they ask of you, and not only in price.
- **Everything is due within the year,** so that borrowing is never free money.

## Terms

- **Fee**: what a loan costs in all, as a share of the amount borrowed, however long it runs.
- **Due day**: when the amount and the fee are paid back, all at once.

## 1. The lenders

| | Neighborhood fund | City bank | QuickCash |
|---|---|---|---|
| Amounts | $500 or $1,000 | $1,500 or $3,000 | $1,000, $2,500 or $5,000 |
| Due after | 14 days | 28 days | 14 days |
| Fee | 3% | 6% | 25% |
| Who can borrow | Confidence of 40 or more | Confidence of 60 or more, and no other loan | Anyone |
| Money arrives | The next morning | After 3 days | At once |

- **Worked example.** $1,000 from QuickCash costs $250. A fundraiser brings $200 a day, so that is a bit more than one day of your time.
  The same $1,000 from the fund costs $30, if the city still trusts you.
- **The trade.** The cheap money is there when things go well. When you need it most, only QuickCash is left.
- **Real rates.** Published 2026 figures vary, and most come from lenders' own blogs: about 6 to 12% a year at
  [banks](https://www.unitedcapitalsource.com/blog/business-loan-interest-rates/), and from 14% to as much as 99% at
  [online lenders](https://topfunders.ai/business-loan-rates). A game year stands for a real one, so real rates would make a 14-day loan
  almost free: 8% a year on $1,000 for a quarter is $20. The fees above are higher on purpose, and are guesses.

## 2. What if you cannot pay?

1. On the due day, the lender takes what you have. The rest is due 7 days later, with 10% added, and confidence falls by 5.
2. If you still cannot pay, half of your donations and grants go to the lender until it is paid.

You can also pay a loan back early, for the same fee. One loan from each lender at a time. No loan can be due after day 56, so the bank stops lending on day 28.

*Another option:* paying back a little every day. It is gentler, but easy to forget about, and a due day is something to plan around.

## 3. Where does it go?

A "Borrow" part in the Program tab, closed until you open it, and a line with each loan and its due day beside the money. A corner note warns 3 days before.

## What came of it (2026-12-30)

Built as above, in `src/loans.js`, in PR 3. Tests check that no loan is free, that none can be due after the year, and what happens when you fall behind.

A year each on 2 streets by script (`tools/play-check.mjs`, results in `results/loans-play-2026-12-30.jsonl`), with two staff, and fundraisers when money is under $600:

| Borrowing | Seed 1001 | Seed 1003 |
|---|---|---|
| None (from `staff.md`) | 40 cats, confidence 79, 5 fundraisers | 66 cats, confidence 82, 3 fundraisers |
| The fund or the bank, taking the next loan once one ends | 45 cats, confidence 79, 4 fundraisers | 78 cats, confidence 82, 3 fundraisers |
| $5,000 from QuickCash whenever possible | Dismissed on day 53 | 43 cats, confidence 64, 5 fundraisers |

- **The cheap lenders are safe,** and cost $90 in all over the year. They change little, because the script borrows on a schedule and not when it needs to.
- **Leaning on QuickCash hurts.** On both streets, loans were paid back late twice and staff left.
- **Doing nothing about being short is dangerous too.** On seed 1001, two staff with no fundraisers and no loans ended with nobody working and 4 cats.
- Two streets are too few to say how large these effects are. Fees, waits and limits are guesses until played.
