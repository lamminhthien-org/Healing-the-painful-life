# Sourced living effects

Replaced painted midground butterflies, maple leaves, bamboo and Hội An lantern bodies, and the sky birds, stars, ambient lanterns, lights, burst particles, rain streaks, rain ripples and wind streaks with locally bundled artwork. Animation and positioning remain in code. Existing bundled bamboo and lantern assets retain their provenance in context/54-vietnam-scenic-landmarks-log.md. Some other procedurally drawn effects remain, including lightning, mist, sakura petals, sand wisps, meadow seeds and the Hội An lantern strings and glow.

All assets below were visually inspected on a neutral background, bundled unmodified, and are public domain under CC0. Openclipart's license is https://openclipart.org/share; the Kenney pack's original license is included in `public/assets/effects/LICENSE-kenney.txt`.

| Asset | Creator and source | Dimensions | Bytes |
| --- | --- | --- | ---: |
| butterfly.svg | teck5, https://openclipart.org/detail/352664/simple-butterfly-clipart | 500 × 500 viewBox | 20731 |
| maple-leaf.svg | Firkin, remix of oldifluff, https://openclipart.org/detail/282337/maple-leaf-vectorized | 1681.73 × 1519.27 viewBox | 2290 |
| swallow.svg | yamachem, remix of GDJ, https://openclipart.org/detail/262278/swallow-silhouette-01 | 600 × 600 viewBox | 2961 |
| light.png | Kenney, https://kenney.nl/assets/particle-pack, mirrored at https://github.com/ETdoFresh/kenney.nl/tree/master/particlePack_1.1 | 512 × 512 | 93470 |
| star.png | Kenney, same particle pack | 512 × 512 | 42118 |
| trace_01.png | Kenney, same particle pack | 512 × 512 | 38406 |
| circle_02.png | Kenney, same particle pack | 512 × 512 | 43380 |

`node --check` passed on both changed modules; `npm run build` passed. A scene-by-scene browser comparison remains necessary.
Particle sprites use screen compositing to prevent their dark fringes from dimming the scene; the blend was checked against a colored background.

## Follow-up: remaining living accents and weather

Converted the remaining midground decorative paths and weather illustrations to bundled image sprites, including drifting blossoms, desert lizard, light shafts, mist and lightning. Rain and weather state, thunder callbacks and particle motion still use their original timing; tint/flash overlays remain compositing. The former detailed branching lightning is replaced by a simplified bolt silhouette, tinted white at render time; a more natural CC0 bolt sprite would improve fidelity.

| Asset | Creator and source | Dimensions | Bytes |
| --- | --- | --- | ---: |
| blossom.svg | zeimusu, https://openclipart.org/detail/3366/sakura | 169.06 × 150.30 viewBox | 14171 |
| lizard.svg | GDJ, https://openclipart.org/detail/277644/lizard-silhouette | 2697.91 × 1394.50 viewBox | 6378 |
| lightning.svg | NicholasJudy456, https://openclipart.org/detail/257626/lightning-bolt | 503 × 399 viewBox | 2757 |

All three were inspected on a colored background and are released on Openclipart under CC0. The asset-backed lanterns no longer have painted strings; the simplified light sprites replace dandelion seeds and dust. Visual review of every biome remains outstanding.
