// pendulum.js — the seconds pendulum (t007).
//
// Hung below the movement: a suspension bracket under the backplate's bottom
// edge, a slender rod and a polished brass lens-shaped bob (lathe biconvex
// profile, faces towards the viewer). The swing is scripted as
// θ(S) = A·sin(π·S) with A ≈ 0.07 rad — a pure function of the displayed
// time S like everything else: period exactly 2 s, one beat per second,
// zero crossings (mid-swing, the escapement's release moments) at whole
// seconds S and extremes at half-integers. It swings side-to-side in the
// x–y plane, forward of the wheel plane at the depth the escapement will
// take (z 0.10, like the weight), so t008 can hang the anchor and crutch
// from the same clock.

import * as THREE from 'three';
import { darkSteel, polishedBrass } from './materials.js';

// Amplitude and period of the scripted swing (fixed by the task: a seconds
// pendulum, one beat per second).
export const PENDULUM_AMPLITUDE = 0.07; // rad
export const PENDULUM_PERIOD = 2; // seconds, exactly

// Suspension point: the bracket arm carries the rod here, forward of the
// wheel plane (z 0.10, like the drum/weight), below the backplate's bottom
// edge (y −0.62). The bob centre hangs ROD_LENGTH below it. Exported so the
// escapement's crutch can hang its pin on the rod (t008b).
export const PIVOT = { x: 0, y: -0.72, z: 0.1 };
const ROD_LENGTH = 0.58; // pivot → bob centre

// Lens bob: a biconvex lens of radius BOB_R and half-thickness BOB_T, axis
// along z (the round face towards the viewer), as a lathe of two circular
// caps meeting at the rim.
const BOB_R = 0.17;
const BOB_T = 0.06;

/** The swing angle at displayed time S (radians, + = CCW seen from front). */
export function pendulumAngle(S) {
  return PENDULUM_AMPLITUDE * Math.sin(Math.PI * S);
}

// --- geometry ---------------------------------------------------------------

/** Biconvex lens profile: two spherical caps meeting at the rim (r = BOB_R). */
function lensGeometry() {
  // Each cap is an arc of a sphere of radius Rs through the rim (BOB_R, 0)
  // and the pole (0, ±BOB_T); the caps' centres sit at y = ±(Rs − BOB_T).
  const Rs = (BOB_R * BOB_R + BOB_T * BOB_T) / (2 * BOB_T);
  const cy = Rs - BOB_T;
  const phiRim = Math.asin(BOB_R / Rs);
  const pts = [];
  const N = 14; // points per cap
  // Bottom cap: pole (0, −BOB_T) up to the rim (BOB_R, 0) — increasing y,
  // so the lathe winds with outward normals (LESSONS.md).
  for (let i = 0; i <= N; i++) {
    const phi = (phiRim * i) / N;
    pts.push(new THREE.Vector2(Rs * Math.sin(phi), cy - Rs * Math.cos(phi)));
  }
  // Top cap: rim back up to the pole (0, +BOB_T).
  for (let i = N; i >= 0; i--) {
    const phi = (phiRim * i) / N;
    pts.push(new THREE.Vector2(Rs * Math.sin(phi), Rs * Math.cos(phi) - cy));
  }
  return new THREE.LatheGeometry(pts, 56);
}

// --- assembly -------------------------------------------------------------------

/**
 * Builds the pendulum: the static bracket (mount under the backplate's
 * bottom edge, arm forward to the suspension) and the swinging part (rod +
 * lens bob + rating nut) on a pivot at the suspension point. Returns
 * { group, update, angle, bobWorld }.
 */
export function createPendulum() {
  const group = new THREE.Group();

  // --- bracket (static) ---
  // Mount plate straddling the backplate's bottom edge (plate front face
  // z −0.22, bottom edge y −0.62), just in front of the plate.
  const mount = new THREE.Mesh(
    new THREE.BoxGeometry(0.13, 0.15, 0.035),
    darkSteel,
  );
  mount.position.set(0, -0.66, -0.2025);
  mount.castShadow = true;
  group.add(mount);

  // Arm running forward from the mount's lower part to the suspension
  // point (z −0.195 .. 0.105).
  const arm = new THREE.Mesh(
    new THREE.BoxGeometry(0.045, 0.03, 0.3),
    darkSteel,
  );
  arm.position.set(0, PIVOT.y, -0.045);
  arm.castShadow = true;
  group.add(arm);

  // Suspension block at the arm's front end: the rod pivots in it.
  const suspension = new THREE.Mesh(
    new THREE.CylinderGeometry(0.016, 0.016, 0.05, 16),
    darkSteel,
  );
  suspension.position.set(PIVOT.x, PIVOT.y, PIVOT.z);
  suspension.castShadow = true;
  group.add(suspension);

  // --- swinging part: pivot group at the suspension point ---
  const pivot = new THREE.Group();
  pivot.position.set(PIVOT.x, PIVOT.y, PIVOT.z);
  group.add(pivot);

  // Rod: slender dark steel, from the suspension down past the bob to the
  // rating nut (the bob is clamped on it; the hidden middle simply runs
  // through the lens).
  const rodLength = ROD_LENGTH + 0.21;
  const rod = new THREE.Mesh(
    new THREE.CylinderGeometry(0.0085, 0.0085, rodLength, 12),
    darkSteel,
  );
  rod.position.y = -rodLength / 2;
  rod.castShadow = true;
  pivot.add(rod);

  // Ferrule where the rod meets the top of the bob.
  const ferrule = new THREE.Mesh(
    new THREE.CylinderGeometry(0.014, 0.011, 0.035, 16),
    polishedBrass,
  );
  ferrule.position.y = -ROD_LENGTH + BOB_R + 0.008;
  ferrule.castShadow = true;
  pivot.add(ferrule);

  // Bob: polished brass biconvex lens, axis along z (round face to the
  // viewer), centre ROD_LENGTH below the pivot.
  const bob = new THREE.Mesh(lensGeometry(), polishedBrass);
  bob.rotation.x = Math.PI / 2; // lathe axis y → z: lens faces front/back
  bob.position.y = -ROD_LENGTH;
  bob.castShadow = true;
  pivot.add(bob);

  // Rating nut below the bob on the rod's end.
  const nut = new THREE.Mesh(
    new THREE.CylinderGeometry(0.024, 0.024, 0.026, 6),
    polishedBrass,
  );
  nut.position.y = -ROD_LENGTH - BOB_R - 0.028;
  nut.castShadow = true;
  pivot.add(nut);

  // --- state ---------------------------------------------------------------
  let currentAngle = 0;

  const _world = new THREE.Vector3();

  return {
    group,
    /** Sets the swing from the displayed time S (pure function of S). */
    update(S) {
      currentAngle = pendulumAngle(S);
      pivot.rotation.z = currentAngle;
    },
    /** {angle, amplitude, period}: the scripted swing's state. */
    state() {
      return {
        angle: currentAngle,
        amplitude: PENDULUM_AMPLITUDE,
        period: PENDULUM_PERIOD,
      };
    },
    /** World position of the bob's centre. */
    bobWorld() {
      bob.getWorldPosition(_world);
      return { x: _world.x, y: _world.y, z: _world.z };
    },
  };
}