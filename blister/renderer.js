/* FBM Bootleg Blister-Pack Action Figure Renderer (900x1200) */
(() => {
  const CARD = { x: 30, y: 24, w: 840, h: 1152, r: 44 };
  const BLISTER = { x: 84, y: 278, w: 732, h: 722, r: 34 };
  const FIG_BOX = { x: 108, y: 302, w: 376, h: 674, r: 28 };
  const ACC_BOXES = [
    { x: 508, y: 302, w: 284, h: 208, r: 24 },
    { x: 508, y: 534, w: 284, h: 208, r: 24 },
    { x: 508, y: 766, w: 284, h: 208, r: 24 },
  ];

  const THEMES = {
    "arcade-noir": {
      name: "Arcade Noir",
      code: "#05070D",
      bgTop: "#0c111e",
      bgBot: "#05070d",
      primary: "#FFD400",
      primaryDark: "#E59A00",
      secondary: "#00E5FF",
      accent: "#FFE866",
      textDark: "#080b12",
      stickerBg: "#FFD400",
      stickerText: "#080b12",
      warnBorder: "#FFD400",
      warnText: "#FFD400",
      pattern: "noir",
      swatch: "linear-gradient(135deg, #070a12 45%, #ffd400 45%, #ffd400 72%, #00e5ff 72%)",
    },
    "pyrite-gold": {
      name: "Pyrite Gold Foil",
      code: "#PYR17E",
      bgTop: "#1c160b",
      bgBot: "#090704",
      primary: "#FFE47A",
      primaryDark: "#B9821E",
      secondary: "#F5C451",
      accent: "#FFF3B8",
      textDark: "#120d04",
      stickerBg: "#FFE47A",
      stickerText: "#120d04",
      warnBorder: "#F5C451",
      warnText: "#FFE47A",
      pattern: "pyrite",
      swatch: "linear-gradient(135deg, #161108 40%, #d49b2a 70%, #fff1a8 100%)",
    },
    "dead-signal": {
      name: "Dead Signal 404",
      code: "#404CRT",
      bgTop: "#11131b",
      bgBot: "#07080d",
      primary: "#00E5FF",
      primaryDark: "#0088CC",
      secondary: "#FF2A85",
      accent: "#FFD400",
      textDark: "#07090f",
      stickerBg: "#FF2A85",
      stickerText: "#FFFFFF",
      warnBorder: "#00E5FF",
      warnText: "#00E5FF",
      pattern: "smpte",
      swatch: "linear-gradient(90deg, #ffd400 0 25%, #00e5ff 25% 50%, #00e676 50% 75%, #ff2a85 75% 100%)",
    },
    "diner-mint": {
      name: "Retro Diner Mint",
      code: "#D1NER5",
      bgTop: "#133b3b",
      bgBot: "#0a2122",
      primary: "#FFF3D1",
      primaryDark: "#E6C78A",
      secondary: "#FF4252",
      accent: "#4CE0C8",
      textDark: "#0d2324",
      stickerBg: "#FF4252",
      stickerText: "#FFF8EA",
      warnBorder: "#FF4252",
      warnText: "#FFF3D1",
      pattern: "diner",
      swatch: "linear-gradient(135deg, #1e5f5d 45%, #ff4252 45%, #ff4252 72%, #fff3d1 72%)",
    },
    "burnt-warning": {
      name: "Burnt Warning",
      code: "#CR1SPY",
      bgTop: "#1c150e",
      bgBot: "#0b0806",
      primary: "#FFC400",
      primaryDark: "#E06D00",
      secondary: "#FF5E00",
      accent: "#FFE066",
      textDark: "#140b04",
      stickerBg: "#FF5E00",
      stickerText: "#FFF7E8",
      warnBorder: "#FFC400",
      warnText: "#FFC400",
      pattern: "hazard",
      swatch: "repeating-linear-gradient(135deg, #ffc400 0 6px, #15120f 6px 12px)",
    },
    "uv-toxic": {
      name: "UV Toxic",
      code: "#UV70X1",
      bgTop: "#1e0b38",
      bgBot: "#0c0418",
      primary: "#C4FF00",
      primaryDark: "#70C900",
      secondary: "#FF2AA8",
      accent: "#00F0FF",
      textDark: "#120521",
      stickerBg: "#C4FF00",
      stickerText: "#120521",
      warnBorder: "#FF2AA8",
      warnText: "#C4FF00",
      pattern: "uv",
      swatch: "linear-gradient(135deg, #1d0a36 40%, #c4ff00 40%, #c4ff00 70%, #ff2aa8 70%)",
    },
    "toasty-crypt": {
      name: "Toasty Crypt",
      code: "#CRYP71",
      bgTop: "#1a1423",
      bgBot: "#08060c",
      primary: "#F5C451",
      primaryDark: "#A8741A",
      secondary: "#9C6BFF",
      accent: "#FFE48A",
      textDark: "#100a18",
      stickerBg: "#F5C451",
      stickerText: "#100a18",
      warnBorder: "#F5C451",
      warnText: "#FFE48A",
      pattern: "crypt",
      swatch: "linear-gradient(135deg, #1b1426 42%, #9c6bff 42%, #9c6bff 64%, #f5c451 64%)",
    },
    "world-1-1": {
      name: "World 1-1",
      code: "#WLD1-1",
      bgTop: "#2c82f0",
      bgBot: "#123b8c",
      primary: "#FFD400",
      primaryDark: "#D97700",
      secondary: "#FF5E3A",
      accent: "#FFF3A1",
      textDark: "#0c1d42",
      stickerBg: "#FF5E3A",
      stickerText: "#FFFFFF",
      warnBorder: "#FFD400",
      warnText: "#FFF3A1",
      pattern: "world11",
      swatch: "linear-gradient(135deg, #2c82f0 42%, #ffd400 42%, #ffd400 70%, #d85a2b 70%)",
    },
    "chrome-holo": {
      name: "Chrome Holo",
      code: "#CHRM99",
      bgTop: "#333c4d",
      bgBot: "#131720",
      primary: "#E8F6FF",
      primaryDark: "#7FA6C7",
      secondary: "#00E5FF",
      accent: "#FF5CE1",
      textDark: "#0a0e16",
      stickerBg: "#00E5FF",
      stickerText: "#091018",
      warnBorder: "#FF5CE1",
      warnText: "#E8F6FF",
      pattern: "chromeholo",
      swatch: "linear-gradient(135deg, #2a3240 20%, #d8ecff 45%, #00e5ff 70%, #ff5ce1 100%)",
    },
    "neon-receipt": {
      name: "Neon Receipt",
      code: "#RCPT00",
      bgTop: "#0e0c14",
      bgBot: "#040306",
      primary: "#FF2A9D",
      primaryDark: "#B50068",
      secondary: "#FFD400",
      accent: "#00F0FF",
      textDark: "#09040b",
      stickerBg: "#FF2A9D",
      stickerText: "#FFFFFF",
      warnBorder: "#FFD400",
      warnText: "#FF2A9D",
      pattern: "receipt",
      swatch: "linear-gradient(135deg, #09080e 42%, #ff2a9d 42%, #ff2a9d 72%, #ffd400 72%)",
    },
  };

  // Cached procedural grain & cardboard wear textures
  let grainCanvas = null;
  let scuffCanvas = null;

  function ensureTextures() {
    if (!grainCanvas) {
      grainCanvas = document.createElement("canvas");
      grainCanvas.width = 256;
      grainCanvas.height = 256;
      const gctx = grainCanvas.getContext("2d");
      const img = gctx.createImageData(256, 256);
      let seed = 1337;
      const rand = () => {
        seed = (seed * 16807) % 2147483647;
        return (seed - 1) / 2147483646;
      };
      for (let i = 0; i < img.data.length; i += 4) {
        const v = Math.floor(rand() * 255);
        img.data[i] = v;
        img.data[i + 1] = v;
        img.data[i + 2] = v;
        img.data[i + 3] = 16;
      }
      gctx.putImageData(img, 0, 0);
    }

    if (!scuffCanvas) {
      scuffCanvas = document.createElement("canvas");
      scuffCanvas.width = 900;
      scuffCanvas.height = 1200;
      const sctx = scuffCanvas.getContext("2d");
      let seed = 90210;
      const rand = () => {
        seed = (seed * 48271) % 2147483647;
        return (seed - 1) / 2147483646;
      };
      // Subtle distressed white/paper edge nicks along card perimeter
      for (let i = 0; i < 420; i++) {
        const side = Math.floor(rand() * 4);
        let x, y;
        if (side === 0) {
          x = CARD.x + rand() * CARD.w;
          y = CARD.y + rand() * 14;
        } else if (side === 1) {
          x = CARD.x + rand() * CARD.w;
          y = CARD.y + CARD.h - rand() * 14;
        } else if (side === 2) {
          x = CARD.x + rand() * 14;
          y = CARD.y + rand() * CARD.h;
        } else {
          x = CARD.x + CARD.w - rand() * 14;
          y = CARD.y + rand() * CARD.h;
        }
        const alpha = 0.06 + rand() * 0.22;
        sctx.fillStyle = `rgba(235, 228, 212, ${alpha.toFixed(3)})`;
        sctx.fillRect(x, y, 1 + rand() * 5, 1 + rand() * 3);
      }
      // Subtle cardboard crease lines near top
      sctx.strokeStyle = "rgba(255, 250, 235, 0.09)";
      sctx.lineWidth = 1.2;
      for (let i = 0; i < 18; i++) {
        const x1 = CARD.x + 60 + rand() * (CARD.w - 120);
        const y1 = CARD.y + 8 + rand() * 90;
        sctx.beginPath();
        sctx.moveTo(x1, y1);
        sctx.lineTo(x1 + (rand() - 0.5) * 45, y1 + rand() * 35);
        sctx.stroke();
      }
    }
  }

  function roundRectPath(ctx, x, y, w, h, r) {
    const rr = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + rr, y);
    ctx.arcTo(x + w, y, x + w, y + h, rr);
    ctx.arcTo(x + w, y + h, x, y + h, rr);
    ctx.arcTo(x, y + h, x, y, rr);
    ctx.arcTo(x, y, x + w, y, rr);
    ctx.closePath();
  }

  function drawPegSlotPath(ctx) {
    // Classic retail sombrero euro-hook cutout centered at x=450, y=72
    const cx = 450;
    const y = 74;
    ctx.beginPath();
    ctx.moveTo(cx - 66, y);
    ctx.arc(cx - 66, y + 11, 11, -Math.PI / 2, Math.PI / 2, true);
    ctx.lineTo(cx + 66, y + 22);
    ctx.arc(cx + 66, y + 11, 11, Math.PI / 2, -Math.PI / 2, true);
    ctx.lineTo(cx + 22, y);
    ctx.arc(cx, y - 4, 22, 0.18, Math.PI - 0.18, true);
    ctx.closePath();
  }

  function drawToastIcon(ctx, cx, cy, size, fill = "#FFD400", crust = "#A66300") {
    ctx.save();
    ctx.translate(cx, cy);
    const w = size;
    const h = size * 1.04;
    // Crust outer shape
    ctx.beginPath();
    ctx.moveTo(-w * 0.44, h * 0.48);
    ctx.lineTo(-w * 0.44, -h * 0.06);
    ctx.quadraticCurveTo(-w * 0.56, -h * 0.46, 0, -h * 0.48);
    ctx.quadraticCurveTo(w * 0.56, -h * 0.46, w * 0.44, -h * 0.06);
    ctx.lineTo(w * 0.44, h * 0.48);
    ctx.closePath();
    ctx.fillStyle = crust;
    ctx.fill();
    ctx.lineWidth = Math.max(2, size * 0.07);
    ctx.strokeStyle = "#080b12";
    ctx.stroke();

    // Inner golden crumb
    ctx.scale(0.8, 0.8);
    ctx.fillStyle = fill;
    ctx.fill();

    // Tiny crumb dots
    ctx.fillStyle = "rgba(130, 72, 0, 0.35)";
    const dots = [[-0.18, -0.1], [0.16, -0.05], [-0.08, 0.16], [0.18, 0.22], [0, -0.22]];
    for (const [dx, dy] of dots) {
      ctx.beginPath();
      ctx.arc(dx * w, dy * h, Math.max(1.2, size * 0.032), 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  function drawHalftoneDots(ctx, x, y, w, h, color, maxR = 4.2, step = 12, dir = "right") {
    ctx.save();
    ctx.fillStyle = color;
    for (let py = y; py < y + h; py += step) {
      for (let px = x; px < x + w; px += step) {
        let t = (px - x) / w;
        if (dir === "left") t = 1 - t;
        else if (dir === "radial") {
          const dx = (px - (x + w / 2)) / (w / 2);
          const dy = (py - (y + h / 2)) / (h / 2);
          t = Math.max(0, 1 - Math.hypot(dx, dy));
        }
        const r = Math.max(0, t * maxR);
        if (r > 0.5) {
          ctx.beginPath();
          ctx.arc(px, py, r, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }
    ctx.restore();
  }

  function drawCardPattern(ctx, theme) {
    // Base vertical card gradient
    const bg = ctx.createLinearGradient(0, CARD.y, 0, CARD.y + CARD.h);
    bg.addColorStop(0, theme.bgTop);
    bg.addColorStop(1, theme.bgBot);
    ctx.fillStyle = bg;
    ctx.fillRect(CARD.x, CARD.y, CARD.w, CARD.h);

    // Subtle radial spotlight behind center
    const glow = ctx.createRadialGradient(450, 560, 40, 450, 560, 520);
    glow.addColorStop(0, theme.secondary + "22");
    glow.addColorStop(0.55, theme.primary + "0d");
    glow.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = glow;
    ctx.fillRect(CARD.x, CARD.y, CARD.w, CARD.h);

    if (theme.pattern === "smpte") {
      // Muted SMPTE color bars behind header & sides
      const bars = ["#D9D9D9", "#FFD400", "#00E5FF", "#00E676", "#FF2A85", "#FF3B30", "#2962FF"];
      const bw = CARD.w / bars.length;
      ctx.save();
      ctx.globalAlpha = 0.16;
      bars.forEach((c, i) => {
        ctx.fillStyle = c;
        ctx.fillRect(CARD.x + i * bw, CARD.y, bw + 1, CARD.h);
      });
      ctx.restore();
      // CRT scanlines
      ctx.fillStyle = "rgba(0, 0, 0, 0.28)";
      for (let sy = CARD.y; sy < CARD.y + CARD.h; sy += 5) {
        ctx.fillRect(CARD.x, sy, CARD.w, 2);
      }
    } else if (theme.pattern === "diner") {
      // Retro checkerboard trim strips on left & right edges
      const sq = 16;
      ctx.save();
      ctx.globalAlpha = 0.28;
      for (let row = 0; row < 48; row++) {
        for (let col = 0; col < 3; col++) {
          ctx.fillStyle = (row + col) % 2 === 0 ? "#FFF3D1" : "#FF4252";
          ctx.fillRect(CARD.x + 14 + col * sq, CARD.y + 240 + row * sq, sq, sq);
          ctx.fillRect(CARD.x + CARD.w - 14 - (col + 1) * sq, CARD.y + 240 + row * sq, sq, sq);
        }
      }
      ctx.restore();
    } else if (theme.pattern === "hazard") {
      // Bold diagonal caution stripes along left and right margins
      ctx.save();
      ctx.beginPath();
      ctx.rect(CARD.x + 10, CARD.y + 230, 56, 760);
      ctx.rect(CARD.x + CARD.w - 66, CARD.y + 230, 56, 760);
      ctx.clip();
      ctx.fillStyle = theme.primary + "55";
      for (let sy = CARD.y + 180; sy < CARD.y + 1060; sy += 28) {
        ctx.beginPath();
        ctx.moveTo(CARD.x, sy);
        ctx.lineTo(CARD.x + CARD.w, sy - 110);
        ctx.lineTo(CARD.x + CARD.w, sy - 96);
        ctx.lineTo(CARD.x, sy + 14);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();
    } else if (theme.pattern === "pyrite") {
      // Metallic gold geometric facet lines
      ctx.save();
      ctx.strokeStyle = "rgba(255, 228, 122, 0.14)";
      ctx.lineWidth = 1.5;
      for (let y = CARD.y + 80; y < CARD.y + CARD.h; y += 90) {
        ctx.beginPath();
        ctx.moveTo(CARD.x, y);
        ctx.lineTo(CARD.x + 110, y - 45);
        ctx.lineTo(CARD.x + 220, y);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(CARD.x + CARD.w, y);
        ctx.lineTo(CARD.x + CARD.w - 110, y - 45);
        ctx.lineTo(CARD.x + CARD.w - 220, y);
        ctx.stroke();
      }
      ctx.restore();
    } else if (theme.pattern === "crypt") {
      // Dark dungeon stone masonry bricks + gold skull crests
      ctx.save();
      const bh = 38, bw = 84;
      ctx.strokeStyle = "rgba(255, 255, 255, 0.055)";
      ctx.lineWidth = 2;
      for (let row = 0; row * bh < CARD.h; row++) {
        const y = CARD.y + row * bh;
        const offset = (row % 2) * (bw / 2);
        for (let col = -1; col * bw < CARD.w + bw; col++) {
          const x = CARD.x + col * bw + offset;
          ctx.fillStyle = ((row + col) % 3 === 0) ? "rgba(255,255,255,0.025)" : "rgba(0,0,0,0.16)";
          ctx.fillRect(x + 2, y + 2, bw - 4, bh - 4);
          ctx.strokeRect(x + 1, y + 1, bw - 2, bh - 2);
        }
      }
      // Subtle gold skull-crest medallions along left & right dungeon pillars
      ctx.strokeStyle = "rgba(245, 196, 81, 0.28)";
      ctx.fillStyle = "rgba(245, 196, 81, 0.14)";
      ctx.lineWidth = 2;
      [CARD.x + 42, CARD.x + CARD.w - 42].forEach((cx) => {
        for (let cy = CARD.y + 320; cy <= CARD.y + 920; cy += 120) {
          ctx.beginPath();
          ctx.arc(cx, cy, 18, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          // Tiny skull silhouette inside crest
          ctx.fillStyle = "rgba(245, 196, 81, 0.42)";
          ctx.beginPath();
          ctx.arc(cx, cy - 2, 7.5, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillRect(cx - 4.5, cy + 3, 9, 5);
          ctx.fillStyle = "#120c1a";
          ctx.fillRect(cx - 4, cy - 4, 2.5, 2.5);
          ctx.fillRect(cx + 1.5, cy - 4, 2.5, 2.5);
          ctx.fillStyle = "rgba(245, 196, 81, 0.14)";
        }
      });
      ctx.restore();
    } else if (theme.pattern === "world11") {
      // Vibrant retro blue sky with blocky pixel clouds + terracotta pixel brick border + yellow '?' blocks
      ctx.save();
      // Pixel clouds in upper backdrop
      ctx.fillStyle = "rgba(255, 255, 255, 0.16)";
      const clouds = [
        [CARD.x + 110, CARD.y + 110, 14],
        [CARD.x + 610, CARD.y + 95, 12],
        [CARD.x + 360, CARD.y + 230, 10],
      ];
      clouds.forEach(([cx, cy, s]) => {
        ctx.fillRect(cx, cy, s * 6, s * 2);
        ctx.fillRect(cx + s, cy - s, s * 4, s);
        ctx.fillRect(cx + s * 2, cy - s * 1.6, s * 2, s);
      });
      // Left & right retro pixel brick columns
      const bSize = 26;
      for (let y = CARD.y + 240; y < CARD.y + CARD.h - 130; y += bSize) {
        [CARD.x + 14, CARD.x + CARD.w - 14 - bSize * 2].forEach((bx) => {
          for (let c = 0; c < 2; c++) {
            const x = bx + c * bSize;
            ctx.fillStyle = "#c85224";
            ctx.fillRect(x + 1, y + 1, bSize - 2, bSize - 2);
            ctx.fillStyle = "#f28c52";
            ctx.fillRect(x + 2, y + 2, bSize - 4, 3);
            ctx.fillStyle = "#6e250b";
            ctx.fillRect(x + 2, y + bSize - 4, bSize - 4, 3);
          }
        });
      }
      // Yellow '?' question blocks flanking header & bottom corners
      const qBlocks = [
        [CARD.x + 24, CARD.y + 188],
        [CARD.x + CARD.w - 64, CARD.y + 188],
        [CARD.x + 24, CARD.y + 986],
        [CARD.x + CARD.w - 64, CARD.y + 986],
      ];
      qBlocks.forEach(([qx, qy]) => {
        ctx.fillStyle = "#FFD400";
        ctx.fillRect(qx, qy, 40, 40);
        ctx.strokeStyle = "#8C4A00";
        ctx.lineWidth = 3;
        ctx.strokeRect(qx + 1.5, qy + 1.5, 37, 37);
        // Corner rivets
        ctx.fillStyle = "#8C4A00";
        ctx.fillRect(qx + 5, qy + 5, 3, 3);
        ctx.fillRect(qx + 32, qy + 5, 3, 3);
        ctx.fillRect(qx + 5, qy + 32, 3, 3);
        ctx.fillRect(qx + 32, qy + 32, 3, 3);
        ctx.font = '900 24px "Anton", sans-serif';
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillStyle = "#FFF7CC";
        ctx.fillText("?", qx + 20, qy + 22);
      });
      ctx.restore();
    } else if (theme.pattern === "chromeholo") {
      // Brushed metallic silver hairline grain + prismatic cyan/magenta diagonal sheen
      ctx.save();
      for (let sy = CARD.y; sy < CARD.y + CARD.h; sy += 3) {
        ctx.fillStyle = sy % 6 === 0 ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.06)";
        ctx.fillRect(CARD.x, sy, CARD.w, 1.5);
      }
      const prism = ctx.createLinearGradient(CARD.x, CARD.y, CARD.x + CARD.w, CARD.y + CARD.h);
      prism.addColorStop(0.0, "rgba(0, 229, 255, 0.22)");
      prism.addColorStop(0.28, "rgba(255, 92, 225, 0.18)");
      prism.addColorStop(0.52, "rgba(255, 255, 255, 0.20)");
      prism.addColorStop(0.75, "rgba(0, 229, 255, 0.22)");
      prism.addColorStop(1.0, "rgba(255, 212, 0, 0.16)");
      ctx.fillStyle = prism;
      ctx.fillRect(CARD.x, CARD.y, CARD.w, CARD.h);
      // Sharp diagonal specular foil slashes
      ctx.fillStyle = "rgba(255, 255, 255, 0.10)";
      for (let i = -1; i < 4; i++) {
        const sx = CARD.x + i * 260;
        ctx.beginPath();
        ctx.moveTo(sx, CARD.y);
        ctx.lineTo(sx + 75, CARD.y);
        ctx.lineTo(sx - 180, CARD.y + CARD.h);
        ctx.lineTo(sx - 255, CARD.y + CARD.h);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();
    } else if (theme.pattern === "receipt") {
      // Griftelato-inspired black thermal receipt with asterisk dividers + hot pink/yellow ink
      ctx.save();
      ctx.font = '700 13px "JetBrains Mono", monospace';
      ctx.textAlign = "center";
      ctx.fillStyle = "rgba(255, 42, 157, 0.24)";
      const stars = "* ".repeat(36).trim();
      for (let sy = CARD.y + 84; sy < CARD.y + CARD.h - 40; sy += 96) {
        ctx.fillText(stars, CARD.x + CARD.w / 2, sy);
      }
      // Subtle monospace thermal receipt edge codes on left & right margins
      ctx.fillStyle = "rgba(255, 212, 0, 0.28)";
      ctx.font = '700 11px "JetBrains Mono", monospace';
      ctx.textAlign = "left";
      const rows = ["QTY 01", "$0.00", "FREE", "MINT:NO", "TAX 0%", "TOTAL 0"];
      rows.forEach((lbl, i) => {
        const y = CARD.y + 340 + i * 105;
        ctx.fillText(lbl, CARD.x + 18, y);
        ctx.fillText(lbl, CARD.x + CARD.w - 68, y + 36);
      });
      // Dashed receipt frame line
      ctx.setLineDash([8, 6]);
      ctx.strokeStyle = "rgba(255, 42, 157, 0.45)";
      ctx.lineWidth = 2;
      roundRectPath(ctx, CARD.x + 16, CARD.y + 16, CARD.w - 32, CARD.h - 32, 32);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();
    }

    // Halftone dot accents on upper-left & mid-left/right (Arcade Noir signature!)
    drawHalftoneDots(ctx, CARD.x + 26, CARD.y + 44, 150, 180, theme.primary + "38", 3.6, 11, "left");
    drawHalftoneDots(ctx, CARD.x + 20, CARD.y + 340, 120, 420, theme.primary + "2a", 4.0, 12, "left");
    drawHalftoneDots(ctx, CARD.x + CARD.w - 140, CARD.y + 320, 120, 420, theme.secondary + "26", 3.8, 12, "right");

    // Diagonal side caution/arcade stripes along outer edges
    if (theme.pattern !== "hazard" && theme.pattern !== "diner") {
      ctx.save();
      ctx.fillStyle = theme.primary + "44";
      for (let i = 0; i < 16; i++) {
        const sy = 420 + i * 24;
        // Left margin stripes
        ctx.beginPath();
        ctx.moveTo(CARD.x + 16, sy);
        ctx.lineTo(CARD.x + 68, sy - 22);
        ctx.lineTo(CARD.x + 68, sy - 11);
        ctx.lineTo(CARD.x + 16, sy + 11);
        ctx.closePath();
        ctx.fill();
        // Right margin stripes
        ctx.beginPath();
        ctx.moveTo(CARD.x + CARD.w - 68, sy);
        ctx.lineTo(CARD.x + CARD.w - 16, sy - 22);
        ctx.lineTo(CARD.x + CARD.w - 16, sy - 11);
        ctx.lineTo(CARD.x + CARD.w - 68, sy + 11);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();
    }

    // Crisp outer tech border frame inside card
    ctx.save();
    ctx.strokeStyle = theme.primary + "66";
    ctx.lineWidth = 2.5;
    roundRectPath(ctx, CARD.x + 16, CARD.y + 16, CARD.w - 32, CARD.h - 32, 32);
    ctx.stroke();

    // Inner cyan corner tech brackets
    ctx.strokeStyle = theme.secondary + "aa";
    ctx.lineWidth = 3;
    // Top-left circuit bracket
    ctx.beginPath();
    ctx.moveTo(CARD.x + 28, CARD.y + 170);
    ctx.lineTo(CARD.x + 28, CARD.y + 62);
    ctx.lineTo(CARD.x + 68, CARD.y + 28);
    ctx.lineTo(CARD.x + 185, CARD.y + 28);
    ctx.stroke();
    // Bottom-left circuit bracket (cleanly above footer)
    ctx.beginPath();
    ctx.moveTo(CARD.x + 28, CARD.y + 810);
    ctx.lineTo(CARD.x + 28, CARD.y + 960);
    ctx.lineTo(CARD.x + 56, CARD.y + 988);
    ctx.stroke();
    // Bottom-right circuit bracket (cleanly above footer)
    ctx.beginPath();
    ctx.moveTo(CARD.x + CARD.w - 28, CARD.y + 810);
    ctx.lineTo(CARD.x + CARD.w - 28, CARD.y + 960);
    ctx.lineTo(CARD.x + CARD.w - 56, CARD.y + 988);
    ctx.stroke();
    ctx.restore();
  }

  function drawHeader(ctx, state, theme) {
    const subtitle = (state.subtitle || "THERAPY TOASTER").toUpperCase().trim() || "THERAPY TOASTER";
    const title = (state.name || "MR. TOASTY").toUpperCase().trim() || "MR. TOASTY";

    // Subtitle row with flanking /////// stripes
    ctx.save();
    ctx.font = '700 26px "Chakra Petch", "Inter", sans-serif';
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    const subW = Math.min(340, ctx.measureText(subtitle).width);
    const subY = 132;

    // Flanking slanted stripes
    const drawSlashGroup = (startX, count) => {
      for (let i = 0; i < count; i++) {
        ctx.fillStyle = i % 2 === 0 ? theme.secondary : theme.primary;
        const sx = startX + i * 13;
        ctx.beginPath();
        ctx.moveTo(sx + 6, subY - 9);
        ctx.lineTo(sx + 13, subY - 9);
        ctx.lineTo(sx + 7, subY + 9);
        ctx.lineTo(sx, subY + 9);
        ctx.closePath();
        ctx.fill();
      }
    };
    drawSlashGroup(450 - subW / 2 - 106, 7);
    drawSlashGroup(450 + subW / 2 + 16, 7);

    ctx.fillStyle = theme.primary;
    ctx.fillText(subtitle, 450, subY, 340);
    ctx.restore();

    // Big bold Figure Name flanked by toast icons
    ctx.save();
    let fontSize = 104;
    if (title.length > 10) fontSize = Math.max(62, Math.floor(104 * (10 / title.length)));
    ctx.font = `400 ${fontSize}px "Anton", "Impact", sans-serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    const titleY = 216;
    const maxTitleW = 515;

    // Outer neon stroke
    ctx.lineJoin = "round";
    ctx.lineWidth = 22;
    ctx.strokeStyle = theme.secondary;
    ctx.strokeText(title, 450, titleY, maxTitleW);

    // Dark inner outline
    ctx.lineWidth = 13;
    ctx.strokeStyle = "#06080e";
    ctx.strokeText(title, 450, titleY, maxTitleW);

    // Rich vertical gradient fill
    const tGrad = ctx.createLinearGradient(0, titleY - fontSize * 0.55, 0, titleY + fontSize * 0.5);
    tGrad.addColorStop(0, theme.accent);
    tGrad.addColorStop(0.55, theme.primary);
    tGrad.addColorStop(1, theme.primaryDark);
    ctx.fillStyle = tGrad;
    ctx.fillText(title, 450, titleY, maxTitleW);
    ctx.restore();

    // Two crisp golden toast icons flanking the title
    drawToastIcon(ctx, 116, 218, 52, theme.primary, theme.primaryDark);
    drawToastIcon(ctx, 784, 224, 52, theme.primary, theme.primaryDark);
  }

  function drawRaritySticker(ctx, rarity, theme) {
    const cx = 758;
    const cy = 104;
    const outerR = 74;
    const innerR = 57;
    const spikes = 22;

    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(0.05);

    // Sticker drop shadow
    ctx.shadowColor = "rgba(0, 0, 0, 0.65)";
    ctx.shadowBlur = 14;
    ctx.shadowOffsetX = 0;
    ctx.shadowOffsetY = 6;

    ctx.beginPath();
    for (let i = 0; i < spikes * 2; i++) {
      const r = i % 2 === 0 ? outerR : innerR;
      const angle = (i * Math.PI) / spikes;
      const px = Math.cos(angle) * r;
      const py = Math.sin(angle) * r;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();

    const sGrad = ctx.createLinearGradient(0, -outerR, 0, outerR);
    sGrad.addColorStop(0, theme.stickerBg);
    sGrad.addColorStop(1, theme.primaryDark);
    ctx.fillStyle = sGrad;
    ctx.fill();
    ctx.shadowColor = "transparent";
    ctx.lineWidth = 3;
    ctx.strokeStyle = "#080b12";
    ctx.stroke();

    // Percentage
    ctx.fillStyle = theme.stickerText;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = '800 38px "Anton", "Impact", sans-serif';
    ctx.fillText(rarity.pctLabel, 0, -9);

    // Tier text
    ctx.font = '700 12px "Chakra Petch", sans-serif';
    ctx.fillText(rarity.tier, 0, 20, 102);
    ctx.restore();
  }

  function drawCavityBackdrops(ctx, theme) {
    // Figure cavity backdrop aura
    ctx.save();
    roundRectPath(ctx, FIG_BOX.x, FIG_BOX.y, FIG_BOX.w, FIG_BOX.h, FIG_BOX.r);
    ctx.clip();
    const figGrad = ctx.createRadialGradient(
      FIG_BOX.x + FIG_BOX.w / 2,
      FIG_BOX.y + FIG_BOX.h * 0.44,
      30,
      FIG_BOX.x + FIG_BOX.w / 2,
      FIG_BOX.y + FIG_BOX.h * 0.48,
      340
    );
    figGrad.addColorStop(0, theme.secondary + "24");
    figGrad.addColorStop(0.55, "rgba(10, 14, 24, 0.35)");
    figGrad.addColorStop(1, "rgba(0, 0, 0, 0.72)");
    ctx.fillStyle = figGrad;
    ctx.fillRect(FIG_BOX.x, FIG_BOX.y, FIG_BOX.w, FIG_BOX.h);
    ctx.restore();

    // Accessory 1: comic zap bursts behind item
    const a0 = ACC_BOXES[0];
    ctx.save();
    roundRectPath(ctx, a0.x, a0.y, a0.w, a0.h, a0.r);
    ctx.clip();
    ctx.fillStyle = "rgba(0, 0, 0, 0.38)";
    ctx.fillRect(a0.x, a0.y, a0.w, a0.h);
    ctx.fillStyle = theme.primary + "cc";
    const drawZap = (x1, y1, x2, y2, x3, y3) => {
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.lineTo(x3, y3);
      ctx.closePath();
      ctx.fill();
    };
    drawZap(a0.x + 18, a0.y + 72, a0.x + 76, a0.y + 92, a0.x + 28, a0.y + 104);
    drawZap(a0.x + 36, a0.y + 34, a0.x + 84, a0.y + 74, a0.x + 56, a0.y + 84);
    drawZap(a0.x + a0.w - 18, a0.y + 70, a0.x + a0.w - 76, a0.y + 92, a0.x + a0.w - 28, a0.y + 104);
    drawZap(a0.x + a0.w - 36, a0.y + 34, a0.x + a0.w - 84, a0.y + 74, a0.x + a0.w - 56, a0.y + 84);
    ctx.restore();

    // Accessory 2: soft glowing sparkles + halftone behind item
    const a1 = ACC_BOXES[1];
    ctx.save();
    roundRectPath(ctx, a1.x, a1.y, a1.w, a1.h, a1.r);
    ctx.clip();
    const g1 = ctx.createRadialGradient(a1.x + a1.w / 2, a1.y + a1.h / 2, 16, a1.x + a1.w / 2, a1.y + a1.h / 2, 130);
    g1.addColorStop(0, theme.primary + "36");
    g1.addColorStop(1, "rgba(0,0,0,0.45)");
    ctx.fillStyle = g1;
    ctx.fillRect(a1.x, a1.y, a1.w, a1.h);
    // Tiny sparkle stars
    ctx.fillStyle = theme.accent;
    const stars = [[42, 42], [238, 48], [34, 152], [244, 156], [190, 28]];
    for (const [sx, sy] of stars) {
      ctx.beginPath();
      ctx.arc(a1.x + sx, a1.y + sy, 2.6, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    // Accessory 3: dark collector tray with subtle tech floor lines
    const a2 = ACC_BOXES[2];
    ctx.save();
    roundRectPath(ctx, a2.x, a2.y, a2.w, a2.h, a2.r);
    ctx.clip();
    ctx.fillStyle = "rgba(0, 0, 0, 0.44)";
    ctx.fillRect(a2.x, a2.y, a2.w, a2.h);
    ctx.strokeStyle = theme.secondary + "26";
    ctx.lineWidth = 1.5;
    for (let gy = a2.y + 135; gy < a2.y + a2.h; gy += 16) {
      ctx.beginPath();
      ctx.moveTo(a2.x + 12, gy);
      ctx.lineTo(a2.x + a2.w - 12, gy);
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawContainedImage(ctx, img, box, padX, padY, shadowBlur = 22) {
    if (!img || !img.complete || img.naturalWidth === 0) return;
    const availW = box.w - padX * 2;
    const availH = box.h - padY * 2;
    const scale = Math.min(availW / img.naturalWidth, availH / img.naturalHeight);
    const dw = img.naturalWidth * scale;
    const dh = img.naturalHeight * scale;
    const dx = box.x + (box.w - dw) / 2;
    const dy = box.y + (box.h - dh) / 2;

    ctx.save();
    // Soft ambient shadow cast onto the backing card inside the blister
    ctx.shadowColor = "rgba(0, 0, 0, 0.78)";
    ctx.shadowBlur = shadowBlur;
    ctx.shadowOffsetX = 6;
    ctx.shadowOffsetY = 14;
    ctx.drawImage(img, dx, dy, dw, dh);
    ctx.restore();
  }

  function drawMoldedCavityRim(ctx, box, tiltX, tiltY) {
    // Inner recessed molded plastic cavity wall
    ctx.save();
    roundRectPath(ctx, box.x, box.y, box.w, box.h, box.r);
    ctx.strokeStyle = "rgba(0, 0, 0, 0.55)";
    ctx.lineWidth = 7;
    ctx.stroke();

    // Raised molded plastic specular rim
    roundRectPath(ctx, box.x + 2, box.y + 2, box.w - 4, box.h - 4, box.r - 2);
    const rimGrad = ctx.createLinearGradient(
      box.x + tiltX * 60,
      box.y + tiltY * 60,
      box.x + box.w,
      box.y + box.h
    );
    rimGrad.addColorStop(0, "rgba(255, 255, 255, 0.62)");
    rimGrad.addColorStop(0.28, "rgba(255, 255, 255, 0.16)");
    rimGrad.addColorStop(0.7, "rgba(255, 255, 255, 0.08)");
    rimGrad.addColorStop(1, "rgba(255, 255, 255, 0.42)");
    ctx.strokeStyle = rimGrad;
    ctx.lineWidth = 3.2;
    ctx.stroke();

    // Soft top dome specular highlight inside the cavity
    ctx.save();
    roundRectPath(ctx, box.x + 4, box.y + 4, box.w - 8, box.h - 8, box.r - 4);
    ctx.clip();
    const domeGrad = ctx.createLinearGradient(
      box.x,
      box.y,
      box.x + box.w * 0.75,
      box.y + box.h * 0.65
    );
    domeGrad.addColorStop(0, "rgba(255, 255, 255, 0.16)");
    domeGrad.addColorStop(0.22, "rgba(255, 255, 255, 0.03)");
    domeGrad.addColorStop(0.55, "rgba(255, 255, 255, 0)");
    domeGrad.addColorStop(1, "rgba(0, 0, 0, 0.12)");
    ctx.fillStyle = domeGrad;
    ctx.fillRect(box.x, box.y, box.w, box.h);
    ctx.restore();

    ctx.restore();
  }

  function drawBlisterOverlay(ctx, finish, tiltX, tiltY) {
    // 1. Outer heat-sealed blister flange shadow & double-bevel rim
    ctx.save();
    roundRectPath(ctx, BLISTER.x, BLISTER.y, BLISTER.w, BLISTER.h, BLISTER.r);
    ctx.shadowColor = "rgba(0, 0, 0, 0.62)";
    ctx.shadowBlur = 16;
    ctx.shadowOffsetY = 8;
    ctx.strokeStyle = "rgba(255, 255, 255, 0.24)";
    ctx.lineWidth = 10;
    ctx.stroke();
    ctx.shadowColor = "transparent";

    // Crisp outer specular line
    roundRectPath(ctx, BLISTER.x - 4, BLISTER.y - 4, BLISTER.w + 8, BLISTER.h + 8, BLISTER.r + 4);
    ctx.strokeStyle = "rgba(255, 255, 255, 0.34)";
    ctx.lineWidth = 2;
    ctx.stroke();

    // Inner blister flange bevel
    roundRectPath(ctx, BLISTER.x + 8, BLISTER.y + 8, BLISTER.w - 16, BLISTER.h - 16, BLISTER.r - 6);
    const outerRim = ctx.createLinearGradient(
      BLISTER.x + tiltX * 90,
      BLISTER.y + tiltY * 90,
      BLISTER.x + BLISTER.w,
      BLISTER.y + BLISTER.h
    );
    outerRim.addColorStop(0, "rgba(255, 255, 255, 0.72)");
    outerRim.addColorStop(0.25, "rgba(255, 255, 255, 0.14)");
    outerRim.addColorStop(0.65, "rgba(255, 255, 255, 0.08)");
    outerRim.addColorStop(1, "rgba(255, 255, 255, 0.5)");
    ctx.strokeStyle = outerRim;
    ctx.lineWidth = 3.5;
    ctx.stroke();
    ctx.restore();

    // 2. Individual molded cavity walls
    drawMoldedCavityRim(ctx, FIG_BOX, tiltX, tiltY);
    for (const ab of ACC_BOXES) {
      drawMoldedCavityRim(ctx, ab, tiltX, tiltY);
    }

    // 3. Dynamic diagonal studio gloss reflection bands clipped to blister shell
    ctx.save();
    roundRectPath(ctx, BLISTER.x, BLISTER.y, BLISTER.w, BLISTER.h, BLISTER.r);
    ctx.clip();

    const shift = tiltX * 140 + tiltY * 70;
    const glare = ctx.createLinearGradient(
      BLISTER.x - 100 + shift,
      BLISTER.y - 60,
      BLISTER.x + BLISTER.w + 100 + shift,
      BLISTER.y + BLISTER.h
    );
    glare.addColorStop(0.0, "rgba(255,255,255,0)");
    glare.addColorStop(0.18, "rgba(255,255,255,0.03)");
    glare.addColorStop(0.24, "rgba(255,255,255,0.17)");
    glare.addColorStop(0.28, "rgba(255,255,255,0.03)");
    glare.addColorStop(0.56, "rgba(255,255,255,0)");
    glare.addColorStop(0.62, "rgba(255,255,255,0.11)");
    glare.addColorStop(0.66, "rgba(255,255,255,0)");
    glare.addColorStop(1.0, "rgba(255,255,255,0)");
    ctx.fillStyle = glare;
    ctx.fillRect(BLISTER.x, BLISTER.y, BLISTER.w, BLISTER.h);

    // Finish-specific overlays
    if (finish === "holo-foil") {
      ctx.globalCompositeOperation = "screen";
      const holo = ctx.createLinearGradient(
        BLISTER.x - 80 + tiltX * 180,
        BLISTER.y + tiltY * 120,
        BLISTER.x + BLISTER.w + tiltX * 180,
        BLISTER.y + BLISTER.h
      );
      holo.addColorStop(0.0, "rgba(255, 0, 128, 0.16)");
      holo.addColorStop(0.22, "rgba(255, 220, 0, 0.18)");
      holo.addColorStop(0.45, "rgba(0, 255, 195, 0.18)");
      holo.addColorStop(0.68, "rgba(64, 140, 255, 0.18)");
      holo.addColorStop(0.88, "rgba(210, 60, 255, 0.18)");
      holo.addColorStop(1.0, "rgba(255, 0, 128, 0.14)");
      ctx.fillStyle = holo;
      ctx.fillRect(BLISTER.x, BLISTER.y, BLISTER.w, BLISTER.h);
      ctx.globalCompositeOperation = "source-over";
    } else if (finish === "scuffed-vintage") {
      // Slight aged amber PET tint + fine shelf-wear scratches
      ctx.fillStyle = "rgba(235, 200, 115, 0.08)";
      ctx.fillRect(BLISTER.x, BLISTER.y, BLISTER.w, BLISTER.h);
      ctx.strokeStyle = "rgba(255, 255, 255, 0.24)";
      ctx.lineWidth = 1.1;
      let seed = 4242;
      const rand = () => {
        seed = (seed * 16807) % 2147483647;
        return (seed - 1) / 2147483646;
      };
      for (let i = 0; i < 42; i++) {
        const sx = BLISTER.x + 20 + rand() * (BLISTER.w - 40);
        const sy = BLISTER.y + 20 + rand() * (BLISTER.h - 40);
        const len = 18 + rand() * 75;
        const ang = (rand() - 0.5) * 1.6;
        ctx.beginPath();
        ctx.moveTo(sx, sy);
        ctx.lineTo(sx + Math.cos(ang) * len, sy + Math.sin(ang) * len);
        ctx.stroke();
      }
    } else if (finish === "cracked-mint") {
      // Realistic spiderweb impact stress cracks on upper-left & mid-right blister dome
      const drawCrack = (ox, oy, branches) => {
        // Dark refraction shadow under crack
        ctx.lineCap = "round";
        for (let pass = 0; pass < 2; pass++) {
          ctx.strokeStyle = pass === 0 ? "rgba(0, 0, 0, 0.45)" : "rgba(255, 255, 255, 0.78)";
          ctx.lineWidth = pass === 0 ? 3.2 : 1.5;
          const off = pass === 0 ? 1.5 : 0;
          for (const pts of branches) {
            ctx.beginPath();
            ctx.moveTo(ox + off, oy + off);
            for (const [dx, dy] of pts) {
              ctx.lineTo(ox + dx + off, oy + dy + off);
            }
            ctx.stroke();
          }
        }
      };
      drawCrack(210, 410, [
        [[-38, -26], [-85, -64], [-115, -72]],
        [[46, -24], [105, -68], [156, -86]],
        [[58, 32], [118, 78], [162, 134]],
        [[-22, 48], [-58, 118], [-86, 190]],
        [[14, 62], [32, 128]],
      ]);
      drawCrack(688, 668, [
        [[-44, -22], [-96, -34]],
        [[38, -32], [86, -72]],
        [[42, 34], [92, 64]],
        [[-26, 46], [-64, 96]],
      ]);
    }
    ctx.restore();
  }

  function drawFooter(ctx, state, theme) {
    const warning = (state.warning || "WARNING: EXTRA CRISPY").toUpperCase().trim() || "WARNING: EXTRA CRISPY";

    // 1. Left: stylized barcode + theme code
    ctx.save();
    const bx = 84;
    const by = 1034;
    const bh = 64;
    const bars = [4, 2, 5, 2, 3, 4, 2, 2, 6, 3, 2, 4, 2, 5, 3, 2, 4, 2, 4, 3, 5, 2];
    let cx = bx;
    ctx.fillStyle = theme.secondary;
    bars.forEach((bw, idx) => {
      if (idx % 2 === 0) {
        ctx.fillRect(cx, by, bw * 1.45, bh);
      }
      cx += bw * 1.45 + 2.0;
    });
    ctx.font = '700 18px "JetBrains Mono", monospace';
    ctx.fillStyle = theme.secondary;
    ctx.textAlign = "left";
    ctx.textBaseline = "top";
    ctx.fillText(theme.code, bx + 16, by + bh + 8);
    ctx.restore();

    // 2. Center: chamfered Warning Pill
    ctx.save();
    const wx = 262;
    const wy = 1044;
    const ww = 376;
    const wh = 66;
    const cut = 18;
    ctx.beginPath();
    ctx.moveTo(wx + cut, wy);
    ctx.lineTo(wx + ww - cut, wy);
    ctx.lineTo(wx + ww, wy + wh / 2);
    ctx.lineTo(wx + ww - cut, wy + wh);
    ctx.lineTo(wx + cut, wy + wh);
    ctx.lineTo(wx, wy + wh / 2);
    ctx.closePath();
    ctx.fillStyle = "rgba(6, 8, 14, 0.9)";
    ctx.fill();
    ctx.lineWidth = 3.5;
    ctx.strokeStyle = theme.warnBorder;
    ctx.stroke();

    // Warning triangles
    const drawWarnTri = (tx, ty) => {
      ctx.beginPath();
      ctx.moveTo(tx, ty - 14);
      ctx.lineTo(tx + 15, ty + 12);
      ctx.lineTo(tx - 15, ty + 12);
      ctx.closePath();
      ctx.fillStyle = theme.warnText;
      ctx.fill();
      ctx.fillStyle = "#080b12";
      ctx.font = '900 18px "Inter", sans-serif';
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("!", tx, ty + 3);
    };
    drawWarnTri(wx + 38, wy + wh / 2);
    drawWarnTri(wx + ww - 38, wy + wh / 2);

    // Warning text (auto-fit)
    ctx.fillStyle = theme.warnText;
    const wFont = warning.length > 28 ? 16 : warning.length > 22 ? 19 : 22;
    ctx.font = `700 ${wFont}px "Chakra Petch", sans-serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(warning, wx + ww / 2, wy + wh / 2 + 1, ww - 118);
    ctx.restore();

    // 3. Right: COLLECT THEM ALL! + 5 mini toast icons + skull badge
    ctx.save();
    const rx = 744;
    ctx.font = '700 17px "Chakra Petch", sans-serif';
    ctx.fillStyle = theme.secondary;
    ctx.textAlign = "center";
    ctx.textBaseline = "top";
    ctx.fillText("COLLECT THEM ALL!", rx, 1028);

    for (let i = 0; i < 5; i++) {
      drawToastIcon(ctx, rx - 64 + i * 32, 1064, 24, theme.primary, theme.primaryDark);
    }

    // Small stylized skull icon + circuit whiskers at bottom right
    const sx = rx;
    const sy = 1114;
    ctx.strokeStyle = theme.secondary + "aa";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(sx - 66, sy - 6); ctx.lineTo(sx - 30, sy - 6);
    ctx.moveTo(sx - 58, sy + 4); ctx.lineTo(sx - 30, sy + 4);
    ctx.moveTo(sx + 30, sy - 6); ctx.lineTo(sx + 66, sy - 6);
    ctx.moveTo(sx + 30, sy + 4); ctx.lineTo(sx + 58, sy + 4);
    ctx.stroke();

    // Tiny skull silhouette
    ctx.fillStyle = theme.secondary;
    ctx.beginPath();
    ctx.arc(sx, sy - 4, 15, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(sx - 9, sy + 5, 18, 11);
    ctx.fillStyle = theme.bgBot;
    ctx.beginPath();
    ctx.arc(sx - 5, sy - 3, 4, 0, Math.PI * 2);
    ctx.arc(sx + 5, sy - 3, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(sx - 5, sy + 9, 2, 6);
    ctx.fillRect(sx - 1, sy + 9, 2, 6);
    ctx.fillRect(sx + 3, sy + 9, 2, 6);
    ctx.restore();
  }

  function renderBlisterCard(canvas, state, images, rarity, tilt = { x: 0, y: 0 }) {
    ensureTextures();
    const ctx = canvas.getContext("2d");
    const theme = THEMES[state.theme] || THEMES["arcade-noir"];
    const cw = canvas.width || 900;
    const ch = canvas.height || 1200;

    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, cw, ch);
    if (cw !== 900 || ch !== 1200) {
      ctx.scale(cw / 900, ch / 1200);
    }

    // 1. Studio dark vignette backdrop (so exported PNG looks like collector studio photography)
    const studioBg = ctx.createRadialGradient(450, 520, 80, 450, 600, 760);
    studioBg.addColorStop(0, "#141926");
    studioBg.addColorStop(0.65, "#080b12");
    studioBg.addColorStop(1, "#040509");
    ctx.fillStyle = studioBg;
    ctx.fillRect(0, 0, 900, 1200);

    // 2. Cardboard outer drop shadow
    ctx.save();
    roundRectPath(ctx, CARD.x, CARD.y, CARD.w, CARD.h, CARD.r);
    ctx.shadowColor = "rgba(0, 0, 0, 0.85)";
    ctx.shadowBlur = 32;
    ctx.shadowOffsetY = 14;
    ctx.fillStyle = "#080a10";
    ctx.fill();
    ctx.restore();

    // 3. Clip to cardboard silhouette
    ctx.save();
    roundRectPath(ctx, CARD.x, CARD.y, CARD.w, CARD.h, CARD.r);
    ctx.clip();

    drawCardPattern(ctx, theme);
    drawHeader(ctx, state, theme);
    drawCavityBackdrops(ctx, theme);

    // Subtle cardboard grain over backing art
    const grainPat = ctx.createPattern(grainCanvas, "repeat");
    ctx.fillStyle = grainPat;
    ctx.fillRect(CARD.x, CARD.y, CARD.w, CARD.h);

    // Holo shimmer on card backing itself if Holo Foil selected
    if (state.finish === "holo-foil") {
      ctx.save();
      ctx.globalCompositeOperation = "color-dodge";
      const cHolo = ctx.createLinearGradient(
        CARD.x + tilt.x * 220,
        CARD.y + tilt.y * 140,
        CARD.x + CARD.w + tilt.x * 220,
        CARD.y + CARD.h
      );
      cHolo.addColorStop(0, "rgba(255, 60, 180, 0.14)");
      cHolo.addColorStop(0.35, "rgba(0, 235, 255, 0.14)");
      cHolo.addColorStop(0.7, "rgba(255, 230, 60, 0.14)");
      cHolo.addColorStop(1, "rgba(170, 80, 255, 0.14)");
      ctx.fillStyle = cHolo;
      ctx.fillRect(CARD.x, CARD.y, CARD.w, CARD.h);
      ctx.restore();
    }

    // 4. Draw Figure & 3 Accessories seated inside cavities
    const figImg = images.figures[state.figure];
    drawContainedImage(ctx, figImg, FIG_BOX, 18, 18, 28);

    state.accessories.forEach((accId, idx) => {
      const accImg = images.accessories[accId];
      drawContainedImage(ctx, accImg, ACC_BOXES[idx], 22, 18, 18);
    });

    // 5. Draw molded glossy plastic blister shell OVER figure & accessories
    drawBlisterOverlay(ctx, state.finish, tilt.x, tilt.y);

    // 6. Footer & Top-right Rarity Starburst Sticker
    drawFooter(ctx, state, theme);
    drawRaritySticker(ctx, rarity, theme);

    // 7. Distressed cardboard edge scuffs
    ctx.save();
    ctx.globalAlpha = state.finish === "scuffed-vintage" ? 1.0 : 0.65;
    ctx.drawImage(scuffCanvas, 0, 0);
    ctx.restore();

    // 8. Die-cut Peg Hook Slot punched through top of card
    ctx.save();
    drawPegSlotPath(ctx);
    ctx.fillStyle = "#080b12";
    ctx.fill();
    ctx.lineWidth = 2.5;
    ctx.strokeStyle = "rgba(255, 255, 255, 0.18)";
    ctx.stroke();
    ctx.restore();

    ctx.restore(); // end card clip

    // Crisp subtle cardboard rim bevel
    ctx.save();
    roundRectPath(ctx, CARD.x, CARD.y, CARD.w, CARD.h, CARD.r);
    ctx.lineWidth = 2.2;
    ctx.strokeStyle = "rgba(255, 248, 230, 0.22)";
    ctx.stroke();
    ctx.restore();
    ctx.restore();
  }

  window.FBMBlisterRenderer = {
    THEMES,
    renderBlisterCard,
  };
})();
