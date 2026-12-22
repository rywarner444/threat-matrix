# Asset inventory and provenance

[Plan](plan.md) · [Phase 2A primary pieces](primary.md) approved. [Scene and samples](scene/README.md) ready for Phase 2B review. Other entries are planned unless marked as a test. Each comma-separated item or named variant needs its own build record when produced. No third-party game art is included.

## Manifest conventions

Use a stable family, item and variant ID. Record source file or prompt and retained original, generator and version, seed, rights holder or license and attribution, master dimensions, runtime dimensions, atlas and frame, pivot, compressed bytes, hash, review sheet and status. Track planned → rendered → reviewed → integrated → verified. Require license evidence and an approved review before release. Commission no paid assets. The proposed sources are original procedural models, custom UI illustration, original environmental studies and synthesized sound. Confirm distribution terms for every generated or external element, including fonts.

| Existing ID | Source and method | Rights | Master → runtime | Status |
|---|---|---|---|---|
| study.studio.v2 | [GLSL](../scripts/studio.frag) and [Sharp runner](../scripts/calibrate.cjs), no random seed | Original AI-assisted project study, no imported art. Distribution scope pending | 512² PNG → 192² lossless WebP in memory | [784 × 512 review sheet](calibration.png) only, excluded from game |

## Production list

| Family | Required items and states | Master → proposed delivery | First phase |
|---|---|---|---|
| Primary | Firewall, Malware, Automation, Encryption, Threat Intelligence, AI | 512² → 192² alpha atlas | 2A |
| Special | Horizontal and vertical Automated Playbook, Incident Response Module, Autonomous AI Agent, SOAR Orchestrator, Zero-Day Artifact. Colored variants where matchable, charged and firing layers | 512² → 192² plus effect overlays | 2B–4 |
| Board | Recess tile, alternate tile, edge, corner, void cap, shadow, selection brackets, hint ticks, invalid pulse, objective marker, damaged and restored relay, connector lines | 512² → 192² tiles and nine-slice frame | 2B |
| Obstacles | Locked security module, compromised account, encrypted container, corruption film, armored blocker, hidden evidence, cloud fault. Intact, cracked and cleared variants where layered | 512² → 192² atlas | 2B sample, 4 expansion |
| Transport | Data packet, source, receiver, portal entrance and exit, paired channel markers and flow arrows | 512² → 192² with flow animation | 4 |
| Boosters | Endpoint Isolation, Emergency Playbook, Threat Intelligence Scan, AI Intervention, Network Reset, Incident Containment, SOAR Override. Ready, targeting, empty and locked | 512² → 160² plus shared state frames | 2B sample, 4 expansion |
| Rooms | Security Operations Center, Identity Infrastructure, Endpoint Security, Cloud Infrastructure, Network Perimeter, Threat Intelligence, Automation Command Center, Autonomous AI Defense Grid, Zero-Day Crisis. Separate restoration, foreground and ambient layers | 2560 × 1440 and 1440 × 2560 → responsive WebP crops | 2B first room, 5–6 others |
| Core UI | Wordmark, loading plate, custom buttons, panels, navigation, score, moves, objective counters, progress bar, pause, restart, sound, settings, volume, help, focus and disabled states | Scalable UI sources, 2× panel textures → nine-slice and live text | 2B–3 |
| Screens | Intro, pause, victory, failure, settings, reset confirmation, title, campaign picker, mission cards, booster tray, achievements, tutorial overlays, Quick Play, optional mode cards | Responsive layouts and localized text slots → shared UI atlas and DOM | 3–7 |
| Map | District panoramas, compromised and repaired paths, data pulses, checkpoints, mission nodes, locks, open and completed markers, boss gates, chapter rewards, level numbers, rating stars | Layered panoramas and 512² nodes → lazy chunks and 192² nodes | 5 |
| Rewards | Clearance badges, restoration indicators, achievement toast, chapter seals, First Response, Threat Neutralized, Automation Architect, Incident Commander, Zero Trust, Cascade Engineer, Autonomous Defender, SOAR Specialist, Network Restored, Security Operations Master medals | 512² → 128² and 192² | 5–7 |
| Effects | Energy motes, arcs, holographic pulse, burst, data fragments, shockwave, line beams, ability signatures, cascade trail, relay transfer, victory sparks, environmental dust | 128² or 256² masks → pooled quads and short atlas sequences | 2B–5 |
| Sound | Select, swap, reject, clear, cascade steps, playbook, module, agent, SOAR, repair, goal met, victory, defeat, button, unlock, map travel, district ambiences and original music | Versioned synth presets and scores → Web Audio voices and cached buffers | 3–6 |

Produce separate review sheets for primary pieces, specials, obstacles, boosters, interface states, medals and rooms. Include compressed previews at intended sizes. For audio, retain a level-matched audition sequence and test repeated cascades for clipping.
