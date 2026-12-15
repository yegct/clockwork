# t010 plan: preset viewpoints, glide, double-click reset

- camera.js: four poses (Movement = current default; Escapement close on
  wheel+pallets; Dial square-on at the ring; Pendulum low on the bob), glide
  pos+target over 1.2 s sim time with smoothstep easing, cancel on drag,
  double-click reset to Movement.
- index.html: compact dark button row bottom-centre/left — kept views check
  the corners vignette-to-black, keep them clear; buttons take their own
  pointer events, no fall-through to OrbitControls.
- main.js: Digit1..4, cam=<name>, __demo.presets()/preset(name) (returns the
  target pose — checks use it as a pose getter after arrival); double-click
  reset listens on canvas `dblclick`, which the checks fire for real.
- Glide runs on simulation time so step() finishes it; result: four curated
  framings as own views, mid-glide poses between start and end, drag cancels,
  double-click returns to Movement.