# A workday for the player, in trial games

Written 2027-01-01 for `docs/design/your-workday.md`.

- **Code:** commit `3655dab` with `your-workday-2027-01-01.patch` applied. The patch is for trials only. It is not meant for the game.
- **Scripts:** `node tools/play-check.mjs <seed> <plan> 0b 0 <mode> <days>`, with these settings in the environment: `FEED=<feedHours> FADE=<fade>`. `"trial":"first10days"` ran for 10 days, the others for 56. For `"traps"` it is `node tools/your-traps.mjs <seed> <mode> <from>`.
- **`"year"`** is the trial that the note's tables use. Its `short` games also had `FUND=72 ADOPT=48 PLAN=day`, so that long tasks take as long as in the game now.
- **`"yearFirstRules"`** came first and needs `FIRST=1`. A review then found two faults, which `"year"` corrects: in the game as it is, the script never stopped a plan or a check on cats when the bowls needed it, and any moment of work kept a long task from fading. Its `short` games had fundraisers of 30 hours. The games without staff in the game as it is (`0y+mahv`, `now`) were not played again, because neither fault touches them. Seed 1001 was, and it was the same.
- **Lines:** 256. There are 112 games of 10 days (7 ways on seeds 1001 to 1016), 88 years with the first rules (11 ways on seeds 1001 to 1008), 48 years with the later ones (6 ways on the same seeds), and 8 games of 6 days with traps (2 ways on seeds 1001 to 1004).
- **`mode`:** `now` is the game as it is. `day` is a workday from 8 am to 6 pm. `short` is the same short tasks at any hour.
- **`feedHours`:** the least time that filling the bowls takes. At 0 it ends when the player is back home.
- **`fade`:** hours of work that a fundraiser or an adoption day loses for each day it is left alone, after the first 24 hours.
- **`plan`:** the letters are explained in `tools/play-check.mjs`. New here: `y` keeps the player busy whenever there is something to do, `i1` to `i3` hold that many interviews before hiring, `z` fills the bowls on day 1 before any interview, and `o` stops after the opening.
- **`done`, `spent`, and `daily`:** the tasks finished, the hours spent on each, and the cats, confidence, and thin cats at the end of each day. `interviewed` counts interviews begun.
- **Left out** to keep the file small: the lists of dead cats and the causes of complaints.
- **Repeated:** 3 of the first 200 games right after they were played, and then, with the final patch, 2 of `yearFirstRules` and 2 of `year`. All were the same.
