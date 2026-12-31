# Clowder City

Clowder City is a game in which you run a neighborhood's cat program. It is built on
[cat-colony-sim](https://github.com/choyun1/cat-colony-sim), a simulator of a feral cat colony.

To play, open <https://choyun1.github.io/clowder-city/> in a desktop browser. The page is updated after each merge to
`main`. The game is still being built, and three of its five planned steps are done. You can hire and direct staff, buy
food, trap and neuter cats, find homes for them, clean up, and talk to the neighbors. The city's confidence in you is the
score, and the game ends early if it runs out.

The game, its tests, and its notes are made with help from an AI assistant, Claude. Cho decides the design, and reviews and
merges every change.

## What each folder holds

| Folder | Contents |
|---|---|
| `docs/` | The design notes, and the handoff from the simulator project |
| `src/` | The source code of the game |
| `dist/` | The page that is built from `src/`. It is rebuilt after every change |
| `vendor/cat-colony-sim/` | A copy of the simulator at the commit named in its `VERSION.json`. It is not edited here |
| `tests/` | The automatic tests |
| `tools/` | The build script, and the scripts that play the game for the design notes |
| `results/` | The output of those scripts, with a list of the commit that made each file |

In `src/`, `program.js` holds the rules about time, money, and confidence, and `messages.js` holds the sentences about the
colony. Only `colony.js` uses the simulator's rules and state. `main.js` handles the page and uses the simulator's drawing code.

## Working on the code

The coding standards are in `AGENTS.md`. The commands below install the tools, build the page, and check it. GitHub runs the
same checks on every pull request. The last command is only for updating the copy of the simulator.

```
npm ci
npm run build                     # writes dist/clowder-city.html
npm run format:check              # checks the code style with Prettier
npm run types:check               # checks types in files that start with // @ts-check
npm test                          # runs the automatic tests, in about a minute
npm run smoke                     # plays the page in Chromium
node tools/copy-simulator.mjs <cat-colony-sim folder> <commit>   # updates the simulator copy
```
