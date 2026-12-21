import json, os
import numpy as np
from PIL import Image

SKULLZ = "/tmp/fbm-sources/skullz"
ROOT = "/workspace/fbm"
SIZE = 1024

s = open(f"{SKULLZ}/index.html").read()
i = s.find("window.GUNMETA=") + len("window.GUNMETA=")
META = json.loads(s[i:s.find(";</script>", i)])
atlas = Image.open(f"{SKULLZ}/atlas-gunatlas-93c6f3d2.webp").convert("RGBA")

# Same mapping/target widths as the v2 build
guns = [
    ("gun-toast", "launcher", 560),
    ("gun-chicken", "chicken", 540),
    ("gun-butter", "butter", 560),
    ("gun-knife", "knife", 510),
    ("gun-whisk", "chain", 560),
    ("gun-coil", "zapper", 540),
    ("gun-wire", "hose", 560),
    ("gun-cyber-rifle", "smg", 580),
    ("gun-shotgun", "shotgun", 580),
    ("gun-railgun", "rail", 590),
    ("gun-pulse", "rifle", 580),
]

def screen_bottom_row(gid, h):
    # Row of the atlas cell that sits on the bottom edge of the 1280x720 game view
    # (viewmodel drawn at gy = AIM_DROP*SH = 0.035*720, idle frame).
    oy = META["guns"][gid]["idle"]["oy"]
    return min(h, int(round(720 - 0.035 * 720 - oy)))

report = []
for tid, gid, target_w in guns:
    a = META["atlas"][gid + "_idle"]
    cell = atlas.crop((a["x"], a["y"], a["x"] + a["w"], a["y"] + a["h"]))
    if gid == "knife":
        # Knife sheath is clean art running to the bottom-right corner; keep it whole.
        cut = cell.height
    else:
        cut = screen_bottom_row(gid, cell.height)
    crop = cell.crop((0, 0, cell.width, cut))
    # trim fully transparent margins (top/right) but keep the bottom cut row
    al = np.array(crop.getchannel("A"))
    ys, xs = np.where(al > 8)
    x0, x1, y0 = xs.min(), xs.max() + 1, ys.min()
    crop = crop.crop((int(x0), int(y0), int(x1), crop.height))

    tw = int(target_w * 0.90)
    scale = tw / crop.width
    nw, nh = int(round(crop.width * scale)), int(round(crop.height * scale))
    crop = crop.resize((nw, nh), Image.Resampling.LANCZOS)

    # Feather a hard left-edge cut on the sleeve only if the sleeve is clipped there
    arr = np.array(crop)
    if (arr[-6:, 0, 3] > 30).any():
        fw = 24
        for x in range(fw):
            t = x / fw
            arr[:, x, 3] = (arr[:, x, 3] * (t * t)).astype(np.uint8)
        crop = Image.fromarray(arr)

    canvas = Image.new("RGBA", (SIZE, SIZE), (0, 0, 0, 0))
    px = SIZE - nw          # flush right
    py = SIZE - nh          # flush bottom: clean glove/sleeve cross-section exits bottom edge
    canvas.alpha_composite(crop, (px, py))
    out = os.path.join(ROOT, f"assets/weapons/{tid}.webp")
    canvas.save(out, "WEBP", quality=95, method=6)
    bb = canvas.getchannel("A").getbbox()
    report.append((tid, gid, cut, cell.height, (nw, nh), bb))

for r in report:
    print(r)
