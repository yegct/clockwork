# t010 changes: preset viewpoints, glide and double-click reset

- `src/camera.js`: the four curated poses (Movement = the composed default
  view; Escapement = close on the escape wheel and pallets, the framing
  t008's accepted view used; Dial = square-on at the chapter ring and hands;
  Pendulum = low angle looking up at the bob) plus `createPresetRig`:
  selection from the DOM buttons, Digit1..4, `__demo.preset(name)` and the
  canvas double-click (back to Movement); a glide of camera position + orbit
  target over 1.2 s of simulation time with smoothstep easing, cancelled by
  any orbit drag or wheel ('start'); `cam=<name>` places a pose at once.
  All four poses sit inside the orbit limits so nothing clamps them.
- `src/index.html`: a compact dark button row (Movement/Escapement/Dial/
  Pendulum) fixed bottom-centre; the container takes no pointer events and
  the buttons are outside the canvas, so nothing leaks into the orbit
  controls; both screen corners the kept views measure stay clear.
- `src/main.js`: wires the rig (glide advanced from the simulation update,
  so `step()` completes it deterministically) and exposes
  `__demo.presets()` / `__demo.preset(name)` (returns the target pose).

Screenshots: dial-preset shows the ring, marks and hands square-on and
centred; escapement-preset the toothed wheel with the pallets above it;
pendulum-preset the polished bob from below with the train overhead;
glide-mid a pose between the default and dial views; button/key/dblclick
views land on their presets; drag-cancel shows the camera left mid-flight,
orbiting where the drag put it. All 8 task views and all 19 regression
views pass (`harness check --all`); frame time 0.8 ms median at 1920x1200.