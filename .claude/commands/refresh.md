---
description: Rebuild everything generated from the pages, then run the checks
---
Run these in order after changing any page, post or the Experience, Projects, Featured or Writing text:

1. `python3 tools/add_analytics.py` adds the Google Analytics tag to any page that lacks it.
2. `python3 tools/add_seo.py` writes titles, descriptions, canonical addresses and share tags.
3. `python3 tools/make_photos_seo.py` rewrites the plain photo list that search engines and AI assistants read when JavaScript is off.
3b. `python3 tools/make_sitemap.py` rebuilds `site/sitemap.xml`, including the photo files for Google Images.
4. `python3 tools/make_markdown.py` rebuilds the Markdown copies for AI assistants.
5. `python3 tools/bump_version.py` if `style.css` or `app.js` changed.
6. `python3 tools/check_site.py`. Fix everything it reports and run it again until it passes.

If Tejas's role, projects or contact details changed, also update `site/llms.txt` and the wording in `tools/add_seo.py`, then tell him you did.
