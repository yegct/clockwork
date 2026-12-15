# t008a attempt 1 log

- Read AGENTS.md, approach.md, LESSONS.md, machine profile, plan, locked
  checks, t008 split/dispute/results, scratch/a1.patch. `git apply --check`
  on scratch/a1.patch: clean.
- Decision: apply only the wheel/beat-function/wiring part of the patch
  (task text and split.md: anchor + pallets + crutch + lock phasing are
  t008b's). So: new src/escape-wheel.js as in the patch; gears.js
  shapeFromLoop split; new src/escapement.js trimmed to wheel + 10-leaf
  pinion + beat function + state (no anchor/cock/crutch, no PIVOT import —
  the pendulum.js PIVOT export stays t008b's); main.js wiring; movement.js
  escape stub forward to z +0.06.
- Evidence the trimmed build still passes the locked checks: t008's full
  run measured the same escape-close region at brightness 51.9 / texture
  1.707 with the corner at 5.1 (the anchor never reached the corner), and
  t008a's beat-step probes only measure beat arithmetic, which the trimmed
  beat function reproduces exactly (same formulas as the patch).
- Draft run (planner, pre-wheel) confirms the region sits on empty ground
  with the escape arbor boss at its right edge — the wheel fills it.
- Built the trimmed piece (escape-wheel.js, escapement.js wheel+beat only,
  gears.js shapeFromLoop split, main.js wiring, movement.js forward stub).
  `harness check --view beat-step,escape-close`: first build, all 12
  measures pass (region brightness 52.9 / texture 1.663, +47.8 over the
  dark corner). t007-pendulum-low's retired measure reported "not run,
  retired by t008a" — the lock-time retirement is in effect.
- Screenshots checked: escape-close shows lit hook-toothed brass with open
  crossings; default view shows the wheel at the train's left end;
  pendulum-low's top-left corner is now brass teeth, as the dispute ruled.
- `harness check` and `harness check --all`: RESULT: PASS (13/13
  regressions). git status: only src/{gears,main,movement}.js modified,
  src/{escape-wheel,escapement}.js new, plus this log and changes.md.
- LESSONS.md: nothing new worth recording (platform facts all known; the
  attempt passed first try). No questions for the owner.