# Saved results

Each line of a file is one game or simulator run. The game changes, so a script run today can give other numbers. This
table names the commit to use. To repeat a run, check out that commit in a folder of its own (`git worktree add`), and run the script with
the options in the saved line.

A new file gets a note of its own beside it, with the same name and the ending `.md`. For `example-2027-01-01.jsonl` that is
`example-2027-01-01.md`. The note names the script, the commit, and whether any runs were repeated, as the table below does.
Do not add rows to the table: two pull requests that each add one conflict with each other.

"Same" means that the runs named were repeated on 2026-12-30 and gave exactly the saved line, unless it says otherwise. The other
lines of the file were not repeated.

| File | Script | Commit | Repeated |
|---|---|---|---|
| `opening-check-2026-12-29.jsonl` | `tools/opening-check.mjs` | any; it runs the simulator copy, not the game | Same: 2 of 36 |
| `play-check-2026-12-30.jsonl` | `tools/play-check.mjs` | `ce63c33` | Same: 2 of 16 |
| `staff-check-2026-12-30.jsonl` | `tools/staff-check.mjs`, since removed | `5db9315`, with `SEASON_DAYS` in `src/colony.js` set to 14 | Same: 2 of 9 |
| `staff-play-2026-12-30.jsonl` | `tools/play-check.mjs` | `41559f6` | Same: 1 of 10 |
| `loans-play-2026-12-30.jsonl` | `tools/play-check.mjs` | `b5a214d` | Same: 2 of 6 |
| `bankruptcy-play-2026-12-30.jsonl` | `tools/play-check.mjs` | `0e47d0c` | Same: 1 of 3 |
| `step3-check-2026-12-30.jsonl`, 56-day runs | `tools/step3-check.mjs` | `7ba0e2f` | 4 of 20; complaints, cats taken, births, and cats are the same |
| `step3-check-2026-12-30.jsonl`, 14-day runs | `tools/step3-check.mjs` | not known | **Different** in 23 of 24, see below |
| `trap-timing-rerun-2026-12-30.jsonl` | `tools/step3-check.mjs` | `7ba0e2f` | It is the repeat of those 24 |
| `step3-play-2026-12-30.jsonl` | `tools/play-check.mjs` | `6e461f8` | Same: 1 of 12 |
| `applicants-play-2026-12-30.jsonl` | `tools/play-check.mjs` | `c6695aa` | Same: 1 of 24 |
| `loans-with-neighbors-2026-12-30.jsonl` | `tools/play-check.mjs` | `c315845` | Not repeated |
| `nursing-check-2026-12-30.jsonl` | `tools/nursing-check.mjs` | `"fix":"before"`: `898df5f`, with the script copied in; `"after"`: the commit that added this file | Same: 1 of 8 |
| `trap-fear-check-2026-12-30.jsonl` | `tools/trap-fear-check.mjs` | the commit that added this file | Not repeated |
| `workday-play-2026-12-30.jsonl` | `tools/play-check.mjs` | `"workday":"old"`: `d70eb0b`. `"new"`: the commit that added this file, with `CHECKED` in `src/stories.js` set to the line's `learning`. The other lines also put one old value back: `WALKS.times` 1, `clockShift` 0, or `fillHours` 0.4 and `watchHours` 1 | Same: 3 of 104 |
| `pace-play-2026-12-30.jsonl` | `tools/play-check.mjs` | `"pace":"final"`: the commit that added this file. The other lines came from trial versions of `bd6ed9f` that were not saved, so they cannot be repeated exactly | Not repeated |
| `short-checks-2026-12-30.jsonl` | `tools/play-check.mjs` | `"version":"half-hour"`: `ab8879b`. `"short"`: the commit that added this file | Not repeated |
| `new-simulator-play-2026-12-30.jsonl` | `tools/play-check.mjs` | `"simulator":"61ca3e0"`: `2e230bd`. `"6741610"`: the commit that added this file. `"a835a42"`: that commit with `tools/copy-simulator.mjs` run for `a835a42` | Not repeated |
| `cleanup-adoption-2026-12-31.jsonl` | `tools/play-check.mjs` | `b0e73bb` | Same: 5 of 80. In 3 of those, lines saved before `cleaned` was added lack that count |
| `cleanup-built-2026-12-31.jsonl` | `tools/play-check.mjs` | `9dd3107` | Same: 2 of 40, on 2026-12-31 |
| `homes-built-2026-12-31.jsonl` | `tools/play-check.mjs` | `8e2b296` | Same: 2 of 24, on 2026-12-31 |
| `homes-harder-2026-12-31.jsonl` | `tools/play-check.mjs` | the commit that added this file | Same: 2 of 16, on 2026-12-31, after `main` was merged in |
| `seeds-play-2026-12-31.jsonl` | `tools/play-check.mjs` | `2d7de0c` | Not repeated |
| `simulator-update-2026-12-31.jsonl` | `tools/play-check.mjs` | `"simulator":"6741610"`: `7bee87c`. `"bcfc1ec"`: `74ef808` | Not repeated |
| `cats-at-bowls-2026-12-31.jsonl` | `tools/play-check.mjs` | `"version":"before"`: `7405773`. `"bowls only"`: the commit that added this file. For streets 1001 to 1016, the games before the change are the `"bcfc1ec"` lines of `simulator-update-2026-12-31.jsonl` | Not repeated |
| `weather-check-2026-12-31.jsonl` | `tools/weather-check.mjs` | any with simulator `a99eacc`; it runs the simulator, not the game | Same: 2 of 16, on 2026-12-31 |
| `roads-and-buildings-2026-12-31.jsonl` | `tools/play-check.mjs` | `"version":"people"`: the commit that added this file. `"people and cats"`: that commit, with the cats' part put into `vendor/` from the cat-colony-sim branch `claude/project-thread-zeggkg`. The games before the change are the `"bowls only"` lines of `cats-at-bowls-2026-12-31.jsonl`, streets 1001 to 1024, plan `2` | Not repeated |
| `trap-spot-check-2026-12-31.jsonl` | `tools/trap-spot-check.mjs` | `915caef`, with the script from the next commit | Same: 1 of 112 |
| `plans-trials-2026-12-31.jsonl` | `tools/play-check.mjs`, plan `2+tmac` | `915caef` with `plans-trials-2026-12-31.patch` applied. Set `TRIAL` to the line's `trial`, `FROM` to its `from` (10 if missing), and `YEARS` to its `years` (1 if missing) | Same: 3 of 102, on 2026-12-31, and 1 more with the final patch |
| `plans-first-steps-2026-12-31.jsonl` | `tools/play-check.mjs`, plans `2+tmac` and `2+tmacv` | `a937116` | Not repeated |
| `plans-paid-houses-2026-12-31.jsonl` | `tools/play-check.mjs`, plan `2+tmacv` | The commit that added this file | Not repeated |
| `thirst-and-rain-play-2026-12-31.jsonl` | `tools/play-check.mjs`, plan `2+mat` | `"simulator":"051aba1"`: the commit that added this file, with `thirst-and-rain-play-2026-12-31.patch` applied to count trips to water. `"c2ea1a8"`: `e6603b5` with the same patch. `thirst` holds totals of each trip, in px, and the list of `bodies` was left out | Not repeated |

The 14-day runs were probably made with an earlier, unsaved version of the script. That is a guess. Use the repeat instead.
