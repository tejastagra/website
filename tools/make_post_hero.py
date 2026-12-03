#!/usr/bin/env python3
"""Makes the hero and share image for the post-quantum Bitcoin post: a photo turned into a dark green halftone on cream paper.

The photo is "Brown padlock on brown wooden fence" by Georg Bommeli on Unsplash (free to use under the Unsplash License),
kept in tools/originals/padlock/padlock.jpg.

  python3 tools/make_post_hero.py
"""
import math, os, random
from PIL import Image, ImageDraw, ImageFilter, ImageFont, ImageOps

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, "tools", "originals", "padlock", "padlock.jpg")
IMG = os.path.join(ROOT, "site", "writing", "img")
HERO = os.path.join(IMG, "bitcoin-post-quantum-hero.jpg")
COVER = os.path.join(IMG, "bitcoin-post-quantum-cover.jpg")
W, H = 2000, 1000
SP = 8                                   # dot spacing
S = 2                                    # supersampling
PAPER_TOP, PAPER_BOT = (250, 236, 190), (240, 238, 212)
GREEN, GRAIN = (20, 66, 52), (234, 214, 160)

# 1. the photo, as a tone map
photo = Image.open(SRC).convert("L").crop((0, 230, 2400, 1430)).resize((W, H), Image.LANCZOS)
photo = ImageOps.autocontrast(photo, cutoff=0.5)
photo = photo.filter(ImageFilter.UnsharpMask(radius=6, percent=90, threshold=2))
tone = photo.point(lambda v: int(255 * (v / 255) ** 0.5))
t = tone.load()

# 2. paper with a gradient and fine grain
img = Image.new("RGB", (W * S, H * S))
d = ImageDraw.Draw(img)
for y in range(H * S):
    k = y / (H * S)
    d.line((0, y, W * S, y), fill=tuple(round(a + (b - a) * k) for a, b in zip(PAPER_TOP, PAPER_BOT)))
random.seed(4)
for _ in range(60000):
    x, y, r = random.uniform(0, W), random.uniform(0, H), random.uniform(0.5, 0.9)
    d.ellipse(((x - r) * S, (y - r) * S, (x + r) * S, (y + r) * S), fill=GRAIN)

# 3. the halftone: dark green dots on a 45 degree grid, bigger where the photo is darker
a = math.radians(45)
c, s = math.cos(a), math.sin(a)
n = int(math.hypot(W, H) / SP) + 2
for i in range(-n, n):
    for j in range(-n, n):
        x = W / 2 + (i * c - j * s) * SP
        y = H / 2 + (i * s + j * c) * SP
        if 0 <= x < W and 0 <= y < H:
            dark = 1 - t[int(x), int(y)] / 255
            r = SP * 0.74 * math.sqrt(dark)
            if r > 0.4:
                d.ellipse(((x - r) * S, (y - r) * S, (x + r) * S, (y + r) * S), fill=GREEN)
hero = img.resize((W, H), Image.LANCZOS)
hero.save(HERO, quality=88, optimize=True)
print("wrote", HERO, os.path.getsize(HERO) // 1024, "KB")

# 4. share image (1200 by 630): title and byline on cream paper at the left, the halftone padlock at the right
CW, CH, PANEL = 1200, 630, 520
card = Image.new("RGB", (CW, CH))
cd = ImageDraw.Draw(card)
for y in range(CH):
    k = y / CH
    cd.line((0, y, CW, y), fill=tuple(round(p + (q - p) * k) for p, q in zip(PAPER_TOP, PAPER_BOT)))
random.seed(7)
for _ in range(9000):
    x, y, r = random.uniform(0, PANEL), random.uniform(0, CH), random.uniform(0.4, 0.8)
    cd.ellipse((x - r, y - r, x + r, y + r), fill=GRAIN)
pic = hero.crop((700, 0, 1780, 1000)).resize((CW - PANEL, CH), Image.LANCZOS)
card.paste(pic, (PANEL, 0))
inter = lambda w, size: ImageFont.truetype(os.path.expanduser("~/Library/Fonts/Inter-%s.otf" % w), size)
title_font, y, line, lines = inter("Bold", 42), 140, "", []
for wd in "Cryptocurrencies in a post-quantum world".split():
    trial = (line + " " + wd).strip()
    if cd.textlength(trial, font=title_font) <= PANEL - 72 - 28:
        line = trial
    else:
        lines.append(line); line = wd
lines.append(line)
for ln in lines:
    cd.text((72, y), ln, font=title_font, fill=(27, 26, 24), anchor="ls")
    y += 54
GREY = (58, 58, 56)
cd.text((72, 500), "A piece by", font=inter("Regular", 40), fill=GREY, anchor="ls")
cd.text((72, 552), "Tejas Tagra", font=inter("Bold", 40), fill=GREY, anchor="ls")
card.save(COVER, quality=90, optimize=True)
print("wrote", COVER)
