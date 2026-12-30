// Applies the proposed city confidence rules to the saved opening runs, to see
// whether neglect loses and decent care does not. A paper calculation: nothing
// here feeds back into the colony. Used for docs/design/first-playable-version.md.
//
//   node tools/confidence-check.mjs results/opening-check-2026-12-29.jsonl
//
// Two simplifications: a cat counts as healthy if it is not thin (sickness was
// not recorded), and health on a report day stands for the days since the last.
import { readFileSync } from 'node:fs';

const START = 60, COMPLAINT = -5, REMOVED = -4, STARVED = -2, LEFT_HUNGRY = -1;
const healthPerDay = share => (share >= 0.8 ? 0.5 : share >= 0.6 ? -0.5 : -2);

for (const line of readFileSync(process.argv[2], 'utf8').trim().split('\n')) {
  const run = JSON.parse(line);
  let confidence = START, lastDay = 0;
  for (const { day, cats, thin } of run.days) {
    confidence = Math.min(100, confidence + healthPerDay(1 - thin / Math.max(1, cats)) * (day - lastDay));
    lastDay = day;
  }
  confidence += COMPLAINT * run.complaints + REMOVED * run.removed + STARVED * run.starved + LEFT_HUNGRY * run.left;
  const { recruit, life, neuter, trapDays, tolerance, seed, complaints, removed } = run;
  console.log(`recruit=${recruit} life=${life} neuter=${neuter} trapDays=${trapDays} tolerance=${tolerance} seed=${seed}: complaints ${complaints}, removed ${removed}, confidence ${Math.max(0, Math.round(confidence))}`);
}
