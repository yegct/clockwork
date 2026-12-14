# t003 changes — orbit camera and viewpoint URL parameters

New `src/camera.js`: OrbitControls on the canvas — drag orbits, wheel zooms,
no damping (deterministic pose), pan disabled so the orbit target never
drifts, limits min/max distance 1.2–10 and polar angle ~7°–99° so the viewer
cannot get under the scene or inside it. `controls.target` is set after
construction and `update()` is called once per frame from the render loop.
The composed default view (kept from t002's framing: a three-quarter view
from (1.6, 1.0, 2.6) at the dial centre (0, 0.33, 0), ~3.1 units out so one
wheel step visibly changes distance) frames the ring and hands. URL
`cam=free&pos=x,y,z&target=x,y,z` places the camera exactly (missing parts
fall back to the default); the checked free pose sits well inside the limits,
so clamping never fights it.

`src/main.js`: fixed camera replaced by the controls; `window.__demo.camera()`
added, returning a fresh `{x, y, z, tx, ty, tz}`.

What the screenshots show:

- `default`: unchanged content — brass chapter ring with marks and hands,
  centred and clearly drawn (t002's kept view still passes identically).
- `orbit-drag`: after a small drag the camera has swung round the dial
  (position moved 1.68, target and distance untouched); ring still centred.
- `wheel-zoom`: one synthetic wheel event pulls the camera ~12% closer
  (distance change 0.36); ring still centred and drawn.
- `cam-free`: the requested pose (1.2, 0.8, 3.2) at target (0, 0.33, 0)
  reproduced exactly (probe error 0); dial drawn from that angle.