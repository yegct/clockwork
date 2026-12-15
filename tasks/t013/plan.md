# t013 plan: Silver hands
Change: hour hand, minute hand and centre cap move from grey `handSteel`
(`src/dial.js`) to silver — brighter, cooler, more reflective; ring, batons,
ticks and tubes keep their materials, and shapes/positions/shadows/motion are
unchanged. Test hook: `window.__demo.materials()` → `{hands, brass, tube}`,
each `{color: [r,g,b] 0-255, metalness, roughness}`, for probes.
Risk: blades are a few pixels wide, so region means over them are diluted by
the background; the dial view's blade-strip vs ring-band comparison is a guard
(it passes already), and the material probes carry the proof — the hands must
read brighter than the brass, which the current grey does not. The kept t010
dial view's warm-brass region includes the hands only as a small fraction.
Result: bright, slightly cool blades against the warm ring in the dial view; a
close view shows the silver against the brass for review.