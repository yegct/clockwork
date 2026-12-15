Result: more work

## What the screenshots show against the design

Most of the design is delivered and visible in the default view (`shots/default.png`):

- The skeleton movement reads clearly: slender dark backplate, train of meshing
  brass wheels on dark arbors, open chapter ring with hour marks and a minute
  track, silver hour/minute hands, warm brass against a near-black ground with
  a raking key light — the mood matches DESIGN.md.
- Drive drum with cord running down to the polished acorn-shaped brass weight;
  `t004-weight-still-annotated.png` confirms the weight stays at a fixed height.
- Anchor (dark arc) with crutch rod near the left of the train; the pendulum
  hangs below the movement with a polished lens-shaped bob (verified on a 3×
  zoom of `default.png` — the bob is a biconvex-looking ellipsoid on a slender
  rod, and the weight is the separate teardrop on the cord).
- Hands show the true time: `t002-time-1010.png` shows 10:10 for `time=10:10`,
  and the default views show a consistent hour/minute pair.
- UI is present: Movement / Escapement / Dial / Pendulum buttons and
  "Sound: on" (sound on by default, as designed).
- Orbit and free camera work (`t003-orbit-drag`, `t003-cam-free`); recorded
  checks all pass (startup 0.5 s, median frame 0.8 ms, "RESULT: DONE,
  0 failures").

Points I considered but did **not** raise as defects: the weight visually
overlaps the lower wheels in the default view (the approach documents it as
hanging forward of the wheel plane so it clears in 3D, and it reads as a
distinct polished object); the pendulum bob's lens shape (reads correctly on
zoom); the vignette and backplate gear-shadows (subtle at default zoom, but
the recorded t009 mood/plate-shadow views passed and are not re-judgeable
here). Several views listed in `shots.md` (t005–t011 close-ups, dial/pendulum
presets, sound states) are not present in `shots/`, so I could not visually
re-verify them — per the review rules, missing check coverage is not itself a
reason for more work, and I found no visible contradiction in what is present.

## The visible defect: the default view crops the movement

The default "Movement" view — the first thing the owner sees — cuts the
movement off at the top of the frame:

- In `shots/default.png` (1024×640, the same 16:10 aspect as the required
  1920×1200) the top row contains 147 non-black pixels spanning x≈502–816;
  `t001-default.png`, `t002-default.png`, `t004-default.png` (16:9) and the
  t003 views all show the same. That is the top of the great wheel (the large
  drive wheel at the top of the movement) sliced flat by the frame edge —
  roughly the top 10–15% of the largest, most prominent wheel is off-screen.
- The approach defines the Movement preset as "the default composed
  three-quarter view of the **whole movement**", and DESIGN.md places the
  drive drum "at the top of the movement". A composed view that slices the
  hero wheel at the frame edge does not meet that plan, and the flaw is
  obvious at a glance in the hero shot.
- Related composition issue: the movement sits right of centre (it spans
  roughly x 355–855 of a 1024-wide frame), leaving the left third of the
  frame empty, so the default composition is neither fitted nor centred.

This is a camera-pose defect in the source (the Movement preset pose used for
the initial camera, the Movement button, Digit1 and double-click reset), so a
single pose fix addresses it. One task added to `worklist.md`.

Nothing else in the design is missing, broken or clearly below plan, so this
is the only task.