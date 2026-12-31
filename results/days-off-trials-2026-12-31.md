# Days off and careless work, scripted years

Written 2026-12-31 for `docs/design/days-off-and-careless-work.md`. It is a trial, so the game itself does not work this way.

- **Script:** `tools/play-check.mjs` on commit `0e6a5f3`, with `days-off-trials-2026-12-31.patch` applied. The patch adds the measurements `unfilled`, `nobodyDays`, and `off`. The runs were `V=<v> CARE=<v> node tools/play-check.mjs <seed> <plan> 0b`.
- **Lines:** 48, for seeds 1001 to 1008. `v` is `now` (the game as it is, without the changes to `src/program.js`), the share of bowls overlooked (`0`, `0.2`, or `0.4`), or `own` (0.08 times the days in 10 that each person would have missed). `off` lists the days off, sick days, and overlooked bowls of each person. `unfilled` counts the days that ended with 0 to 4 bowls unfilled, from day 2 on.
- **Repeated:** seed 1005, plan `1+`, `0.4` gave the same line, on 2026-12-31. A reviewer repeated seed 1006 with the same settings and got the same values.
- **Corrected:** the first version of the patch had no place for days with 4 unfilled bowls, which left a `null` in some lines. The count was filled in afterward: it is the number of days played minus the other four counts. The patch here has the place.
- **Games that end early:** `cats` is the count at the end of the last full season, not on the day of the dismissal.
