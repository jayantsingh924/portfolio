# portfolio

Personal portfolio site — Jayant Singh, AI Product Engineer & Backend Lead.

**Live:** https://jayantsingh924.github.io/portfolio/

Static HTML/CSS/JS. No build step, no dependencies, no framework.

## Run it locally

Just open `index.html` in a browser. That's it.

For a local server (nicer for testing):

```bash
python -m http.server 8000
# → http://localhost:8000
```

## Structure

```
index.html                    all content lives here
css/style.css                 all styling + both themes
js/main.js                    theme, typewriter, constellation, tilt, spy, counters
assets/Jayant_Singh_CV.pdf    the downloadable CV
.github/workflows/            auto-deploy to GitHub Pages on push to main
```

## Updating the CV

Replace `assets/Jayant_Singh_CV.pdf` with your new file, keeping the **exact same
filename**. Three links point at it (nav button, hero button, contact banner) and
they'll all pick it up with no code change.

If the file size changes a lot, update the "152 KB" text in the contact banner.

## What's animated

| Effect              | Where            | Notes                                     |
|---------------------|------------------|-------------------------------------------|
| Particle network    | Hero canvas      | Pauses offscreen + on hidden tab          |
| Aurora blobs        | Hero, Contact    | Pure CSS drift                            |
| Orbital rings       | Hero avatar      | Conic gradients + orbiting dots           |
| Typewriter          | Hero role        | Edit `ROLES` in `js/main.js`              |
| Count-up stats      | Hero             | Fires on scroll into view                 |
| 3D tilt + sheen     | Project cards    | Pointer-tracked, desktop only             |
| Cursor glow         | Whole page       | Desktop only                              |
| Tech marquee        | Below hero       | Infinite CSS scroll                       |
| Scroll progress     | Top bar          | Gradient fill                             |

All of it is disabled automatically under `prefers-reduced-motion`.

## Performance notes (please read before "improving" this)

Measured at **60 fps desktop / 58 fps mobile** during a full-page scroll.
Two findings the hard way, both worth not undoing:

1. **The aurora blobs must not use `filter: blur()`.** Animating `transform` on a
   blurred element re-rasterizes the blur every frame. Measured 20 fps with
   `blur(90px)` vs 60 fps without, with no visible difference — the
   radial-gradients already supply the softness.

2. **`content-visibility: auto` was tried and removed.** It made offscreen
   sections render lazily, so their height changed mid-flight during smooth
   scrolling and nav anchors overshot by ~1500px.

Other deliberate choices: the particle link pass is O(n²) so the count is capped
(70 desktop / 34 mobile) and compares squared distances; the canvas stops
rendering when scrolled past or the tab is hidden; scroll work is coalesced to
one paint per frame; DPR is capped at 2.

## Editing content

Everything is plain HTML in `index.html`, organized by section:

| Section    | Find this in index.html   |
|------------|---------------------------|
| Hero       | `<section class="hero">`  |
| About      | `id="about"`              |
| Skills     | `id="skills"`             |
| Experience | `id="experience"`         |
| Projects   | `id="projects"`           |
| Education  | `id="education"`          |
| Contact    | `id="contact"`            |

To change colors, edit the hue variables at the top of `css/style.css`
(`--indigo`, `--blue`, `--cyan`, `--pink`, `--violet`, `--amber`, `--emerald`).
The main gradient is `--brand-grad`. Dark and light palettes live in the
`[data-theme="dark"]` and `[data-theme="light"]` blocks right below.

Each card picks up its own color from an inline `style="--c:#..."` on the element.

## Deploying

Already set up. Every push to `main` redeploys automatically via
`.github/workflows/deploy.yml`:

```bash
git add .
git commit -m "Your message"
git push
```

Live at https://jayantsingh924.github.io/portfolio/ about a minute later.

### Custom domain (optional)

Want `jayantsingh.in` instead of the github.io subpath?

1. Add a `CNAME` file at the repo root containing just your domain.
2. Point your DNS at GitHub Pages (an `ALIAS`/`A` record for the apex, or a
   `CNAME` record for `www` → `jayantsingh924.github.io`).
3. Set the domain under **Settings → Pages → Custom domain**.
4. Update `og:url` in `index.html` to the new address.

## TODO before going live

- [x] ~~LinkedIn / GitHub / Instagram links~~ — done
- [x] ~~CV download~~ — done (nav, hero, contact banner)
- [ ] Refine the project descriptions — they're drafted from the CV
- [ ] Consider adding a photo and an OG preview image to `assets/`

## Heads up: the CV is public

`assets/Jayant_Singh_CV.pdf` includes your **phone number** (+91 7709110761) and
home city. Anyone — including scrapers — can download it once the site is live.
That's a normal trade-off for a job hunt, but if you'd rather not publish the
number, edit the PDF before deploying. The site itself never displays it.
