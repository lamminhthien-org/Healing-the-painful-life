# Forest backdrop assets

The forest living backdrop now composites two locally bundled tree sprites in scrolling layers instead of constructing hills, trees, wildlife and mist with canvas paths. The existing sky, parallax and foreground continue to render separately. Animated deer and owl silhouettes were removed because this pack does not contain matching wildlife assets.

- Source: [Background Elements Redux](https://kenney.nl/assets/background-elements-redux), original archive mirrored at [OpenGameArt](https://opengameart.org/sites/default/files/Background%20Elements%20Redux.zip).
- Creator: Kenney. License: [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/); the original notice is bundled with the images.
- `public/assets/backdrops/kenney-forest/pine.png`: archive `PNG/Retina/treePine.png`, 212 × 508 pixels, 4,714 bytes.
- `public/assets/backdrops/kenney-forest/tree.png`: archive `PNG/Retina/tree.png`, 188 × 408 pixels, 5,086 bytes.
- Images are unchanged; drawing scales, colors and scroll speed vary with depth and time of day.
- Verification: `node --check src/engine/canvas/backdropNature.js` and `npm run build` passed. The build reports its existing large-chunk advisory. Visual comparison in the running game was not completed.
