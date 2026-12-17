# Copies the three site versions into this demo folder (dark/, light/, mix/).
# Run after changing any of the source folders:  python tools/update_demo.py
import shutil
from pathlib import Path

DEMO = Path(__file__).resolve().parent.parent
DESKTOP = DEMO.parent
SOURCES = {"dark": "Лияни", "light": "Лияни-светла", "mix": "Лияни-микс"}

for name, folder in SOURCES.items():
    src, dst = DESKTOP / folder, DEMO / name
    if dst.exists():
        shutil.rmtree(dst)
    dst.mkdir()
    for d in ("assets", "css", "js"):
        shutil.copytree(src / d, dst / d, ignore=shutil.ignore_patterns("logo-original.png"))
    for f in src.glob("*.html"):
        shutil.copyfile(f, dst / f.name)
    print(name, "<-", folder)
