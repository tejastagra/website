#!/usr/bin/env python3
"""Writes site/sitemap.xml from the pages in site/. Run it after adding a page or blog post.

  python3 tools/make_sitemap.py

URLs have no .html because Cloudflare serves the clean address and redirects the old one.
"""
import glob, os

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SITE = os.path.join(ROOT, "site")
BASE = "https://tejastagra.com"

urls = [BASE + "/"]
top = ["experience", "projects", "things", "writing", "featured"]
urls += [f"{BASE}/{n}" for n in top if os.path.exists(os.path.join(SITE, n + ".html"))]
posts = sorted(os.path.basename(p)[:-5] for p in glob.glob(os.path.join(SITE, "writing", "*.html")))
urls += [f"{BASE}/writing/{n}" for n in posts]

xml = ['<?xml version="1.0" encoding="UTF-8"?>', '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">']
xml += [f"  <url><loc>{u}</loc></url>" for u in urls]
xml.append("</urlset>")
open(os.path.join(SITE, "sitemap.xml"), "w", encoding="utf-8").write("\n".join(xml) + "\n")
print(f"sitemap.xml written with {len(urls)} URLs.")
