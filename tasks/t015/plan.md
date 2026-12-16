# t015 plan: the weight descends and is lifted again

What changes: the weight and cord in movement.js become a pure function of
sim time — steady full-path descent over 3600 s from a load position 55/60
down, quiet ~30 s lift to the top at the bottom, cycle repeating; the cord is
re-endpointed drum-to-weight each frame. The time model is untouched: hands,
beat and pendulum track S through the lift. The implementer picks the path
extent (top near the current -0.22) so it stays in the default framing and
shadow fit and the weight still reads as hanging low at load in kept views.
Risk: kept views measure "hangs low"; t004's weight-still "never changes"
probe is retired by this task, the rest should still pass. Result: stepping
moves the weight visibly down the cord column, it lifts and repeats; the
bottom-vs-top shots show clearly different heights with the cord attached.