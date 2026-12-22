# Art direction · A city under glass

[Plan](plan.md) · First visual milestone

At dawn, light cuts across the enamel edge of a command table overlooking a harbor. The board sits in a recessed glass bed. Each relay feeds a dark section of the skyline. As the player repairs it, a ribbon of light runs out of the table and a real structure in the distance wakes up. Keep the central field still during a turn.

## Composition

Use deep marine blue #152940 in the board recess, brushed pearl #DBE7EF on the frame, and sunrise apricot #FFB683 at the horizon. Reserve the purest hues for the pieces. Keep highlights small enough to preserve each object's dominant color. Give the wordmark paired diagonal cuts derived from the relay connectors. Use sturdy open letterforms and tabular numerals for counters.

Desktop centers the square table with the objective and moves on its left instrument rail. Leave a clear view of the harbor on the right. Portrait moves counters to a compact strip above the board. Landscape phones put controls beside it. Crop scenery independently, preserving the lit structures. Recessed tiles use a consistent shallow shadow. A damaged socket has split corners outside the piece footprint. A repaired socket closes the split with a continuous inlay. Selection uses four raised brackets, hints use paired ticks. No persistent glowing border around every tile.

## Six silhouettes under one light

| Piece | Recognition at 36 px | Material and modeling detail |
|---|---|---|
| Firewall · sapphire #285BDF | Broad shoulders taper to one low point | Stepped steel shield, deep blue inset, raised central ridge and two recessed traces |
| Malware · ruby #E63551 | Unequal crystal spikes with a split peak | Fractured translucent facets with a hot red seam and dark inclusions |
| Automation · amber #FFAA21 | Toothed outer wheel with clear gaps | Staggered brass rotor plates around a bright amber hub |
| Encryption · emerald #12B878 | Open space inside a tall arch above a short body | Satin shackle seated in cast green glass, internal ribs and latch |
| Threat Intelligence · amethyst #A65BEC | Wide pointed eye around a circular iris | Violet optical barrel, concentric lens coatings and a single asymmetric scan fin |
| AI · cyan #19D5EB | Square die with three thick pins per side | Ceramic substrate, cyan light well and stepped conductive rails |

Check the shield against the processor in grayscale, the wheel against the iris in silhouette, and the arch against a relay corner bracket in context. Avoid a shared round backplate. Equalize perceived weight by adjusting object scale independently. Start at 82–88% of the frame with extra space for spikes. Fine circuitry is a close-up reward.

## Production route

1. Keep versioned geometry recipes, seeds, palette, lights and cameras in assets-source. Start from the [working GLSL study](../scripts/studio.frag). Use signed distance solids for bevels, cutouts and layered shells. For dense facets and repeated mechanical parts, evaluate Three.js BufferGeometry with the same orthographic projection and lighting. Three.js needs a dependency check. Blender headless is a later option if complex refraction or baked shadows justify installation. NumPy and Pillow can generate masks and sheets without a GPU. Sharp handles resizing and packing inputs.
2. Lock an upper-left softbox, cool right reflection, warm bounce and a consistent view roughly 15° off front for the first six. The steeper calibration view was for inspecting thickness. Use broad roughness-dependent bands, contact occlusion, controlled edge reflection and tinted interior depth. Separate cast shadows from the sprite so they stay on the board during lifts.
3. Render transparent 1024² or 2048² source frames, inspect alpha on light and dark mattes, downsample to 512² PNG masters. Test 192² lossless WebP against PNG at device scale. Pack by scene with two-pixel extruded edges and safe gutters. Store frame, pivot, content hash and source recipe in the manifest. Keep masters separate from public assets.
4. For the room, combine original illustrated scenery with independently lit window, table and district layers. If native image generation is used, retain prompts and selected source art. Exact regenerated output is uncertain, so build runtime crops from the retained master. Draw text, control states and relay paths separately. Never bake changing text into scenery.
5. Build review sheets from runtime decodes as well as masters. Check for edge fringes, channel clipping, atlas bleed and scale drift. Compare the new sheet to the previous pass, record the defect and change one material or framing variable at a time.

## First review package

Deliver a 3 × 2 sheet of six 512 px masters, rows at 72, 48 and 36 px, grayscale and silhouette views, and a mixed 7 × 7 board with damaged sockets, a selected piece and a hinted pair. Include desktop and phone crops. Reject a design if a silhouette needs hue to identify it, if the objective is obscured, if a highlight reads as another object or if a neighboring piece appears joined. Refine the weakest pair first.

When the three benchmark images are available, compare relative piece occupancy, value separation, highlight coverage, board-to-screen proportion, counter hierarchy and map legibility. Record observations independently for each reference. Keep all forms, characters, screen arrangements and branding original.
