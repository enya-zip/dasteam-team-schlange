# TEAM ARCADE — 2026-11-01

15 new minigames plus the preserved Snake game at /classic.html. Solo browser game; medals, options and challenge record are stored on the current device. No fictional global leaderboard. The main public URL is unchanged.

Mechanics: crane timing, lane dodging, hold/release coffee pouring, forklift path and parking, circular screw rotation, labelled cable connections, card memory, three-lane rhythm timing, parcel sorting, sequence recall, inertial balance, paddle/brick physics, continuous welding trace, overlap stacking, delayed reaction signal.

Three difficulty settings. Challenge shuffles all 15 without repetition; starts with 3 lives, increases difficulty every 5 games and ends after 15 games or 3 losses. Instructions precede each round and do not consume the timer. Original Web Audio effects reused; music arrangement expands to 1536 eighth-note steps (192 seconds) with changing phrases and harmony.

## Verified

- 45 deterministic successful solutions: all 15 games at levels 1–3. Bounds, state immutability, terminal-state rejection, finite time limits and negative-path assertions passed in scripts/test-arcade.mjs.
- Existing Snake rule tests and JS syntax checks retained.
- Browser: all 15 actual game screens entered through the menu, rendered, paused and exited without JavaScript errors. Cover, menu, gallery, instructions and results inspected from screenshots.
- Layouts: 320x568, 390x844, 430x932, 844x390. Main menu actions fit each viewport.
- Real Chromium touch: coffee hold/release and four cable connections. Actual mouse drag: screw rotation and complete welding trace. Page scroll remains at zero.
- Browser memory win, result, restart, options and local medal persistence verified.
- Complete 15-round browser challenge played by a deterministic input bot with accelerated clock: all 15 won, no repetitions, progressive difficulty, cumulative score, final summary. This verifies progression, not human difficulty or delight.
- No local Bun / workerd dependencies installed. Full build and TypeScript check handled by the platform deployment.
