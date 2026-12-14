# t001 changes — minimal page and the test contract

New files: `src/index.html` (page template) and `src/main.js` (the whole
demo so far).

What changed:

- Boot a WebGLRenderer (antialias, shadow maps enabled, default sRGB output)
  with a near-black scene and a perspective camera on the placeholder.
- Lighting: one directional key light (casts shadows) plus a hemisphere
  fill, so surfaces read against the dark ground.
- Placeholder: a small brass cube standing on a dark round plate at the
  origin — the stand-in for the clock. It slowly turntable-rotates on
  simulation time, so `step()` has an observable effect.
- Full test contract on `window.__demo`: `ready` after the first frame, a
  `frame` counter, and `step(seconds)` that advances simulation time and
  updates the scene immediately. Under `harness=1` simulated time moves
  only through `step()`; the render loop keeps drawing every frame.
  Without the parameter the demo runs in real time.
- Resize handling; no URL parameters yet (they arrive with the camera work).

What the screenshots show:

- `default`: a dark page with a lit brass cube centred on a dark plate,
  standing out from the near-black background; the cube's shadow falls on
  the plate. Frame time 0.38 ms median at 1920x1200.
- `step-turntable`: after `step(10)` the cube has turned roughly 200°
  (orientation and shadow clearly different) and is still drawn.
- `idle-frozen`: with no `step()` calls under the harness the turntable
  angle does not move during a 700 ms wait, while frames keep rendering.

`harness check` and `harness check --all` both end in RESULT: PASS.