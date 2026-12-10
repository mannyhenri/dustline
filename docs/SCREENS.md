# Drawing an interface screen

Each screen is one file in `packages/app/src/screens/` exporting `render(): string`, which returns a
whole SVG document on the 2000 x 1131 canvas. `riding.ts` and `vista.ts` are the worked example.

## Parts to build from (`@dustline/render`, source in `packages/render/src`)

- `svg.ts`: `svgDoc`, `g`, `rect`, `circle`, `ellipse`, `line`, `path`, `poly`, `polyline`, `dPoly`,
  `dSmooth` (smooth curve through points), `rng(seed)` (never `Math.random`), `clip`, `n`.
- `style.ts`: `INK`, `PAPER*`, `TURQUOISE*`, `RED`, `GOOD`, `TELEGRAM`, and the sky palettes
  `EVENING`, `NOON`, `NIGHT`, `DAWN`, `DUSK`, `STORM`.
- `lettering.ts`: `text(string, x, baselineY, capHeight, options)`, `textWidth`, `wrap`, `paragraph`.
  Faces: `slab` (titles, signs, buttons), `slabLight`, `italic`, `italicBold` (body and captions),
  `roman`, `romanBold` (newspaper), `type` (telegrams). Options: `anchor`, `fill`, `maxWidth`,
  `weight`, `track`, `outline`, `shadow`.
- `ui.ts`: `paper`, `dPaper`, `plaque`, `star`, `attention` (turquoise diamond), `bullet`, `rule`,
  `selectBar`, `button`, `dim`, and the HUD: `logoPlaque`, `compass`, `objectiveCard`, `horsePanel`,
  `horseIcon`, `horseHead`.
- `scene.ts`: `skyBands`, `cloud`, `ridge`, `hills`, `pine`, `pines`, `shrub`, `shrubs`, `sage`, `rock`,
  `tuft`, `grass`, `distantTown`, `trestle`, `distantTrain`, `stars`, `disc`, `riderBack`, `patch`,
  `streaks`.

## Rules

- All lettering goes through `text()`. Never use `<text>`, fonts, `<image>`, `<style>`, scripts,
  filters that need outside files, or links outside the document.
- Red means danger only. Turquoise means player attention only.
- Three flat tones per surface (lit, side, shadow) plus a flat cast shadow. No gradients on forms.
- Outlines are thick near the camera (about 4 px), medium in the middle distance (2 px), thin far
  away (1 px).
- The same call must always return the same string.

## Checking

- `node packages/headless/src/cli.ts compare <id>` writes `out/screens/<id>.png` (2000 x 1131) and
  `out/compare/<id>.png` (design above, render below). Look at both.
- `node packages/headless/src/cli.ts score <id>` prints the likeness scores and a 16 x 9 map of where the
  render differs most from the design (0 same, 9 very different; each cell is 125 x 126 canvas pixels).
- `node packages/headless/src/cli.ts zoom <id> <x> <y> <w> <h>` writes `out/compare/<id>-zoom.png`: that
  canvas region of the design (left) beside the same region of the render (right), enlarged.
- `node --test --test-name-pattern="^<id>:" packages/app/test/screens.test.ts` runs the screen's tests.
- `npx tsc -p tsconfig.json` checks types.
