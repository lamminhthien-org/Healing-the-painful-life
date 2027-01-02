/* =========================================================================
 * Per-biome road NPC styling, placement variety & sprite override map.
 * Each biome configures its own companion roster, tint harmony, halo glow,
 * and scale. Future custom biome NPC sprites can be dropped straight into
 * `sprite` without changing drawNpcs().
 * ========================================================================= */

const BIOME_NPC_VARIANTS = {
  meadow: {
    rest: { tint: '', glow: 'rgba(182,226,255,0.28)', scale: 1.0 },
    guide: { tint: '', glow: 'rgba(255,216,138,0.34)', scale: 1.0 },
    outlook: { tint: '', glow: 'rgba(216,204,255,0.28)', scale: 1.0 },
  },
  autumn: {
    rest: { tint: 'sepia(0.18) saturate(1.08) brightness(0.98)', glow: 'rgba(255,196,120,0.32)', scale: 1.0 },
    guide: { tint: 'sepia(0.22) saturate(1.12) brightness(0.96)', glow: 'rgba(255,180,96,0.38)', scale: 1.04 },
    outlook: { tint: 'sepia(0.16) hue-rotate(-10deg) saturate(1.05)', glow: 'rgba(255,204,142,0.30)', scale: 0.98 },
  },
  forest: {
    rest: { tint: 'saturate(0.86) brightness(0.92) hue-rotate(8deg)', glow: 'rgba(162,224,186,0.30)', scale: 0.96 },
    guide: { tint: 'saturate(0.92) brightness(0.94)', glow: 'rgba(255,222,126,0.38)', scale: 1.05 },
    outlook: { tint: 'saturate(0.84) brightness(0.90) hue-rotate(10deg)', glow: 'rgba(176,214,200,0.28)', scale: 0.96 },
  },
  snow: {
    rest: { tint: 'saturate(0.76) brightness(1.06) hue-rotate(12deg)', glow: 'rgba(206,234,255,0.38)', scale: 1.04 },
    guide: { tint: 'saturate(0.74) brightness(1.04) hue-rotate(14deg)', glow: 'rgba(255,232,172,0.36)', scale: 0.98 },
    outlook: { tint: 'saturate(0.80) brightness(1.05) hue-rotate(16deg)', glow: 'rgba(210,224,255,0.34)', scale: 1.02 },
  },
  coast: {
    rest: { tint: 'brightness(1.05) saturate(0.92) hue-rotate(6deg)', glow: 'rgba(166,232,240,0.34)', scale: 0.98 },
    guide: { tint: 'brightness(1.04) saturate(0.95)', glow: 'rgba(255,226,158,0.32)', scale: 1.0 },
    outlook: { tint: 'brightness(1.06) saturate(0.90) hue-rotate(8deg)', glow: 'rgba(182,228,255,0.34)', scale: 1.04 },
  },
  desert: {
    rest: { tint: 'sepia(0.28) saturate(1.06) brightness(0.99)', glow: 'rgba(255,214,148,0.34)', scale: 0.98 },
    guide: { tint: 'sepia(0.32) saturate(1.10) brightness(0.96)', glow: 'rgba(255,198,112,0.38)', scale: 1.04 },
    outlook: { tint: 'sepia(0.26) saturate(1.04) brightness(0.98)', glow: 'rgba(255,220,164,0.32)', scale: 1.0 },
  },
  asia: {
    rest: { tint: 'sepia(0.10) hue-rotate(-14deg) saturate(0.96) brightness(1.02)', glow: 'rgba(255,204,224,0.34)', scale: 0.98 },
    guide: { tint: 'sepia(0.12) hue-rotate(-8deg) saturate(1.02)', glow: 'rgba(255,200,156,0.38)', scale: 1.06 },
    outlook: { tint: 'hue-rotate(-12deg) saturate(0.92) brightness(1.01)', glow: 'rgba(240,202,244,0.32)', scale: 0.98 },
  },
  hoian: {
    rest: { tint: 'sepia(0.14) saturate(1.04) brightness(1.01)', glow: 'rgba(255,208,136,0.36)', scale: 0.98 },
    guide: { tint: 'sepia(0.10) saturate(1.08)', glow: 'rgba(255,192,102,0.44)', scale: 1.08 },
    outlook: { tint: 'sepia(0.12) saturate(1.02)', glow: 'rgba(255,218,162,0.34)', scale: 0.98 },
  },
  hanoi: {
    rest: { tint: 'saturate(0.90) sepia(0.10) brightness(0.99)', glow: 'rgba(232,216,166,0.32)', scale: 0.96 },
    guide: { tint: 'saturate(0.94) sepia(0.12)', glow: 'rgba(255,208,128,0.40)', scale: 1.05 },
    outlook: { tint: 'saturate(0.88) hue-rotate(6deg)', glow: 'rgba(202,222,214,0.32)', scale: 1.02 },
  },
  halong: {
    rest: { tint: 'saturate(0.88) brightness(1.04) hue-rotate(10deg)', glow: 'rgba(170,228,224,0.34)', scale: 0.98 },
    guide: { tint: 'saturate(0.92) brightness(1.02)', glow: 'rgba(255,222,148,0.34)', scale: 1.02 },
    outlook: { tint: 'saturate(0.86) brightness(1.04) hue-rotate(12deg)', glow: 'rgba(182,226,242,0.36)', scale: 1.04 },
  },
  sapa: {
    rest: { tint: 'saturate(0.82) brightness(0.97) hue-rotate(12deg)', glow: 'rgba(196,228,218,0.32)', scale: 1.0 },
    guide: { tint: 'saturate(0.88) brightness(0.96) hue-rotate(4deg)', glow: 'rgba(255,218,144,0.36)', scale: 1.04 },
    outlook: { tint: 'saturate(0.84) brightness(0.98) hue-rotate(14deg)', glow: 'rgba(206,218,242,0.34)', scale: 1.02 },
  },
};

export function getBiomeNpcVariant(biome, type) {
  const table = BIOME_NPC_VARIANTS[biome] || BIOME_NPC_VARIANTS.meadow;
  return table[type] || BIOME_NPC_VARIANTS.meadow[type] || { tint: '', glow: 'rgba(255,232,190,0.28)', scale: 1.0 };
}

export { BIOME_NPC_VARIANTS };
