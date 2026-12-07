# Gull Rock: The Last Light

[![make.fun · best-point-and-click-game-20261206-2000](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/gongjue1/makefun-best-point-and-click-game-20261206/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/gongjue1/makefun-best-point-and-click-game-20261206/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)

**Gull Rock: The Last Light** is an original one-scene point and click
adventure for desktop browsers, built for the make.fun bounty “Make the best
point and click game” (best-point-and-click-game-20261206-2000, $100 prize
pool, fifty paid places).

You are **Wren**, apprentice to old keeper **Marlow**, in a lighthouse
cottage on a storm night. The lamp is dark, the oil ran dry, and the ships
are coming in blind. Look at the lamp, ask Marlow what happened, take his
brass key, unlock the cellar chest for the spare oil, fetch the matches from
the mantel — and light the lamp before the storm peaks. Marlow remembers
everything you do: what he says depends on what you have already seen,
taken and lit. One puzzle chain, told by the story, not by combining
everything with everything.

## Play

```sh
node serve.ts
```

Then open http://localhost:8080 in desktop Chrome. The game is plain static
files under `game/` with no build step and no network request.

- **Click a glowing spot** — Wren walks there and uses it at once
- **Click the floor** — walk there
- **Click an inventory object** — hold it up and read what it is
- **Click a dialogue line** — continue the conversation

## Hand in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

That copies `game/` and `screenshots/` to `out/` and writes `out/dossier.json`
with the vendored make.fun library (`vendor/makefun-game.ts`, unchanged from
the kit).

## Layout

- `game/index.html`, `game/style.css` — the page
- `game/src/config.js` — tuning constants, palette and hotspot geometry
- `game/src/random.js` — seeded random generator
- `game/src/world.js` — state, flags and the puzzle chain's rules
- `game/src/dialogue.js` — every spoken line, and Marlow's memory
- `game/src/input.js` — mouse: hover verbs, click-to-walk, inventory clicks
- `game/src/audio.js` — soft WebAudio blips
- `game/src/render.js` — the painted cottage, the characters, HUD and ending
- `game/src/shots.js` — deterministic screenshot scenes (`?shot=mid|talk|pour|end`)
- `game/src/main.js` — entry point
- `screenshots/` — four real renders of the game's own code

## License

MIT — see `LICENSE`.
