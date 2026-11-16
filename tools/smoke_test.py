#!/usr/bin/env python3
"""Checks the LIVE site after a deploy. Standard library only.

  python3 tools/smoke_test.py                       # tests https://tejastagra.com
  python3 tools/smoke_test.py https://example.com   # tests another address

It checks that the pages load, a missing address shows the 404 page, the redirects work,
the search files are served and every address in the sitemap answers. It exits 1 and lists
every problem if anything is wrong. GitHub runs it after each push (.github/workflows/smoke.yml).
"""
import json, re, sys, time, urllib.error, urllib.request

BASE = (sys.argv[1] if len(sys.argv) > 1 else "https://tejastagra.com").rstrip("/")
UA = "Mozilla/5.0 (compatible; tejastagra-smoke-test/1.0)"
problems = []


class NoRedirect(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, *a, **k):
        return None


def fetch(url, follow=True, tries=3):
    """Returns (status, headers, body). Retries a few times so one hiccup does not fail the run."""
    opener = urllib.request.build_opener() if follow else urllib.request.build_opener(NoRedirect)
    last = None
    for n in range(tries):
        try:
            with opener.open(urllib.request.Request(url, headers={"User-Agent": UA}), timeout=20) as r:
                return r.status, r.headers, r.read()
        except urllib.error.HTTPError as e:
            if e.code < 500:
                return e.code, e.headers, e.read()
            last = (e.code, e.headers, b"")
        except Exception as e:  # network errors
            last = (0, {}, str(e).encode())
        time.sleep(2 * (n + 1))
    return last


def bad(msg):
    problems.append(msg)


def text(body):
    return body.decode("utf-8", "replace")


# 1. pages load
pages = ["/", "/experience", "/projects", "/things", "/writing", "/featured", "/writing/issue-10", "/portfolio.pdf"]
for p in pages:
    s, h, b = fetch(BASE + p)
    if s != 200:
        bad(f"{p} answered {s}, expected 200")

# 2. the home page itself
s, h, b = fetch(BASE + "/")
home = text(b)
if "<title>Tejas Tagra</title>" not in home:
    bad("home page title is not 'Tejas Tagra'")
if "G-43F10WCPE8" not in home:
    bad("home page has no Google Analytics tag")
m = re.search(r'<script type="application/ld\+json">(.*?)</script>', home, re.S)
if not m:
    bad("home page has no structured data")
else:
    try:
        types = [x.get("@type") for x in json.loads(m.group(1)).get("@graph", [])]
        if "Person" not in types:
            bad("structured data has no Person")
    except ValueError:
        bad("structured data is not valid JSON")
if 'property="og:image"' not in home or 'name="twitter:card"' not in home:
    bad("home page is missing its share tags")

# 3. a missing address shows the 404 page with a real 404 status
s, h, b = fetch(BASE + "/this-page-does-not-exist-smoke-test", tries=1)
if s != 404:
    bad(f"a missing address answered {s}, expected 404")
elif "Page not found" not in text(b):
    bad("a missing address returns 404 but not the 404 page (check wrangler.jsonc)")

# 4. files for search engines and AI
for path, must in (("/robots.txt", "Sitemap:"), ("/sitemap.xml", "<urlset"), ("/llms.txt", "Tejas Tagra"), ("/index.md", "Tejas Tagra"), ("/projects.md", "Projects")):
    s, h, b = fetch(BASE + path)
    if s != 200:
        bad(f"{path} answered {s}")
    elif must not in text(b):
        bad(f"{path} loads but does not look right (missing '{must}')")
s, h, b = fetch(BASE + "/robots.txt")
if "disallow" in text(b).lower():
    bad("robots.txt now contains a Disallow line (AI and search crawlers must be allowed)")
for path, kind in (("/og-image.jpg", "image/jpeg"), ("/favicon.svg", "image/svg+xml"), ("/apple-touch-icon.png", "image/png")):
    s, h, b = fetch(BASE + path)
    if s != 200 or kind not in (h.get("Content-Type") or ""):
        bad(f"{path} should be {kind}, got {s} {h.get('Content-Type')}")

# 5. redirects live in Cloudflare, not in the repository, so test them here
if BASE == "https://tejastagra.com":
    for url, want in (("https://www.tejastagra.com/projects", "https://tejastagra.com/projects"),
                      ("https://blog.tejastagra.com/anything", "https://tejastagra.com/writing")):
        s, h, b = fetch(url, follow=False, tries=2)
        loc = (h.get("Location") or "") if s in (301, 302, 307, 308) else ""
        if s not in (301, 308) or loc != want:
            bad(f"{url} should redirect (301) to {want}, got {s} {loc}")

# 6. every address in the sitemap answers
s, h, b = fetch(BASE + "/sitemap.xml")
urls = re.findall(r"<loc>([^<]+)</loc>", text(b))
if len(urls) < 50:
    bad(f"sitemap lists only {len(urls)} addresses, expected 50 or more")
for u in urls:
    path = u.replace("https://tejastagra.com", BASE)
    s, h, b = fetch(path, tries=2)
    if s != 200:
        bad(f"sitemap address {u} answered {s}")

# 7. the photo files listed in the sitemap (for Google Images) load as images
for u in re.findall(r"<image:loc>([^<]+)</image:loc>", text(b)):
    s, h, ib = fetch(u.replace("https://tejastagra.com", BASE), tries=2)
    if s != 200:
        bad(f"photo {u} answered {s}")

if problems:
    print(f"{len(problems)} problem(s) on {BASE}:")
    for p in problems:
        print("  -", p)
    sys.exit(1)
print(f"OK: {BASE} passed ({len(pages)} pages, {len(urls)} sitemap addresses, redirects, 404 page and search files).")
