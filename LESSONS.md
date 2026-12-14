# Lessons

Facts about the platform learnt during this run, for future tasks.

- (harness) A single `{"step": s}` action in checks.json must satisfy
  0 < s <= 120; a larger simulation advance must be split over several step
  actions (the totals are what the probes see).
- (machine) LatheGeometry winds its surface by profile order: points bottom
  to top (increasing y) give outward normals; a top-to-bottom profile
  renders inside-out (dark hollow with a bright rim).
- (machine) Without `scene.environment`, a high-metalness
  MeshStandardMaterial shows only a small direct-light specular and reads
  near-black; metalness ~0.55–0.6 is what makes brass read warm in a
  lights-only scene.