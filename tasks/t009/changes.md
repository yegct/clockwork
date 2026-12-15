# t009 changes: lighting, shadows, vignette and mood

What changed (src/ only):

- `main.js`: RoomEnvironment through a PMREM as `scene.environment` at
  `environmentIntensity` 0.45, so the metals carry real metalness and the
  brass reads warm instead of black; ACESFilmic tone mapping at exposure
  1.05; the key light's shadow camera is now fitted tightly to the clock at
  boot (`fitShadowCamera`: each mesh's world bounding-box corners projected
  into the light's view space, ortho bounds + near/far from their union,
  ~2.3 x 4.2 instead of the old 8 x 8 box, so the 2048^2 PCF map keeps its
  texel density and the plate shadows read crisp); key raised 3.8 -> 4.6 and
  hemisphere fill 0.6 -> 0.3 so the plate's lit/shadowed contrast shows
  (metals take nothing from the fill, brass warmth is untouched); new
  `window.__demo.lighting()` exposing shadow type/map size, tone mapping,
  exposure, environment intensity, background, caster/receiver counts, the
  fitted shadow bounds and the vignette overlay's state.
- `materials.js`: brass 0.85/0.35, polished brass 1.0/0.12, steel 0.9/0.45
  metalness now that an environment exists; backplate lifted 0x141416 ->
  0x303034 — at the old albedo the lit plate and its gear shadows differed
  by a few levels and the shadows could not be seen at all.
- `index.html`: `#vignette` — fixed DOM overlay above the canvas,
  radial-gradient transparent centre to 55% black corners,
  `pointer-events: none`.

What the screenshots should show: `mood-default` — warm brass wheels and
polished weight/bob on a near-black background, nothing blown out, corners
vignetted to black, 0.79 ms frames at 1920x1200; `plate-shadow-close` —
close on the train where the backplate's gear-tooth and rim shadows read
through the wheel crossings and across its corner, shadowed plate areas
measuring 32 levels below the lit areas. All 17 regression views pass
(`harness check --all`), frame times ~0.8 ms.