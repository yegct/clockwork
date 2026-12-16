# Approach: Clockwork

Technical plan for the whole project, from `DESIGN.md`. This file is the
implementers' shared memory: architecture, the time model, the gear-train
mathematics, URL parameters, the `window.__demo` surface, and the definition
of done.

## 1. Architecture

Single page, three.js r187 only (`'three'` + `'three/addons/...'`), bundled
from `src/main.js` into one HTML file. The scene is small (a few dozen
meshes), so no batching/LOD work is needed; the budget concern is the shadow
map, kept to one light at 2048².

Modules in `src/` (each well under 400 lines):

- `index.html` — page template: canvas container, UI (four preset buttons,
  speaker toggle), the vignette overlay div, and `<!-- HARNESS:BUNDLE -->`.
- `main.js` — boot: renderer, scene, camera, lights, environment, the
  requestAnimationFrame loop, the harness test contract, URL parameters,
  resize handling, wiring between modules.
- `time.js` — the single clock: simulation time, the wall-clock time base,
  hand angles, beat scheduling, pendulum phase. Everything time-based is a
  pure function of this.
- `gears.js` — geometry generators (gear/pinion/escape-wheel profiles as
  `THREE.Shape` → `ExtrudeGeometry`, arbors, lathe profiles) plus the train
  layout and the ratio/phase solver (Section 4).
- `movement.js` — assembles the movement: backplate, frame plates/bridges,
  pillars, drum + cord + weight, chapter ring + marks + hands, motion work,
  and the wheel train from `gears.js`.
- `pendulum.js` — the pendulum: suspension bracket, rod, lens bob
  (built in t007).
- `escapement.js` — escape wheel mounting, anchor (pallets + crutch) and
  the beat-locked escape-wheel motion (Section 5); the crutch links to the
  pendulum rod in `pendulum.js`.
- `camera.js` — OrbitControls, the four preset poses, the glide animation,
  double-click reset, keyboard shortcuts.
- `sound.js` — Web Audio tick/tock synthesis, first-gesture unlock, mute.
- `materials.js` — shared materials: brass, polished brass, darkened steel,
  dark plate, plus the canvas-generated cord/texture helpers if any.

Data flow: **one simulation clock** (`time.js`) → pure functions → object
transforms each frame. Nothing accumulates state from frame to frame except
`simTime` itself, which makes the whole mechanism drift-free by construction
and makes `step()` exact.

### Test contract

- `window.__demo.ready` — `true` after the first rendered frame.
- `window.__demo.frame` — incremented once per rendered frame (rAF keeps
  running in both modes).
- `window.__demo.step(seconds)` — advances `simTime` and immediately runs
  the update (transforms), so a probe right after `step()` sees the new
  state; rendering happens on the next rAF.
- `harness=1` in the URL: `simTime` advances **only** through `step()`; the
  loop keeps rendering but adds no real-time delta. Without `harness=1`:
  `simTime` is computed each frame from `Date.now()` minus a load-time
  origin, so the hands track the wall clock exactly and never drift.
- OrbitControls is created with `enableDamping = false` so camera state is
  deterministic (no frame-rate-dependent inertia); `controls.target` is set
  after construction, then `controls.update()` (per the machine profile).

## 2. URL parameters and `window.__demo`

URL parameters (all optional; documented here as the harness requires):

- `cam=movement|escapement|dial|pendulum|free` — initial viewpoint.
  `movement` is the default composed view. With `cam=free`, `pos` and
  `target` place the camera.
- `pos=x,y,z` and `target=x,y,z` — camera position and orbit target
  (world units), used with `cam=free`.
- `time=HH:MM`, `time=HH:MM:SS` or `time=<seconds-since-midnight>` —
  overrides the hands' time base (default: the machine's true local time).
  This is a test/preview hook only; there is no in-page way to set the
  time. The pendulum/beat phase derives from the same base, so everything
  stays consistent.

`window.__demo` (beyond the contract):

- `camera()` → `{x, y, z, tx, ty, tz}` (position and orbit target).
- `simTime()` → simulation seconds since load; `timeBase()` → the base
  seconds-since-midnight at load; `nowSeconds()` → current base seconds.
- `hands()` → `{minute, hour, second}` in radians (convention: positive
  rotation is counter-clockwise as seen from the front (+z), so the clock
  hands, which turn clockwise, have negative angles whose magnitude grows
  with time; `second` steps exactly one second's worth of rotation at each
  whole-second crossing, `= -(2π/60)·floor(S)`).
- `pendulum()` → `{angle, amplitude, period}` (period is exactly 2 s);
  `pendulumBob()` → world `{x, y, z}` of the bob centre.
- `escapement()` → `{wheelAngle, teeth, beats, locked, beatProgress,
  anchorAngle}` (`beatProgress` 0..1 through the current beat; `locked` true
  outside the impulse window; `beats` = integer beats elapsed; `anchorAngle`
  = the anchor's current rock, rad).
- `gears()` → per-rotating-part `{name, teeth, angle, ratePerHour}` for
  every wheel and pinion; `meshReport()` → `{pairs, worstMisalignment}`
  computed from the current angles (tooth-into-gap alignment error per
  meshing pair, worst over pairs).
- `weightHeight()` → current world y of the weight (it descends and is
  lifted again on a cycle — a pure function of simulation time, §6).
- `presets()` → list of preset names; `preset(name)` → glides the camera
  to that preset (same as clicking its button), returns the target pose.
- `sound()` → `{muted, state, ticks, tocks, volume}` (`state` = AudioContext
  state; `ticks`/`tocks` count the sounds actually played; `volume` = the
  master gain); `toggleSound()` → flips mute, returns the new state.
- `lighting()` → shadow type/map size, tone mapping, exposure, environment
  intensity, background, caster/receiver counts, the fitted shadow bounds
  and the vignette overlay's state.

## 3. The time model (the heart of correctness)

Let `t` = `simTime` (seconds since load) and `S(t)` = displayed time in
seconds-since-midnight:

- No `time=` parameter: `S0` = the machine's local time at load
  (`Date`), and `S(t) = S0 + t`. In real-time mode `t` comes from
  `Date.now()` deltas (exact wall-clock tracking); under `harness=1` only
  `step()` moves `t`.
- With `time=` parameter: `S0` = the parameter value.

Everything is a pure function of `S`:

- **Hands** (clockwise from the front = negative rotation about +z):
  - minute: `θm = −2π · (S mod 3600) / 3600` (1 rev/hour),
  - hour: `θh = −2π · (S mod 43200) / 43200` (1 rev/12 h).
  Because they are pure functions of `S`, the mechanism cannot drift; a
  check can advance `step(900)` and require the minute hand to have moved
  exactly a quarter revolution (π/2 rad), or `step(3600)` exactly one
  revolution.
- **Beats**: a beat occurs whenever `S` crosses an integer second — i.e.
  ticks land on whole wall-clock seconds. Beat index `n = floor(S)`;
  even `n` = outward crossing = **tick**, odd = **tock**.
- **Pendulum**: `θp(S) = A · sin(π · S)` with amplitude `A ≈ 0.07 rad`
  (≈4°, bob travel clearly visible). Zero crossings (mid-swing) at integer
  `S` — the moment of escapement release — extremes at half-integers.
  Period is exactly 2 s for any `A` because the angle is scripted.
- **Escapement** (Section 5) and **every gear** (Section 4) are likewise
  functions of `S` (or of the beat count), so beat, tick, train and hands
  agree by construction.

## 4. The gear train

### Geometry

All wheels share one module `m` (tooth size), so pitch radius `r = m·N/2`
and any meshing pair's centre distance is exactly `m·(N1+N2)/2`. Gear
profiles are generated as `THREE.Shape` point loops (root arc → flank →
tip → flank, tooth centred on local angle 0) with a centre hole (and
optionally 4–5 lightening holes) as `Shape.holes` (opposite winding), then
`ExtrudeGeometry` (small or no bevel; bevel can self-intersect at tooth
tips — prefer `bevelEnabled: false` and rely on lighting). Escape-wheel
teeth are asymmetric hook/club teeth from the same generator with a
different profile. Arbors are darkened-steel cylinders; wheels and pinions
are brass.

### Ratios (locked) and layout (adjustable)

The train is the real going-train layout: barrel/drum → minute (second)
arbor → third → fourth → escape, plus the motion work to the hour hand.
Ratios below are exact integers; tooth counts are a reference — the
implementer may resize wheels/arbors for composition as long as **every
meshing pair keeps its exact ratio, the module is shared, and centre
distances equal `m·(N1+N2)/2`**:

| Arbor | Parts | Mesh (ratio) | Rate rel. to minute arbor |
|---|---|---|---|
| D (top, drum) | cord drum + great wheel GW 80T | GW→PM (80:10 = 8:1) | −1/8 rev/h (1 rev / 8 h) |
| M (chapter-ring centre) | minute hand, wheel WM 72T, pinion PM 10T | — | +1 rev/h |
| T (third) | pinion P3 12T, wheel W3 50T | WM→P3 (72:12 = 6:1) | −6 rev/h |
| F (fourth) | pinion P4 10T, wheel W4 40T | W3→P4 (50:10 = 5:1) | +30 rev/h |
| E (escape) | escape wheel 30T, pinion PE 10T | W4→PE (40:10 = 4:1) | −120 rev/h |

The three minute→escape ratios multiply to 6·5·4 = **120 rev/h = 1
rev/30 s**, which with a 30-tooth escape wheel is exactly **one tooth per
second** — one tooth per beat. The drum stage (8:1) puts the drum at 1
rev/8 h, slow enough to read as "hauling the weight". Signs alternate per
mesh, as they must. Tooth counts are a reference: the implementer may
resize wheels and re-space arbors for composition, but must keep **the
product of the three stage ratios exactly 120** (any exact factorisation,
e.g. 6·5·4 or 10·4·3 or 8·5·3), the shared module, and the 30-tooth escape
wheel (that count is what ties "1 tooth per beat" to the rate).

**Motion work (hour hand)** — as built (t006): a compound motion. A 10T
motion pinion on the minute arbor (the same pinion that meshes the great
wheel) drives a 30T motion wheel on a separate motion arbor; an 8T motion
pinion coaxial with that wheel drives a 32T hour wheel on the hour tube
(coaxial with the minute arbor, hour hand on top). Ratio (10·8)/(30·32) =
1/12; two external meshes ⇒ the hour turns the same direction as the minute
at exactly 1/12 speed. (The literal 72T→idler→6T layout would speed the
hour hand up 12×, not down 12×; the functional spec wins, so the counts
were re-factorised.)

**Built layout (t004–t006)**: all arbors sit at exact centre distances from
the shared module m (fixed by the 80T/10T great-wheel pair): third 42m,
fourth 30m, escape 25m from the fourth (mount pre-placed for t008), motion
arbor 20m from the minute arbor. The backplate front is at z −0.22 and the
drum, cord and weight hang forward of the wheel plane (z 0.10) so the weight
clears every wheel band, the ring and the hands.

### Phase solver (why teeth never slip or overlap)

`gears.js` contains a small solver: given the arbor positions (from the
layout), tooth counts and rates, it computes each arbor's initial angle
`θ0` so that at `S = S0` every meshing pair is aligned — where one wheel
has a tooth centred on the line of centres, the mate has a gap centred on
it (mod one tooth pitch). Angles are then `θ(S) = θ0 + ω·(S − S0)` in
float64: with exact integer ratios and equal module, correct alignment at
one instant is correct at all instants — meshing without slipping,
overlapping or impossible motion is guaranteed, and directions alternate
automatically per mesh. `meshReport()` recomputes the alignment error from
the live angles for checks. The escape wheel's phase is set by the same
solver against its pinion, then the beat function (Section 5) steps it.

## 5. Escapement and pendulum

- **Anchor**: pivots on a horizontal (z) arbor above the escape wheel; two
  pallets curve down to straddle ~5–7 teeth. It rocks with the pendulum:
  `θa(S) = ka · sin(π·S)`, `ka ≈ 0.12–0.2 rad` (tuned so pallets visibly
  enter/exit the teeth). A **crutch** — a thin rod from a crank pin on the
  anchor arbor down to a pin on the pendulum rod near its suspension — is
  re-endpointed each frame between the two moving points (rigid link,
  small angles: the lockstep above is the honest idealisation).
- **Pendulum**: suspension bracket below the movement, slender rod, polished
  lens-shaped bob (LatheGeometry of a biconvex profile, or a squashed
  sphere), swinging in the x–y plane (side-to-side as seen from the front),
  same plane/depth as the escapement.
- **Escape-wheel motion** (beat-locked): with `Δ = 2π/30` and beats at the
  integer values of `S`, `θe(S) = Δ · (number of beats elapsed + u)`,
  where `u` is a smoothstep ramp 0→1 over `[b, b + 0.2]` for the beat at
  `b = floor(S)`'s start — i.e. at each whole-second crossing the wheel is
  unlocked, advances **exactly one tooth** over ~0.2 s (the visible
  impulse), then locks on the opposite pallet until the next crossing.
  Phase it so that at lock instants a tooth tip rests on a pallet locking
  face (tune against the close-up view; `escapement().beatProgress`
  exposes the state).
- Sound fires exactly at beat crossings (Section 8), so tick/tock, pallet
  lock and train motion share one clock.

## 6. Geometry and materials plan

- Backplate: slender dark plate (BoxGeometry or extruded rounded shape),
  `receiveShadow`. Frame plates/bridges: dark brass bars/cock plates with
  pivot bosses carrying the arbors; a few pillars for the skeleton look.
- Drum: cylinder with a subtle flange; cord: thin dark cylinder from drum
  down to the weight (straight run beside the movement), re-endpointed
  drum-to-weight-neck every frame so it stays attached as the run lengthens
  and shortens; weight: polished brass lathe profile (classical bob shape
  with neck) whose height is a pure function of simulation time
  (`weightYAt(t)`, t015): starts 55/60 of the way down at load, descends
  the full path (1.1 world units, top = the old rest height −0.22) over
  3600 s of clock time, is lifted linearly back to the top over 30 s at the
  bottom, then drops again, cycling. No winding. The shadow camera is
  fitted once at boot to the weight's whole travel (a `pathBox` override
  in `fitShadowCamera`), without growing the fitted bounds.
- Chapter ring: open brass ring (extruded annulus or lathe) in front of the
  movement: 12 hour marks (batons) + 60 minute ticks (InstancedMesh of
  small boxes). Hour + minute hands: extruded tapered shapes (minute
  slender with a counterweight tail; hour shorter, spade-ish), on slender
  arbors/tubes in front of the ring (hour behind minute).
- Materials: brass `MeshStandardMaterial` (colour ≈ 0xC9A24B, metalness
  ~0.85, roughness ~0.35); polished brass (bob, weight) metalness 1.0,
  roughness ~0.12; darkened steel arbors (≈0x3A3D42, metalness 0.9,
  roughness 0.45); backplate near-black (≈0x303034 as built in t009 — at
  0x141416 the gear shadows could not be read — roughness 0.8).
  **Metals need an environment**: `RoomEnvironment` via `PMREMGenerator`
  assigned to `scene.environment`, with `scene.environmentIntensity`
  dialled low (~0.3–0.5) for the dark workshop mood (both exist in r187).
  Colour textures (none planned beyond canvas-generated helpers) would need
  `SRGBColorSpace`; data textures stay linear (machine profile).

## 7. Lighting and mood

- `scene.background` = near-black (e.g. 0x050506); no fog needed.
- **Deep vignette**: a DOM overlay div above the canvas with a radial
  gradient (transparent centre → ~55% black at the corners),
  `pointer-events: none`. It sits above tone mapping, costs nothing, and
  shows in screenshots.
- **One strong key light**: DirectionalLight raking across the movement
  from the upper side (as built in t009: position (3.5, 4.6, 3.0) aimed at
  the movement), intensity 4.6, `castShadow` with `PCFShadowMap` (the only
  type that works here; "crisp" comes from the shadow camera being fitted
  tightly to the clock at boot — `fitShadowCamera` projects each mesh's own
  world-bbox corners into the light's view space, ~2.3 × 4.2 — plus the
  2048² map), bias tuned to avoid acne on the backplate.
  Wheels/anchor/pendulum cast; backplate and bridges receive — the result
  is the gear-shaped shadows the design asks for.
- Low fill: HemisphereLight 0.3 intensity (cool sky / warm ground) so
  shadow sides read without killing the mood; metals take nothing from it,
  so the brass warmth is untouched; the environment map adds specular life.
- `renderer.toneMapping = ACESFilmicToneMapping`, exposure ~1.0–1.2
  (profile: ACES deepens the shadows — right for this mood); remember the
  background colour is **not** tone mapped (profile), so pick it as the
  final hex you want on screen. `outputColorSpace` default sRGB is fine.

## 8. Sound

Plain Web Audio (no three.js Audio classes needed; non-positional):

- On the first `pointerdown`/`keydown` anywhere: create the
  `AudioContext` (or `resume()` it) — this satisfies "begins once the
  viewer has clicked or tapped". Until then, and whenever muted or while
  the context is not running, beats are simply not scheduled (no node
  churn, no errors under `harness=1`).
- **Tick/tock synthesis, generated in code**: a short noise burst
  (pre-generated ~30 ms white-noise `AudioBuffer`) through a bandpass
  (~2 kHz for tick, ~1.4 kHz for tock, moderate Q) plus a low "wood"
  thump (sine ~170/140 Hz, fast exponential decay), through a master gain
  (~0.12 — modest). Dry: no reverb, no delay.
- Trigger: in the update, when `floor(S)` increments, play tick (even
  beat) or tock (odd). In real-time mode this fires within one frame of
  the wall-clock second; under `harness=1` it fires inside `step()` but is
  silent because the context is not running.
- Speaker toggle: DOM button (+ `toggleSound()`), flips master gain 0/level
  and the button's label state ("Sound: on" / "Sound: off"); `sound()`
  exposes `{muted, state, ticks, tocks, volume}`.

## 9. Camera, presets, UI

- `PerspectiveCamera` (fov 45) + OrbitControls: drag orbits, wheel zooms
  (limits: min/max distance and polar angle so the viewer cannot get under
  the floor of the scene or inside the backplate).
- Four preset poses `{pos, target}`: **Movement** (default composed
  three-quarter view of the whole movement), **Escapement** (close on the
  escape wheel + pallets), **Dial** (square-on at the chapter ring and
  hands), **Pendulum** (low angle looking up at the bob). DOM buttons
  (bottom edge, minimal dark styling), keyboard `Digit1..4`, and
  `__demo.preset(name)` all trigger the same glide.
- Glide: on selection, record start pos/target; interpolate over 1.2 s of
  **simulation time** with smoothstep easing (so `step()` completes it
  deterministically under `harness=1`); user drag cancels the glide.
  Double-click on the canvas glides back to Movement.
- Buttons must not start an orbit drag (stop pointer propagation on the UI
  layer).

## 10. Definition of done

The finished demo, checkable against `DESIGN.md`:

1. One self-contained page; three.js r187 only; nothing loaded from the
   network; starts within 15 s; steady 60 fps at 1920×1200 (median frame
   time ≤ 16.7 ms under the harness).
2. A skeleton regulator clock is shown: slender dark backplate with frame
   plates, a train of meshing brass wheels on darkened steel arbors, the
   drive drum with cord at the top running down to a polished brass weight
   hanging beside the movement, an escape wheel engaged by an
   anchor (two pallets on a shaft, crutch linking to the pendulum), and a
   pendulum with a polished lens-shaped bob swinging below the movement.
3. An open brass chapter ring in front of the movement carries hour marks
   and a minute track, with hour and minute hands on slender arbors.
4. The hands show the true current time of the machine (verifiable against
   `Date` at load and via the `time=` parameter); minute hand exactly
   1 rev/h, hour hand exactly 1 rev/12 h; no in-page way to set the time.
5. Every wheel turns at a fixed exact ratio of the hands' rotation;
   meshing gears interleave their teeth with no slipping, overlapping or
   impossible motion, and turn in mesh-consistent directions (visible in
   close-up, verifiable via `gears()`/`meshReport()` probes).
6. The pendulum swings with a steady 2 s period; on each swing (each
   whole-second beat) the anchor unlocks the escape wheel, which advances
   exactly one tooth with a brief visible impulse, then locks until the
   next swing; pendulum, escapement, train and hands all proceed from the
   same clock (verifiable: `step(1)` ⇒ `beats` +1 and escape wheel exactly
   one tooth-space more; `step(3600)` ⇒ minute hand exactly one
   revolution).
7. The weight descends steadily as the clock runs (one full hour's worth of
   travel, starting near the bottom at load) and is quietly lifted back to
   the top over half a minute at the bottom, then cycles; the cord stays
   attached throughout; no winding or rewinding exists.
8. Mood: near-black background with a deep vignette at the edges; one
   strong key light raking across the movement casting crisp gear-shaped
   shadows on the backplate; nothing decorative beyond movement,
   backplate and weight.
9. Interaction: drag orbits, scroll zooms; four preset buttons
   (Movement/Escapement/Dial/Pendulum) glide the camera to curated views;
   double-click returns to the default view; a speaker toggle mutes/unmutes.
10. Sound: a dry woody tick on the outward swing and tock on the return,
    one per beat, on by default, starting after the first click/tap, at
    modest volume; the toggle mutes it.
11. Test contract: `ready`, `frame`, `step()` work; under `harness=1`
    simulated time moves only through `step()`; no console errors.

## 11. Risks and notes

- **Metal look**: bare metals with no environment render near-black; the
  PMREM environment is the fix — verify in draft screenshots that brass
  reads as warm brass, not grey.
- **Mesh phase**: the solver is the highest-risk piece; `meshReport()`
  plus close-up views of each mesh are the safety net. Never "fix" a mesh
  by nudging a ratio — ratios are exact integers.
- **Anchor/escape phasing** (tooth resting on the locking pallet at lock
  instants) is craft: tune against the Escapement close-up view; the
  checks for it are probes + a close view, not predicted pixels.
- **Frame budget**: one shadow-casting light, modest geometry, no
  post-processing chain — comfortably inside budget; if the 2048² map ever
  costs too much, shrink the shadow camera before reducing map size.
- `step()` with large values (e.g. `step(3600)`) must stay exact: angles
  are pure functions of `S`, never accumulated per frame.
