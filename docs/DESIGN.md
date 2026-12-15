# Dustline: fixed design choices

These choices are fixed. Every later step depends on them.

- **Territory.** 8 km by 8 km (64 square kilometers), generated from a single seed.
- **Setting.** An invented American frontier territory of the 1880s. Territory, characters, names
  and story are original.
- **View.** Third person, behind a rider.
- **People.** About 400 residents in five towns, plus ranches, mines and camps.
- **Streaming.** The world is built and streamed in square chunks, generated on demand.
- **Violence.** Stylized, with no gore.
- **Graphics.** Vector-style, drawn entirely by code. No image, model, animation, font or audio
  files. No sound; all dialogue is text.
- **Method.** Procedural generation, simulation, rules and numerical methods only. No AI or
  machine learning.

## Time

- One step (tick) of the simulation is one second of world time. Time is a whole number of ticks.
- Tick 0 is 6:00 AM on Tuesday, April 1, 1884, in the ordinary calendar.
- On each step the events due on that tick fire in the order they were scheduled, then the
  per-step rules run in the order they were added.

## Land

- The coarse land is a grid of 257 x 257 heights, 31.25 m apart, made once per world.
- The territory is 32 x 32 chunks of 250 m. A chunk holds 129 x 129 fine samples, 1.953125 m apart;
  its last row and column are the first of the next chunk.
- The fine height of a point depends only on the coarse land, the seed and the point's position.
- Rock lies in level layers. Hard layers stand as cliffs above benches; soft layers make slopes.
- `world` uses no sine, cosine, exponential, logarithm or power functions, whose results can differ
  between machines.

## Reference designs

The reference images are in `docs/design`. `packages/app/src/screens/registry.ts` maps each
interface screen to its image. Two images are style sheets, not screens, and belong to step 9:
`Visual-style-guide-sheet-for-Dustline.png` and `Style-reference-sheet-for-Dustline-sa.png`.

## Interface canvas

Interface screens are drawn on a 2000 x 1131 canvas (the designs are 2688 x 1520, the same shape)
and scaled to fit the window.
