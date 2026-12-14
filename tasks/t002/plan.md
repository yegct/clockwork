# t002 plan — time base, chapter ring and hands

- New `src/time.js`: the single clock. Time base `S0` = seconds-since-midnight
  from the local `Date` at load, overridable by URL `time=HH:MM[:SS]` or plain
  seconds. Hand angles as pure functions of `S = S0 + t`: minute 1 rev/h,
  hour 1 rev/12 h, clockwise from the front (negative angles per the
  approach.md convention). `hands()` must return **unwrapped** angles (the
  magnitude grows with time) so `step(3600)` shows a full revolution.
- Build the open chapter ring — brass annulus, 12 hour marks, 60-step minute
  track — and slender hour/minute hands on separate arbors/tubes at the ring
  centre, in front of where the backplate will go, driven by the time base.
  Remove the placeholder cube/turntable. Expose `hands()`, `simTime()`,
  `nowSeconds()`, `timeBase()`.
- Risk: the camera is still t001's fixed pose (camera params arrive in t003),
  so the implementer must size/frame the ring so it reads clearly in the
  default view; brass with no PMREM yet must still read as lit brass.
- Result: a dark page with a brass chapter ring and two hands showing the
  true current time, centred and clearly drawn; stepping turns the hands by
  exact fractions of a revolution.