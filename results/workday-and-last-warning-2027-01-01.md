# The last warning with set working hours, played by script

Each of the 16 lines of `workday-and-last-warning-2027-01-01.jsonl` is one year of the game on one street (seeds 1001 to 1008), played on 2027-01-01 with the working hours from `docs/design/your-workday.md` and the last warning from `docs/design/rest-of-the-year.md` together. They were made with `node tools/play-check.mjs <seed> <plan> 0b`. The plans are `nothing` and `1+r`: one feeder, and all of the player's working time during a warning goes to what the city asks for.

They are compared with the same plans and streets in `last-warning-2027-01-01.jsonl`, which were played without working hours.

- **One feeder, answering the warning:** 3 of 8 games got a warning, of which 1 passed and 2 ended in a dismissal. Without working hours, 6 of 8 got one: 1 passed, 4 ended in a dismissal, and 1 was still open when the year ended.
- **Doing nothing:** all 8 games had the same warning, final confidence, and day of dismissal as before.

So a warning can still be passed when talking is only possible from 4 to 6 pm. Eight streets are too few to say how often, and all three warnings with one feeder were about neighbors. That feeding passes a warning about food is checked by a test (`tests/last-warning.test.mjs`), not by these games.
