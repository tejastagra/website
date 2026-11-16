"""Shared helpers for the Things photos. The photos live in site/app.js between PHOTOS-START and PHOTOS-END.

Each row is [category, title, unused, tile image, no link, story shown on hover, full size image].
"""
import json, os, re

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
