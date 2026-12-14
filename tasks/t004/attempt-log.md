# t004 attempt log

## Setup

- Read AGENTS.md, approach.md, DESIGN.md, machine profile, plan, checks.
- Current state: t001–t003 done — scene, lights, dial (chapter ring + hands)
  at (0, 0.33, 0), orbit camera (default pos 1.6,1.0,2.6, target 0,0.33,0).
- Kept regression views that re-run with this task: t002 default
  (ring region brighterThan corner by 15), t003 default / orbit-drag /
  cam-free (ring regions vs corner). All compare against the top-left
  corner, which must stay black background — the backplate must not reach
  it (it maps to world x ≈ −1.2..−1.6 at z=0; a plate |x| ≤ 0.82 is safe).

## Layout decisions (before first build)

- No environment map yet (t009 adds RoomEnvironment PMREM), so materials
  keep the dial's moderate metalness (brass 0.55 / polished 0.6) — high
  metalness would render near-black. Noted for t009.
- Composition: backplate x ±0.82, y −0.62..1.24, z −0.17..−0.11.
  Drum arbor top-right at (0.71, 1.32) so the cord leaves its right
  tangent at x = 0.844 — outside the ring (r = 0.8) — and hangs straight
  down beside the movement to the weight at (0.844, −0.22). A centred
  drum would force the cord to cross the chapter ring.
- Arbors (approach §4): drum (0.71,1.32), minute (0,0.33) = ring centre,
  third (0.34,−0.045), fourth (0.045,−0.251), escape (−0.237,−0.354),
  all on the backplate; train bridge bars join them; bosses + arbor
  stubs at each. t005/t006 refine spacing (note: with the drum this high,
  the D–M distance is ~1.22, so t005's 80:10 great wheel implies a large
  module — arbor spacing is theirs to adjust).
- weightHeight() returns the weight group's world y (constant by
  construction). Chosen weight top y = −0.22, body extends to −0.75.

## Build 1

- Wrote src/materials.js (brass, polishedBrass, darkSteel, darkPlate;
  moderate metalness — no env map until t009), src/movement.js (plate,
  pillars, top bridge + posts + drum arbor boss, drum with flanges and
  cord wrap, train bridge M→T→F→E with bosses/stubs, cord at x=0.844,
  lathe weight).
- main.js: added movement group + `weightHeight()` on __demo.
- dial.js: imports the shared materials now (identical values — no visual
  change for t002/t003 kept views).
- Running `harness check --view default,weight-still,backplate-centre`.

## Build 1 results

- All three t004 views passed first try: top band 17.9 above corner (want
  3), bottom band 4.4 above (want 2), backplate-through-ring 17.4 above
  (want 5); weight probe −0.22; weight still 0 across 120 s. Regressions
  t001/t002 fine; frame time 0.49 ms.
- Screenshot review: weight rendered with a dark slot — LatheGeometry
  normals were inward because the profile ran top→bottom. The r187 doc
  example runs points bottom→top (increasing y); reversed the profile.
- Also seen (good): hand and ring shadows already fall on the backplate;
  cord runs clear of the ring at x=0.844 as planned; top bridge reads.
- Bottom band margin is thin (4.4 vs 2) because the weight is small in
  frame; expect it to grow once the lathe catches the key light.

## Build 2 (after reversing the lathe profile)

- Weight renders as a smooth polished-brass bob with a vertical highlight;
  bottom band 4.8 above corner (want 2), still passing. Regressions ok.
- LESSONS.md: added the LatheGeometry winding fact and the no-environment
  metalness fact (both marked (machine): three.js r187 behaviour).
- Full `harness check` running.

## Final

- `harness check`: RESULT: PASS (banked). `harness check --all`: RESULT:
  PASS — every kept regression view (t001-default, t002-default,
  t002-time-1010, t003-orbit-drag, t003-cam-free) green; frame time
  0.49 ms at 1920x1200; startup 0.3 s.
- Screenshots reviewed: default/weight-still show drum + top bridges
  above the dial and the polished-brass weight low at the right on its
  cord; backplate-centre shows the plate and train bosses through the
  open ring; t003-cam-free regression unchanged in character.
- changes.md written. No disputes, no retires needed.