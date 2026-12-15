# t007 changes: the pendulum

- New `src/pendulum.js`: the seconds pendulum. A dark-steel suspension
  bracket (mount plate under the backplate's bottom edge + arm forward to
  the suspension at (0, −0.72, 0.10), the depth the escapement will take),
  a slender rod, a polished-brass biconvex lens bob (lathe of two circular
  caps, axis along z so the round face reads front-on) with ferrule and
  rating nut. The swing is θ = 0.07·sin(π·S), a pure function of the
  displayed time: period exactly 2 s, zero crossings at whole seconds,
  extremes at half-integers; rod and bob cast shadows.
- `src/main.js`: wires the pendulum into the scene and the per-frame
  update; adds `__demo.pendulum()` → `{angle, amplitude, period}` and
  `__demo.pendulumBob()` → world `{x, y, z}` of the bob centre (the hook
  approach.md asks to document; approach.md itself may not be edited from
  an implement session, so it is documented here and in the attempt log).
- `src/camera.js`: the composed default view widened (pos 1.6,1.0,2.6 →
  2.4,1.34,3.9; target y 0.33 → 0.26) so the pendulum hangs in frame below
  the movement, as the task requires. All kept default-camera regressions
  still pass with margin (t002 ring 39.4/texture 2.9, t003 35.2/2.4,
  t004 top strip +15.9, bottom strip +5.3); the bottom strip now carries
  the bob and the cord, the weight sits just above it.

Screenshots should show: in `pendulum-beat` (default view, 12:00) the whole
movement with the pendulum hanging below it — rod, lens bob and rating nut
against the black ground; in `pendulum-low` the polished bob close up under
the overhanging gear teeth, lit warm against the black. Probes confirm the
2 s period, 0.07 rad amplitude, exact float-precision periodicity over 600 s
of stepping, and the bob hanging below the backplate edge in the movement's
plane. `harness check` and `harness check --all`: PASS.