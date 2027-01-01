# Canvas icons and sky sprites

The sun and crescent moon use Kenney's [Background Elements Redux](https://kenney.nl/assets/background-elements-redux), CC0 1.0, downloaded from the [OpenGameArt archive mirror](https://opengameart.org/sites/default/files/Background%20Elements%20Redux.zip). The unmodified retina PNGs are `sun.png` (168 × 168, 2,467 bytes) and `moon.png` (156 × 160, 2,992 bytes); the original license is included in `public/assets/celestial/`. Existing code continues to composite the sky and lighting.

Biome sign and emotion icons use locally bundled unmodified [Lucide icons](https://github.com/lucide-icons/lucide/tree/main/icons), by Lucide contributors, ISC licensed. The included `public/assets/canvas-icons/LICENSE.txt` contains the complete notice, including the Feather MIT notice. The 24 × 24 SVGs are `leaf.svg` (412 bytes), `sun.svg` (485), `snowflake.svg` (596), `tree-pine.svg` (404), `flower-2.svg` (501), `cloud-lightning.svg` (312), `landmark.svg` (432), `wind.svg` (336), `mountain.svg` (373), `house.svg` (383), `droplets.svg` (465) and `sparkles.svg` (567). Icons are positioned and tinted at render time.

The previous calm breathing aura no longer draws its own procedural shape; the separate existing player glow remains. Some bespoke animation detail is replaced by the icon sprites.

Validation: the production build, modified JavaScript syntax checks, `git diff --check`, and local image-path checks passed. A headless Chrome screenshot attempt timed out; the new celestial artwork, simplified lightning and all biome-specific scenes still require browser visual review.
