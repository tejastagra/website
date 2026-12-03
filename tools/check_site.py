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
  8. Every page has the Google Analytics tag.
  9. Every page (except 404.html) has its title, description, canonical address and share tags. Run tools/add_seo.py to write them.
 10. The Featured filter buttons match the tags on its rows.
 11. The generated files are up to date: sitemap.xml and the Markdown copies.
 12. The 404 page exists, and wrangler.jsonc tells Cloudflare to use it.
"""
import glob, os, re, subprocess, sys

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


# 8 analytics, 9 search and share tags
GA_ID = "G-43F10WCPE8"
for page in pages:
    html = open(page, encoding="utf-8").read()
    name = rel(page)
    if GA_ID not in html:
        bad(f"{name}: missing the Google Analytics tag. Run: python3 tools/add_analytics.py")
    if page.endswith("404.html"):
        continue
    title = re.search(r"<title>(.*?)</title>", html, re.S)
    title = title.group(1) if title else ""
    want_home = page == os.path.join(SITE, "index.html")
    if (want_home and title != "Tejas Tagra") or (not want_home and not title.startswith(("Tejas Tagra's ", "Tejas Tagra | ")) and not title.endswith(" | Tejas Tagra")):   # custom post titles (POSTS in add_seo.py) end with the name
        bad(f"{name}: title should be 'Tejas Tagra' on the home page, \"Tejas Tagra's Page Name\" on main pages and 'Tejas Tagra | Post Title' on posts. Run: python3 tools/add_seo.py")
    for needle, label in (('name="description"', "description"), ('rel="canonical"', "canonical address"), ('property="og:image"', "share image tag"), ('name="twitter:card"', "Twitter card tag")):
        if needle not in html:
            bad(f"{name}: missing the {label}. Run: python3 tools/add_seo.py")

# 10 featured filters
fp = os.path.join(SITE, "featured.html")
if os.path.exists(fp):
    html = open(fp, encoding="utf-8").read()
    row_tags = set(re.findall(r'<(?:a|div) data-t="([^"]*)"', html))
    buttons = set(re.findall(r'data-f="([^"]+)"', html)) - {"all"}
    for t in sorted(row_tags - buttons):
        bad(f"featured.html: tag '{t}' has no filter button")
    for t in sorted(buttons - row_tags):
        bad(f"featured.html: filter button '{t}' has no rows")

# 11 generated files
for tool in ("make_sitemap.py", "make_markdown.py", "make_photos_seo.py"):
    r = subprocess.run([sys.executable, os.path.join(ROOT, "tools", tool), "--check"], capture_output=True, text=True)
    if r.returncode != 0:
        bad((r.stdout or r.stderr).strip() or f"{tool} --check failed")

# 11b Things photos: every row has its tile and full size file, and no photo file is left unused
sys.path.insert(0, os.path.join(ROOT, "tools"))
import photos_lib
used = set()
for p in photos_lib.read_photos():
    for key in ("tile", "full"):
        used.add(p[key])
        if not os.path.exists(os.path.join(SITE, p[key])):
            bad(f"app.js photo '{p['title']}' points to {p[key]}, which does not exist")
    if not p["title"].strip():
        bad("a photo in app.js has no caption")
    if "\u2014" in p["title"] + p["story"]:
        bad(f"photo '{p['title']}' has an em dash")
for f in glob.glob(os.path.join(SITE, "photos", "*.jpg")) + glob.glob(os.path.join(SITE, "things", "img", "photo-*.jpg")):
    if os.path.relpath(f, SITE) not in used:
        bad(f"{os.path.relpath(f, SITE)} is not used by any photo in app.js")

# 12 the 404 page and Cloudflare
if not os.path.exists(os.path.join(SITE, "404.html")):
    bad("site/404.html is missing")
wr = os.path.join(ROOT, "wrangler.jsonc")
if not os.path.exists(wr):
    bad("wrangler.jsonc is missing (Cloudflare needs it to show the 404 page)")
else:
    w = open(wr, encoding="utf-8").read()
    if '"404-page"' not in w or '"name": "website"' not in w:
        bad('wrangler.jsonc must keep "name": "website" and "not_found_handling": "404-page"')

if problems:
    print(f"{len(problems)} problem(s):")
    for p in problems:
        print("  -", p)
    sys.exit(1)
if not quiet:
    print(f"OK: {len(pages)} pages checked, nothing wrong.")
