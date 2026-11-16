"""Shared helpers for the Things photos. The photos live in site/app.js between PHOTOS-START and PHOTOS-END.

Each row is [category, title, unused, tile image, no link, story shown on hover, full size image].
"""
import json, os, re, struct

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SITE = os.path.join(ROOT, "site")
APP = os.path.join(SITE, "app.js")
BASE = "https://tejastagra.com"


def read_app():
    return open(APP, encoding="utf-8").read()


def block_bounds(s):
    a = s.index("// PHOTOS-START")
    a = s.index("\n", a) + 1
    b = s.index("// PHOTOS-END")
    b = s.rindex("\n", 0, b) + 1
    return a, b


def read_rows():
    s = read_app()
    a, b = block_bounds(s)
    rows = []
    for m in re.finditer(r"^\s*\[(.*?)\],?\s*$", s[a:b], flags=re.M):
        rows.append(json.loads("[" + m.group(1) + "]"))
    return rows


def read_photos():
    out = []
    for r in read_rows():
        r = list(r) + [""] * (7 - len(r))
        out.append({"title": r[1], "tile": r[3], "story": r[5], "full": r[6] or r[3]})
    return out


def alt_text(p):
    return p["title"] + (". " + p["story"] if p["story"] else "")


def url(path):
    return BASE + "/" + path.lstrip("/")


def image_objects():
    objs = []
    for p in read_photos():
        objs.append({
            "@type": "ImageObject",
            "contentUrl": url(p["full"]),
            "thumbnailUrl": url(p["tile"]),
            "name": p["title"],
            "caption": p["title"],
            "description": alt_text(p),
            "mainEntityOfPage": BASE + "/things",
        })
    return objs


def jpeg_size(path):
    """Width and height of a JPEG, read from the file header (no Pillow needed, so GitHub's check can run it)."""
    with open(path, "rb") as f:
        data = f.read()
    i = 2
    while i < len(data):
        if data[i] != 0xFF:
            i += 1
            continue
        marker = data[i + 1]
        if marker in (0xD8, 0x01) or 0xD0 <= marker <= 0xD7:
            i += 2
            continue
        length = struct.unpack(">H", data[i + 2:i + 4])[0]
        if 0xC0 <= marker <= 0xCF and marker not in (0xC4, 0xC8, 0xCC):
            h, w = struct.unpack(">HH", data[i + 5:i + 9])
            return w, h
        i += 2 + length
    raise ValueError("no size found in " + path)
