# t008b attempt log

## Attempt 1

- Ported the t008 attempt's anchor (crescent band + two pallet arms on a
  z-arbor at C + (0, 0.48)), crank web + pin, static cock off the escape
  arbor (z 0.063..0.088), crutch rod re-endpointed each frame to a pin 0.16
  below the pendulum suspension, and `anchorAngle` (KA 0.15·sin(π·S)) into the
  current `escapement.js`. t008a's beat function and tip phase untouched.
- `pendulum.js`: exported `PIVOT` (was module-private). `main.js`: doc
  comment for `escapement()` now mentions anchorAngle. Wiring (update call,
  escape stub to z 0.06) was already done by t008a.
- First `harness check --view anchor-rock,pallet-close`: every probe and the
  pallet-close region passed on the first build (anchor rest 0, throw 0.15,
  phase ok, beat math unchanged to 1e-12; region texture 1.691, 38.9 brighter
  than the black corner). Zoomed crops (scratch/zoom/*.png) confirm the
  close view shows the crescent band + both pallet arms down in the tooth
  zone, the cock bar on the escape arbor and the crutch rod to the pendulum
  pin; the default view shows the anchor straddling the wheel with the
  crutch running down to the rod. No tuning needed.
- Full `harness check`: RESULT: PASS (10 of 15 regression views sampled,
  all ok; state banked). Note: a background `harness check --all` launched
  with an explicit `timeout` parameter was SIGTERM'd after ~1 s and emptied
  the previous run's shots dir; relaunching it plain (background, no
  timeout param) works.
- `harness check --all`: RESULT: PASS, all 15 regression views + both task
  views (banked 290f057631). Looked at t008a-escape-close (wheel still lit
  and toothed under the thin cock bar; region texture 1.707) and
  t007-pendulum-low (crutch enters from the top, joins the rod above the
  bob; bob untouched). No disputes, no retirements needed.