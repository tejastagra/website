#!/usr/bin/env python3
"""Finds dead outside links on the main pages. Standard library only.

  python3 tools/check_links.py

It reads the links on the home page, Experience, Projects, Featured, Things and Writing lists,
the Things tiles in app.js, the songs in things/music.js and llms.txt, then asks each address
whether it still exists. It exits 1 and lists the dead ones. Sites that refuse robots
(403, 429, 999) are listed as "blocked", not dead, because a person can still open them.
The old blog posts are skipped: they link to a lot of old pages that have gone.
GitHub runs it every week (.github/workflows/links.yml).
"""
import concurrent.futures, glob, json, os, re, sys, time, urllib.error, urllib.request

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SITE = os.path.join(ROOT, "site")
UA = "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Safari/605.1.15"
SKIP_HOSTS = ("tejastagra.com", "www.tejastagra.com", "fonts.googleapis.com", "fonts.gstatic.com", "www.googletagmanager.com", "schema.org", "www.sitemaps.org")
BLOCKED = {401, 403, 405, 406, 429, 451, 999}
BOT_WALLS = ("amazon.",)     # these shops answer robots from data centres with 5xx errors, so a 5xx there is not proof the page is gone


def source_files():
    pages = [os.path.join(SITE, n) for n in ("index.html", "experience.html", "projects.html", "featured.html", "things.html", "writing.html")]
    return pages + [os.path.join(SITE, "app.js"), os.path.join(SITE, "things", "music.js"), os.path.join(SITE, "llms.txt")]


def collect():
    links = {}
    for f in source_files():
        if not os.path.exists(f):
            continue
        txt = open(f, encoding="utf-8").read()
        for u in re.findall(r"https?://[^\s\"'<>)\\]+", txt):
            u = u.rstrip(".,;")
            host = re.match(r"https?://([^/]+)", u).group(1).lower()
            if host in SKIP_HOSTS or host.endswith(".tejastagra.com"):
                continue
            links.setdefault(u.replace("&amp;", "&"), set()).add(os.path.basename(f))
    return links


def probe(url):
    """Returns (status, note). Tries HEAD, then GET, with a retry for flaky sites."""
    last = (0, "no answer")
    for attempt in range(2):
        for method in ("HEAD", "GET"):
            try:
                req = urllib.request.Request(url, method=method, headers={"User-Agent": UA, "Accept": "*/*"})
                with urllib.request.urlopen(req, timeout=20) as r:
                    return r.status, ""
            except urllib.error.HTTPError as e:
                last = (e.code, str(e.reason))
                if method == "HEAD" and e.code in (400, 403, 405, 501):
                    continue            # some servers refuse HEAD: try GET
                break
            except Exception as e:
                last = (0, type(e).__name__ + ": " + str(e)[:80])
                break
        time.sleep(2)
    return last


def main():
    links = collect()
    print(f"Checking {len(links)} outside links...")
    dead, blocked = [], []
    with concurrent.futures.ThreadPoolExecutor(max_workers=8) as pool:
        for url, (status, note) in zip(links, pool.map(probe, links)):
            if status in BLOCKED or (status >= 500 and any(w in url.split("/")[2] for w in BOT_WALLS)):
                blocked.append((url, status))
            elif status == 0 or status in (404, 410) or status >= 500:
                dead.append((url, status, note))
    for url, status in blocked:
        print(f"  blocked ({status}), open it by hand: {url}")
    if dead:
        print(f"\n{len(dead)} dead link(s):")
        for url, status, note in dead:
            print(f"  - {status or 'no answer'} {url}  [{', '.join(sorted(links[url]))}] {note}")
        sys.exit(1)
    print(f"\nOK: {len(links) - len(blocked)} links answered, {len(blocked)} refuse robots, none are dead.")


main()
