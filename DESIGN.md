# Clockwork

A skeleton regulator clock with its movement fully exposed: pendulum, escapement
and gear train in warm brass against a dark ground. The hands show the true
current time, and everything that moves is mechanically consistent with them.

## What the viewer sees

A wall-mounted clock movement: a slender dark backplate carrying frame plates
and a train of meshing brass wheels with darkened steel arbors. At the top of
the movement sits the drive drum with its cord; the cord runs down to a polished
brass weight that hangs beside the movement. An escape wheel is engaged
by an anchor — two pallets on a shaft whose crutch links to the pendulum — and
the pendulum, with a polished lens-shaped bob, swings below the movement. In
front of the movement an open chapter ring — a narrow brass ring carrying hour
marks and a minute track — holds the hour and minute hands on slender arbors.

The background is near-black, with a deep vignette at the edges. One strong key
light rakes across the movement, casting crisp gear-shaped shadows on the
backplate. The mood is a quiet, workshop stillness: nothing decorative beyond
the movement, the backplate and the weight.

## What the viewer can do

- Drag to orbit around the movement; scroll to zoom.
- Preset viewpoint buttons that glide the camera to a curated view:
  **Movement** (the default composed view), **Escapement** (close on the escape
  wheel and pallets), **Dial** (chapter ring and hands), **Pendulum** (low
  angle on the bob).
- Double-click returns the camera to the default view.
- A speaker toggle mutes and unmutes the sound.

There is no way to set the time: the hands always show the true current time.

## What moves and how it behaves

The pendulum swings at a steady two-second period — one beat per second, the
rhythm of a seconds pendulum. On each swing the anchor unlocks the escape
wheel, the wheel advances by exactly one tooth with a brief visible impulse,
and a pallet locks the wheel again until the next swing.

The gear train is exact. Every wheel turns at a fixed, precise ratio of the
hands' rotation, so meshing gears always interleave their teeth without
slipping, overlapping or moving impossibly, and always turn in the right
direction. The train carries the hands: the minute hand makes exactly one
revolution per hour and the hour hand one per twelve hours, and the time
displayed is the actual current time of the machine running the page. The
mechanism never drifts out of true time.

Pendulum swing, escapement release and train motion all proceed from the same
clock, so beat, tick and hands stay in perfect agreement.

The weight descends steadily as the clock runs, one full hour's worth of travel
from top to bottom; it starts near the bottom when the page loads, and when it
reaches the bottom it is quietly raised back to the top over half a minute —
automatically, with no winding by the viewer.

## Sound

A dry, woody tick on the pendulum's outward swing and a tock on the return,
each synced to one beat of the escapement — nothing else. Sound is on by
default and begins once the viewer has clicked or tapped the page at least
once; the speaker toggle mutes it. The volume is modest: the tick is present,
not loud.

## Scope

In: one clock; one pendulum; one anchor escapement; one gear train; chapter
ring and hands; hanging weight; orbit camera with four preset viewpoints; tick
sound.

Out: chiming or striking; multiple clocks or movements; time-setting; winding
or rewinding; anything loaded from the network; decorative elements beyond the
movement, backplate and weight.

## Limits

The clock is a single web page that runs in the browser. Nothing is loaded from
the network: images, sounds and data are generated in code, or are small files
made for the project. It must start within 15 seconds and run at 60 frames per
second at 1920x1200 on the owner's own computer.
