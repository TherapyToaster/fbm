// FBM v2 Pixel-Crisp Layered Canvas Compositor (Crypt × No Signal Skullz × Toasty Bros)

const IMG_CACHE = new Map();

export function loadImage(src) {
  if (!src) return Promise.resolve(null);
  if (IMG_CACHE.has(src)) return IMG_CACHE.get(src);
  const p = new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
  IMG_CACHE.set(src, p);
  return p;
}

export function drawProceduralStage(ctx, id, size, t) {
  const s = size;
  ctx.save();
  ctx.fillStyle = '#05060b';
  ctx.fillRect(0, 0, s, s);
  if (id === 'proc-dead-signal') {
    const bars = ['#d0d0d0', '#ffd400', '#00e5ff', '#00e676', '#ff2e93', '#ff2d2d', '#2450ff'];
    const bw = s / bars.length;
    ctx.globalAlpha = 0.28;
    bars.forEach((c, i) => {
      ctx.fillStyle = c;
      ctx.fillRect(i * bw, 0, bw + 1, s * 0.72);
    });
    ctx.globalAlpha = 1;
    // Dark CRT studio floor
    const fg = ctx.createLinearGradient(0, s * 0.68, 0, s);
    fg.addColorStop(0, '#0c0d16');
    fg.addColorStop(1, '#04050a');
    ctx.fillStyle = fg;
    ctx.fillRect(0, s * 0.68, s, s * 0.32);

    // Animated static bands
    const seed = Math.floor(t * 10);
    for (let i = 0; i < 24; i++) {
      const h = ((seed * 37 + i * 97) % 18) * (s / 1024) + 2;
      const y = ((seed * 73 + i * 193) % 1000) * (s / 1000);
      ctx.fillStyle = i % 3 === 0 ? 'rgba(0,229,255,0.18)' : i % 3 === 1 ? 'rgba(255,46,147,0.16)' : 'rgba(255,255,255,0.12)';
      ctx.fillRect(0, y, s, h);
    }
  }
  ctx.restore();
}

function drawToastLevel(ctx, toastId, size, t) {
  if (!toastId || toastId === 'raw') return;
  const s = size;
  ctx.save();

  if (toastId === 'light') {
    const g = ctx.createRadialGradient(s * 0.5, s * 0.5, s * 0.1, s * 0.5, s * 0.5, s * 0.7);
    g.addColorStop(0, 'rgba(255, 220, 130, 0.12)');
    g.addColorStop(1, 'rgba(255, 180, 60, 0.04)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, s, s);
  } else if (toastId === 'golden') {
    const g = ctx.createRadialGradient(s * 0.5, s * 0.45, s * 0.08, s * 0.5, s * 0.5, s * 0.72);
    g.addColorStop(0, 'rgba(255, 200, 45, 0.18)');
    g.addColorStop(0.7, 'rgba(255, 135, 20, 0.09)');
    g.addColorStop(1, 'rgba(80, 35, 0, 0.22)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, s, s);
    drawWisps(ctx, s, t, 5, 'rgba(255, 245, 220, 0.18)', 1.0);
  } else if (toastId === 'extra-crispy') {
    const g = ctx.createRadialGradient(s * 0.5, s * 0.48, s * 0.08, s * 0.5, s * 0.5, s * 0.72);
    g.addColorStop(0, 'rgba(255, 140, 20, 0.20)');
    g.addColorStop(0.65, 'rgba(180, 60, 0, 0.16)');
    g.addColorStop(1, 'rgba(35, 10, 0, 0.42)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, s, s);
    drawWisps(ctx, s, t, 7, 'rgba(255, 220, 175, 0.20)', 1.3);
  } else if (toastId === 'burnt') {
    const g = ctx.createRadialGradient(s * 0.5, s * 0.46, s * 0.16, s * 0.5, s * 0.5, s * 0.72);
    g.addColorStop(0, 'rgba(35, 18, 12, 0.10)');
    g.addColorStop(0.62, 'rgba(15, 8, 6, 0.34)');
    g.addColorStop(1, 'rgba(0, 0, 0, 0.72)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, s, s);
    drawWisps(ctx, s, t, 8, 'rgba(90, 90, 102, 0.30)', 1.5);
    drawEmbers(ctx, s, t, 18, '#ff5a1f');
  } else if (toastId === 'nuclear-ash') {
    const g = ctx.createRadialGradient(s * 0.5, s * 0.46, s * 0.12, s * 0.5, s * 0.5, s * 0.72);
    g.addColorStop(0, 'rgba(0, 229, 255, 0.10)');
    g.addColorStop(0.55, 'rgba(25, 12, 16, 0.32)');
    g.addColorStop(1, 'rgba(0, 0, 0, 0.74)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, s, s);
    drawWisps(ctx, s, t, 7, 'rgba(150, 160, 178, 0.22)', 1.4);
    drawEmbers(ctx, s, t, 24, '#ff6b00');
    drawEmbers(ctx, s, t + 4.2, 14, '#00e5ff');
  }
  ctx.restore();
}

function drawWisps(ctx, s, t, count, color, speed) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineCap = 'round';
  ctx.lineWidth = s * 0.014;
  for (let i = 0; i < count; i++) {
    const prog = ((t * 0.28 * speed) + i / count) % 1;
    const baseX = s * (0.20 + (i / Math.max(1, count - 1)) * 0.60);
    const yStart = s * 0.78 - prog * s * 0.65;
    ctx.globalAlpha = Math.sin(prog * Math.PI) * 0.8;
    ctx.beginPath();
    ctx.moveTo(baseX + Math.sin(t * 2 + i) * s * 0.02, yStart + s * 0.07);
    ctx.quadraticCurveTo(
      baseX + Math.cos(t * 2.5 + i * 2) * s * 0.04,
      yStart + s * 0.01,
      baseX + Math.sin(t * 1.8 + i * 3) * s * 0.03,
      yStart - s * 0.06
    );
    ctx.stroke();
  }
  ctx.restore();
}

function drawEmbers(ctx, s, t, count, color) {
  ctx.save();
  ctx.fillStyle = color;
  for (let i = 0; i < count; i++) {
    const prog = ((t * 0.36) + (i * 0.137)) % 1;
    const x = s * (0.12 + ((i * 73) % 76) / 100) + Math.sin(t * 3 + i) * s * 0.03;
    const y = s * (0.85 - prog * 0.82);
    const r = s * (0.003 + (i % 3) * 0.0022);
    ctx.globalAlpha = Math.sin(prog * Math.PI) * 0.9;
    ctx.fillRect(x - r, y - r, r * 2, r * 2); // crisp square pixel embers!
  }
  ctx.restore();
}

function drawGlitchFx(ctx, fxId, size, t) {
  if (!fxId || fxId === 'none') return;
  const s = size;
  ctx.save();

  if (fxId === 'scanlines') {
    ctx.fillStyle = 'rgba(0, 0, 0, 0.22)';
    const step = Math.max(3, Math.round(s * 0.006));
    for (let y = 0; y < s; y += step * 2) {
      ctx.fillRect(0, y, s, step * 0.65);
    }
    const barY = ((t * 0.32) % 1.2 - 0.1) * s;
    const g = ctx.createLinearGradient(0, barY - s * 0.04, 0, barY + s * 0.04);
    g.addColorStop(0, 'rgba(0, 229, 255, 0)');
    g.addColorStop(0.5, 'rgba(0, 229, 255, 0.18)');
    g.addColorStop(1, 'rgba(0, 229, 255, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, barY - s * 0.04, s, s * 0.08);
  } else if (fxId === 'rgb-split') {
    const tick = Math.floor(t * 8);
    for (let i = 0; i < 6; i++) {
      const y = ((tick * 137 + i * 179) % 920) * (s / 1000);
      const h = (6 + ((tick + i * 7) % 18)) * (s / 1024);
      const dx = (((tick * 19 + i * 31) % 36) - 18) * (s / 1024);
      ctx.fillStyle = i % 2 === 0 ? 'rgba(0, 229, 255, 0.20)' : 'rgba(255, 46, 147, 0.20)';
      ctx.fillRect(dx, y, s, h);
    }
    ctx.strokeStyle = 'rgba(0, 229, 255, 0.30)';
    ctx.lineWidth = s * 0.005;
    ctx.strokeRect(s * 0.015, s * 0.015, s * 0.97, s * 0.97);
  } else if (fxId === 'vhs-tracking') {
    const bandY = ((t * 0.55) % 1) * s;
    ctx.fillStyle = 'rgba(255, 255, 255, 0.14)';
    ctx.fillRect(0, bandY, s, s * 0.016);
    ctx.fillStyle = 'rgba(255, 46, 147, 0.16)';
    ctx.fillRect(0, bandY + s * 0.018, s, s * 0.008);
    if (s >= 320) {
      ctx.font = `700 ${Math.round(s * 0.028)}px "JetBrains Mono", monospace`;
      ctx.fillStyle = Math.floor(t * 2) % 2 === 0 ? '#ff3838' : 'rgba(255,56,56,0.35)';
      ctx.fillText('● REC  NO-SIGNAL', s * 0.04, s * 0.955);
    }
  } else if (fxId === 'pyrite-sparkle') {
    for (let i = 0; i < 16; i++) {
      const cx = s * (0.10 + ((i * 197) % 80) / 100);
      const cy = s * (0.10 + ((i * 263) % 74) / 100);
      const phase = Math.sin(t * 4.2 + i * 1.4) * 0.5 + 0.5;
      if (phase < 0.25) continue;
      const r = s * (0.010 + phase * 0.020);
      ctx.save();
      ctx.translate(cx, cy);
      ctx.globalAlpha = phase;
      ctx.fillStyle = i % 3 === 0 ? '#ffffff' : '#ffd400';
      ctx.fillRect(-r, -r * 0.18, r * 2, r * 0.36);
      ctx.fillRect(-r * 0.18, -r, r * 0.36, r * 2);
      ctx.restore();
    }
  } else if (fxId === 'neon-pulse') {
    const pulse = 0.5 + 0.5 * Math.sin(t * 4.0);
    const g = ctx.createRadialGradient(s * 0.5, s * 0.5, s * 0.28, s * 0.5, s * 0.5, s * 0.65);
    g.addColorStop(0, 'rgba(0, 229, 255, 0)');
    g.addColorStop(0.78, `rgba(0, 229, 255, ${0.10 + pulse * 0.16})`);
    g.addColorStop(1, `rgba(255, 46, 147, ${0.18 + pulse * 0.20})`);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, s, s);
  }
  ctx.restore();
}

export async function renderMix(ctx, manifest, recipe, opts = {}) {
  const size = opts.size || ctx.canvas.width;
  const t = opts.time || 0;
  const popOffset = opts.popOffset || 0;

  const stObj = manifest.stage.find((x) => x.id === recipe.stage) || manifest.stage[0];
  const heObj = manifest.hero.find((x) => x.id === recipe.hero) || manifest.hero[0];
  const coObj = manifest.companion.find((x) => x.id === recipe.companion) || manifest.companion[0];
  const weObj = manifest.weapon.find((x) => x.id === recipe.weapon) || manifest.weapon[0];

  const [stImg, coImg, heImg, weImg] = await Promise.all([
    stObj.type === 'image' ? loadImage(stObj.src) : Promise.resolve(null),
    coObj && coObj.src ? loadImage(coObj.src) : Promise.resolve(null),
    loadImage(heObj.src),
    weObj && weObj.src ? loadImage(weObj.src) : Promise.resolve(null),
  ]);

  ctx.imageSmoothingEnabled = false;
  ctx.clearRect(0, 0, size, size);

  // 1. Stage / World
  if (stObj.type === 'image' && stImg) {
    ctx.drawImage(stImg, 0, 0, size, size);
  } else {
    drawProceduralStage(ctx, stObj.id, size, t);
  }

  // Subtle idle arcade bob + spring entry bounce
  const heroBob = Math.sin(t * 3.0) * (size * 0.005) + (popOffset / 1024) * size;
  const compBob = Math.sin(t * 3.6 + 1.2) * (size * 0.005) + (popOffset * 0.6 / 1024) * size;
  const gunRecoil = Math.sin(t * 2.4) * (size * 0.006) + Math.abs(popOffset * 0.25 / 1024) * size;

  // 2. Companion / Sidekick (left flank)
  if (coImg) {
    ctx.drawImage(coImg, 0, compBob, size, size);
  }

  // 3. Hero / Boss (center stage)
  if (heImg) {
    ctx.drawImage(heImg, 0, heroBob, size, size);
  }

  // 4. First-Person Mr. Toasty Weapon (bottom-right foreground)
  if (weImg) {
    ctx.drawImage(weImg, gunRecoil * 0.5, gunRecoil, size, size);
  }

  // 5. Toast Level
  drawToastLevel(ctx, recipe.toast, size, t);

  // 6. Glitch FX
  drawGlitchFx(ctx, recipe.fx, size, t);
}
