# EMBERFROST II — Survive the White Night

[![make.fun](https://make.fun/badge/best-survival-game-20261130-2200.svg)](https://make.fun/bounty/best-survival-game-20261130-2200)
[![rank](https://make.fun/badge/best-survival-game-20261130-2200/top234/best-survival-game-20261130-2200-entry-v4/rank.svg)](https://make.fun/bounty/best-survival-game-20261130-2200/leaderboard)
[![reward](https://make.fun/badge/best-survival-game-20261130-2200/top234/best-survival-game-20261130-2200-entry-v4/reward.svg)](https://make.fun/bounty/best-survival-game-20261130-2200)


A complete original 2D survival game for the make.fun competition
**"Make the best survival game"** (`best-survival-game-20261130-2200`).

You are the keeper of a lighthouse on a snowy island in the far north.
Keep its beacon burning, chop pine wood, gather berries, build campfires —
and drive off the white bears that hunt under the aurora for three nights.
Survive until the dawn of Day 4 and you live. If your health reaches zero,
the white night claims you.

## How to play

Open `game/index.html` in a desktop browser (or run `node serve.ts` and open
http://localhost:8080). No network, no build step, no install.

| Key | Action |
| --- | --- |
| WASD / Arrow keys | Move (the big hero in the orange parka) |
| SPACE | Swing the axe — chop pines (3 hits = 4 wood) or hit a bear |
| E | Gather berries from a bush / feed the lighthouse beacon (5 wood) |
| B | Build a campfire (5 wood) — stand near fire to warm up |
| Q | Eat a berry (+25 hunger, +5 health) |
| ENTER | Start / play again |
| Mouse click | Start / play again |

## Survival systems

- **Health / Warmth / Hunger** — three big bars on the HUD. Warmth drains
  faster at night and in an aurora storm; fire and the lighthouse restore it.
  Hunger drains steadily; at zero you starve. Eat berries to recover.
- **Day & night** — each day has daylight for gathering, then a night when
  white bears spawn and hunt you. The sky, the aurora and the lighthouse
  beam all change with the hour.
- **Beacon fuel** — the lighthouse fire burns down. Feed it wood (E nearby)
  or the night gets darker, colder, and the bears come in greater numbers.
- **Crafting from gathering** — wood you chop becomes campfires; berries you
  pick become food. Every resource is a choice: burn wood for warmth now,
  or save it to feed the beacon?
- **Win / lose** — survive 3 nights to see the dawn (win screen with your
  stats); reach 0 health and the night wins (lose screen).

## Screenshots

1. `1-menu.jpg` — title screen
2. `2-play.jpg` — daytime gathering by the lighthouse
3. `3-bear.jpg` — night aurora storm, fighting a white bear
4. `4-end.jpg` — the dawn victory screen

All four are real renders of this game's own code, taken with Playwright.

## Layout

- `main.ts` — entry program: copies `game/` + `screenshots/` to `/output`
  and writes `dossier.json` with `vendor/makefun-game.ts`
- `game/index.html` — the page
- `game/src/config.js` — tuning constants
- `game/src/input.js` — keyboard / mouse input
- `game/src/world.js` — island, trees, bushes, rocks, campfires, beacon, snow
- `game/src/entities.js` — player, bears, axe, gathering, meters
- `game/src/render.js` — canvas drawing: world, hero, bear, weather
- `game/src/hud.js` — HUD bars, prompts, inventory, menu, end screens
- `game/src/shots.js` — deterministic screenshot staging (`?shot=`)
- `game/src/main.js` — game loop, state machine, day-night clock

## License

MIT — see `LICENSE`.
