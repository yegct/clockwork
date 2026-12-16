# Lessons

Facts about the platform learnt during this run, for future tasks.

- (harness) A single `{"step": s}` action in checks.json must satisfy
  0 < s <= 120; split larger advances over several steps (probes see totals).
- (machine) LatheGeometry winds by profile order: points bottom-to-top
  (increasing y) give outward normals; top-to-bottom renders inside-out.
- (three.js) `ExtrudeGeometry`'s bevel adds material *outside* the given
  `depth`: with bevelEnabled the solid spans z −bevelThickness ..
  depth + bevelThickness; centring with translate(0, 0, −depth/2) still works.
- (machine) Without `scene.environment` high-metalness
  MeshStandardMaterial reads near-black; metalness ~0.55–0.6 makes brass
  read warm in a lights-only scene.
- (harness) A checks.json view accepts at most 12 probes; longer state
  sequences must be split over several views (or measured in one js action).
- (harness) A task's retire.json is applied only when that task's checks
  are locked; a retirement written after the lock (e.g. from a later
  dispute ruling) has no effect until a re-lock.
- (harness) A background `harness check` with an explicit timeout param was
  SIGTERM'd after ~1 s; launch background checks without a timeout.
- (machine) Harness-synthesised clicks carry user activation in headless
  Chromium: an AudioContext created inside one reaches "running".
- (harness) A probe's numeric bounds compare the returned value as-is: NaN
  fails min/max/equals, but a sentinel like -999 silently satisfies a max-only
  bound — guard a missing value with NaN, not a sentinel.
- (harness) `harness check --draft` saves a task's own view shots under
  `scratch/checks/<task>/draft/shots/<view>.png` without the `tNNN-` prefix;
  regression shots keep their prefix, and accepted views gain it.
- (three.js) A smooth metal face mirrors `scene.environment` along the view's
  reflection: a vertical blade seen square-on reflects what is behind the
  camera, so the same polished metal reads bright from one preset and grey
  from a horizontal close view. Judge metal brightness per viewpoint.