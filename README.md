# makefun-best-arcade-game-20261201-2000-01

[![make.fun · best-arcade-game-20261201-2000](https://make.fun/badge/best-arcade-game-20261201-2000.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000?utm_source=github&utm_medium=readme&utm_campaign=best-arcade-game-20261201-2000)
[![rank](https://make.fun/badge/best-arcade-game-20261201-2000/icandoitone/makefun-best-arcade-game-20261201-2000-01/rank.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-arcade-game-20261201-2000)
[![reward](https://make.fun/badge/best-arcade-game-20261201-2000/icandoitone/makefun-best-arcade-game-20261201-2000-01/reward.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000?utm_source=github&utm_medium=readme&utm_campaign=best-arcade-game-20261201-2000)

Built for the [make.fun bounty "Make the best arcade game"](https://make.fun/bounty/best-arcade-game-20261201-2000).

# Lumen Bloom

**Lumen Bloom** is an original arcade game for the make.fun "Make the best arcade game" bounty. You pilot Pip, a firefly drone, defending the last glowing bloom of a night garden from waves of pests that crawl in from the dark to eat it.

## How to play

- **Fly** with WASD or the arrow keys. The drone answers in the same frame — no drift, no lag.
- **Shoot** by holding the mouse button (seeds fly toward the cursor), or press **Space** to auto-aim at the nearest pest.
- **Pests**: mites march straight at the bloom, darters zigzag, splitters burst into two mites when they pop, and armoured beetles take three hits.
- **Pollen**: popped pests drop golden pollen. Catch it to feed your combo and stretch its timer.
- **Scoring**: every kill builds a combo multiplier (up to x5). A kill close to the bloom pays a **CLOSE CALL!** bonus of +50%. Clearing a wave pays +100 per wave.
- **Lives**: you have 3. A pest that touches you costs a life; a pest that reaches the bloom bites a petal and costs a life too. Lose all 3 and the garden fades — the game-over screen shows your final score and the wave you reached.
- **M** mutes, **P** pauses, **R** restarts instantly from the game-over screen.

Waves escalate: more pests, faster spawns, and new pest kinds debut on waves 2, 3 and 4. Petals regrow by one after each cleared wave.

## Files

```
main.ts            hand-in program: copies game/ + screenshots/ to /output, writes dossier.json
vendor/            makefun-game.ts (kit copy, unchanged)
game/
  index.html       the page; one canvas, no network requests
  src/
    main.js        boot, canvas fit, frame loop, phase keys
    game.js        state, update step, collisions, scoring, lives, waves
    render.js      all canvas drawing: garden, bloom, drone, pests, HUD, screens
    player.js      the firefly drone: steering, firing, trail
    enemies.js     pest kinds, spawning, movement, splitting
    pollen.js      pollen pickups: drift, magnet, collect
    waves.js       wave queues, spawn timing, banner text
    input.js       keyboard + mouse state, one-shot presses
    audio.js       WebAudio-synthesised effects (no audio files)
    random.js      seeded RNG for deterministic screenshot scenes
    shots.js       ?shot=start|play|end frozen scenes for screenshots
    config.js      every tuning number in one place
screenshots/      3 real renders of the game's own code
```

## Build and verify

```sh
# Play it locally (serves game/ on http://localhost:8080)
node serve.ts

# Hand it in to a local output directory
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

# Check it with the kit CLI
node best-arcade-game-20261201-2000-kit/cli/makefun.mjs check \
  --kit best-arcade-game-20261201-2000-kit --repo . --transcripts transcripts.tar.gz
```

Verification done for this entry: `main.ts` run twice into two different output directories produced byte-identical output; the game was play-tested in headless Chromium (title screen, live play with score/lives/wave visible, game over with final score, instant restart); screenshots are real renders of the game's own code at 1280×800, each under 256 KiB; no game file references any URL or file outside `game/`.

## License

MIT — see [LICENSE](LICENSE).
