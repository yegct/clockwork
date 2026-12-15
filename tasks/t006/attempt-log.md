# t006 attempt log (attempt 1)

## Design decisions (before building)

- **Keep drum (0.71,1.32) and minute (0,0.33) arbors** so t005's kept close-ups
  (mesh point (0.08,0.44)) stay valid. Module m = dist(drum,minute)/45 ≈ 0.02707
  (fixed by the 80T/10T pair). Task's going-train counts kept: WM 72T→P3 12T
  (6:1), W3 50T→P4 10T (5:1), W4 40T→PE 10T is t008's (4:1). Rates (sign = +
  CCW from front): GW +1/8, minute arbor -1, third +6, fourth -30, (escape +120
  in t008). Checks pin third |6| and fourth |30| with third opposite minute and
  fourth opposite third → third +6, fourth -30 with minutePinion = -1.
- **Motion work re-factorised** (task's literal 72T→idler→6T gives hour = 12×
  minute, not 1/12 — plan.md says functional spec wins, checks probe by rate):
  compound motion: PM 10T on the minute arbor (the same pinion that meshes the
  great wheel — it is the motion pinion too) → IW 30T on a motion arbor; IP 8T
  coaxial with IW → HW 32T on the hour tube. Ratio (10·8)/(30·32) = 1/12, two
  external meshes ⇒ same direction as minute. Hour rate -1/12 rev/h ✓ probe.
  Both meshes have centre distance 20m ≈ 0.5415 (10+30 = 8+32 = 40 → /2 = 20m).
- **Arbors re-spaced to exact centre distances** (42m M→T, 30m T→F, 25m F→E,
  20m M→motion): chosen angles: third at -50° from minute ≈ (0.731,-0.541)
  (bottom-right, boss inside plate corner), fourth at 180° from third ≈
  (-0.081,-0.541), escape at 175° from fourth ≈ (-0.755,-0.482) (placed now so
  t008 only adds wheel+anchor), motion arbor at -168° from minute ≈ (-0.530,
  0.217). All clearances checked on paper: GW∩W3 discs 1.863 > 1.813; IW clears
  GW (1.658>1.543), W3 (1.472>1.136), P4 (0.881>0.593); idler stub passes WM's
  open crossing (192° in window 188.6..231.4); pillars lower pair moved to
  (±0.74,-0.15) to clear W4's tooth circle (0.766/0.911 > 0.647) and still sit
  in WM crossings (327°/213° in ±21.4° windows) at r 0.883 < rimInner 0.94.
- **Z-stack** (backplate front moved -0.11 → -0.22, z0 -0.28, for room):
  bars -0.22..-0.196 (depth 0.024; top bridge 0.03), bosses 0.03 deep (front
  -0.19), pillars 0.16 long (-0.22..-0.06 — they do NOT reach band A).
  Bands: B: WM -0.182..-0.160 (0.022), P3 -0.183..-0.157 (0.026);
  W4: -0.150..-0.128; A (t005, kept): GW -0.052..-0.030, PM -0.052..-0.030
  (depth 0.026→0.022), IW -0.050..-0.028, W3 -0.050..-0.028, P4 -0.051..-0.027;
  D': HW+IP -0.026..-0.018 (thin, just behind the ring's back at -0.015).
  Hour tube (r 0.020..0.026) runs from HW forward to the ring; it must NOT
  reach band A (would pierce PM's body — coaxial rotating parts can only share
  radius if z-disjoint), hence D' in front of A and the tube starting -0.026.
  Minute stub r 0.019; WM bore 0.019; HW bore = tube outer.
- WM crossings: 6, phase 30°, hub 0.15, rimInner 0.94, spoke 0.30 rad — covers
  all four pillars and the fourth arbor's stub (all within ±21.4° windows).
- Phase solver: wheels and pinions on one arbor share phase (assembly offset 0);
  each mesh solved with solveDrivenAngle from its driver. gears() insertion
  order: greatWheel, minutePinion (first 10T entry — t005 views use
  find(teeth===10)), minuteWheel, thirdPinion, thirdWheel, fourthPinion,
  fourthWheel, motionIdlerWheel, motionIdlerPinion, hourWheel.
- Escape wheel/pinion NOT added (t008's worklist item); escape arbor mount
  placed at the exact 25m distance anyway.

## Corrections found while re-verifying before building

- **The logged layout collides with the weight**: the third wheel W3 (50T, tip
  r 0.704, band A z −0.050..−0.028) at T ≈ (0.731,−0.541) covers the cord line
  x = 0.844, and the weight (lathe r ≤ 0.106 about (0.844, y −0.75..−0.22,
  z = −0.02)) occupies z −0.126..0.086 ⊃ band A at that x/y. The wheel would
  pierce the weight. A mirrored layout (T bottom-left) clears the weight but
  then no motion-arbor position satisfies both the great-wheel and W3 clearances
  (checked all integer motion-work factorisations: (10,30,8,32) S=40,
  (12,32,8,36)/(8,36,12,32) S=44, (14,28,6,36) S=42 — all fail).
- **Fix: move the cord drive forward.** DRUM.z −0.02 → 0.10 (drum, wrap, cord,
  weight move together; drum-arbor stub extended to z 0.16). The weight then
  spans z −0.006..0.206, clear of every wheel band (≤ −0.017), the ring
  (−0.015..0.015, x/y clear anyway) and the hands (sweep r ≤ 0.66 about
  (0,0.33); weight ≥ 0.92 away). The cord (z 0.0925..0.1075) no longer grazes
  band A (was a 0.0005 gap). Parallax in the t004 kept views is small (~4%
  outward at the default camera); regions are wide and the top bridge bar and
  weight stay inside them. The logged going-train layout stands as written.
- **WM crossings**: phase 0 (spokes at 0,60,…,300; openings centred 30+60k),
  width 0.26 rad (openings ±22.55°) — margins to the six obstacles seen from M
  (pillars 45/135/213/327, fourth stub 264.7, idler stub 192): ≥ 4.55° minus
  half-widths, tightest is the idler stub (clearance ≈ 2.9°). Width 0.30/phase
  30 from the first pass left the 213° pillar under a spoke.
- **Top bridge bar + posts depth 0.04 → 0.03** (z −0.22..−0.19): at depth 0.04
  they would clip WM's teeth (WM band starts −0.182, bar ends −0.18).
- Sleeve radii: inner 0.021 / outer 0.026, hour-wheel bore 0.027 (no
  coplanar surfaces); minute stub ends z −0.024, hour tube in dial.js stays
  z 0.015..0.058.

## Build log

- First build: every probe passed except `worstMisalignment` = 0.0882
  (limit 0.02). Cause: `minutePinion` had neither `keyed` nor `driver` in the
  PARTS table, so its phase defaulted to 0 instead of being solved from the
  great wheel — the GW–PM mesh sat a fixed 0.088 pitch out. Added
  `driver: 'greatWheel', driverTeeth: 80, phiFrom: 'drum'`; misalignment went
  to 0 and all three t006 views passed (regions: texture 3.2 / 2.1 / 2.3,
  means ~66–71 brightness).
- Screenshots checked: train-ratios shows the whole train lit against the
  black ground with the weight hanging in front; train-close shows meshing
  teeth filling the frame; dial-stepped shows the hour wheel's four crossings
  around the hands and the motion pinion at the motion arbor; t004-default
  shows the complete movement (drum forward, weight clear of the wheels).
- `harness check`: RESULT: PASS (all 12 active/kept views, failures []).
  `harness check --all`: RESULT: PASS again (same view set — every kept view
  of t001–t005 plus t006's three; non-kept old-task views are not re-run).
  Frame time 0.71 ms median at 1920x1200.
- No retirements needed; LESSONS.md unchanged (no new platform facts);
  no questions added.