#!/usr/bin/env python3
"""Adds a project to the Projects page in the right place and fixes the filter counts.

  python3 tools/add_project.py --title "Watchlist Radar" --tag Work --year 2026 \
      --desc "Created a full agentic system that ..." [--link https://...]

Tags: Work, Uni, Personal, AI Slop.
Order on the page: newest year first, and the AI Slop projects always last. A new project goes
after the others of the same year (move it up by hand if it is more technical than they are).
"""
import argparse, html, os, re, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PAGE = os.path.join(ROOT, "site", "projects.html")
TAGS = ["Work", "Uni", "Personal", "AI Slop"]

ap = argparse.ArgumentParser()
ap.add_argument("--title", required=True)
ap.add_argument("--desc", required=True)
ap.add_argument("--tag", required=True, choices=TAGS)
ap.add_argument("--year", required=True)
ap.add_argument("--link", default="")
a = ap.parse_args()

page = open(PAGE, encoding="utf-8").read()
rows = list(re.finditer(r'      <(?:a|div) class="pr" data-t="([^"]*)".*?</(?:a|div)>\n', page, re.S))
t = html.escape(a.title, quote=False)
d = html.escape(a.desc, quote=False)
inner = f'<span class="pt"><b>{t}</b><small>{d}</small></span><em>{a.tag}</em><i>{a.year}</i>'
if a.link:
    row = f'      <a class="pr" data-t="{a.tag}" href="{a.link}" target="_blank" rel="noopener">{inner}</a>\n'
else:
    row = f'      <div class="pr" data-t="{a.tag}">{inner}</div>\n'

def year(m):
    return int(re.search(r"<i>(\d+)</i>", m.group(0)).group(1))

pos = None
if a.tag == "AI Slop":
    pos = rows[-1].end()                      # end of the list, after the other AI Slop projects
else:
    for m in rows:
        if m.group(1) == "AI Slop" or year(m) < int(a.year):
            pos = m.start()
            break
    if pos is None:
        pos = rows[-1].end()
page = page[:pos] + row + page[pos:]

# fix the filter counts
tags = re.findall(r'<(?:a|div) class="pr" data-t="([^"]*)"', page)
def count(m):
    f = m.group(1)
    n = len(tags) if f == "all" else tags.count(f)
    return f'{m.group(0).rsplit("<small>", 1)[0]}<small>{n}</small>'
page = re.sub(r'data-f="([^"]+)"[^>]*>[^<]*<small>\d+</small>', count, page)
open(PAGE, "w", encoding="utf-8").write(page)
print(f"Added '{a.title}' ({a.tag}, {a.year}). The page now has {len(tags)} projects.")
