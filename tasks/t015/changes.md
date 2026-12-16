# t015 changes: the weight descends and is lifted again

What changed in `src/`:

- `movement.js`: the weight's height is now a pure function of simulation
  time (`weightYAt(t)`): steady descent of the full path (1.1 world units)
  over 3600 s of clock time, starting 55/60 of the way down at load (so it
  reaches the bottom at 300 s), a linear 30 s lift back to the top at the
  bottom, then the hour of dropping again, cycling. The path top is the old
  rest height (-0.22); the cord is a unit cylinder re-endpointed drum-to-
  weight-neck every frame (`update(t)`), so it stays attached as the run
  lengthens and shortens. `weightHeight()` still exposes the weight's y.
- `main.js`: `updateScene` calls `movement.update(t)`; `fitShadowCamera`
  takes a `pathBox` (the weight mesh's whole travel) so the one-time boot
  fit covers the entire descent-and-lift path without growing the fitted
  bounds (t009's tight-fit probe still passes).

No changes to the time model: hands, beats, pendulum and sound track S
through the lift untouched.

What the screenshots should show:

- `weight-low` / `weight-close`: at the bottom of the path the weight hangs
  in the lower frame (close view: cord running into its neck), clearly
  lower than at any earlier build.
- `weight-high`: after the lift the weight is back at its rest height,
  cord attached — the two heights are plainly different.
- `weight-cycle` / `lift-clock`: the drop is steady and takes a full hour,
  the lift completes within ~30 s of the bottom, beats and the minute hand
  keep running through the lift, and the cycle repeats.
- Kept views (t012 default pair, t009 mood/shadow, t011 UI band) still
  pass; t004-weight-still's "never changes" probe is retired by this task.