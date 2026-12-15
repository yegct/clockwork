// gears.js — parametric gear geometry, the full train and its phase solver.
//
// One shared module `m` sizes every wheel: pitch radius m·N/2, and any meshing
// pair's centre distance is exactly m·(N1+N2)/2. Gear outlines are THREE.Shape
// point loops (root arc → flank → tip → flank, one tooth centred on local
// angle 0) with a centre bore and optional lightening holes, extruded with a
// small bevel so the key light catches every tooth.
//
// The phase solver keeps every mesh tooth-into-gap: with the circular pitch
// π·m shared, the arc phases sA = rA·(θA − φAB) and sB = rB·(θB − φBA) satisfy
// the invariant  sA + sB ≡ π·m/2  (mod π·m)  once, hence at all instants (its
// derivative rA·ωA + rB·ωB vanishes for ωB = −ωA·NA/NB). The solver picks the
// driven wheel's initial angle from that invariant; angles are then pure
// functions of S, θ(S) = θ0 + ω·(S − S0), in float64, so meshing never slips.
// Parts fixed together on one arbor (wheel + pinion) share a phase.
//
// t006 builds the whole going train and the motion work on the arbors from
// layoutArbors: great wheel 80T → minute pinion 10T (8:1), minute wheel 72T →
// third pinion 12T (6:1), third wheel 50T → fourth pinion 10T (5:1), and the
// motion work minute pinion 10T → motion wheel 30T, motion pinion 8T → hour
// wheel 32T ((10·8)/(30·32) = 1/12, two meshes ⇒ same direction as the
// minute arbor). Rates in rev/h, + = counter-clockwise seen from the front:
// great wheel +1/8, minute arbor −1, motion arbor +1/3, hour −1/12, third +6,
// fourth −30.

import * as THREE from 'three';
import { brass, darkSteel } from './materials.js';

const TWO_PI = Math.PI * 2;
const SECONDS_PER_HOUR = 3600;

// --- profile -----------------------------------------------------------------

/**
 * Point loop of a gear/pinion outline, counter-clockwise, with one tooth
 * centred on local angle 0: tip land, two flanks, root arc. Straight-flank
 * trapezoid teeth, addendum m and dedendum 1.25 m; the fractions are halves of
 * the angular pitch p = 2π/N, chosen so the tooth is ≈0.44p thick at the pitch
 * circle (gap 0.56p: a slight backlash) and its tip clears the mate's root
 * flanks. `opts` may override tipFrac / rootFrac.
 */
export function gearOutline(N, m, opts = {}) {
  const p = TWO_PI / N;
  const th = (opts.tipFrac ?? 0.14) * p; // tip land half-width
  const rh = (opts.rootFrac ?? 0.32) * p; // tooth half-width at the root
  const r = (m * N) / 2;
  const ra = r + m; // tip radius
  const rf = r - 1.25 * m; // root radius
  const pts = [];
  const push = (ang, rad) =>
    pts.push([rad * Math.cos(ang), rad * Math.sin(ang)]);
  for (let k = 0; k < N; k++) {
    const a = k * p;
    push(a - th, ra); // tip land: start, crown, end
    push(a, ra);
    push(a + th, ra);
    push(a + rh, rf); // flank down, root arc: edge, centre, edge
    push(a + p / 2, rf);
    push(a + p - rh, rf);
  }
  return pts;
}

function signedArea(pts) {
  let s = 0;
  for (let i = 0; i < pts.length; i++) {
    const [x0, y0] = pts[i];
    const [x1, y1] = pts[(i + 1) % pts.length];
    s += x0 * y1 - x1 * y0;
  }
  return s / 2;
}

/**
 * Open crossings (lightening sectors) of a spoked wheel: `count` holes between
 * hub and rim inner radius, `width` radians of spoke left between them, the
 * first spoke centred on `phase`. Each hole is a closed sector loop
 * (hub arc → radial → rim arc → radial), wound clockwise against the outline.
 */
export function crossingHoles({ count, hub, rimInner, width, phase = 0 }) {
  const sigma = TWO_PI / count;
  const holes = [];
  for (let k = 0; k < count; k++) {
    const c0 = phase + k * sigma + width / 2;
    const c1 = phase + (k + 1) * sigma - width / 2;
    const pts = [];
    const SEG = 6;
    for (let i = 0; i <= SEG; i++) {
      const a = c0 + ((c1 - c0) * i) / SEG;
      pts.push([hub * Math.cos(a), hub * Math.sin(a)]);
    }
    for (let i = SEG; i >= 0; i--) {
      const a = c0 + ((c1 - c0) * i) / SEG;
      pts.push([rimInner * Math.cos(a), rimInner * Math.sin(a)]);
    }
    if (signedArea(pts) > 0) pts.reverse(); // holes wind opposite the outline
    holes.push(pts);
  }
  return holes;
}

/** THREE.Shape for a gear: the toothed outline plus bore/lightening holes. */
export function gearShape(N, m, opts = {}) {
  return shapeFromLoop(gearOutline(N, m, opts), opts);
}

/** Shape plumbing shared by gears.js and escape-wheel.js: loop → shape with
 *  bore, lightening holes and crossings as holes (opposite winding). */
export function shapeFromLoop(pts, opts) {
  const shape = new THREE.Shape();
  shape.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) shape.lineTo(pts[i][0], pts[i][1]);
  shape.closePath();
  const bore = new THREE.Path();
  bore.absarc(0, 0, opts.bore ?? 0.02, 0, TWO_PI, true); // opposite winding
  shape.holes.push(bore);
  for (const h of opts.lightening ?? []) {
    const hole = new THREE.Path();
    hole.absarc(h.x, h.y, h.r, 0, TWO_PI, true);
    shape.holes.push(hole);
  }
  for (const c of crossingHoles(opts.crossings ?? { count: 0 })) {
    const hole = new THREE.Path();
    hole.moveTo(c[0][0], c[0][1]);
    for (let i = 1; i < c.length; i++) hole.lineTo(c[i][0], c[i][1]);
    hole.closePath();
    shape.holes.push(hole);
  }
  return shape;
}

/** Extruded gear, centred on z = 0. A small bevel (if given) chamfers every
 *  tooth, leaf and hole edge so the key light catches them; it must stay far
 *  below half the tip land or it self-intersects at the tips. */
export function gearGeometry(N, m, opts = {}) {
  const depth = opts.depth ?? 0.02;
  const geo = new THREE.ExtrudeGeometry(gearShape(N, m, opts), {
    depth,
    bevelEnabled: opts.bevel !== undefined,
    bevelThickness: opts.bevel ?? 0,
    bevelSize: opts.bevel ?? 0,
    bevelOffset: 0,
    bevelSegments: 1,
    curveSegments: 24,
  });
  geo.translate(0, 0, -depth / 2);
  return geo;
}

// --- phase solver --------------------------------------------------------------

/** Reduce `a` modulo `period` into [−period/2, period/2). */
export function wrapPitch(a, period) {
  return a - period * Math.round(a / period);
}

/**
 * The driven wheel's initial angle for a meshing pair: given the driver's angle
 * θA, the line-of-centres direction φAB (driver → driven) and the shared
 * module, returns θB so that tooth meets gap along the line of centres at this
 * instant (and, by the invariant, at every instant).
 */
export function solveDrivenAngle(thetaA, teethA, teethB, m, phiAB) {
  const rA = (m * teethA) / 2;
  const rB = (m * teethB) / 2;
  const s = (Math.PI * m) / 2 - rA * (thetaA - phiAB);
  return phiAB + Math.PI + wrapPitch(s / rB, (TWO_PI / teethB));
}

/**
 * The mesh alignment error of one pair, in fractions of a tooth pitch:
 * 0 = tooth exactly into gap, 0.5 = a whole half-tooth out.
 */
export function meshError(thetaA, thetaB, teethA, teethB, m, phiAB) {
  const rA = (m * teethA) / 2;
  const rB = (m * teethB) / 2;
  const s =
    rA * (thetaA - phiAB) + rB * (thetaB - phiAB - Math.PI) - (Math.PI * m) / 2;
  return wrapPitch(s / (Math.PI * m), 1);
}

// --- the train ------------------------------------------------------------------

/**
 * Arbor positions in world x/y. The module follows from the great-wheel pair
 * (80T on the drum arbor, 10T on the minute arbor: centre distance 45m); the
 * other arbors then sit at exact centre distances from their drivers — third
 * at 42m (72T+12T), fourth at 30m (50T+10T), escape at 25m (40T+10T, the
 * wheel arrives in t008) and the motion arbor at 20m (10T+30T = 8T+32T, the
 * one centre distance both motion-work meshes share). Angles are a layout
 * choice: the train sweeps down the right and bottom of the movement, the
 * motion arbor sits left of the minute arbor.
 */
export function layoutArbors(drum, minute) {
  const m =
    (2 * Math.hypot(minute[0] - drum[0], minute[1] - drum[1])) / (80 + 10);
  const step = (from, dist, deg) => [
    from[0] + dist * Math.cos((deg * Math.PI) / 180),
    from[1] + dist * Math.sin((deg * Math.PI) / 180),
  ];
  const third = step(minute, 42 * m, -50);
  const fourth = step(third, 30 * m, 180);
  return {
    drum,
    minute,
    third,
    fourth,
    escape: step(fourth, 25 * m, 175),
    motion: step(minute, 20 * m, -168),
    module: m,
  };
}

// Part table, in gears() insertion order (t005's views find the minute pinion
// as the first 10-tooth entry). `keyed` parts are fixed to another part's
// arbor and share its phase; `driver` parts are mesh-driven and their phase is
// solved from the driver. Rates are exact (rev/h, + = CCW from the front).
const PARTS = [
  { name: 'greatWheel', teeth: 80, arbor: 'drum', rate: 1 / 8,
    z: -0.041, depth: 0.022, bore: 0.021,
    crossings: { count: 5, hub: 0.15, rimInner: 0.92, width: 0.3 } },
  { name: 'minutePinion', teeth: 10, arbor: 'minute', rate: -1,
    z: -0.041, depth: 0.022, bore: 0.02,
    driver: 'greatWheel', driverTeeth: 80, phiFrom: 'drum' },
  { name: 'minuteWheel', teeth: 72, arbor: 'minute', rate: -1, keyed: 'minutePinion',
    z: -0.171, depth: 0.022, bore: 0.02,
    crossings: { count: 6, hub: 0.15, rimInner: 0.94, width: 0.26, phase: 0 } },
  { name: 'thirdPinion', teeth: 12, arbor: 'third', rate: 6,
    z: -0.17, depth: 0.026, bore: 0.017,
    driver: 'minuteWheel', driverTeeth: 72, phiFrom: 'minute' },
  { name: 'thirdWheel', teeth: 50, arbor: 'third', rate: 6, keyed: 'thirdPinion',
    z: -0.039, depth: 0.022, bore: 0.017,
    crossings: { count: 5, hub: 0.15, rimInner: 0.58, width: 0.3, phase: 0.25 } },
  { name: 'fourthPinion', teeth: 10, arbor: 'fourth', rate: -30,
    z: -0.039, depth: 0.026, bore: 0.017,
    driver: 'thirdWheel', driverTeeth: 50, phiFrom: 'third' },
  { name: 'fourthWheel', teeth: 40, arbor: 'fourth', rate: -30, keyed: 'fourthPinion',
    z: -0.139, depth: 0.022, bore: 0.017,
    crossings: { count: 4, hub: 0.13, rimInner: 0.44, width: 0.3 } },
  { name: 'motionIdlerWheel', teeth: 30, arbor: 'motion', rate: 1 / 3,
    z: -0.039, depth: 0.022, bore: 0.017,
    driver: 'minutePinion', driverTeeth: 10, phiFrom: 'minute',
    crossings: { count: 3, hub: 0.11, rimInner: 0.32, width: 0.3 } },
  { name: 'motionIdlerPinion', teeth: 8, arbor: 'motion', rate: 1 / 3,
    keyed: 'motionIdlerWheel', z: -0.021, depth: 0.008, bore: 0.017 },
  { name: 'hourWheel', teeth: 32, arbor: 'minute', rate: -1 / 12,
    z: -0.021, depth: 0.008, bore: 0.027,
    driver: 'motionIdlerPinion', driverTeeth: 8, phiFrom: 'motion',
    crossings: { count: 4, hub: 0.11, rimInner: 0.34, width: 0.3 } },
];

// The five meshing pairs [driver, driven] — every external mesh reverses
// direction, and the motion work's two meshes (10→30, 8→32) compose to
// (10·8)/(30·32) = 1/12 with the hour wheel turning the same way as the
// minute arbor.
const MESHES = [
  ['greatWheel', 'minutePinion', 'drum', 'minute'],
  ['minutePinion', 'motionIdlerWheel', 'minute', 'motion'],
  ['minuteWheel', 'thirdPinion', 'minute', 'third'],
  ['thirdWheel', 'fourthPinion', 'third', 'fourth'],
  ['motionIdlerPinion', 'hourWheel', 'motion', 'minute'],
];

/**
 * Builds the full train on the given arbor positions. Returns { group,
 * update, gears, meshReport } — update(S) sets the angles from the displayed
 * time S = S0 + t (θ = θ0 + ω·(S − S0), float64), gears() and meshReport()
 * read the same state for the test contract.
 */
export function createTrain({ arbors, timeBase, pillarAngle = 0 }) {
  const m = arbors.module;
  const phiBetween = (aKey, bKey) =>
    Math.atan2(
      arbors[bKey][1] - arbors[aKey][1],
      arbors[bKey][0] - arbors[aKey][0],
    );
  const byName = Object.fromEntries(PARTS.map((p) => [p.name, p]));

  // Phases: solve each mesh-driven part from its driver; keyed parts (fixed
  // to the same arbor) share the driver-of-the-arbor's phase.
  const theta0 = {};
  for (const p of PARTS) {
    if (p.keyed) theta0[p.name] = theta0[p.keyed];
    else if (p.driver)
      theta0[p.name] = solveDrivenAngle(
        theta0[p.driver],
        p.driverTeeth,
        p.teeth,
        m,
        phiBetween(p.phiFrom, p.arbor),
      );
    else theta0[p.name] = 0; // the great wheel's phase is free (nothing drives it)
  }

  const group = new THREE.Group();
  const state = {};
  const meshes = {}; // name → Object3D whose rotation.z is the angle

  for (const p of PARTS) {
    const [x, y] = arbors[p.arbor];
    const opts = {
      depth: p.depth,
      bore: p.bore,
      bevel: 0.0012,
      crossings: p.crossings,
    };
    if (p.name === 'greatWheel') {
      // A pillar stands inside the great wheel's disc: open a crossing around
      // it so it reads as a standoff in the open, not a pierce (t005).
      opts.crossings = {
        ...p.crossings,
        phase: pillarAngle + Math.PI / p.crossings.count,
      };
    }
    const mesh = new THREE.Mesh(gearGeometry(p.teeth, m, opts), brass);
    mesh.castShadow = true;
    state[p.name] = theta0[p.name];
    if (p.name === 'hourWheel') {
      // The hour wheel carries the hour sleeve: a tube from the wheel forward
      // to the dial's hour tube, turning with it; its bore rides on the
      // stationary minute-arbor stub. Pivot group so both share the angle.
      const pivot = new THREE.Group();
      pivot.position.set(x, y, 0);
      mesh.position.z = p.z;
      const sleeveShape = new THREE.Shape();
      sleeveShape.absarc(0, 0, 0.026, 0, TWO_PI, false);
      const sleeveBore = new THREE.Path();
      sleeveBore.absarc(0, 0, 0.021, 0, TWO_PI, true);
      sleeveShape.holes.push(sleeveBore);
      const sleeveGeo = new THREE.ExtrudeGeometry(sleeveShape, {
        depth: 0.04,
        bevelEnabled: false,
        curveSegments: 24,
      });
      sleeveGeo.translate(0, 0, -0.026); // world z −0.026..0.014
      pivot.add(new THREE.Mesh(sleeveGeo, darkSteel));
      pivot.add(mesh);
      meshes[p.name] = pivot;
      group.add(pivot);
    } else {
      mesh.position.set(x, y, p.z);
      meshes[p.name] = mesh;
      group.add(mesh);
    }
  }

  function update(S) {
    const dt = S - timeBase;
    for (const p of PARTS) {
      const angle = theta0[p.name] + ((p.rate * TWO_PI) / SECONDS_PER_HOUR) * dt;
      state[p.name] = angle;
      meshes[p.name].rotation.z = angle;
    }
  }

  function gears() {
    const out = {};
    for (const p of PARTS) {
      out[p.name] = {
        name: p.name,
        teeth: p.teeth,
        angle: state[p.name],
        ratePerHour: p.rate,
      };
    }
    return out;
  }

  function meshReport() {
    let worst = 0;
    for (const [a, b, aKey, bKey] of MESHES) {
      const e = meshError(
        state[a],
        state[b],
        byName[a].teeth,
        byName[b].teeth,
        m,
        phiBetween(aKey, bKey),
      );
      worst = Math.max(worst, Math.abs(e));
    }
    return { pairs: MESHES.length, worstMisalignment: worst };
  }

  update(timeBase);
  return { group, update, gears, meshReport, module: m };
}