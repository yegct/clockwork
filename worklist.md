# Worklist

## t013: Silver hands

Estimate: 1 h
Depends on: none

The hour and minute hands — and the centre cap on the minute hand — change
from their current grey steel to silver: brighter, cooler and somewhat
reflective, so they stand out clearly against the warm brass chapter ring.
The chapter ring, its hour batons and minute ticks, and the hands' tubes keep
their current materials. This is a material change only: hand shapes, sizes,
positions, shadows and motion stay as they are.

Done looks like: in a dial view the hand blades read as bright, slightly
cooler metal against the brass ring — a region comparison showing the hands
stand out from the ring around them, plus a close view where the silver
against the brass is visible for review; probes show the hands' material is
distinguishable from the brass (and from the tubes' darkened steel). The
existing dial and movement views still pass.

## t014: A stepping second hand

Estimate: 1.5 h
Depends on: t013

Add a second hand: slim, silver like the hour and minute hands (t013's
material), sitting at the centre of the chapter ring, coaxial with them, on
its own slender tube and placed so it reads clearly (in front of the minute
hand). It steps forward exactly one second on each beat of the escapement —
one revolution per minute — and never drifts from the true time: it is driven
by the same clock as the beat, the tick and the other hands (a pure function
of S, like every other hand angle, so `step()` is exact and nothing
accumulates). At load it shows the seconds of the displayed time, the
`time=` parameter included. Expose its angle on `window.__demo` (e.g. as
`hands().second`) so checks can read it.

Done looks like: a view shows the silver second hand at the ring centre,
clearly distinct from the hour and minute hands; stepping exactly one beat
moves it exactly one second's worth (π/30 rad), and stepping 60 s moves it
exactly one revolution; at load with `time=HH:MM:SS` it points at those
seconds; the beat, the tick and the other hands are unchanged (the existing
timing views still pass).

## t015: The weight descends and is lifted again

Estimate: 1.5 h
Depends on: none

The hanging weight descends steadily as the clock runs instead of staying
fixed at one height (as the current build and t004's checks assume): a full
top-to-bottom drop is one full hour of clock time. On load it starts 55/60
of the way down, so it reaches the bottom after about five minutes. At the
bottom it is quietly raised back to the top over roughly half a minute (a
slightly different duration is fine), automatically — the viewer never winds
anything — and the clock keeps running normally throughout the lift: no
pausing, no re-syncing; the hands and beat keep tracking true time. After
the lift it takes the full hour to drop again, and the cycle repeats. The
cord stays attached from drum to weight as the drop lengthens and shortens
it. The descent is a direct, steady function of simulation time (the gear
train's rates are locked by earlier tasks), and the whole path stays inside
the existing default framing and the fitted shadow camera, clear of the
backplate, pendulum and ground. Choose the drop's extent so the weight still
reads as hanging low in the existing kept views. `weightHeight()` keeps
exposing the weight's y.

Done looks like: probes show the load position at 55/60 of the path, a
constant drop rate (one full drop over 3600 s of stepping), the lift back to
the top within about half a minute, the hands and beats advancing normally
throughout the lift, and the cycle repeating; views show the weight at
clearly different heights at different simulated times with the cord
attached, and the existing kept views still pass. This task deliberately
ends the weight's fixed height, so the plan step retires the earlier
measure(s) that assert it (t004's weight-still view).
