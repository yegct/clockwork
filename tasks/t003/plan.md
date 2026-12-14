# t003 plan — Orbit camera and viewpoint URL parameters

- Replace the fixed camera with OrbitControls: no damping, sensible
  min/max distance and polar-angle limits, `controls.target` set after
  construction, `update()` every frame. Add URL `cam=free` with `pos=` /
  `target=` to place the camera exactly; compose a default view that
  frames the ring and hands. Expose `__demo.camera()` returning a fresh
  plain object `{x, y, z, tx, ty, tz}`.
- The default view must keep the dial centred and drawn: t002's kept
  `default` view measures exactly that and this task must not break it,
  so nothing is retired.
- Compose the default a couple of world units from the target so one
  wheel-zoom step visibly changes the distance (the zoom check needs it).
- Risk: OrbitControls clamping could fight an exact `cam=free` pose — the
  checked free pose sits well inside sensible limits; left-drag must rotate
  without panning (target fixed).
- Checks: `default` (camera probes + dial region), `orbit-drag` (position
  moves, target fixed, distance kept), `wheel-zoom` (distance changes),
  `cam-free` (exact pose reproduced). `orbit-drag` and `cam-free` are kept.