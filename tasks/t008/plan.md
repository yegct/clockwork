# t008 plan: anchor escapement, beat-locked escape wheel
- gears.js: 30T escape wheel (hook teeth) + 10T pinion on the existing escape
  arbor, pinion in the fourth wheel's plane (z −0.139), completing the 120:1
  train. The wheel's angle comes from the beat function, not a continuous
  rate: keep the fourth↔escape pair OUT of meshReport (a pallet-locked wheel
  cannot track a continuously turning driver; t006's ≤0.02 probe must pass).
- escapement.js: wheel mesh; anchor (shaft above the wheel, two pallets
  straddling the teeth, θa = ka·sin(π·S), ka ≈ 0.15); crutch rod re-endpointed
  each frame between a crank pin on the anchor arbor and a pin on the pendulum
  rod. Wheel: θe = θ0 + (2π/30)·(beats + smoothstep over [b, b+0.2]); phase the
  lock so a tooth tip rests on a pallet face.
- __demo.escapement() → {wheelAngle, teeth, beats, locked, beatProgress,
  anchorAngle}: the locked checks probe anchorAngle for the rocking — expose it.
- Risk: the wheel (r ≈ 0.43) overhangs the backplate at t006's 175° arbor angle;
  keep the arbor where t006 placed it (the locked close view is framed for it;
  moving it is a dispute). Result: one tooth per whole second, locked between
  beats, anchor rocking in phase with the pendulum, pallets engaging in close view.