// movement.js — the static skeleton of the movement (t004, arbors refined in
// t006), with the weight's descent and lift from t015.
//
// A slender dark backplate behind everything, frame bridges with pivot
// bosses at the going train's arbor positions (drum arbor at the top,
// minute arbor at the chapter-ring centre, third/fourth/escape below,
// approach.md §4), a few brass pillars, the cord drive drum on the top
// arbor, the cord running straight down beside the movement, and the
// polished brass weight hanging from the cord's end.
//
// The weight descends steadily as the clock runs — a full top-to-bottom drop
// over one hour of clock time — starts 55/60 of the way down at load, and at
// the bottom is quietly lifted back to the top over half a minute, the cycle
// repeating. The descent is a pure function of simulation time (weightYAt
// below): the gear train's rates are locked, so the drop tracks them. The
// cord is re-endpointed drum-to-weight each frame as the run lengthens and
// shortens. Everything else here is static; the wheels that fill these
// arbors come from gears.js (t006: the full going train and motion work).

import * as THREE from 'three';
import { brass, polishedBrass, darkSteel, darkPlate } from './materials.js';
import { createTrain, layoutArbors } from './gears.js';

// Arbor positions in world x/y (the dial group sits at (0, 0.33, 0);
// these are absolute). layoutArbors places them at the exact centre
// distances of the meshing pairs (gears.js): the module follows from the
// great-wheel pair, then 42m / 30m / 25m down the train and 20m to the
// motion arbor.
export const ARBORS = layoutArbors([0.71, 1.32], [0, 0.33]);

// Backplate: slender rounded rectangle behind everything.
const PLATE = {
  w: 1.64,
  h: 1.86,
  cx: 0,
  cy: 0.31, // y from −0.62 to 1.24
  z0: -0.28,
  depth: 0.06, // front face at z = −0.22, where the bridges stand
};
const BACK_Z = PLATE.z0 + PLATE.depth; // −0.22, the face parts stand on

// Drum on the top arbor; the cord leaves its right tangent. The drum sits
// forward of the wheels (z 0.05..0.15) so the weight hanging from the cord
// clears the train's planes behind it.
const DRUM = { r: 0.118, flange: 0.145, width: 0.1, z: 0.1 };
const WRAP_R = 0.126; // cord wrap centreline radius on the drum
const WRAP_TUBE = 0.008;
const CORD_R = 0.0075;
const CORD_X = ARBORS.drum[0] + WRAP_R + WRAP_TUBE; // 0.844, clear of the ring

// Weight (t015): hangs from the cord's end and descends as the clock runs.
// WEIGHT_TOP_Y is the world y of the weight's top at the top of its path
// (where it hangs at rest in t004); the full top-to-bottom travel is
// WEIGHT_DROP, covered in one hour of clock time. At load the weight starts
// LOAD_FRACTION of the way down, so it reaches the bottom after the first
// five minutes; at the bottom LIFT_SECONDS raise it back to the top, quietly
// and automatically, and the hour of dropping starts again.
const WEIGHT_TOP_Y = -0.22;
const WEIGHT_DROP = 1.1; // full travel, top to bottom
const DROP_SECONDS = 3600; // one full drop per hour of clock time
const LIFT_SECONDS = 30; // the quiet lift back to the top
const LOAD_FRACTION = 55 / 60; // starts this far down the path at load
const WEIGHT_BOTTOM_Y = WEIGHT_TOP_Y - WEIGHT_DROP;
const WEIGHT_LOAD_Y = WEIGHT_TOP_Y - LOAD_FRACTION * WEIGHT_DROP;
const WEIGHT_RATE = WEIGHT_DROP / DROP_SECONDS; // world y per second

/**
 * The weight's top y at simulation time t (seconds since load): a steady
 * descent of WEIGHT_RATE from the load position to the bottom, a linear lift
 * back to the top over LIFT_SECONDS, then the drop again — a pure function
 * of t, so step() is exact and the cycle never drifts. The clock (hands,
 * beat, pendulum) is untouched by it: the lift happens while time runs on.
 */
function weightYAt(t) {
  const firstDrop = DROP_SECONDS * (1 - LOAD_FRACTION); // 300 s to the bottom
  if (t < firstDrop) return WEIGHT_LOAD_Y - WEIGHT_RATE * t;
  const u = (t - firstDrop) % (DROP_SECONDS + LIFT_SECONDS);
  if (u <= LIFT_SECONDS) {
    return WEIGHT_BOTTOM_Y + (WEIGHT_DROP / LIFT_SECONDS) * u;
  }
  return WEIGHT_TOP_Y - WEIGHT_RATE * (u - LIFT_SECONDS);
}

// Pillars stand inside the minute wheel's open crossings (its rim band passes
// over them): two frame the dial's top, two the bottom, clear of the fourth
// wheel's tooth circle.
const PILLAR_POSITIONS = [
  [-0.62, 0.95],
  [0.62, 0.95],
  [-0.74, -0.15],
  [0.74, -0.15],
];

// --- small builders ----------------------------------------------------------

function roundedRectShape(w, h, r) {
  const s = new THREE.Shape();
  const x = -w / 2;
  const y = -h / 2;
  s.moveTo(x + r, y);
  s.lineTo(x + w - r, y);
  s.quadraticCurveTo(x + w, y, x + w, y + r);
  s.lineTo(x + w, y + h - r);
  s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  s.lineTo(x + r, y + h);
  s.quadraticCurveTo(x, y + h, x, y + h - r);
  s.lineTo(x, y + r);
  s.quadraticCurveTo(x, y, x + r, y);
  return s;
}

/** Cylinder with its axis along z, from z0 for `depth`, at (x, y). */
function zCylinder(x, y, z0, depth, radius, material, segments = 28) {
  const geo = new THREE.CylinderGeometry(radius, radius, depth, segments);
  geo.rotateX(Math.PI / 2); // axis y → z
  const mesh = new THREE.Mesh(geo, material);
  mesh.position.set(x, y, z0 + depth / 2);
  mesh.castShadow = true;
  return mesh;
}

/** A flat bar from (x0,y0) to (x1,y1) on the backplate face. */
function bar(x0, y0, x1, y1, width, depth, material) {
  const len = Math.hypot(x1 - x0, y1 - y0) + width;
  const geo = new THREE.BoxGeometry(len, width, depth);
  const mesh = new THREE.Mesh(geo, material);
  mesh.position.set((x0 + x1) / 2, (y0 + y1) / 2, BACK_Z + depth / 2);
  mesh.rotation.z = Math.atan2(y1 - y0, x1 - x0);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

/** Pivot boss + arbor stub at an arbor position. */
function arborMount(x, y, bossR, bossDepth, stubR, stubZ1) {
  const g = new THREE.Group();
  g.add(zCylinder(x, y, BACK_Z, bossDepth, bossR, darkSteel));
  g.add(zCylinder(x, y, BACK_Z + bossDepth - 0.01, stubZ1 - (BACK_Z + bossDepth) + 0.01, stubR, darkSteel, 16));
  return g;
}

// --- the weight (lathe profile with a neck) -----------------------------------

function weightGeometry() {
  // Classic bob profile: narrow neck, swelling barrel, rounded bottom.
  // Points run bottom → top (increasing y): LatheGeometry winds the
  // surface so the normals point outwards with that order.
  const pts = [
    [0.0, -0.53],
    [0.018, -0.525],
    [0.04, -0.5],
    [0.07, -0.46],
    [0.095, -0.4],
    [0.106, -0.32],
    [0.104, -0.24],
    [0.085, -0.16],
    [0.045, -0.1],
    [0.021, -0.07],
    [0.021, -0.03],
    [0.016, 0.0],
    [0.0, 0.0],
  ].map(([r, y]) => new THREE.Vector2(r, y));
  return new THREE.LatheGeometry(pts, 48);
}

// --- assembly -------------------------------------------------------------------

/**
 * Builds the movement skeleton. Returns { group, train, weightHeight,
 * update, shadowPath } — weightHeight() is the weight's world y (t015: it
 * descends and is lifted again, a pure function of sim time), update(t)
 * advances weight and cord, shadowPath is the weight's full travel box for
 * the shadow-camera fit; train is the gear train from gears.js (t006: the
 * full going train and motion work).
 */
export function createMovement(timeBase) {
  const group = new THREE.Group();

  // Backplate: slender dark plate behind everything, shadow-receiving.
  const plateGeo = new THREE.ExtrudeGeometry(
    roundedRectShape(PLATE.w, PLATE.h, 0.09),
    { depth: PLATE.depth, bevelEnabled: false, curveSegments: 10 },
  );
  const plate = new THREE.Mesh(plateGeo, darkPlate);
  plate.position.set(PLATE.cx, PLATE.cy, PLATE.z0);
  plate.receiveShadow = true;
  group.add(plate);

  // Pillars: brass standoffs around the dial (outside the ring), standing
  // off the backplate towards the front; the minute wheel's open crossings
  // pass over them.
  for (const [px, py] of PILLAR_POSITIONS) {
    group.add(zCylinder(px, py, BACK_Z, 0.16, 0.035, brass, 20));
    group.add(zCylinder(px, py, BACK_Z, 0.018, 0.052, brass, 20)); // collar
    group.add(zCylinder(px, py, BACK_Z + 0.142, 0.018, 0.052, brass, 20));
  }

  // Top bridge: a bar rising above the backplate on two posts, carrying
  // the drum arbor boss at its right end. (Depth 0.03 keeps the bar and
  // posts behind the minute wheel's tooth circle, which sweeps over them.)
  group.add(bar(-0.2, 1.315, 0.74, 1.315, 0.09, 0.03, darkSteel));
  for (const postX of [-0.2, 0.26]) {
    const post = new THREE.Mesh(
      new THREE.BoxGeometry(0.08, 0.14, 0.03),
      darkSteel,
    );
    post.position.set(postX, 1.25, BACK_Z + 0.015);
    post.castShadow = true;
    group.add(post);
  }
  group.add(arborMount(ARBORS.drum[0], ARBORS.drum[1], 0.055, 0.045, 0.017, 0.16));

  // Drum: cylinder with subtle flanges and the cord wrapped in its groove.
  const [dx, dy] = ARBORS.drum;
  group.add(zCylinder(dx, dy, DRUM.z - DRUM.width / 2, DRUM.width, DRUM.r, brass, 40));
  group.add(zCylinder(dx, dy, DRUM.z - DRUM.width / 2, 0.012, DRUM.flange, brass, 40));
  group.add(zCylinder(dx, dy, DRUM.z + DRUM.width / 2 - 0.012, 0.012, DRUM.flange, brass, 40));
  const wrap = new THREE.Mesh(
    new THREE.TorusGeometry(WRAP_R, WRAP_TUBE, 12, 48),
    cordMaterial(),
  );
  wrap.position.set(dx, dy, DRUM.z);
  wrap.castShadow = true;
  group.add(wrap);

  // Train bridge: bars joining minute → third → fourth → escape, with
  // bosses and arbor stubs at each. The bars run behind the wheels; the
  // stubs carry them (bores a touch wider than the stubs).
  const seq = [ARBORS.minute, ARBORS.third, ARBORS.fourth, ARBORS.escape];
  for (let i = 0; i < seq.length - 1; i++) {
    group.add(bar(seq[i][0], seq[i][1], seq[i + 1][0], seq[i + 1][1], 0.075, 0.024, darkSteel));
  }
  // Minute arbor at the ring centre: its stub carries the minute wheel and
  // pinion and ends behind the hour sleeve; the hands' tubes start at the
  // ring's front face.
  group.add(arborMount(ARBORS.minute[0], ARBORS.minute[1], 0.055, 0.03, 0.019, -0.024));
  for (const key of ['third', 'fourth', 'escape']) {
    // The escape stub reaches forward to carry t008a's escape wheel (z
    // +0.045); it clears the chapter ring and the minute wheel's disc at the
    // escape arbor's radius (1.11 from the dial centre).
    const stubEnd = key === 'third' ? -0.024 : key === 'fourth' ? -0.022 : 0.06;
    group.add(arborMount(ARBORS[key][0], ARBORS[key][1], 0.05, 0.03, 0.016, stubEnd));
  }
  // Motion arbor: a lone pivot on the backplate (no bridge bar), carrying
  // the motion wheel and pinion; its stub passes through an open crossing
  // of the minute wheel.
  group.add(arborMount(ARBORS.motion[0], ARBORS.motion[1], 0.045, 0.03, 0.016, -0.015));

  // Cord: straight down from the drum's right tangent, beside the movement,
  // to the weight's neck. A unit-length cylinder, scaled and re-centred each
  // frame (update below) so the run stays attached drum-to-weight as the
  // drop lengthens and shortens it.
  const cordTop = dy;
  const cord = new THREE.Mesh(
    new THREE.CylinderGeometry(CORD_R, CORD_R, 1, 10),
    cordMaterial(),
  );
  cord.position.set(CORD_X, 0, DRUM.z);
  cord.castShadow = true;
  group.add(cord);

  // Weight: polished brass lathe bob, hanging from the cord's end at its
  // load position (55/60 of the way down the path).
  const weight = new THREE.Mesh(weightGeometry(), polishedBrass);
  weight.position.set(CORD_X, weightYAt(0), DRUM.z);
  weight.castShadow = true;
  group.add(weight);

  // Re-endpoint the cord from the drum tangent to the weight's neck.
  function endpointCord(weightY) {
    const cordBottom = weightY - 0.01;
    cord.scale.y = cordTop - cordBottom;
    cord.position.y = (cordTop + cordBottom) / 2;
  }
  endpointCord(weight.position.y);

  // The gear train (t006): the full going train and motion work on these
  // arbors, in the planes between backplate and chapter ring. The upper-
  // right pillar stands inside the great wheel's disc: its angle is handed
  // to the train so a crossing opens around it.
  const pillar = PILLAR_POSITIONS[1];
  const pillarAngle = Math.atan2(
    pillar[1] - ARBORS.drum[1],
    pillar[0] - ARBORS.drum[0],
  );
  const train = createTrain({ arbors: ARBORS, timeBase, pillarAngle });
  group.add(train.group);

  // The weight's full travel, as a world-y box over the mesh: the shadow
  // camera is fitted once at boot (main.js) and must cover the whole path,
  // not just the boot position, without growing the fitted bounds.
  weight.geometry.computeBoundingBox();
  const shadowPath = {
    mesh: weight,
    minY: WEIGHT_BOTTOM_Y + weight.geometry.boundingBox.min.y,
    maxY: WEIGHT_TOP_Y + weight.geometry.boundingBox.max.y,
  };

  return {
    group,
    train,
    /** Current y of the weight's top — a pure function of sim time. */
    weightHeight: () => weight.position.y,
    /** Advance the weight and the cord to simulation time t. */
    update(t) {
      weight.position.y = weightYAt(t);
      endpointCord(weight.position.y);
    },
    shadowPath,
  };
}

// The cord is a dark fibre, not metal.
let _cord = null;
function cordMaterial() {
  if (!_cord) {
    _cord = new THREE.MeshStandardMaterial({
      color: 0x241d14,
      metalness: 0.0,
      roughness: 0.95,
    });
  }
  return _cord;
}