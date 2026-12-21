// FBM 1024x1024 Layered Canvas Compositor & Procedural FX Engine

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

export function drawProceduralBg(ctx, id, size, t) {
  const s = size;
  ctx.save();
  if (id === 'proc-neon-arcade') {
    const g = ctx.createLinearGradient(0, 0, 0, s);
    g.addColorStop(0, '#040614');
    g.addColorStop(0.55, '#190836');
    g.addColorStop(1, '#070412');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, s, s);

    // Synthwave sun
    const sunY = s * 0.48;
    const sunR = s * 0.22;
    const sg = ctx.createLinearGradient(0, sunY - sunR, 0, sunY + sunR);
    sg.addColorStop(0, '#ffd400');
    sg.addColorStop(0.55, '#ff6b00');
    sg.addColorStop(1, '#ff2e93');
    ctx.fillStyle = sg;
    ctx.beginPath();
    ctx.arc(s * 0.5, sunY, sunR, 0, Math.PI * 2);
    ctx.fill();

    // Horizon grid
    const horizon = s * 0.56;
    ctx.fillStyle = '#070412';
    ctx.fillRect(0, horizon, s, s - horizon);

    ctx.strokeStyle = 'rgba(0, 229, 255, 0.48)';
    ctx.lineWidth = Math.max(1, s * 0.0025);
    const scroll = (t * 0.8) % 1;
    for (let i = 0; i < 14; i++) {
      const p = Math.pow((i + scroll) / 14, 2.1);
      const y = horizon + p * (s - horizon);
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(s, y);
      ctx.stroke();
    }
    for (let i = -8; i <= 8; i++) {
      ctx.beginPath();
      ctx.moveTo(s * 0.5 + i * s * 0.03, horizon);
      ctx.lineTo(s * 0.5 + i * s * 0.24, s);
      ctx.stroke();
    }
  } else if (id === 'proc-dead-signal') {
    ctx.fillStyle = '#06070c';
    ctx.fillRect(0, 0, s, s);
    const bars = ['#c0c0c0', '#ffd400', '#00e5ff', '#00e676', '#ff2e93', '#ff2d2d', '#2450ff'];
    const bw = s / bars.length;
    ctx.globalAlpha = 0.22;
    bars.forEach((c, i) => {
      ctx.fillStyle = c;
      ctx.fillRect(i * bw, 0, bw + 1, s);
    });
    ctx.globalAlpha = 1;
    // Animated static bands
    const seed = Math.floor(t * 10);
    for (let i = 0; i < 24; i++) {
      const h = ((seed * 37 + i * 97) % 18) * (s / 1024) + 2;
      const y = ((seed * 73 + i * 193) % 1000) * (s / 1000);
      ctx.fillStyle = i % 3 === 0 ? 'rgba(0,229,255,0.16)' : i % 3 === 1 ? 'rgba(255,46,147,0.14)' : 'rgba(255,255,255,0.12)';
      ctx.fillRect(0, y, s, h);
    }
  } else if (id === 'proc-chrome-void') {
    const g = ctx.createRadialGradient(s * 0.5, s * 0.42, s * 0.05, s * 0.5, s * 0.5, s * 0.72);
    g.addColorStop(0, '#2a3548');
    g.addColorStop(0.5, '#0f1420');
    g.addColorStop(1, '#04050a');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, s, s);
    for (let i = 0; i < 6; i++) {
      const r = s * (0.15 + ((i * 0.14 + t * 0.06) % 0.85));
      ctx.strokeStyle = `rgba(210, 232, 255, ${0.14 * (1 - r / s)})`;
      ctx.lineWidth = s * 0.004;
      ctx.beginPath();
      ctx.arc(s * 0.5, s * 0.44, r, 0, Math.PI * 2);
      ctx.stroke();
    }
  } else if (id === 'proc-pyrite-shimmer') {
    const g = ctx.createRadialGradient(s * 0.5, s * 0.45, s * 0.04, s * 0.5, s * 0.5, s * 0.75);
    g.addColorStop(0, '#362404');
    g.addColorStop(0.55, '#120b02');
    g.addColorStop(1, '#050406');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, s, s);
    for (let i = 0; i < 42; i++) {
      const x = ((i * 173 + 41) % 997) / 997 * s;
      const y = ((i * 311 + 89) % 991) / 991 * s;
      const phase = Math.sin(t * 3.2 + i * 1.7) * 0.5 + 0.5;
      const sz = s * (0.004 + phase * 0.012);
      ctx.fillStyle = `rgba(255, 212, 60, ${0.18 + phase * 0.65})`;
      ctx.fillRect(x - sz / 2, y - sz / 2, sz, sz);
    }
  } else if (id === 'proc-mars-horizon') {
    const g = ctx.createLinearGradient(0, 0, 0, s);
    g.addColorStop(0, '#070410');
    g.addColorStop(0.52, '#4a1410');
    g.addColorStop(0.76, '#a83416');
    g.addColorStop(1, '#260a06');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, s, s);
    // Stars
    for (let i = 0; i < 36; i++) {
      const x = ((i * 227 + 19) % 1000) / 1000 * s;
      const y = ((i * 131 + 53) % 520) / 1000 * s;
      const a = 0.35 + 0.55 * (Math.sin(t * 2 + i) * 0.5 + 0.5);
      ctx.fillStyle = `rgba(255, 240, 210, ${a})`;
      ctx.fillRect(x, y, s * 0.003, s * 0.003);
    }
    // Mars orb
    const mg = ctx.createRadialGradient(s * 0.74, s * 0.24, s * 0.01, s * 0.76, s * 0.26, s * 0.14);
    mg.addColorStop(0, '#ff8e53');
    mg.addColorStop(0.7, '#b52b14');
    mg.addColorStop(1, 'rgba(181,43,20,0)');
    ctx.fillStyle = mg;
    ctx.beginPath();
    ctx.arc(s * 0.76, s * 0.26, s * 0.14, 0, Math.PI * 2);
    ctx.fill();
  } else if (id === 'proc-therapy-diner') {
    const g = ctx.createLinearGradient(0, 0, 0, s);
    g.addColorStop(0, '#14081c');
    g.addColorStop(0.62, '#2a0d2e');
    g.addColorStop(1, '#09060e');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, s, s);
    // Neon tube stripes
    const pulse = 0.65 + 0.35 * Math.sin(t * 3.5);
    ctx.strokeStyle = `rgba(255, 46, 147, ${0.55 * pulse})`;
    ctx.lineWidth = s * 0.008;
    ctx.beginPath();
    ctx.moveTo(0, s * 0.22);
    ctx.lineTo(s, s * 0.22);
    ctx.stroke();
    ctx.strokeStyle = `rgba(0, 229, 255, ${0.55 * pulse})`;
    ctx.beginPath();
    ctx.moveTo(0, s * 0.26);
    ctx.lineTo(s, s * 0.26);
    ctx.stroke();
    // Diner checker floor
    const fy = s * 0.76;
    const cell = s / 12;
    for (let r = 0; r < 4; r++) {
      for (let c = 0; c < 12; c++) {
        ctx.fillStyle = (r + c) % 2 === 0 ? 'rgba(255,255,255,0.12)' : 'rgba(5,7,13,0.45)';
        ctx.fillRect(c * cell, fy + r * cell * 0.6, cell, cell * 0.6);
      }
    }
  } else {
    ctx.fillStyle = '#070a14';
    ctx.fillRect(0, 0, s, s);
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
    g.addColorStop(0, 'rgba(255, 200, 45, 0.20)');
    g.addColorStop(0.7, 'rgba(255, 135, 20, 0.10)');
    g.addColorStop(1, 'rgba(80, 35, 0, 0.22)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, s, s);
    drawWisps(ctx, s, t, 5, 'rgba(255, 245, 220, 0.20)', 1.0);
  } else if (toastId === 'extra-crispy') {
    const g = ctx.createRadialGradient(s * 0.5, s * 0.48, s * 0.08, s * 0.5, s * 0.5, s * 0.72);
    g.addColorStop(0, 'rgba(255, 140, 20, 0.22)');
    g.addColorStop(0.65, 'rgba(180, 60, 0, 0.18)');
    g.addColorStop(1, 'rgba(35, 10, 0, 0.42)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, s, s);
    drawWisps(ctx, s, t, 7, 'rgba(255, 220, 175, 0.22)', 1.3);
  } else if (toastId === 'burnt') {
    const g = ctx.createRadialGradient(s * 0.5, s * 0.46, s * 0.16, s * 0.5, s * 0.5, s * 0.72);
    g.addColorStop(0, 'rgba(35, 18, 12, 0.12)');
    g.addColorStop(0.62, 'rgba(15, 8, 6, 0.36)');
    g.addColorStop(1, 'rgba(0, 0, 0, 0.74)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, s, s);
    drawWisps(ctx, s, t, 9, 'rgba(90, 90, 102, 0.32)', 1.6);
    drawEmbers(ctx, s, t, 18, '#ff5a1f');
  } else if (toastId === 'nuclear-ash') {
    const g = ctx.createRadialGradient(s * 0.5, s * 0.46, s * 0.12, s * 0.5, s * 0.5, s * 0.72);
    g.addColorStop(0, 'rgba(0, 229, 255, 0.10)');
    g.addColorStop(0.55, 'rgba(25, 12, 16, 0.34)');
    g.addColorStop(1, 'rgba(0, 0, 0, 0.76)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, s, s);
    drawWisps(ctx, s, t, 8, 'rgba(150, 160, 178, 0.24)', 1.4);
    drawEmbers(ctx, s, t, 26, '#ff6b00');
    drawEmbers(ctx, s, t + 4.2, 14, '#00e5ff');
  }

  ctx.restore();
}

function drawWisps(ctx, s, t, count, color, speed) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineCap = 'round';
  ctx.lineWidth = s * 0.016;
  for (let i = 0; i < count; i++) {
    const prog = ((t * 0.28 * speed) + i / count) % 1;
    const baseX = s * (0.28 + (i / Math.max(1, count - 1)) * 0.44);
    const yStart = s * 0.56 - prog * s * 0.48;
    const alpha = Math.sin(prog * Math.PI);
    ctx.globalAlpha = alpha * 0.85;
    ctx.beginPath();
    ctx.moveTo(baseX + Math.sin(t * 2 + i) * s * 0.02, yStart + s * 0.08);
    ctx.quadraticCurveTo(
      baseX + Math.cos(t * 2.5 + i * 2) * s * 0.04,
      yStart + s * 0.02,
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
    const x = s * (0.16 + ((i * 73) % 68) / 100) + Math.sin(t * 3 + i) * s * 0.03;
    const y = s * (0.62 - prog * 0.62);
    const r = s * (0.003 + (i % 3) * 0.0022);
    ctx.globalAlpha = Math.sin(prog * Math.PI) * 0.9;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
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
      ctx.fillStyle = i % 2 === 0 ? 'rgba(0, 229, 255, 0.22)' : 'rgba(255, 46, 147, 0.22)';
      ctx.fillRect(dx, y, s, h);
    }
    ctx.strokeStyle = 'rgba(0, 229, 255, 0.32)';
    ctx.lineWidth = s * 0.005;
    ctx.strokeRect(s * 0.015, s * 0.015, s * 0.97, s * 0.97);
  } else if (fxId === 'vhs-tracking') {
    const bandY = ((t * 0.55) % 1) * s;
    ctx.fillStyle = 'rgba(255, 255, 255, 0.14)';
    ctx.fillRect(0, bandY, s, s * 0.016);
    ctx.fillStyle = 'rgba(255, 46, 147, 0.16)';
    ctx.fillRect(0, bandY + s * 0.018, s, s * 0.008);
    // Subtle REC badge
    if (s >= 320) {
      ctx.font = `700 ${Math.round(s * 0.028)}px "JetBrains Mono", monospace`;
      ctx.fillStyle = Math.floor(t * 2) % 2 === 0 ? '#ff3838' : 'rgba(255,56,56,0.35)';
      ctx.fillText('● REC  FBM-VHS', s * 0.04, s * 0.955);
    }
  } else if (fxId === 'pyrite-sparkle') {
    for (let i = 0; i < 16; i++) {
      const cx = s * (0.12 + ((i * 197) % 76) / 100);
      const cy = s * (0.12 + ((i * 263) % 74) / 100);
      const phase = Math.sin(t * 4.2 + i * 1.4) * 0.5 + 0.5;
      if (phase < 0.25) continue;
      const r = s * (0.012 + phase * 0.022);
      ctx.save();
      ctx.translate(cx, cy);
      ctx.globalAlpha = phase;
      ctx.fillStyle = i % 3 === 0 ? '#ffffff' : '#ffd400';
      ctx.beginPath();
      ctx.moveTo(0, -r);
      ctx.quadraticCurveTo(r * 0.16, -r * 0.16, r, 0);
      ctx.quadraticCurveTo(r * 0.16, r * 0.16, 0, r);
      ctx.quadraticCurveTo(-r * 0.16, r * 0.16, -r, 0);
      ctx.quadraticCurveTo(-r * 0.16, -r * 0.16, 0, -r);
      ctx.fill();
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
  const popOffset = opts.popOffset || 0; // pixels in 1024 space (positive = tucked deeper inside toaster)

  const bgObj = manifest.bg.find((x) => x.id === recipe.bg) || manifest.bg[0];
  const vObj = manifest.vessel.find((x) => x.id === recipe.vessel) || manifest.vessel[0];
  const sObj = manifest.skull.find((x) => x.id === recipe.skull) || manifest.skull[0];
  const tObj = manifest.topping.find((x) => x.id === recipe.topping) || manifest.topping[0];

  const [bgImg, vBack, skullImg, vFront, topImg] = await Promise.all([
    bgObj.type === 'image' ? loadImage(bgObj.src) : Promise.resolve(null),
    loadImage(vObj.back),
    loadImage(sObj.src),
    loadImage(vObj.front),
    tObj && tObj.src ? loadImage(tObj.src) : Promise.resolve(null),
  ]);

  ctx.clearRect(0, 0, size, size);

  // 1. Background
  if (bgObj.type === 'image' && bgImg) {
    ctx.drawImage(bgImg, 0, 0, size, size);
  } else {
    drawProceduralBg(ctx, bgObj.id, size, t);
  }

  // 2. Toaster Back (behind skull)
  if (vBack) ctx.drawImage(vBack, 0, 0, size, size);

  // 3. Skull / Character (pops up out of toaster slot, clipped cleanly at front lip!)
  const dy = (popOffset / 1024) * size;
  if (skullImg) {
    ctx.save();
    // Clip above the toaster's bottom so dipping down never pokes out under the toaster
    ctx.beginPath();
    ctx.rect(0, 0, size, size * 0.68);
    ctx.clip();
    ctx.drawImage(skullImg, 0, dy, size, size);
    ctx.restore();
  }

  // 4. Toaster Front (front lip & faceplate covers lower edge of skull)
  if (vFront) ctx.drawImage(vFront, 0, 0, size, size);

  // 5. Toppings / Props (follow the skull pop offset!)
  if (topImg) {
    ctx.drawImage(topImg, 0, dy, size, size);
  }

  // 6. Toast Level (color grading + rising steam/smoke/embers)
  drawToastLevel(ctx, recipe.toast, size, t);

  // 7. Glitch FX
  drawGlitchFx(ctx, recipe.fx, size, t);
}
