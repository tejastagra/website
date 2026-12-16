# Instructions for contributors and agents

This repository is Tejas Tagra's personal website. It is a static site in `site/` (HTML, `style.css`, `app.js`). There is no build step. Cloudflare publishes `site/` from the `main` branch (the project is `website` under Workers & Pages). Read `README.md` first for the layout and how each page works. Some files are generated (`sitemap.xml`, the `.md` copies of the main pages, the search tags in every page head). Change the page, then rerun the tool. Do not edit generated files by hand.

## Non-negotiable rules

1. **Never invent facts.** Do not make up dates, figures, employers, links or descriptions of Tejas's work. If something is missing, ask him. If you must guess (a year, a spelling, a link), say so clearly in your reply.
2. **House style for all text.** UK English. No em dashes. No Oxford commas. Plain, short sentences in Tejas's voice. Facts are kept separate from opinions.
3. **Keep the look calm and mostly white.** Do not add animation, effects, custom cursors or decoration without asking. He has asked for several to be removed.
4. **Header and navigation are identical on every page** and never animate.
5. **Do not publish anything that is not asked for.** Projects, roles and dates are chosen by Tejas. A cybersecurity finding about the university is parked on purpose (see README). Do not add it.
6. **Never push to `main` without being asked.** Never force push unless Tejas asks for it by name.
7. **Never add an agent as a co-author or mention an agent in commit messages or pull requests.** No `Co-Authored-By` lines, no "Generated with" lines. Commits use the git email `29814366+tejastagra@users.noreply.github.com`, so check `git config user.email` before committing.
8. **Always check phone width (375px) after any change, as well as desktop, and say so in the summary.** Check dark mode as well after a visual change.

## How to make common changes

Run `python3 manage.py --help` for shared commands. See README.md for setup and release steps. Run checks explicitly. No editor hooks are required.

- New project: `python3 tools/add_project.py --title ... --tag Work|Uni|Personal|"AI Slop" --year YYYY --desc "..."`. Sort order is newest year first, then most technical first, and AI Slop last.
- New photo (Things, Photos tab): `python3 tools/add_photo.py IMAGE "One line caption" --story "Hover story"`, then `python3 manage.py refresh --bump`. Captions are one plain line. Stories are short plain sentences in his voice. Never invent a place, date, event or name. Photos are in `app.js` between `PHOTOS-START` and `PHOTOS-END`. The script makes the square tile, a full size copy in `site/photos/` for Google Images and AI search, and keeps the original in `tools/originals/`.
- New Things tile: `python3 tools/add_thing.py IMAGE "Title" "Caption" --cat objects|tools|books|places --url LINK`. Captions: objects use the company, books the author, tools a short description.
- Music: edit `site/things/music.js`, using the Apple Music artwork and link. Check the song is on Apple Music first.
- New blog post: copy a file in `site/writing/`, add a row to `site/writing.html`, then `python3 tools/relink_posts.py`.
- After editing `style.css` or `app.js`, including photos and tiles, run `python3 manage.py refresh --bump` once. This includes the page refresh below.
- After adding or changing pages: run `python3 manage.py refresh`. If his role, projects or contact change, update `site/llms.txt` and the wording in `tools/add_seo.py` too.
- Featured: new rows follow the tags `Academic`, `Press`, `Talks`, `Award` and `Cybersecurity`. A new tag needs a matching filter button, and the check script tells you if it is missing.
- Before finishing any task: `python3 tools/check_site.py`. Fix everything it reports.
- After a push: the GitHub Action "Smoke test the live site" runs `tools/smoke_test.py` against tejastagra.com. Check it with `gh run list --limit 3` and report if it is red. Run `python3 tools/check_links.py` when asked about dead links.

## How to work

- Edit the smallest thing that does the job. Match the markup around it.
- After a visual change, look at the page in a browser at desktop width and check one phone width (375px).
- Some pages are hosted copies of old material. Do not reformat the old blog posts. Only the intro note, the Previous and Next links and the restored images have been changed.
- Use a short, plain summary when you report. Say what you checked and what you did not check.
- If the user asks for something that conflicts with these rules, do what they ask and mention the conflict in one line.

## Useful facts

- Contact email shown in the header: hello@tejastagra.com. On phones and touch screens it opens the mail app. On desktop clicking it copies the address and shows "Email copied".
- Projects filter tags are `Work`, `Uni`, `Personal` and `AI Slop`. The AI Slop note appears only on that filter.
- Hover cards on the home page and Experience use `data-shot`, `data-title` and `data-desc`.
- Things images are rendered by `tools/add_thing.py`: white square, product at a fixed height. Do not crop by hand.
- Cloudflare rejects any file over 25 MB.
- `wrangler.jsonc` tells Cloudflare to show `site/404.html` for missing addresses. Keep `"name": "website"`. The 404 page picks a random song from `things/music.js`.
- The favicon is the blue dot (`tools/make_favicon.py`). The share image is `site/og-image.jpg`, 1200 by 630. The page title is `Tejas Tagra` on the home page and `Tejas Tagra's Page Name` on main pages and `Tejas Tagra | Post Title` on blog posts (Google hides a `Tejas Tagra |` prefix) (`tools/add_seo.py`).
- White products on Things (the Uniqlo tee) keep their grey backdrop. `KEEP_BACKDROP` and `ZOOM` in `tools/add_thing.py` handle single tiles. Product titles do not repeat the brand, because the caption has it.
- Redirects for `www` and `blog` are set in the Cloudflare dashboard, not in this repository.
- On phones, hover styles are switched off for touch (`hover:none`). Do not add a hover style without that in mind.
- Dark mode: the header has a light and dark button (`#theme`) on every page. It follows the device setting until pressed, then remembers the choice in the browser. The dark colours live at the end of `style.css` in two copies (one for the device setting, one for the button). Change both together. Dark background is `#0b0b0a`.
- Photos on Things: on desktop the story shows in the dark hover card. On phones (`hover:none` or 720px and under) tapping a photo opens a pop up with the photo, caption and story. The pop up has thin strips at the top and bottom edges so Safari colours its status bar and toolbar to match. Do not remove them.
- Search engines and AI assistants find the photos through `<noscript>` list in `things.html` (`tools/make_photos_seo.py`), `ImageGallery` data on Things and `image` on the home Person data (`tools/add_seo.py`), and image entries in `sitemap.xml` (`tools/make_sitemap.py`). `python3 manage.py refresh` rebuilds all of them.
