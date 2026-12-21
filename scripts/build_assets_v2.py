#!/usr/bin/env python3
"""Build FBM v2 authentic 1024x1024 pixel-crisp trait layers from:
  1. Mr. Toasty's Crypt (TherapyToaster/crypt)
  2. Mr. Toasty's No Signal Skullz (TherapyToaster/skullz)
  3. Mr. Toasty: Toasty Bros (TherapyToaster/toasty-bros)
"""
import json
import os
from PIL import Image, ImageDraw, ImageFilter, ImageEnhance

ROOT = "/workspace/fbm"
ASSETS = os.path.join(ROOT, "assets")
SKULLZ = "/tmp/fbm-sources/skullz"
EXTRACTED = "/tmp/fbm-extracted"
SIZE = 1024


def save_webp(im: Image.Image, path: str, quality: int = 90, lossless: bool = False):
    if lossless:
        im.save(path, format="WEBP", lossless=True, method=4)
    else:
        im.save(path, format="WEBP", quality=quality, method=4)


def add_vignette_and_floor(im: Image.Image, strength: float = 0.45) -> Image.Image:
    """Subtle dark arena vignette so pixel sprites pop with crisp contrast."""
    base = im.convert("RGBA")
    ov = Image.new("RGBA", (SIZE, SIZE), (0, 0, 0, 0))
    d = ImageDraw.Draw(ov)
    # Darken bottom floor band gently for ground contrast
    for y in range(680, SIZE):
        t = (y - 680) / (SIZE - 680)
        a = int(t * 135 * strength)
        d.line([(0, y), (SIZE, y)], fill=(4, 6, 12, a))
    # Subtle top edge vignette
    for y in range(0, 140):
        t = 1 - y / 140
        a = int(t * 95 * strength)
        d.line([(0, y), (SIZE, y)], fill=(4, 6, 12, a))
    base.alpha_composite(ov)
    return base.convert("RGB")


def crop_square_cover(im: Image.Image, nearest: bool = False) -> Image.Image:
    w, h = im.size
    side = min(w, h)
    left = (w - side) // 2
    top = (h - side) // 2
    resamp = Image.Resampling.NEAREST if nearest else Image.Resampling.LANCZOS
    return im.crop((left, top, left + side, top + side)).resize((SIZE, SIZE), resamp)


def place_grounded(sprite: Image.Image, target_h: int, max_w: int, cx: int, feet_y: int, shadow_scale: float = 1.0) -> Image.Image:
    """Place a transparent pixel-art sprite with nearest-neighbor scaling & grounded shadow."""
    im = sprite.convert("RGBA")
    bb = im.getbbox()
    if bb:
        im = im.crop(bb)
    scale = min(target_h / im.height, max_w / im.width)
    nw = max(1, int(round(im.width * scale)))
    nh = max(1, int(round(im.height * scale)))
    im = im.resize((nw, nh), Image.Resampling.NEAREST)

    canvas = Image.new("RGBA", (SIZE, SIZE), (0, 0, 0, 0))
    # Ground contact shadow
    if shadow_scale > 0:
        sh = Image.new("RGBA", (SIZE, SIZE), (0, 0, 0, 0))
        sd = ImageDraw.Draw(sh)
        rw = int(nw * 0.44 * shadow_scale)
        rh = max(14, int(nw * 0.11 * shadow_scale))
        sd.ellipse([cx - rw, feet_y - rh, cx + rw, feet_y + rh], fill=(0, 0, 0, 165))
        sh = sh.filter(ImageFilter.GaussianBlur(14))
        canvas.alpha_composite(sh)

    px = cx - nw // 2
    py = feet_y - nh
    canvas.alpha_composite(im, (px, py))
    return canvas


# ---------------------------------------------------------------------------
# 1. STAGE / WORLD (12 options from Crypt, No Signal Skullz, Toasty Bros)
# ---------------------------------------------------------------------------
def build_stages():
    out = []
    # (id, name, game, src, nearest, vignette)
    specs = [
        ("bros-overworld", "Toasty Bros: World 1-1", "Toasty Bros", f"{EXTRACTED}/bg-bros-overworld.png", True, 0.20),
        ("bros-diner", "Toasty Bros: Midnight Diner", "Toasty Bros", f"{EXTRACTED}/bg-bros-diner.png", True, 0.25),
        ("crypt-bone", "Toasty Crypt: Bone Hall", "Toasty Crypt", f"{EXTRACTED}/bg-crypt-f1.png", True, 0.30),
        ("crypt-furnace", "Toasty Crypt: Burnt Vault", "Toasty Crypt", f"{EXTRACTED}/bg-crypt-f3.png", True, 0.30),
        ("sig-poster", "No Signal 404 Arena", "No Signal Skullz", f"{SKULLZ}/skullz-poster.jpg", False, 0.65),
        ("sig-aesthetic", "Aesthetic Overload", "No Signal Skullz", f"{SKULLZ}/art/aesthetic-overload.webp", False, 0.72),
        ("sig-glitch-wall", "Glitch Portrait Room", "No Signal Skullz", f"{SKULLZ}/art/glitch-portrait.webp", False, 0.55),
        ("sig-neon-skull", "Neon Skull Grid", "No Signal Skullz", f"{SKULLZ}/art/neon-skull.webp", False, 0.68),
        ("sig-pop-skullz", "Pop Skullz Wall", "No Signal Skullz", f"{SKULLZ}/art/pop-skullz.webp", False, 0.68),
        ("sig-red-skullz", "Red Signal Chamber", "No Signal Skullz", f"{SKULLZ}/art/red-skullz.webp", False, 0.58),
        ("sig-thermal", "Thermal Signal", "No Signal Skullz", f"{SKULLZ}/art/thermal-skull.webp", False, 0.65),
    ]
    for tid, name, game, src, nearest, vig in specs:
        im = Image.open(src).convert("RGB")
        im = crop_square_cover(im, nearest=nearest)
        if not nearest:
            # Slightly dim bright wall art so foreground sprites pop like an arcade stage
            im = ImageEnhance.Brightness(im).enhance(0.84)
        im = add_vignette_and_floor(im, strength=vig)
        rel = f"assets/stages/{tid}.webp"
        save_webp(im, os.path.join(ROOT, rel), quality=86)
        out.append({"id": tid, "name": name, "game": game, "type": "image", "src": rel})

    out.append({"id": "proc-dead-signal", "name": "Dead Signal 404 CRT", "game": "No Signal Skullz", "type": "procedural"})
    return out


# ---------------------------------------------------------------------------
# 2. HERO / BOSS (18 authentic characters from all 3 games)
# ---------------------------------------------------------------------------
def build_heroes():
    boss_j = json.load(open(f"{SKULLZ}/bosses_v0211.json"))
    boss_im = Image.open(f"{SKULLZ}/bosses_v0211.webp").convert("RGBA")
    en_j = json.load(open(f"{SKULLZ}/enemies_v0211.json"))
    en_im = Image.open(f"{SKULLZ}/enemies_v0211.webp").convert("RGBA")

    def crop_atlas(atlas_im, meta, key, state="idle"):
        st = meta["frames"][key]
        r = st[state] if state in st else st[list(st.keys())[0]]
        return atlas_im.crop((r["x"], r["y"], r["x"] + r["w"], r["y"] + r["h"]))

    specs = [
        # No Signal Skullz Bosses & Monsters
        ("sig-glitch-boss", "404 Glitch Boss", "No Signal Skullz", crop_atlas(boss_im, boss_j, "glitch", "idle"), 580, 520),
        ("sig-glitch2", "Static Horror 404", "No Signal Skullz", crop_atlas(boss_im, boss_j, "glitch2", "idle"), 560, 540),
        ("sig-toasty-boss", "Mr. Toasty Hoodie", "No Signal Skullz", crop_atlas(boss_im, boss_j, "toastyR", "idle"), 570, 500),
        ("sig-fat-coty", "Rocket Fat Coty", "No Signal Skullz", crop_atlas(boss_im, boss_j, "fat", "idle"), 560, 580),
        ("sig-toaster-van", "Cybertruck Toaster Van", "No Signal Skullz", crop_atlas(boss_im, boss_j, "toasterX", "idle"), 510, 620),
        ("sig-nitm", "Comedy/Tragedy Mage", "No Signal Skullz", crop_atlas(boss_im, boss_j, "nitM", "comedy"), 570, 520),
        ("sig-blankey", "Yellow Blankey Rage", "No Signal Skullz", crop_atlas(boss_im, boss_j, "blankeyX", "rageHurt"), 550, 560),
        ("sig-triggered", "Triggered Boss", "No Signal Skullz", crop_atlas(boss_im, boss_j, "triggered", "idle"), 570, 500),
        ("sig-burnt-toast", "Burnt Toast Monster", "No Signal Skullz", crop_atlas(en_im, en_j, "burnt", "idle"), 540, 580),
        ("sig-toaster-bot", "Skull Toaster Bot", "No Signal Skullz", crop_atlas(en_im, en_j, "toaster", "idle"), 520, 560),
        ("sig-winged-skull", "Winged Skull", "No Signal Skullz", crop_atlas(en_im, en_j, "winged", "idle"), 560, 540),
        ("sig-pyrite-knight", "Pyrite Knight", "No Signal Skullz", crop_atlas(en_im, en_j, "pyrite", "idle"), 560, 500),
        ("sig-watcher-crt", "CRT Watcher", "No Signal Skullz", crop_atlas(en_im, en_j, "watcher", "idle"), 550, 520),
        # Mr. Toasty's Crypt Heroes
        ("crypt-toasty", "Crypt Mr. Toasty", "Toasty Crypt", Image.open(f"{EXTRACTED}/crypt-hero-toasty.png"), 520, 480),
        ("crypt-butter", "Crypt Buttered Skull", "Toasty Crypt", Image.open(f"{EXTRACTED}/crypt-hero-butter.png"), 520, 480),
        ("crypt-glitch", "Crypt Glitch Skull", "Toasty Crypt", Image.open(f"{EXTRACTED}/crypt-hero-glitch.png"), 520, 480),
        # Toasty Bros Heroes & Bosses
        ("bros-mr-toasty", "Toasty Bros Hero", "Toasty Bros", Image.open(f"{EXTRACTED}/bros-hero-big.png"), 540, 460),
        ("bros-grand-toaster", "Grand Toaster Truck", "Toasty Bros", Image.open(f"{EXTRACTED}/bros-grand-idle.png"), 420, 660),
    ]

    out = []
    for tid, name, game, spr, th, mw in specs:
        canvas = place_grounded(spr, target_h=th, max_w=mw, cx=520, feet_y=835, shadow_scale=1.0)
        rel = f"assets/heroes/{tid}.webp"
        save_webp(canvas, os.path.join(ROOT, rel), lossless=True)
        out.append({"id": tid, "name": name, "game": game, "src": rel})
    return out


# ---------------------------------------------------------------------------
# 3. COMPANION / SIDEKICK (12 real sidekicks/items perched on left flank)
# ---------------------------------------------------------------------------
def build_companions():
    en_j = json.load(open(f"{SKULLZ}/enemies_v0211.json"))
    en_im = Image.open(f"{SKULLZ}/enemies_v0211.webp").convert("RGBA")

    def crop_en(key):
        st = en_j["frames"][key]
        r = st["idle"] if "idle" in st else st[list(st.keys())[0]]
        return en_im.crop((r["x"], r["y"], r["x"] + r["w"], r["y"] + r["h"]))

    specs = [
        ("comp-mimic", "Treasure Mimic", "No Signal Skullz", crop_en("mimic"), 255, 270),
        ("comp-wolf", "Spectral Ice Wolf", "No Signal Skullz", crop_en("wswolf"), 290, 290),
        ("comp-raccoon", "Trash Raccoon", "No Signal Skullz", crop_en("wscoon"), 255, 295),
        ("comp-hivelet", "Honeycomb Skull", "No Signal Skullz", crop_en("hivelet"), 240, 250),
        ("comp-moonling", "Moonling Skull", "No Signal Skullz", crop_en("moonling"), 275, 230),
        ("comp-colacan", "Skull Soda Can", "No Signal Skullz", crop_en("colacan"), 235, 200),
        ("comp-bomber", "Caution Bomber", "No Signal Skullz", crop_en("bomber"), 270, 260),
        ("comp-nugget", "Skull Nugget", "No Signal Skullz", crop_en("nugget"), 230, 220),
        ("comp-crypt-pyrite", "Crypt Pyrite Skull", "Toasty Crypt", Image.open(f"{EXTRACTED}/crypt-hero-pyrite.png"), 275, 240),
        ("comp-bros-launcher", "Toaster Launcher", "Toasty Bros", Image.open(f"{EXTRACTED}/bros-launcher.png"), 230, 250),
        ("comp-bros-mimic", "TV Mimic", "Toasty Bros", Image.open(f"{EXTRACTED}/bros-mimic.png"), 225, 240),
        ("comp-bros-butter", "Golden Butter Armor", "Toasty Bros", Image.open(f"{EXTRACTED}/bros-butter-armor.png"), 220, 220),
    ]

    out = [{"id": "none", "name": "Solo Run (None)", "game": "Any", "src": None}]
    for tid, name, game, spr, th, mw in specs:
        canvas = place_grounded(spr, target_h=th, max_w=mw, cx=195, feet_y=850, shadow_scale=0.95)
        rel = f"assets/companions/{tid}.webp"
        save_webp(canvas, os.path.join(ROOT, rel), lossless=True)
        out.append({"id": tid, "name": name, "game": game, "src": rel})
    return out


# ---------------------------------------------------------------------------
# 4. FIRST-PERSON WEAPON / GEAR (11 real Mr. Toasty FPS weapons from Signal!)
# ---------------------------------------------------------------------------
def build_weapons():
    gun_im = Image.open(f"{SKULLZ}/atlas-gunatlas-93c6f3d2.webp").convert("RGBA")
    # Exact detected bounding boxes from atlas-gunatlas-93c6f3d2.webp
    guns = [
        ("gun-toast", "Double-Toast Blaster", (771, 609, 1519, 1163), 560),
        ("gun-chicken", "Chicken Toaster Cannon", (0, 2, 655, 605), 540),
        ("gun-butter", "Double-Butter Blaster", (0, 1169, 742, 1719), 560),
        ("gun-knife", "Mr. Toasty Butter Knife", (834, 2254, 1435, 2754), 510),
        ("gun-whisk", "Whisk Mixer Cannon", (659, 2, 1376, 571), 560),
        ("gun-coil", "Dual-Coil Plasma Toaster", (744, 1169, 1383, 1698), 540),
        ("gun-wire", "Spaghetti-Wire Blaster", (0, 609, 769, 1165), 560),
        ("gun-cyber-rifle", "Cyber Neon Rifle", (0, 1723, 797, 2250), 580),
        ("gun-shotgun", "Gold-Shell Shotgun", (804, 1723, 1604, 2241), 580),
        ("gun-railgun", "Cyan Railgun", (0, 2254, 830, 2771), 590),
        ("gun-pulse", "Heavy Pulse Rifle", (0, 2775, 819, 3269), 580),
    ]

    out = [{"id": "none", "name": "No Weapon (Clean)", "game": "Any", "src": None}]
    for tid, name, box, target_w in guns:
        crop = gun_im.crop(box)
        # Scale slightly more compact & tuck gently at bottom-right so heroes stay unobstructed
        tw = int(target_w * 0.90)
        scale = tw / crop.width
        nw, nh = int(round(crop.width * scale)), int(round(crop.height * scale))
        crop = crop.resize((nw, nh), Image.Resampling.LANCZOS)
        # Soften the straight vertical left-edge cut on the lower sleeve shadow
        a = crop.getchannel("A")
        apx = a.load()
        feather_w = 24
        for y in range(int(nh * 0.65), nh):
            for x in range(min(feather_w, nw)):
                t = x / feather_w
                apx[x, y] = int(apx[x, y] * (t * t))
        crop.putalpha(a)
        canvas = Image.new("RGBA", (SIZE, SIZE), (0, 0, 0, 0))
        px = SIZE - nw + 12
        py = SIZE - nh + 24
        canvas.alpha_composite(crop, (px, py))
        rel = f"assets/weapons/{tid}.webp"
        save_webp(canvas, os.path.join(ROOT, rel), quality=92)
        out.append({"id": tid, "name": name, "game": "No Signal Skullz", "src": rel + "?v=3"})
    # v3: the atlas cells carry an off-screen stretched-sleeve extension below the
    # in-game screen bottom; re-extract cleanly (see scripts/fix_weapons_v3.py).
    import subprocess, sys
    subprocess.run([sys.executable, os.path.join(os.path.dirname(__file__), "fix_weapons_v3.py")], check=True)
    return out


TOAST_LEVELS = [
    {"id": "raw", "name": "Raw", "desc": "Crisp original arcade palette"},
    {"id": "light", "name": "Light Toast", "desc": "Warm morning glow"},
    {"id": "golden", "name": "Golden", "desc": "Golden-hour toaster aura + steam"},
    {"id": "extra-crispy", "name": "Extra Crispy", "desc": "Deep toasted amber + rising heat"},
    {"id": "burnt", "name": "Burnt", "desc": "Charred vignette + embers & smoke"},
    {"id": "nuclear-ash", "name": "Nuclear Ash", "desc": "Overclocked embers + cyan ash"},
]

GLITCH_FX = [
    {"id": "none", "name": "Clean Signal", "desc": "Zero interference"},
    {"id": "scanlines", "name": "Dead Signal Scanlines", "desc": "CRT hum bar & scanlines"},
    {"id": "rgb-split", "name": "RGB Split", "desc": "Chromatic drift & glitch slices"},
    {"id": "vhs-tracking", "name": "VHS Tracking", "desc": "Tracking jitter & REC stamp"},
    {"id": "pyrite-sparkle", "name": "Pyrite Sparkle", "desc": "Twinkling gold star flares"},
    {"id": "neon-pulse", "name": "Neon Pulse", "desc": "Pulsing cyan/magenta aura"},
]


def render_v2_samples(manifest):
    samples = [
        ("crypt-bone", "sig-glitch-boss", "comp-mimic", "gun-toast"),
        ("bros-overworld", "bros-grand-toaster", "comp-bros-launcher", "gun-chicken"),
        ("sig-neon-skull", "sig-fat-coty", "comp-wolf", "gun-butter"),
        ("crypt-furnace", "crypt-toasty", "comp-crypt-pyrite", "gun-railgun"),
    ]
    st_m = {x["id"]: x for x in manifest["stage"]}
    he_m = {x["id"]: x for x in manifest["hero"]}
    co_m = {x["id"]: x for x in manifest["companion"]}
    we_m = {x["id"]: x for x in manifest["weapon"]}

    for idx, (s_id, h_id, c_id, w_id) in enumerate(samples, 1):
        canvas = Image.open(os.path.join(ROOT, st_m[s_id]["src"])).convert("RGBA")
        if co_m[c_id]["src"]:
            canvas.alpha_composite(Image.open(os.path.join(ROOT, co_m[c_id]["src"])).convert("RGBA"))
        canvas.alpha_composite(Image.open(os.path.join(ROOT, he_m[h_id]["src"])).convert("RGBA"))
        if we_m[w_id]["src"]:
            canvas.alpha_composite(Image.open(os.path.join(ROOT, we_m[w_id]["src"])).convert("RGBA"))
        out_path = f"/workspace/fbm-previews/v2-sample-{idx}.png"
        canvas.convert("RGB").save(out_path, optimize=True)
        print("Saved v2 sample:", out_path)


def main():
    print("Building FBM v2 authentic game-art assets...")
    manifest = {
        "version": 2,
        "canvasSize": SIZE,
        "stage": build_stages(),
        "hero": build_heroes(),
        "companion": build_companions(),
        "weapon": build_weapons(),
        "toast": TOAST_LEVELS,
        "fx": GLITCH_FX,
    }
    with open(os.path.join(ASSETS, "traits.json"), "w") as f:
        json.dump(manifest, f, indent=2)
    print(
        f"v2 Manifest ready: stage={len(manifest['stage'])}, hero={len(manifest['hero'])}, "
        f"companion={len(manifest['companion'])}, weapon={len(manifest['weapon'])}, "
        f"toast={len(manifest['toast'])}, fx={len(manifest['fx'])}"
    )
    render_v2_samples(manifest)


if __name__ == "__main__":
    main()
