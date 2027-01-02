/* =========================================================================
 * Terrain Math — Rolling hills, slopes, wrapping, and biome rim bounds
 * for "Hồi Âm Con Đường" (Echoes of the Path).
 *
 * Matches Peaceful Walk's gentle rolling feel while softly flattening
 * world edges and the boss combat arena (x ≈ 2000..3100) so combat footing
 * and ground telegraphs always stay crisp and fair.
 * ========================================================================= */

export function mod(n, m) {
  if (!m) return 0;
  return ((n % m) + m) % m;
}

export function clamp(v, min, max) {
  return v < min ? min : v > max ? max : v;
}

export function lerp(a, b, t) {
  return a + (b - a) * t;
}

export function wrappedDelta(worldX, refX, span) {
  if (!span) return worldX - refX;
  let d = mod(worldX - refX, span);
  if (d > span * 0.5) d -= span;
  return d;
}

function smoothstep(edge0, edge1, x) {
  const t = clamp((x - edge0) / (edge1 - edge0 || 1), 0, 1);
  return t * t * (3 - 2 * t);
}

const BIOME_HILL_PROFILES = {
  meadow: { amp1: 18, f1: 2, amp2: 8, f2: 5, base: 0 },
  forest: { amp1: 22, f1: 2, amp2: 10, f2: 4, base: 2 },
  autumn: { amp1: 20, f1: 2, amp2: 9, f2: 5, base: 0 },
  desert: { amp1: 24, f1: 2, amp2: 8, f2: 3, base: 4 },
  snow: { amp1: 22, f1: 2, amp2: 9, f2: 4, base: 2 },
  sapa: { amp1: 26, f1: 2, amp2: 11, f2: 5, base: 4 },
  asia: { amp1: 16, f1: 2, amp2: 7, f2: 5, base: 0 },
  coast: { amp1: 10, f1: 2, amp2: 4, f2: 4, base: -2 },
  halong: { amp1: 9, f1: 2, amp2: 4, f2: 4, base: -2 },
  hoian: { amp1: 6, f1: 2, amp2: 2.5, f2: 4, base: 0 },
  hanoi: { amp1: 5, f1: 2, amp2: 2.5, f2: 4, base: 0 },
};

const TERRAIN_RIM_KINDS = {
  meadow: 'grass',
  forest: 'grass',
  asia: 'grass',
  hanoi: 'grass',
  sapa: 'grass',
  desert: 'sand',
  coast: 'sand',
  halong: 'sand',
  snow: 'snow',
  autumn: 'autumn',
  hoian: 'autumn',
};

// Measured visible bounds from `public/assets/terrain/rim-*.webp` (320px tall strips).
const BIOME_RIM_META = {
  grass: {
    kind: 'grass',
    yFrac: 150 / 320,
    hFrac: 49 / 320,
    cap: '#728c54',
    rim: '#b7cb89',
    shadow: '#465e36',
  },
  sand: {
    kind: 'sand',
    yFrac: 138 / 320,
    hFrac: 64 / 320,
    cap: '#d9c29a',
    rim: '#f0dfba',
    shadow: '#ae8c64',
  },
  snow: {
    kind: 'snow',
    yFrac: 142 / 320,
    hFrac: 63 / 320,
    cap: '#bed2db',
    rim: '#eef8fa',
    shadow: '#7895a5',
  },
  autumn: {
    kind: 'autumn',
    yFrac: 129 / 320,
    hFrac: 71 / 320,
    cap: '#a78050',
    rim: '#d5b277',
    shadow: '#755538',
  },
};

export function getBiomeRimMeta(biome) {
  const kind = TERRAIN_RIM_KINDS[biome] || 'grass';
  return BIOME_RIM_META[kind];
}

export function getGroundHeightAt(worldX, biome, worldWidth = 3400) {
  const prof = BIOME_HILL_PROFILES[biome] || BIOME_HILL_PROFILES.meadow;
  const span = Math.max(800, worldWidth || 3400);
  const x = clamp(worldX, 0, span);
  const u = (x / span) * Math.PI * 2;

  const raw =
    prof.base +
    Math.sin(u * prof.f1 + 0.4) * prof.amp1 +
    Math.sin(u * prof.f2 + 1.3) * prof.amp2;

  // Softly flatten left and right world edges (entry shrine & exit portal gate)
  const leftEdge = smoothstep(0, 260, x);
  const rightEdge = 1 - smoothstep(span - 260, span, x);
  const edgeWeight = Math.min(leftEdge, rightEdge);

  // Softly flatten the boss arena around x = 2000..3100 (scales proportionally for other spans)
  const arenaStart = span * (2000 / 3400);
  const arenaEnd = span * (3100 / 3400);
  const ramp = Math.min(200, span * 0.06);
  const enterArena = smoothstep(arenaStart - ramp, arenaStart + ramp * 0.5, x);
  const exitArena = 1 - smoothstep(arenaEnd - ramp * 0.5, arenaEnd + ramp, x);
  const arenaFactor = 1 - Math.min(enterArena, exitArena) * 0.92;

  return raw * lerp(0.18, 1, edgeWeight) * arenaFactor;
}

export function getSlopeAngleDeg(worldX, biome, worldWidth = 3400) {
  const dx = 14;
  const h0 = getGroundHeightAt(worldX - dx, biome, worldWidth);
  const h1 = getGroundHeightAt(worldX + dx, biome, worldWidth);
  // Higher ground height means smaller screen Y, so negate for canvas rotation
  const rad = Math.atan2(-(h1 - h0), dx * 2);
  return clamp((rad * 180) / Math.PI, -14, 14);
}
