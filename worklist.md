# Worklist

## t008a: Escape wheel and beat-locked wheel motion

Estimate: 1.5 h
Depends on: t007

Mount the escape wheel on the escape arbor t006 already placed (the exact
25-module centre distance from the fourth wheel — keep it there): a 30-tooth
escape wheel with asymmetric hook teeth from the `gears.js` generator, in its
own `src/escape-wheel.js` so `gears.js` stays under 400 lines, with its
10-leaf pinion meshing the fourth wheel and completing the 120:1 train.
Layer the wheel forward of the motion wheel's plane (the attempt found
z ≈ +0.045 works; deeper layers hide the escapement from the close view).
The wheel's rotation is the beat function, not a continuous rate: at each
whole-second crossing of `S` it unlocks and advances exactly one tooth
(`2π/30`) over ~0.2 s with a smoothstep impulse, then locks until the next
crossing; its phase is keyed to the fourth wheel by the existing solver.
Keep the fourth↔escape pair out of `meshReport()`/`gears()` — a locked wheel
cannot track a continuously turning driver, and t006's probes must pass.
Expose `__demo.escapement()` → `{wheelAngle, teeth, beats, locked,
beatProgress}`. The whole working implementation is in
`tasks/t008/attempt-1.patch` (applied cleanly in attempt 2;
`scratch/a1.patch` is a newline-fixed copy): apply its wheel, beat-function
and wiring part. Mounting the wheel also covers the top-left corner of the
kept view `t007-pendulum-low`, invalidating its `brighterThan` comparison —
the judge already ruled that measure retired (`tasks/t008/dispute-1.md`),
and a retirement only takes effect with a locked check, so this piece's own
checks must carry that ruling.

Done: `step(1)` advances `beats` by exactly 1 and the wheel by exactly one
tooth-space; the wheel is stationary between beats and unlocked only during
the impulse; a close view shows it as lit toothed metal; all train mesh
probes and t006's ratio checks still pass.

## t008b: Anchor, pallets and crutch

Estimate: 1.5 h
Depends on: t008a

Add the anchor: a shaft on a horizontal (z) arbor above the escape wheel
carrying two pallets that straddle the teeth, rocking with the pendulum
(`ka·sin(π·S)`, `ka ≈ 0.15 rad`), plus a crutch — a thin rod re-endpointed
each frame between a crank pin on the anchor arbor and a pin on the pendulum
rod near its suspension (`pendulum.js` exports the pivot; the attempt put
the crutch pin 0.16 below it). Phase the lock so a tooth tip rests on a
pallet locking face while locked: the attempt made the pallet faces arcs
centred on the anchor arbor, ±11° wide and sunk slightly below the tip
circle, and set the tooth phase in the wheel profile generator. Layer the
anchor forward of the motion wheel like the wheel and extend the escape
arbor stub forward for its cock — the attempt's `escapement.js` implements
all of this: apply the anchor part of `tasks/t008/attempt-1.patch`. Add
`anchorAngle` to `__demo.escapement()`.

Done: the anchor rests at zero where the pendulum crosses mid-swing, at full
throw at the half-second and at the opposite throw a half-period later; a
close view shows the pallets engaging the teeth with a visible impulse each
beat; t008a's beat-lock math is unchanged and t007's pendulum views still
pass.

## t009: Lighting, shadows, vignette and mood

Estimate: 1.5 h
Depends on: t008b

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