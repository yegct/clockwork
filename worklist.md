# Worklist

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
