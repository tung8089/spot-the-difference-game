[![make.fun · best-spot-the-difference-game-20261215-0400](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/tung8089/spot-the-difference-game/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/tung8089/spot-the-difference-game/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)

# The Twin Atlas

A spot-the-difference hunt through a hand-drawn atlas of twin pictures.
Every page shows two near-identical scenes side by side; somewhere between
them, small things have changed — a cat slipped away, a lantern turned
jade, a telescope swung to a new star. Find them all before the clock runs
out.

**Six pages, fifty-three differences, rising difficulty:**

| Page | Scene | Differences | Clock |
| --- | --- | ---: | ---: |
| I | Harbor at Dawn | 6 | 1:50 |
| II | The Night Market | 7 | 2:00 |
| III | Alpine Observatory | 9 | 2:10 |
| IV | The Coral Reef | 10 | 2:20 |
| V | The Clockwork Garden | 10 | 2:30 |
| VI | Festival of the Floating City | 11 | 2:45 |

Every scene is painted procedurally on a canvas — no image assets, no
libraries — and every sound is synthesised with WebAudio: a find-chime that
climbs with your streak, a wrong-tap thud, last-seconds ticks and fanfares.
Both twins are rendered from the same seeded scatter, so they are identical
everywhere except at the registered differences.

## How the hunt works

- Click or tap **either** picture. A numbered mint ring marks the find on
  both twins, and the big counter drops: *4 TO GO*.
- Each find pays **+100**, plus **+25** for every step of your streak.
  Leftover seconds pay **+5** each when a page clears.
- A wrong tap costs **50 points, 5 seconds and one of your 3 hearts**.
  Lose all three hearts — or run out of time — and the page closes,
  revealing the differences you missed in dashed red.
- **3 hints** per page ring a hiding difference in pulsing gold, for
  −75 points each.
- Clearing a page earns **1–3 stars** and unlocks the next. Finish all six
  pages to earn your grade, from *Apprentice of Twins* to
  *Grand Cartographer of Twins*. Best scores persist in `localStorage`.

## Run it

Requires Node.js 22.18 or later (only for the local server; the game itself
is static files under `game/` and plays offline in a desktop browser).

```sh
node serve.ts
# open http://localhost:8080
```

`main.ts` is the make.fun hand-in program: it copies `game/` and
`screenshots/` to `MAKEFUN_OUTPUT_DIR` (or `/output`) and writes
`dossier.json` with the kit's `buildDossier`.

## Controls

| Input | Action |
| --- | --- |
| Mouse click / touch tap | Mark a difference in either picture |
| Arrow keys or WASD | Move the gold keyboard reticle (crosses between twins) |
| Enter or Space | Mark the spot under the reticle |
| H | Spend a hint |
| P or Esc | Pause / resume |
| M | Mute / unmute |

## Layout

- `game/` — the playable game: `index.html`, `styles.css`, and `src/`
  split one job per file (config, seeded random, audio, art primitives,
  one painter + difference registry per scene, scenes, rules, render,
  input, screenshot staging, boot).
- `screenshots/` — four real renders of the game (see `shots.json`).
- `main.ts`, `serve.ts` — hand-in program and local static server.
- `vendor/makefun-game.ts` — the make.fun kit library, unchanged.

## License

MIT — see [LICENSE](LICENSE).
