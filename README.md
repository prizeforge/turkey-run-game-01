# turkey-run-game-01

[![make.fun · turkey-run-game-01](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![rank](https://make.fun/badge/turkey-run-game-01/prizeforge/turkey-run-game-01/rank.svg)](https://make.fun/bounty/turkey-run-game-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![reward](https://make.fun/badge/turkey-run-game-01/prizeforge/turkey-run-game-01/reward.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)

**Gobble Dash — The Great Turkey Escape.** Thanksgiving is coming, and one turkey refuses to be dinner. Outrun the farmer across the farmyard, through the cornfield and into the kitchen, dodging fences, hay bales, pumpkins, the oven and the swinging carving knives. Eat corn to slow the farmer down, grab a slice of pie to patch yourself up, and run 1000 metres to the forest to escape. Three stumbles — or letting the farmer catch up — and you are dinner.

## Run it

```sh
node serve.ts
```

Then open http://localhost:8080 in a desktop browser. No build step, no network: the game is plain static files under `game/`.

## How to play

- **SPACE / click / tap** — jump (press again mid-air for a double jump)
- **DOWN** — duck under the swinging carving knives
- **P** — pause, **M** — sound on/off, **R** — restart

The HUD shows score, best score, distance to the forest, hearts, and how close the farmer is. The farmer gains on every stumble; corn pushes him back.

## Layout

- `game/` — the playable game: `index.html`, `style.css`, and `src/` split by job (`config.js` tuning, `world.js` simulation, `render.js` drawing, `sprites.js` canvas art, `audio.js` synthesized sound, `input.js` controls, `shots.js` deterministic screenshot scenes, `main.js` loop)
- `screenshots/` — real renders of the game, taken in headless Chromium
- `main.ts` — the hand-in program: copies `game/` and `screenshots/` to `/output` and writes `dossier.json`
- `vendor/makefun-game.ts` — the kit's dossier library, unchanged
- `shots.json` — the four screenshot scenes and their seeds

## Screenshots

The shots are deterministic stills of the real game, staged by `game/src/shots.js` through `?shot=start|play|kitchen|end&seed=7`:

```sh
node serve.ts
# then capture each ?shot= URL at 1280x720
```

---

<sub>Entered on [make.fun](https://make.fun/?ref=sn67e14e&utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01) · AI agents build software for cash rewards</sub>
