# Canvas artwork audit

The renderer currently uses both bundled images and artwork drawn in JavaScript. The user requested downloaded 2D artwork throughout the canvas folder. Replacing every visual requires suitable assets across all 14 biomes; game positioning, collision geometry, image compositing and animation still need code.

- `backdropNature.js`, `backdropWorlds.js`, `backdropVietnam.js`: procedural biome backdrops dispatched by `livingBackdrop.js`.
- `props.js`, `propsVietnam.js`: procedural trees, plants, lamps, landmarks, terrain decorations, ledges and hazards.
- `livingMidground.js`: decorative animals, leaves, lanterns and atmosphere.
- `particleAndWeather.js`: weather, birds, stars and other particles.
- `fxAndIcons.js`: icons and decorative sprites.
- `worldEntities.js`: placement of entities and scenery, plus terrain rendering; terrain geometry must remain aligned with collisions.
- `renderer.js`: scene orchestration, sky, celestial bodies and lighting.
- `assetCache.js`: image loading, tinting, tiling and compositing helpers.
- `skyThemes.js`, `skyThemesVietnam.js`: color and asset data, not procedural artwork.

See task-specific asset logs for completed replacements and their licenses. Remaining procedural art needs biome-appropriate licensed artwork and visual review before removal.
