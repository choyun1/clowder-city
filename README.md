# Clowder City

A game about running a neighborhood's cat program. It is built on
[cat-colony-sim](https://github.com/choyun1/cat-colony-sim), a simulator of a feral cat colony.

**To play:** open `dist/clowder-city.html` in a desktop browser. This is step 1 of 5: you can watch the
colony after its feeder leaves, change the speed, and read any cat's story. You cannot help the cats yet.

| Folder | What it holds |
|---|---|
| `docs/` | The handoff from the simulator project, and the design note |
| `src/` | The game. `colony.js` is the only file that touches the simulator; `messages.js` holds every sentence about the colony |
| `vendor/cat-colony-sim/` | A copy of the simulator at a fixed commit (`VERSION.json`). Never edit it by hand |
| `dist/` | The built page. Rebuild it after every change |
| `tests/`, `tools/` | Checks, the build, and the scripts behind the design note |

Coding standards are in `AGENTS.md`. GitHub runs the checks below on every pull request.

```
npm ci
npm run build                     # writes dist/clowder-city.html
npm run format:check              # Prettier
npm run types:check               # TypeScript, for files that start with // @ts-check
npm test                          # about 15 seconds
npm run smoke                     # plays the page in Chromium
node tools/copy-simulator.mjs <cat-colony-sim folder> <commit>   # updates the simulator copy
```
