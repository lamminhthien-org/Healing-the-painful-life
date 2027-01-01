# Painted foreground and distant props

Updated the old flat tree, shrub, cactus, sign and cloud sprites with detailed scenery that better fits the painted backdrops. Trees are selected by biome (oak, autumn maple, palm, snow-covered fir and pine), used at both near and far depths, and the main tree rendering box was widened to preserve the scale of broad canopies. A painted windmill and palm are also used in the nature backdrop. The desert/coast thorn artwork uses the cactus sprite; collision and sign positions remain unchanged. Original source art remains in the repository.

The following `public/assets/painted-props/` images were generated for this project with OpenAI image generation and resized; no third-party asset license or attribution applies:

| Image | Dimensions | Bytes |
| --- | --- | ---: |
| `oak.png` | 468 × 512 | 369,294 |
| `autumn-tree.png` | 468 × 512 | 364,032 |
| `palm.png` | 369 × 512 | 233,530 |
| `snow-pine.png` | 468 × 512 | 358,675 |
| `shrub.png` | 512 × 256 | 212,388 |
| `cactus.png` | 384 × 351 | 150,773 |
| `sign.png` | 512 × 468 | 260,008 |
| `cloud.png` | 600 × 300 | 101,014 |
| `windmill.png` | 468 × 512 | 325,807 |

`pine-vinish.png` is “Pine Tree” from [Platformer Decor](https://vinish.dev/free-2d-game-assets/platformer-decor), by vinish.dev, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Original 312 × 624 PNG was resized to 256 × 512 (211,787 bytes); the game also scales and tints it. Attribution and changes are shown in the game menu and README.

See `70-detailed-ground-assets.md` for ground textures and rim artwork. Chrome visual checks covered meadow, desert, snow, forest, Hội An at night and a phone viewport. All 11 biomes loaded without observed JavaScript exceptions or failed HTTP responses. Menu attribution and keyboard movement/jump inputs were exercised. Production build and JavaScript syntax checks passed; Vite reports its existing bundle-size advisory.
