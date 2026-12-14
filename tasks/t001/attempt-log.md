# t001 attempt log

## Attempt 1 (this session)

- Wrote `src/index.html` (template with `<!-- HARNESS:BUNDLE -->`, near-black
  body) and `src/main.js`: WebGLRenderer (antialias, shadowMap on, default
  sRGB output), near-black scene (0x050506), perspective camera at
  (1.6, 1.0, 2.6) looking at the cube centre, one DirectionalLight key
  (2.8, castShadow, 2048² PCF) + HemisphereLight fill (0.6), placeholder =
  0.6 brass cube (metalness 0.55 — no env map yet, so fully metallic would
  read black) on a dark 1.4-radius plate.
- Test contract: `ready` set after first render, `frame` getter, `step(s)`
  adds to `simTime` and applies transforms synchronously; turntable angle is
  the pure function `0.35 rad/s * simTime`, exposed as
  `__demo.placeholderAngle()` (plus `simTime()`). Under `harness=1` the rAF
  loop renders but never touches `simTime`; otherwise simTime = wall clock
  minus load origin.
- `harness check` passed on the first run (no tuning needed): startup 0.1 s,
  frame time 0.38 ms median at 1920x1200. Screenshots confirm: dark page,
  lit brass cube centred in the checked region (texture 0.241, +63.7 over
  background), orientation visibly different after `step(10)`, angle frozen
  during a 700 ms idle wait while the frame counter keeps climbing.
- `harness check --all` also PASS (no earlier tasks' views yet).
- No disputes, no retirements. Nothing added to LESSONS.md — nothing
  surprising was learnt about the platform.