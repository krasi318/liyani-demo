# ЛИЯНИ – demo with all three versions

The client chose the mixed version, so it is the main site at the root link. The other versions are still
reachable through `versii.html`.

```
index.html …   the main site: the mixed version (the customer's choice), all its pages at the root
versii.html    chooser page: three buttons, Тъмна / Светла / Комбинирана
dark/          copy of the "Лияни" folder (dark version)
light/         copy of the "Лияни-светла" folder (light version)
mix/           copy of the mixed version, so links sent earlier keep working
tools/         update_demo.py – refreshes all copies
.nojekyll      tells GitHub Pages to serve the files as they are
robots.txt     keeps search engines out of the demo for now
```

## Hosting on GitHub Pages

1. Create a new repository, for example `liyani-demo`.
2. Upload everything in this folder, including `.nojekyll`.
3. Go to **Settings → Pages → Build and deployment**, choose **Deploy from a branch**, branch `main`, folder `/ (root)`.
4. After a minute the demo is at `https://USERNAME.github.io/liyani-demo/`. Send this link to the client.

All paths are relative, so the three sites work from their subfolders.

The chooser page and `robots.txt` tell search engines not to index the demo, so it won't compete with the real
site later.

## Updating the copies

The folders `dark/`, `light/` and `mix/` are copies. After you change one of the source folders on the
Desktop, refresh the copies:

```
python tools/update_demo.py
```

## After the client chooses

Publish only the chosen source folder (`Лияни`, `Лияни-светла` or `Лияни-микс`) as the real site. Follow that
folder's README for the placeholders, the site URL and the custom domain.

Two things only work properly in the real site, at the root of the repository:

- the 404 page
- the canonical, Open Graph and sitemap links
