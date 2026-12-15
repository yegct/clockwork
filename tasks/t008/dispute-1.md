Decision: correct the check

## What is wrong

The failing measure is t007's regression region "the polished bob hangs below
the movement against the black ground" in `t007-pendulum-low`, whose
`brighterThan` comparison presumes the top-left corner (0.02, 0.02)-(0.1, 0.1)
is empty black ground. t008 invalidates that premise legitimately: the task
must mount a 30-tooth escape wheel on the escape arbor t006 fixed at the
25-module centre distance from the fourth wheel (its 10-leaf pinion meshes
there), and the wheel's size follows from the `gears.js` generator's one
shared module (r ~ 0.43). From this camera the wheel's lit teeth cover that
corner: it measured 46.1 (warm brass) where the comparison needs <= 13.7 for
the bob region's 15.7 to pass. Verified against the screenshots: the corner
is pure black in `scratch/checks/t007/full/shots/pendulum-low.png` (t007 as
accepted) and filled with brass teeth in this run's
`t007-pendulum-low.png`; the bob region itself still meets its own limits
(mean rgb(19,15,10), R-G = 4 >= 2, texture 0.139).

## Why no correct implementation escapes it

- The arbor's x/y is fixed by the pinion/fourth-wheel mesh at the train module;
  the plan forbids moving it, and t008's own locked `escape-close` view is
  framed for the wheel there.
- The wheel radius is fixed by the generator's shared module x 30 teeth; a
  smaller wheel would not fill t008's own locked `escape-close` region
  ("the escape wheel reads as lit toothed metal", minTexture 0.4).
- No z layer clears the corner: the dispute's ray-grid gives 73% coverage at
  the built z and still 23% at the deepest layer tested (0.23 x ~60 + 0.77 x
  ~5 stays far above 13.7), and putting the wheel behind the motion wheel
  hides the anchor and pallets that the locked `escape-close` region protects.
- Hiding or dimming part of the wheel distorts the feature; a dark object over
  the corner is decoration DESIGN.md puts out of scope; re-lighting the scene
  to darken raked brass this much would move every kept view's colours.

## The correction

t008's own checks are all correct and pass, so `checks-proposed.json` is an
unchanged copy of `checks.json`. The correction is
`tasks/t008/retire.json`, retiring the single region measure: retirement is
per whole measure, so the region's meanMin/minDiff cannot survive on their
own, although they still hold. The view keeps its probes and frame time, and
stays kept. Cost, recorded honestly: this was the only pixel-level bob guard
in the locked checks (`t007-pendulum-beat` protects the bob by probes only),
so later tasks lose it on this view — unavoidable, because the measure as
written cannot pass for any correct t008. The draft check confirms the
proposed checks are valid; its single failure is this retired regression
measure, which retire.json removes when the checks are locked.