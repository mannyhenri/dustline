# Dustline

An open-world western adventure for the browser, written in TypeScript. A frontier territory is
generated from a seed, a simulation fills it with people, animals, trade and trouble, a procedural
animation system moves every creature, and everything is drawn in vector-style graphics made by code.
It is an original game: its territory, characters, names and story are its own.

Read `PROGRESS.md` to find the next step and `docs/DESIGN.md` for the fixed design choices.
The full step list is in `Dustline_Build_Guide.docx`.

## Rules

- One step at a time. Write the tests first. A step is done only when its tests and all earlier
  tests pass. Never weaken or skip a test to make it pass.
- No AI or machine learning anywhere. The game uses procedural generation, simulation, rules and
  numerical methods only.
- The `world`, `sim` and `jobs` packages are deterministic and have no graphics: no `Math.random`,
  no clock, no browser APIs. The same seed must always give the same world hash. If a change alters
  existing world hashes, say so in the summary.
- Any piece of the world generated alone must be identical to the same piece generated as part of
  the whole, whatever order pieces are generated in.
- Everything on screen is drawn by code: no image, 3D model, animation, font or audio files. The
  game has no sound, and all dialogue is text.
- No stored animations. All movement of people and animals is computed.
- Nothing is invented after the fact. Every job, rumor, track and newspaper story links back to
  something that happened in the simulation.
- Check anything visual by taking screenshots and looking at them, and compare with the reference
  images in `docs/design` (a link to `designs/`).
- Report only numbers that were measured.
- No internet; use only packages the package mirror has. If a package is missing, write the part
  yourself.
- After each step: update `PROGRESS.md`, commit, run
  `git bundle create handoff/dustline-latest.bundle --all`, and reply with the test results plus a
  3-line plain-English summary.
- If stuck after three attempts, stop and explain the problem simply.

## Layout

| Package    | Holds |
|------------|-------|
| `world`    | The world generator. Deterministic, no graphics. |
| `sim`      | The living simulation. Deterministic, no graphics. |
| `jobs`     | Job generation and completion proofs. Deterministic, no graphics. |
| `anim`     | Procedural animation. |
| `render`   | Style constants, code-drawn lettering, vector primitives, paper interface parts. |
| `game`     | Player rules. |
| `app`      | The browser app and the interface screens (`src/screens`). |
| `headless` | Command-line tools: render screens to files and compare them with the designs. |

Source runs directly under Node 23+ (type stripping): import with the `.ts` extension, and use no
enums, namespaces or parameter properties.

## Commands

- `npm test` runs every test.
- `npm run typecheck` checks types.
- `npm run world -- <seed> [days]` builds and runs a world with no graphics and prints its hash and
- `npm run map -- <seed...>` writes a shaded map of each territory to `out/maps` as SVG and PNG.
  the time taken.
- `npm run shots` renders every interface screen to `out/screens` as SVG and PNG.
- `npm run compare -- <screen-id>` writes `out/compare/<screen-id>.png`, the design above the render.
- `npm run test:visual` scores every screen against its design (needs Google Chrome).
- `npm run dev` serves the app; `npm run build` writes `packages/app/dist`.

## Interface screens

Each screen in `packages/app/src/screens` is a function that returns one SVG document on a
2000 x 1131 canvas, built only from `@dustline/render` parts. `registry.ts` lists every screen with
the design it reproduces and the lettering that design shows; `packages/app/test/screens.test.ts`
checks every entry. All lettering goes through `text()` so that no font is ever needed.
