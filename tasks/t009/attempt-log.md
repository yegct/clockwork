# t009 attempt log (attempt 1)

- Read plan, checks, current src. Existing: key light (3.5, 4.6, 3.0) int 3.8,
  2048² PCF map already on, shadow box ±4 (8×8 — too big for the ≤4.5 check);
  hemisphere 0.6; no environment, no tone mapping; brass metalness 0.55–0.6
  (lights-only workaround per LESSONS); no vignette.
- Plan: RoomEnvironment PMREM + environmentIntensity ~0.45; ACESFilmic +
  exposure ~1.05; runtime-fit shadow camera from Box3(scene) projected into
  the light's view space (scene reaches x −1.2..1.45, y −1.4..1.47 → expect
  ~2.5×3.7 light-space extent, inside the ≤4.5 check); brass metalness up to
  0.85/1.0; vignette div in index.html (fixed, z-index above canvas,
  pointer-events none, radial-gradient to 55% black corners); lighting() on
  __demo per plan.
- t010/t011 come after t009 but add no geometry, so the runtime fit is safe.
- First version written: main.js (RoomEnvironment PMREM @0.45, ACES @1.05,
  fitShadowCamera(key, scene) from Box3 projected into light space, margin
  0.1, lighting() API), materials.js (brass 0.85/0.35, polished 1.0/0.12,
  steel 0.9/0.45), index.html (#vignette fixed div, radial-gradient to 55%
  black corners, pointer-events none, z-index 2). Running the two views.
- Run 1: all probes/regions pass except "shadow camera fitted tightly" —
  my first fit projected the *global* AABB's 8 corners into light space; the
  scene's extremes live in different objects (great wheel top-right at
  y 2.43, train/bob below), so invented empty corners gave a 4.75 extent
  (> 4.5). Fix: project each mesh's own world-bbox corners (scratch/
  shadowfit.mjs verifies: 2.12 x 4.03 extent, +0.2 margin = 4.23 <= 4.5).
- Screenshots run 1: brass reads warm gold, corners near-black, frame time
  0.75 ms. plate-shadow-close shows the train close up; the plate's lit vs
  shadowed contrast is subtle (plate albedo 0x141416). Watching the full
  check for regressions from the global look change (ACES/env/metalness).
- Full check (run 2): RESULT: PASS, all 10 sampled regression views ok,
  frame 0.79 ms. Banked eb45d11a95. But the screenshots do not yet show
  "crisp gear-shaped shadows on the backplate": the plate is near-black and
  its lit vs shadowed sides differ by only a few levels (the cool hemisphere
  fill is the shadow side's only light; metals take none of it). Tuning
  round: key 3.8 -> 4.6, hemisphere 0.6 -> 0.3 (metals unaffected, so brass
  warmth stays; the plate's shadow side halves, contrast roughly doubles).
- Gray-plate diagnostic (0x808080, one run): shadows ARE rendered — tooth
  and rim shapes clear on the plate — but R2 failed (131 vs 111: the lit
  gray plate in R2 brighter than the brass in R1). Conclusion: plate albedo
  is the lever; 0x141416 hides the shadows (lit and shadowed plate both
  near black), 0x80 breaks the locked R2/R1 comparison. Settled on
  0x303034: R2 79.3 vs R1 111.4 (32 below, passes) and the tooth/rim
  shadows read through the wheel crossings and at the plate corner.
  Full check running to catch regressions from the plate lift.
- Full check (run 3) with key 4.6 / hemi 0.3 / plate 0x303034: RESULT:
  PASS, 10/10 sampled regressions ok, banked 686c02d3ab. Screenshots
  judged: default view warm brass on near-black with vignetted corners;
  plate-shadow-close shows the tooth/rim shadows on the plate. Running
  `harness check --all` as the final gate; changes.md written. Removed the
  scratch node_modules symlink before --all to confirm the build does not
  rely on it.
- `harness check --all`: RESULT: PASS (all 17 regression views + both t009
  views), banked 2e71bba8a6. Attempt complete; changes.md written.