#!/usr/bin/env python3
"""Checks the site before it goes live. Standard library only, so it runs anywhere (including CI).

  python3 tools/check_site.py            # prints every problem and exits 1 if there are any
  python3 tools/check_site.py --quiet    # prints nothing when everything passes

What it checks
  1. Every local link, image and script in every HTML page points at a file that exists.
  2. No em dashes in the pages people read (the house style forbids them). Old blog posts and their list are skipped.
  3. The Projects filter counts match the number of project rows, and every row has a known tag.
  4. Every Things tile image and every Music image exists.
  5. All pages load the same style.css and app.js version, so one change refreshes every browser.
  6. No file is over 25 MB (the Cloudflare Pages limit).
  7. No duplicate id attributes on a page.
"""
import glob, os, re, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SITE = os.path.join(ROOT, "site")
quiet = "--quiet" in sys.argv
problems = []

def bad(msg):
    problems.append(msg)

def rel(p):
    return os.path.relpath(p, ROOT)

pages = sorted(glob.glob(os.path.join(SITE, "**", "*.html"), recursive=True))

# 1 links, 2 dashes, 5 versions, 7 ids
versions = {"style.css": set(), "app.js": set()}
for page in pages:
    html = open(page, encoding="utf-8").read()
    base = os.path.dirname(page)
    for m in re.finditer(r'(?:href|src)="([^"]+)"', html):
        u = m.group(1)
        if re.match(r'(https?:|mailto:|tel:|data:|#|//)', u):
            continue
        path = os.path.normpath(os.path.join(SITE if u.startswith("/") else base, u.split("#")[0].split("?")[0].lstrip("/") if u.startswith("/") else u.split("#")[0].split("?")[0]))
        if u.split("#")[0].split("?")[0] and not os.path.exists(path):
            bad(f"{rel(page)}: broken link or file '{u}'")
    if "/writing/" not in page.replace(os.sep, "/") and not page.endswith("writing.html") and "—" in re.sub(r"<[^>]+>", "", html):
        bad(f"{rel(page)}: contains an em dash (use a comma or a full stop)")
    for name in versions:
        for m in re.finditer(re.escape(name) + r"\?v=(\d+)", html):
            versions[name].add(m.group(1))
    ids = re.findall(r'\bid="([^"]+)"', html)
    for i in set(ids):
        if ids.count(i) > 1:
            bad(f"{rel(page)}: duplicate id '{i}'")
for name, v in versions.items():
    if len(v) > 1:
        bad(f"pages load different {name} versions {sorted(v)}. Run: python3 tools/bump_version.py")

# 3 projects
pj = os.path.join(SITE, "projects.html")
if os.path.exists(pj):
    html = open(pj, encoding="utf-8").read()
    rows = re.findall(r'<(?:a|div) class="pr" data-t="([^"]*)"', html)
    buttons = dict((m.group(1), int(m.group(2))) for m in re.finditer(r'data-f="([^"]+)"[^>]*>[^<]*<small>(\d+)</small>', html))
    if buttons.get("all") != len(rows):
        bad(f"projects.html: filter says All {buttons.get('all')} but there are {len(rows)} rows")
    for tag in set(rows):
        if tag not in buttons:
            bad(f"projects.html: tag '{tag}' has no filter button")
        elif buttons[tag] != rows.count(tag):
            bad(f"projects.html: filter '{tag}' says {buttons[tag]} but there are {rows.count(tag)} rows")

# 4 things and music
app = open(os.path.join(SITE, "app.js"), encoding="utf-8").read()
block = app[app.find("THINGS-START"):app.find("THINGS-END")]
for img in re.findall(r'"(things/img/[^"]+)"', block):
    if not os.path.exists(os.path.join(SITE, img)):
        bad(f"app.js: Things image missing: {img}")
music = os.path.join(SITE, "things", "music.js")
if os.path.exists(music):
    for img in re.findall(r'"img":\s*"([^"]+)"', open(music, encoding="utf-8").read()):
        if not os.path.exists(os.path.join(SITE, img)):
            bad(f"music.js: image missing: {img}")

# 6 size
for f in glob.glob(os.path.join(SITE, "**", "*"), recursive=True):
    if os.path.isfile(f) and os.path.getsize(f) > 25 * 1024 * 1024:
        bad(f"{rel(f)}: over 25 MB, Cloudflare Pages will reject it")

if problems:
    print(f"{len(problems)} problem(s):")
    for p in problems:
        print("  -", p)
    sys.exit(1)
if not quiet:
    print(f"OK: {len(pages)} pages checked, nothing wrong.")
