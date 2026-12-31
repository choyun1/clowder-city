# Games before and after cats drink in passing and stay under cover in rain

Written 2026-12-31. The results are in pull request 71.

- **Script:** `tools/play-check.mjs`, plan `2+mat`, with `thirst-and-rain-play-2026-12-31.patch` applied to count trips to water. Lines with
  `"simulator":"051aba1"` come from the commit that added this file's games, and `"c2ea1a8"` from `e6603b5`.
- **Lines:** 48, for streets 1101 to 1124 with each simulator.
- **`thirst`:** totals over the game for weaned cats. `drinks` is the number of drinks, `distance` the straight lines from where each cat set
  out, `walked` what they walked, in px, and `over200` and `over400` the drinks from farther away than that. `catDays` is the
  number of cats times days. The single trips and the list of `bodies` were left out to keep the file small.
- **Repeated:** 1 of 48 (street 1105 with `051aba1`), on 2026-12-31, and it was the same.
