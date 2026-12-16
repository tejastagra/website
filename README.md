# tejastagra.com

Tejas Tagra's personal website. It is a plain static site: HTML, one CSS file and one JavaScript file. There is no build step and no framework, so anything you change in `site/` is exactly what goes live.

This file is for whoever looks after the site. Read [AGENTS.md](AGENTS.md) for the editing rules. Any editor or agent with a shell can use the same commands.

## Run it on your computer

```sh
python3 manage.py preview
```

Then open <http://127.0.0.1:4173/>. Refresh with Shift + Cmd + R if a change does not show.

## How it goes live

The repository is `tejastagra/website` (private). Cloudflare watches the `main` branch and rebuilds on every push. In the Cloudflare dashboard it is the project named `website` under Workers & Pages.

- Build command: none
- Output directory: `site`
- Per file limit: 25 MB (the check script warns you before you hit it)
- `wrangler.jsonc` holds the Cloudflare settings. Its `not_found_handling` makes Cloudflare show `site/404.html` for addresses that do not exist. Keep the `name` as `website`, the same as the project in the dashboard.
- The domain `tejastagra.com` is managed in Cloudflare. DNS changes happen there, not in this repository.

To publish: commit to `main` and push. Always run `python3 tools/check_site.py` first.

## What is in the repository

```
site/                  everything that is published
  index.html           home page
  experience.html      Experience
  projects.html        Projects
  things.html          Things (the grid is built by app.js)
  featured.html        Featured
  writing.html         Writing list
  writing/             one page per blog post (old posts are archived copies)
  writing/img/         images in the blog posts
  404.html             the page for addresses that do not exist (shows a random song)
  things/music.js      the Music tab, one entry per song
  things/img/          Things and Music artwork
  img/                 logos and website previews
  portfolio.pdf        the old Design & Tech Portfolio
  style.css            all styling
  app.js               all behaviour (hover cards, filters, the sunrise, Things grid)
  robots.txt           welcomes every crawler, AI ones included
  sitemap.xml          generated, do not edit by hand
  llms.txt             plain summary of Tejas for AI assistants (edit by hand)
  index.md ...         generated Markdown copies of the main pages, do not edit by hand
  og-image.jpg         the share image (1200 by 630)
  favicon.*            the blue dot favicon and iPhone icon
wrangler.jsonc         Cloudflare settings (see "How it goes live")
tools/                 scripts that make routine changes safe (see below)
  originals/           original images behind the Things tiles and the share image
manage.py              shared command line for the tools
AGENTS.md              standing instructions for contributors and agents
```

## Rules for anything written on the site

These are Tejas's standing preferences. Please keep to them.

- UK English (organisation, programme, favourite).
- No em dashes. Use a comma or a full stop.
- No Oxford commas.
- Keep facts separate from opinions.
- Never invent a fact about Tejas's work, a date or a figure. If you do not know, ask him.
- The look is calm and mostly white. Blue (`#0071e3`) marks the current role on Experience. Ask before adding animation or decoration. Tejas has removed several decorative effects before.
- Photos of Tejas are allowed on the Photos tab of Things only. Captions are one plain line and nothing is invented.
- Keep agent names and attribution out of commits and pull requests. Commit with the GitHub noreply email.
- The header and navigation must look identical on every page.

## How to change each page

### Experience (`site/experience.html`)

Each job is a block with a logo, the organisation, the role, dates and bullets. Copy an existing block and edit it. The current role uses `class="cur"` (it turns blue). Website previews on hover come from `data-shot="img/shot-xxx.jpg"` on the link, and a text card appears if the link also has `data-title` and `data-desc`.

### Projects (`site/projects.html`)

One row per project. Use the script, it puts the row in the right place and fixes the filter counts:

```sh
python3 tools/add_project.py --title "Project name" --tag Work --year 2026 \
  --desc "One or two plain sentences." [--link https://...]
```

- Tags: `Work`, `Uni`, `Personal`, `AI Slop`.
- The page is sorted newest year first, then roughly most technical first. The AI Slop projects are always last. Move a row by hand if you need to.
- The AI Slop note (shown only on that filter) is the `slopnote` paragraph in the page.
- To remove a project, delete its row and run the check script. It tells you if the counts are wrong, then correct the number in the filter button.

### Featured (`site/featured.html`)

A list of recognition, press, talks and awards. Each row has a title, a short description, a tag (`Academic`, `Press`, `Talks`, `Award`, `Cybersecurity`) and a month and year. Copy a row and edit it. Keep the order newest first. If you add a new tag, add a matching filter button.

### Things (`site/things.html`, `site/app.js`, `site/things/music.js`)

Objects, books and tools are listed between `THINGS-START` and `THINGS-END` in `app.js`. Add them with the script so every image gets the same size and white background:

```sh
pip install pillow
python3 tools/add_thing.py PATH_TO_IMAGE "Title" "Caption" --cat objects --url https://...
```

- `--cat` is `objects`, `tools`, `books` or `places`.
- Caption rules: objects use the company name (Apple, IKEA), books use the author, tools use a short description of what it is (Task manager).
- Plain product shots on a clean background work best. A casual photo will not cut out well.
- The original is kept in `tools/originals/`, so `python3 tools/add_thing.py --rebuild` can redo every tile. White products (the Uniqlo T-shirt) keep their grey studio backdrop so they show up. They are listed in `KEEP_BACKDROP` inside the script.
- **Photos tab.** Photos are listed between `PHOTOS-START` and `PHOTOS-END` in `app.js`. Add one with the script:

  ```sh
  python3 tools/add_photo.py PATH_TO_IMAGE "One line caption" --story "Hover story" --position 3 --crop 0.5,0.3
  ```

  It makes the square tile (`site/things/img/photo-NAME.jpg`), a full size copy (`site/photos/NAME.jpg`) and keeps the original in `tools/originals/`. The story shows in the dark hover card on desktop and in a pop up when you tap a photo on a phone. Then run `python3 manage.py refresh --bump`. Same name again replaces the photo. HEIC photos need converting to JPEG first.
- **Search engines and AI.** The Photos tab is built by JavaScript, so three more things carry the photos: a plain `<noscript>` list in `things.html` (written by `make_photos_seo.py`), `ImageGallery` data on Things and the `image` list on the home page's Person data (both written by `add_seo.py`), and the full size photos listed in `sitemap.xml` (written by `make_sitemap.py`). Each photo's `alt` text is its caption plus its story. `check_site.py` fails if a photo file is missing or unused or if these are out of date.
- Music is a list in `things/music.js`. Each song has `t` (title), `a` (artist), `url` (Apple Music link) and `img` (a file in `things/img/`). Use the Apple Music artwork and link.

### Writing (`site/writing.html` and `site/writing/`)

The list in `writing.html` is grouped by year, newest first. Each post is its own page in `writing/`. The old blog posts are archived copies with a note at the top. Their recovered images live in `writing/img/`. Posts that are still missing images keep the full note, and the others say only that the post was recovered from an old web archive.

To add a post: copy any file in `site/writing/`, edit the title, date and body, add a row to `writing.html`, then run:

```sh
python3 tools/relink_posts.py
```

That rebuilds the Previous post and Next post links on every post.

## Checks and tools

| Command | What it does |
| --- | --- |
| `python3 tools/check_site.py` | Finds broken links and images, em dashes, wrong filter counts, over-size files, a missing analytics tag or search tags, out-of-date sitemap or Markdown copies, and a broken 404 setup |
| `python3 tools/bump_version.py` | Makes every browser reload CSS and JavaScript. Run it after editing `style.css` or `app.js` |
| `python3 tools/add_project.py ...` | Adds a project |
| `python3 tools/add_photo.py ...` | Adds a photo to the Photos tab of Things (tile, full size copy, row in `app.js`) |
| `python3 tools/make_photos_seo.py` | Writes the plain photo list into `things.html` for crawlers that do not run JavaScript. `--check` only tests it |
| `python3 tools/add_thing.py ...` | Adds a Things tile. `ZOOM` and `KEEP_BACKDROP` inside the script adjust single tiles |
| `python3 tools/add_analytics.py` | Adds the Google Analytics tag (ID `G-43F10WCPE8`, set inside the script) to any page that lacks it. Run it after adding a page or post |
| `python3 tools/make_sitemap.py` | Rebuilds `site/sitemap.xml`. Run it after adding a page or post. `--check` only tests it |
| `python3 tools/add_seo.py` | Writes every page title (`Tejas Tagra` on home, `Tejas Tagra's Page Name` on main pages, `Tejas Tagra \| Post Title` on posts (Google hides a `Tejas Tagra \|` prefix)), the description, canonical address, favicon links and share tags. Change the description or share image inside the script and in `og-image.jpg` |
| `python3 tools/make_favicon.py` | Redraws the favicon (the blue dot) and the iPhone icon |
| `python3 tools/make_markdown.py` | Rebuilds the Markdown copies (`index.md`, `experience.md`, `projects.md`, `featured.md`, `writing.md`) that AI assistants read. Run it after changing those pages. `--check` only tests them |
| `python3 tools/relink_posts.py` | Rebuilds Previous and Next links on blog posts |
| `python3 tools/smoke_test.py` | Tests the LIVE site: pages, the 404 page, the redirects, search files and every sitemap address. Run it after a deploy |
| `python3 tools/check_links.py` | Finds dead outside links on the main pages. Sites that refuse robots are listed as blocked |

Three GitHub Actions run for you:

- **Check site** (`check.yml`) runs `check_site.py` on every push and pull request.
- **Smoke test the live site** (`smoke.yml`) waits for Cloudflare to deploy each push to `main`, then runs `smoke_test.py` against tejastagra.com. A red result means the live site has a problem.
- **Check outside links** (`links.yml`) runs `check_links.py` every Sunday night and on demand, and goes red if a link has died.

Open the Actions tab on GitHub to see them or to run one by hand. GitHub emails you when one fails.

## Shared maintenance commands

Run `python3 manage.py --help` from the repository root. Python 3.12 matches CI. Preview, refresh and validation use the standard library. Install Pillow for image work with `python3 -m pip install Pillow` in a virtual environment.

| Task | Command |
| --- | --- |
| Preview locally | `python3 manage.py preview` |
| Add content | `python3 manage.py add-project --help`, `add-photo --help` or `add-thing --help` |
| Update post navigation | `python3 manage.py relink` |
| Rebuild after editing pages | `python3 manage.py refresh` |
| Rebuild after changing app.js or style.css, including new photos and tiles | `python3 manage.py refresh --bump` |
| Validate without regenerating | `python3 manage.py check` |
| Check external links or production | `python3 manage.py links` or `python3 manage.py smoke` |

Content commands take the same arguments as their individual scripts. Run refresh afterwards. It runs analytics, search tags, the plain photo list, sitemap and Markdown generators in order, then validates the site. Use `--bump` once per set of asset changes. A failure stops the sequence. Fix the cause and rerun. Review the diff before committing.

Each script in `tools/` works independently. Register a new standalone task in `TOOLS` in `manage.py`. Add a generator to `GENERATORS` in dependency order and cover its output in `tools/check_site.py`.

## Release

1. Run the relevant refresh command and check the site. Review the home page, Projects, one post and any changed pages on desktop and at 375px. Check both themes for visual changes.
2. Review `git status --short`, `git diff --stat` and `git config user.email`. Stage only the requested files. Check `git diff --cached`.
3. Only when Tejas has asked for publication, commit and push to main. No maintenance command publishes changes.
4. Run `gh run list --limit 3` or open GitHub Actions. Check the site and smoke test runs for the pushed commit. Verify the live pages.

## For AI assistants

`site/robots.txt` welcomes every crawler, including AI ones. `site/llms.txt` is a plain summary of Tejas for AI assistants and links to Markdown copies of the main pages. Keep it up to date when his role, projects or contact details change. Cloudflare can also block AI bots at the edge, so keep AI Crawl Control and Security, Bots set to allow them.

## Dark mode

The site follows the device setting. The round half filled button in the header (`#theme`) switches it by hand and remembers the choice in the browser. The dark colours are at the end of `style.css`, written twice: once inside `prefers-color-scheme: dark` for the device setting and once under `:root[data-theme="dark"]` for the button. Change both together. The dark background is `#0b0b0a`. The EC logo has a dark version (`img/anuec-dark.png`, shown through the `lt` and `dk` classes), and the IB logo is transparent so it works on both. Check any visual change in both modes.

## Phones

At 720px wide and under, the header shows the wordmark, an Email button and a menu button. The menu button opens the navigation as a full white sheet, and the page behind it is hidden while it is open. The Email button opens the mail app on phones and touch screens and copies the address on desktop. The home page lists the five pages as rows under the intro, and hides the clock. Everything under the header fades in over 0.35 seconds. Devices that cannot hover (`hover:none`) get no hover look, so a tap does not leave grey or blue behind. The 404 page shows its quick-link buttons on phones only. The button is the `menu` element in every page's header and its behaviour is at the end of `app.js`. All phone styles are in blocks at the end of `style.css`, headed "phones". Check any layout change at 375px wide as well as on desktop. Tapping a photo on Things opens a pop up (`.sheet` in `style.css`, the code is in the Things block of `app.js`). Thin strips at its top and bottom edges colour Safari's status bar and toolbar to match, so keep them.

## Things to know

- Pages are cached hard. If a change does not show, run `bump_version.py`.
- Links to other sites open in a new tab. Local links do not.
- The `www.tejastagra.com` and `blog.tejastagra.com` redirects live in the Cloudflare dashboard (Rules, Redirect Rules), not in this repository. `www` keeps the path and `blog` sends people to the Writing page.
- Google Analytics is in a property for tejastagra.com. The tag is added by `add_analytics.py`.
- Some Experience and Projects text is deliberately general. Do not add names or numbers that are not already on the page without asking Tejas.
- Parked on purpose: one cybersecurity finding about the university has not been reported to the university or fixed. Do not add it to Featured until Tejas says it is fixed. Delete this note afterwards.
