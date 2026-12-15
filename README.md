# Jeerun Wechapinan

[Engineering portfolio](https://jeerun.github.io/) · [Selected projects](https://jeerun.github.io/#work) · [Try a demo](https://jeerun.github.io/#tests) · [Experience](https://jeerun.github.io/#experience)

I study Integrated Engineering at the University of British Columbia. In 2024, I received a [UBC Entrance Award of CAD 25,000](https://jeerun.github.io/#education). This site collects my work in mechatronics, robotics, electronics and software.

## Selected work

| Project                                        | What to look for                                                                                          |
| ---------------------------------------------- | --------------------------------------------------------------------------------------------------------- |
| [LoadWise Rover](projects/loadwise-rover.html) | Explore the simulated carrier and compare two turns with the same raised load.                            |
| [ECG Replay Lab](projects/ecg-replay-lab.html) | Follow an 840 ms mismatch through synthetic signals and recorded QNX messages.                            |
| [Coora](projects/coora.html)                   | Follow the light path through a running display and see what changed over seven revisions.                |
| [Electric Cycle](projects/electric-cycle.html) | Rotate the chassis, switch canopy positions and compare the CAD reconstruction with our original drawing. |

## Run locally

Open `index.html` in a browser, or serve this directory locally with `python -m http.server 8000 --bind 127.0.0.1` and visit [localhost](http://127.0.0.1:8000/).

The pages use static HTML, CSS and JavaScript. No build or package installation is needed. GitHub Pages serves the files from the repository root.

## Put it to the test

- [LoadWise Rover](https://jeerun.github.io/#test-loadwise) lets you scrub a recorded Gazebo turn at half speed. Switching runs preserves the simulation time. The command and measured speed follow the selected frame. The result describes the full run. You can also [tour the factory](https://loadwiserover.com/?tour=1).
- [ECG Replay Lab](https://jeerun.github.io/#test-ecg) compares the clean and fault profiles at 6.720 seconds using synthetic samples. [Inspect the matching trace](https://ecg-replay-lab.pages.dev/?view=simulation&mode=faults&ms=6720&panel=trace) in the full demo.
- [Coora](https://jeerun.github.io/#test-coora) compares the CAD assembly, a printed prototype and a photograph of the projected readout. [Take the optics apart](https://jeerun.github.io/projects/coora.html#optics) to follow the light path.
- [Electric Cycle](https://jeerun.github.io/projects/electric-cycle.html#chassis) opens directly on the exposed chassis. Switch between the three views to compare the frame and body at the same angle.
- [Reflectance sensing](https://jeerun.github.io/projects/instrumentation.html#threshold) lets you adjust the threshold against two measured means. The comparison uses bench data. We calibrated the robot separately.

## Maintain the site

- Edit `index.html` for the introduction, project index, experience, education, skills and contact links. The individual case studies are in `projects/`.
- Shared styles are in `style.css`. Project layouts, galleries and the image viewer use `project.css`. The mobile menu, canopy playback, image viewer and copy button are in `script.js`.
- The homepage comparisons use `tests.css` and `tests.js`. Keep the tab IDs stable so links from each case study still work. Test the turn with reduced motion enabled and with the MP4 blocked. Both end states are available as stills.
- The 360° viewer on the home and Electric Cycle pages uses `orbit.js` and `orbit.css`. The three turntable clips load on demand. Each has 120 frames at 30 fps with the first view at 24 degrees and a 3-degree increment per frame.
- The optics and threshold controls use `study-tools.js` and `study-tools.css`. The optics sequence has 121 frames at 30 fps. Frames 0, 54 and 120 correspond to the three WebP views used with reduced motion or unavailable video. Test the threshold at 45, 46, 732 and 733 to cover both boundaries.
- Images, share previews, video and licensed web fonts are stored under `assets/`. Keep each project's social preview at 1200 × 630 pixels.
- When adding a page, update the index, next-project links, canonical URL and `sitemap.xml`. Test navigation on a small screen and with the keyboard. Check that images and demo links still work with JavaScript disabled.

## Credits

The [LoadWise recording](https://github.com/jeerun/loadwise-rover/tree/3648ef706d0427b4b35ed10ff8b911d20e5a4e76/results/replay-cameras/motion) uses recorded Gazebo poses rendered in Isaac Sim. The silent clip contains frames 52–102 of `QNX-Turn.mp4`, cropped to both fixed-camera views. Each frame represents 20 ms of simulation time. Commanded and observed speeds in `tests.js` come from the matching entries in `receipt.json`, rounded to cm/s. See the [LoadWise licence](assets/work/loadwise-LICENSE.txt).

The employer marks come from [ABOMIS](https://abomis.com/) and [Egis](https://www.egis-group.com/). The airport and railway illustrations are original artwork for this portfolio.

The Coora demonstration is an illustrative 3D reconstruction based on our team’s CAD and prototype photos. The lenses and light path show the arrangement schematically. The Electric Cycle renderings use dimensions estimated from the original team drawing. Both case studies retain the source views for comparison.

DM Sans and IBM Plex Mono are bundled under the SIL Open Font License. See [DM Sans](assets/fonts/dm-sans-OFL.txt) and [IBM Plex Mono](assets/fonts/ibm-plex-mono-OFL.txt).
