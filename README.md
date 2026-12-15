# Jeerun Wechapinan

[Engineering portfolio](https://jeerun.github.io/) · [Selected projects](https://jeerun.github.io/#work) · [Experience](https://jeerun.github.io/#experience)

I study Integrated Engineering at the University of British Columbia. This site collects my work in mechatronics, robotics, electronics and software.

## Selected work

| Project                                        | What to look for                                                                    |
| ---------------------------------------------- | ----------------------------------------------------------------------------------- |
| [LoadWise Rover](projects/loadwise-rover.html) | Explore the simulated carrier and compare two turns with the same raised load.      |
| [ECG Replay Lab](projects/ecg-replay-lab.html) | Follow an 840 ms mismatch through synthetic signals and recorded QNX messages.      |
| [Coora](projects/coora.html)                   | See how a running display evolved through seven revisions.                          |
| [Electric Cycle](projects/electric-cycle.html) | Open the canopy and compare the updated CAD concept with our original team drawing. |

## Run locally

Open `index.html` in a browser, or serve this directory locally with `python -m http.server 8000 --bind 127.0.0.1` and visit [localhost](http://127.0.0.1:8000/).

The pages use static HTML, CSS and JavaScript. No build or package installation is needed. GitHub Pages serves the files from the repository root.

## Maintain the site

- Edit `index.html` for the introduction, project index, experience, education, skills and contact links. The individual case studies are in `projects/`.
- Shared styles are in `style.css`. Project layouts, galleries and the image viewer use `project.css`. The mobile menu, canopy playback, image viewer and copy button are in `script.js`.
- Images, share previews, video and licensed web fonts are stored under `assets/`. Keep each project's social preview at 1200 × 630 pixels.
- When adding a page, update the index, next-project links, canonical URL and `sitemap.xml`. Test navigation on a small screen and with the keyboard. Check that images and demo links still work with JavaScript disabled.

DM Sans and IBM Plex Mono are bundled under the SIL Open Font License. See [DM Sans](assets/fonts/dm-sans-OFL.txt) and [IBM Plex Mono](assets/fonts/ibm-plex-mono-OFL.txt).
