# t009 replan

t009 was accepted on attempt 1; no owner notes, no skipped tasks. The pending
plan is unchanged: t010 (preset viewpoints) and t011 (sound) still belong in
the design, and neither adds geometry, so t009's boot-time shadow-camera fit
stays valid for them (noted in the attempt log).

Changes made:

- `worklist.md`: unchanged.
- `approach.md`: brought the shared memory in line with what t009 built —
  documented `__demo.lighting()`, corrected the backplate albedo (0x303034,
  the 0x141416 plan value hid the gear shadows) and the key/hemisphere light
  values (key 4.6 at (3.5, 4.6, 3.0), hemi 0.3) and the per-mesh runtime
  shadow-camera fit, so a later task does not revert them.
- `LESSONS.md`: unchanged; all seven entries are still-true platform facts.
- `questions.md`: does not exist; nothing to mark answered.