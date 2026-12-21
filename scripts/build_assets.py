#!/usr/bin/env python3
"""Build aligned 1024x1024 layered trait assets for FBM (Therapy Toaster)."""
import json
import math
import os
import random
from PIL import Image, ImageDraw, ImageFilter, ImageEnhance, ImageChops

ROOT = "/workspace/fbm"
ASSETS = os.path.join(ROOT, "assets")
for sub in ("bg", "vessels", "skulls", "toppings"):
    os.makedirs(os.path.join(ASSETS, sub), exist_ok=True)

SIZE = 1024


def save_webp(im: Image.Image, path: str, quality: int = 86):
    im.save(path, format="WEBP", quality=quality, method=4)


def crop_square_cover(im: Image.Image, size: int = SIZE) -> Image.Image:
    w, h = im.size
    side = min(w, h)
    left = (w - side) // 2
    top = (h - side) // 2
    return im.crop((left, top, left + side, top + side)).resize((size, size), Image.Resampling.LANCZOS)


# ---------------------------------------------------------------------------
# 1. BACKGROUNDS (6 real art + 6 procedural descriptors)
# ---------------------------------------------------------------------------
REAL_BGS = [
    ("cyber-grid", "Cyber Grid", "/workspace/toasty/final/Background/Cyber Grid.png"),
    ("bruised-dusk", "Bruised Dusk", "/workspace/toasty/final/Background/Bruised Dusk.png"),
    ("midnight-server", "Midnight Server", "/workspace/toasty/final/Background/Midnight Server.png"),
    ("red-room", "Red Room", "/workspace/toasty/final/Background/Red Room.png"),
    ("chapel-gold", "Gold Chapel", "/workspace/style-research/layered/layers/background_chapel_gold1of1.png"),
    ("desert-dusk", "Desert Heat", "/workspace/style-research/layered/layers/background_desert.png"),
]

PROC_BGS = [
    ("proc-neon-arcade", "Neon Arcade Grid"),
    ("proc-dead-signal", "Dead Signal Static"),
    ("proc-chrome-void", "Chrome Void"),
    ("proc-pyrite-shimmer", "Pyrite Shimmer"),
    ("proc-mars-horizon", "Mars Horizon"),
    ("proc-therapy-diner", "Therapy Diner"),
]


def build_backgrounds():
    out = []
    for tid, name, src in REAL_BGS:
        im = Image.open(src).convert("RGB")
        im = crop_square_cover(im, SIZE)
        rel = f"assets/bg/{tid}.webp"
        save_webp(im, os.path.join(ROOT, rel), quality=84)
        out.append({"id": tid, "name": name, "type": "image", "src": rel})
    for tid, name in PROC_BGS:
        out.append({"id": tid, "name": name, "type": "procedural"})
    return out


# ---------------------------------------------------------------------------
# 2. TOASTER / VESSELS (9 split back + front layers, 2x supersampled)
# ---------------------------------------------------------------------------
VESSELS = [
    {
        "id": "classic-chrome",
        "name": "Classic Chrome",
        "body_top": (225, 232, 240),
        "body_mid": (165, 175, 188),
        "body_bot": (88, 96, 110),
        "rim": (245, 248, 255),
        "accent": (255, 58, 58),
        "slot_glow": (255, 120, 35),
        "lever": (32, 36, 44),
        "style": "chrome",
        "badge": "TOASTY",
    },
    {
        "id": "cybertruck-steel",
        "name": "Cybertruck Stainless",
        "body_top": (205, 212, 220),
        "body_mid": (138, 146, 156),
        "body_bot": (70, 76, 84),
        "rim": (235, 242, 248),
        "accent": (0, 229, 255),
        "slot_glow": (0, 229, 255),
        "lever": (24, 28, 34),
        "style": "cybertruck",
        "badge": "CYBER",
    },
    {
        "id": "pyrite-gold",
        "name": "Pyrite Gold",
        "body_top": (255, 222, 115),
        "body_mid": (205, 154, 42),
        "body_bot": (110, 74, 16),
        "rim": (255, 242, 180),
        "accent": (255, 212, 0),
        "slot_glow": (255, 196, 40),
        "lever": (58, 38, 12),
        "style": "pyrite",
        "badge": "PYRITE",
    },
    {
        "id": "neon-crt",
        "name": "Neon Arcade CRT",
        "body_top": (56, 60, 82),
        "body_mid": (32, 34, 52),
        "body_bot": (16, 18, 28),
        "rim": (0, 229, 255),
        "accent": (255, 212, 0),
        "slot_glow": (0, 229, 255),
        "lever": (255, 46, 147),
        "style": "arcade",
        "badge": "1UP",
    },
    {
        "id": "dead-signal",
        "name": "Dead Signal Glitch",
        "body_top": (48, 48, 56),
        "body_mid": (24, 24, 30),
        "body_bot": (10, 10, 14),
        "rim": (255, 46, 147),
        "accent": (0, 229, 255),
        "slot_glow": (255, 46, 147),
        "lever": (255, 212, 0),
        "style": "glitch",
        "badge": "NO SIG",
    },
    {
        "id": "burnt-diner",
        "name": "Burnt Diner",
        "body_top": (212, 72, 58),
        "body_mid": (152, 38, 32),
        "body_bot": (62, 18, 16),
        "rim": (242, 226, 198),
        "accent": (255, 160, 40),
        "slot_glow": (255, 92, 20),
        "lever": (242, 226, 198),
        "style": "diner",
        "badge": "DINER",
    },
    {
        "id": "toxic-uv",
        "name": "Toxic UV",
        "body_top": (118, 46, 198),
        "body_mid": (66, 22, 126),
        "body_bot": (28, 10, 58),
        "rim": (162, 255, 58),
        "accent": (162, 255, 58),
        "slot_glow": (150, 255, 40),
        "lever": (162, 255, 58),
        "style": "toxic",
        "badge": "TOXIC",
    },
    {
        "id": "retro-mint",
        "name": "Retro Mint Therapy",
        "body_top": (146, 234, 210),
        "body_mid": (82, 186, 162),
        "body_bot": (38, 110, 96),
        "rim": (244, 250, 246),
        "accent": (255, 212, 0),
        "slot_glow": (255, 160, 64),
        "lever": (244, 250, 246),
        "style": "mint",
        "badge": "THERAPY",
    },
    {
        "id": "rosegold-deluxe",
        "name": "Rosegold Deluxe",
        "body_top": (246, 194, 186),
        "body_mid": (202, 130, 124),
        "body_bot": (112, 62, 62),
        "rim": (255, 232, 226),
        "accent": (255, 110, 178),
        "slot_glow": (255, 130, 180),
        "lever": (255, 232, 226),
        "style": "rosegold",
        "badge": "DELUXE",
    },
]


def lerp_rgb(c1, c2, t):
    return tuple(int(c1[i] + (c2[i] - c1[i]) * t) for i in range(3))


def make_vertical_gradient(w, h, top_c, mid_c, bot_c, metallic=True):
    sw, sh = 128, 64
    grad = Image.new("RGBA", (sw, sh), (0, 0, 0, 0))
    px = grad.load()
    for y in range(sh):
        t = y / max(1, sh - 1)
        if t < 0.45:
            c = lerp_rgb(top_c, mid_c, t / 0.45)
        else:
            c = lerp_rgb(mid_c, bot_c, (t - 0.45) / 0.55)
        for x in range(sw):
            nx = (x / max(1, sw - 1)) * 2.0 - 1.0
            if metallic:
                sheen = (
                    0.26 * math.exp(-((nx + 0.52) / 0.16) ** 2)
                    + 0.14 * math.exp(-((nx - 0.46) / 0.22) ** 2)
                    - 0.16 * (nx ** 4)
                )
            else:
                sheen = 0.15 * math.exp(-((nx + 0.42) / 0.30) ** 2) - 0.12 * (nx ** 2)
            r = max(0, min(255, int(c[0] + sheen * 115)))
            g = max(0, min(255, int(c[1] + sheen * 115)))
            b = max(0, min(255, int(c[2] + sheen * 115)))
            px[x, y] = (r, g, b, 255)
    return grad.resize((w, h), Image.Resampling.BILINEAR)


def render_vessel(spec):
    """Render back and front PNGs at 2048x2048 and downsample to 1024x1024."""
    S = 2048
    back = Image.new("RGBA", (S, S), (0, 0, 0, 0))
    front = Image.new("RGBA", (S, S), (0, 0, 0, 0))
    db = ImageDraw.Draw(back)
    df = ImageDraw.Draw(front)

    is_cyber = spec["style"] == "cybertruck"
    is_metallic = spec["style"] in ("chrome", "cybertruck", "pyrite", "rosegold")

    # Toaster bounds in 2048 space:
    # x: 350..1698 (w=1348), y: 1120..1900 (h=780)
    # Slot opening: y=1136..1238, front faceplate starts cleanly at y=1198
    x0, x1 = 350, 1698
    y_top, y_bot = 1120, 1890
    y_lip = 1200

    # --- BACK LAYER ---
    # 1. Soft ground contact shadow
    shadow = Image.new("RGBA", (S, S), (0, 0, 0, 0))
    sd = ImageDraw.Draw(shadow)
    sd.ellipse([x0 - 30, y_bot - 28, x1 + 30, y_bot + 95], fill=(0, 0, 0, 165))
    shadow = shadow.filter(ImageFilter.GaussianBlur(34))
    back.alpha_composite(shadow)

    # 2. Rear top shoulder / chrome bezel behind the slot
    if is_cyber:
        top_poly = [(x0 + 60, y_lip + 10), (x0 + 130, y_top - 10), (x1 - 130, y_top - 10), (x1 - 60, y_lip + 10)]
        db.polygon(top_poly, fill=spec["body_top"] + (255,), outline=spec["rim"] + (255,), width=8)
    else:
        db.rounded_rectangle([x0 + 28, y_top - 12, x1 - 28, y_lip + 45], radius=95, fill=spec["body_top"] + (255,), outline=spec["rim"] + (255,), width=8)

    # 3. Dark recessed toast slot opening + internal heating coil glow
    slot_x0, slot_x1 = x0 + 150, x1 - 150
    slot_y0, slot_y1 = y_top + 20, y_lip + 36
    db.rounded_rectangle([slot_x0, slot_y0, slot_x1, slot_y1], radius=38, fill=(10, 10, 14, 255), outline=(45, 48, 58, 255), width=6)

    # Glowing coil aura rising slightly from inside the slot
    glow = Image.new("RGBA", (S, S), (0, 0, 0, 0))
    gd = ImageDraw.Draw(glow)
    sg = spec["slot_glow"]
    gd.rounded_rectangle([slot_x0 + 30, slot_y0 + 14, slot_x1 - 30, slot_y1], radius=24, fill=sg + (140,))
    gd.ellipse([slot_x0 + 90, slot_y0 - 45, slot_x1 - 90, slot_y1 + 10], fill=sg + (75,))
    glow = glow.filter(ImageFilter.GaussianBlur(42))
    back.alpha_composite(glow)

    # 4. Side toast lever (right side, drawn on back so it sticks out cleanly)
    lx0, lx1 = x1 - 16, x1 + 128
    ly = y_lip + 175
    db.rounded_rectangle([lx0, ly - 18, lx1 - 26, ly + 18], radius=12, fill=(95, 102, 115, 255), outline=(25, 28, 34, 255), width=5)
    db.rounded_rectangle([lx1 - 58, ly - 38, lx1 + 12, ly + 38], radius=26, fill=spec["lever"] + (255,), outline=spec["rim"] + (220,), width=6)
    # Lever slot track on right
    db.rounded_rectangle([x1 - 6, ly - 90, x1 + 20, ly + 190], radius=12, fill=(18, 20, 26, 255))

    # --- FRONT LAYER ---
    # 1. Feet
    for fx in (x0 + 110, x1 - 270):
        df.rounded_rectangle([fx, y_bot - 36, fx + 160, y_bot + 42], radius=24, fill=(18, 20, 26, 255), outline=(70, 76, 88, 255), width=5)

    # 2. Main front body mask
    body_mask = Image.new("L", (S, S), 0)
    bmd = ImageDraw.Draw(body_mask)
    if is_cyber:
        # Sharp faceted trapezoid inspired by Cybertruck stainless origami
        body_poly = [
            (x0 + 38, y_lip),
            (x1 - 38, y_lip),
            (x1 + 18, y_lip + 160),
            (x1 - 14, y_bot),
            (x0 + 14, y_bot),
            (x0 - 18, y_lip + 160),
        ]
        bmd.polygon(body_poly, fill=255)
    else:
        bmd.rounded_rectangle([x0, y_lip, x1, y_bot], radius=96, fill=255)

    # Generate metallic/enamel shaded gradient for body region
    bw, bh = x1 - x0 + 60, y_bot - y_lip + 20
    grad = make_vertical_gradient(bw, bh, spec["body_top"], spec["body_mid"], spec["body_bot"], metallic=is_metallic)
    body_layer = Image.new("RGBA", (S, S), (0, 0, 0, 0))
    body_layer.paste(grad, (x0 - 30, y_lip - 10))
    body_layer.putalpha(body_mask)
    front.alpha_composite(body_layer)

    # 3. Style-specific surface texture/details
    det = Image.new("RGBA", (S, S), (0, 0, 0, 0))
    dd = ImageDraw.Draw(det)

    if is_cyber:
        # Angular crease lines
        dd.line([(x0 - 18, y_lip + 160), (x1 + 18, y_lip + 160)], fill=(255, 255, 255, 130), width=6)
        dd.line([(x0 + 210, y_lip), (x0 + 135, y_bot)], fill=(255, 255, 255, 65), width=4)
        dd.line([(x1 - 210, y_lip), (x1 - 135, y_bot)], fill=(0, 0, 0, 75), width=4)
        # Signature cyan lightbar across top front lip
        dd.rounded_rectangle([x0 + 110, y_lip + 32, x1 - 110, y_lip + 58], radius=12, fill=(0, 229, 255, 255))
    elif spec["style"] == "pyrite":
        # Faceted pyrite crystal studs along lower trim
        rng = random.Random(42)
        for _ in range(28):
            cx = rng.randint(x0 + 90, x1 - 90)
            cy = rng.randint(y_lip + 60, y_bot - 60)
            sz = rng.randint(18, 42)
            dd.rectangle([cx, cy, cx + sz, cy + sz], fill=(255, 238, 150, 42), outline=(255, 248, 200, 90), width=2)
    elif spec["style"] == "glitch":
        # SMPTE color bars badge on left & RGB scan stripes
        colors = [(255, 255, 255), (255, 212, 0), (0, 229, 255), (0, 230, 118), (255, 46, 147), (255, 45, 45), (40, 80, 255)]
        bx0 = x0 + 110
        for idx, col in enumerate(colors):
            dd.rectangle([bx0 + idx * 34, y_lip + 100, bx0 + (idx + 1) * 34, y_lip + 210], fill=col + (225,))
        dd.rectangle([bx0, y_lip + 100, bx0 + len(colors) * 34, y_lip + 210], outline=(255, 255, 255, 180), width=4)
        for gy in (y_lip + 300, y_lip + 322, y_lip + 510):
            dd.rectangle([x0 + 60, gy, x1 - 60, gy + 8], fill=(0, 229, 255, 130))
            dd.rectangle([x0 + 120, gy + 10, x1 - 90, gy + 16], fill=(255, 46, 147, 130))
    elif spec["style"] == "arcade":
        # Double neon border frame on faceplate
        dd.rounded_rectangle([x0 + 46, y_lip + 46, x1 - 46, y_bot - 46], radius=64, outline=(0, 229, 255, 235), width=10)
        dd.rounded_rectangle([x0 + 66, y_lip + 66, x1 - 66, y_bot - 66], radius=52, outline=(255, 212, 0, 180), width=5)
    elif spec["style"] == "toxic":
        # Hazard diagonal stripes at bottom band
        for sx in range(x0 - 100, x1 + 100, 90):
            dd.polygon([(sx, y_bot - 110), (sx + 42, y_bot - 110), (sx - 18, y_bot - 18), (sx - 60, y_bot - 18)], fill=(162, 255, 58, 175))
    elif spec["style"] in ("chrome", "diner", "mint", "rosegold"):
        # Classic horizontal Art-Deco speed ribs on left & right
        for ry in (y_lip + 150, y_lip + 190, y_lip + 230):
            dd.rounded_rectangle([x0 + 75, ry, x0 + 360, ry + 14], radius=7, fill=(255, 255, 255, 110))
            dd.rounded_rectangle([x1 - 360, ry, x1 - 75, ry + 14], radius=7, fill=(255, 255, 255, 110))

    # Mask details to body
    det_alpha = ImageChops.multiply(det.getchannel("A"), body_mask)
    det.putalpha(det_alpha)
    front.alpha_composite(det)

    # 4. Crisp top front lip highlight & outer rim stroke
    if is_cyber:
        df.polygon(body_poly, outline=spec["rim"] + (235,), width=10)
        df.line([(x0 + 48, y_lip + 6), (x1 - 48, y_lip + 6)], fill=(255, 255, 255, 230), width=10)
    else:
        df.rounded_rectangle([x0, y_lip, x1, y_bot], radius=96, outline=spec["rim"] + (230,), width=10)
        # Bright specular highlight along the front lip
        df.rounded_rectangle([x0 + 68, y_lip + 14, x1 - 68, y_lip + 32], radius=9, fill=(255, 255, 255, 160))

    # 5. Center embossed FBM / Badge nameplate
    cx = S // 2
    cy = y_lip + 355
    df.rounded_rectangle([cx - 210, cy - 82, cx + 210, cy + 82], radius=34, fill=(12, 14, 22, 235), outline=spec["accent"] + (255,), width=8)
    # Inner glow dots
    for dx in (-168, 168):
        df.ellipse([cx + dx - 14, cy - 14, cx + dx + 14, cy + 14], fill=spec["accent"] + (255,))
    # Stylized geometric FBM mark (clean vector bars so it looks sharp at all sizes)
    # Simple iconic skull-toast emblem inside plate
    df.rounded_rectangle([cx - 125, cy - 42, cx + 125, cy + 42], radius=18, outline=(255, 255, 255, 70), width=3)
    # Three toast heat waves inside badge
    for wx in (-68, 0, 68):
        df.rounded_rectangle([cx + wx - 16, cy - 24, cx + wx + 16, cy + 24], radius=10, fill=spec["accent"] + (235,))

    # 6. Left Toast Darkness Dial + Right glowing LED button
    # Dial on lower-left
    dx, dy = x0 + 210, y_bot - 175
    df.ellipse([dx - 86, dy - 86, dx + 86, dy + 86], fill=(22, 24, 32, 255), outline=spec["rim"] + (230,), width=8)
    df.ellipse([dx - 60, dy - 60, dx + 60, dy + 60], fill=(42, 46, 58, 255), outline=(140, 148, 162, 180), width=4)
    # Dial pointer tick
    df.line([(dx, dy), (dx + 38, dy - 38)], fill=spec["accent"] + (255,), width=12)
    df.ellipse([dx - 12, dy - 12, dx + 12, dy + 12], fill=spec["accent"] + (255,))

    # Glowing LED & Cancel Button on lower-right
    bx, by = x1 - 210, y_bot - 175
    # LED glow halo
    led_glow = Image.new("RGBA", (S, S), (0, 0, 0, 0))
    lgd = ImageDraw.Draw(led_glow)
    lgd.ellipse([bx - 70, by - 70, bx + 70, by + 70], fill=spec["accent"] + (130,))
    led_glow = led_glow.filter(ImageFilter.GaussianBlur(24))
    front.alpha_composite(led_glow)
    df.ellipse([bx - 52, by - 52, bx + 52, by + 52], fill=(22, 24, 32, 255), outline=spec["rim"] + (230,), width=7)
    df.ellipse([bx - 30, by - 30, bx + 30, by + 30], fill=spec["accent"] + (255,))
    df.ellipse([bx - 14, by - 18, bx + 4, by], fill=(255, 255, 255, 200))

    # Downsample cleanly to 1024x1024
    back_1024 = back.resize((SIZE, SIZE), Image.Resampling.LANCZOS)
    front_1024 = front.resize((SIZE, SIZE), Image.Resampling.LANCZOS)
    return back_1024, front_1024


def build_vessels():
    out = []
    for spec in VESSELS:
        back_im, front_im = render_vessel(spec)
        rel_b = f"assets/vessels/{spec['id']}-back.webp"
        rel_f = f"assets/vessels/{spec['id']}-front.webp"
        save_webp(back_im, os.path.join(ROOT, rel_b), quality=90)
        save_webp(front_im, os.path.join(ROOT, rel_f), quality=90)
        out.append({
            "id": spec["id"],
            "name": spec["name"],
            "back": rel_b,
            "front": rel_f,
            "accent": "#{:02x}{:02x}{:02x}".format(*spec["accent"]),
        })
    return out


# ---------------------------------------------------------------------------
# 3. SKULLS / CHARACTERS (16 real Coty art assets normalized to sit in slot)
# ---------------------------------------------------------------------------
SKULLS = [
    ("chrome-skull", "Chrome Skull", "/workspace/glitch-skullz-mint/dark-tez-editions/no-signal-real/cutouts/chrome.png", 520, 665, 0),
    ("pyrite-skull", "Pyrite Skull", "/workspace/glitch-skullz-mint/dark-tez-editions/no-signal-real/cutouts/pyrite.png", 520, 665, 0),
    ("winged-skull", "Winged Skull", "/workspace/glitch-skullz-mint/dark-tez-editions/no-signal-real/cutouts/winged.png", 580, 675, 0),
    ("quartz-crown", "Quartz Crown", "/workspace/glitch-skullz-mint/dark-tez-editions/no-signal-real/cutouts/quartz_crown.png", 540, 665, 0),
    ("hematite-crown", "Hematite Crown", "/workspace/glitch-skullz-mint/dark-tez-editions/no-signal-real/cutouts/hematite_crown.png", 520, 665, 0),
    ("lowpoly-black", "Lowpoly Obsidian", "/workspace/glitch-skullz-mint/dark-tez-editions/no-signal-real/cutouts/lowpoly_black.png", 500, 660, 0),
    ("midas-toasty", "Midas Toasty", "/workspace/toasty/final/Skull Color/Midas Gold.png", 560, 680, 0),
    ("cobalt-core", "Cobalt Core", "/workspace/toasty/final/Skull Color/Cobalt Core.png", 560, 680, 0),
    ("crimson-cyborg", "Crimson Cyborg", "/workspace/toasty/final/Skull Color/Crimson Cyborg.png", 560, 680, 0),
    ("neon-flamingo", "Neon Flamingo", "/workspace/toasty/final/Skull Color/Neon Flamingo.png", 560, 680, 0),
    ("toxic-ooze", "Toxic Ooze", "/workspace/toasty/final/Skull Color/Toxic Ooze.png", 560, 680, 0),
    ("ultraviolet-wraith", "Ultraviolet Wraith", "/workspace/toasty/final/Skull Color/Ultraviolet Wraith.png", 560, 680, 0),
    ("charred-skull", "Charred Relic", "/workspace/style-research/layered/layers/skull_charred.png", 540, 675, 0),
    ("kintsugi-skull", "Obsidian Kintsugi", "/workspace/style-research/layered/layers/skull_obsidian_kintsugi.png", 540, 675, 0),
    ("plush-toasty", "Glitch Plush Toasty", "/tmp/fbm-src/flappy-skullz/assets/char-06-glitchband.png", 490, 650, 0),
    ("fat-coty", "Fat Coty", "/workspace/game-backups/feed-fat-coty/sprites/coty-eat.png", 570, 685, 0),
]


def build_skulls():
    out = []
    for tid, name, src, target_h, bottom_y, x_off in SKULLS:
        im = Image.open(src).convert("RGBA")
        bb = im.getbbox()
        if bb:
            im = im.crop(bb)
        # Scale proportionally to fit target_h and max width 620
        scale = min(target_h / im.height, 620 / im.width)
        nw, nh = max(1, int(im.width * scale)), max(1, int(im.height * scale))
        im = im.resize((nw, nh), Image.Resampling.LANCZOS)

        canvas = Image.new("RGBA", (SIZE, SIZE), (0, 0, 0, 0))
        px = (SIZE - nw) // 2 + x_off
        py = bottom_y - nh
        canvas.alpha_composite(im, (px, py))

        rel = f"assets/skulls/{tid}.webp"
        save_webp(canvas, os.path.join(ROOT, rel), quality=88)
        out.append({"id": tid, "name": name, "src": rel})
    return out


# ---------------------------------------------------------------------------
# 4. TOPPINGS / PROPS (13 real + custom high-craft transparent layers + none)
# ---------------------------------------------------------------------------
def make_butter_pat():
    S = 2048
    im = Image.new("RGBA", (S, S), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    # Melted pool + drips draped over top of skull (around y=290..490, x=790..1260)
    cx, cy = 1024, 340
    # Glow
    glow = Image.new("RGBA", (S, S), (0, 0, 0, 0))
    gd = ImageDraw.Draw(glow)
    gd.ellipse([cx - 260, cy - 110, cx + 260, cy + 160], fill=(255, 220, 60, 95))
    glow = glow.filter(ImageFilter.GaussianBlur(36))
    im.alpha_composite(glow)

    # Melted butter drips
    drips = [
        (cx - 175, cy + 10, cx - 125, cy + 165),
        (cx - 75, cy + 20, cx - 20, cy + 220),
        (cx + 35, cy + 25, cx + 88, cy + 195),
        (cx + 125, cy + 10, cx + 172, cy + 140),
    ]
    for x0, y0, x1, y1 in drips:
        d.rounded_rectangle([x0, y0, x1, y1], radius=26, fill=(255, 212, 48, 255), outline=(198, 138, 14, 255), width=6)
    # Pool base
    d.ellipse([cx - 220, cy - 55, cx + 220, cy + 80], fill=(255, 218, 64, 255), outline=(198, 138, 14, 255), width=7)
    # Tilted square butter pat slab on top
    pat = [(cx - 140, cy - 125), (cx + 120, cy - 150), (cx + 165, cy - 20), (cx - 115, cy + 10)]
    pat_side = [(cx - 115, cy + 10), (cx + 165, cy - 20), (cx + 165, cy + 36), (cx - 115, cy + 62)]
    d.polygon(pat_side, fill=(235, 178, 24, 255), outline=(175, 120, 10, 255), width=6)
    d.polygon(pat, fill=(255, 236, 118, 255), outline=(210, 152, 20, 255), width=6)
    # Specular highlight
    d.line([(cx - 95, cy - 102), (cx + 85, cy - 120)], fill=(255, 255, 230, 230), width=14)
    return im.resize((SIZE, SIZE), Image.Resampling.LANCZOS)


def make_burnt_jam():
    S = 2048
    im = Image.new("RGBA", (S, S), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    cx, cy = 1024, 330
    drips = [
        (cx - 210, cy, cx - 155, cy + 210),
        (cx - 110, cy + 10, cx - 45, cy + 280),
        (cx - 5, cy + 15, cx + 55, cy + 235),
        (cx + 95, cy + 10, cx + 155, cy + 295),
        (cx + 175, cy - 5, cx + 220, cy + 175),
    ]
    for x0, y0, x1, y1 in drips:
        d.rounded_rectangle([x0, y0, x1, y1], radius=28, fill=(178, 16, 68, 245), outline=(92, 6, 36, 255), width=6)
        d.rounded_rectangle([x0 + 10, y0 + 20, x0 + 22, y1 - 30], radius=6, fill=(255, 130, 175, 170))
    d.ellipse([cx - 255, cy - 75, cx + 255, cy + 75], fill=(198, 20, 78, 248), outline=(92, 6, 36, 255), width=7)
    d.arc([cx - 210, cy - 52, cx + 160, cy + 20], 195, 330, fill=(255, 175, 205, 200), width=14)
    return im.resize((SIZE, SIZE), Image.Resampling.LANCZOS)


def make_pyrite_crown():
    S = 2048
    im = Image.new("RGBA", (S, S), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    cx, by = 1024, 345
    glow = Image.new("RGBA", (S, S), (0, 0, 0, 0))
    gd = ImageDraw.Draw(glow)
    gd.ellipse([cx - 270, by - 250, cx + 270, by + 60], fill=(255, 212, 0, 90))
    glow = glow.filter(ImageFilter.GaussianBlur(38))
    im.alpha_composite(glow)

    poly = [
        (cx - 220, by),
        (cx - 255, by - 200),
        (cx - 125, by - 95),
        (cx, by - 265),
        (cx + 125, by - 95),
        (cx + 255, by - 200),
        (cx + 220, by),
    ]
    d.polygon(poly, fill=(242, 186, 36, 255), outline=(120, 78, 12, 255), width=10)
    # Inner bright gold facet
    inner = [
        (cx - 185, by - 16),
        (cx - 210, by - 155),
        (cx - 110, by - 68),
        (cx, by - 215),
        (cx + 110, by - 68),
        (cx + 210, by - 155),
        (cx + 185, by - 16),
    ]
    d.polygon(inner, fill=(255, 224, 96, 220))
    # Band + gems
    d.rounded_rectangle([cx - 225, by - 48, cx + 225, by + 26], radius=22, fill=(208, 146, 22, 255), outline=(110, 70, 10, 255), width=8)
    for gx, col in [(-125, (0, 229, 255)), (0, (255, 46, 147)), (125, (0, 229, 255))]:
        d.ellipse([cx + gx - 24, by - 34, cx + gx + 24, by + 14], fill=col + (255,), outline=(255, 255, 255, 220), width=5)
    return im.resize((SIZE, SIZE), Image.Resampling.LANCZOS)


def make_laser_eyes():
    S = 2048
    im = Image.new("RGBA", (S, S), (0, 0, 0, 0))
    # Glowing dual beams from eye level (y=835, x=915 and x=1135) blasting outward
    glow = Image.new("RGBA", (S, S), (0, 0, 0, 0))
    gd = ImageDraw.Draw(glow)
    for ex, dx in [(915, -900), (1135, 900)]:
        ey = 890
        gd.polygon([(ex, ey - 30), (ex + dx, ey + 150), (ex + dx, ey + 340), (ex, ey + 36)], fill=(255, 46, 147, 175))
        gd.ellipse([ex - 68, ey - 68, ex + 68, ey + 68], fill=(0, 229, 255, 210))
    glow = glow.filter(ImageFilter.GaussianBlur(26))
    im.alpha_composite(glow)

    d = ImageDraw.Draw(im)
    for ex, dx in [(915, -900), (1135, 900)]:
        ey = 890
        d.polygon([(ex, ey - 14), (ex + dx, ey + 185), (ex + dx, ey + 285), (ex, ey + 16)], fill=(0, 229, 255, 235))
        d.line([(ex, ey), (ex + dx, ey + 235)], fill=(255, 255, 255, 250), width=16)
        d.ellipse([ex - 30, ey - 30, ex + 30, ey + 30], fill=(255, 255, 255, 255))
    return im.resize((SIZE, SIZE), Image.Resampling.LANCZOS)


def make_dead_antenna():
    S = 2048
    im = Image.new("RGBA", (S, S), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    cx, by = 1024, 340
    # Base mount
    d.rounded_rectangle([cx - 88, by - 25, cx + 88, by + 35], radius=18, fill=(32, 36, 48, 255), outline=(0, 229, 255, 255), width=6)
    # Rabbit ears
    tips = [(cx - 260, by - 250), (cx + 260, by - 250)]
    for tx, ty in tips:
        d.line([(cx, by - 12), (tx, ty)], fill=(210, 220, 232, 255), width=16)
        d.line([(cx, by - 12), (tx, ty)], fill=(255, 255, 255, 220), width=5)
        # Signal rings
        for r in (48, 86):
            d.ellipse([tx - r, ty - r, tx + r, ty + r], outline=(0, 229, 255, 190 if r == 48 else 110), width=6)
        d.ellipse([tx - 24, ty - 24, tx + 24, ty + 24], fill=(255, 46, 147, 255), outline=(255, 255, 255, 240), width=5)
    return im.resize((SIZE, SIZE), Image.Resampling.LANCZOS)


def place_sprite_topping(src, target_size, cx, cy, angle=0, glow_color=None):
    im = Image.open(src).convert("RGBA")
    bb = im.getbbox()
    if bb:
        im = im.crop(bb)
    scale = target_size / max(im.width, im.height)
    im = im.resize((max(1, int(im.width * scale)), max(1, int(im.height * scale))), Image.Resampling.LANCZOS)
    if angle:
        im = im.rotate(angle, resample=Image.Resampling.BICUBIC, expand=True)
    canvas = Image.new("RGBA", (SIZE, SIZE), (0, 0, 0, 0))
    if glow_color:
        g = Image.new("RGBA", (SIZE, SIZE), (0, 0, 0, 0))
        gd = ImageDraw.Draw(g)
        r = int(max(im.width, im.height) * 0.52)
        gd.ellipse([cx - r, cy - r, cx + r, cy + r], fill=glow_color + (100,))
        g = g.filter(ImageFilter.GaussianBlur(28))
        canvas.alpha_composite(g)
    canvas.alpha_composite(im, (cx - im.width // 2, cy - im.height // 2))
    return canvas


def build_toppings():
    out = [{"id": "none", "name": "No Topping", "src": None}]

    custom = [
        ("butter-pat", "Melted Butter Pat", make_butter_pat),
        ("burnt-jam", "Burnt Jam Drip", make_burnt_jam),
        ("pyrite-crown", "Pyrite Crown", make_pyrite_crown),
        ("laser-eyes", "Laser Eyes", make_laser_eyes),
        ("dead-antenna", "Dead Signal Antenna", make_dead_antenna),
    ]
    for tid, name, fn in custom:
        im = fn()
        rel = f"assets/toppings/{tid}.webp"
        save_webp(im, os.path.join(ROOT, rel), quality=90)
        out.append({"id": tid, "name": name, "src": rel})

    sprites = [
        ("neon-halo", "Neon Halo", "/workspace/style-research/layered/layers/headwear_halo.png", 500, 512, 260, 0, (255, 212, 0)),
        ("m1-helmet", "M1 Helmet", "/workspace/style-research/layered/layers/headwear_M1_helmet.png", 390, 512, 220, 0, None),
        ("crown-thorns", "Crown of Thorns", "/workspace/style-research/layered/layers/headwear_crown_of_thorns.png", 370, 512, 210, 0, None),
        ("cheeseburger", "Double Cheeseburger", "/workspace/game-backups/feed-fat-coty/sprites/food-1.png", 260, 770, 250, 12, (255, 190, 40)),
        ("pizza-slice", "Melty Pizza", "/workspace/game-backups/feed-fat-coty/sprites/food-2.png", 270, 775, 260, -16, (255, 120, 40)),
        ("loaded-taco", "Loaded Taco", "/workspace/game-backups/feed-fat-coty/sprites/food-3.png", 265, 255, 265, -14, (255, 212, 0)),
        ("arcade-fries", "Arcade Fries", "/workspace/game-backups/feed-fat-coty/sprites/food-5.png", 250, 250, 275, 14, (0, 229, 255)),
        ("starship-mars", "Starship Launch", "/workspace/game-backups/cybertruck-then-mars/sprites/ship.png", 360, 815, 300, -18, (0, 229, 255)),
    ]
    for tid, name, src, sz, cx, cy, ang, gc in sprites:
        im = place_sprite_topping(src, sz, cx, cy, angle=ang, glow_color=gc)
        rel = f"assets/toppings/{tid}.webp"
        save_webp(im, os.path.join(ROOT, rel), quality=88)
        out.append({"id": tid, "name": name, "src": rel})
    return out


TOAST_LEVELS = [
    {"id": "raw", "name": "Raw", "desc": "Fresh out of the bag"},
    {"id": "light", "name": "Light Toast", "desc": "Warm morning glow"},
    {"id": "golden", "name": "Golden", "desc": "Peak diner perfection + steam"},
    {"id": "extra-crispy", "name": "Extra Crispy", "desc": "Deep amber crunch + rising heat"},
    {"id": "burnt", "name": "Burnt", "desc": "Charred edges + heavy smoke"},
    {"id": "nuclear-ash", "name": "Nuclear Ash", "desc": "Overclocked embers + ash fallout"},
]

GLITCH_FX = [
    {"id": "none", "name": "Clean Signal", "desc": "Zero interference"},
    {"id": "scanlines", "name": "Dead Signal Scanlines", "desc": "CRT hum bar & scanlines"},
    {"id": "rgb-split", "name": "RGB Split", "desc": "Chromatic drift & glitch slices"},
    {"id": "vhs-tracking", "name": "VHS Tracking", "desc": "Tracking jitter & REC stamp"},
    {"id": "pyrite-sparkle", "name": "Pyrite Sparkle", "desc": "Twinkling gold star flares"},
    {"id": "neon-pulse", "name": "Neon Pulse", "desc": "Pulsing cyan/yellow aura sweep"},
]


def render_samples(manifest):
    samples = [
        ("cyber-grid", "cybertruck-steel", "chrome-skull", "butter-pat"),
        ("chapel-gold", "pyrite-gold", "pyrite-skull", "pyrite-crown"),
        ("red-room", "neon-crt", "fat-coty", "pizza-slice"),
        ("midnight-server", "dead-signal", "winged-skull", "laser-eyes"),
    ]
    bgs = {x["id"]: x for x in manifest["bg"]}
    vessels = {x["id"]: x for x in manifest["vessel"]}
    skulls = {x["id"]: x for x in manifest["skull"]}
    toppings = {x["id"]: x for x in manifest["topping"]}

    for idx, (bg_id, v_id, s_id, t_id) in enumerate(samples, 1):
        canvas = Image.open(os.path.join(ROOT, bgs[bg_id]["src"])).convert("RGBA")
        canvas.alpha_composite(Image.open(os.path.join(ROOT, vessels[v_id]["back"])).convert("RGBA"))
        canvas.alpha_composite(Image.open(os.path.join(ROOT, skulls[s_id]["src"])).convert("RGBA"))
        canvas.alpha_composite(Image.open(os.path.join(ROOT, vessels[v_id]["front"])).convert("RGBA"))
        if toppings[t_id]["src"]:
            canvas.alpha_composite(Image.open(os.path.join(ROOT, toppings[t_id]["src"])).convert("RGBA"))
        out_path = f"/tmp/fbm-sample-{idx}.png"
        canvas.convert("RGB").save(out_path, optimize=True)
        print("Saved sample:", out_path)


def main():
    print("Building FBM assets...")
    manifest = {
        "version": 1,
        "canvasSize": SIZE,
        "bg": build_backgrounds(),
        "vessel": build_vessels(),
        "skull": build_skulls(),
        "topping": build_toppings(),
        "toast": TOAST_LEVELS,
        "fx": GLITCH_FX,
    }
    with open(os.path.join(ASSETS, "traits.json"), "w") as f:
        json.dump(manifest, f, indent=2)
    print(
        f"Manifest ready: bg={len(manifest['bg'])}, vessel={len(manifest['vessel'])}, "
        f"skull={len(manifest['skull'])}, topping={len(manifest['topping'])}, "
        f"toast={len(manifest['toast'])}, fx={len(manifest['fx'])}"
    )
    render_samples(manifest)


if __name__ == "__main__":
    main()
