# Runway loop

A fashion site where models walk a runway on an endless loop. Plain HTML, CSS and JavaScript, no build step.

## Run it
Open `index.html` in a browser, or run `python3 -m http.server` and visit http://localhost:8000.

## Put it online (GitHub Pages)
1. Push this folder to a GitHub repo.
2. Repo **Settings > Pages**, set the source to your main branch, root folder.
3. Your site goes live at `https://<username>.github.io/<repo>/`.

## Use your own models
1. Export each model as a **transparent PNG or WebP**, full length, with the feet touching the bottom edge of the image and every image the same height.
2. Drop them in `assets/models/`.
3. Edit the `MODELS` list at the top of `script.js` (name, detail, price, `src`).

The six SVG figures in `assets/models/` are placeholders. Delete them once you add real images.

## Real walk cycle (optional)
Give a model a `frames` array instead of `src`, and the script flips through the frames while the model moves:

```js
{ name: "Look 07", detail: "...", price: "£900",
  frames: ["assets/walk/07-01.png", "assets/walk/07-02.png", "assets/walk/07-03.png", "assets/walk/07-04.png"] }
```

Make frames from a walking video with background removed:
`ffmpeg -i walk.mp4 -vf fps=8 frame-%02d.png`

## Settings
Top of `script.js`: `SPEED` (travel speed), `STEP_HZ` (bounce and sway rate), `FRAME_FPS`, `MIN_SCALE`.

Hover the runway or press Space to pause. Reduced-motion users get a still runway.

Use only images you have the rights to.
