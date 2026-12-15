# t012 plan: reframe the default Movement view

What changes: only the Movement preset's pose (`DEFAULT_POS` / `DEFAULT_TARGET`
in `src/camera.js`, which also feed `PRESETS.movement`, the initial camera,
Digit1 and the double-click reset). Pull the camera back and re-aim so the
whole great wheel / drive drum sits inside the frame with clear space above
it, the movement roughly horizontally centred, and the bob and weight fully
in frame, at both 16:9 and 16:10. Orbit zoom limits stay consistent with the
new distance (max distance must not clamp it). Escapement / Dial / Pendulum
poses untouched; no geometry, lighting or UI changes.

Result: the default screenshot shows the complete movement centred with a
black margin above the great wheel instead of a cropped top row and an empty
left third.

Risk: the fit is vertical (fov is fixed), so one distance works at both
aspects; pulling back also lifts the bob and weight in frame, which moves
them out of the bottom band two earlier t004 measures pin — those measures
are retired in `retire.json`, the rest of the default-view measures (centre
regions, corner vignettes, probes) still hold because the movement stays
centred.