# Vietnam backdrops: portrait scaling & de-duplication

- `sceneDepth.js` `drawScenicRidges`: on portrait viewports painted Vietnam art height is capped to `vw*0.62` (Hạ Long `vw*0.42`, floor 150) so multiple islands/landmarks are visible. Desktop and other biomes unchanged.
- `backdropVietnam.js`: Hội An procedural houses and Chùa Cầu sprite disabled (`drawProceduralTown=false`; painted town replaces them; river lanterns kept). Hạ Long: removed second procedural boat.
- Verified halong/hoian/hanoi/sapa (+meadow, coast) at dawn/sunset/night via headless Chrome 414x800.
