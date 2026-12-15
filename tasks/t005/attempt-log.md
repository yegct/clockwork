# t005 attempt log

## Setup analysis (before building)

- Checks keep the arbors where t004 put them: the close-up target (0.08, 0.44, 0)
  is exactly the pitch point on the drum(minute) centre line at the current
  spacing (dist = sqrt(0.71^2+0.99^2) = 1.21828). So shared module
  m = 2*dist/(80+10) = dist/45 ≈ 0.02707; great wheel pitch r = 40m ≈ 1.083
  (tip ≈ 1.11), pinion pitch r = 5m ≈ 0.135.
- Z-plane chosen for the pair: back face z = -0.052, wheel depth 0.022, pinion
  depth 0.026. Verified against every t004 part: clear of backplate (-0.11),
  train bridge (-0.11..-0.08), minute boss (front -0.055), drum body
  (-0.07..0.03: wheel web inside it is hidden, web emerges outside r=0.118),
  drum flanges (-0.07..-0.058 / 0.018..0.03), cord wrap torus (back -0.028)
  and cord (back -0.0275), chapter ring (back -0.015), hand tubes (from 0.015).
  Only the (0.62, 0.95) pillar crosses the wheel plane (r=0.381 from wheel
  centre); pillar stands in front of the wheel from the front-facing check
  cameras, so the crossing is hidden in every kept view.
- Directions: minute hand is on the minute arbor and turns clockwise
  (-2πS/3600), so the pinion gets -1 rev/h and the great wheel +1/8 rev/h
  (opposite, exact 8:1). The cord is static by design (weight fixed), so its
  tangent side does not constrain the drum's sign.
- Phase solver: invariant rA(θA-φAB) + rB(θB-φBA) ≡ πm/2 (mod πm); derivative
  zero because rBωB = -rAωA. θ0(great)=0, θ0(pinion) solved, mod its pitch.
- Profile: straight-flank trapezoid teeth, tip half-width 0.14p, root half-width
  0.32p (tooth ≈0.44p thick at pitch vs gap 0.56p → small backlash, tips clear
  the mate's root flanks with ~0.06p margin). Great wheel: solid web + centre
  bore + 5 lightening holes (r 0.16 at r 0.56); pinion: bore only.

## Build log

1. First build (solid web, no bevel): all probes exact (ratio Δ = 0,
   misalignment 0), but the mesh regions measured texture 1.23 / 1.32 vs the
   locked 1.5 — the flat brass web face and the soft wheel shadow on the
   backplate drag the mean neighbouring-pixel difference down.
2. Replaced the solid web with 5 open crossings (sector holes, hub 0.15 → rim
   inner 0.92, 0.30 rad spokes), phase set so the (0.62, 0.95) pillar (which
   stands inside the wheel's disc) sits in an open crossing at S0: texture
   1.39 / 1.41 — better, still short.
3. Added a 0.0012 bevel to both gears' extrusions (far below half the tip
   land ≈0.012, so no self-intersection at tips): every tooth, leaf and hole
   edge gains a chamfer that catches the key light. Texture 1.73 / 1.63 and
   1.94 in the wide view: PASS. Full check and `--all`: PASS, frame time
   0.55 ms at 1920x1200.
4. Screenshots checked: close-ups show the 80T rim's teeth interleaving the
   10-leaf pinion at the pitch point (inside the chapter ring's opening);
   wide view shows the spoked wheel, cord in front of it, pillar standing in
   an open crossing, gear-shaped shadow on the backplate; default view
   unchanged in character (the big wheel now fills the upper right).

Useful scratch facts: none needed beyond the source itself; the phase solver
is `solveDrivenAngle`/`meshError` in src/gears.js and reports 0 error at any
stepped time (float64, exact integer ratio).