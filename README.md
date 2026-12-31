# Clowder City

Clowder City is a browser game about a street of feral cats. (A clowder is a group of cats.) You direct a small nonprofit that
looks after them under an agreement with the city. The person who fed the cats has just left, and the bowls are empty.

**[Play Clowder City](https://choyun1.github.io/clowder-city/)** in a desktop browser. There is nothing to install. The page
updates itself after each change to `main` that passes the checks.

## How the game works

A game lasts one year, which is 56 game days. That takes about 85 minutes at the speed the game starts at, and 7 minutes at the
fastest, not counting pauses. In that year you can do the following:

- hire staff, and set their hours and the order of their jobs,
- buy food, and guard it from raccoons and other animals that steal it at night,
- have cats trapped, neutered, and returned to the street,
- talk to neighbors who are annoyed by the cats, and move bowls away from them,
- have staff clean up, and hold adoption days to find homes for cats, and
- raise money, or borrow it.

Your score is the city's confidence in you, from 0 to 100. It falls when, for example, the bowls stay empty or a neighbor
complains, and it rises when cats are neutered or find homes. The game ends early if confidence reaches 0, if the nonprofit
goes bankrupt, or if no cats are left.

Each cat has a name, a personality, and a story made of what somebody saw it do. The game does not tell you a cat's personality.
You learn it by watching.

Each game takes place on a street chosen by a number called the seed. The same seed gives the same street, cats, and job
applicants, so you can play a street again.

## What is finished

The game is an early version. It can be played from start to end, but trips to the vet that you pay for, unexpected events, a
last warning from the city, and a review at the end of the year are planned and not built. The
[list of issues](https://github.com/choyun1/clowder-city/issues) has these plans and the known problems.

The cats come from [cat-colony-sim](https://github.com/choyun1/cat-colony-sim), a simulator of a feral cat colony. The game's
own prices, lengths of time, and scores are mostly guesses that will change as it is played, so the game should not be read as
advice on running a real cat program.

The game, its tests, and its notes are made with help from an AI assistant, Claude. Cho decides the design, and reviews and
merges every change.

## What each folder holds

| Folder | Contents |
|---|---|
| `docs/` | The design notes, and the handoff from the simulator project |
| `src/` | The source code of the game |
| `dist/` | The page that `npm run build` makes from `src/`. It is not kept in the repository |
| `vendor/cat-colony-sim/` | A copy of the simulator at the commit named in its `VERSION.json`. It is not edited here |
| `tests/` | The automatic tests of the rules and the colony |
| `tools/` | The build script, and the scripts that play the game for the design notes |
| `results/` | The output of those scripts, with the commit that made each file |

In `src/`, `program.js` holds the rules about time, money, and confidence, and `messages.js` holds the sentences about the
colony. Only `colony.js` uses the simulator's rules and state. `main.js` handles the page and uses the simulator's drawing code.

## Working on the code

The coding standards are in [AGENTS.md](AGENTS.md), and the design starts with
[the first design note](docs/design/first-playable-version.md). The commands below need Node.js; GitHub uses version 22. They
install the tools, build the page, and check it. GitHub runs the same checks on every pull request. The last command is only for
updating the copy of the simulator.

```
npm ci
npm run build                     # writes dist/clowder-city.html
npm run format:check              # checks the code style with Prettier
npm run types:check               # checks types in files that start with // @ts-check
npm test                          # runs the automatic tests, in one to two minutes
npm run smoke                     # plays the page in Chromium
node tools/copy-simulator.mjs <cat-colony-sim folder> <commit>   # updates the simulator copy
```
