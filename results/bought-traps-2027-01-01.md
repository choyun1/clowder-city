# Free traps against bought traps, and a map full of traps

Each line is one year of the game, played by `tools/play-check.mjs <seed> <plan>`. It was used for "Buying traps" in `docs/design/traps-and-neighbors.md`.

- `"rule": "3 traps at the start"` is the game at commit `ae1f66d`, with the plan `2+tmab` on seeds 1002 to 1013. It uses 3 traps.
- `"rule": "bought traps"` is the game in the pull request that added this file, where a trap costs $90. On the same seeds, `2+tmab` buys 3 traps and `2+mab` buys none.
- `3+ymab` and `3+zmab`, on seeds 1002 to 1009, start with $1,000,000 and three people, two of whom trap all year. The first has 3 traps by the bowls. The second has 30 in rows over the whole map, less the 3 to 9 that would stand in the water, on the road, or in a building.

`emptyNews` is how often the news said that one trap had stayed empty. After these games, that news was put together into one message a day for players with more than 3 traps, and the layout of the window changed. Neither affects the cats or the money.

Not repeated.
