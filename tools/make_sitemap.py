#!/usr/bin/env python3
"""Writes site/sitemap.xml from the pages in site/. Run it after adding a page or blog post.

  python3 tools/make_sitemap.py            # writes site/sitemap.xml
  python3 tools/make_sitemap.py --check    # exits 1 if site/sitemap.xml is out of date

URLs have no .html because Cloudflare serves the clean address and redirects the old one.
"""
import glob, os, sys
from xml.sax.saxutils import escape

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import photos_lib

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SITE = os.path.join(ROOT, "site")
BASE = "https://tejastagra.com"

urls = [BASE + "/"]
top = ["experience", "projects", "things", "writing", "featured"]
urls += [f"{BASE}/{n}" for n in top if os.path.exists(os.path.join(SITE, n + ".html"))]
posts = sorted(os.path.basename(p)[:-5] for p in glob.glob(os.path.join(SITE, "writing", "*.html")))
urls += [f"{BASE}/writing/{n}" for n in posts]

xml = ['<?xml version="1.0" encoding="UTF-8"?>', '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">']
for u in urls:
    if u == BASE + "/things":
        # the Things photos, so Google Images finds them (full size files)
        imgs = "".join(f"<image:image><image:loc>{escape(photos_lib.url(p['full']))}</image:loc></image:image>" for p in photos_lib.read_photos())
        xml.append(f"  <url><loc>{u}</loc>{imgs}</url>")
    else:
        xml.append(f"  <url><loc>{u}</loc></url>")
xml.append("</urlset>")
text = "\n".join(xml) + "\n"
path = os.path.join(SITE, "sitemap.xml")
if "--check" in sys.argv:
    current = open(path, encoding="utf-8").read() if os.path.exists(path) else ""
    if current != text:
        print("site/sitemap.xml is out of date. Run: python3 tools/make_sitemap.py")
        sys.exit(1)
    print("sitemap.xml is up to date.")
else:
    open(path, "w", encoding="utf-8").write(text)
    print(f"sitemap.xml written with {len(urls)} URLs.")
