# Worklist

## t007: The pendulum

Estimate: 1.5 h
Depends on: t006

Hang the pendulum below the movement: a suspension bracket under the
backplate, a slender rod, and a polished lens-shaped bob (lathe biconvex
profile or squashed sphere), swinging side-to-side in the x–y plane (the
plane the escapement will occupy) with `θ = A·sin(π·S)`, amplitude
≈ 0.07 rad — a period of exactly 2 s, one beat per second, zero crossings
at whole-second `S` and extremes at half-integers. Expose
`__demo.pendulum()` returning `{angle, amplitude, period}`. Done: the bob
angle at `S` and `S + 2` is identical to float precision (period exactly
2 s); the amplitude is stable over time; the bob reads as polished brass;
the pendulum is visible in the default view and in a low-angle view.

## t008: Anchor escapement with beat-locked escape wheel

Estimate: 3 h
Depends on: t007

Mount the escape wheel on the escape arbor — t006 already placed the arbor
and its pivots at the exact 25-module centre distance from the fourth
wheel — a 30-tooth escape wheel (asymmetric hook teeth from the `gears.js`
generator) with its 10-leaf pinion meshing the fourth wheel, completing the
120:1 train, and the anchor: a shaft above the escape wheel
carrying two pallets that straddle the teeth, rocking with the pendulum
(`ka·sin(π·S)`, `ka ≈ 0.15 rad`) through a crutch — a thin rod re-endpointed
each frame between a crank pin on the anchor arbor and a pin on the
pendulum rod. Implement the beat-locked escape motion: at each whole-second
crossing of `S` the wheel unlocks, advances exactly one tooth
(`2π/30`) over ~0.2 s with a smoothstep impulse, then locks on the opposite
pallet until the next crossing; phase the lock so a tooth tip rests on a
pallet face while locked. Expose `__demo.escapement()` returning
`{wheelAngle, teeth, beats, locked, beatProgress}`. Done: `step(1)`
advances `beats` by exactly 1 and the wheel by exactly one tooth-space; the
wheel is stationary between beats; the anchor rocks in phase with the
pendulum; a close view shows pallets engaging the teeth with a visible
impulse each beat; all train mesh probes still pass.

## t009: Lighting, shadows, vignette and mood

Estimate: 1.5 h
Depends on: t008

Give the scene its final look per DESIGN.md: near-black background; one
strong directional key light raking across the movement from the upper side,
casting `PCFShadowMap` shadows from a 2048² map with a shadow camera fitted
tightly to the movement, so the backplate shows crisp gear-shaped shadows
from the wheels; low hemisphere fill plus a `RoomEnvironment` PMREM at low
`environmentIntensity` so the brass reads warm instead of black; ACESFilmic
tone mapping with tuned exposure; a deep vignette from a DOM radial-gradient
overlay above the canvas (`pointer-events: none`). Done: gear-shaped shadow
areas on the backplate measure darker than lit backplate areas in the
default view; brass reads as warm brass and nothing is blown out to white;
the screen edges vignette toward black; the median frame time at
1920×1200 stays under 16.7 ms.

## t010: Preset viewpoints, glide and double-click reset

Estimate: 1.5 h
Depends on: t009

Add the four curated preset poses — Movement (the default composed view),
Escapement (close on the escape wheel and pallets), Dial (square-on at the
chapter ring and hands), Pendulum (low angle on the bob) — reachable from
DOM buttons (minimal dark styling that does not leak pointer events into
the orbit controls), keyboard `Digit1..4`, `__demo.preset(name)`, and the
URL `cam=<name>` parameter. Selecting a preset glides camera position and
orbit target over 1.2 s of simulation time with smoothstep easing
(deterministic under `step()`); a user drag cancels the glide; double-click
on the canvas glides back to the Movement view. Done: after each
button/parameter/key selection and enough stepping, the camera sits at the
preset pose (probe within a small epsilon); intermediate positions during
the glide lie between start and end; double-click returns to the default
view; each preset frames its subject.

## t011: Tick-tock sound and the speaker toggle

Estimate: 1.5 h
Depends on: t010

Implement `src/sound.js` with plain Web Audio: on the first pointerdown or
keydown, create or resume the AudioContext (sound begins only after the
viewer has interacted); synthesise in code a dry woody tick (short noise
burst through a ~2 kHz bandpass plus a low thump, fast decay) and tock
(~1.4 kHz, lower thump) through a modest master gain (~0.12); fire the tick
on even beats and the tock on odd beats exactly when `floor(S)` increments,
skipping silently whenever the context is not running or sound is muted so
`harness=1` never errors. Add a speaker toggle button and
`__demo.toggleSound()` / `sound()` (`{muted, state}`) that mute and unmute.
Done: after a synthetic click the audio context runs; tick and tock fire
alternately in exact sync with the escapement beats; muting silences the
output and flips the button state; the volume is modest; no console errors.
