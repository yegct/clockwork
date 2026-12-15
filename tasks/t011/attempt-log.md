# t011 attempt log

## Attempt 1

- Read AGENTS.md, approach.md (§8 sound), LESSONS.md, machine profile, plan,
  locked checks. Key facts from the checks: `sound()` must expose
  `{muted, state, ticks, tocks, volume}`; counters count only sounds actually
  played; the speaker button must be a `button` without `data-preset` whose
  outerHTML changes on click; parity at `time=12:00` (S0 = 43200, even):
  beats 43201/43203 odd = tock, 43202 even = tick.
- Wrote `src/sound.js` (Web Audio: 30 ms noise burst through a 2 kHz/1.4 kHz
  bandpass + 170/140 Hz sine thump, master gain 0.12; context created on
  first pointerdown/keydown; beat hook fires on floor(S) crossings, silent
  skip when muted or not running; window pointerdown/keydown listeners;
  button #sound wired to the same toggle path as `toggleSound()`).
- `src/index.html`: added `<button id="sound">Sound: on</button>` to the
  preset row (no data-preset, so camera.js's rig ignores it).
- `src/main.js`: `createSound()`, `audio.beat(S)` in updateScene,
  `__demo.sound()` / `__demo.toggleSound()`.
- Next: run `harness check --view sound` (the platform risk the plan flags —
  whether a harness click lets the AudioContext reach "running" — is tested
  by the sound-unlock probe).

- `harness check --view sound`: all three views PASS on the first run. The
  platform risk did not materialise: after the harness's synthetic click the
  AudioContext reaches "running" (probe equals "running"), beats fire in the
  right parity (tock/tick/tock at time=12:00), mute silences and flips the
  button label (screenshots show "Sound: on" / "Sound: off"), toggleSound()
  round-trips, master gain reads 0.12. The bottom-UI-row region measures
  mean rgb(10,9,8), texture 1.542 — comfortably inside its bounds.
- Screenshots checked: the preset row now carries the speaker toggle and the
  scene is unchanged. Next: full `harness check`, then `--all`.
- `harness check`: PASS (3 sound views + 10 sampled regressions, startup
  0.4 s, frame time 0.8 ms). `harness check --all`: PASS (all 21 regression
  views too). No disputes, no retires needed — the new button row does not
  touch any earlier view's regions (the bottom-left dark reference in
  t010-pendulum-preset stays clear; the row is centred).
- LESSONS.md: added the verified platform fact that harness-synthesised
  clicks carry user activation (AudioContext reaches "running"); pruned
  wording elsewhere so the file shrank (1481 → 1380 chars).
- Wrote tasks/t011/changes.md. Attempt done; nothing left to polish.