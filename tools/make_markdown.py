#!/usr/bin/env python3
"""Writes a Markdown copy of each main page, so AI assistants can read it cleanly.

  python3 tools/make_markdown.py            # writes the Markdown copies
  python3 tools/make_markdown.py --check    # exits 1 if any copy is out of date

Makes site/index.md, experience.md, projects.md, featured.md and writing.md from the HTML pages,
so the text can never drift from the site. Run it after changing any of those pages.
Standard library only.
"""
import html, os, re, sys
from html.parser import HTMLParser

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SITE = os.path.join(ROOT, "site")
BASE = "https://tejastagra.com"
PAGES = ["index", "experience", "projects", "featured", "writing"]
VOID = {"img", "br", "meta", "link", "input", "hr"}
SKIP_TAGS = {"header", "nav", "script", "style", "footer", "pre", "button", "head", "svg"}
SKIP_CLASSES = {"svp", "homelist", "tools", "filters", "reach", "clock"}


class Node:
    def __init__(self, tag, attrs):
        self.tag, self.attrs, self.kids = tag, dict(attrs), []

    @property
    def cls(self):
        return set((self.attrs.get("class") or "").split())


class Tree(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.root = Node("root", [])
        self.stack = [self.root]

    def handle_starttag(self, tag, attrs):
        n = Node(tag, attrs)
        self.stack[-1].kids.append(n)
        if tag not in VOID:
            self.stack.append(n)

    def handle_endtag(self, tag):
        for i in range(len(self.stack) - 1, 0, -1):
            if self.stack[i].tag == tag:
                del self.stack[i:]
                break

    def handle_data(self, data):
        self.stack[-1].kids.append(data)


def absolute(href, page):
    if re.match(r"(https?:|mailto:)", href):
        return href
    href = href.split("#")[0]
    folder = os.path.relpath(os.path.dirname(page), SITE)
    path = href.lstrip("/") if href.startswith("/") else os.path.normpath(os.path.join(folder, href))
    path = path.replace(os.sep, "/")
    if path.endswith(".html"):
        path = path[:-5]
    return BASE + "/" + ("" if path in ("index", ".") else path)


def inline(n, page):
    if isinstance(n, str):
        return n
    if n.tag in VOID or n.tag in SKIP_TAGS:
        return ""
    inner = "".join(inline(k, page) for k in n.kids)
    inner = re.sub(r"\s+", " ", inner)
    if n.tag == "a" and n.attrs.get("href") and inner.strip():
        return f"[{inner.strip()}]({absolute(n.attrs['href'], page)})"
    if n.tag in ("b", "strong") and inner.strip():
        return f"**{inner.strip()}**"
    if "curtag" in n.cls:
        return f" ({inner.strip()})"
    return inner


def txt(n, page):
    return re.sub(r"\s+", " ", inline(n, page)).strip()


def child(n, tag=None, cls=None):
    for k in n.kids:
        if isinstance(k, Node) and (tag is None or k.tag == tag) and (cls is None or cls in k.cls):
            return k
    return None


def kids(n, tag=None):
    return [k for k in n.kids if isinstance(k, Node) and (tag is None or k.tag == tag)]


def row(n, page):
    """A list row: title and description, with a tag and a date or year."""
    head = child(n, "span", "pt") or child(n, "span", "ft")
    title = txt(child(head, "b"), page).replace("**", "")
    small = child(head, "small")
    desc = txt(small, page) if small else ""
    tag = child(n, "em")
    when = child(n, "i") or child(n, "time")
    meta = ", ".join(x for x in [txt(tag, page) if tag else "", txt(when, page) if when else ""] if x)
    href = n.attrs.get("href")
    name = f"[{title}]({absolute(href, page)})" if href else title
    return f"- **{name}**" + (f" ({meta})" if meta else "") + (f": {desc}" if desc else "")


def experience(n, page, out):
    org = child(n, "span", "org")
    out.append("### " + txt(org, page))
    roles = [k for k in kids(n, "div") if "role" in k.cls]
    for r in (roles or [n]):
        where = child(r, "span", "d")
        when = child(r, "time")
        title = child(r, "b")
        head = " | ".join(x for x in [txt(where, page) if where and r is not n else "", txt(title, page).replace("**", "") if title else "", txt(when, page) if when else ""] if x)
        out.append(f"**{head}**" if r is n else f"#### {head}")
        out.append("")
        for p in kids(r, "p"):
            out += [txt(p, page), ""]
        for ul in kids(r, "ul"):
            out += ["- " + txt(li, page) for li in kids(ul, "li")] + [""]
    if out and out[-1] != "":
        out.append("")


def block(n, page, out):
    if isinstance(n, str):
        return
    t, c = n.tag, n.cls
    if t in SKIP_TAGS or c & SKIP_CLASSES:
        return
    if t == "h1":
        out += ["# " + txt(n, page), ""]
    elif t == "h2":
        out += ["## " + txt(n, page), ""]
    elif t == "p":
        s = txt(n, page)
        if s:
            out += [s, ""]
    elif "edu" in c:
        for p in kids(n, "p"):
            t_ = child(p, "span", "t")
            when = child(p, "time")
            out.append("- " + txt(t_, page) + (f" ({txt(when, page)})" if when else ""))
        out.append("")
    elif "exp" in c:
        experience(n, page, out)
    elif "co" in c:
        out += [txt(n, page), ""]
    elif t == "ol" and "tl" in c:
        for li in kids(n, "li"):
            out.append(f"- {txt(child(li, 'time'), page)}: {txt(child(li, 'b'), page)}")
        out.append("")
    elif t == "ul":
        out += ["- " + txt(li, page) for li in kids(n, "li")] + [""]
    elif "year" in c:
        out += ["### " + txt(n, page), ""]
    elif t in ("a", "div") and (child(n, "span", "pt") or child(n, "span", "ft")):
        out.append(row(n, page))
    elif t == "a" and child(n, "time") and child(n, "span"):
        rt = child(n, "em")
        out.append(f"- {txt(child(n, 'time'), page)}: [{txt(child(n, 'span'), page)}]({absolute(n.attrs['href'], page)})" + (f" ({txt(rt, page)})" if rt else ""))
    elif t == "div" and child(n, "time") and child(n, "span") and not child(n, "span", "pt"):
        out.append(f"- {txt(child(n, 'time'), page)}: {txt(child(n, 'span'), page)}")
    else:
        for k in n.kids:
            block(k, page, out)
        if t in ("div", "section") and out and out[-1] != "" and (c & {"list", "plist", "flist", "rows"}):
            out.append("")


def convert(name, write=True):
    page = os.path.join(SITE, name + ".html")
    tree = Tree()
    tree.feed(open(page, encoding="utf-8").read())
    title = re.search(r"<title>(.*?)</title>", open(page, encoding="utf-8").read(), re.S).group(1)
    title = html.unescape(title).replace(" · Tejas Tagra", "")
    out = []
    def find(n, tag):
        for k in n.kids:
            if isinstance(k, Node):
                if k.tag == tag:
                    return k
                f = find(k, tag)
                if f:
                    return f
        return None
    body = find(tree.root, "body")
    for k in body.kids:
        block(k, page, out)
    while out and out[-1] == "":
        out.pop()
    url = BASE + ("/" if name == "index" else "/" + name)
    head = [f"# {'Tejas Tagra' if name == 'index' else title + ' · Tejas Tagra'}", "",
            f"> Markdown copy of {url} for AI assistants. Contact: hello@tejastagra.com. Summary of the whole site: {BASE}/llms.txt", ""]
    body_lines = [l for l in out if not (name != "index" and l == f"# {title}")]
    if name == "index":
        body_lines += ["", "## Pages", ""] + [f"- [{p.capitalize()}]({BASE}/{p}.md)" for p in PAGES[1:]] + [f"- [Things]({BASE}/things)"]
    if name == "index":
        body_lines = [re.sub(r"^# ", "", l) for l in body_lines]
    text = "\n".join(head + body_lines) + "\n"
    text = re.sub(r"([^\n])\n(#{1,4} )", r"\1\n\n\2", text)
    text = re.sub(r"\n{3,}", "\n\n", text)
    if write:
        open(os.path.join(SITE, name + ".md"), "w", encoding="utf-8").write(text)
    return text


if "--check" in sys.argv:
    stale = [n for n in PAGES if not os.path.exists(os.path.join(SITE, n + ".md")) or open(os.path.join(SITE, n + ".md"), encoding="utf-8").read() != convert(n, write=False)]
    if stale:
        print("Markdown copies out of date: " + ", ".join(n + ".md" for n in stale) + ". Run: python3 tools/make_markdown.py")
        sys.exit(1)
    print("Markdown copies are up to date.")
else:
    for n in PAGES:
        print(f"{n}.md written ({convert(n).count(chr(10))} lines)")
