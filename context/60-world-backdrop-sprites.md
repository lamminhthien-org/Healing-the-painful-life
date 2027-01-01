# World backdrop sprite replacement

Replaced the procedural coast, Asia, storm, ruins and gale backdrop paintings with locally bundled layered image artwork. Camera parallax and time tint remain. Landmark and wildlife animation has changed: the scenes use approximate illustrative assets and no longer include the former animated waves, boats, lighthouse beam, flags or fires. Visual review of every scene is still required.

The assets are unchanged PNGs, including Openclipart PNG exports. Licenses are listed below:

- Kenney, [Background Elements Redux](https://kenney.nl/assets/background-elements-redux), CC0 1.0, original archive [mirror](https://opengameart.org/sites/default/files/Background%20Elements%20Redux.zip), license notice at `public/assets/backdrops/kenney-forest/LICENSE.txt`: `mountains.png` (1024×400, 5,254 bytes), `treeDead.png` (343×493, 8,309 bytes), `treePineSnow.png` (212×494, 5,954 bytes), `castleSmall.png` (216×170, 2,224 bytes).
- vinish.dev, [Beach and Ocean Background](https://vinish.dev/free-2d-game-assets/beach-background), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), `sea.png` (1920×1080, 58,352 bytes). The in-game renderer crops, scales and tints the seamless sea layer; attribution appears in README.
- j4p4n, [Torii - Shinto Gate](https://openclipart.org/detail/180743/torii---shinto-gate-by-j4p4n-180743), Openclipart public domain, `torii.png` (400×312, 10,952 bytes).
- blotkit, [Coastal Lighthouse](https://openclipart.org/detail/358768), Openclipart public domain, `lighthouse.png` (400×400, 18,892 bytes).

`node --check` and `npm run build` passed; the build has its existing large-chunk warning.

The photographic-looking sea was replaced after browser review. The downloaded pack preview and source sea layer were inspected; the ocean band is rendered from the bottom 440 pixels and repeats across the screen.

A headless Chrome run selected all 14 biomes and reported no page exceptions or failed HTTP responses. The revised illustrated coast and selected nature and world scenes were inspected in screenshots; this is a smoke check, not an exhaustive comparison of time and weather combinations.
