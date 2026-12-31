# Ways of being away from work, scripted years

Written 2026-12-31 for `docs/design/days-off-and-careless-work.md`. It is a trial, so the game itself does not work this way.

- **Script:** `tools/play-check.mjs` on commit `f2dc0a3`, with one line of `src/program.js` changed: `random() >= colony.chanceToCome(employee.person)`, which decides whether someone stays home. With `k = (shift + staff.indexOf(employee) * 3) % 7`, it became `random() < 0` for `always`, `k === 3` or a chance of 0.03 for `off1`, and `k === 3`, `k === 4`, or a chance of 0.03 for `off2`. The runs were `node tools/play-check.mjs <seed> <plan> 0b`.
- **Lines:** 24, for seeds 1001 to 1004. `v` is `now`, `always`, `off1` (one day off a week), or `off2` (two). Plan `2+` was played with `now` and `off1` only.
- **Repeated:** no runs were repeated.
