#!/usr/bin/env python3
"""Add (or replace) a photo on the Things page, under the Photos filter.

  python3 tools/add_photo.py PATH_TO_IMAGE "Caption" [--story "Hover text"] [--position N] [--crop X,Y] [--slug name]

What it makes
  site/things/img/photo-<slug>.jpg   the square tile (640 x 640)
  site/photos/<slug>.jpg             the full photo (up to 1600 px), for Google Images and AI search
  tools/originals/photo-<slug>.<ext> the original, kept so tiles can be redone

--position is 1 for first. The default is the end. --crop X,Y says where the square sits on the photo
(0 to 1, default 0.5,0.5). Use 0.5,0.3 to favour the top of a tall photo, or 0.2,0.5 to favour the left.
Captions are one plain line. The story shows on hover (desktop) and in the pop up (phones). Leave it out if there is none.
After adding, run /refresh (or the generators it lists) so search tags and the sitemap include the photo.
HEIC photos: convert to JPEG first.
"""
import argparse, json, os, re, shutil, sys
from PIL import Image, ImageOps

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import photos_lib as L


def slugify(t):
    return re.sub(r"[^a-z0-9]+", "-", t.lower()).strip("-")[:40] or "photo"


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("image")
    ap.add_argument("caption")
    ap.add_argument("--story", default="")
    ap.add_argument("--position", type=int, default=0)
    ap.add_argument("--crop", default="0.5,0.5")
    ap.add_argument("--slug", default="")
    a = ap.parse_args()
    cx, cy = (float(v) for v in a.crop.split(","))
    slug = a.slug or slugify(a.caption)
    im = ImageOps.exif_transpose(Image.open(a.image)).convert("RGB")
    os.makedirs(os.path.join(L.SITE, "photos"), exist_ok=True)
    os.makedirs(os.path.join(L.ROOT, "tools", "originals"), exist_ok=True)
    full = im.copy(); full.thumbnail((1600, 1600), Image.LANCZOS)
    full.save(os.path.join(L.SITE, "photos", slug + ".jpg"), quality=85, optimize=True)
    ImageOps.fit(im, (640, 640), Image.LANCZOS, centering=(cx, cy)).save(os.path.join(L.SITE, "things", "img", f"photo-{slug}.jpg"), quality=88)
    shutil.copy(a.image, os.path.join(L.ROOT, "tools", "originals", f"photo-{slug}" + os.path.splitext(a.image)[1].lower()))
    row = ["photos", a.caption, "", f"things/img/photo-{slug}.jpg", "", a.story, f"photos/{slug}.jpg"]
    line = "    " + json.dumps(row, ensure_ascii=False)
    s = L.read_app()
    lo, hi = L.block_bounds(s)
    lines = [r.rstrip(",") for r in s[lo:hi].rstrip("\n").split("\n") if r.strip()]
    lines = [r for r in lines if f"photo-{slug}.jpg" not in r]      # same slug replaces the old row
    pos = len(lines) if a.position <= 0 else min(a.position - 1, len(lines))
    lines.insert(pos, line)
    s = s[:lo] + ",\n".join(lines) + "\n" + s[hi:]
    open(L.APP, "w", encoding="utf-8").write(s)
    print(f"Photo '{a.caption}' is number {pos + 1} of {len(lines)}.")
    print("Next: python3 tools/make_photos_seo.py, add_seo.py, make_sitemap.py, bump_version.py, check_site.py (or /refresh).")


main()
