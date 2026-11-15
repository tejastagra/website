#!/usr/bin/env python3
"""Rebuilds the Previous post / Next post links at the bottom of every blog post.

The order comes from site/writing.html (newest first). Run it after you add, remove or move a post.

  python3 tools/relink_posts.py
"""
import html, os, re

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SITE = os.path.join(ROOT, "site")
listing = open(os.path.join(SITE, "writing.html"), encoding="utf-8").read()
items = re.findall(r'<a href="writing/([^"]+)"><time>[^<]*</time><span>([^<]*)</span>', listing)

def cell(x, label, cls):
    if not x:
        return f'<span class="pn {cls} off"></span>'
    return f'<a class="pn {cls}" href="{x[0]}"><small>{label}</small><b>{html.escape(html.unescape(x[1]))}</b></a>'

changed = 0
for i, (f, _) in enumerate(items):
    path = os.path.join(SITE, "writing", f)
    if not os.path.exists(path):
        print("Missing post file:", f)
        continue
    s = open(path, encoding="utf-8").read()
    older = items[i + 1] if i + 1 < len(items) else None   # previous post = written earlier
    newer = items[i - 1] if i > 0 else None                # next post = written later
    nav = f'<div class="postnav" role="navigation" aria-label="More posts">{cell(older, "Previous post", "prev")}{cell(newer, "Next post", "next")}</div>'
    if 'class="postnav"' in s:
        t = re.sub(r'<div class="postnav".*?</div>', nav, s, count=1, flags=re.S)
    else:
        t = s.replace("    </article>\n", "    </article>\n    " + nav + "\n", 1)
    if t != s:
        open(path, "w", encoding="utf-8").write(t)
        changed += 1
print(f"{len(items)} posts, {changed} updated.")
