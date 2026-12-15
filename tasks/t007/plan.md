# t007 plan: the pendulum

New module (src/pendulum.js, or started inside escapement.js which t008 grows):
a suspension bracket under the backplate's bottom edge (y −0.62), a slender
rod, and a polished-brass lens bob (lathe biconvex or squashed sphere) swinging
side-to-side in the x–y plane at the escapement's depth, θ = A·sin(π·S),
A ≈ 0.07 rad, period exactly 2 s — a pure function of S like everything else.
Hang it forward of the wheel plane (like the weight), bob rest centre ≈0.5–0.9
below the backplate edge so it reads against the black ground under the
overhanging gear teeth; widen the composed default view slightly if needed to
keep the pendulum in frame. Expose `__demo.pendulum()` →
`{angle, amplitude, period}` plus a test hook for the bob's world position
(e.g. `pendulumBob()`), documented in approach.md. The train's teeth overhang
the backplate bottom by ~0.5, so the check view looks up from below the teeth
and a bob hung too high would hide among the teeth.