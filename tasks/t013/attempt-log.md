# t013 attempt log

## Attempt 1

- Read task, plan, checks, approach.md, LESSONS.md, machine profile,
  src/dial.js, src/materials.js, src/main.js, src/camera.js.
- Plan: add `silver` (MeshStandardMaterial, cool bright color, metalness 1,
  low roughness) to materials.js; use it for hour hand, minute hand and the
  centre cap in dial.js (was local grey `handSteel` 0x9ba1ab, metalness 0.5);
  add `window.__demo.materials()` hook in main.js returning
  {hands, brass, tube} with sRGB 8-bit color channels via Color.getHex().
- First version written; running `harness check --view silver-dial,silver-close`.
- First run (silver 0xe0e4ea, metalness 1.0, roughness 0.2): both views PASS
  on the first try. Probes: hands-vs-brass +63.6, coolness +10, brass warmth
  126, hands-vs-tube +157.7. Regions ok with wide margins (blade strip 81.8
  above the ring band, want 8).
- Looked at the shots: dial view blade is bright white-silver against the
  warm gold; close view (camera horizontal, blade mirrors the dark room wall
  behind it) the blade read mid-grey at roughness 0.2.
- Experiment: roughness 0.2 -> 0.3. Close-view blade strip mean brightness
  128.9 -> 140.7 (blade reads pale silver); dial view unchanged (216 -> 218).
  Kept 0.3: metalness 1.0 / roughness 0.3 is still more reflective than the
  old grey handSteel (0.5 / 0.32) and smoother than the brass (0.35).
- Running the full `harness check` (regressions included).
- Full check: RESULT: PASS (frame time 0.71 ms). Then `harness check --all`:
  PASS, 27 views, failures []. t010-dial-preset regression shot: same scene
  as its accepted screenshot, hands silver, brass/ring/marks unchanged.
- Changed: src/materials.js (new `silver`), src/dial.js (hands + cap use it),
  src/main.js (`materials()` hook). No geometry, lighting or motion touched.
- LESSONS: added the per-viewpoint metal-reflection fact. Done; wrote
  changes.md.