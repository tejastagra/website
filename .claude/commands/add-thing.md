---
description: Add a tile to the Things page
argument-hint: "<image path or link> <title> <category>"
---
Add an item to the Things page using `tools/add_thing.py`.

Item: $ARGUMENTS

1. You need a product image on a plain background. If you only have a link, find a clean product shot (the Apple store or the maker's site works well). Ask Tejas if you cannot find one.
2. Caption rules: objects use the company name, books use the author, tools use a short description of what it is, places use a short description.
3. Run `python3 tools/add_thing.py IMAGE "Title" "Caption" --cat objects|tools|books|places --url LINK`.
3b. Images can arrive as AVIF. Convert them to PNG first (Pillow reads them). A white product on a grey backdrop needs `KEEP_BACKDROP`, and a small-looking product can use `ZOOM`, both inside `tools/add_thing.py`. Titles do not repeat the brand, since the caption has it.
4. Open the Things page, check the new tile matches the others in size and background, and check the link works.
5. Run `python3 tools/bump_version.py` and `python3 tools/check_site.py`.
For a song, edit `site/things/music.js` instead, with the Apple Music artwork and link.
