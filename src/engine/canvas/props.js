function getPropTimeFilter(time) {
  if (time === 'night') return 'brightness(0.46) saturate(0.74) hue-rotate(8deg)';
  if (time === 'sunset') return 'sepia(0.38) brightness(0.86) saturate(0.92) hue-rotate(-8deg)';
  return '';
}

function drawGroundRimDetails(ctx, pts, camX, anchorX, biome, time, elapsed, windSwayMult) {
  const isNight = time === 'night';
  const isSunset = time === 'sunset';
  ctx.save();
  for (let i = 1; i < pts.length - 1; i++) {
    const p = pts[i];
    const wx = Math.round((camX + (p.x - anchorX)) / 28);
    const hash = Math.abs(Math.sin(wx * 12.9898) * 43758.5453) % 1;
    if (hash < 0.24) continue;
    const sway = Math.sin(elapsed * 1.9 + wx * 0.7) * 2.8 * windSwayMult;

    if (biome === 'meadow' || biome === 'forest') {
      const bladeCol = biome === 'forest'
        ? (isNight ? '#1f4438' : isSunset ? '#3b5c3c' : '#427c44')
        : (isNight ? '#355c44' : isSunset ? '#73a63e' : '#7ac248');
      ctx.strokeStyle = bladeCol;
      ctx.lineWidth = 2;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(p.x - 3, p.y + 1);
      ctx.quadraticCurveTo(p.x - 4 + sway * 0.4, p.y - 6, p.x - 5 + sway, p.y - 10 - (hash * 5));
      ctx.moveTo(p.x + 2, p.y + 1);
      ctx.quadraticCurveTo(p.x + 2 + sway * 0.5, p.y - 5, p.x + 4 + sway, p.y - 8 - (hash * 4));
      ctx.stroke();
      if (biome === 'meadow' && hash > 0.78) {
        ctx.fillStyle = isNight ? 'rgba(218,232,255,0.68)' : '#fff7d6';
        ctx.beginPath();
        ctx.arc(p.x + sway, p.y - 11, 2.3, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (biome === 'asia') {
      if (hash > 0.68) {
        ctx.fillStyle = isNight ? 'rgba(222,164,192,0.58)' : '#ffc8da';
        ctx.beginPath();
        ctx.ellipse(p.x, p.y + 3, 3.2, 1.8, hash * 3, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.fillStyle = isNight ? 'rgba(66,86,74,0.65)' : '#658f54';
        ctx.beginPath();
        ctx.arc(p.x, p.y + 2, 3.6, Math.PI, 0);
        ctx.fill();
      }
    } else if (biome === 'coast') {
      if (hash > 0.74) {
        ctx.fillStyle = isNight ? 'rgba(212,202,216,0.52)' : '#ffe0d2';
        ctx.beginPath();
        ctx.arc(p.x, p.y + 4, 3.0, Math.PI, 0);
        ctx.fill();
      } else if (hash > 0.44) {
        ctx.strokeStyle = isNight ? 'rgba(66,112,96,0.6)' : '#6eb07e';
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.moveTo(p.x, p.y + 2);
        ctx.quadraticCurveTo(p.x + sway * 0.5, p.y - 6, p.x + sway * 1.1, p.y - 10);
        ctx.stroke();
      }
    } else if (biome === 'autumn') {
      ctx.fillStyle = hash > 0.62
        ? (isNight ? 'rgba(138,76,56,0.7)' : '#e2703c')
        : (isNight ? 'rgba(148,108,58,0.7)' : '#f2aa48');
      ctx.beginPath();
      ctx.ellipse(p.x, p.y + 3, 3.6, 2.0, hash * 4, 0, Math.PI * 2);
      ctx.fill();
    } else if (biome === 'snow') {
      ctx.fillStyle = isNight ? 'rgba(182,210,236,0.55)' : 'rgba(255,255,255,0.82)';
      ctx.beginPath();
      ctx.ellipse(p.x, p.y + 1, 7 + hash * 6, 3.2, 0, Math.PI, 0);
      ctx.fill();
    } else if (biome === 'ruins') {
      ctx.fillStyle = isNight ? 'rgba(54,74,64,0.65)' : '#5f8764';
      ctx.beginPath();
      ctx.arc(p.x, p.y + 2, 4.2, Math.PI, 0);
      ctx.fill();
      if (hash > 0.8) {
        ctx.fillStyle = isNight ? 'rgba(218,208,236,0.6)' : '#f8e6ee';
        ctx.beginPath();
        ctx.arc(p.x, p.y - 2, 2.1, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (biome === 'gale') {
      ctx.strokeStyle = isNight ? 'rgba(116,92,82,0.75)' : '#94765e';
      ctx.lineWidth = 1.9;
      ctx.beginPath();
      ctx.moveTo(p.x, p.y + 2);
      ctx.quadraticCurveTo(p.x - 4 + sway, p.y - 5, p.x - 9 + sway * 1.4, p.y - 9);
      ctx.stroke();
    } else if (biome === 'storm' && hash > 0.72) {
      // Subtle rain puddle sheen on the storm path
      ctx.fillStyle = isNight ? 'rgba(154,194,238,0.28)' : 'rgba(212,232,252,0.34)';
      ctx.beginPath();
      ctx.ellipse(p.x, p.y + 4, 14, 2.4, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}

function drawBiomeLedge(ctx, sx, sy, w, biome, theme, isNight) {
  ctx.save();
  // Soft drop shadow
  ctx.fillStyle = 'rgba(0,0,0,0.14)';
  ctx.beginPath();
  ctx.roundRect(sx + 4, sy + 7, w - 8, 22, 10);
  ctx.fill();
  // Underside thickness
  ctx.fillStyle = theme.capShadow;
  ctx.beginPath();
  ctx.roundRect(sx, sy + 6, w, 20, 10);
  ctx.fill();
  // Hanging biome natural accents underneath ledge
  if (biome === 'forest' || biome === 'ruins' || biome === 'meadow') {
    ctx.strokeStyle = isNight ? 'rgba(48,88,68,0.7)' : 'rgba(78,128,74,0.72)';
    ctx.lineWidth = 2.4;
    ctx.lineCap = 'round';
    for (let v = 18; v < w - 16; v += 28) {
      const len = 10 + ((v * 7) % 10);
      ctx.beginPath();
      ctx.moveTo(sx + v, sy + 20);
      ctx.quadraticCurveTo(sx + v - 2, sy + 20 + len * 0.5, sx + v + 1, sy + 20 + len);
      ctx.stroke();
    }
  } else if (biome === 'snow') {
    ctx.fillStyle = isNight ? 'rgba(182,212,238,0.72)' : 'rgba(244,250,255,0.88)';
    for (let v = 16; v < w - 14; v += 22) {
      ctx.beginPath();
      ctx.moveTo(sx + v - 4, sy + 20);
      ctx.lineTo(sx + v, sy + 29 + (v % 5));
      ctx.lineTo(sx + v + 4, sy + 20);
      ctx.closePath();
      ctx.fill();
    }
  } else if (biome === 'asia') {
    ctx.fillStyle = isNight ? 'rgba(188,136,162,0.7)' : '#ffb8cc';
    for (let v = 16; v < w - 16; v += 30) {
      ctx.beginPath();
      gArc(ctx, sx + v, sy + 18, 4);
      ctx.fill();
    }
  }
  // Top cap
  ctx.fillStyle = theme.cap;
  ctx.beginPath();
  ctx.roundRect(sx, sy, w, 16, 8);
  ctx.fill();
  // Top rim highlight
  ctx.strokeStyle = theme.rim;
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(sx + 10, sy + 1.5);
  ctx.lineTo(sx + w - 10, sy + 1.5);
  ctx.stroke();
  ctx.restore();
}

function gArc(ctx, x, y, r) {
  ctx.arc(x, y, r, 0, Math.PI * 2);
}

function drawBiomeThorn(ctx, sx, sy, w, angle, biome, isNight) {
  ctx.save();
  ctx.translate(sx, sy);
  ctx.rotate(angle);
  if (biome === 'desert' || biome === 'coast') {
    // Soft rounded little prickly-pear / sea-thistle cushion
    ctx.fillStyle = isNight ? '#355848' : '#4f8a5e';
    for (let k = -1; k <= 1; k++) {
      ctx.beginPath();
      ctx.ellipse(k * 10, -6 - (k === 0 ? 3 : 0), 6.5, 9, k * 0.25, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = isNight ? '#b8828c' : '#f49ca4';
    ctx.beginPath();
    ctx.arc(0, -16, 3, 0, Math.PI * 2);
    ctx.fill();
  } else if (biome === 'snow') {
    // Soft translucent frost crystals
    ctx.fillStyle = isNight ? 'rgba(154,202,238,0.82)' : 'rgba(202,236,255,0.92)';
    const spikes = 3;
    const sw = w / spikes;
    for (let s = 0; s < spikes; s++) {
      const lx = -w * 0.5 + s * sw;
      ctx.beginPath();
      ctx.moveTo(lx + 2, 0);
      ctx.lineTo(lx + sw * 0.5, -13);
      ctx.lineTo(lx + sw - 2, 0);
      ctx.closePath();
      ctx.fill();
    }
  } else {
    // Soft curved natural bramble tuft with tiny berry/blossom accents
    ctx.strokeStyle = isNight ? '#463836' : '#6e4e42';
    ctx.lineWidth = 3.2;
    ctx.lineCap = 'round';
    for (let s = -1; s <= 1; s++) {
      ctx.beginPath();
      ctx.moveTo(s * 10, 0);
      ctx.quadraticCurveTo(s * 14, -9, s * 8, -13);
      ctx.stroke();
    }
    ctx.fillStyle = isNight ? '#82464e' : '#d6686e';
    ctx.beginPath();
    ctx.arc(-6, -10, 2.5, 0, Math.PI * 2);
    ctx.arc(7, -11, 2.5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}


export {
  getPropTimeFilter,
  drawGroundRimDetails,
  drawBiomeLedge,
  gArc,
  drawBiomeThorn,
};
