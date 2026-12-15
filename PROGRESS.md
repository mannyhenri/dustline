# Progress

One step at a time. A step is ticked only when its tests and all earlier tests pass.

- [x] Step 0. Set up the project
- [x] Step 1. The clockwork
- [x] Step 2. The shape of the land
- [ ] Step 3. Water
- [ ] Step 4. Climate and living zones
- [ ] Step 5. Plants and rocks
- [ ] Step 6. Settlements
- [ ] Step 7. Trails, bridges and the railway
- [ ] Step 8. Check one: the world on demand
- [ ] Step 9. The style guide
- [ ] Step 10. The renderer
- [ ] Step 11. Drawing the land
- [ ] Step 12. Sky, light and weather on screen
- [ ] Step 13. Drawing plants and rocks
- [ ] Step 14. Drawing water
- [ ] Step 15. Buildings
- [ ] Step 16. Check two: the gallop test
- [ ] Step 17. Movement without animations
- [ ] Step 18. Check three: the horse
- [ ] Step 19. People in motion
- [ ] Step 20. Faces and characters
- [ ] Step 21. Animals
- [ ] Step 22. Ride out and look (You)
- [ ] Step 23. Residents and daily life
- [ ] Step 24. The frontier economy
- [ ] Step 25. Stagecoaches, wagons, trains and the telegraph
- [ ] Step 26. Wildlife
- [ ] Step 27. Weather and seasons
- [ ] Step 28. Trouble that emerges
- [ ] Step 29. Tracks and sign
- [ ] Step 30. The living-world run
- [ ] Step 31. In the saddle
- [ ] Step 32. Gunplay and duels
- [ ] Step 33. Talking and trading
- [ ] Step 34. Camp, hunting and the trail
- [ ] Step 35. Law, honor and reputation
- [ ] Step 36. Jobs from the world
- [ ] Step 37. Check four: five thousand jobs
- [ ] Step 38. The cattle drive
- [ ] Step 39. Trains and stagecoaches in play
- [ ] Step 40. The territory’s story
- [ ] Step 41. Map, journal and newspapers
- [ ] Step 42. Saving, settings and accessibility
- [ ] Step 43. Postcards
- [ ] Step 44. The first hour
- [ ] Step 45. Play for an evening (You)
- [ ] Step 46. The full verification run
- [ ] Step 47. New players (You)
- [ ] Step 48. Release 1.0

## Done outside the step order

- Interface base: the 15 designed screens drawn by code in `packages/app/src/screens`, with
  code-drawn lettering and paper parts in `packages/render`. They show fixed sample content until
  the steps that feed them (31 to 44) are built. Measured on 2026-12-11 after the
  illustrations were redrawn by hand in three passes: `npm test` 66 of 66 pass; `npm run test:visual`
  15 of 15 pass, likeness from 0.955 (train) to 0.974 (pause-settings) against a floor of 0.86,
  and fine detail (128 x 72 grid) from 0.916 (train) to 0.959 (pause-settings) against a floor of
  0.90. Five screens hold raised detail floors after the third pass: main-menu 0.921 (floor 0.912),
  riding 0.942 (0.932), postcard 0.930 (0.922), storm 0.942 (0.94), pause-settings 0.959 (0.956).
  Panels and wording follow the designs; the illustrations are close hand-drawn vector versions
  of the painted originals, not pixel copies. Largest remaining gap: the storm screen's rearing
  horse (hindquarters and tail), still unlike the design after three redraws. `cli.ts score` and
  `cli.ts zoom` (see `docs/SCREENS.md`) show where screens differ.

## Step 1 results

Measured on 2026-12-14. `npm test`: 92 of 92 pass (26 new). The same seed gave the same world hash
in 100 separate runs of `npm run world -- 1884 3`, and 20 different seeds gave 20 different hashes.
10,000 places asked a million times in random order returned the same location values every time.
`npm run world -- 1884 30` (2,592,000 steps, 31 log entries) took 108 ms and 104 ms in two runs,
hash `216e4586a63f80a39809cde2a3cf4ff1`; 365 days took 1,200 ms. The world holds only the clock so
far, so these times say nothing yet about a populated world.

## Step 2 results

Measured on 2026-12-14. `npm test`: 102 of 102 pass (10 new). The coarse pass (257 x 257 points,
24 rounds of water erosion) took 675, 680 and 714 ms in three runs of `npm run map -- 1884`, against
a limit of 10 seconds. A chunk (129 x 129 samples, 1.95 m apart) was identical after four different
neighbour orders on three seeds, and every shared edge and corner tested matched exactly. Lowest
values over seeds 1 to 200: mountains standing 400 m over the plains cover 10.6% of the territory,
the highest peak is 884 m over the plains, level plains cover 26.7%, canyon country 8.1%; of canyon
country 42.7% is flat top and 23.8% is cut 60 m or more below it, the deepest canyon is 244 m; in
the steepest canyon chunk 32.4% is cliff, 22.1% is bench or floor, and 7 rock layers show. All
five landforms are present in all 200. Maps of three territories are in `docs/maps`.

Two tests were corrected while building, neither loosened: the check for machine-dependent maths
wrongly matched the `/**` of ordinary comments, and mesa-top flatness was being measured in the
steepest canyon chunk, which sometimes holds no mesa top; it is now measured in the chunk with the
most top. The limit (slope under 5%) is unchanged.

Known flaws, seen on the maps: where a mountain range runs square to the grid, some valleys run in
straight parallel lines; the basin is shallow and hard to see; canyon country is one round mesa
with one main canyon, the same pattern in every territory. Terrain has its own hash
(`terrainHash`) and is not yet part of the world hash, so existing world hashes are unchanged.

## Next

Step 3. Water.
