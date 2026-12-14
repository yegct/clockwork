# t003 attempt log — attempt 1

- Read AGENTS.md, approach.md, LESSONS.md, machine profile, plan.md,
  checks.json, t002's checks (its kept `default` view measures the same
  centre region this task's `default` view does — the default pose must not
  move) and DESIGN.md.
- Checked r187 OrbitControls source: constructor connects + calls
  `update()` (set `target` after construction, then `update()`); wheel
  `deltaY=-240` → `_dollyIn(0.95^(1.0·|−240·0.01|))` → distance × ≈0.884,
  applied immediately inside `update()`; left drag = ROTATE by default;
  `enableDamping` defaults false.
- Plan: new `src/camera.js` (controls + limits + URL pose + default pose);
  main.js creates controls after renderer, `controls.update()` each frame,
  `__demo.camera()` added. Keep the t002 default pose (1.6, 1.0, 2.6) aimed
  at (0, 0.33, 0) so t002's kept view is untouched.
- Implemented in one pass; first `harness check --view default,orbit-drag,
  wheel-zoom,cam-free` passed every measure (drag moved the camera 1.68 with
  target/distance fixed; wheel deltaY −240 changed distance 0.362, matching
  0.95^2.4; cam=free pose error 0). Full `harness check` and `harness check
  --all`: RESULT: PASS. Screenshots confirm: default identical in content to
  t002's, orbit/zoom/free poses all show the dial centred and drawn.
- No disputes, no retirements, nothing new for LESSONS.md (the task went
  exactly as the r187 source and machine profile predicted).