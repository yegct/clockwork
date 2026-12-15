# t008a replan

One change: refined the t008b entry in `worklist.md`.

- t008b said "apply the anchor part of `tasks/t008/attempt-1.patch`", but
  t008a delivered its piece by rewriting `src/escapement.js`,
  `src/escape-wheel.js`, `src/gears.js`, `src/main.js` and
  `src/movement.js` instead of applying the patch. Verified: `git apply
  --check scratch/a1.patch` now fails (files already exist, gears/main/
  movement hunks do not apply). The entry now says to **port** the patch's
  anchor/pallet/crank/crutch/cock/lock-phasing code into the current
  `escapement.js`, so the implementer doesn't lose time on a failing apply.
- Corrected the pivot note: `src/pendulum.js` does **not** yet export the
  pivot (t008a deliberately left it to t008b); the entry now says t008b adds
  the export.
- Noted that t008a keyed the wheel's tooth phase to the entry-pallet angle
  (60°), so the pallets drop in without re-phasing (from t008a's
  changes.md).

Everything else left as is: no owner notes, no skipped tasks, t008a passed
first try with a clean verdict. Estimates and order unchanged (t008b is
still the anchor counterpart of t008a, comparable in size; 1.5 h stands).
LESSONS.md pruned of nothing — all six entries are current platform facts
(the lock-time retire.json rule was just re-confirmed by t008a). No
questions exist, so `questions.md` needs no answer markers. `approach.md`
still matches the architecture; the pending `anchorAngle` addition is
carried by the t008b task text.