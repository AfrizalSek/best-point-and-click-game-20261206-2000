[![make.fun · best-point-and-click-game-20261206-2000](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/AfrizalSek/best-point-and-click-game-20261206-2000/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/AfrizalSek/best-point-and-click-game-20261206-2000/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)

# Warung Kopi Senja — Point and Click

A single-scene point-and-click adventure set in a small Javanese coffee stall at dusk.
The vendor Pak Darman has lost the recipe for the legendary coffee — and the drawer
that holds it is locked. Brew a coffee, earn his trust, and find the recipe.

Entry for the [Make the best point and click game](https://make.fun/bounty/best-point-and-click-game-20261206-2000)
bounty on make.fun ($100, 50 paid places).

## How to play

- **Click / tap a hotspot** — the kettle, Pak Darman, or the drawer. Hotspots glow gold
  and carry a label, so they are easy to find.
- **Pick up an item** by tapping it in the inventory strip (bottom right), then tap a
  hotspot to use it there. Tap it again to put it down.
- **The chain:** take coffee from the kettle → hand it to Pak Darman → he remembers
  the favour and gives you the drawer key → unlock the drawer → the recipe is yours.
- **Bonus:** sweeten the coffee first — tap the palm sugar, then the kettle.
- Works with mouse and touch, portrait and landscape. `Esc` puts an item down,
  `R` restarts.

## Run it

```sh
node serve.ts
# open http://localhost:8080
```

The game is plain static files under `game/` — no build step, no network request.
The scene is a single generated image (`game/assets/scene.jpg`); UI icons and
overlays are drawn in code. Screenshots live in `screenshots/` (the first by name is the
cover); they are real renders of the game's own code, staged with `?shot=start|brew|gift|end`.

## Files

- `game/index.html` — the page; `game/src/` — the game, one task per file
  (`config`, `dialog` lines in `config`, `inventory`, `world`, `input`, `render`,
  `shots`, `main`).
- `main.ts` — the entrypoint: copies `game/` and `screenshots/` to `/output` and
  writes `/output/dossier.json` with `buildDossier` from `vendor/makefun-game.ts`.
- `vendor/makefun-game.ts` — the kit's copy, unmodified.

## License

MIT — see `LICENSE`.
