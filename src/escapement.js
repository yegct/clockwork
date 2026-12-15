// escapement.js — the anchor escapement and the beat-locked escape wheel
// (t008a wheel, t008b anchor).
//
// The escape wheel (30 hook teeth, escape-wheel.js) and its 10-leaf pinion
// mount on the escape arbor t006 placed at the exact 25-module centre
// distance from the fourth wheel: the pinion (z −0.139, the fourth wheel's
// plane) completes the 120:1 train, so one tooth per beat is one tooth per
// second. The wheel's angle is NOT a continuous rate — it is the beat
// function: at each whole-second crossing of S the wheel unlocks, advances
// exactly one tooth space (2π/30) over 0.2 s with a smoothstep impulse, then
// locks on the pallets until the next crossing. The fourth↔escape pair is
// deliberately kept out of gears()/meshReport(): a pallet-locked wheel cannot
// track a continuously turning driver (approach.md §5), and t006's ratio
// probes must keep passing.
//
// The anchor pivots on a shaft above the wheel (z-arbor at C + (0, ANCHOR_D));
// two pallets on it straddle the teeth, rocking with the pendulum as
// θa = KA·sin(π·S) — the same phase as the pendulum, zero at the whole-second
// crossings (the release moments), full throw at the half-seconds. A crutch —
// a thin rod re-endpointed each frame between a crank pin on the anchor arbor
// and a pin on the pendulum rod — links the two.
//
// Lock phasing: the hook-tooth tip phase is solved so that at every lock
// instant a tooth tip rests on a pallet face. The pallet faces are arcs
// centred ON the anchor arbor (radius ρ1 to the tip circle), so rocking slides
// the tips along the faces without penetration — the deadbeat idealisation.
// The pallet span is 5 tooth spaces (an integer), so at lock instants tooth
// tips rest on both pallet faces (the entry tip at 60°, the exit at 120° from
// the wheel centre).
//
// Layering (z): the wheel and the anchor sit FORWARD of every wheel but
// behind the hands (z +0.045): the motion wheel's disc (r 0.433 at
// (−0.53, 0.22)) and the minute wheel's (r 1.0) cover the space above the
// escape wheel in x/y, so anything behind them is hidden from the front —
// the pallets must be in front to be seen engaging. The pinion stays at
// −0.139 meshing the fourth wheel; the escape arbor stub reaches forward to
// carry the wheel. The anchor's pallet arbor is carried by a cock bar
// standing off the escape arbor in front of the wheel (z 0.063..0.088): a
// backplate boss cannot reach it (the minute wheel's plane blocks the left
// of the movement) and the arbor itself clears the chapter ring's band
// (its pivot sits at radius 0.825 from the dial centre, outside the ring's
// 0.8 outer edge). Nothing in the escapement crosses the hands' planes
// (hour 0.059..0.069 within r 0.462, minute 0.107..0.117 within r 0.66).

import * as THREE from 'three';
import { brass, darkSteel } from './materials.js';
import {
  gearGeometry,
  solveDrivenAngle,
  wrapPitch,
} from './gears.js';
import { escapeWheelGeometry } from './escape-wheel.js';
import { PIVOT, pendulumAngle } from './pendulum.js';

const DEG = Math.PI / 180;

export const ESCAPE_TEETH = 30;
const DELTA = (2 * Math.PI) / ESCAPE_TEETH; // one tooth space
const IMPULSE = 0.2; // seconds the unlock/advance takes
const KA = 0.15; // anchor throw (rad), rocks with the pendulum

const WHEEL_Z = 0.045; // wheel + anchor plane: forward of every wheel, behind the hands
const WHEEL_DEPTH = 0.022;
const PINION_Z = -0.139; // the fourth wheel's plane: the pinion meshes it
const PINION_DEPTH = 0.026;

const ANCHOR_D = 0.48; // anchor arbor above the wheel centre (its pivot
// clears the chapter ring's outer edge: radius 0.825 from the dial centre)
const PALLET_IN = 60 * DEG; // entry pallet at 60° on the tip circle
const PALLET_OUT = 120 * DEG; // exit pallet at 120° (span = 5 tooth spaces)
const PALLET_HALF_SPAN = 11 * DEG; // face half-width: must cover the anchor's
// whole lock swing (±KA ≈ ±8.6°) or the resting tip rolls off the face
const BAND_IN = 0.014; // crescent band: just clear of the tip circle
const BAND_OUT = 0.075;
const BAND_A0 = 42 * DEG;
const BAND_A1 = 138 * DEG;
const PALLET_THICK = 0.05; // pallet block radial thickness

const CRANK_R = 0.055; // crank pin radius on the anchor arbor
const CRANK_Z = 0.095; // crank pin plane (in front of the cock, below the minute hand)
const COCK_Z0 = 0.063; // cock bar standing off the escape arbor, in front
const COCK_Z1 = 0.088; // of the wheel, carrying the pallet arbor
const PIN_DROP = 0.16; // crutch pin below the pendulum suspension
const CRUTCH_R = 0.006;

const smoothstep = (t) => t * t * (3 - 2 * t);
const clamp01 = (t) => (t < 0 ? 0 : t > 1 ? 1 : t);

/** Annular sector shape centred on (cx, cy): the anchor's curved pieces. */
function sectorShape(cx, cy, r0, r1, a0, a1) {
  const s = new THREE.Shape();
  s.absarc(cx, cy, r1, a0, a1, false);
  s.absarc(cx, cy, r0, a1, a0, true);
  s.closePath();
  return s;
}

function extrudeSector(shape, depth, z) {
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: false,
    curveSegments: 28,
  });
  geo.translate(0, 0, -depth / 2);
  const mesh = new THREE.Mesh(geo, darkSteel);
  mesh.position.z = z;
  mesh.castShadow = true;
  return mesh;
}

function zCylinder(r, z0, z1, material, segments = 20) {
  const geo = new THREE.CylinderGeometry(r, r, z1 - z0, segments);
  geo.rotateX(Math.PI / 2);
  const mesh = new THREE.Mesh(geo, material);
  mesh.position.z = (z0 + z1) / 2;
  mesh.castShadow = true;
  return mesh;
}

/**
 * Builds the escapement on the given arbors. `train` supplies the fourth
 * wheel's angle at the time base (the pinion's phase is solved from it);
 * `timeBase` anchors the beat count. Returns { group, update, state }.
 */
export function createEscapement({ arbors, train, timeBase }) {
  const m = arbors.module;
  const [cx, cy] = arbors.escape;
  const ra = (m * ESCAPE_TEETH) / 2 + m; // tip radius
  const rf = (m * ESCAPE_TEETH) / 2 - 1.25 * m;

  // Pinion phase: tooth-into-gap with the fourth wheel at the time base.
  const phi = Math.atan2(
    arbors.fourth[1] - cy,
    arbors.fourth[0] - cx,
  ) + Math.PI; // line of centres, escape → fourth
  const theta0 = solveDrivenAngle(
    train.gears().fourthWheel.angle,
    40,
    10,
    m,
    phi,
  );
  // Hook-tooth tip phase: a tip rests on the entry pallet face at lock
  // instants (wheel angle ≡ θ0 mod Δ there), so tip ≡ PALLET_IN (mod Δ).
  const tipPhase = wrapPitch(PALLET_IN - theta0, DELTA);

  const group = new THREE.Group();

  // --- escape wheel + pinion (keyed to the arbor, one angle) --------------
  const wheel = new THREE.Mesh(
    escapeWheelGeometry(ESCAPE_TEETH, m, {
      depth: WHEEL_DEPTH,
      bore: 0.017,
      phase: tipPhase,
      crossings: { count: 5, hub: 0.11, rimInner: 0.3, width: 0.3 },
    }),
    brass,
  );
  wheel.position.set(cx, cy, WHEEL_Z);
  wheel.castShadow = true;
  group.add(wheel);

  const pinion = new THREE.Mesh(
    gearGeometry(10, m, {
      depth: PINION_DEPTH,
      bore: 0.017,
      bevel: 0.0012,
    }),
    brass,
  );
  pinion.position.set(cx, cy, PINION_Z);
  pinion.castShadow = true;
  group.add(pinion);

  // --- anchor --------------------------------------------------------------
  // Pivot group at the anchor arbor; children in arbor-local coordinates
  // (the wheel centre C sits at local (0, −ANCHOR_D)).
  const ax = cx;
  const ay = cy + ANCHOR_D;
  const anchor = new THREE.Group();
  anchor.position.set(ax, ay, 0);
  group.add(anchor);

  // Pallet face radius and angle (arbor-local): the contact point is the tip
  // circle at PALLET_IN, P = (ra·cos, ra·sin − ANCHOR_D); the face is the arc
  // |P| about the arbor through it, sunk FACE_SINK below it so a locked tooth
  // tip rests *in* the face (visible engagement) instead of touching it at a
  // point. Neighbouring tips stay clear: their distances from the arbor are
  // 0.150 (inside the face, open side) and 0.331 (outside the block).
  const FACE_SINK = 0.008;
  const faceR =
    Math.hypot(
      ra * Math.cos(PALLET_IN),
      ra * Math.sin(PALLET_IN) - ANCHOR_D,
    ) - FACE_SINK;
  const faceAng = Math.atan2(
    ra * Math.sin(PALLET_IN) - ANCHOR_D,
    ra * Math.cos(PALLET_IN),
  );

  // Hub on the arbor, sitting on the band's crown.
  const hub = zCylinder(0.032, WHEEL_Z - 0.021, WHEEL_Z + 0.021, darkSteel);
  anchor.add(hub);

  // Crescent band following the wheel's rim.
  anchor.add(
    extrudeSector(
      sectorShape(0, -ANCHOR_D, ra + BAND_IN, ra + BAND_OUT, BAND_A0, BAND_A1),
      0.028,
      WHEEL_Z,
    ),
  );

  // Pallet arms: arc-centred-on-the-arbor sectors; their inner arcs are the
  // locking faces (rocking slides the tooth tips along them). The arms
  // overlap the band's inner edge near their outer corners, connecting them.
  for (const sgn of [1, -1]) {
    const a0 =
      sgn === 1
        ? faceAng - PALLET_HALF_SPAN
        : Math.PI - faceAng - PALLET_HALF_SPAN;
    const a1 =
      sgn === 1
        ? faceAng + PALLET_HALF_SPAN
        : Math.PI - faceAng + PALLET_HALF_SPAN;
    anchor.add(
      extrudeSector(
        sectorShape(0, 0, faceR, faceR + PALLET_THICK, a0, a1),
        0.028,
        WHEEL_Z,
      ),
    );
  }

  // Arbor: from the hub forward to the crank plane.
  anchor.add(zCylinder(0.012, WHEEL_Z - 0.023, CRANK_Z + 0.015, darkSteel, 16));

  // Crank web + pin (the crutch's upper endpoint).
  const web = new THREE.Mesh(
    new THREE.BoxGeometry(0.022, CRANK_R + 0.02, 0.02),
    darkSteel,
  );
  web.position.set(0, -CRANK_R / 2, CRANK_Z);
  web.castShadow = true;
  anchor.add(web);
  const crankPin = zCylinder(
    0.01,
    CRANK_Z - 0.015,
    CRANK_Z + 0.015,
    darkSteel,
    12,
  );
  crankPin.position.set(0, -CRANK_R, CRANK_Z);
  anchor.add(crankPin);

  // Static cock: a bar standing off the escape arbor in front of the wheel,
  // carrying the pallet arbor in its top end (the pivot seat). It cannot grow
  // from the backplate — the minute wheel's plane blocks the movement's left —
  // so it rises from the escape arbor itself, like a real pallet cock.
  const cock = new THREE.Mesh(
    new THREE.BoxGeometry(0.03, ANCHOR_D + 0.04, COCK_Z1 - COCK_Z0),
    darkSteel,
  );
  cock.position.set(cx, (cy + ay) / 2, (COCK_Z0 + COCK_Z1) / 2);
  cock.castShadow = true;
  group.add(cock);

  // --- crutch + pendulum pin ------------------------------------------------
  const crutch = new THREE.Mesh(
    new THREE.CylinderGeometry(CRUTCH_R, CRUTCH_R, 1, 10),
    darkSteel,
  );
  crutch.castShadow = true;
  group.add(crutch);
  const pin = zCylinder(0.011, PIVOT.z - 0.017, PIVOT.z + 0.017, darkSteel, 12);
  group.add(pin);

  // --- state ------------------------------------------------------------------
  let st = {
    wheelAngle: theta0,
    teeth: ESCAPE_TEETH,
    beats: 0,
    locked: false,
    beatProgress: 0,
    anchorAngle: 0,
  };

  const _crank = new THREE.Vector3();
  const _pin = new THREE.Vector3();
  const _dir = new THREE.Vector3();
  const _up = new THREE.Vector3(0, 1, 0);
  const _mid = new THREE.Vector3();

  function update(S) {
    const b = Math.floor(S);
    const within = S - b;
    const beats = b - Math.floor(timeBase);
    const u = smoothstep(clamp01(within / IMPULSE));
    const wheelAngle = theta0 + DELTA * (beats + u);
    wheel.rotation.z = wheelAngle;
    pinion.rotation.z = wheelAngle;

    const anchorAngle = KA * Math.sin(Math.PI * S);
    anchor.rotation.z = anchorAngle;

    // Crutch: re-endpointed each frame between the crank pin (on the anchor
    // arbor, rotating with it) and the pin on the pendulum rod (on the rod's
    // line, swinging with θp). Small angles: the rigid-link idealisation.
    _crank.set(
      ax + CRANK_R * Math.sin(anchorAngle),
      ay - CRANK_R * Math.cos(anchorAngle),
      CRANK_Z,
    );
    const tp = pendulumAngle(S);
    _pin.set(
      PIVOT.x + PIN_DROP * Math.sin(tp),
      PIVOT.y - PIN_DROP * Math.cos(tp),
      PIVOT.z,
    );
    _dir.subVectors(_pin, _crank);
    const len = _dir.length();
    _mid.addVectors(_crank, _pin).multiplyScalar(0.5);
    crutch.position.copy(_mid);
    crutch.quaternion.setFromUnitVectors(_up, _dir.normalize());
    crutch.scale.set(1, len, 1);
    pin.position.set(_pin.x, _pin.y, PIVOT.z);

    st = {
      wheelAngle,
      teeth: ESCAPE_TEETH,
      beats,
      locked: within >= IMPULSE,
      beatProgress: within,
      anchorAngle,
    };
  }

  update(timeBase); // initial pose before the first frame

  return { group, update, state: () => st };
}