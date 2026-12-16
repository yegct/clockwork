# t015 attempt 1 log

## Reading the locked checks (analysis, before building)

- Probes are all ratios of the drop path, so they pass for any drop extent
  D >= 0.225 (probe 1: (4/60)D >= 0.015); the lift-clock probe wants
  (58/60)D >= 0.05. Only the *regions* care about where the weight lands on
  screen: weight-low wants the weight body inside x 0.45..0.6, y 0.82..0.97
  at the bottom of the path, brighter than the corner by 6.
- Screen map of the default view (from the draft shot, 1280x720): the weight
  column (x 0.844, z 0.1) reads world y -0.22 -> screen 0.61, -0.75 -> 0.72
  (slope ~0.2 screen per world unit, decaying with depth). So at the path
  bottom the weight must reach roughly world -1.07..-1.60 to fill that region.
- Constraints that bound D from above: t011 sound-unlock measures a bottom
  band y 0.88..1.0 with meanMax 220 at load (a clipped brass highlight of the
  weight there would fail it) -> keep the load-position weight bottom above
  screen ~0.88; t012 kept region ends at y 0.92; t009's probe caps the
  shadow camera's light-space extents at 4.5 per axis, so the path must stay
  inside the existing fitted bounds (boot union + 0.1 margin), not expand it.
  First guess: path top = current -0.22, D = 0.75 (load bottom ~ -1.44,
  path bottom ~ -1.50; boot weight bbox bottom -1.44, nut -1.51 already in
  the union, margin 0.1 covers -1.50).
- t004 weight-still "never changes" probe is retired by tasks/t015/retire.json
  (already written by the planner); its region (y 0.80..0.99) still must pass:
  at load the weight now hangs lower, which only helps it.
- Plan: movement.js gets weightYAt(t) (pure), per-frame cord re-endpointing,
  update(t) called from main's updateScene; fitShadowCamera gets a path box
  override for the weight mesh so the fitted shadow camera covers the whole
  travel without growing the bounds.

## Build 1

- Implemented weightYAt with D = 0.75, top -0.22, lift 30 s, drop 3600 s,
  load 55/60. Cord re-endpointed each frame via a unit cylinder scaled in y.
- fitShadowCamera gained a pathBox override so the boot-time fit covers the
  whole travel without growing the bounds (t009's <= 4.5 per-axis probe
  still passes; the vertical light-space extent only grows ~0.3).
- First measurement: every probe and region passed, but weight-low's
  "hangs low" region was at brightness 9.4 vs want 9 — 0.4 margin. The
  annotated shot showed the weight at the path bottom at screen y
  0.755..0.83, only grazing the region's top edge (region 0.82..0.97).
  Measured screen map of the weight column: ~0.174 screen per world unit
  down there (0.209 higher up).

## Build 2 / 3 (tuning D)

- D = 1.24 rejected before building: it would clip the weight-close view at
  the frame bottom and push the load-position weight into t011's bottom UI
  band (y 0.88..1.0, meanMax 220). D = 1.1 chosen instead: load and path
  bottom differ by only (5/60)D in world, so both land low, but the load
  weight bottom stays at screen ~0.878, just clear of the band, and the
  path bottom (~0.80..0.895) fills the region from its top edge down.
- Re-measured: weight-low region brightness 12.2 (want 9+) — margin 3.2,
  deterministic render so stable. t011 band unchanged (6.9, ok). t012
  "weight and bob hang low" regions brighter (29.9 / 32.5). t009
  plate-shadow-close and its fitted-bounds probe ok.
- `harness check` RESULT: PASS; `harness check --all` RESULT: PASS with all
  34 views (5 task + 29 regression) and zero failed measures.
- Screenshots confirm: bottom-of-path weight hangs in the lower frame with
  the cord attached drum-to-neck (weight-low, weight-close); top-of-path
  weight back at the old rest height (weight-high); cycle repeats
  (weight-cycle final frame near the top with cord attached).

## Notes for later

- The drop extent (WEIGHT_DROP = 1.1) is what places the weight in t015's
  kept regions; changing it moves the weight out of weight-low's region
  (needs the body inside y 0.82..0.97 at the path bottom) and into t011's
  UI band (load-position weight bottom must stay above screen ~0.88).
- approach.md still describes the weight as fixed height (§2, §6, §10.7);
  this file is not editable from implement sessions — the task text and
  t015's checks supersede it.