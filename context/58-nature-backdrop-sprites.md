# Sourced nature backdrop sprites

Replaced the desert camel caravan, autumn deer, and snow and autumn cottages drawn with canvas primitives with locally bundled images. The existing camera parallax, caravan movement and day/sunset/night filters remain. The asset versions are static illustrations, so the former individual deer head and camel leg motion and cottage smoke are no longer present.

| File | Original artwork and creator | License | Dimensions | Bytes |
|---|---|---|---:|---:|
| `public/assets/backdrops/nature/camel.png` | [Pack Camel Silhouette](https://openclipart.org/detail/315105/pack-camel-silhouette-by-jazella), Jazella, uploaded by GDJ; Openclipart 400px PNG export | Openclipart public domain/CC0 | 388 × 390 | 15,465 |
| `public/assets/backdrops/nature/deer.png` | [Deer](https://openclipart.org/detail/192482/deer), vincnetas; Openclipart 400px PNG export | Openclipart public domain/CC0 | 283 × 400 | 5,857 |
| `public/assets/backdrops/nature/cottage.png` | [Background Elements Redux](https://kenney.nl/assets/background-elements-redux), Kenney, archive `PNG/Retina/houseSmall1.png` ([mirror](https://opengameart.org/sites/default/files/Background%20Elements%20Redux.zip)) | CC0 1.0; notice bundled in `public/assets/backdrops/kenney-forest/LICENSE.txt` | 150 × 100 | 1,743 |

`node --check src/engine/canvas/backdropNature.js` passed. The silhouettes and pack preview were inspected; a browser comparison of each affected biome is still required. Other procedural art remains, including meadow and other nature backdrop elements, because suitable matching art has not yet been identified.

The meadow and snow rabbits also use `public/assets/backdrops/nature/rabbit.png` (283 × 400, 3,094 bytes), the 400px PNG export of [Rabbit](https://openclipart.org/detail/192485/rabbit) by vincnetas, Openclipart public domain/CC0. Their hopping positions remain animated.
