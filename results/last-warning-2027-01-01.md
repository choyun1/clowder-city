# The last warning, played by script

Each of the 24 lines of `last-warning-2027-01-01.jsonl` is one year of the game on one street (seeds 1001 to 1008), played on 2027-01-01 for the last section of `docs/design/rest-of-the-year.md`.

- **Script:** `tools/play-check.mjs <seed> <plan> 0b`, at the commit that adds this file.
- **Plans:** `nothing`, `1+r` (one feeder, and every day of a warning goes to what the city asks for), and `2+tmac` (careful).
- **`warning`:** what it was about, its first and last day, and whether it was passed or led to a dismissal. Both are false for a warning that ran out in the last week of the year.
- **`confidence`:** at the end of the last full season, and not on the day of a dismissal.
- Some long lists that the script prints were left out: `tame`, `bodies`, `complaintCauses`, `staff`, `bodyEnds`, `jobs`, and `shift`.
