#!/usr/bin/env python3
"""Draws the favicon: the blue dot (#0071e3) used across the site.

  pip install pillow
  python3 tools/make_favicon.py

Writes site/favicon.svg, favicon.ico and apple-touch-icon.png.
"""
import os
from PIL import Image, ImageDraw

SITE = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "site")
BLUE = (0, 113, 227)


def dot(size, radius, background):
    S = size * 8
    im = Image.new("RGBA", (S, S), background)
    c, r = S / 2, S * radius
    ImageDraw.Draw(im).ellipse([c - r, c - r, c + r, c + r], fill=BLUE + (255,))
    return im.resize((size, size), Image.LANCZOS)


open(os.path.join(SITE, "favicon.svg"), "w").write(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><circle cx="16" cy="16" r="11" fill="#0071e3"/></svg>\n')
dot(256, 0.34, (255, 255, 255, 0)).save(os.path.join(SITE, "favicon.ico"), sizes=[(16, 16), (32, 32), (48, 48)])
dot(180, 0.30, (255, 255, 255, 255)).convert("RGB").save(os.path.join(SITE, "apple-touch-icon.png"))
print("favicon.svg, favicon.ico and apple-touch-icon.png written.")
