# t005 plan
- New `src/gears.js`: parametric gear/pinion profile generator (THREE.Shape
  loop, tooth on angle 0, holes, extruded), shared module, train phase
  solver. First mesh pair on the existing arbors: 80T great wheel (drum) ×
  10T pinion (minute), brass on darkened steel, exact 8:1 opposite;
  `gears()` / `meshReport()` exposed per approach.md §2.
- Checks assume the arbors stay put ("on the existing arbors"): close-ups
  aim at the pitch point on the centre-distance line, plus one wide view.
  Risks: at current spacing the great wheel's pitch radius ≈1.08 — bigger
  than the backplate, composed clear of cord/bridges/dial; the phase solver
  is the highest-risk piece (approach.md §11). No t004 view retired: new
  brass only adds light where its measures compare against black ground.
- Result: teeth interleave at S0, +600 s, +840 s; ratio exactly −8 at every
  interval; worstMisalignment ≈ 0.