# Publishing the Harbor campaign

[Play on GitHub Pages](https://rywarner444.github.io/threat-matrix/) · [Back to README](../README.md)

## Verify a release

1. Run `node scripts/build.cjs` from a clean checkout. The build uses Node.js built-ins. Keep the WebP files alongside the web entry point.
2. Run `node --test tests/rules.cjs tests/worlds.cjs`.
3. With Playwright and Chrome installed, run `node tests/pages.cjs`. This serves the web build on loopback under the project path and tests desktop and touch layouts. Run `node tests/music.cjs` for the standalone soundtrack check.
4. Review the staged diff, author identity, artwork metadata and screenshots. Exclude credentials, local paths, machine reports and personal contact details. Use a masked GitHub email for commits. Review existing history separately.

## Deploy

Push source to `main`. Publish only the contents of a freshly built `dist/` at the root of `gh-pages`, including `.nojekyll`. Keep the directory structure under `assets/`. Preserve existing branch history on updates.

In **Settings → Pages**, choose **Deploy from a branch**, **gh-pages** and **/ (root)**. Save and wait for the Pages deployment to succeed. Open the play link above in a fresh browser. Confirm the vault opens, the tutorial accepts swaps, music can be muted and progress survives a reload after a win. Check both portrait and landscape on a phone.

The root README points to the hosted game. If the repository moves, update the play links and the project path in the browser test.
