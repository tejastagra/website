#!/usr/bin/env python3
"""Writes a plain list of the Things photos into site/things.html, inside <noscript>.

The Photos tab is built by JavaScript. Crawlers and AI assistants that do not run JavaScript read this list instead,
with the same captions, stories and full size photo addresses. Safe to run again.

  python3 tools/make_photos_seo.py          # writes it
  python3 tools/make_photos_seo.py --check  # exits 1 if it is out of date
"""
import html, os, re, sys
from PIL import Image

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import photos_lib as L

START, END = "<!--photos-static-->", "<!--/photos-static-->"


def build():
    items = []
    for p in L.read_photos():
        w, h = Image.open(os.path.join(L.SITE, p["full"])).size
        alt = html.escape(L.alt_text(p), quote=True)
        cap = html.escape(p["title"])
        story = f" {html.escape(p['story'])}" if p["story"] else ""
        items.append(f'<li><figure><img src="{p["full"]}" alt="{alt}" width="{w}" height="{h}" loading="lazy"><figcaption>{cap}.{story}</figcaption></figure></li>')
    return START + "\n<noscript><h2>Photos</h2><ul>\n" + "\n".join(items) + "\n</ul></noscript>\n" + END


def main():
    path = os.path.join(L.SITE, "things.html")
    src = open(path, encoding="utf-8").read()
    block = build()
    if START in src:
        out = re.sub(re.escape(START) + r".*?" + re.escape(END), lambda _: block, src, flags=re.S)
    else:
        marker = '<div class="grid" id="grid"></div>'
        if marker not in src:
            print("Could not find the Things grid in site/things.html."); sys.exit(1)
        out = src.replace(marker, marker + "\n" + block, 1)
    if "--check" in sys.argv:
        if out != src:
            print("The photo list in site/things.html is out of date. Run: python3 tools/make_photos_seo.py"); sys.exit(1)
        print("Photo list is up to date."); return
    if out != src:
        open(path, "w", encoding="utf-8").write(out)
    print("Photo list written for", len(L.read_photos()), "photos.")


main()
