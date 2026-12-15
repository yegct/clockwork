# t008a changes: escape wheel and beat-locked wheel motion

- New `src/escape-wheel.js`: the 30-tooth hook-tooth outline generator
  (concave scooped back, tip land centred on the pitch angle, near-radial
  impulse face), extruded without bevel, sharing gears.js's loop→shape
  plumbing (new `shapeFromLoop` export; `gearShape` now delegates to it).
- New `src/escapement.js`: the escape wheel and its 10-leaf pinion on
  t006's escape arbor (exact 25-module centre distance from the fourth
  wheel, unchanged). The pinion sits at z −0.139, the fourth wheel's plane,
  meshing it and completing the 120:1 train; the wheel layers forward at
  z +0.045, in front of every wheel and behind the hands. The pinion's phase
  is solved tooth-into-gap against the fourth wheel by the existing solver;
  the wheel's tip phase is keyed to the entry-pallet angle (60°) so t008b's
  pallets drop in without re-phasing. The fourth↔escape pair is kept out of
  `gears()`/`meshReport()`: the wheel's angle is the beat function, not a
  continuous rate — at each whole-second crossing of S it unlocks and
  advances exactly one tooth space (2π/30) over 0.2 s with a smoothstep
  impulse, then locks until the next crossing. `__demo.escapement()`
  exposes `{wheelAngle, teeth, beats, locked, beatProgress}`.
- `src/movement.js`: the escape arbor stub now reaches forward (z +0.06) to
  carry the wheel; `src/main.js` wires the escapement into the update and
  the test contract.
- The anchor, pallets, crutch and lock phasing are deliberately not here:
  t008b's.
- Screenshots: `escape-close` shows the wheel as lit toothed brass with
  open crossings, region brighter than the empty corner by ~48; `beat-step`
  (default view) shows it mounted at the train's left end, ticking one tooth
  per beat; `t007-pendulum-low` now has the wheel's teeth in its top-left
  corner — the measure retired by t008a's retire.json, as ruled in
  tasks/t008/dispute-1.md. All train and pendulum regressions pass.