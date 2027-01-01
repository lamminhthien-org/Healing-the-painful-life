# Inhabited landscapes

Added detailed, biome-specific distant scenery: a woodland village with waterfall, an alpine settlement, desert dunes with an oasis and caravan, a Vietnamese mountain valley with stilt houses, rice terraces and waterfall, and a coastal fishing settlement. Assets form complete landscapes, with the buildings and vegetation grounded in the artwork. The ridge compositor fades the bottom and overlaps softened side edges to reduce hard seams. Sunset and night variants are tinted at runtime. A slow-moving sailboat sprite is composited over the water in coastal scenes.

Generated for this project with OpenAI image generation (no third-party asset license or attribution): all resized to 1600 × 533 pixels.

| Local asset | Bytes |
| --- | ---: |
| `public/assets/atmosphere/woodland-village.png` | 1,373,457 |
| `public/assets/atmosphere/snow-village.png` | 1,179,409 |
| `public/assets/atmosphere/desert-village.png` | 1,078,940 |
| `public/assets/atmosphere/vietnam-valley.png` | 1,631,985 |
| `public/assets/atmosphere/coastal-village.png` | 917,375 |

`public/assets/atmosphere/sailboat.png` (400 × 454, 16,704 bytes) is an unmodified PNG export of [Sailboat](https://openclipart.org/detail/351861/sailboat), by stuck.media, distributed through Openclipart under its [CC0 dedication](https://openclipart.org/share). It is bundled locally.

Browser verification used Chrome at 1440 × 900 and 390 × 844. The biome selector was exercised for all 11 regions, without JavaScript exceptions or failed HTTP responses. Visual inspection covered meadow, snow, desert, coast, Hội An at night, and meadow on mobile. Production build, syntax checks and `git diff --check` passed. The production build still reports Vite's bundle-size advisory. This project already uses Vite and ES modules, so the new module follows that existing structure.
