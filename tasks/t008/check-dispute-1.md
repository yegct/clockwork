# Check dispute — t008

## View and measure

`t007-pendulum-low` (regression view, query
`time=12:00&cam=free&pos=0.25,-1.4,1.7&target=0,-1.2,0`, 1920×1200),
region **"the polished bob hangs below the movement against the black
ground"** (0.3, 0.5)-(0.7, 0.95), comparison
`brighterThan {x0: 0.02, y0: 0.02, x1: 0.1, y1: 0.1} by 2`.

## What fails

Measured now: bob region brightness **15.7**, comparison corner **46.2** —
the region must be at least 2 above the corner, i.e. the corner must be
≤ 13.7. Every other measure in all 13 regression views and both t008 views
passes, including the region's own absolute limits (meanMin [6,6,6],
minDiff [[0,2,2]]): the polished bob against a dark field is still there,
unchanged. Only the corner's brightness has changed.

## Why no correct implementation of t008 can pass it

The corner was empty background when t007 set this measure: t008's escape
wheel was not in the scene. t008 must mount a 30-tooth escape wheel on the
escape arbor, and both its position and size are fixed by the train:

- the arbor sits at (−0.7555, −0.4821), the exact 25-module centre distance
  from the fourth wheel that t006's layout (and the 120:1 ratio) fixes;
  moving it is forbidden by the t008 plan;
- the wheel's tip radius is 16m ≈ 0.433 (30 teeth × the shared module
  0.02707): "one tooth per beat" and the locked train ratios depend on it.

Projecting that disc through this view's camera (pos/target as above, fov
45, 1920×1200) puts its centre at screen (0.197, 0.046) with the tip circle
reaching screen x ≈ 0.05 — the comparison corner (0.02..0.10, 0.02..0.10)
lies inside it. A ray-grid over the corner region finds the escape wheel
covering **73% of its area** at the built z (+0.045); the visible result in
`t007-pendulum-low.png` is lit brass teeth and rim filling the top-left
corner (measured 46.2, warm rgb(59,45,19)).

No z layer escapes it. Ray-gridding the same corner with the wheel at
z ∈ {+0.045, 0, −0.02, −0.06, −0.095} gives coverage 73%, 56%, 49%, 35%,
23% — at 23% bright-tooth coverage the corner still reads far above 13.7.
And the deep layers are worse for t008 itself: the anchor and pallets must
stand in front of the motion wheel (its disc spans z −0.05..−0.028 at
(−0.53, 0.22), directly above the escape wheel in screen space from t008's
own `escape-close` camera) or they are hidden behind it — the first build
at z −0.095 passed its probes with the pallets invisible, which is why the
wheel was layered forward to +0.045.

The remaining ways to darken the corner are all forbidden: move or shrink
the wheel (breaks the fixed arbor / the 30-tooth train), hide or dim part
of the escape wheel (distorts this task's feature), or add a new dark
object over the corner (decoration the design does not have). The measure's
premise — "the comparison area is black ground" — is what t008 invalidates,
not the bob measure.

## What the check should say instead

Retire the `brighterThan` comparison on this region and keep the region's
absolute limits (meanMin, minDiff), which still protect "the polished bob
hangs below the movement" without needing an empty corner. If a comparison
is wanted, repoint it at an area that is still empty background from this
camera — (0.02, 0.45)-(0.10, 0.62) measures rgb(5,5,6), brightness 5.1, in
the current `t007-pendulum-low.png` — with the same `by: 2` (15.7 ≥ 7.1).