# THREAT//MATRIX

## [▶ Play THREAT//MATRIX in your browser](https://rywarner444.github.io/threat-matrix/)

Open the link on a phone or computer. Tap the vault to start the music and reveal the harbor. Choose **First Response** for a two-move tutorial or jump straight into the first mission.

![The Harbor campaign map with five mission stops](docs/map-1366.png)

### How to play

- **Touch or mouse** — Swipe or drag one space, or select two neighboring pieces. Match three or more in a row or column. Invalid swaps cost nothing.
- **Keyboard** — Tab to the board, use the arrows and Enter to select pieces, and press Escape to cancel or pause.
- **Specials** — Match four for a line clear, make a T or L for an area blast, or line up five for an agent. Swap two specials together for a combo.
- **Pause** — Adjust music and effects, reduce motion, turn off hints or return to the map.

### The Harbor campaign

| Mission | Moves | Your objective |
| --- | ---: | --- |
| 01 · First Response | 18 | Restore six relays by matching over orange corners. |
| 02 · Tidal Link | 22 | Clear a path for three capsules to reach the bottom ports. |
| 03 · Prism Array | 19 | Build four specials. Cascades count. |
| 04 · Signal Drift | 20 | Hit each of five vaults twice with adjacent clears or direct blasts. |
| 05 · Beacon Core | 23 | Purge 14 infection layers. Double rings need two hits. |

![The four later missions with different boards and environments](docs/worlds.png)

[Phone layouts](docs/worlds-mobile.png) · [Detailed rules and soundtrack](docs/playtest.md)

### Saves and privacy

The game saves mission ratings and preferences in this browser when storage is available. A new browser, device or site starts a separate save. Clearing site data removes progress. The game has no account system, ads, analytics or third-party scripts. GitHub Pages serves the site and receives normal web requests.

### Offline and development

Download [First Response.html](First%20Response.html) using GitHub’s **Download raw file** button and open it locally to play the whole campaign offline. No server or Codespace is required.

With Node.js 24, run these commands from the repository root.

```sh
node scripts/build.cjs
node --test tests/rules.cjs tests/worlds.cjs
```

The build packages the game from `src/` and `public/assets/`. The hosted edition goes in `dist/`. See the [release guide](docs/release.md) for deployment and browser tests.

Original Web Audio music, procedural pieces and AI-assisted illustrations. [Art records](assets-source/manifest.json) · [MIT license](LICENSE)
