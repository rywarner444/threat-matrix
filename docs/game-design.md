# Game design · First Response

[Plan](plan.md) · Proposed rules for playtesting

The player runs a defense station in a coastal city. Its network is a physical model on a glass table. Match tools to restore the connections beneath them. A successful chain can bring a whole district back online. All incidents are fictional abstractions. Optional, dismissible explanations connect playbooks to repeatable response steps and containment to limiting an incident's spread.

## One mission to judge the game

**Restore six relays in 18 moves.** Use a 7 × 7 board with all six piece types. Put relay sockets beneath B2, F2, D3, D5, B6 and F6. Columns run left to right, rows start at the top. These values are initial balance hypotheses.

1. The room wakes in partial power. A dim uplink in the window connects to the highlighted B2 socket. One line teaches the rule, “Match over a broken relay to restore it.” Allow immediate input.
2. Offer a seeded opener with a legal relay clear and a separate opportunity to make a four. Validate the opener with the move finder. After six idle seconds, optionally show a useful swap. Cancel the cue on input.
3. A clear on a damaged socket repairs it once, including a clear by a special. Merely moving through, falling onto or matching next to it has no effect. A special created on the socket counts as a match there. A repaired socket stays fixed through gravity and reshuffles.
4. Each repaired socket reconnects one visible line in the room. The HUD shows restored count, moves, score, pause and sound. The last repair completes the mission after all cascades. A final-move victory wins ties.
5. On success show the powered skyline, rating, score and best chain. On failure identify remaining sockets and offer instant retry. Restart with the same seed for learning, with a separate fresh-board option. No lives, currency prompt or waiting.

Test whether players can explain the goal after one turn, distinguish repaired sockets without color, and plan toward the last relay. Track moves left, wasted swaps and forced shuffles in local playtests. If isolated edge sockets dominate failures, adjust positions before adding moves.

## Turn contract

- Accept a tap pair, pointer drag or keyboard selection of orthogonal neighbors. A second tap on the same cell deselects. A distant tap changes selection. Reject locked, absent or out-of-bounds cells.
- An ordinary swap must create a run through a swapped cell. Otherwise animate back without consuming moves, score or randomness. A legal special pair or agent exchange bypasses the run requirement. Charge exactly one move per accepted swap.
- Scan maximal horizontal and vertical runs of three or more equal types. Join intersecting runs, keeping separate parallel runs distinct. Award one creation per group. Prefer five straight, then intersection, then four. Use the intersection for an area module, otherwise prefer the destination, source, then first eligible cell in reading order. For a five use a cell on the qualifying line. Only ordinary tiles can become specials.
- Resolve existing specials first in a deterministic queue. Each fires once per wave. Reserve creation sites until the wave ends. Count each matched or struck occupied cell once, even where effects overlap. Award 50 points per such cell multiplied by wave number capped at five. Add 250 per newly restored relay outside the multiplier. Three clean cells and one relay on wave one yield 400.
- Compact, refill and rescan until stable. A chain carries the same move cost. Reshuffle only when more play is needed and no legal action remains. Rate a win one star, two with at least three moves left, three with at least six. Score breaks personal-best ties within a rating.

| Trigger | Result |
|---|---|
| Four in line | A colored Automated Playbook clears its indicated row or column when matched or struck. Direction follows the creating run |
| T, L or cross | A colored Incident Response Module clears a clipped 3 × 3 area |
| Five or longer | A neutral Autonomous AI Agent clears the exchanged type. When hit indirectly choose the most common type, breaking ties by stable type order |
| Two playbooks | SOAR sends a row and column through the destination |
| Playbook plus module | SOAR clears three rows and three columns centered there |
| Two modules | SOAR clears a clipped 5 × 5 area |
| Agent plus colored special | Clear that type and fire the partner effect at each occurrence once |
| Two agents | Clear all playable tiles once. Sockets remain in place |
| Later Zero-Day Artifact | A mission hazard with a visible countdown. Contain by adjacent matches before it reinforces a specified relay |

Consume both combo partners before expanding the combined effect. Newly created specials first become eligible in the next wave. A colored special swapped with a normal tile still needs a match. SOAR is an activation sequence, never a seventh ordinary type.

## Feel and sound

Start selection feedback on the next frame. Try 125 ms swaps, 90 ms returns, 110 ms clear bursts and 90–260 ms falls with a short settling bounce. Stagger columns by up to 40 ms. Let cosmetic trails finish independently. Use a single directional streak for a playbook, a pressure ring for containment and paired traveling signals for SOAR. Duck ambience briefly for restoration. Cap rising cascade pitches after five steps. Pair a quiet ceramic click with a soft synthesized fifth, then resolve to a short three-note chord on victory. Failure gently fades to the room tone. Honor reduced motion and separate volume settings.

## Beyond the slice

The campaign map follows a fiber route through nine districts. A broken path changes to a flowing line after completion. Show locks, ratings, boss gates and restored structures at every zoom level. Selecting an accessible node opens its objectives and best score. Unlock the next mission on any win, reward first clears once, and let stars build clearance without blocking the main path.

| District | New decision | Environmental and audio cue |
|---|---|---|
| Security Operations Center | Prioritize damaged relays | Harbor sunrise and warm pulse |
| Identity Infrastructure | Free locked accounts before matching them | Twin gates and paired chimes |
| Endpoint Security | Remove layered corruption before it spreads | Repair bays and short mechanical beats |
| Cloud Infrastructure | Route data through irregular islands | Suspended terraces and airy chords |
| Network Perimeter | Predict linked portal exits | Tidal barrier and stereo echoes |
| Threat Intelligence | Reveal concealed evidence with scans | Optical array and glass harmonics |
| Automation Command Center | Connect playbooks in sequence | Moving gantries and interlocking rhythms |
| Autonomous AI Defense Grid | Save agents for coordinated clears | Prism towers and layered arpeggios |
| Zero-Day Crisis | Balance countdowns and staged repairs | Storm front resolving into the opening theme |

Earn boosters through clearance and medals. Endpoint Isolation removes one tile or damages a blocker. Emergency Playbook clears a chosen line. Threat Intelligence Scan previews a useful move. AI Intervention creates a playbook. Network Reset shuffles movable pieces. Incident Containment clears a local area. SOAR Override triggers a cross. Preview targets before spending, allow cancellation and deduct only on valid activation. Never require one to complete a mission.

Track First Response for one win, Cascade Engineer for four waves and SOAR Specialist for the first paired activation. Store best chain and rating locally. Quick Play opens a curated mission without campaign prerequisites. The skippable tutorial teaches one gesture, one relay and one playbook with real board actions. Optional modes come after campaign validation.
