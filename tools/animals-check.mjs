// Whether giving visits to regulars changes the street, and how many regulars
// there get to be. Each street runs for a year twice: as the simulator has it, and
// with dogs that keep their drive to chase cats (docs/design/other-animals.md).
// The player raises money when it runs low; one applicant is hired on the first day.
//
//   node tools/animals-check.mjs [first seed] [number of streets]
import * as colony from '../src/colony.js';
import { createStories } from '../src/stories.js';
import { createProgram } from '../src/program.js';
import { createAnimals } from '../src/animals.js';

const [first = 1001, count = 4] = process.argv.slice(2).map(Number);
for (let seed = first; seed < first + count; seed++)
  for (const regulars of [false, true]) {
    colony.startColony(seed);
    const stories = createStories(seed),
      program = createProgram(seed),
      animals = createAnimals(
        seed,
        program.neighbors.residents.map(({ name }) => name),
      ),
      chasing = new Map(),
      visits = {};
    program.hire(program.applicants[0]);
    let chases = 0;
    for (let step = 0; step < colony.YEAR_DAYS * colony.STEPS_PER_DAY; step++) {
      if (!program.task && program.money < 400) program.begin('fundraiser');
      program.step();
      const onlookers = program.onlookers();
      stories.look(onlookers);
      if (regulars) animals.look(onlookers, stories.encounters, stories.nameOf);
      for (const { body, kind } of colony.regularsAbout()) {
        if (!chasing.has(body)) visits[kind] = (visits[kind] ?? 0) + 1;
        const cat = colony.chasedBy(body);
        if (cat && cat !== chasing.get(body)) chases++;
        chasing.set(body, cat);
      }
    }
    const known = animals.known(),
      lives = stories.allLives();
    console.log(
      JSON.stringify({
        seed,
        regulars,
        visits,
        chases,
        cats: colony.livingCats().length,
        killedByDogs: lives.filter(({ ending }) => /by a dog/.test(ending ?? '')).length,
        ...(regulars && {
          known: known.map(
            ({ kind, name, days, story }) =>
              `${name} (${kind}): ${days.length} days, ${story.length} lines`,
          ),
        }),
      }),
    );
  }
