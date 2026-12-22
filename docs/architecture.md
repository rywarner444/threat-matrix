# Technical architecture

[Plan](plan.md) · Proposed implementation after approval

Use TypeScript in strict mode, Vite with relative asset paths, Phaser 3 for sprite batching and tweens, Web Audio for synthesis, and semantic HTML for focusable controls. Keep the expensive 3D work in build tools. A seven-square-wide board can then use one atlas across all ordinary pieces. Verify package compatibility, licenses, installability and bundle cost in a minimal build before committing to versions. Use pnpm with a frozen lockfile in CI. No server, login or runtime CDN.

## Ownership

| Boundary | Owns | Contract |
|---|---|---|
| src/core | Seeded random stream, board, run groups, special queue, gravity and move finder | Pure functions, no clock, browser or Phaser imports |
| src/levels | Validated versioned mission data and fixtures | Reject impossible coordinates, invalid counts and cyclic transport |
| src/game | Session state, commands, objective rules, pause, restart and outcome | One turn at a time. Emits ordered events for presentation |
| src/rendering and src/animation | Phaser scene, sprite pools, atlas pivots, camera, effects and timeline | Consume events by tile ID. Reconcile against final snapshot |
| src/ui and src/accessibility | Menus, HUD, keyboard grid, text summaries and settings | Dispatch the same commands as touch. Never calculate score |
| src/audio | Gesture unlock, voice limits, mix buses and cues | Consume presentation events. Silence cannot block play |
| src/campaign and src/storage | Unlocks, best results, preferences, validated migrations | Persist completed outcomes once. Storage failure leaves play available |
| scripts and assets-source | Recipes, renderers, content validation, packing and QA sheets | Only optimized assets go to public/assets |

## Example level input

```json
{
  "schema": 1,
  "id": "soc-01",
  "seed": 173,
  "width": 7,
  "height": 7,
  "types": ["firewall", "malware", "automation", "encryption", "intel", "ai"],
  "moves": 18,
  "relays": ["B2", "F2", "D3", "D5", "B6", "F6"],
  "goals": [{"kind": "restore", "count": 6}],
  "starMovesRemaining": [0, 3, 6]
}
```

The seed illustrates the schema. Select the actual opener by searching validated boards. Later schemas can add masks, directed transfers, blockers, score thresholds, type quotas, delivery targets and staged goals. Compile coordinates to row-major integers at the boundary. Keep topology, socket state and tile identity separate. Tiles carry a unique ID, base type or neutral value and special kind. Store the random stream state and rules version in debug replays.

## Resolution sequence

1. Generate in reading order with a versioned 32-bit seeded generator. Exclude types that would close an initial triple. Enumerate each right and down neighbor with the same legality predicate as normal input. Reject no-move starts. Bound attempts and fall back to a validated arrangement for that mission.
2. In Ready, accept one command with the current session and turn number. Convert a drag to the dominant axis after a threshold. Cancel incomplete gestures on pointer loss or resize. Ignore additional pointers. Transition to Resolving before animation begins.
3. Compute the entire turn on a private copy. Invalid actions emit a return animation with no mutation. Valid ones append ordered swap, trigger, clear, repair, score, spawn-special, fall and refill records per wave. Use sets of cells and fired IDs to deduplicate effects. Include old and new coordinates so a sprite can follow multiple falls.
4. In ordinary columns preserve survivor order within each obstacle-delimited segment. Fill from designated sources. Later, compile portal routes into a directed acyclic graph with fixed priority at merges, reject unreachable cells and process sinks first. An immovable obstacle ends a segment. A void holds no tile.
5. Check objectives after settling, then move exhaustion, then dead board. Try bounded permutations of movable tiles preserving specials, sockets and damage. Require no matches and a legal action. If impossible, use a validated replacement preserving objective state and special counts. If recovery fails, roll back to the last stable snapshot and expose retry. Cap at 64 waves per command and apply the same rollback on overflow.
6. Play the event list with input locked, then reconcile sprite IDs and counters, commit the snapshot once and enter Ready, Won or Lost. Cancel outdated callbacks with a session token on restart. Pause suspends the presentation timeline and sound. Returning from a hidden tab requires resume. Reduced motion can skip tween time without skipping events.

## Persistence and delivery

Use a namespaced, versioned localStorage record for settings, completed mission IDs, ratings, high scores, best cascade, unlocked medals and earned inventory. Derive availability from cleared prerequisites. Validate finite integers, caps, known IDs and settings ranges. Migrate known versions on a copy. Leave unknown future versions intact. Offer recovery for corrupt saves, use memory on quota or access failure and require confirmation for reset. Reset only the game's progress key. Keep preferences separate.

Build static output under dist with Vite base set to ./ and no dependency on root-relative URLs. Test the built app at /threat-matrix/ with an empty cache. Use in-app scene state to avoid server rewrite requirements. Plan read-only GitHub Actions checks on pull requests. Keep deployment separate and manually gated behind owner authorization. Recheck Pages visibility and availability before enabling it. A private repository alone is insufficient evidence of a private preview.
