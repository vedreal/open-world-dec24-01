# Lantern Vale: The Sunken Crown

[![make.fun bounty](https://make.fun/badge/best-open-world-game-20261224-0000.svg)](https://make.fun/c/best-open-world-game-20261224-0000)
[![rank](https://make.fun/badge/best-open-world-game-20261224-0000/vedreal/open-world-dec24-01/rank.svg)](https://make.fun/c/best-open-world-game-20261224-0000)
[![reward](https://make.fun/badge/best-open-world-game-20261224-0000/vedreal/open-world-dec24-01/reward.svg)](https://make.fun/c/best-open-world-game-20261224-0000)

An original open world adventure that plays offline in a desktop browser from
its own static files. Seven districts joined by roads, a river with two
bridges, a lake, harbour, market, pinewood hills, crystal quarry, mistfen and
the Sun Temple. Cross the vale on foot or by driving an ember cart, talk to
named townsfolk, fight mist sprites, light the temple braziers, defeat the
Umbra Warden and ring in the dawn across eight sequential quests.

## Play

Serve the `game/` folder with any static HTTP server and open `index.html`:

    python3 -m http.server --directory game

Controls: WASD/arrows move, Shift sprint, Space dash, E talk / enter and leave
carts / light braziers, mouse click or F swings the sword, Q drinks a potion,
M opens the world map, mouse wheel zooms, P pauses, N mutes. Progress
autosaves in the browser; the minimap and full map are drawn from the same
world data as the terrain.

## Layout

- `game/index.html` plus `game/src/` modules, one clear job each: world data,
  terrain render, actor render, HUD/minimap, missions, input, synthesized
  audio, save progress, and the main game loop.
- `screenshots/` holds four real renders of the game's own code.
- `main.ts` hands the entry in: it copies `game/` and `screenshots/` to
  `/output` and writes `dossier.json` via `vendor/makefun-game.ts`.
