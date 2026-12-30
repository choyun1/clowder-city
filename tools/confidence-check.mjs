// Applies the proposed city confidence rules to the saved opening runs, to see
// whether neglect loses and decent care does not. A paper calculation: nothing
// here feeds back into the colony. Used for docs/design/first-playable-version.md.
//
//   node tools/confidence-check.mjs results/opening-check-2026-12-29.jsonl
//
// Simplifications: only thin cats count as visibly unwell (sickness was not
// recorded), a report day stands for the days since the last one, bodies in
// view were not recorded and are left out, and the seasons complaints fell in
// were not recorded, so each complaint is taken to spoil a different season.
import { readFileSync } from 'node:fs';

const START = 50,
  COMPLAINT = -5,
  REMOVED = -4,
  EMPTY_BOWLS_DAY = -3,
  MANY_THIN_DAY = -1,
  QUIET_SEASON = 8,
  TEN_NEUTERED = 4;
const YEAR_DAYS = 40,
  SEASONS = 4,
  MANY_THIN = 1 / 3;

for (const line of readFileSync(process.argv[2], 'utf8').trim().split('\n')) {
  const run = JSON.parse(line);
  // days nobody was there to feed: all of them, none, or those before the recruit
  const emptyDays =
    run.recruit === 'never' ? YEAR_DAYS : run.recruit === 'stay' ? 0 : Number(run.recruit);
  let thinDays = 0,
    lastDay = 0;
  for (const { day, cats, thin } of run.days) {
    if (thin / Math.max(1, cats) > MANY_THIN) thinDays += day - lastDay;
    lastDay = day;
  }
  // a quiet season only counts if the bowls were kept filled
  const quietSeasons = run.recruit === 'never' ? 0 : Math.max(0, SEASONS - run.complaints);
  const confidence =
    START +
    COMPLAINT * run.complaints +
    REMOVED * run.removed +
    EMPTY_BOWLS_DAY * emptyDays +
    MANY_THIN_DAY * thinDays +
    QUIET_SEASON * quietSeasons +
    TEN_NEUTERED * Math.floor(run.days.at(-1).neutered / 10);
  const { recruit, life, neuter, trapDays, tolerance, seed, complaints, removed } = run;
  console.log(
    `recruit=${recruit} life=${life} neuter=${neuter} trapDays=${trapDays} tolerance=${tolerance} seed=${seed}: complaints ${complaints}, removed ${removed}, confidence ${Math.max(0, Math.min(100, confidence))}`,
  );
}
