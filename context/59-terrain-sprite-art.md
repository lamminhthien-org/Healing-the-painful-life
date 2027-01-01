# Terrain sprites

Ground-edge details and one-way platform visuals now use the already bundled biome flower and terrain tiles documented in `context/02-assets-log.md` and `context/biomes/`. Placement follows the existing collision surface and platform width. Snow hazards use the following downloaded asset; other thorn drawings remain until a natural-looking, clearly licensed alternative is found.

- `public/assets/sourced-hazards/spikes.png`: Kenney, [New Platformer Pack](https://kenney.nl/assets/new-platformer-pack), CC0 1.0. Downloaded from the [CC0 archive mirror](https://github.com/bill2432/kenney-2d-mirror); original `Sprites/Tiles/Double/spikes.png`, 128 × 128 pixels, 1,469 bytes. Original license notice is bundled alongside the image.

Validation: modified JavaScript passed `node --check`, `git diff --check` passed, and the production Vite build succeeded. A headless Chrome smoke check rendered the autumn scene; it revealed dark particle halos, subsequently addressed with screen compositing. The follow-up screenshot did not complete, so the blend and all biome/platform combinations still need visual verification.
