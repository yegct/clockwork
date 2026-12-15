// escapement.js — the beat-locked escape wheel (t008a).
//
// The escape wheel (30 hook teeth, escape-wheel.js) and its 10-leaf pinion
// mount on the escape arbor t006 placed at the exact 25-module centre
// distance from the fourth wheel: the pinion (z −0.139, the fourth wheel's
// plane) completes the 120:1 train, so one tooth per beat is one tooth per
// second. The wheel's angle is NOT a continuous rate — it is the beat
// function: at each whole-second crossing of S the wheel unlocks, advances
// exactly one tooth space (2π/30) over 0.2 s with a smoothstep impulse, then
// locks until the next crossing. The fourth↔escape pair is deliberately kept
// out of gears()/meshReport(): a pallet-locked wheel cannot track a
// continuously turning driver (approach.md §5), and t006's ratio probes must
// keep passing.
//
// The anchor, its pallets and the crutch that lock and release the wheel are
// t008b's; the wheel's tip phase is already keyed to the entry-pallet angle
// below so they drop in without re-phasing.
//
// Layering (z): the wheel sits FORWARD of every wheel but behind the hands
// (z +0.045) — the motion wheel's disc (r 0.433 at (−0.53, 0.22)) and the
// minute wheel's (r 1.0) cover the space above the escape wheel in x/y, so
// anything behind them is hidden from the front; a deeper layer would hide
// the escapement from the close view. The pinion stays at −0.139 meshing the
// fourth wheel; the escape arbor stub reaches forward to carry the wheel
// (movement.js). Nothing here crosses the hands' planes.

import * as THREE from 'three';
import { brass } from './materials.js';
import { gearGeometry, solveDrivenAngle, wrapPitch } from './gears.js';
import { escapeWheelGeometry } from './escape-wheel.js';

const DEG = Math.PI / 180;

export const ESCAPE_TEETH = 30;
const DELTA = (2 * Math.PI) / ESCAPE_TEETH; // one tooth space
const IMPULSE = 0.2; // seconds the unlock/advance takes

const WHEEL_Z = 0.045; // wheel plane: forward of every wheel, behind the hands
const WHEEL_DEPTH = 0.022;
const PINION_Z = -0.139; // the fourth wheel's plane: the pinion meshes it
const PINION_DEPTH = 0.026;

const PALLET_IN = 60 * DEG; // the entry pallet will sit here (t008b): at lock
// instants (wheel angle ≡ θ0 mod Δ) a tooth tip rests on its face, so the
// tip phase is solved so tip ≡ PALLET_IN (mod Δ).

const smoothstep = (t) => t * t * (3 - 2 * t);
const clamp01 = (t) => (t < 0 ? 0 : t > 1 ? 1 : t);

/**
 * Builds the escape wheel and its pinion on the escape arbor. `train`
 * supplies the fourth wheel's angle at the time base (the pinion's phase is
 * solved from it, tooth-into-gap); `timeBase` anchors the beat count.
 * Returns { group, update, state }.
 */
export function createEscapement({ arbors, train, timeBase }) {
  const m = arbors.module;
  const [cx, cy] = arbors.escape;

  // Pinion phase: tooth-into-gap with the fourth wheel at the time base.
  const phi =
    Math.atan2(arbors.fourth[1] - cy, arbors.fourth[0] - cx) + Math.PI; // line of centres, escape → fourth
  const theta0 = solveDrivenAngle(
    train.gears().fourthWheel.angle,
    40,
    10,
    m,
    phi,
  );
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

  // --- state ------------------------------------------------------------------
  let st = {
    wheelAngle: theta0,
    teeth: ESCAPE_TEETH,
    beats: 0,
    locked: false,
    beatProgress: 0,
  };

  function update(S) {
    const b = Math.floor(S);
    const within = S - b;
    const beats = b - Math.floor(timeBase);
    const u = smoothstep(clamp01(within / IMPULSE));
    const wheelAngle = theta0 + DELTA * (beats + u);
    wheel.rotation.z = wheelAngle;
    pinion.rotation.z = wheelAngle;

    st = {
      wheelAngle,
      teeth: ESCAPE_TEETH,
      beats,
      locked: within >= IMPULSE,
      beatProgress: within,
    };
  }

  update(timeBase); // initial pose before the first frame

  return { group, update, state: () => st };
}