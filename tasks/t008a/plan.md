# t008a plan: escape wheel and beat-locked wheel motion
Apply the wheel/beat-function/wiring part of tasks/t008/attempt-1.patch (scratch/a1.patch
is the newline-fixed copy git apply accepts): escape-wheel.js hook-tooth generator,
wheel + 10-leaf pinion + beat function in escapement.js, gears.js shapeFromLoop split,
forward escape stub in movement.js, main.js wiring with __demo.escapement(); the
anchor/pallets/crutch are t008b's. The wheel sits at z ≈ +0.045 on t006's escape
arbor and turns by the beat function (one tooth space per whole-second crossing,
0.2 s smoothstep impulse, locked between); the fourth-escape pair stays out of
gears()/meshReport() so t006's probes keep passing. Risk: the wheel enters the default
view for the first time (earlier regions there only gain light), and it covers
t007-pendulum-low's top-left corner, retiring that view's bob brighterThan measure —
ruled in tasks/t008/dispute-1.md, carried by this task's retire.json. Result: a
30-tooth brass hook-toothed wheel ticking one tooth per second, stationary between
beats; the close view shows lit toothed metal; all train regressions pass.