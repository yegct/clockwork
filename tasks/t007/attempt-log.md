# t007 attempt log (attempt 1)

## Setup

- Read AGENTS.md, approach.md, LESSONS.md, machine profile, plan, checks,
  DESIGN.md, current src/.
- Layout facts: backplate y −0.62..1.24, front face z −0.22; wheels z
  −0.17..−0.02; drum/weight at z 0.10; minute wheel teeth reach y −0.644
  (just past the plate bottom). Escapement arbor ends up at (−0.756, −0.482).
- Check analysis:
  - pendulum-beat (default cam, time=12:00): probes on angle at whole/half
    seconds, period/amplitude exactness, bob.y ≤ −0.6, |bob.z| ≤ 0.35.
    S = 43200 at load (time=12:00) is a whole second ⇒ angle ≈ 0 there.
  - pendulum-low (cam=free pos 0.25,−1.4,1.7 target 0,−1.2,0, frameTime):
    region x 0.3–0.7 y 0.5–0.95 needs the bob (mean ≥ 6, r−b ≥ 2, brighter
    than corner by 2). Bob centre should sit near/below screen centre there.
    Polar angle of that pose ≈ 96.6° < the 99° limit ⇒ not clamped.
  - Default view (1.6,1.0,2.6 → 0,0.33,0): bob at y ≈ −1.2 projects below
    the frame bottom (NDC y ≈ −1.06) ⇒ pendulum NOT visible in the default
    view; plan says widen the composed view if needed.
  - Constraint: kept default-camera views must keep passing — t002-default
    (ring region 0.30–0.70 × 0.18–0.82), t003-orbit-drag (wide region),
    t004-default + t004-weight-still (top strip y 0.01–0.17 x 0.33–0.71 with
    drum/bridges; bottom strip y 0.80–0.99 x 0.15–0.90 with cord/weight).
    t001-default's region and t001-step-turntable were retired by t002.
    Pulling the camera back shrinks everything toward centre: drum must stay
    above screen y 0.17, weight/cord must keep pixels below y 0.80. The bob
    itself (bright brass near screen bottom-centre) will help the t004 bottom
    strip. Tune empirically with --view runs + annotated screenshots.

## Implementation plan

- src/pendulum.js: createPendulum() → { group, update(S), ... }. Suspension
  bracket under the plate bottom edge (dark steel: mount plate + forward arm
  to z 0.10), pivot at (0, −0.72, 0.10), rod length 0.50 to bob centre
  (world y −1.22), lathe biconvex lens bob (R 0.155, half-thickness 0.055,
  axis along z, faces viewer), polishedBrass, rating nut below.
  θ = 0.07·sin(π·S), period exactly 2. castShadow on rod/bob.
- main.js: wire in, __demo.pendulum() → {angle, amplitude, period},
  __demo.pendulumBob() → world {x,y,z} of the bob centre.
- Then: default camera widened so the bob is visible; verify all kept
  default-view regressions still pass; run --all at the end.
## Iteration 1 (after first build)

- Pendulum built (src/pendulum.js): bracket + arm + suspension at (0,−0.72,
  0.10), rod, lathe biconvex lens bob (R 0.155→0.17, T 0.06), rating nut.
  All pendulum-beat probes passed first try (angle 0 at whole S, ±0.07 at
  half-integers, period/amplitude exact, bob y −1.30, z 0.10).
- pendulum-low region first pass had thin margin (r−b 3 vs 2, mean 9.5 vs 6):
  bob centre sat at the region's top edge. Fixed by hanging the bob lower
  (ROD_LENGTH 0.58 → centre y −1.30) and bigger (R 0.17): region now mean
  rgb(19,15,10), r−b 9, brighterThan 10.6. Comfortable.
- Default view was too tight: bob below frame (only rod sliver visible).
  Widened DEFAULT_POS/DEFAULT_TARGET. k≈1.3 (2.08,1.2,3.38 / 0,0.3,0): bob
  still clipped at bottom edge; t004 R1 26.5, R2 17.8, t002 ring 45.2/3.08,
  t003 41.3/2.6 all pass with margin. Now trying (2.4,1.34,3.9) / (0,0.26,0).
- Note: plan.md asks to document pendulumBob() in approach.md, but this
  session may not change approach.md — documented here and in changes.md.

## Iteration 2 (final)

- DEFAULT_POS (2.4,1.34,3.9) / DEFAULT_TARGET (0,0.26,0): bob fully in
  frame at bottom centre of the default view, rod + rating nut visible;
  pendulum-beat and pendulum-low probes and regions all pass; t002 39.4/2.9,
  t003 35.2/2.4, t004 R1 +15.9, R2 +5.3 (bob + cord now in the bottom
  strip; the weight sits just above it — deterministic, 2.6x margin).
- The lens bob reads as a tilted ellipse in the three-quarter default view
  (a z-axis disc seen obliquely projects to a tilted ellipse; semi-axes R
  and R·|d·n|) and as a round polished face in the low view. Geometry is
  the biconvex lathe the task asks for; left as is.
- `harness check`: PASS (banked). `harness check --all`: PASS.
- changes.md written; LESSONS.md untouched (no new platform fact worth
  pruning the file for); questions.md untouched (nothing owner-level).
