# Copies the site versions into this demo folder.
#   root (/)  the main site: the mixed version from "Лияни-микс"
#   dark/     the dark version from "Лияни"
#   light/    the light version from "Лияни-светла"
#   mix/      the mixed version again, so links sent earlier keep working
# versii.html (the chooser), robots.txt, README.md and tools/ are left as they are.
# Run after changing any of the source folders:  python tools/update_demo.py
import shutil
from pathlib import Path

DEMO = Path(__file__).resolve().parent.parent
DESKTOP = DEMO.parent
LIVE = "https://krasi318.github.io/liyani-demo/"
PLACEHOLDER = "https://USERNAME.github.io/REPO-NAME/"
SUBSITES = {"dark": "Лияни", "light": "Лияни-светла", "mix": "Лияни-микс"}
MAIN = "Лияни-микс"
KEEP = {"versii.html"}

def copy_site(src, dst, live_url=None):
    for d in ("assets", "css", "js", "vendor"):
        if (dst / d).exists():
            shutil.rmtree(dst / d)
        shutil.copytree(src / d, dst / d, ignore=shutil.ignore_patterns("logo-original.png", "new"))
    for old in dst.glob("*.html"):
        if old.name not in KEEP:
            old.unlink()
    for f in src.glob("*.html"):
        text = f.read_text(encoding="utf-8")
        if live_url:
            text = text.replace(PLACEHOLDER, live_url)
        (dst / f.name).write_text(text, encoding="utf-8", newline="\n")

for name, folder in SUBSITES.items():
    dst = DEMO / name
    dst.mkdir(exist_ok=True)
    copy_site(DESKTOP / folder, dst)
    print(name + "/", "<-", folder)

copy_site(DESKTOP / MAIN, DEMO, LIVE)
print("/ (main) <-", MAIN)
