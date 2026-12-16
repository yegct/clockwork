# t014 changes: a stepping second hand

- `src/time.js`: new `secondAngle(S) = -(2π/60)·floor(S)` — the second hand's
  angle is a pure function of S that steps exactly one second's worth
  (π/30 rad) at each whole-second crossing of S (the escapement's beat), one
  revolution per minute, unwrapped and clockwise-negative like the other
  hands; `hands()` now returns it as `second`. Nothing accumulates, so
  `step()` is exact.
- `src/dial.js`: the second hand itself — a needle-slim silver blade (t013's
  `silver`) reaching the minute track, with a small flared counterweight
  tail and a silver centre cap, on its own slender darkened-steel tube
  coaxial at the ring centre, its blade in front of the minute hand and its
  cap so it reads clearly. Exposed as `dial.secondPivot`.
- `src/main.js`: drives `secondPivot.rotation.z` from `secondAngle(S)` each
  update, beside the minute and hour hands; `__demo.hands()` docs updated.
- Screenshots should show: `second-dial` (`time=12:00:30`, dial preset) — the
  silver needle at 6 o'clock below the centre, distinct from the hour and
  minute hands at 12; `second-step` — after one beat the needle sits at the
  31-second mark; `second-minute` — after 60 s of stepping it is back at the
  same mark (one full revolution).
- Untouched: beat, tick, pendulum, escapement, train and the other hands all
  run off the same clock as before; every earlier timing and dial view still
  passes (27 regression views green in `harness check --all`).
- Note: `approach.md`'s `__demo` list still shows `hands()` as `{minute,
  hour}`; this session may not edit it, so a later session should add
  `second` there.