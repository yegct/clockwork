# t011 plan: tick-tock sound and the speaker toggle

- New `src/sound.js` (plain Web Audio): on the first pointerdown/keydown
  create or resume the AudioContext; synthesise in code a dry woody tick
  (short noise burst through a ~2 kHz bandpass plus a low thump, fast decay)
  and tock (~1.4 kHz, lower thump) through a modest master gain (~0.12).
  Beat hook: when `floor(S)` increments, fire tick (even beat) / tock (odd);
  skip silently whenever the context is not running or sound is muted, so
  `harness=1` without a gesture never errors.
- `main.js`: wire the beat hook into the update; extend `__demo.sound()` to
  `{muted, state, ticks, tocks, volume}` — the done description (sounds fire
  in exact beat sync; volume modest) is unverifiable from `{muted, state}`
  alone, so the checks read the per-sound counters and the master gain.
  `toggleSound()` flips mute (button and API share one path) and returns the
  new state object.
- `index.html`: a speaker toggle button in the bottom UI row with the preset
  buttons — a `<button>` without a `data-preset` (e.g. `id="sound"`), its
  label/icon or aria state visibly reflecting mute so the flip is checkable.
- Risk: headless Chromium must let an AudioContext reach "running" after a
  real harness click (js-dispatched events carry no user activation); a
  draft probe tests the platform before the locked checks rely on it.
- Result: after a synthetic click the context runs; every escapement beat
  fires exactly one sound, tick/tock alternating by parity; mute silences
  and flips the button; no console errors.