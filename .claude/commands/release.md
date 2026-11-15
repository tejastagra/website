---
description: Check, commit and push the site (asks first)
---
1. Run `/refresh` (or the generators it runs), then `python3 tools/check_site.py`. Stop and report if it fails.
2. Run `git status` and `git diff --stat` and summarise the changes in plain words.
3. Ask Tejas to confirm before you commit and push. Do not push without a clear yes.
4. On a yes: commit with a short message, push `main`, and say that Cloudflare will rebuild. Then run `gh run list --limit 3` and report whether the smoke test passed. When it has, open the live page you changed and check it.
Never force push.
