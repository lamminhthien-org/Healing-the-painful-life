# Sourced nature backdrop sprites

Replaced the desert camel caravan, autumn deer, and snow and autumn cottages drawn with canvas primitives with locally bundled images. The existing camera parallax, caravan movement and day/sunset/night filters remain. The asset versions are static illustrations, so the former individual deer head and camel leg motion and cottage smoke are no longer present.

| File | Original artwork and creator | License | Dimensions | Bytes |
|---|---|---|---:|---:|
| `public/assets/backdrops/nature/camel.png` | [Pack Camel Silhouette](https://openclipart.org/detail/315105/pack-camel-silhouette-by-jazella), Jazella, uploaded by GDJ; Openclipart 400px PNG export | Openclipart public domain/CC0 | 388 × 390 | 15,465 |
| `public/assets/backdrops/nature/deer.png` | [Deer](https://openclipart.org/detail/192482/deer), vincnetas; Openclipart 400px PNG export | Openclipart public domain/CC0 | 283 × 400 | 5,857 |
| `public/assets/backdrops/nature/cottage.png` | [Background Elements Redux](https://kenney.nl/assets/background-elements-redux), Kenney, archive `PNG/Retina/houseSmall1.png` ([mirror](https://opengameart.org/sites/default/files/Background%20Elements%20Redux.zip)) | CC0 1.0; notice bundled in `public/assets/backdrops/kenney-forest/LICENSE.txt` | 150 × 100 | 1,743 |

`node --check src/engine/canvas/backdropNature.js` passed. The silhouettes and pack preview were inspected; a browser comparison of each affected biome is still required. Other procedural art remains, including meadow and other nature backdrop elements, because suitable matching art has not yet been identified.

The meadow and snow rabbits also use `public/assets/backdrops/nature/rabbit.png` (283 × 400, 3,094 bytes), the 400px PNG export of [Rabbit](https://openclipart.org/detail/192485/rabbit) by vincnetas, Openclipart public domain/CC0. Their hopping positions remain animated.

## Remaining nature backdrop paths

Replaced the remaining hand-drawn meadow, desert, snow and autumn backdrop objects with bundled image sprites, retaining the existing image-based forest. Meadows have a windmill, sheep and hopping rabbit; deserts have palm trees and a moving camel caravan; snow retains a cabin and hare; autumn retains its cabin and deer. The existing image-based snow and desert parallax still supplies the main terrain.

The prior painted oasis pool, aurora, snow peak plume, hot spring, sheep hill, hawk and extra flock are no longer drawn; suitable transparent assets for these distinctive features were not identified. Windmill blades are part of one static image. The initial Kenney mountain candidate had visibly blocky edges and was rejected after preview; the existing snow parallax provides the mountain layer instead. Previewed all new candidates on a colored background, rejecting an initial sheep illustration with an opaque square background.

| Asset | Creator and source | License | Dimensions | Bytes |
| --- | --- | --- | --- | ---: |
| `windmill.svg` | egore911, https://openclipart.org/detail/27085/windmill | CC0, https://openclipart.org/share | 436.08 × 699.55 | 16054 |
| `sheep.svg` | TheStructorr, https://openclipart.org/detail/1744/sheep | CC0, https://openclipart.org/share | 500 × 500 | 29995 |
| `palm.png` | Kenney, Background Elements Redux, https://kenney.nl/assets/background-elements-redux; mirror https://opengameart.org/sites/default/files/Background%20Elements%20Redux.zip | CC0, notice at `public/assets/backdrops/kenney-forest/LICENSE.txt` | 400 × 476 | 7972 |

`node --check src/engine/canvas/backdropNature.js` and `npm run build` passed; full in-game comparison is still needed.
