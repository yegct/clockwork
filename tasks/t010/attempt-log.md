# t010 attempt log (attempt 1)

## Setup read

- Scene facts for the poses (computed from src, not guessed):
  - dial group at (0, 0.33, 0); ring outer r 0.8, inner 0.66 (dial.js).
  - escape arbor ≈ (−0.756, −0.482); wheel r_tip ≈ 0.433, anchor arbor
    0.48 above it; t008's accepted escape-close view used
    pos (−0.45, −0.05, 1.7) / target (−0.75, −0.35, 0) — the task check's
    target tolerance (±0.6 of (−0.75, −0.35, 0)) is centred on exactly that
    framing, so the escapement preset reuses it.
  - pendulum bob rest centre (0, −1.30, 0.1) (PIVOT y −0.72, rod 0.58).
  - Orbit limits in camera.js: distance 1.2..10, polar 6.9°..99°. All four
    preset poses must sit inside them or controls.update() clamps the camera
    off the nominal pose (probe compares against the nominal pose).
- OrbitControls dispatches 'start' on pointerdown and on wheel → cancel the
  glide on 'start'. The checks' dblclick view dispatches synthetic
  MouseEvents (no pointer events), so it cannot trip the cancel; its
  synthesized dblclick does reach a canvas 'dblclick' listener.
- Regression risk: kept views t004-default / t004-weight-still measure the
  bottom strip [0.15,0.8,0.9,0.99] (brighterThan top-left corner by 2);
  t009-mood-default keeps both top corners and the bottom-right corner
  [0.88,0.85,1,1] ≤ 26. Plan: compact button row bottom-centre
  (x ≈ 0.37..0.63, y ≈ 0.95..0.99) — corners stay clear, strip overlap is
  small; measure and adjust if t004's strip tightens.
- cam=<name> applies the pose instantly (approach.md: "initial viewpoint");
  buttons / Digit1..4 / __demo.preset() / dblclick glide over 1.2 s sim time
  with smoothstep. Glide driven from simTime inside updateScene → step()
  finishes it deterministically; frozen simTime under harness=1 cannot move
  it between actions.
- A probe's preset(name) call restarts a glide, but probes never step and
  harness simTime is frozen, so a restarted glide sits at u=0: harmless.

## Work

- Implemented in one pass: camera.js gained PRESETS (movement = the default
  pose, escapement = t008's accepted close framing, dial square-on at
  (0,0.33,2.4), pendulum low at (0.45,−1.42,1.45) aiming at the bob rest
  centre), PRESET_ORDER/PRESET_KEYS, and createPresetRig (select/update/
  presets/preset; glide = smoothstep over 1.2 s of sim time from the current
  pose; cancel on OrbitControls 'start'; buttons via data-preset, Digit1..4
  on window keydown, dblclick on the canvas → movement). createControls now
  also accepts `cam=<preset>` (instant placement). index.html: #presets row
  (fixed, bottom-centre, container pointer-events:none, buttons auto, dark).
  main.js: rig created after fitShadowCamera, rig.update(t) inside
  updateScene, __demo.presets/preset.
- First measurement run: all 8 task views pass (dial/escapement/pendulum
  presets, glide-mid, key, button, dblclick, drag-cancel). Full check PASS,
  then `harness check --all` PASS (27 views), first try, no tuning needed.
- Screenshots checked: dial square-on with ring/hands centred; escapement
  close on wheel+anchor; pendulum bob centred from below with the train
  above; button row bottom-centre clear of every kept corner/strip measure
  (t004 strip still +8.8 over its corner, needs +2; t009 corners mean 3).

## Outcome

- PASS on attempt 1. No disputes, no retires. Frame time 0.8 ms median.