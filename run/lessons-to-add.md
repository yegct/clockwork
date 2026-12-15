# Lessons to add to the machine profile

The model marked these lessons `(machine)` in `LESSONS.md`: facts about this
machine, its driver or the pinned three.js version. Check each one; paste
those that hold into the machine profile,
`machines/framework13-strix-point.md`, under the section that fits, and
leave out the others (see "Promoting machine facts" in the harness README).

- LatheGeometry winds by profile order: points bottom-to-top (increasing y)
  give outward normals; top-to-bottom renders inside-out.
- Without `scene.environment` high-metalness MeshStandardMaterial reads
  near-black; metalness ~0.55–0.6 makes brass read warm in a lights-only
  scene.
- Harness-synthesised clicks carry user activation in headless Chromium: an
  AudioContext created inside one reaches "running".
