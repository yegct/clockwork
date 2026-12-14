# t001 plan — minimal page and the test contract

- New `src/index.html` (template, `<!-- HARNESS:BUNDLE -->`) and `src/main.js`:
  WebGLRenderer (antialias, shadow maps enabled), near-black scene, perspective
  camera at the origin, one directional key light + hemisphere fill, and a
  placeholder: a small brass cube on a dark plate, slowly turntable-rotating.
- Wire the rAF loop, resize, and the contract: `ready` after the first frame,
  a `frame` counter, `step(s)` advancing simulation time and updating the
  scene synchronously; under `harness=1` time moves only via `step()`,
  otherwise with real time. No URL parameters yet.
- Expose `window.__demo.placeholderAngle()` — the turntable angle in radians,
  unbounded (never wrapped) — so the locked checks can observe `step()`'s
  effect.
- Risk: high-metalness metal with no environment map reads near-black; light
  the scene so the cube clearly reads as lit brass (PMREM arrives later).
- Result: a dark page with a small lit brass cube on a dark plate at the
  centre, turning visibly when the simulation is stepped.