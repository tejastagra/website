# Instructions for Claude Code

This repository is Tejas Tagra's personal website. It is a static site in `site/` (HTML, `style.css`, `app.js`). There is no build step. Cloudflare publishes `site/` from the `main` branch (the project is `website` under Workers & Pages). Read `README.md` first for the layout and how each page works.

## Non-negotiable rules

1. **Never invent facts.** Do not make up dates, figures, employers, links or descriptions of Tejas's work. If something is missing, ask him. If you must guess (a year, a spelling, a link), say so clearly in your reply.
2. **House style for all text.** UK English. No em dashes. No Oxford commas. Plain, short sentences in Tejas's voice. Facts are kept separate from opinions.
3. **Keep the look calm and mostly white.** Do not add animation, effects, custom cursors or decoration without asking. He has asked for several to be removed.
4. **Header and navigation are identical on every page** and never animate.
5. **No personal photos of Tejas.**
6. **Do not publish anything that is not asked for.** Projects, roles and dates are chosen by Tejas.
7. **Never push to `main` without being asked.** Never force push.

## How to make common changes

- New project: `python3 tools/add_project.py --title ... --tag Work|Uni|Personal|"AI Slop" --year YYYY --desc "..."`. Sort order is newest year first, then most technical first, and AI Slop last.
- New Things tile: `python3 tools/add_thing.py IMAGE "Title" "Caption" --cat objects|tools|books|places --url LINK`. Captions: objects use the company, books the author, tools a short description.
- Music: edit `site/things/music.js`, using the Apple Music artwork and link. Check the song is on Apple Music first.
- New blog post: copy a file in `site/writing/`, add a row to `site/writing.html`, then `python3 tools/relink_posts.py`.
- After editing `style.css` or `app.js`: `python3 tools/bump_version.py`.
- New page or blog post: also run `python3 tools/add_analytics.py` so it gets the Google Analytics tag, and `python3 tools/make_sitemap.py` to refresh the sitemap.
- New page or blog post: also run `python3 tools/add_seo.py` for its title and share tags.
- After changing Experience, Projects, Featured, Writing or the home page: run `python3 tools/make_markdown.py`. If his role, projects or contact change, update `site/llms.txt` too.
- Before finishing any task: `python3 tools/check_site.py`. Fix everything it reports.

## How to work

- Edit the smallest thing that does the job. Match the markup around it.
- After a visual change, look at the page in a browser at desktop width and check one phone width (375px).
- Some pages are hosted copies of old material. Do not reformat the old blog posts. Only the intro note, the Previous and Next links and the removed media have been changed.
- Use a short, plain summary when you report. Say what you checked and what you did not check.
- If the user asks for something that conflicts with these rules, do what they ask and mention the conflict in one line.

## Useful facts

- Contact email shown in the header: hello@tejastagra.com. Clicking it copies the address and shows "Email copied".
- Projects filter tags are `Work`, `Uni`, `Personal` and `AI Slop`. The AI Slop note appears only on that filter.
- Hover cards on the home page and Experience use `data-shot`, `data-title` and `data-desc`.
- Things images are rendered by `tools/add_thing.py`: white square, product at a fixed height. Do not crop by hand.
- Cloudflare Pages rejects any file over 25 MB.
