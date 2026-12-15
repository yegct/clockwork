# t008b changes: anchor, pallets and crutch

- `src/escapement.js`: added the anchor on a horizontal (z) arbor 0.48 above
  the escape-wheel centre: a crescent band following the wheel's rim plus two
  pallet arms whose locking faces are arcs centred on the anchor arbor
  (±11° wide, sunk 0.008 below the tip circle), so rocking slides the tooth
  tips along the faces (deadbeat idealisation) instead of penetrating. Hub,
  arbor, crank web + pin, and a static cock bar standing off the escape arbor
  in front of the wheel (z 0.063..0.088) carry the pallet arbor, like a real
  pallet cock. The anchor rocks as 0.15·sin(π·S), in phase with the pendulum
  (rest at the whole-second crossings, full throw at the half-seconds); a
  crutch rod is re-endpointed each frame between the crank pin and a pin on
  the pendulum rod 0.16 below its suspension. `anchorAngle` added to the
  `escapement()` state. t008a's beat function and tip phase are untouched, so
  the pallets drop onto teeth already phased (entry tip at 60°, exit at
  120°); the anchor layers at the wheel's z, forward of the motion wheel.
- `src/pendulum.js`: exported `PIVOT` so the crutch can hang its pin on the
  rod (was module-private).
- `src/main.js`: `escapement()` doc comment now lists `anchorAngle`.

Screenshots: the kept `anchor-rock` view probes the rock (rest 0 at whole
seconds, ±0.15 at the half-second, opposite throw half a period later,
in-phase with the pendulum, t008a's beat math unchanged to 1e-12). The kept
`pallet-close` view shows the dark-steel anchor close up: band and both
pallet arms down in the tooth zone at full throw, cock on the escape arbor,
crutch running to the pendulum pin. Regressions: t008a's escape-close still
shows the lit toothed wheel under the thin cock bar; t007's pendulum-low
shows the crutch entering from above with the bob untouched.
`harness check` and `harness check --all`: RESULT: PASS.