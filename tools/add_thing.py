#!/usr/bin/env python3
"""Add (or refresh) a tile on the Things page.

The rule every image follows
  1. Find the product: anything that differs from the backdrop (taken from the image corners).
  2. Turn the backdrop white (only when it is light and plain; full-bleed covers are kept as they are), so tiles are pure white like the rest of the page.
     Slugs in KEEP_BACKDROP keep their grey studio backdrop instead (white products would vanish on white).
  3. Crop tight to the product and scale it to ONE fixed height (62% of the tile).
     Very wide products are capped to 86% of the tile width so they never touch the edge.
  4. Centre it on a 640 x 640 white square and save a JPEG in site/things/img/.

Usage
  python3 tools/add_thing.py PATH_TO_IMAGE "Title" "Brand" [--cat objects|tools] [--url LINK] [--slug my-slug]
  python3 tools/add_thing.py --rebuild          # re-render every tile from tools/originals/

The original is copied to tools/originals/<slug>.<ext>, so tiles can always be re-rendered
if the rule changes. The tile is added to (or updated in) the THINGS block in site/app.js.
"""
import argparse, json, os, re, shutil, sys
from PIL import Image, ImageChops, ImageFilter, ImageDraw

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SITE = os.path.join(ROOT, "site")
ORIG = os.path.join(ROOT, "tools", "originals")
OUT = os.path.join(SITE, "things", "img")
APP = os.path.join(SITE, "app.js")
ROTATE = {"pilot-poplol-gel-pen": 90}   # long thin products shot sideways are stood upright (degrees, anticlockwise)
KEEP_BACKDROP = {"uniqlo-u-cotton-crew-neck-t-shirt"}   # white products that need their grey studio backdrop to show up
ZOOM = {"uniqlo-u-cotton-crew-neck-t-shirt": 1.3}   # products that read better larger than the standard size
ROUND = {"anz-plus", "revolut", "ardia", "pixelmator-pro", "apple-music", "intra"}   # app icons that get rounded corners
TILE = 640
HEIGHT = 0.62     # product height as a share of the tile
MAX_W = 0.86      # widest a product may be
THRESH = 7        # how different from the backdrop counts as "product" (low, so pale products are found)

def render(src, dst, rnd=False, rot=0, keep=False, zoom=1.0):
    im = Image.open(src)
    if im.mode in ("RGBA", "LA", "P"):          # transparent cutouts: flatten onto white first
        im = im.convert("RGBA"); flat = Image.new("RGBA", im.size, (255, 255, 255, 255)); flat.alpha_composite(im); im = flat
    im = im.convert("RGB")
    if rot: im = im.rotate(rot, expand=True, fillcolor=(255, 255, 255))
    w, h = im.size
    # backdrop colour: median of the four corner patches
    patches = [im.crop(b) for b in ((0, 0, 12, 12), (w - 12, 0, w, 12), (0, h - 12, 12, h), (w - 12, h - 12, w, h))]
    px = [p.resize((1, 1), Image.BOX).getpixel((0, 0)) for p in patches]
    bg = tuple(sorted(c[i] for c in px)[len(px) // 2] for i in range(3))
    # Full-bleed images (book covers, photos with a dark or coloured edge) have no plain backdrop:
    # keep them exactly as they are and treat the whole picture as the product.
    light = all(c >= 200 for c in bg)   # plain light studio backdrops (white or pale grey)
    if rnd:
        light = False                      # app icons are already a framed square: keep them whole
    # 1. product mask
    diff = ImageChops.difference(im, Image.new("RGB", im.size, bg)).convert("L").filter(ImageFilter.MedianFilter(5))
    mask = diff.point(lambda v: 255 if v > THRESH else 0)
    box = (mask.getbbox() or (0, 0, w, h)) if light else (0, 0, w, h)
    # 2. backdrop to white
    if light and not keep:
        chans = [c.point(lambda v, k=k: min(255, v * 255 // max(1, bg[k]))) for k, c in enumerate(im.split())]
        im = Image.merge("RGB", chans)
    # 3. crop tight, scale to the fixed height (or the width cap)
    pr = im.crop(box); pw, ph = pr.size
    scale = min(TILE * HEIGHT * zoom / ph, TILE * MAX_W / pw)
    pr = pr.resize((max(1, round(pw * scale)), max(1, round(ph * scale))), Image.LANCZOS)
    if rnd:  # app icons: iOS-style rounded corners
        m = Image.new("L", pr.size, 0); ImageDraw.Draw(m).rounded_rectangle((0, 0, pr.width - 1, pr.height - 1), radius=int(min(pr.size) * 0.225), fill=255)
        bgc = Image.new("RGB", pr.size, (255, 255, 255)); bgc.paste(pr, (0, 0), m); pr = bgc
    # 4. centre on white
    cv = Image.new("RGB", (TILE, TILE), bg if (keep and light) else (255, 255, 255))
    cv.paste(pr, ((TILE - pr.width) // 2, (TILE - pr.height) // 2))
    cv.save(dst, quality=90)

def slugify(t):
    return re.sub(r"[^a-z0-9]+", "-", t.lower()).strip("-")

def read_things():
    s = open(APP).read()
    a = s.index("// THINGS-START"); b = s.index("// THINGS-END")
    body = s[s.index("\n", a) + 1:b]
    rows = [json.loads("[" + m.group(1) + "]") for m in re.finditer(r"^\s*\[(.*?)\],?\s*$", body, flags=re.M)]
    return s, a, b, rows

def write_things(s, a, b, rows):
    lines = ",\n".join("    " + json.dumps(r, ensure_ascii=False) for r in rows)
    start = s.index("\n", a) + 1
    open(APP, "w").write(s[:start] + lines + "\n    " + s[b:])

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("image", nargs="?"); ap.add_argument("title", nargs="?"); ap.add_argument("brand", nargs="?", default="")
    ap.add_argument("--cat", default="objects"); ap.add_argument("--url", default=""); ap.add_argument("--round", action="store_true"); ap.add_argument("--slug"); ap.add_argument("--rebuild", action="store_true")
    a = ap.parse_args()
    os.makedirs(ORIG, exist_ok=True); os.makedirs(OUT, exist_ok=True)
    if a.rebuild:
        for f in sorted(os.listdir(ORIG)):
            slug = os.path.splitext(f)[0]
            render(os.path.join(ORIG, f), os.path.join(OUT, slug + ".jpg"), slug in ROUND, ROTATE.get(slug, 0), slug in KEEP_BACKDROP, ZOOM.get(slug, 1.0)); print("rendered", slug)
        return
    if not (a.image and a.title):
        sys.exit(__doc__)
    slug = a.slug or slugify(a.title)
    ext = os.path.splitext(a.image)[1].lower() or ".jpg"
    shutil.copy(a.image, os.path.join(ORIG, slug + ext))
    render(a.image, os.path.join(OUT, slug + ".jpg"), a.round, ROTATE.get(slug, 0), slug in KEEP_BACKDROP, ZOOM.get(slug, 1.0))
    s, i, j, rows = read_things()
    row = [a.cat, a.title, a.brand, f"things/img/{slug}.jpg"]
    for k, r in enumerate(rows):
        if r[1] == a.title:
            url = a.url or (r[4] if len(r) > 4 else "")
            rows[k] = row + ([url] if url else []); break
    else:
        rows.append(row + ([a.url] if a.url else []))
    write_things(s, i, j, rows)
    print("added", a.title, "->", f"things/img/{slug}.jpg")

if __name__ == "__main__":
    main()
