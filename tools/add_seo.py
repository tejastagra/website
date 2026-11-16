#!/usr/bin/env python3
"""Writes the page titles and the search and share tags into every page. Safe to run again.

  python3 tools/add_seo.py

The home page also carries structured data (schema.org Person and WebSite) with his GitHub and LinkedIn links.
Titles: the home page is "Tejas Tagra". Main pages are "Tejas Tagra's Page Name" (Google strips a "Tejas Tagra |" prefix). Blog posts are "Tejas Tagra | Post Title".
Between <!--seo--> and <!--/seo--> in each <head> it writes the description, the canonical
address, the favicon links and the Open Graph and Twitter share tags.
Every page uses the description below, except blog posts, which keep their own opening line.
The share image is site/og-image.jpg (1200 by 630). Replace that file to change the image.
Run it again after adding a page or post.
"""
import glob, html, json, os, re, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SITE = os.path.join(ROOT, "site")
BASE = "https://tejastagra.com"
IMAGE = BASE + "/og-image.jpg"
NAME = "Tejas Tagra"
DESCRIPTION = "Tejas Tagra is a deep and applied tech investor at Significant Ventures. He studied computing at The Australian National University and brings a technical background to investing."
START, END = "<!--seo-->", "<!--/seo-->"

# Structured data for the home page: tells search engines and AI assistants who Tejas is.
PERSON = {
    "@context": "https://schema.org",
    "@graph": [
        {
            "@type": "Person",
            "@id": BASE + "/#person",
            "name": NAME,
            "url": BASE + "/",
            "email": "hello@tejastagra.com",
            "jobTitle": "Deep and Applied Tech Investor",
            "description": DESCRIPTION,
            "worksFor": {"@type": "Organization", "name": "Significant Ventures", "url": "https://www.significant.vc/"},
            "alumniOf": {"@type": "CollegeOrUniversity", "name": "The Australian National University", "url": "https://www.anu.edu.au/"},
            "knowsAbout": ["Venture capital", "Deep tech", "Applied technology", "Startups", "Software engineering", "Artificial intelligence", "Agentic coding", "Finance"],
            "sameAs": ["https://github.com/tejastagra", "https://www.linkedin.com/in/tejastagra/"],
        },
        {
            "@type": "WebSite",
            "@id": BASE + "/#website",
            "name": NAME,
            "url": BASE + "/",
            "inLanguage": "en-GB",
            "publisher": {"@id": BASE + "/#person"},
        },
    ],
}


# Pages that get their own description in search results (everything else uses DESCRIPTION).
PAGE_DESCRIPTIONS = {
    "experience": "Tejas Tagra's roles: Significant Ventures since July 2025, founder and president of the ANU Entrepreneurship Club (2024 to 2025) and earlier work at the Marine Megafauna Research Group and JSW One.",
}


sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import photos_lib


def person_with_photos():
    """The Person block, with the Things photos listed as his images (so search engines connect them to his name)."""
    p = json.loads(json.dumps(PERSON))
    p["@graph"][0]["image"] = [photos_lib.url(x["full"]) for x in photos_lib.read_photos()]
    return p


def photo_gallery():
    return {
        "@context": "https://schema.org",
        "@type": "ImageGallery",
        "@id": BASE + "/things#photos",
        "name": "Photos",
        "url": BASE + "/things",
        "about": {"@id": BASE + "/#person"},
        "image": photos_lib.image_objects(),
    }


def page_name(title):
    """The page's own name, whichever way the title is written now."""
    t = title.strip()
    if t.startswith(NAME + "'s "):
        return t[len(NAME) + 3:]
    if t.startswith(NAME + " | "):
        return t[len(NAME) + 3:]
    if t.endswith(" · " + NAME):
        return t[: -len(NAME) - 3]
    return t


def run():
    changed = 0
    for page in sorted(glob.glob(os.path.join(SITE, "**", "*.html"), recursive=True)):
        src = open(page, encoding="utf-8").read()
        rel = os.path.relpath(page, SITE).replace(os.sep, "/")
        if rel == "404.html":
            continue            # the 404 page has its own tags and is not for search engines
        is_home = rel == "index.html"
        is_post = rel.startswith("writing/")
        # read the page's own description first, so a re-run keeps it
        m = re.search(r'<meta name="description" content="([^"]*)">', src)
        own = re.sub(r"\s+", " ", m.group(1)).strip() if m else ""
        out = re.sub(re.escape(START) + r".*?" + re.escape(END) + r"\n?", "", src, flags=re.S)
        out = re.sub(r'<meta name="description" content="[^"]*">\n?', "", out)
        out = re.sub(r'<link rel="icon" href="data:[^"]*">\n?', "", out)

        old_title = re.search(r"<title>(.*?)</title>", out, flags=re.S).group(1)
        name = page_name(old_title)
        # Google drops "Tejas Tagra |" from a title because the site name shows above it, leaving only
        # "Featured". A possessive is not treated as a separator, so the name stays in the title link.
        title = NAME if is_home else (f"{NAME} | {name}" if is_post else f"{NAME}'s {name}")
        out = re.sub(r"<title>.*?</title>", lambda _: f"<title>{title}</title>", out, count=1, flags=re.S)

        desc = own if (is_post and own) else html.escape(PAGE_DESCRIPTIONS.get(rel[:-5], DESCRIPTION), quote=True)
        path = "/" + rel[:-5] if not is_home else "/"
        url = BASE + path
        lines = [
            START,
            f'<meta name="description" content="{desc}">',
            f'<link rel="canonical" href="{url}">',
            '<link rel="icon" href="/favicon.svg" type="image/svg+xml">',
            '<link rel="icon" href="/favicon.ico" sizes="48x48">',
            '<link rel="apple-touch-icon" href="/apple-touch-icon.png">',
            f'<meta property="og:site_name" content="{NAME}">',
            f'<meta property="og:type" content="{"article" if is_post else "website"}">',
            f'<meta property="og:title" content="{title}">',
            f'<meta property="og:description" content="{desc}">',
            f'<meta property="og:url" content="{url}">',
            f'<meta property="og:image" content="{IMAGE}">',
            '<meta property="og:image:width" content="1200">',
            '<meta property="og:image:height" content="630">',
            f'<meta property="og:image:alt" content="{NAME}">',
            '<meta property="og:locale" content="en_GB">',
            '<meta name="twitter:card" content="summary_large_image">',
            f'<meta name="twitter:title" content="{title}">',
            f'<meta name="twitter:description" content="{desc}">',
            f'<meta name="twitter:image" content="{IMAGE}">',
        ]
        if is_home:
            lines.append('<script type="application/ld+json">' + json.dumps(person_with_photos(), ensure_ascii=False) + "</script>")
        if rel == "things.html":
            lines.append('<script type="application/ld+json">' + json.dumps(photo_gallery(), ensure_ascii=False) + "</script>")
        lines.append(END)
        out = out.replace("</head>", "\n".join(lines) + "\n</head>", 1)
        if out != src:
            open(page, "w", encoding="utf-8").write(out)
            changed += 1
    print(f"Titles and tags written to {changed} page(s).")


run()
