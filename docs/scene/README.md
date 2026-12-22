# First Response · Phase 2B visual review

[Open the static scene](index.html) locally and resize the window. The controls and mission state are visual samples. The vault pair and boosters are present to show scale and contrast. Their inclusion in the first playable mission is undecided.

| View | Environment | Mission | Special pieces, obstacles and boosters |
|---|---|---|---|
| Desktop | [Harbor](room-desktop.png) | [1440 × 900](game-desktop.png) | [88 px](kit-desktop.png) |
| Portrait | [Tower crop](room-mobile.png) | [390 × 844](game-mobile.png) | [44 px](kit-mobile.png) |
| Other | Same scene | [844 × 390](game-landscape.png) · [320 × 568](game-compact.png) | Same set |

The main panel moves above the grid in portrait. Four broken orange frames and two continuous turquoise inlays show the six relay positions. The column playbook rotates the row asset. SOAR appears as an activation emblem on the sheet only. The sheet shows one color per special, one physical vault design, two relay states and two booster samples. Later damage stages, color variants and motion are outside this study.

## Production notes

[Prompts](../../assets-source/scene/prompts.json) and [asset records](../../assets-source/scene/manifest.json) accompany the generated PNGs. The room uses one 1672 × 941 illustration with an anchored portrait crop. Expect softer scenery above native size. The board uses a 1024 px bezel with live cell surfaces and interface styling in [scene.css](scene.css). Those styles are original project code. Runtime sprite files are 192 px lossless WebP. The original six use the approved atlas.

From the root with Sharp, Playwright and Chrome available, run `node scripts/scene-assets.cjs` followed by `node scripts/review-scene.cjs`. The latter checks bounds and page errors at seven Chrome viewport sizes. Additional reduced layout checks cover [1366 × 768](check-small.png), [1920 × 1080](check-wide.png) and [2560 × 1440](check-large.png). Phone captures are browser simulations. Physical devices, frame rates, input, animations and game logic remain untested.
