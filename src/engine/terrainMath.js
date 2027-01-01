import { WORLD_WIDTH, PLAYER_HALF_W } from '../data/constants.js';
import { BIOME_LEVELS } from '../data/worldData.js';

/* ---------- Utilities & Terrain Math ---------- */
export function mod(n, m) {
  return ((n % m) + m) % m;
}

export function wrappedDelta(worldX, refX, span = WORLD_WIDTH) {
  let d = worldX - refX;
  if (d > span * 0.5) d -= span;
  if (d < -span * 0.5) d += span;
  return d;
}

// Smooth, periodic rolling mountain height (f(0) === f(WORLD_WIDTH) and matching slope)
export function getBlockHeightAt(worldX, biome = 'meadow') {
  const wx = mod(worldX, WORLD_WIDTH);
  const t = (wx / WORLD_WIDTH) * Math.PI * 2;
  let h = 0;
  if (biome === 'desert') {
    h = Math.sin(t * 2 - 0.35) * 42 + Math.sin(t * 3 + 1.0) * 24 + 54;
  } else if (biome === 'snow') {
    h = Math.sin(t * 2 + 0.25) * 58 + Math.sin(t * 4 - 0.6) * 26 + Math.cos(t * 5 + 0.4) * 14 + 78;
  } else if (biome === 'autumn') {
    h = Math.sin(t * 2 + 0.55) * 38 + Math.cos(t * 3 + 0.85) * 22 + Math.sin(t * 5) * 10 + 50;
  } else if (biome === 'forest') {
    h = Math.sin(t * 2 + 0.9) * 36 + Math.sin(t * 3 - 0.4) * 18 + Math.cos(t * 5 + 0.2) * 10 + 48;
  } else if (biome === 'coast') {
    // Gentle low sandy shore beside the open sea
    h = Math.sin(t * 2 - 0.7) * 18 + Math.cos(t * 3 + 0.3) * 9 + 26;
  } else if (biome === 'asia') {
    // Serene sculpted zen garden mounds
    h = Math.sin(t * 2 + 0.4) * 26 + Math.sin(t * 4 - 0.3) * 12 + 36;
  } else if (biome === 'storm') {
    h = Math.sin(t * 2 - 0.2) * 46 + Math.cos(t * 4 + 0.7) * 22 + 62;
  } else if (biome === 'ruins') {
    h = Math.sin(t * 2 + 1.1) * 28 + Math.sin(t * 3 + 0.5) * 14 + 40;
  } else if (biome === 'gale') {
    h = Math.sin(t * 2 - 0.5) * 44 + Math.sin(t * 3 + 1.4) * 20 + 58;
  } else if (biome === 'halong') {
    // Gentle seaside bluff overlooking emerald bay karsts
    h = Math.sin(t * 2 - 0.5) * 16 + Math.cos(t * 3 + 0.4) * 8 + 24;
  } else if (biome === 'hoian') {
    // Calm cobbled riverside embankment path
    h = Math.sin(t * 2 + 0.2) * 12 + Math.cos(t * 4 - 0.2) * 6 + 20;
  } else if (biome === 'hanoi') {
    // Soft lakeside promenade around Hoan Kiem Lake
    h = Math.sin(t * 2 + 0.6) * 14 + Math.sin(t * 3 - 0.5) * 7 + 22;
  } else if (biome === 'sapa') {
    // Flowing mountain valley terraces climbing gently
    h = Math.sin(t * 2 + 0.3) * 48 + Math.sin(t * 4 - 0.4) * 20 + Math.cos(t * 3 + 0.7) * 12 + 64;
  } else {
    // meadow — soft rolling green hills
    h = Math.sin(t * 2) * 34 + Math.sin(t * 4 + 0.8) * 16 + Math.cos(t * 3 - 0.5) * 12 + 42;
  }
  return Math.max(0, h);
}

export function getSlopeAngleDeg(worldX, biome = 'meadow') {
  const h1 = getBlockHeightAt(worldX - 14, biome);
  const h2 = getBlockHeightAt(worldX + 14, biome);
  // Positive math slope goes UP to the right -> rotate CSS counter-clockwise (negative deg)
  const deg = -(Math.atan2(h2 - h1, 28) * 180) / Math.PI;
  return Math.max(-16, Math.min(16, deg));
}

export function getLedgeY(l, biome = 'meadow') {
  return getBlockHeightAt(l.x + l.w * 0.5, biome) + (l.offsetY || 74);
}

export function findSupportSurface(worldX, prevY, vy, biome = 'meadow') {
  const level = BIOME_LEVELS[biome] || BIOME_LEVELS.meadow;
  let best = getBlockHeightAt(worldX, biome);
  const left = worldX - PLAYER_HALF_W;
  const right = worldX + PLAYER_HALF_W;

  if (vy <= 0) {
    for (let i = 0; i < level.ledges.length; i++) {
      const l = level.ledges[i];
      const ly = getLedgeY(l, biome);
      const lxCenter = l.x + l.w * 0.5;
      const dx = wrappedDelta(lxCenter, worldX);
      const half = l.w * 0.5;
      const ledgeLeft = worldX + dx - half;
      const ledgeRight = worldX + dx + half;
      if (right > ledgeLeft && left < ledgeRight) {
        if (prevY >= ly - 16 && ly > best) {
          best = ly;
        }
      }
    }
  }

  return best;
}

export function checkAutoJumpAhead(worldX, playerY, dir, biome = 'meadow') {
  if (dir === 0) return false;
  const level = BIOME_LEVELS[biome] || BIOME_LEVELS.meadow;

  // Jump gently before a thorn patch (player naturally walks up/down smooth slopes)
  for (let i = 0; i < level.thorns.length; i++) {
    const th = level.thorns[i];
    const thCenter = th.x + th.w * 0.5;
    const dx = wrappedDelta(thCenter, worldX);
    if (dir > 0 && dx > 16 && dx < th.w * 0.5 + 78) return true;
    if (dir < 0 && dx < -16 && dx > -(th.w * 0.5 + 78)) return true;
  }

  return false;
}
