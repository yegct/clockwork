# Reopen 2: notes → tasks

- `feedback/001-001-aa-silver-hands.md` → **t013**: the hour and minute hands
  and the centre cap get a silver, somewhat reflective material; the chapter
  ring, its marks and the hand tubes stay as they are.
- `feedback/002-002-second-hand.md` → **t014**: a slim silver second hand at
  the chapter-ring centre, stepping exactly one second per escapement beat
  (one revolution per minute), drift-free by construction (a pure function of
  S). Depends on t013 for the silver material.
- `feedback/003-003-weight-descent.md` → **t015**: the weight descends steadily
  (one full drop per hour of clock time), starts 55/60 of the way down at
  load, and is lifted back to the top automatically over ~half a minute at
  the bottom while the clock keeps running. This ends the fixed-height
  behaviour DESIGN.md no longer states, so t015 retires t004's weight-still
  measures.

None of the notes was already done or empty: the hands are grey steel (not
silver), there is no second hand, and the weight is held at a fixed height
(`WEIGHT_TOP_Y`, `weightHeight()` constant).

No questions to apply: `questions.md` does not exist — the run finished with
no open questions, and no note answers one.
