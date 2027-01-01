// Works out how other rules for confidence would have changed saved games, for
// docs/design/rest-of-the-year.md, section 5. It adds up each game's saved changes of
// confidence again. What lower confidence does to money, inspections, and everything
// after that is left out.
//
//   node tools/replay-confidence.mjs results/rest-of-the-year-2027-01-01.jsonl
import { readFileSync } from 'node:fs';

const games = readFileSync(process.argv[2], 'utf8')
    .trim()
    .split('\n')
    .map(line => JSON.parse(line))
    .filter(({ trial, plan }) => !trial && plan !== 'nothing'),
  SEASONAL = ['a season of filled bowls', 'a season without complaints'],
  // what happens at the end of a day is dated the day after
  seasonBefore = day => Math.floor((day - 2) / 14);

const rules = {
  'as now': {},
  'half above 80': {
    gain: (now, amount) => {
      const full = Math.max(0, Math.min(amount, 80 - now));
      return full + (amount - full) / 2;
    },
  },
  'half above 60 fades': { newSeason: now => (now > 60 ? 60 + (now - 60) / 2 : now) },
  'shrinking bonuses': {
    gain: (now, amount, reason, day) =>
      SEASONAL.includes(reason) ? amount * [1, 0.75, 0.5, 0.25][seasonBefore(day)] : amount,
  },
};
function replay({ changes }, { gain = (now, amount) => amount, newSeason = now => now }) {
  let now = 50;
  for (let day = 1; day <= 57; day++) {
    if ([15, 29, 43].includes(day)) now = newSeason(now);
    for (const [on, amount, reason] of changes) {
      if (on !== day) continue;
      now = Math.max(
        0,
        Math.min(100, now + (amount > 0 ? gain(now, amount, reason, day) : amount)),
      );
      if (!now) return 0;
    }
  }
  return now;
}
for (const plan of new Set(games.map(({ plan }) => plan)))
  for (const [name, rule] of Object.entries(rules)) {
    const ends = games.filter(game => game.plan === plan).map(game => replay(game, rule)),
      mean = ends.reduce((sum, end) => sum + end, 0) / ends.length;
    console.log(plan.padEnd(10), name.padEnd(20), mean.toFixed(0), ends.map(Math.round).join(' '));
  }
