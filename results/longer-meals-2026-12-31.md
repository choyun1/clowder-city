# Meals that last, 2026-12-31

`longer-meals-2026-12-31.jsonl` has 96 games of a year, played with `node tools/play-check.mjs <seed> 2+ma` on streets 1101
to 1124. Each line is what the script prints, with `code` for the version of the game:

- `before`: commit `31338e2`.
- `after`: the same, with the simulator's setting for meals that last (cat-colony-sim commit `49fbaaa`) and
  `MEAL_STEPS` at 16 in `src/colony.js`.
- `before, newest simulator`: commit `054f9fb`, in which cats make quicker trips and rest in between. Played on 2027-01-01.
- `after, newest simulator`: that commit and this pull request together, with the corners of buildings fixed.

No run was repeated. What they showed is in `docs/design/names-and-portraits.md`, section 6.

The first two were played before people were kept from cutting the corners of buildings (`alongWall` in `src/colony.js`), which
came in with the same pull request. Without that,
someone was in a building for 3 steps in all, on 24 streets over 8 days each. Its effect over a year was not measured.
