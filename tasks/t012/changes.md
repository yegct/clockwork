# t012 changes: reframe the default Movement view

What changed: only `src/camera.js` — the Movement preset pose
(`DEFAULT_POS`/`DEFAULT_TARGET`, which feed the initial camera, `PRESETS.movement`,
Digit1 and the double-click reset). The camera keeps the same three-quarter
direction from the upper right but is pulled back from distance 4.7 to 6.6,
and the orbit target moves from the dial centre (0, 0.26, 0) to the movement's
visual centre (0.3, 0.45, 0). Orbit zoom limits (1.2..10) still bracket the new
distance and are unchanged; Escapement, Dial and Pendulum poses untouched; no
geometry, lighting or UI changes.

Why: the old pose cropped the great wheel's tip circle flat against the top
edge and left the movement right of centre with an empty left third. The fit
is vertical (fixed fov), so the one pulled-back distance fits the whole train
—from the great wheel's top (y ≈2.43) down to the pendulum bob and rating nut
(y ≈−1.5)—at both 16:9 and 16:10; centring the target on the content's visual
centre (between the dial and the great-wheel/third-wheel mass) centres the
composition horizontally.

What the screenshots should show (t012 views, both aspects): the complete
great wheel with a clear black margin above it (top 8% band is background),
the movement roughly horizontally centred with empty ground in the outer left
and right bands, and the cord, weight and pendulum bob fully in frame in the
lower centre. Regression views unchanged: default-view measures of t002/t009
still find the dial and warm brass at centre, t003's orbit-drag still keeps
the dial in frame; the two t004 bottom-band measures and one t004 top-band
measure are retired by this task's retire.json because the reframe moves the
drum and the weight out of those pinned bands.