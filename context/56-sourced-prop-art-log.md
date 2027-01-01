# Sourced world props

## 2027-01-01

Replaced the runtime-generated flora and Vietnam prop drawings with already bundled biome sprites and three additional locally bundled tree sprites. The existing sprite mappings and source/license records are in `context/02-assets-log.md` and `context/biomes/`. Props retain their camera movement, positioning, time-of-day tint, and wind sway. Replaced distant castle placeholders with trees to keep the scenery legible. This trades some bespoke biome-specific objects for licensed asset art; more specific art is still needed for the Vietnam scenes and lanterns.

The added images come from Kenney's Background Elements Redux, distributed under CC0 1.0 (https://kenney.nl/assets/background-elements-redux). Mirror source is the ETdoFresh/kenney.nl repository:

| Local file | Source | Dimensions | Bytes |
| --- | --- | --- | ---: |
| `public/assets/sourced-props/tree-long.png` | https://raw.githubusercontent.com/ETdoFresh/kenney.nl/master/background-elements-redux/PNG/Default/treeLong.png | 82 × 249 | 2,085 |
| `public/assets/sourced-props/tree-pine.png` | https://raw.githubusercontent.com/ETdoFresh/kenney.nl/master/background-elements-redux/PNG/Default/treePine.png | 106 × 254 | 2,562 |
| `public/assets/sourced-props/tree-pine-orange.png` | https://raw.githubusercontent.com/ETdoFresh/kenney.nl/master/background-elements-redux/PNG/Default/treePineOrange.png | 106 × 254 | 2,820 |

Validated modified JavaScript with `node --check` and ran `npm run build`; Vite completed with its existing chunk-size warning. The PNGs have transparent backgrounds and use the same flat illustrated visual language as the existing Kenney assets. Browser comparison remains necessary for the complete scene.

A headless Chrome smoke check rendered the Hội An scene. It exposed oversized ground-level lanterns, so those mappings were changed to tree, bush and flower assets. A complete visual comparison of all biome and time combinations remains outstanding.
