#!/usr/bin/env python3
"""Forces every browser to reload the site's CSS and JavaScript.

Every page loads style.css?v=N and app.js?v=N. After you change style.css or app.js, run this once
and every page gets the next number.

  python3 tools/bump_version.py
"""
import glob, os, re

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
pages = glob.glob(os.path.join(ROOT, "site", "**", "*.html"), recursive=True)
nums = []
for p in pages:
    nums += [int(n) for n in re.findall(r"(?:style\.css|app\.js)\?v=(\d+)", open(p, encoding="utf-8").read())]
new = (max(nums) if nums else 0) + 1
for p in pages:
    s = open(p, encoding="utf-8").read()
    t = re.sub(r"((?:style\.css|app\.js)\?v=)\d+", lambda m: m.group(1) + str(new), s)
    if t != s:
        open(p, "w", encoding="utf-8").write(t)
print(f"All pages now load version {new}.")
