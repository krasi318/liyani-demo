# ЛИЯНИ – demo with all three versions

A demo for the client to compare the three versions of the website and choose one.

```
index.html     chooser page: three buttons, Тъмна / Светла / Комбинирана
dark/          copy of the "Лияни" folder (dark version)
light/         copy of the "Лияни-светла" folder (light version)
mix/           copy of the "Лияни-микс" folder (mixed version)
tools/         update_demo.py – refreshes the three copies
.nojekyll      tells GitHub Pages to serve the files as they are
robots.txt     keeps search engines out of the demo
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
