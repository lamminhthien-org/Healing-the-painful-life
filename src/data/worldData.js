/* ---------- World Props, Critters, Stars, Clouds & Biome Levels ---------- */
export const SIGNPOSTS = [
  { x: 340 },
  { x: 780 },
  { x: 1240 },
  { x: 1690 },
  { x: 2140 },
  { x: 2590 },
  { x: 3030 },
  { x: 3430 },
];

// Background far trees (0.64x parallax)
export const FAR_TREES = [
  { x: 120, w: 68, h: 148 },
  { x: 540, w: 62, h: 134 },
  { x: 960, w: 72, h: 156 },
  { x: 1420, w: 64, h: 138 },
  { x: 1860, w: 74, h: 160 },
  { x: 2300, w: 60, h: 130 },
  { x: 2740, w: 70, h: 152 },
  { x: 3200, w: 66, h: 144 },
];

// Ground props sitting flush on the grass top edge (with AO shadow width)
export const MID_PROPS = [
  { type: 'tree', x: 220, w: 94, h: 204, ao: 66 },
  { type: 'bush', x: 460, w: 108, h: 108, ao: 88 },
  { type: 'flower', x: 560, w: 48, h: 48, ao: 34 },
  { type: 'tree', x: 900, w: 86, h: 186, ao: 60 },
  { type: 'bush', x: 1080, w: 96, h: 96, ao: 78 },
  { type: 'flower', x: 1155, w: 44, h: 44, ao: 30 },
  { type: 'tree', x: 1520, w: 94, h: 204, ao: 66 },
  { type: 'bush', x: 1790, w: 116, h: 116, ao: 92 },
  { type: 'flower', x: 1900, w: 48, h: 48, ao: 34 },
  { type: 'tree', x: 2270, w: 88, h: 191, ao: 62 },
  { type: 'bush', x: 2430, w: 104, h: 104, ao: 84 },
  { type: 'flower', x: 2515, w: 46, h: 46, ao: 32 },
  { type: 'tree', x: 2820, w: 96, h: 208, ao: 68 },
  { type: 'bush', x: 3120, w: 112, h: 112, ao: 90 },
  { type: 'flower', x: 3230, w: 48, h: 48, ao: 34 },
  { type: 'tree', x: 3530, w: 84, h: 182, ao: 58 },
];

export const PROP_ASSETS = {
  tree: 'assets/world/prop-tree.png',
  bush: 'assets/world/prop-bush.png',
  flower: 'assets/world/prop-flower.png',
  sign: 'assets/world/prop-sign.png',
};

export const BIOME_PROP_ASSETS = {
  farTree: {
    meadow: 'assets/sourced-props/tree-long.png',
    desert: 'assets/biomes/desert/prop-big-1.png',
    snow: 'assets/biomes/snow/prop-big-1.png',
    autumn: 'assets/sourced-props/tree-pine-orange.png',
    forest: 'assets/sourced-props/tree-pine.png',
    coast: 'assets/biomes/desert/prop-big-1.png',
    asia: 'assets/biomes/autumn/prop-big-1.png',
    storm: 'assets/biomes/snow/prop-big-1.png',
    ruins: 'assets/biomes/autumn/prop-big-1.png',
    gale: 'assets/biomes/snow/prop-big-1.png',
    halong: 'assets/sourced-props/tree-long.png',
    hoian: 'assets/sourced-props/tree-long.png',
    hanoi: 'assets/sourced-props/tree-long.png',
    sapa: 'assets/sourced-props/tree-long.png',
  },
  tree: {
    meadow: 'assets/world/prop-tree.png',
    desert: 'assets/biomes/desert/prop-big-1.png',
    snow: 'assets/biomes/snow/prop-big-1.png',
    autumn: 'assets/biomes/autumn/prop-big-1.png',
    forest: 'assets/sourced-props/tree-pine.png',
    coast: 'assets/biomes/desert/prop-big-1.png',
    asia: 'assets/biomes/autumn/prop-big-1.png',
    storm: 'assets/biomes/snow/prop-big-1.png',
    ruins: 'assets/biomes/autumn/prop-big-1.png',
    gale: 'assets/biomes/snow/prop-big-1.png',
    halong: 'assets/biomes/desert/prop-big-1.png',
    hoian: 'assets/sourced-props/tree-long.png',
    hanoi: 'assets/world/prop-tree.png',
    sapa: 'assets/biomes/autumn/prop-big-1.png',
  },
  bush: {
    meadow: 'assets/world/prop-bush.png',
    desert: 'assets/biomes/desert/prop-bush.png',
    snow: 'assets/biomes/snow/prop-bush.png',
    autumn: 'assets/biomes/autumn/prop-bush.png',
    forest: 'assets/world/prop-bush.png',
    coast: 'assets/biomes/desert/prop-bush.png',
    asia: 'assets/world/prop-bush.png',
    storm: 'assets/biomes/snow/prop-bush.png',
    ruins: 'assets/biomes/autumn/prop-bush.png',
    gale: 'assets/biomes/snow/prop-bush.png',
    halong: 'assets/world/prop-bush.png',
    hoian: 'assets/world/prop-bush.png',
    hanoi: 'assets/world/prop-bush.png',
    sapa: 'assets/world/prop-bush.png',
  },
  flower: {
    meadow: 'assets/world/prop-flower.png',
    desert: 'assets/biomes/desert/prop-small.png',
    snow: 'assets/biomes/snow/prop-small.png',
    autumn: 'assets/biomes/autumn/prop-small.png',
    forest: 'assets/world/prop-flower.png',
    coast: 'assets/biomes/desert/prop-small.png',
    asia: 'assets/world/prop-flower.png',
    storm: 'assets/biomes/snow/prop-small.png',
    ruins: 'assets/biomes/autumn/prop-small.png',
    gale: 'assets/biomes/snow/prop-small.png',
    halong: 'assets/world/prop-flower.png',
    hoian: 'assets/world/prop-flower.png',
    hanoi: 'assets/world/prop-flower.png',
    sapa: 'assets/world/prop-flower.png',
  },
};

// Peaceful background critters (zero collision, pure living world)
export const SNAILS_DATA = [
  { baseX: 480, range: 130, speed: 15, phase: 0.3, dir: 1, size: 42 },
  { baseX: 1380, range: 150, speed: 13, phase: 1.7, dir: -1, size: 40 },
  { baseX: 2340, range: 140, speed: 16, phase: 2.9, dir: 1, size: 44 },
  { baseX: 3260, range: 120, speed: 14, phase: 4.1, dir: -1, size: 42 },
];

export const BEES_DATA = [
  { baseX: 560, baseY: 78, rangeX: 90, bobAmp: 16, speed: 34, phase: 0.4, size: 32 },
  { baseX: 1155, baseY: 88, rangeX: 110, bobAmp: 20, speed: 40, phase: 1.8, size: 30 },
  { baseX: 1900, baseY: 74, rangeX: 100, bobAmp: 18, speed: 36, phase: 3.1, size: 34 },
  { baseX: 2515, baseY: 84, rangeX: 105, bobAmp: 16, speed: 38, phase: 4.5, size: 30 },
  { baseX: 3230, baseY: 80, rangeX: 95, bobAmp: 18, speed: 32, phase: 5.4, size: 32 },
];

export const FROGS_DATA = [
  { x: 960, phase: 0.5, hopInterval: 4.8, size: 42 },
  { x: 1850, phase: 2.1, hopInterval: 5.6, size: 44 },
  { x: 2940, phase: 3.7, hopInterval: 5.2, size: 40 },
];

// Floating stars (zero score, pure joy + gentle chime)
export const STARS_DATA = [
  { x: 430, y: 58, phase: 0.2 },
  { x: 680, y: 122, phase: 1.4 },
  { x: 1020, y: 54, phase: 2.3 },
  { x: 1380, y: 128, phase: 0.8 },
  { x: 1760, y: 60, phase: 3.1 },
  { x: 2040, y: 120, phase: 4.0 },
  { x: 2380, y: 56, phase: 2.7 },
  { x: 2710, y: 126, phase: 1.9 },
  { x: 3160, y: 58, phase: 5.1 },
  { x: 3340, y: 116, phase: 3.8 },
];

export const CLOUDS_DATA = [
  { src: 'assets/world/prop-cloud-1.png', x: 80, y: 84, w: 174, drift: 9 },
  { src: 'assets/world/prop-cloud-2.png', x: 370, y: 168, w: 148, drift: 7 },
  { src: 'assets/world/prop-cloud-1.png', x: 690, y: 74, w: 192, drift: 11 },
  { src: 'assets/world/prop-cloud-2.png', x: 1030, y: 152, w: 138, drift: 6.5 },
  { src: 'assets/world/prop-cloud-1.png', x: 1370, y: 98, w: 166, drift: 8.5 },
  { src: 'assets/world/prop-cloud-2.png', x: 1690, y: 184, w: 142, drift: 7.2 },
  { src: 'assets/world/prop-cloud-1.png', x: 1980, y: 112, w: 158, drift: 10 },
];

export const BIOME_GROUND_ASSETS = {
  meadow: 'assets/world/tile-dirt.png',
  desert: 'assets/biomes/desert/tile-fill.png',
  snow: 'assets/biomes/snow/tile-fill.png',
  autumn: 'assets/biomes/autumn/tile-fill.png',
  forest: 'assets/world/tile-dirt.png',
  coast: 'assets/biomes/desert/tile-fill.png',
  asia: 'assets/biomes/snow/tile-fill.png',
  storm: 'assets/biomes/snow/tile-fill.png',
  ruins: 'assets/biomes/autumn/tile-fill.png',
  gale: 'assets/biomes/desert/tile-fill.png',
  halong: 'assets/biomes/desert/tile-fill.png',
  hoian: 'assets/biomes/autumn/tile-fill.png',
  hanoi: 'assets/world/tile-dirt.png',
  sapa: 'assets/world/tile-dirt.png',
};

// Per-biome curved mountain/hill terrain + floating ledges, gentle thorns & contextual NPCs
// Ledge heights are expressed as `offsetY` above the curved ground directly beneath the ledge center.
export const BIOME_LEVELS = {
  meadow: {
    blocks: [],
    ledges: [
      { x: 1290, w: 136, offsetY: 74 },
      { x: 1475, w: 136, offsetY: 128 },
      { x: 2860, w: 152, offsetY: 78 },
    ],
    thorns: [
      { x: 2620, w: 46 },
    ],
    npcs: [
      { id: 'meadow-rest', type: 'rest', x: 700, facing: -1 },
      { id: 'meadow-guide', type: 'guide', x: 1025, facing: 1 },
      { id: 'meadow-outlook', type: 'outlook', x: 2210, facing: 1 },
    ],
  },
  desert: {
    blocks: [],
    ledges: [
      { x: 1410, w: 142, offsetY: 74 },
      { x: 1620, w: 158, offsetY: 124 },
      { x: 1840, w: 132, offsetY: 74 },
    ],
    thorns: [
      { x: 2140, w: 46 },
    ],
    npcs: [
      { id: 'desert-rest', type: 'rest', x: 700, facing: -1 },
      { id: 'desert-guide', type: 'guide', x: 1105, facing: 1 },
      { id: 'desert-outlook', type: 'outlook', x: 2720, facing: 1 },
    ],
  },
  snow: {
    blocks: [],
    ledges: [
      { x: 1540, w: 128, offsetY: 78 },
      { x: 1730, w: 142, offsetY: 134 },
      { x: 1930, w: 128, offsetY: 78 },
    ],
    thorns: [
      { x: 2260, w: 46 },
    ],
    npcs: [
      { id: 'snow-outlook', type: 'outlook', x: 855, facing: 1 },
      { id: 'snow-guide', type: 'guide', x: 1235, facing: 1 },
      { id: 'snow-rest', type: 'rest', x: 2765, facing: -1 },
    ],
  },
  autumn: {
    blocks: [],
    ledges: [
      { x: 1380, w: 142, offsetY: 74 },
      { x: 1590, w: 142, offsetY: 126 },
      { x: 2880, w: 160, offsetY: 80 },
    ],
    thorns: [
      { x: 2620, w: 46 },
    ],
    npcs: [
      { id: 'autumn-rest', type: 'rest', x: 700, facing: -1 },
      { id: 'autumn-guide', type: 'guide', x: 1065, facing: 1 },
      { id: 'autumn-outlook', type: 'outlook', x: 2170, facing: 1 },
    ],
  },
  forest: {
    blocks: [],
    ledges: [
      { x: 1340, w: 138, offsetY: 76 },
      { x: 1560, w: 148, offsetY: 130 },
      { x: 2840, w: 148, offsetY: 76 },
    ],
    thorns: [
      { x: 2440, w: 44 },
    ],
    npcs: [
      { id: 'forest-rest', type: 'rest', x: 760, facing: -1 },
      { id: 'forest-guide', type: 'guide', x: 1120, facing: 1 },
      { id: 'forest-outlook', type: 'outlook', x: 2220, facing: 1 },
    ],
  },
  coast: {
    blocks: [],
    ledges: [
      { x: 1420, w: 150, offsetY: 70 },
      { x: 1660, w: 144, offsetY: 118 },
      { x: 2920, w: 150, offsetY: 72 },
    ],
    thorns: [
      { x: 2560, w: 44 },
    ],
    npcs: [
      { id: 'coast-rest', type: 'rest', x: 720, facing: -1 },
      { id: 'coast-outlook', type: 'outlook', x: 1180, facing: 1 },
      { id: 'coast-guide', type: 'guide', x: 2290, facing: 1 },
    ],
  },
  asia: {
    blocks: [],
    ledges: [
      { x: 1360, w: 140, offsetY: 74 },
      { x: 1580, w: 150, offsetY: 126 },
      { x: 2860, w: 146, offsetY: 76 },
    ],
    thorns: [
      { x: 2490, w: 44 },
    ],
    npcs: [
      { id: 'asia-rest', type: 'rest', x: 740, facing: -1 },
      { id: 'asia-guide', type: 'guide', x: 1140, facing: 1 },
      { id: 'asia-outlook', type: 'outlook', x: 2260, facing: 1 },
    ],
  },
  storm: {
    blocks: [],
    ledges: [
      { x: 1380, w: 142, offsetY: 78 },
      { x: 1620, w: 138, offsetY: 132 },
      { x: 2880, w: 152, offsetY: 82 },
    ],
    thorns: [
      { x: 2320, w: 48 },
    ],
    npcs: [
      { id: 'storm-guide', type: 'guide', x: 960, facing: 1 },
      { id: 'storm-rest', type: 'rest', x: 1980, facing: -1 },
      { id: 'storm-outlook', type: 'outlook', x: 2660, facing: 1 },
    ],
  },
  ruins: {
    blocks: [],
    ledges: [
      { x: 1340, w: 140, offsetY: 72 },
      { x: 1580, w: 146, offsetY: 120 },
      { x: 2820, w: 150, offsetY: 74 },
    ],
    thorns: [
      { x: 2480, w: 44 },
    ],
    npcs: [
      { id: 'ruins-rest', type: 'rest', x: 760, facing: -1 },
      { id: 'ruins-outlook', type: 'outlook', x: 1460, facing: 1 },
      { id: 'ruins-guide', type: 'guide', x: 2320, facing: 1 },
    ],
  },
  gale: {
    blocks: [],
    ledges: [
      { x: 1400, w: 136, offsetY: 80 },
      { x: 1640, w: 138, offsetY: 134 },
      { x: 2920, w: 148, offsetY: 78 },
    ],
    thorns: [
      { x: 2240, w: 48 },
    ],
    npcs: [
      { id: 'gale-guide', type: 'guide', x: 1020, facing: 1 },
      { id: 'gale-rest', type: 'rest', x: 1920, facing: -1 },
      { id: 'gale-outlook', type: 'outlook', x: 2740, facing: 1 },
    ],
  },
  halong: {
    blocks: [],
    ledges: [
      { x: 1380, w: 146, offsetY: 72 },
      { x: 1610, w: 144, offsetY: 120 },
      { x: 2880, w: 150, offsetY: 74 },
    ],
    thorns: [
      { x: 2520, w: 44 },
    ],
    npcs: [
      { id: 'halong-rest', type: 'rest', x: 740, facing: -1 },
      { id: 'halong-outlook', type: 'outlook', x: 1180, facing: 1 },
      { id: 'halong-guide', type: 'guide', x: 2260, facing: 1 },
    ],
  },
  hoian: {
    blocks: [],
    ledges: [
      { x: 1360, w: 144, offsetY: 72 },
      { x: 1590, w: 148, offsetY: 122 },
      { x: 2860, w: 148, offsetY: 74 },
    ],
    thorns: [
      { x: 2480, w: 44 },
    ],
    npcs: [
      { id: 'hoian-rest', type: 'rest', x: 720, facing: -1 },
      { id: 'hoian-guide', type: 'guide', x: 1140, facing: 1 },
      { id: 'hoian-outlook', type: 'outlook', x: 2280, facing: 1 },
    ],
  },
  hanoi: {
    blocks: [],
    ledges: [
      { x: 1350, w: 142, offsetY: 72 },
      { x: 1580, w: 144, offsetY: 124 },
      { x: 2840, w: 148, offsetY: 74 },
    ],
    thorns: [
      { x: 2500, w: 44 },
    ],
    npcs: [
      { id: 'hanoi-rest', type: 'rest', x: 740, facing: -1 },
      { id: 'hanoi-guide', type: 'guide', x: 1120, facing: 1 },
      { id: 'hanoi-outlook', type: 'outlook', x: 2240, facing: 1 },
    ],
  },
  sapa: {
    blocks: [],
    ledges: [
      { x: 1380, w: 140, offsetY: 76 },
      { x: 1620, w: 146, offsetY: 128 },
      { x: 2880, w: 148, offsetY: 78 },
    ],
    thorns: [
      { x: 2460, w: 44 },
    ],
    npcs: [
      { id: 'sapa-rest', type: 'rest', x: 760, facing: -1 },
      { id: 'sapa-outlook', type: 'outlook', x: 1180, facing: 1 },
      { id: 'sapa-guide', type: 'guide', x: 2300, facing: 1 },
    ],
  },
};
