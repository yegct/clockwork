# t008b plan: anchor, pallets and crutch

Port the working anchor from the t008 attempt (newline-fixed copy `scratch/a1.patch`)
into the current `escapement.js`: a crescent band plus two pallet arms on a
horizontal (z) arbor above the escape wheel, a crank pin and a crutch rod
re-endpointed each frame to a pin on the pendulum rod (export `PIVOT` from
`pendulum.js`, pin 0.16 below it), the pallet cock standing off the escape
arbor, and `anchorAngle` in the `escapement()` state. The anchor rocks as
ka·sin(π·S) (ka ≈ 0.15) in phase with the pendulum. t008a's beat function and
tip phase (entry pallet at 60°) stay untouched, so the pallets drop onto the
teeth already phased; the wheel/anchor layering (forward of every wheel,
behind the hands) is already in place.

Risk: the crutch is a long rod crossing the movement's front. It enters
t007's kept `pendulum-low` view, but that view's only region measure was
already retired by t008a (its escape wheel lights the comparison corner;
ruled in tasks/t008/dispute-1.md), so no new retirement is needed. t008a's
kept escape-close wheel region should survive: the cock bar over it is thin
and the wheel stays lit and toothed. The anchor's on-screen look (pallets on
the teeth) is implementation-dependent, so it is checked with probes of the
rock plus a kept close view for the reviewer, not predicted pixels.

Result: a close view shows a dark-steel anchor straddling the wheel's top
teeth, tips resting on the pallet locking faces at rest and rocking with a
visible throw each beat; probes show rest at whole seconds, full throw at the
half-second, the opposite throw a half-period later, and unchanged beat-lock
math.