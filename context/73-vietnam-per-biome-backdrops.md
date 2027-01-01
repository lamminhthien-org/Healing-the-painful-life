# Per-biome Vietnam backdrops

Problem: Hạ Long, Hội An and Hà Nội all reused `vietnam-valley.png` (stilt houses + rice terraces), so Hạ Long showed terraces and no islands.

Fix: `drawScenicRidges` in `src/engine/canvas/sceneDepth.js` now maps `halong`, `hoian`, `hanoi` to their own paintings (Sa Pa / Asia keep the valley art).

New assets (`public/assets/atmosphere/`, 1600×533 PNG, sky faded to transparent, generated for this project with AI image generation, no third-party licence):
- `halong-bay.png` (~1.4 MB) – karst islands, junk boats
- `hoian-town.png` (~1.7 MB) – riverside shophouses, lanterns, Chùa Cầu
- `hanoi-lake.png` (~1.6 MB) – Hồ Hoàn Kiếm, Tháp Rùa, Thê Húc bridge

Verified with headless Chrome (390×800) for halong, hoian, hanoi, sapa: all render with correct scenery, no terraces outside Sa Pa.
