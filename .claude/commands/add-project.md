---
description: Add a project to the Projects page
argument-hint: "<what the project is, in Tejas's words>"
---
Add a project to `site/projects.html` using `tools/add_project.py`.

Project: $ARGUMENTS

1. Work out the title, a one or two sentence plain description in Tejas's voice, the tag (Work, Uni, Personal or AI slop) and the year. If you do not know the year or the tag, ask. Do not guess silently.
2. Follow the house style in CLAUDE.md: UK English, no em dashes, no Oxford commas, no invented facts.
3. Run `python3 tools/add_project.py --title "..." --tag ... --year ... --desc "..."`. Add `--link` only if Tejas gave one.
4. Move the row by hand if it is clearly more technical than the others from the same year.
5. Run `python3 tools/check_site.py` and fix anything it reports.
6. Tell Tejas the title, tag, year and description you used.
