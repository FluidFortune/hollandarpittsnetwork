# The Hollandar Pitts Network

WOW! There IS a Hollandar Pitts Network!

A fan-made site of lore, stories, box scores and a 3-on-3 arcade game (Iron & Steel Jam). Plain HTML, CSS and JavaScript. No build step, no dependencies.

## Deploy on GitHub Pages

1. Unzip this archive.
2. Create a new GitHub repository (for example `hollandar-pitts-network`).
3. Upload the **contents** of the unzipped folder to the repository root (drag the files and folders into the GitHub web upload page, or use git). `index.html` must be at the root.
4. In the repository, open **Settings > Pages**. Under **Build and deployment**, choose **Deploy from a branch**, select `main` and `/ (root)`, then Save.
5. After a minute, the site is live at `https://YOUR-USERNAME.github.io/REPOSITORY-NAME/`.

The browser upload page accepts about 100 files at a time. This archive has fewer than that, but if GitHub complains, upload `assets/images` in a second batch.

## Preview locally

    python3 -m http.server 8000

Then open http://localhost:8000. (Opening `index.html` directly also works, but a local server matches GitHub Pages most closely.)

## Structure

    index.html              all pages (Home, Stories, Season, Photos, Play and the story pages)
    assets/css/style.css    styles
    assets/js/router.js     page navigation (hash routes such as #stories, #ucla-lore, #barn-incident)
    assets/js/game.js       Iron & Steel Jam (keyboard, touch, Xbox-style and simple pad controls)
    assets/images/          all photos and artwork
    content-source/         the long-form lore text in Markdown (UCLA years, Barn Incident)
    .nojekyll               tells GitHub Pages to serve files as they are

## Editing

- Page text lives in `index.html`. Each page is a `<div id="...">` block, shown or hidden by `router.js`.
- To add a page, add a new `<div id="yourpage" class="recap" hidden>`, then add its hash and id to the `R` table and `ids` list in `router.js`.
- Game tuning (steal rates, speeds, shot odds, signature moves) is in `assets/js/game.js`, in labeled sections.

## Notes

This is a fan creation. It is not affiliated with the NBA, the Los Angeles Clippers, UCLA, the University of California or any other team or school named in it. Opposing players are intentionally anonymous.
