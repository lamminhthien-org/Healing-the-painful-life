/* Custom flat-storybook Canvas 2D roadside props for Vietnamese scenic biomes */

export const VIETNAM_PROP_TYPES = new Set([
  'halongPalm',
  'halongKarstRock',
  'halongHarborLantern',
  'halongShrub',
  'hoianLanternPost',
  'hoianBougainvillea',
  'hoianLotusUrn',
  'hanoiWillow',
  'hanoiLampPost',
  'hanoiLotusUrn',
  'hanoiNonLaStand',
  'sapaPeachTree',
  'sapaStiltLantern',
  'sapaTerraceRock',
  'sapaBasket',
]);

export function drawVietnamCustomProp(ctx, spriteKey, w, h, time, elapsed, seed) {
  const isNight = time === 'night';
  const isSunset = time === 'sunset';

  if (spriteKey === 'halongPalm') {
    const trunkCol = isNight ? '#3c2e28' : isSunset ? '#7d5640' : '#8d6448';
    const leafCol = isNight ? '#21483f' : isSunset ? '#3b6d54' : '#3a9064';
    ctx.strokeStyle = trunkCol;
    ctx.lineWidth = Math.max(5, w * 0.12);
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(w * 0.16, -h * 0.45, w * 0.04, -h * 0.84);
    ctx.stroke();

    const cx = w * 0.04;
    const cy = -h * 0.84;
    const sway = Math.sin(elapsed * 1.4 + seed) * 0.06;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(sway);
    const angles = [-2.6, -2.0, -1.25, -0.5, 0.2, 0.8];
    ctx.fillStyle = leafCol;
    angles.forEach((a, idx) => {
      ctx.save();
      ctx.rotate(a);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.quadraticCurveTo(w * 0.28, -h * 0.12, w * (0.48 + (idx % 2) * 0.08), h * 0.05);
      ctx.quadraticCurveTo(w * 0.26, h * 0.02, 0, 0);
      ctx.fill();
      ctx.restore();
    });
    ctx.restore();
  } else if (spriteKey === 'halongKarstRock') {
    ctx.fillStyle = isNight ? '#2e3e46' : isSunset ? '#72626c' : '#738c8a';
    ctx.beginPath();
    ctx.moveTo(-w * 0.46, 0);
    ctx.quadraticCurveTo(-w * 0.42, -h * 0.72, -w * 0.12, -h * 0.86);
    ctx.quadraticCurveTo(w * 0.22, -h * 0.94, w * 0.36, -h * 0.56);
    ctx.quadraticCurveTo(w * 0.48, -h * 0.28, w * 0.46, 0);
    ctx.closePath();
    ctx.fill();
    // Mossy cap
    ctx.fillStyle = isNight ? '#204238' : '#4a8e68';
    ctx.beginPath();
    ctx.ellipse(w * 0.04, -h * 0.78, w * 0.26, h * 0.16, -0.1, 0, Math.PI * 2);
    ctx.fill();
  } else if (spriteKey === 'halongHarborLantern' || spriteKey === 'sapaStiltLantern') {
    const woodCol = isNight ? '#2e2422' : '#6b4834';
    ctx.fillStyle = woodCol;
    ctx.fillRect(-3, -h * 0.86, 6, h * 0.86);
    ctx.fillRect(-w * 0.24, -h * 0.86, w * 0.34, 4);
    ctx.fillRect(-10, -4, 20, 4);
    const lx = w * 0.08;
    const ly = -h * 0.68;
    if (isNight || isSunset) {
      const g = ctx.createRadialGradient(lx, ly, 2, lx, ly, w * 0.58);
      g.addColorStop(0, 'rgba(255,212,126,0.68)');
      g.addColorStop(1, 'rgba(255,212,126,0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(lx, ly, w * 0.58, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#ffd47e';
    ctx.beginPath();
    ctx.roundRect(lx - 6, ly - 8, 12, 16, 3);
    ctx.fill();
    ctx.fillStyle = woodCol;
    ctx.fillRect(lx - 8, ly - 10, 16, 3);
    ctx.fillRect(lx - 7, ly + 8, 14, 3);
  } else if (spriteKey === 'halongShrub') {
    ctx.fillStyle = isNight ? '#1f4438' : isSunset ? '#3f6c50' : '#409468';
    ctx.beginPath();
    ctx.arc(-w * 0.2, -h * 0.34, w * 0.24, 0, Math.PI * 2);
    ctx.arc(w * 0.14, -h * 0.3, w * 0.22, 0, Math.PI * 2);
    ctx.arc(0, -h * 0.5, w * 0.28, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = isNight ? '#82a6a0' : '#ffe2b6';
    [[-0.14, -0.44], [0.1, -0.36], [0.02, -0.58]].forEach(([px, py]) => {
      ctx.beginPath();
      ctx.arc(w * px, h * py, 3.2, 0, Math.PI * 2);
      ctx.fill();
    });
  } else if (spriteKey === 'hoianLanternPost') {
    const wood = isNight ? '#2a1e1c' : '#5e3c2e';
    ctx.fillStyle = wood;
    ctx.fillRect(-3.5, -h * 0.9, 7, h * 0.9);
    ctx.fillRect(-w * 0.36, -h * 0.86, w * 0.72, 4.5);
    const lanterns = [
      { ox: -w * 0.26, col: '#e25252' },
      { ox: 0, col: '#f4bc44' },
      { ox: w * 0.26, col: '#3ba49c' },
    ];
    lanterns.forEach((l, i) => {
      const sway = Math.sin(elapsed * 2.1 + seed + i) * 3;
      const lx = l.ox + sway;
      const ly = -h * 0.68;
      ctx.strokeStyle = wood;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(l.ox, -h * 0.86);
      ctx.lineTo(lx, ly - 10);
      ctx.stroke();
      if (isNight || isSunset) {
        const g = ctx.createRadialGradient(lx, ly, 2, lx, ly, 28);
        g.addColorStop(0, 'rgba(255,204,116,0.62)');
        g.addColorStop(1, 'rgba(255,204,116,0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(lx, ly, 28, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = l.col;
      ctx.beginPath();
      ctx.ellipse(lx, ly, 9, 12, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#f6c85e';
      ctx.fillRect(lx - 2, ly + 11, 4, 7);
    });
  } else if (spriteKey === 'hoianBougainvillea') {
    // Warm ochre Hoi An heritage pillar + vibrant magenta bougainvillea cascade
    ctx.fillStyle = isNight ? '#443628' : isSunset ? '#d49a4c' : '#e8c468';
    ctx.fillRect(-w * 0.22, -h * 0.72, w * 0.44, h * 0.72);
    ctx.fillStyle = isNight ? '#241e26' : '#6c483c';
    ctx.beginPath();
    ctx.moveTo(-w * 0.3, -h * 0.72);
    ctx.lineTo(0, -h * 0.84);
    ctx.lineTo(w * 0.3, -h * 0.72);
    ctx.closePath();
    ctx.fill();
    // Green vines
    ctx.fillStyle = isNight ? '#1e3f32' : '#4a8e58';
    ctx.beginPath();
    ctx.ellipse(-w * 0.08, -h * 0.66, w * 0.34, h * 0.16, -0.2, 0, Math.PI * 2);
    ctx.fill();
    // Magenta blossoms
    ctx.fillStyle = isNight ? '#923664' : '#e24e8e';
    [[-0.24, -0.62], [-0.08, -0.74], [0.1, -0.68], [0.24, -0.58], [0.02, -0.56]].forEach(([bx, by]) => {
      ctx.beginPath();
      ctx.arc(w * bx, h * by, w * 0.11, 0, Math.PI * 2);
      ctx.fill();
    });
  } else if (spriteKey === 'hoianLotusUrn' || spriteKey === 'hanoiLotusUrn') {
    // Glazed ceramic Vietnamese urn with blooming lotus
    ctx.fillStyle = isNight ? '#3c4a5c' : '#588296';
    ctx.beginPath();
    ctx.ellipse(0, -h * 0.28, w * 0.32, h * 0.26, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = isNight ? '#2a3644' : '#3d6478';
    ctx.fillRect(-w * 0.22, -h * 0.52, w * 0.44, h * 0.08);
    // Stems & pad
    ctx.strokeStyle = isNight ? '#244a3c' : '#4c8f58';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(0, -h * 0.48);
    ctx.lineTo(-4, -h * 0.8);
    ctx.moveTo(0, -h * 0.48);
    ctx.lineTo(10, -h * 0.7);
    ctx.stroke();
    ctx.fillStyle = isNight ? '#2c5442' : '#5ba064';
    ctx.beginPath();
    ctx.ellipse(10, -h * 0.7, 9, 4, 0.2, 0, Math.PI * 2);
    ctx.fill();
    // Blooming pink lotus
    ctx.fillStyle = isNight ? '#a66284' : '#ff9ec0';
    ctx.beginPath();
    ctx.ellipse(-8, -h * 0.82, 5, 9, -0.35, 0, Math.PI * 2);
    ctx.ellipse(0, -h * 0.82, 5, 9, 0.35, 0, Math.PI * 2);
    ctx.ellipse(-4, -h * 0.84, 5, 10, 0, 0, Math.PI * 2);
    ctx.fill();
  } else if (spriteKey === 'hanoiWillow') {
    const trunkCol = isNight ? '#302a24' : '#6c523c';
    const frondCol = isNight ? '#234a3c' : isSunset ? '#587c4a' : '#5aa66c';
    ctx.strokeStyle = trunkCol;
    ctx.lineWidth = Math.max(6, w * 0.12);
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(-w * 0.08, -h * 0.44, w * 0.04, -h * 0.72);
    ctx.stroke();
    // Canopy crown (wide drooping umbrella)
    ctx.fillStyle = frondCol;
    ctx.beginPath();
    ctx.ellipse(w * 0.02, -h * 0.72, w * 0.56, h * 0.14, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(-w * 0.22, -h * 0.66, w * 0.34, h * 0.11, -0.15, 0, Math.PI * 2);
    ctx.ellipse(w * 0.26, -h * 0.66, w * 0.34, h * 0.11, 0.15, 0, Math.PI * 2);
    ctx.fill();
    // Swaying weeping willow strands
    ctx.strokeStyle = frondCol;
    ctx.lineWidth = 2.4;
    const sway = Math.sin(elapsed * 1.15 + seed) * 5;
    for (let i = -3; i <= 3; i++) {
      const fx = i * (w * 0.14);
      const len = h * (0.4 + ((i + 4) % 3) * 0.08);
      ctx.beginPath();
      ctx.moveTo(fx, -h * 0.68);
      ctx.quadraticCurveTo(fx + sway * 0.6, -h * 0.68 + len * 0.5, fx + sway, -h * 0.68 + len);
      ctx.stroke();
    }
  } else if (spriteKey === 'hanoiLampPost') {
    const iron = isNight ? '#1e2826' : '#2d463c';
    ctx.fillStyle = iron;
    ctx.fillRect(-3, -h * 0.88, 6, h * 0.88);
    ctx.fillRect(-10, -6, 20, 6);
    ctx.strokeStyle = iron;
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.moveTo(0, -h * 0.84);
    ctx.quadraticCurveTo(w * 0.24, -h * 0.94, w * 0.28, -h * 0.78);
    ctx.stroke();
    const gx = w * 0.28;
    const gy = -h * 0.74;
    if (isNight || isSunset) {
      const g = ctx.createRadialGradient(gx, gy, 2, gx, gy, 32);
      g.addColorStop(0, 'rgba(255,216,138,0.72)');
      g.addColorStop(1, 'rgba(255,216,138,0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(gx, gy, 32, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#ffdf9e';
    ctx.beginPath();
    ctx.arc(gx, gy, 6.5, 0, Math.PI * 2);
    ctx.fill();
  } else if (spriteKey === 'hanoiNonLaStand') {
    // Small wooden peg resting a Vietnamese conical hat (Nón lá)
    ctx.fillStyle = isNight ? '#3c2c22' : '#7b583e';
    ctx.fillRect(-3, -h * 0.62, 6, h * 0.62);
    ctx.fillStyle = isNight ? '#9c865e' : '#ebd098';
    ctx.beginPath();
    ctx.moveTo(-w * 0.38, -h * 0.48);
    ctx.lineTo(0, -h * 0.86);
    ctx.lineTo(w * 0.38, -h * 0.48);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = isNight ? 'rgba(60,44,28,0.4)' : 'rgba(138,104,62,0.36)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(-w * 0.24, -h * 0.6);
    ctx.lineTo(w * 0.24, -h * 0.6);
    ctx.moveTo(-w * 0.14, -h * 0.72);
    ctx.lineTo(w * 0.14, -h * 0.72);
    ctx.stroke();
  } else if (spriteKey === 'sapaPeachTree') {
    // Wild highland peach blossom (Hoa đào rừng Sa Pa)
    ctx.strokeStyle = isNight ? '#322626' : '#6c4c40';
    ctx.lineWidth = Math.max(5.5, w * 0.11);
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(-w * 0.08, -h * 0.42, w * 0.04, -h * 0.68);
    ctx.stroke();
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.moveTo(0, -h * 0.46);
    ctx.lineTo(-w * 0.22, -h * 0.64);
    ctx.moveTo(0, -h * 0.52);
    ctx.lineTo(w * 0.24, -h * 0.66);
    ctx.stroke();
    const blossomMain = isNight ? '#965670' : isSunset ? '#f49cb2' : '#ffa8be';
    const blossomLight = isNight ? '#bc7490' : '#ffd2de';
    ctx.fillStyle = blossomMain;
    [[-0.2, -0.66, 0.2], [0.22, -0.68, 0.19], [0, -0.78, 0.24]].forEach(([cx, cy, r]) => {
      ctx.beginPath();
      ctx.arc(w * cx, h * cy, w * r, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.fillStyle = blossomLight;
    [[-0.14, -0.72, 0.11], [0.16, -0.74, 0.1], [0.02, -0.84, 0.12]].forEach(([cx, cy, r]) => {
      ctx.beginPath();
      ctx.arc(w * cx, h * cy, w * r, 0, Math.PI * 2);
      ctx.fill();
    });
  } else if (spriteKey === 'sapaTerraceRock') {
    ctx.fillStyle = isNight ? '#344240' : '#6c7c72';
    ctx.beginPath();
    ctx.moveTo(-w * 0.44, 0);
    ctx.quadraticCurveTo(-w * 0.42, -h * 0.36, -w * 0.12, -h * 0.44);
    ctx.quadraticCurveTo(w * 0.22, -h * 0.48, w * 0.38, -h * 0.24);
    ctx.quadraticCurveTo(w * 0.48, -h * 0.1, w * 0.44, 0);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = isNight ? '#244a38' : '#68a258';
    ctx.beginPath();
    ctx.ellipse(-w * 0.06, -h * 0.36, w * 0.24, h * 0.09, -0.08, 0, Math.PI * 2);
    ctx.fill();
  } else if (spriteKey === 'sapaBasket') {
    ctx.fillStyle = isNight ? '#584430' : '#b88c52';
    ctx.beginPath();
    ctx.moveTo(-w * 0.28, 0);
    ctx.lineTo(-w * 0.34, -h * 0.54);
    ctx.lineTo(w * 0.34, -h * 0.54);
    ctx.lineTo(w * 0.28, 0);
    ctx.closePath();
    ctx.fill();
    // Wildflowers tucked in basket
    ctx.fillStyle = '#ffa8be';
    ctx.beginPath();
    ctx.arc(-w * 0.12, -h * 0.66, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffd97d';
    ctx.beginPath();
    ctx.arc(w * 0.08, -h * 0.72, 6.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#a8e6b8';
    ctx.beginPath();
    ctx.arc(w * 0.16, -h * 0.58, 5.5, 0, Math.PI * 2);
    ctx.fill();
  }
}
