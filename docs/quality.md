# Verification and release criteria

[Plan](plan.md) · Targets below are proposed. Only the [discovery checks](discovery.md) have run.

## Slice acceptance

| Layer | Tests | Evidence |
|---|---|---|
| Vitest rules | Edges, diagonal rejection, long lines, T/L/cross, parallel groups, special creation sites, all pair orders, clipped blasts and duplicate hits | Hand-built before and after boards with exact event, move, objective and score assertions |
| Seed sweeps | Generate 1,000 boards, sample legal turns, replay identical seeds and commands. Force dead boards, exhausted shuffle attempts and wave limit | Record failing seed and minimal command list. Assert unique IDs, legal stable starts, no holes, no free points and deterministic hashes |
| Session | Invalid swaps preserve random state. Restart mid-fall, pause during combo, resolve last-move win and failure, background tab and double tap | Compare renderer and state after every transition, verify one award and no stale input |
| Browser | Playwright mouse, keyboard and touch. Win and lose via deterministic fixtures. Retry, mute, resize, rotate, reduced motion and missing audio | Trace failed tests with local synthetic fixtures and capture end states |
| Later systems | Blocker damage, portal routing, booster cancellation and spending, map locks, ratings, tutorial skip, Quick Play, saves and reset | Round trips on reload, malformed data, unavailable storage and migration fixtures |
| Delivery | Frozen install, type check, lint, unit and integration tests, audit, production build, subpath smoke test and browser suite | Fail on missing assets, unexpected external requests or uncaught errors. Review advisories before merging |

Capture desktop at 2560 × 1440, 1920 × 1080, 1440 × 900 and 1366 × 768. Include 360 × 800, 390 × 844 and 844 × 390 plus a narrow 320 px check. Freeze the seed, clock and particles for screenshot comparisons. Inspect at 1× and high pixel density. Review a moving sequence separately for landing, overlap and sound timing. Test Chromium, Firefox and WebKit when installed. Emulation does not establish physical iOS or Android performance.

## Performance experiments

- Target 60 FPS on modern 60 Hz devices. Use 16.7 ms as the frame budget. Measure intervals with requestAnimationFrame and separately time rules, render submission and long tasks. Collect three 60-second runs per device after warm-up, including an agent chain and repeated restarts. Report median FPS, p95 and p99 frame intervals and frames above 33 ms. Investigate p95 above 20 ms or recurring stalls.
- Start with a 3 MiB compressed first-mission transfer budget. At 10 Mbps and 80 ms latency aim for first input within four seconds cold. Record bytes, decode and first interactive frame separately. Compare warm cache. Avoid preloading the campaign.
- Track texture allocations by decoded size. A 2048² RGBA atlas uses 16 MiB before mipmaps. Start below 64 MiB of active textures, cap device scale at 2× and pool effects. Verify memory stabilizes over 20 retries. If slow, first reduce particles, blur layers and background updates. Recheck before reducing piece resolution.
- Keep measurements local. Record browser, device class, viewport, refresh rate, build, seed, sample count and limitations. Never infer gameplay performance from a static asset render.

## Accessibility

Use shape, socket breaks and direction marks independently of color. Offer optional pattern cues. Target 4.5 to 1 contrast for body text and 3 to 1 for large text and meaningful control boundaries. Aim for 44 CSS px controls. Keep the board as large as possible on narrow screens and support tap pairs as an alternative to dragging. Use safe-area insets. Restrict scroll suppression to the board.

Provide visible focus, arrow navigation, Enter or Space to select and Escape to cancel or pause. Mirror the board in a semantic grid with roving focus, coordinate, type, special and relay labels. Announce a summary after each turn. Test focus restoration after dialogs and keyboard-only completion. Respect system reduced motion, provide an override, disable shake by default, avoid rapid flashes and keep feedback visible without sound. Support mute, master, music and effects controls. Start audio only after interaction.

## Security and privacy

Use no player accounts, analytics, advertising, remote scripts, paid services or personal identifiers. Render labels as text. Bound imported data sizes, reject malformed values and avoid dynamic code execution. Limit assets to local origins. Inspect the production network log and check for accidental development endpoints.

Pin tool versions, commit the dependency lockfile, review lifecycle scripts and licenses, pin Actions to reviewed commit hashes and grant CI only contents read access. Keep deploy privileges confined to an approved deployment job. Audit dependencies and document remediation or accepted residual risks. Never expose secrets to untrusted contributions.

Before release inspect tracked files, history, license attribution, workflow output, image metadata, source maps and built files for secrets or personal details. Record findings without reproducing sensitive values. Confirm visibility, attribution and explicit publication approval. No release audit or deployment has taken place.
