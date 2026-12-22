# THREAT//MATRIX · Primary pieces

[Plan](plan.md) · Phase 2A · Pending owner review

![Six full size masters](primary-master.png)

![Runtime sizes in Chrome](primary-gameplay.png)

![Grayscale and white silhouettes](primary-shape.png)

## Mixed board checks

[72 px desktop](primary-board-72.png) · [48 px phone](primary-board-48.png) · [36 px compact](primary-board-36.png)

These are static size proofs from Chrome Canvas at device scale 1. The plain cells, orange relay corners, white selection and cyan hint are clearance guides. The hinted C4 and C5 swap creates a row of locks. Inspect at 100% for pixel size. No Phaser or physical phone testing yet.

All six outlines remain distinct. The shield is slightly lower and the crystal and lock sit higher to balance their mass. The processor uses a smaller footprint because its square body fills the corners. The eye uses a wider footprint because its tapered shape covers only 35% of its frame. Its [edge proof](eye-proof.png) shows the alpha cutout on marine blue. Watch the scanner tips near selection borders in the next pass. At 36 px the processor traces and crystal seam lose detail. Keep interaction cues outside the silhouettes. The lock reads as bright green and has a clear central keyhole.

## Source and verification

The six individual images are original AI-generated 2.5D raster illustrations, with no editable 3D meshes. The [recipe](../assets-source/primary/recipe.json) records the shared prompt, individual subjects and framing. Reuse the retained source PNGs for repeatable builds. Regenerating from prompts can change the artwork.

With Node, Sharp 0.35.5, Playwright 1.62.1 and Chrome available, run from the project root.

```sh
node scripts/primary.cjs
node scripts/review-primary.cjs
```

The first script normalizes alpha, crops and fits 512 × 512 transparent masters, verifies clear margins and packs 192 × 192 frames into a 600 × 400 lossless WebP with 4 px padding per frame. Each decoded frame passed alpha and visible RGB comparisons against the unpacked tile. The second script draws the masters and decoded runtime frames at the specified sizes. The [manifest](../assets-source/manifest.json) records source and master hashes, rights status and atlas size. Only the [atlas](../public/assets/atlases/primary.webp) and [frame metadata](../public/assets/atlases/primary.json) belong in a game download.
