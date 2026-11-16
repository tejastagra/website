---
description: Add a photo to the Photos tab on the Things page
argument-hint: "<image path> <one line caption>"
---
Add a photo to the Things page, under the Photos filter, using `tools/add_photo.py`.

Photo: $ARGUMENTS

1. Ask Tejas for the caption if he has not given one. A caption is one plain line, and it must not need a second line to make sense. Do not invent a place, date, event or name. If a fact is missing, ask.
2. The hover story is optional. Write it in his voice, in short plain sentences, with no rhymes and no em dashes. It shows on hover on desktop and in a pop up when you tap the photo on a phone.
3. Run `python3 tools/add_photo.py IMAGE "Caption" --story "Story" [--position N] [--crop X,Y]`. `--crop` moves the square (0 to 1). Use `0.5,0.3` for a tall photo with a head near the top, or `0.2,0.5` to favour the left. HEIC files need converting to JPEG first.
4. Run `/refresh` so the search tags, the photo list for search engines and the sitemap include the photo.
5. Look at the Photos tab on desktop and at 375px wide, tap the photo to check the pop up, and look at it in dark mode too.
6. Run `python3 tools/check_site.py` and fix everything it reports.
