# t002 attempt log

## Attempt 1 (this session)

- Read AGENTS.md, approach.md, LESSONS.md, machine profile, t002 plan +
  locked checks, t001 state. Notes:
  - Locked checks: default view probes timeBase against local Date (<=10 s),
    nowSeconds == timeBase+simTime, hands() within 0.05 rad of the pure
    angle functions (angular difference, so unwrapped angles are fine);
    region "chapter ring and hands are drawn at the centre" (x .30-.70,
    y .18-.82, minTexture .02, brighterThan corner by 15); time=10:10 pose
    probes; step-900 and step-3600 exactness probes (unwrapped hand deltas,
    tol 1e-4).
  - hands() must be UNWRAPPED (plan.md) or step(3600) delta reads 0.
  - t001's placeholder measures are retired by tasks/t002/retire.json —
    removing the placeholder is expected; the retired t001-default view
    still runs its ready/frame probes + frameTime as regression.
  - Camera stays at t001's pose (1.6,1.0,2.6) -> (0,0.33,0) until t003;
    so the dial must be sized/framed for that view. Plan: dial group at
    (0, 0.33, 0) (the camera target) so the ring centres on screen.
- First full check: all probes pass; region brightness 11.6 over the corner,
  needs 15 (ring too small/dim for the region's black surround). Screenshot:
  ring + hands read correctly, true local time, vertically-elongated ellipse
  (expected: the fixed t001 camera sees the +z-facing ring off-axis; t003
  adds the square-on Dial preset).
- Enlarged ring 0.75/0.615 → 0.80/0.66 (marks + hand lengths scaled to match)
  and key light 2.8@(3.5,5,2.5) → 3.4@(3.5,4.6,3.0): region brightness 21
  (15.9 over corner) PASS, texture 1.05. Margin thin (hands sit at the real
  load time, so their steel contribution varies a little per run) → raised
  key to 3.8 for ~3 levels of headroom. t001-default regression still passes
  (its retired measure aside).
- Implementation as built: src/time.js (clock object: timeBase, simTime,
  advance/setSimTime, now, hands(); parseTimeParam accepts HH:MM[:SS] or
  plain seconds; unwrapped pure angles), src/dial.js (extruded annulus
  0.66-0.80 + 60 ticks/12 batons as InstancedMeshes + hour/minute hands on
  coaxial tubes with cap; pivots' rotation.z = angles), main.js rewired
  (placeholder gone, dial at (0,0.33,0) facing +z, __demo.hands/nowSeconds/
  timeBase added).
- Full check PASS with key 3.8: default region brightness 24-ish over corner
  (want 15+), texture ~1.0; all hand probes exact; time-1010 pose correct;
  step-900 = 12:15 and step-3600 = 13:00 poses visible in screenshots.
- `harness check --all` PASS (t001-default regression: probes + frame time).
- Nothing added to LESSONS.md (no platform surprises) and no questions.