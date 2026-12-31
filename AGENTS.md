# AGENTS.md

Instructions for AI coding agents working in this repository. `CLAUDE.md`
points here. Read this file, then the design note
`docs/design/first-playable-version.md`, before touching anything.

The owner is **Cho** (Adrian Cho). They review and merge every change.

## 1. Standards

Cho's working rules for all projects are in a Claude skill called
`working-rules`. Load it at the start of every task if you have it. The code
style and the rules for commits, branches, and pull requests are also in
[cat-colony-sim's AGENTS.md](https://github.com/choyun1/cat-colony-sim/blob/main/AGENTS.md)
(sections 1, 4, 5, and 6). Where this file differs from either, this file wins.
In short:

- Answer questions first. Build only after an explicit go.
- Anything bigger than a fix starts as a design note in `docs/design/`. A note
  gets one adversarial review by a fresh agent before it goes to Cho.
- A bug or idea that is not done right away becomes a GitHub issue, with a label.
  Ask Cho before making a new label.
- Say what was checked and what was not. Say when a number is a guess.
- Use American spelling and the Oxford comma, readable names, and comments that
  give reasons in words. Public text is in plain, complete sentences.
- Commits are authored as Adrian Cho, with Claude as co-author.
- Work on a `claude/...` branch. Pull requests have **What**, **Checks**, and
  **Also**, and say that AI was used.

Rules there about golden traces, the 32-map test, `notes/`, the live site, and
publishing are about the simulator and do not apply here.

## 2. Rules for this repository

- **The simulator is a copy.** Never edit `vendor/`. Change cats' behavior in
  cat-colony-sim, then copy a new version in with `tools/copy-simulator.mjs`.
- **Only `src/colony.js` uses the simulator's rules and state.** `src/main.js`
  also uses its drawing files. Nothing else in `src/` imports from `vendor/`.
  The planning scripts in `tools/` may.
- **Every sentence about the colony is in `src/messages.js`.** The tone is
  neutral and gentle, as in "Biscuit has passed away."
- **The same seed and the same choices give the same game.** The seed decides the street, its cats, and who
  applies. `src/main.js` picks a new one for each game; nothing after that is left to chance. The game's random
  numbers are seeded and separate from the simulator's `SR()`. Never use
  `Math.random` in game code.
- **Cats' traits stay hidden.** The player learns them by watching.
- **Prices, lengths of time, and scores are guesses until played.** Mark them so.
- **Keep `src/main.js` easy to merge.** Most of the page is there, and many pull requests change it. Write longer HTML
  with `markup`, with each element on a line of its own. Keep the imports in the order of their file names. What a part of the
  page does in every frame is added to `whileDrawing` or `afterDrawing` beside its code, not to `frame()`.
- **Edit `src/`, never `dist/`.** `npm run build` writes `dist/`, and git ignores it. GitHub
  builds the page itself to check and publish it. If merging `main` reports a conflict in `dist/clowder-city.html`,
  settle it with `git rm --cached dist/clowder-city.html`.
- **A new file in `results/` gets its own note** beside it, with the same name and `.md`. Do not add rows to the table in
  `results/README.md`: pull requests that each add a row conflict.

## 3. Checks

Run these after the last edit. GitHub runs them on every pull request.

```
npm ci
npx prettier --write <the files you edited>
npm run build
npm run format:check
npm run types:check      # files that start with // @ts-check
npm test
npm run smoke            # plays the page in Chromium
```

Descriptions of the game's records, for the type checker, are in
`src/types.js`. `src/main.js`, which only handles the page, is not type
checked; cat-colony-sim leaves its page code out too.
