---
description: Run every check on the site and fix what is wrong
---
1. Run `python3 tools/check_site.py`.
2. For each problem it reports, fix the cause (a missing image, a wrong filter count, an em dash, a stale version). Run `python3 tools/bump_version.py` for version problems.
3. Run the check again until it passes.
4. Open the home page, Projects and one blog post in a browser and confirm nothing looks broken.
5. Report what you fixed and what you looked at.
