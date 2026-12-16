// dial.js — the open chapter ring and the hands.
//
// A narrow brass annulus (extruded shape with a hole) carrying 12 hour
// batons and a 60-step minute track (two InstancedMeshes of small boxes),
// plus slender hour, minute and (t014) second hands on separate coaxial
// tubes, all facing +z and centred on the group origin. The hands are driven
// from outside by setting minutePivot.rotation.z / hourPivot.rotation.z /
// secondPivot.rotation.z to the pure angle functions of S from time.js
// (negative = clockwise as seen from the front; the second's is stepped).
//
// The group sits in front of the movement's backplate (movement.js);
// its centre is the minute arbor, where the movement's centre boss and
// arbor stub meet the hands' tubes.

import * as THREE from 'three';
import { brass, polishedBrass, darkSteel, silver } from './materials.js';

const RING_OUTER = 0.8;
const RING_INNER = 0.66;
const RING_DEPTH = 0.03;

const TRACK_RADIUS = 0.73; // centre radius of the marks' radial band
const TICK_SIZE = [0.012, 0.055, 0.007]; // x (tangential), y (radial), z
const BATON_SIZE = [0.026, 0.125, 0.009];
const MARK_BACK_Z = RING_DEPTH / 2 + 0.0005; // just proud of the ring face

const HOUR_TUBE = { radius: 0.022, z0: RING_DEPTH / 2, z1: 0.058 };
const MINUTE_TUBE = { radius: 0.014, z0: RING_DEPTH / 2, z1: 0.106 };
const SECOND_TUBE = { radius: 0.0075, z0: RING_DEPTH / 2, z1: 0.16 };
const HOUR_HAND_Z = 0.064;
const MINUTE_HAND_Z = 0.112;
const SECOND_HAND_Z = 0.166; // in front of the minute hand and its cap

// Shared brass / polished brass / darkened steel / silver come from
// materials.js. The hands and the minute hand's centre cap are silver
// (t013): brighter, cooler and more reflective than the brass ring, so
// they stand out against it; the ring, marks and tubes keep their
// materials, and only the material changed — shapes and positions did not.

// --- shapes ---------------------------------------------------------------

function annulusGeometry(outer, inner, depth) {
  const shape = new THREE.Shape();
  shape.absarc(0, 0, outer, 0, Math.PI * 2, false);
  const hole = new THREE.Path();
  hole.absarc(0, 0, inner, 0, Math.PI * 2, true); // opposite winding
  shape.holes.push(hole);
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: false,
    curveSegments: 96,
  });
  geo.translate(0, 0, -depth / 2); // centre on z = 0
  return geo;
}

// Slender minute hand: tapered blade with a pointed tail behind the centre.
function minuteHandGeometry() {
  const s = new THREE.Shape();
  s.moveTo(0, -0.095);
  s.lineTo(0.016, -0.03);
  s.lineTo(0.02, 0.075);
  s.lineTo(0.021, 0.14);
  s.lineTo(0.008, 0.585);
  s.lineTo(0, 0.66);
  s.lineTo(-0.008, 0.585);
  s.lineTo(-0.021, 0.14);
  s.lineTo(-0.02, 0.075);
  s.lineTo(-0.016, -0.03);
  s.closePath();
  const geo = new THREE.ExtrudeGeometry(s, { depth: 0.01, bevelEnabled: false });
  geo.translate(0, 0, -0.005);
  return geo;
}

// Shorter hour hand with a spade-ish bulge.
function hourHandGeometry() {
  const s = new THREE.Shape();
  s.moveTo(0, -0.08);
  s.lineTo(0.014, -0.025);
  s.lineTo(0.018, 0.05);
  s.lineTo(0.03, 0.15);
  s.lineTo(0.032, 0.2);
  s.lineTo(0.016, 0.26);
  s.lineTo(0.009, 0.375);
  s.lineTo(0, 0.44);
  s.lineTo(-0.009, 0.375);
  s.lineTo(-0.016, 0.26);
  s.lineTo(-0.032, 0.2);
  s.lineTo(-0.03, 0.15);
  s.lineTo(-0.018, 0.05);
  s.lineTo(-0.014, -0.025);
  s.closePath();
  const geo = new THREE.ExtrudeGeometry(s, { depth: 0.01, bevelEnabled: false });
  geo.translate(0, 0, -0.005);
  return geo;
}

// Slim second hand (t014): a needle-fine blade reaching the minute track,
// with a small flared counterweight tail. Slenderer than the minute hand's
// blade, so the three hands read distinctly from one another.
function secondHandGeometry() {
  const s = new THREE.Shape();
  s.moveTo(0, -0.135); // tail tip
  s.lineTo(0.013, -0.108); // counterweight flare
  s.lineTo(0.013, -0.086);
  s.lineTo(0.008, -0.045); // waist behind the centre
  s.lineTo(0.009, 0.12);
  s.lineTo(0.0075, 0.45);
  s.lineTo(0.0055, 0.68);
  s.lineTo(0, 0.72); // tip at the minute track
  s.lineTo(-0.0055, 0.68);
  s.lineTo(-0.0075, 0.45);
  s.lineTo(-0.009, 0.12);
  s.lineTo(-0.008, -0.045);
  s.lineTo(-0.013, -0.086);
  s.lineTo(-0.013, -0.108);
  s.closePath();
  const geo = new THREE.ExtrudeGeometry(s, { depth: 0.008, bevelEnabled: false });
  geo.translate(0, 0, -0.004);
  return geo;
}

// Marks placed at clock angles: k steps of 2π/count clockwise from 12 o'clock.
function placeMarks(mesh, count, radius, z) {
  const dummy = new THREE.Object3D();
  for (let k = 0; k < count; k++) {
    const a = (k * Math.PI * 2) / count;
    dummy.position.set(Math.sin(a) * radius, Math.cos(a) * radius, z);
    dummy.rotation.set(0, 0, -a); // box's +y (length) points radially
    dummy.updateMatrix();
    mesh.setMatrixAt(k, dummy.matrix);
  }
  mesh.instanceMatrix.needsUpdate = true;
}

function tube(radius, z0, z1, material) {
  const geo = new THREE.CylinderGeometry(radius, radius, z1 - z0, 24);
  geo.rotateX(Math.PI / 2); // cylinder axis y → z
  geo.translate(0, 0, (z0 + z1) / 2);
  const mesh = new THREE.Mesh(geo, material);
  mesh.castShadow = true;
  return mesh;
}

// --- assembly ----------------------------------------------------------------

/**
 * Builds the dial. Returns { group, minutePivot, hourPivot, secondPivot } —
 * the pivots' rotation.z is the hands' angle (minuteAngle/hourAngle/
 * secondAngle of S from time.js; the second's is stepped, one second per beat).
 */
export function createDial() {
  const group = new THREE.Group();

  const ring = new THREE.Mesh(annulusGeometry(RING_OUTER, RING_INNER, RING_DEPTH), brass);
  ring.castShadow = true;
  ring.receiveShadow = true;
  group.add(ring);

  const ticks = new THREE.InstancedMesh(
    new THREE.BoxGeometry(...TICK_SIZE),
    polishedBrass,
    60,
  );
  placeMarks(ticks, 60, TRACK_RADIUS, MARK_BACK_Z + TICK_SIZE[2] / 2);
  ticks.castShadow = true;
  ticks.receiveShadow = true;
  group.add(ticks);

  const batons = new THREE.InstancedMesh(
    new THREE.BoxGeometry(...BATON_SIZE),
    polishedBrass,
    12,
  );
  placeMarks(batons, 12, TRACK_RADIUS, MARK_BACK_Z + BATON_SIZE[2] / 2);
  batons.castShadow = true;
  batons.receiveShadow = true;
  group.add(batons);

  // Hour hand on its own (thicker, shorter) tube; behind the minute hand.
  const hourPivot = new THREE.Group();
  hourPivot.add(tube(HOUR_TUBE.radius, HOUR_TUBE.z0, HOUR_TUBE.z1, darkSteel));
  const hourHand = new THREE.Mesh(hourHandGeometry(), silver);
  hourHand.position.z = HOUR_HAND_Z;
  hourHand.castShadow = true;
  hourPivot.add(hourHand);
  group.add(hourPivot);

  // Minute hand on a thinner, longer tube, with a centre cap on top.
  const minutePivot = new THREE.Group();
  minutePivot.add(tube(MINUTE_TUBE.radius, MINUTE_TUBE.z0, MINUTE_TUBE.z1, darkSteel));
  const minuteHand = new THREE.Mesh(minuteHandGeometry(), silver);
  minuteHand.position.z = MINUTE_HAND_Z;
  minuteHand.castShadow = true;
  minutePivot.add(minuteHand);
  const cap = new THREE.Mesh(
    new THREE.CylinderGeometry(0.019, 0.019, 0.01, 24).rotateX(Math.PI / 2),
    silver,
  );
  cap.position.z = MINUTE_HAND_Z + 0.01;
  cap.castShadow = true;
  minutePivot.add(cap);
  group.add(minutePivot);

  // Second hand (t014): the slenderest of the three, on its own thin tube
  // through the minute hand's cap, its blade in front of everything else so
  // it reads clearly; stepped by secondAngle(S) from time.js.
  const secondPivot = new THREE.Group();
  secondPivot.add(
    tube(SECOND_TUBE.radius, SECOND_TUBE.z0, SECOND_TUBE.z1, darkSteel),
  );
  const secondHand = new THREE.Mesh(secondHandGeometry(), silver);
  secondHand.position.z = SECOND_HAND_Z;
  secondHand.castShadow = true;
  secondPivot.add(secondHand);
  const secondCap = new THREE.Mesh(
    new THREE.CylinderGeometry(0.011, 0.011, 0.008, 24).rotateX(Math.PI / 2),
    silver,
  );
  secondCap.position.z = SECOND_HAND_Z + 0.008;
  secondCap.castShadow = true;
  secondPivot.add(secondCap);
  group.add(secondPivot);

  return { group, minutePivot, hourPivot, secondPivot };
}