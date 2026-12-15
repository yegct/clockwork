# Worklist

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
