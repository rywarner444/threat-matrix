# Environment and feasibility

[Plan](plan.md) · Initial inspection, December 2026

This early feasibility report predates the playable campaign. See [release checks](release.md) for current build instructions.

## Capability evidence

| Area | Observed | Limits |
|---|---|---|
| Tools | Git 2.56, Node 24.24, pnpm 11.25 and bundled Python 3.12.14 | npm, global TypeScript, Blender, ImageMagick, FFmpeg and SoX were absent from PATH. Default Python command points to an app alias |
| Graphics | Playwright 1.62.1 launched headless Chrome 158. GLSL compiled and rendered | Browser evidence covers one environment only |
| Image processing | Sharp 0.35.5 encoded PNG and WebP. NumPy 2.3.5 and Pillow 13 imported with WebP support | No Blender Python module, Three.js or Phaser found in the inspected runtimes |
| Generation | Original procedural geometry and shading executed locally. Native image generation tool exposed for environmental studies | No generative image call or paid service used. Consistency of illustrated backgrounds untested |
| Audio | An OfflineAudioContext rendered 4,096 samples at 44.1 kHz with a nonzero peak | Playback, device latency and mixing untested |
| Testing | Playwright and Node available. No project dependencies or test suites | Vite, TypeScript, Vitest and Phaser installation pending. Network and writes restricted. No registry access assumed |

## Calibration result

![Studio material sample at 512 and 192 pixels with 72, 48 and 36 pixel previews](calibration.png)

This is a material test only. The [shader](../scripts/studio.frag) traces a rounded annular housing, trim and sphere with an orthographic camera, simulated studio reflections, local occlusion and a colored glass approximation. The [runner](../scripts/calibrate.cjs) sampled at 1024², reduced to transparent 512² PNG and encoded lossless 192² WebP. The second pass produced 213,765 and 24,490 bytes respectively. Corner transparency and opaque center checks passed at five sizes. These checks suit this solid-centered sample only.

The first housing had a flat front. Increasing curvature and changing the viewing angle separated the cool edge from the recessed gold trim. In the revised sheet the blue center and heavy rim survive at 36 px. The fine groove largely disappears and the lower rim loses contrast. Give future pieces a wider reflected lower edge and keep critical cues out of fine grooves. No validation yet for facets, multi-part mechanics, glass refraction, complex shadows or six-way recognition.

**Conclusion** — autonomous 2.5D rendering is technically viable here. Commercial finish remains a visual review question. This test measures neither gameplay frame rate nor production download size.

To rerun from the project root with Chrome installed and the listed Playwright and Sharp modules resolvable, run `node scripts/calibrate.cjs`. In the inspected runtime the bundled Node modules directory was supplied through NODE_PATH for that process. The script regenerates only docs/calibration.png. Pin these tools in development dependencies when initializing the project. Expect small pixel differences across graphics drivers.
