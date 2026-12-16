# t014 attempt 1 — log

- Read task/plan/checks. Plan: second hand = pure stepped function of S
  (`secondAngle(S) = -2π/60 · floor(S)`, unwrapped, clockwise-negative), silver,
  on its own slender dark-steel tube coaxial at the ring centre, blade in front
  of the minute hand (minute cap top is z 0.127, so blade ~0.166); exposed as
  `hands().second`.
- Checks: second-dial (load probe + blade strip below centre, brighterThan the
  right-hand brass band by 5), second-step (Δ = -π/30 per beat, points at 31 s,
  minute hand unchanged rate), second-minute (step(60) ⇒ Δ = -2π).
- Layout notes: dial preset is square-on, ring centre at screen centre; blade
  strip region x 0.487..0.513, y 0.54..0.85 ⇒ world radius ~0.08..0.70 below
  centre, 33 px wide. Minute wheel (r ≈ 0.97, brass) is the backdrop behind
  the open ring — same view t013's silver regions passed from.

## Attempt 1 (passed first build)

- Implemented: `secondAngle(S) = -2π/60 · floor(S)` in time.js (stepped,
  unwrapped, pure of S; `hands()` now returns it), second hand in dial.js
  (slender silver blade tip 0.72 with flared tail, own 0.0075-radius
  dark-steel tube z 0.015..0.16, blade at z 0.166 in front of the minute
  hand's cap at 0.127, small silver cap on top), driven from main.js.
- First `harness check --view second`: all probes exact (load angle error 0,
  Δ = -π/30 per beat, Δ = -2π per 60 s, minute rate unchanged) and the blade
  strip region measured brightness 148 vs the brass band's 134.6 (want +5:
  got 13.4), texture 3.614. No tuning needed.
- Looked at the shots: the second hand reads as a thin silver needle below
  the centre at `time=12:00:30`, distinct from the broad minute/hour blades
  at 12. The small dark crescents at the dial hub are pre-existing (pixel-
  identical in t013's accepted silver-dial shot), not new.
- Note for later: at `time=12:00` (t013's kept views) the second hand points
  at 12 and lies along the minute blade; its silver only adds brightness
  there, and t013-silver-dial / t013-silver-close still pass.
- Full `harness check` PASS, then `harness check --all` PASS (30 views:
  3 task + 27 regression), no console errors, frame median 0.72 ms.
- Scratch: PIL crops of the centre (scratch/checks/) for eyeballing only;
  deleted after use.