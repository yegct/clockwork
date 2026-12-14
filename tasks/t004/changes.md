# t004 changes

- New `src/materials.js`: shared brass, polished brass, darkened steel and
  near-black plate materials. `src/dial.js` now imports the first three
  (identical values, so the dial looks unchanged).
- New `src/movement.js`: the movement's static skeleton — a slender rounded
  dark backplate behind everything (shadow-receiving), four brass standoff
  pillars around the dial, a top bridge on two posts carrying the drum-arbor
  boss, the brass cord drum with flanges and a cord wrap in its groove, a
  train bridge with pivot bosses and arbor stubs at the minute (ring
  centre), third, fourth and escape arbor positions of approach §4, the cord
  hanging straight down just clear of the chapter ring's right edge, and a
  polished-brass lathe weight (neck + bob profile) at rest from the cord's
  end.
- `src/main.js`: adds the movement group and exposes `__demo.weightHeight()`
  (the weight's world y).
- The weight's height is a fixed constant: no descent, no winding. Nothing
  in the movement animates in this task; the wheels that fill the arbors
  arrive in t005/t006.

What the screenshots should show:

- default / weight-still: dark backplate and bridges behind the brass
  chapter ring; drum and top bridge rising above the dial against the black
  ground; cord running down beside the movement to the polished-brass
  weight hanging low at the right, identical before and after 120 s of
  stepping (probe Δ = 0).
- backplate-centre (time=06:30): the dark backplate and the train-bridge
  bosses showing through the open ring centre, brighter than the black
  ground.
- Hand and chapter-ring shadows already fall on the backplate (the key
  light has cast shadows since t001; t009 refines the mood).