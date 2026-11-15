#!/usr/bin/env python3
"""Adds the Google Analytics tag to every page that does not have it yet. Safe to run again.

  python3 tools/add_analytics.py

The tag goes just before </head>. The measurement ID lives in MEASUREMENT_ID below.
Run this after adding a new page or blog post.
"""
import glob, os

MEASUREMENT_ID = "G-43F10WCPE8"
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
TAG = f"""<!-- Google tag -->
<script async src="https://www.googletagmanager.com/gtag/js?id={MEASUREMENT_ID}"></script>
<script>window.dataLayer=window.dataLayer||[];function gtag(){{dataLayer.push(arguments)}}gtag('js',new Date());gtag('config','{MEASUREMENT_ID}');</script>
"""

added = 0
pages = glob.glob(os.path.join(ROOT, "site", "**", "*.html"), recursive=True)
for page in sorted(pages):
    html = open(page, encoding="utf-8").read()
    if MEASUREMENT_ID in html or "</head>" not in html:
        continue
    open(page, "w", encoding="utf-8").write(html.replace("</head>", TAG + "</head>", 1))
    added += 1
print(f"Added the tag to {added} page(s). {len(pages) - added} already had it.")
