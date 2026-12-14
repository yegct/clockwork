# Worklist

## t001: Minimal page and the test contract

Estimate: 1 h
Depends on: none

Stand up the demo skeleton so every later task can be checked. `src/index.html`
template with `<!-- HARNESS:BUNDLE -->`, and `src/main.js` booting a
WebGLRenderer (antialias, default sRGB output, shadow maps enabled), a
near-black scene, a perspective camera, basic lighting (one directional plus
a hemisphere fill so surfaces read), and a simple placeholder at the origin —
a small brass cube on a dark plate — standing in for the clock. Wire the
requestAnimationFrame loop, resize handling, and the full test contract:
`window.__demo.ready` after the first frame, a `frame` counter, and
`step(seconds)` that advances simulation time and updates the scene
immediately. Under `harness=1` simulated time moves only through `step()`;
otherwise it advances with real time. Give the placeholder a slow
simulation-time-driven motion (turntable rotation) so `step()` has an
observable effect. Done: the page loads within 15 s with no console errors
and no network requests; the default view is not blank; the generic checks
pass; stepping the simulation visibly changes the placeholder's orientation.

## t002: Time base, chapter ring and hands

Estimate: 1.5 h
Depends on: t001

Implement `src/time.js`: the single clock — a time base `S0` in
seconds-since-midnight taken from the machine's local `Date` at load,
overridable by a URL `time=HH:MM[:SS]` or plain-seconds parameter (a test
and preview hook; there is no in-page way to set the time) — and hand angles
as pure functions of `S = S0 + t`: minute hand one revolution per hour, hour
hand one per twelve hours, both turning clockwise as seen from the front.
Build the open chapter ring (brass annulus with 12 hour marks and a 60-step
minute track) and slender hour and minute hands on separate arbors/tubes at
their final positions — ring centre, in front of where the backplate will
go — driven by the time base; remove the placeholder. Expose
`__demo.hands()`, `simTime()`, `nowSeconds()`, `timeBase()`. Done: at load
the hands show the true current time (comparable against `Date`); with
`time=10:10` the hands hold that pose; `step(900)` turns the minute hand
exactly a quarter revolution and the hour hand exactly one forty-eighth of
a revolution, and `step(3600)` turns the minute hand exactly one revolution
and the hour hand exactly one twelfth (30°); the ring and hands are clearly
drawn in the default view.

## t003: Orbit camera and viewpoint URL parameters

Estimate: 1 h
Depends on: t002

Add OrbitControls: drag orbits, wheel zooms, with sensible distance and
polar-angle limits and no damping (deterministic camera state; set
`controls.target` after construction, then `update()` each frame). Add URL
parameters `cam=free` with `pos=x,y,z` and `target=x,y,z` to place the
camera exactly, and compose a default view that frames the ring and hands.
Expose `__demo.camera()` returning `{x, y, z, tx, ty, tz}`. Done: a drag
action changes the camera position while the target stays; a synthetic wheel
event changes the camera distance; `cam=free&pos=…&target=…` reproduces the
requested pose; the default view is unchanged in content and still not
blank.

## t004: Movement structure — backplate, frame plates, drum, cord, weight

Estimate: 2 h
Depends on: t003

Build the movement's static skeleton per DESIGN.md: a slender dark backplate
behind everything (shadow-receiving later), frame plates/bridges with pivot
bosses at the future train's arbor positions (drum arbor at the top, minute
arbor at the chapter-ring centre, third/fourth/escape arbors below, per
approach.md §4), a few pillars, the cord drive drum on the top arbor, the
cord running down beside the movement, and a polished brass weight (lathe
profile with neck) hanging at rest from the cord's end. Introduce
`src/materials.js` (brass, polished brass, darkened steel, dark plate). The
weight's height must never change — no descent, no winding. Expose
`__demo.weightHeight()`. Done: backplate, bridges, drum, cord and weight are
visible in the default view; the weight reads as polished brass against the
dark ground; `weightHeight()` is constant across steps; no console errors,
nothing loaded from the network.

## t005: Gear geometry and the first meshing pair

Estimate: 2 h
Depends on: t004

Implement `src/gears.js`: a parametric gear/pinion profile generator
(`THREE.Shape` point loop — root arc, flanks, tip, tooth centred on local
angle 0 — with a centre hole and optional lightening holes, extruded), one
shared module `m` for all wheels (pitch radius `m·N/2`, mesh centre distance
`m·(N1+N2)/2`; arbor spacing may be adjusted to satisfy this), and the train
phase solver: given arbor positions, tooth counts and rates, compute each
arbor's initial angle so every meshing pair presents tooth-into-gap along
the line of centres at `S0`; afterwards every angle is `θ0 + ω·(S − S0)` in
float64. Use it to build the first real meshing pair on the existing arbors:
the 80-tooth great wheel on the drum arbor meshing with the 10-leaf pinion
on the minute arbor, brass on darkened steel arbors, turning at the exact
8:1 ratio in opposite directions. Expose `__demo.gears()` and
`meshReport()`. Done: in close-up the two wheels visibly interleave teeth
with no overlap at several stepped times; their angle ratio is exactly −8
at any two simulation times; `meshReport()` reports near-zero misalignment.

## t006: The full gear train and motion work

Estimate: 2 h
Depends on: t005

Complete the going train per the reference table in approach.md §4 — ratios
may be re-factorised but the product from the minute arbor to the escape
arbor must be exactly 120 rev/h: third arbor (12-leaf pinion meshing the
72T minute wheel, 50T wheel), fourth arbor (10-leaf pinion, 40T wheel), and
the motion work carrying the hour hand: a 72T wheel on the minute arbor, an
idler, and a 6-leaf pinion on the hour tube, giving the hour hand exactly
1/12 of the minute hand's rate in the same direction. All wheels brass with
crossings, arbors darkened steel, everything turning from the time base with
exact integer ratios and directions alternating per mesh. Done: every
meshing pair keeps its exact ratio and direction at any two simulation
times and shows no slip or overlap in close-up at stepped times; the hour
hand visibly follows the minute hand at 12:1; the default view shows a
plausible skeleton train of meshing wheels.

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

Estimate: 2.5 h
Depends on: t007

Add the escape arbor: a 30-tooth escape wheel (asymmetric hook teeth from
the `gears.js` generator) with its 10-leaf pinion meshing the fourth wheel,
completing the 120:1 train, and the anchor: a shaft above the escape wheel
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
