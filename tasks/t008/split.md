# t008 split

## Where the attempts got stuck

- The code worked: attempt 1 passed all 16 t008 measures and 12 of 13
  regression views first try; attempt 2 re-applied the patch (cleanly) and
  passed everything except one measure.
- That measure: t007-pendulum-low's bob-region `brighterThan` comparison —
  the new escape wheel's lit teeth cover the view's top-left corner (46.1
  vs ≤ 13.7); the corner was empty black ground in t007. No correct wheel
  position, size or z layer avoids it.
- The judge upheld the dispute and wrote the retirement
  (`tasks/t008/retire.json`), but retirements take effect only when a
  task's checks are locked; t008's were locked before the ruling, so the
  harness never applied it. Both attempts failed on that single measure
  with nothing session-side left to change.

## How the pieces get past it

- t008a/t008b get freshly drafted and locked checks; t008a (which mounts
  the wheel and covers the corner) carries the already-ruled retirement in
  its own `retire.json` at plan time, where the lock applies it.
- The seam matches the work: t008a = escape wheel + pinion + beat-locked
  motion + `escapement()` (train completion and the time model); t008b =
  anchor + pallets + crutch + lock phasing (attempt 1's rework — z
  layering, pallet-face width — was all here).
- The whole working implementation is `tasks/t008/attempt-1.patch`
  (applies cleanly; `scratch/a1.patch` is a newline-fixed copy); each
  piece applies its part.