"""Maintain the static site with Python. Each tool also runs independently."""
import argparse
from pathlib import Path
import subprocess
import sys

ROOT = Path(__file__).resolve().parent
GENERATORS = (
    "add_analytics",
    "add_seo",
    "make_photos_seo",
    "make_sitemap",
    "make_markdown",
)
TOOLS = {
    "check": ("check_site", "Validate local files"),
    "add-project": ("add_project", "Add a project"),
    "add-photo": ("add_photo", "Add a photo"),
    "add-thing": ("add_thing", "Add a Things tile"),
    "relink": ("relink_posts", "Rebuild post navigation"),
    "links": ("check_links", "Check external links"),
    "smoke": ("smoke_test", "Test the live site"),
}


def run(*args):
    result = subprocess.run([sys.executable, *args])
    if result.returncode:
        raise SystemExit(result.returncode)


def tool(name, *args):
    run(str(ROOT / "tools" / (name + ".py")), *args)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    commands = parser.add_subparsers(dest="command", required=True)
    refresh = commands.add_parser("refresh", help="Regenerate page metadata and validate")
    refresh.add_argument("--bump", action="store_true", help="Increment CSS and JS versions once")
    preview = commands.add_parser("preview", help="Serve site/ on localhost")
    preview.add_argument("--port", type=int, default=4173)
    for name, (_, description) in TOOLS.items():
        commands.add_parser(name, help=description, add_help=not name.startswith("add-"))

    # Forward the original arguments, including --help, to each independent tool.
    if len(sys.argv) > 1 and sys.argv[1] in TOOLS and sys.argv[1].startswith("add-"):
        tool(TOOLS[sys.argv[1]][0], *sys.argv[2:])
        return
    args = parser.parse_args()
    if args.command in TOOLS:
        tool(TOOLS[args.command][0])
    elif args.command == "preview":
        run("-m", "http.server", "--bind", "127.0.0.1", "--directory", str(ROOT / "site"), str(args.port))
    elif args.command == "refresh":
        for name in GENERATORS:
            tool(name)
        if args.bump:
            tool("bump_version")
        tool("check_site")


if __name__ == "__main__":
    main()
