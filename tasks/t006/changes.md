# t006 changes — the full gear train and motion work

`src/gears.js`
- `layoutArbors(drum, minute)`: places third/fourth/escape/motion arbors at
  exact centre distances (42m/30m/25m/20m) from the shared module m fixed by
  the 80T/10T great-wheel pair; angles −50°/180°/175°/−168°.
- `createTrain` now builds ten parts in five meshes: great wheel 80T →
  minute pinion 10T; minute wheel 72T → third pinion 12T; third wheel 50T →
  fourth pinion 10T; motion work minute pinion 10T → motion wheel 30T, motion
  pinion 8T → hour wheel 32T ((10·8)/(30·32) = 1/12, two meshes ⇒ hour turns
  with the minute arbor). Rates +1/8, −1, +6, −30, +1/3, −1/12 rev/h.
- Phase chain solves each mesh from its driver; wheel+pinion pairs keyed to
  one arbor share a phase. `meshReport` covers all five pairs.
- Hour wheel carries a dark-steel sleeve (r 0.021..0.026, z −0.026..0.014)
  bridging it to the dial's hour tube; bore rides the minute-arbor stub.
- Minute wheel: six open crossings (phase 0, width 0.26 rad) whose openings
  pass over all four pillars, the fourth-arbor stub and the motion stub.

`src/movement.js`
- Backplate front moved to z −0.22; bridge bars 0.024 deep, top bridge and
  posts 0.03 deep (they sweep under the minute wheel's tooth circle).
- Bottom pillars moved to (±0.74, −0.15) (clear the fourth wheel's teeth, sit
  in minute-wheel crossings); motion-arbor pivot added.
- Drum/cord/weight moved forward to z 0.10: the weight's lathe body (r ≤
  0.106 about the cord line) previously overlapped the third wheel's plane;
  forward, it clears every wheel band and the ring.

No earlier kept view needed retiring: all t001–t005 regression views pass.