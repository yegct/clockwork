# t008 attempt log (attempt 1)

## Reading / plan (session start)

- Escape arbor (t006): ARBORS.escape ≈ (−0.7555, −0.4821), module m ≈ 0.02707,
  wheel tip radius 16m ≈ 0.4332. Fourth wheel at (−0.0813, −0.5411), z −0.139.
- Motion wheel (30T, r_tip 0.4332) sits at (−0.5296, 0.2174), z −0.05..−0.028 —
  its disc covers the space directly ABOVE the escape wheel centre in x/y
  (any "anchor above the wheel" arbor is inside its shadow). So:
  - escape wheel + anchor go BEHIND the motion wheel's plane: wheel z −0.095
    (band −0.106..−0.084; clears fourth wheel −0.15..−0.128, motion wheel
    −0.05..−0.028, lower pillar collar −0.078..−0.06 by 0.006).
  - anchor arbor extends forward to z ≈ 0.055 with the crank pin there; where
    it crosses the motion wheel's plane (r 0.239 from its centre) it reads as
    "in front" from any front view (front segment renders over the wheel face) —
    visually acceptable, no coplanar faces anywhere.
  - crutch rod runs from the crank (z 0.04) to the pendulum pin (z 0.1); it
    crosses the motion wheel's z band near its start but again reads as in front.
- Beat function (matches every locked probe): beats = floor(S) − floor(S0);
  u = smoothstep(clamp((S−floor(S))/0.2, 0, 1)); wheelAngle = θ0 + Δ(beats+u),
  Δ = 2π/30; locked = (S−floor(S)) ≥ 0.2; beatProgress = S−floor(S).
  At integer S (all check step totals): u = 0, beats integer → exact probes.
- θ0 = solveDrivenAngle(fourthWheel angle at S0, 40, 10, m, φ4→e) — pinion keyed
  to wheel. Escape pair deliberately NOT in MESHES/gears() (plan: locked wheel
  cannot track the continuously turning fourth wheel; t006 probes must pass).
- Lock phasing: hook-tooth tip phase φ = wrapPitch(60° − θ0, Δ) in the outline
  generator, so at every lock instant a tooth tip sits at 60° (entry pallet)
  and, span = 5Δ (integer), also at 120° (exit pallet). Pallet faces = arcs
  centred ON the anchor arbor (radius ρ1 = |A − P1|, ±6°): rocking then slides
  the tips along the faces with zero penetration (deadbeat idealisation);
  transient tip/arm overlap exists only mid-impulse (never in a locked shot).
- Anchor geometry: arbor A = C + (0, 0.62); pallet contact points P at tip
  circle 60°/120°; crescent band (annular sector about C, radii ra+0.014..
  ra+0.075, 42°..138°) + two arm sectors about A (ρ1..ρ1+0.038) that overlap
  the band's inner edge near their outer corners (connected union); stem +
  hub + crank web + crank pin; separate extrusions at slightly different depths
  (0.030/0.026/0.034/0.042) to avoid coplanar z-fighting.
- Crutch pin on pendulum rod: 0.16 below suspension PIVOT (0,−0.72,0.1);
  escapement computes its world pos each frame and re-endpoints the rod.
- Regression risk checked: all earlier kept measures are lower bounds
  (brighterThan/minTexture/meanMin) in centre/top/bottom regions the new
  geometry barely enters, and adding lit metal only helps them. t006 gears()
  probes unaffected (escape parts not added to PARTS).

## Progress

- (session start) wrote plan above; about to code gears.js escapeOutline +
  escapeWheelGeometry, escapement.js, pendulum.js export PIVOT, main.js wiring.
- First build (wheel+anchor at z −0.095, behind the motion wheel): ALL t008
  probes and both regions passed first try (beat math exact: w-w0 0.0486
  mid-impulse, 0 error at lock, anchor 0/0.15/−0.15). BUT the screenshot
  showed the anchor almost entirely hidden: the motion wheel's disc (and the
  minute wheel's) cover everything above the escape wheel in x/y, so from the
  escape-close camera only the band's left end showed. Layering rework:
  wheel+anchor to z +0.045 (in front of every wheel, behind the hands);
  anchor cock bar standing off the escape arbor (a backplate boss is
  impossible — the minute wheel's plane blocks the movement's left, and the
  arbor pivot at radius 0.825 from the dial centre clears the ring's 0.8
  outer edge); escape arbor stub extended to +0.06 in movement.js.
- Pallet faces ±6° about the arbor were too narrow: at full lock swing
  (KA 0.15 rad = 8.6°) the resting tip rolls off the face (zoom showed the
  tabs not touching teeth). Widened to ±11° and sunk the face 0.008 below
  the tip-circle radius so a locked tip rests IN the face; neighbouring
  tips verified clear (arbor distances 0.150 / 0.331 vs solid 0.233..0.283).
  Transient tip/arm overlap remains only mid-impulse (never in a locked
  screenshot) — the deadbeat idealisation, documented in the module header.
- `harness check --all`: 12 of 13 regression views + both t008 views pass;
  the single failure is t007-pendulum-low's brighterThan corner (46.2 vs
  region 15.7; the view is 1920×1200 — frameTime). Projection/ray-grid
  analysis (scratch/dispute-corners.py, camera fov 45, aspect 1.6): the
  escape wheel's tip disc projects to centre (0.197, 0.046) and covers 73%
  of the comparison corner at the built z; at every tested z down to −0.095
  it still covers ≥23% (corner would need ≤13.7). Deep z also hides the
  pallets behind the motion wheel from t008's own escape-close camera, so
  no legal placement escapes the corner. Filed tasks/t008/check-dispute.md
  (rewritten once: first draft wrongly claimed full-corner coverage at the
  wrong 1280×720 aspect and a z=−0.095 escape that the 1920×1200 math
  refutes) asking the judge to retire that comparison; the region's own
  meanMin/minDiff still pass.
- Split the escape profile (escapeOutline/escapeWheelShape/
  escapeWheelGeometry) into src/escape-wheel.js so gears.js stays under
  400 lines (was 453); gears.js now exports shapeFromLoop for it. All
  t008 views re-pass after the split.
- Scratch helper used: PIL crop+2× zoom of the escape-close shot
  (scratch/zoom-pallets.png) to judge pallet engagement — the full-res
  shot is too small to see the contact.
- Final state: `harness check --all` run — all 16 t008 measures pass, all
  13 regression views pass except the one disputed t007 corner comparison
  (check-dispute.md filed with projection/ray-grid evidence). gears.js
  split done (386 lines), escape-wheel.js 80 lines. changes.md written.
  LESSONS.md: nothing new at platform level (the layering/occlusion
  findings were scene-specific).
## Attempt 2 (session start)

- Judge upheld the dispute: checks.json unchanged, retire.json retires the
  single t007-pendulum-low brighterThan measure. So attempt 1's code should
  pass as-is; job is to re-apply, verify, and finish.
- attempt-1.patch was corrupt (missing final newline); fixed in
  scratch/a1.patch (appended \n), `git apply` clean. All files < 400 lines
  (escapement.js 315, escape-wheel.js 80, gears.js 386).

- Attempt 2 check runs (plain and --all): every t008 measure passes
  (beat math exact: mid-impulse 0.0486, 0 error at both locks, anchor
  0/0.15/-0.15; both regions pass with wide margins) and every regression
  view passes EXCEPT the one measure the dispute judge retired
  (t007-pendulum-low brighterThan corner: 46.1 vs <= 13.7 needed).
- The harness does not apply tasks/t008/retire.json: it reports t002's
  retirement ("retired by t002") but never t008's. Mechanism per
  AGENTS.md: retirements take effect when the task's checks are locked;
  t008's checks locked 08:20, the dispute ruling wrote retire.json 10:53,
  and run/state.tsv has no second `locked` event (checks-proposed.json is
  a byte-identical copy of checks.json). So the ruling needs a re-lock by
  the runner; no session-side action (draft, --all, view filter) applies
  it, and retire.json/checks.json are outside this session's file
  permissions.
- Looked at the shots: escape-close shows the wheel's lit hook teeth with
  the anchor's pallets engaged above and the crutch to the pendulum pin;
  t007-pendulum-low's corner is indeed the new wheel's teeth (bob region
  itself unchanged: mean rgb(19,15,10), texture 0.139) — the judge's
  reasoning holds on the pixels.
- Stopped after writing changes.md: the code is complete and passes
  everything except the retired measure; the runner must re-lock t008's
  checks (or otherwise apply the ruling) for the final check to pass.
