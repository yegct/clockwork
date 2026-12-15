# t011 changes: tick-tock sound and the speaker toggle

- `src/sound.js` (new): plain Web Audio, synthesised entirely in code. On
  the first pointerdown or keydown anywhere the AudioContext is created or
  resumed, so sound begins only after the viewer has interacted. Each
  strike is a ~30 ms white-noise burst through a moderate-Q bandpass
  (2 kHz tick, 1.4 kHz tock) plus a low sine thump (170/140 Hz) with fast
  exponential decay, through a master gain of 0.12 (modest, dry). `beat(S)`
  fires one sound when `floor(S)` increments — tick on even beats, tock on
  odd — sharing the escapement's clock; it skips silently whenever muted or
  the context is not running, so `harness=1` (which never clicks) stays
  quiet and error-free, and a large step sounds only its latest beat.
- `src/index.html`: a speaker toggle button ("Sound: on" / "Sound: off",
  with aria-pressed) in the bottom preset row; it carries no `data-preset`,
  so the camera rig ignores it, and its label/attribute follow the mute.
- `src/main.js`: `audio.beat(S)` wired into the simulation update (so it
  fires inside `step()` under harness=1 and within a frame of the wall
  clock in real time); `__demo.sound()` returns
  `{muted, state, ticks, tocks, volume}` (counters count only sounds
  actually played; volume is the master gain) and `__demo.toggleSound()`
  flips the mute through the same path as the button.

Screenshots: sound-unlock shows the default view with the five-button row
("Sound: on") after the synthetic click — context running, three beats
fired tock/tick/tock in parity; sound-mute shows the row reading
"Sound: off" after the button click, the two muted beats silent;
sound-remute verifies `toggleSound()` mutes then unmutes with the context
still running. The scene itself is unchanged; all 21 regression views and
the generic checks pass (`harness check --all`: PASS).