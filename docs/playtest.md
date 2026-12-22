# THREAT//MATRIX · Harbor campaign playtest

[Open the standalone campaign](../First%20Response.html) in a modern browser. Tap the vault to begin the map theme, **Port of Light**, and tap again to skip the animation. Choose the two-move tutorial or jump straight into First Response. The lesson uses two live moves to repair two relays. Skip at any time to keep playing. Open the campaign map from pause or results. Completed missions can be replayed.

![Harbor map](map-1366.png)

| Level | Moves | Track | Objective |
|---|---|---|---|
| First Response | 18 | Harbor Signal | Restore six orange relays. |
| Tidal Link | 22 | Below the Swell | Drop three capsules to the glowing ports by matching beneath them. |
| Prism Array | 19 | Glass Meridian | Create four specials using long lines or intersecting matches. Cascades count. |
| Signal Drift | 20 | Midnight Cipher | Break five armored vaults. Adjacent clears or direct hits remove one armor layer per wave. |
| Beacon Core | 23 | Solar Override | Remove 14 infection layers. Match over double outlines twice. |

![New missions](worlds.png)

[Portrait comparison](worlds-mobile.png) · [Illustration records](../assets-source/worlds/manifest.json) · [Additional scores](../src/themes.js)

Best ratings unlock the route and are stored alongside audio preferences in local browser storage when available. Existing ratings from the relay-only campaign carry over. Use the same file location and browser profile to retain progress. Mid-level moves are session-only. No server or account is needed.

Run `node scripts/worlds.cjs` to regenerate the new WebPs from retained artwork. Run `node scripts/build.cjs` to package the game. Run `node --test tests/worlds.cjs` for objective checks and `node tests/portrait.cjs` for a touch smoke test on each new board. Default boards have verified solutions without boosters. Randomized boards are checked for legal moves, with no guaranteed win.

Run `node tests/campaign.cjs` with Playwright and Chrome available to check launch, tutorial, skips, five wins, unlock persistence and reduced motion. [Map and vault assets](../assets-source/launch/manifest.json) use original generated art. Rebuild with `node scripts/launch.cjs` using Sharp, then `node scripts/build.cjs`.

## Music

First Response features **Harbor Signal**, an original 32-bar electronic score in E minor at 100 BPM. The first interaction starts the music. [Pause](music-settings.png) to switch music off, balance it against effects, or mute everything. Resume to hear changes. The mission ending fades the music for the result cue.

The [score](../src/score.js) is keyed by mission ID, independently of board seed. Give each new mission its own authored entry and select it with the main element's data-level attribute. The [Web Audio synthesizer](../src/music.js) generates bass, dual detuned pads, glass lead, arpeggios, percussion and filtered echoes without external samples. Run `node tests/music.cjs` to check the offline file and loop boundary. Run `node scripts/render-music.cjs` to export a normalized 32 kHz stereo WAV with a four-second tail for separate listening. The game does not load the WAV.

![Gameplay](mission.png)

## Rules

In First Response, restore the six orange relay frames in 18 swaps. Match three or more identical pieces across a frame to reconnect it. Turquoise borders mark restored positions. Drag one space or pick two neighboring tiles. Keyboard players can tab to the board, use arrows and Enter, and press Escape to cancel or pause. Invalid swaps return without spending a move.

Four creates a directional playbook. A T or L produces an area blast and a straight five creates an agent. Match the small corner token to activate a colored special. Swap an agent with a piece to clear its type. Combine two specials for SOAR. Cascades increase points without spending moves. One star is guaranteed on victory. Earn two with three moves left or three with six left.

Use the magnet twice per attempt to remove a tile directly. Scan suggests up to three swaps. Automatic hints start after 6.5 idle seconds and can be disabled. Pause for volume, mute, reduced motion and instructions. Retry repeats the seed. New board changes the seed. The vault samples are reserved for later missions.

## Engineering and checks

The playtest uses browser-native JavaScript, DOM sprites, Web Animations and Web Audio. It reuses the approved responsive layout. No Phaser, runtime dependencies, CDN, remote scripts, analytics or installation step. The rules engine returns wave snapshots for presentation. The fixed mission uses seed 34. The art sources and provenance remain in the Phase 2 manifests.

- Run `node scripts/build.cjs` from the project root to rebuild the standalone file and the web edition with separate WebP assets. Only dist is intended for web hosting.
- Run `node --test tests/rules.cjs` for the six rules checks including 1,000 seeded starts, deterministic resolution, scoring, gravity, special combinations and a forced dead board.
- With Playwright and Chrome available, run `node tests/play.cjs` for offline desktop and touch smoke tests. The automation plays complete win and loss paths with reduced motion, and separately checks animated swaps, magnet, scan, pause, retry and new board. The browser test captures [portrait](mission-phone.png), [a special](mission-special.png), [victory](mission-win.png) and [defeat](mission-loss.png).
- Chrome layout bounds were checked from 320 × 568 through 2560 × 1440. Headless animation callbacks are uncapped here. A short desktop sample cannot establish sustained 60 FPS. Physical phones, other browsers, speaker quality and player difficulty are still unverified.

See the [release guide](release.md) for GitHub Pages setup and privacy checks.
