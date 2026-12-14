# Progress

One step at a time. A step is ticked only when its tests and all earlier tests pass.

- [x] Step 0. Set up the project
- [x] Step 1. The clockwork
- [ ] Step 2. The shape of the land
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

## Next

Step 2. The shape of the land.
