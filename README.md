# Dustline

An open-world western adventure for the browser, written in TypeScript and drawn entirely by code.

You ride a horse across a frontier territory of 64 square kilometers generated from a single seed:
mountains, canyons, desert, prairie and pine forest, rivers that run downhill to a lake, five towns,
ranches, mines, trails and a railway. There are no image, model, animation, font or audio files, no
sound, and no AI or machine learning anywhere in the game. It is an original game: its territory,
characters, names and story are its own.

![Riding toward town at evening](docs/screenshots/riding.png)

> **Status: early.** Steps 0 to 2 of 48 are done: the project base, the deterministic core (time,
> calendar, scheduler, event log, world hash, seeded random numbers) and the shape of the land
> (eroded terrain with mountains, canyon country, plains and a basin, built chunk by chunk on
> demand), plus the 15 interface screens, which are drawn by code and show fixed sample content.
> Water, settlements, the simulation, the animation system and the game rules described below are
> the plan, not yet built. `PROGRESS.md` has the current state.

## The idea

Dustline rests on three engines.

**A world generator.** One seed produces the whole territory. It is deterministic and
order-independent: any piece of the land can be built on demand as you ride, and it is always
identical to the same piece built as part of the whole. Terrain is shaped by simulated erosion, water
is routed so rivers really do run downhill and end somewhere, climate decides what grows where, and
towns, trails and the railway are placed by rules about water, flat ground and gradient.

**A living simulation.** About 400 residents, herds, wildlife, weather, trade, stagecoaches and
trains. Trouble is never scripted: rustling, robberies and feuds emerge from need and opportunity.
News travels only as fast as a rider or a telegraph, and everything that moves leaves tracks you can
follow.

**A procedural animation system.** Horses and people move correctly at every gait over any ground
without a single stored animation. Every footfall is computed.

On top of these sits the game. Jobs such as bounties, cattle drives and tracking are generated from
what is really happening in the world, and each is proven completable before it is offered. Nothing
is invented after the fact: every job, rumor, track and newspaper story links back to something that
happened in the simulation.

## Fixed design choices

| | |
|---|---|
| Territory | 8 km by 8 km, generated from a single seed |
| Setting | An invented American frontier territory of the 1880s |
| View | Third person, behind a rider |
| People | About 400 residents in five towns, plus ranches, mines and camps |
| Streaming | The world is built and streamed in square chunks, generated on demand |
| Violence | Stylized, with no gore |
| Graphics | Vector-style, drawn entirely by code; no sound, all dialogue is text |
| Method | Procedural generation, simulation, rules and numerical methods only |

The full list is in [`docs/DESIGN.md`](docs/DESIGN.md).

## What success looks like

These are the targets the finished game is held to. Only the first half of the first one has been
measured so far, on a world that holds nothing but its clock.

- The same seed always replays to an identical world hash, and any piece of the world generated
  alone matches the same piece generated as part of the whole.
- Across 1,000 seeds every river runs downhill to an outlet, every town is reachable by trail, and
  the railway never exceeds its gradient limit of 2.5%.
- A ride at full gallop across the whole territory holds 60 frames per second with no frame over
  25 ms.
- Horse footfalls match the true patterns of the walk, trot, canter and gallop with less than 2 cm
  of foot sliding.
- An automated player completes 5,000 generated jobs.

## The look

Flat planes of color, strong ink outlines, enormous skies and long shadows, in the tradition of
classic western posters and printed landscapes. The interface is paper: plaques, notices, a journal
and a newspaper. The reference designs are in [`designs/`](designs).

| | |
|---|---|
| ![Dry Fork by day](docs/screenshots/town-day.png) | ![The job board](docs/screenshots/job-board.png) |
| ![Map and journal](docs/screenshots/map-journal.png) | |

These pictures are screenshots of what the code draws today. Each screen is a function that returns
one SVG document on a 2000 x 1131 canvas, and all lettering is drawn from code-defined glyphs, so no
font is ever loaded. The illustrations are hand-drawn vector versions of the painted designs: close,
not pixel copies. An automated test scores every screen against its design.

The 15 screens: main menu, riding, town by day, town by night, duel, conversation and trade, camp,
cattle drive, train, storm, job board, map and journal, newspaper, pause and settings, and postcard
mode.

## The road

The build is 48 steps, done one at a time with tests written first.

| Steps | What they build |
|---|---|
| 1 to 8 | The world generator: clockwork, land, water, climate, plants and rocks, settlements, trails and railway, and the check that the world can be built on demand |
| 9 to 16 | The look: style guide, renderer, land, sky and weather, plants, water, buildings, and the gallop speed check |
| 17 to 21 | Animation: movement without stored animations, the horse, people, faces, animals |
| 23 to 30 | The living simulation: residents, economy, transport and telegraph, wildlife, weather, emergent trouble, tracks |
| 31 to 44 | The game: riding, gunplay, talking and trading, camp, law and reputation, jobs, cattle drives, trains, the territory's story, map and newspapers, saving and accessibility, postcards, the first hour |
| 45 to 48 | Playtesting, the full verification run and release 1.0 |

[`PROGRESS.md`](PROGRESS.md) lists every step and which are done.

## Running it

Needs Node 23 or newer (the source runs directly, with type stripping). The visual test and the
screenshot tools also need Google Chrome.

```sh
npm install
npm run dev          # serve the app locally
npm test             # every test
npm run typecheck    # type check
npm run build        # write packages/app/dist
npm run world -- 1884 30   # run a world from a seed for 30 days, print its hash
npm run map -- 1884 7 42   # write a shaded map of each territory to out/maps
```

![The land of territory 1884](docs/maps/territory-1884.png)

Tools for the interface screens:

```sh
npm run shots                  # render every screen to out/screens as SVG and PNG
npm run compare -- riding      # out/compare/riding.png: the design above the render
npm run test:visual            # score every screen against its design
```

[`docs/SCREENS.md`](docs/SCREENS.md) explains the screens and the comparison tools.

## Layout

| Package | Holds |
|---|---|
| `world` | The world generator. Deterministic, no graphics. |
| `sim` | The living simulation. Deterministic, no graphics. |
| `jobs` | Job generation and completion proofs. Deterministic, no graphics. |
| `anim` | Procedural animation. |
| `render` | Style constants, code-drawn lettering, vector primitives, paper interface parts. |
| `game` | Player rules. |
| `app` | The browser app and the interface screens. |
| `headless` | Command-line tools: render screens to files and compare them with the designs. |

## Rules of the build

- One step at a time, tests first. A step is done only when its tests and all earlier tests pass.
- `world`, `sim` and `jobs` are deterministic: no `Math.random`, no clock, no browser APIs.
- Everything on screen is drawn by code, and all movement is computed.
- Anything visual is checked by taking screenshots and looking at them.
- Only measured numbers are reported.

[`CLAUDE.md`](CLAUDE.md) has the full rules.

## License

[MIT](LICENSE).
