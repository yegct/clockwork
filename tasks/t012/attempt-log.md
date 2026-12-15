# t012 attempt log (attempt 1)

- Read task/plan/checks. Scene extents from source: great-wheel tip circle
  centre (0.71, 1.32) tip radius ≈1.11 → top y ≈2.43; bob/rating-nut bottom
  ≈−1.5; escape wheel left x ≈−1.19; third wheel right x ≈1.44. The fit is
  vertical (fov 45 fixed), so one distance serves 16:9 and 16:10.
- Baseline `harness check --view reframed-default` on the old pose
  (pos 2.4,1.34,3.9 / target 0,0.26,0, distance 4.70): distance probe fails
  (<5.0), top band fails (wheel cropped), everything else already ok.
  Screenshot confirms: wheel top cropped flat, mass right of centre, left
  third empty.
- First guess (no iteration needed): keep the same three-quarter view
  direction (unit (0.51,0.23,0.83)), pull back to distance ≈6.6 and move the
  target to the content's visual centre: DEFAULT_POS [3.67,1.97,5.48],
  DEFAULT_TARGET [0.3,0.45,0] in src/camera.js. Orbit limits (1.2..10) still
  bracket the new distance, untouched.
- `harness check --view reframed-default`: all measures pass first try
  (distance 6.61; top band mean rgb(3,3,4); side bands 52/55 below centre;
  bottom-centre 26/29 above corner). Screenshots at 16:9 and 16:10 show the
  complete great wheel with clear black space above, mass centred (~0.5),
  bob and weight fully in frame.
- `harness check`: PASS. `harness check --all`: PASS (all 23 regression
  views; the retired t004 measures are skipped as planned). Looked at
  reframed-default(-wide), t002-default, t009-mood-default, t003-orbit-drag
  screenshots: dial still centre-ish for t002/t009 regions, orbit-drag keeps
  the dial in its wide region, mood brass region stays warm.
- No other files changed; no LESSONS/questions updates needed (no new
  platform facts; the vertical-fit reasoning is project knowledge and lives
  in plan.md/changes.md).