# t006 plan: full gear train and motion work

`gears.js` grows from one meshing pair to the whole going train (minute-arbor
wheel → third pinion/wheel → fourth pinion/wheel) plus the motion work (minute-
arbor wheel, idler, hour-tube pinion) carrying the hour hand at 1/12; arbors
T/F/E re-spaced so every centre distance is exactly m·(N1+N2)/2; wheels brass
with crossings, arbors darkened steel; `gears()`/`meshReport()` cover all parts.
Risks: layout is the implementer's — if the drum/backplate move to fit the
train, t004/t005 kept views may need retiring (decide at implementation; my
checks avoid layout, identifying parts by rate/teeth relations). The motion
work as literally toothed (72T→idler→6T) speeds the hour hand 12x, not 1/12x:
the functional spec wins, counts may be re-factorised (checks probe by rate).
Checks pin the reference factorisation (third 6x, fourth 30x minute rate).
The large new minute-arbor wheel must not hide the great-wheel/pinion mesh
t005's kept close-ups look at. Result: skeleton train of meshing brass wheels
visible; every pair holds exact ratio and direction at any two sim times;
meshReport misalignment ~0 after stepping; hour hand exactly 1/12 minute, same
direction.