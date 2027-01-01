# Vietnam backdrops: portrait scaling & de-duplication

- `sceneDepth.js` `drawScenicRidges`: on portrait viewports painted Vietnam art height is capped to `vw*0.62` (Hạ Long `vw*0.42`, floor 150) so multiple islands/landmarks are visible. Desktop and other biomes unchanged.
- `backdropVietnam.js`: Hội An procedural houses and Chùa Cầu sprite disabled (`drawProceduralTown=false`; painted town replaces them; river lanterns kept). Hạ Long: removed second procedural boat.
- Verified halong/hoian/hanoi/sapa (+meadow, coast) at dawn/sunset/night via headless Chrome 414x800.
- Hà Nội: removed procedural ridge, Tháp Rùa (the grey block behind the tree), Cầu Thê Húc and Chùa Một Cột (painted art has them); lake gradient now fades in from transparent to remove the seam. Verified 414x800 and 1280x720.
