# t013 changes: Silver hands

What changed (material only; shapes, sizes, positions, shadows, motion
untouched):

- `src/materials.js`: new shared `silver` material — cool bright colour
  (0xe0e4ea), metalness 1.0, roughness 0.3.
- `src/dial.js`: the hour hand, the minute hand and the minute hand's centre
  cap now use `silver` instead of the local grey `handSteel` (0x9ba1ab,
  metalness 0.5, roughness 0.32), removed. The chapter ring, its batons and
  minute ticks (brass / polished brass) and the hands' tubes (darkened steel)
  keep their materials.
- `src/main.js`: new test hook `window.__demo.materials()` →
  `{hands, brass, tube}`, each `{color: [r,g,b] 8-bit sRGB, metalness,
  roughness}`, read live from the shared instances.

What the screenshots should show:

- `silver-dial` (time=12:00, cam=dial): the hand blades read as bright,
  slightly cool silver-white against the warm brass ring and gold train —
  the blade-strip region measures ~82 brightness above the ring-band region
  beside them (check wants 8+); the ring band region stays warm brass.
- `silver-close` (free camera at the ring top): the cool silver blade against
  the warm brass band, close up, for review; the blade strip shows detail.
- `t010-dial-preset` regression: the same composed dial view as before, now
  with silver hands; ring, marks and train unchanged.

Probes (materials()): hands-vs-brass luminance +63.6 (want ≥15), hands
coolness B−R +10 (want ≥−10), brass warmth R−B 126 (want ≥60), hands-vs-tube
luminance +157.7 (want ≥60).

Verification: `harness check` PASS; `harness check --all` PASS (27 views,
0 failures); frame time 0.71 ms at 1920x1200. One experiment: roughness
0.2 → 0.3 made the close-view blade read pale silver instead of mid-grey
(the square-on face mirrors the dark wall behind the camera at 0.2); the
dial view was unchanged by it.