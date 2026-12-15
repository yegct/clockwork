# Lessons

Facts about the platform learnt during this run, for future tasks.

- (harness) A single `{"step": s}` action in checks.json must satisfy
  0 < s <= 120; a larger simulation advance must be split over several step
  actions (the totals are what the probes see).
- (machine) LatheGeometry winds its surface by profile order: points bottom
  to top (increasing y) give outward normals; a top-to-bottom profile
  renders inside-out (dark hollow with a bright rim).
- (three.js) `ExtrudeGeometry`'s bevel adds material *outside* the given
  `depth`: with bevelEnabled the solid spans z −bevelThickness ..
  depth + bevelThickness; centring with translate(0, 0, −depth/2) still works.
- (machine) Without `scene.environment`, a high-metalness
  MeshStandardMaterial shows only a small direct-light specular and reads
  near-black; metalness ~0.55–0.6 is what makes brass read warm in a
  lights-only scene.
- (harness) A checks.json view accepts at most 12 probes; longer state
  sequences must be split over several views (or measured in one js action).
- (harness) A task's retire.json is applied only when that task's checks
  are locked; a retirement written after the lock (e.g. from a later
  dispute ruling) has no effect until a re-lock.
- (harness) A background `harness check` launched with an explicit timeout
  parameter was SIGTERM'd after ~1 s and emptied the previous run's shots
  dir; relaunching it in the background without a timeout parameter works.