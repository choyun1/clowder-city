# Free bowls against bought bowls

Each line is one year of the game, played by `tools/play-check.mjs <seed> <plan>` on seeds 1002 to 1013. It was used for `docs/design/buying-bowls.md`.

- `"rule": "free bowls"` is the game as it was at commit `dd5c924`, with the plan `2+tma`. Its `bowls` is the most bowls there were on any day, which a temporary change to the script recorded.
- `"rule": "bought bowls"` is the game in the pull request that added this file, where no bowl appears by itself. The plan `2+tma` buys none. The plan `2+tmab` buys two on day 2. Its `bowls` is the number at the end.

After these games, the words in the window and the guide changed, and a bowl could no longer be moved to within 50 px of another. The script keeps bowls 100 px apart, so this should not affect it. Seed 1002 with `2+tmab` was played again afterwards and gave the same line.

Not repeated.
