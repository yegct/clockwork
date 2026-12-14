# t002 changes — time base, chapter ring and hands

New `src/time.js`: the single clock. Time base `S0` = seconds-since-midnight
of the local `Date` at load, overridable by URL `time=HH:MM[:SS]` or plain
seconds (test/preview hook; no in-page time setting). Hand angles are pure,
unwrapped functions of `S = S0 + t` (minute −2π·S/3600, hour −2π·S/43200;
negative = clockwise from the front), so stepping is exact and nothing drifts.

New `src/dial.js`: the open chapter ring — a narrow brass annulus carrying 12
hour batons and a 60-step minute track (two InstancedMeshes of small boxes) —
plus slender steel hour and minute hands (tapered blades with tails) on
separate coaxial tubes with a centre cap, at the ring centre, facing +z in
front of where the backplate will go. Pivots are driven by the angle
functions each frame.

`src/main.js`: placeholder cube/plate/turntable removed; the dial is placed at
the camera target (0, 0.33, 0) so it centres in t001's fixed default view
(the camera work arrives in t003); key light raised 2.8 → 3.8 and moved a
little more frontal so the brass reads bright against the near-black ground;
`window.__demo` gains `hands()`, `nowSeconds()`, `timeBase()` alongside the
existing contract (`ready`, `frame`, `step()`, `simTime()`).

What the screenshots show:

- `default`: brass chapter ring with hour marks and minute track, centred and
  clearly drawn, hands showing the machine's true local time at load.
- `time-1010`: the classic 10:10 pose held exactly.
- `step-900` (from 12:00): 12:15 — minute hand a quarter revolution on.
- `step-3600` (from 12:00): 13:00 — minute hand one full revolution, hour
  hand 30° on.
- The ring reads as a vertically elongated ellipse because the fixed t001
  camera views the front-facing dial off-axis; the square-on Dial preset
  comes with t003.

`harness check` and `harness check --all` both end in RESULT: PASS.