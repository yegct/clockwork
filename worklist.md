# Worklist

## t012: Reframe the default Movement view to fit the whole movement

Estimate: 1 h
Depends on: none

Adjust the Movement preset's camera pose (position and orbit target) so the
entire movement fits in frame: the top of the great wheel / drive drum is
currently cropped flat by the top frame edge in every default screenshot
(non-black pixels across the top row of `default.png` at 16:10 and the
16:9 regression views), and the movement sits right of centre with the left
third of the frame empty. Pull the camera back and/or raise the target so the
whole great wheel is visible with a small clear margin above it and the
movement is roughly horizontally centred, at 1920×1200 (16:10) and at 16:9;
keep the pendulum bob and the weight fully in frame. The same pose drives the
initial camera, the Movement button, Digit1 and the double-click reset, so the
one pose change fixes all of them; leave the Escapement, Dial and Pendulum
poses untouched and keep the orbit zoom limits consistent with the new
default distance. Done when a default-view screenshot shows the complete great
wheel with clear space above it, the movement centred, and no other view
changed.
