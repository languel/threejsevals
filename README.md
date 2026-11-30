# Giverny — Water, in motion

A procedural Three.js painting-world inspired by Monet's late Water Lilies panoramas. The pond, lily rafts, blossoms, willow curtains, Japanese footbridge, iris banks, poplar haze and sky are built from animated, palette-driven paint dabs; no image assets are used.

## Run locally

Serve this folder over HTTP (ES modules do not run reliably from `file://`):

```sh
python3 -m http.server 8080
```

Open `http://localhost:8080`. Three.js `0.180.0` is pinned in the import map in `index.html`.

## Controls

- The skiff begins in an overhead canvas view, then eases into its autonomous route.
- Move the pointer or press **H** to reveal the compact controls; **P** toggles photo mode.
- Scrub the light cycle, adjust drift speed, rendering quality, and brush size.
- **Rudder** enables A/D or arrow-key steering. **Flight** enables WASD/QE movement; drag to look.
- Presets: Canvas, Blossoms, Willow, Bridge, Sunset and Mist. Reset returns to the opening composition.

## Deploy

The GitHub Pages workflow in `.github/workflows/pages.yml` publishes the static site on pushes to any branch.
