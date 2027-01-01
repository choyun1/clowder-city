# Trials for a last warning, events, and free vet trips

Each of the 240 lines of `rest-of-the-year-2027-01-01.jsonl` is one year of the game, played on 2027-01-01 for `docs/design/rest-of-the-year.md`.

- **Script:** `tools/play-check.mjs <seed> <plan> 0b` at commit `3655dab` with `rest-of-the-year-2027-01-01.patch`, and the line's `trial` in the environment variable `TRIAL`.
  The letter "r" in a plan makes the script answer a last warning: it fills the bowls, or talks to the angriest neighbor every day.
- **`trial`:** empty for the game as it is. `last` is a last warning, and `survey` lets calm neighbors count only while there is food in the bowls. `novet` keeps staff from taking cats to the vet.
  `house` and `houseU` add ten grown cats on day 20, neutered or not. `flu` makes ten cats ill on day 30, and `fluV` vaccinates about half of all cats first. `cold` makes the cold 4 times as costly on days 46 to 50. `boxes` puts two boxes the size of cat houses near the bowls on day 45 and takes them away on day 51. `inBoxes` is how many cats were in them on average. `upset` lowers the annoyance at which neighbors complain to 60% on days 30 to 43.
- **`demand`:** what a last warning asked about neighbors. With `80%`, nobody may be close to complaining, as in the patch. With `50%`, nobody may be annoyed. For those lines, put `isAnnoyed` for `isClose` in `judgeLastChance`, and take out the line that keeps a warning from starting in the last 7 days.
- **`lasts`:** the warnings: what was asked, the days, what had cost confidence in the 14 days before, and if it was passed.
  Streets 1003 and 1006 had no warning that could finish in the games with `50%`, so they were not played with `80%`.
  Warnings that began at midnight lasted 8 days instead of 7.
- **`track`:** for each day: confidence, cats, dollars, and the mood of the angriest neighbor. The note counts cats at the end from here, and not from `cats`, which is the number at the end of the last full season.
- Some long lists that the script prints were left out to keep the file small: `tame`, `bodies`, `complaintCauses`, `staff`, `bodyEnds`, `jobs`, and `shift`.

**Repeated:** 6 of 240, with the same result. Three were repeated by the author: street 1001 with `2+tr` and 1012 with `1+`, both with `last,survey`, and 1003 with `2+tmac` and `cold`. Three were repeated by the reviewer: 1005 with `1+r` and `last,survey`, 1002 with `2+tmacvbu` and `houseU`, and 1005 with `2+tmac` and `upset`.
