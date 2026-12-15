# t005 changes

- New `src/gears.js`: parametric gear/pinion profile generator (THREE.Shape
  point loop — root arc, flanks, tip, one tooth centred on local angle 0;
  straight-flank trapezoid teeth, addendum m / dedendum 1.25 m, ~0.44p tooth
  at the pitch circle for slight backlash), centre bore, round lightening
  holes and open crossings as Shape holes, bevelled ExtrudeGeometry (chamfer
  far below half the tip land). Shared module `m`: pitch radius m·N/2, mesh
  centre distance m·(N1+N2)/2. Train phase solver: with the circular pitch
  shared, rA(θA−φAB) + rB(θB−φBA) ≡ πm/2 (mod πm) once is true at all instants;
  `solveDrivenAngle` picks the driven wheel's θ0, `meshError` reports the
  alignment error in tooth-pitch fractions.
- First real meshing pair on the existing arbors: 80-tooth great wheel on the
  drum arbor × 10-leaf pinion on the minute arbor, brass on the darkened
  steel arbors. m = centreDist/45 ≈ 0.0271 makes the centre distance exact;
  rates +1/8 and −1 rev/h — opposite directions at exactly 8:1, the pinion
  clockwise like the minute hand on the same arbor. Angles are θ0 + ω·(S−S0)
  in float64. The wheel is spoked (5 open crossings) phased so the upper-right
  pillar, which stands inside the wheel's disc, sits in an open crossing.
- `movement.js` builds the train in the plane z −0.052..−0.028, clear of
  backplate, drum, cord, chapter ring and hand tubes; `main.js` drives
  `train.update(S)` from the single clock and exposes `__demo.gears()` and
  `__demo.meshReport()` per approach.md §2.
- Screenshots: the close-ups show the great wheel's teeth interleaving the
  pinion's leaves at the pitch point (inside the chapter ring's opening) at
  S0 and after 1080 s of stepping, no overlap; the wide view shows the spoked
  wheel filling the space between the arbors with the cord in front of it and
  its gear-shaped shadow on the backplate; the default view keeps its
  character with the great wheel now filling the upper right behind the ring.
- Checks: all three views pass — ratio probes read exactly 0 over 600/840/1080 s,
  misalignment 0, mesh-region texture 1.6–1.9 (≥1.5); plain check and
  `harness check --all` PASS; frame time 0.55 ms at 1920x1200.