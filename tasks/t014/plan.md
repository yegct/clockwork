# t014 plan: A stepping second hand
Change: a slim silver second hand (t013's `silver`) on its own slender tube,
coaxial at the chapter-ring centre, in front of the minute hand; angle a pure
function of S stepping one second per beat (jump at each whole-second S, one
rev/min, unwrapped like the other hands), same clock as beat and hands;
exposed as `hands().second`. Nothing else changes.
Risk: the blade is a few pixels wide, so the dial-view region (blade strip
below the centre, brighter than the brass ring band beside it) reuses t013's
comparison patterns from this viewpoint; the stepping proof is probes
(Δ = π/30 per beat, Δ = 2π per 60 s, points at the `time=` seconds at load),
read at whole seconds where stepped and short-impulse implementations agree.
Result: at `time=12:00:30` the dial view shows the silver blade at 6 o'clock,
distinct from the hour and minute hands at 12; beat, tick and other hands
unchanged (existing timing views still pass).