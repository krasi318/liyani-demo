# Builds the real site for https://liqni.bg/ into Desktop/liqni.bg (its own git repo,
# deployed by Cloudflare Pages). Only the mixed version; no dark/light/chooser.
# Run after changing "Лияни-микс":  python tools/update_live.py
import re, shutil
from pathlib import Path

DESKTOP = Path(__file__).resolve().parent.parent.parent
SRC = DESKTOP / "Лияни-микс"
DST = DESKTOP / "liqni.bg"
PLACEHOLDER = "https://USERNAME.github.io/REPO-NAME/"
LIVE = "https://liqni.bg/"

def absolute(text):
    text = text.replace(PLACEHOLDER, LIVE)
    # Cloudflare Pages serves pages without ".html" (and "/" for index): use those in absolute URLs
    text = re.sub(r'https://liqni\.bg/index\.html\b', LIVE, text)
    return re.sub(r'(https://liqni\.bg/[\w-]+)\.html\b', r'\1', text)

DST.mkdir(exist_ok=True)
for d in ("assets", "css", "js", "vendor"):
    if (DST / d).exists():
        shutil.rmtree(DST / d)
    shutil.copytree(SRC / d, DST / d, ignore=shutil.ignore_patterns("logo-original.png", "new"))
for old in DST.glob("*.html"):
    old.unlink()
for f in list(SRC.glob("*.html")) + [SRC / "robots.txt", SRC / "sitemap.xml"]:
    (DST / f.name).write_text(absolute(f.read_text(encoding="utf-8")), encoding="utf-8", newline="\n")
print("built", DST)
