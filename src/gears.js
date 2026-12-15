// gears.js — parametric gear geometry and the train's phase solver (t005).
//
// One shared module `m` sizes every wheel: pitch radius m·N/2, and any meshing
// pair's centre distance is exactly m·(N1+N2)/2. Gear outlines are THREE.Shape
// point loops (root arc → flank → tip → flank, one tooth centred on local
// angle 0) with a centre bore and optional lightening holes, extruded without
// bevel (a bevel self-intersects at tooth tips).
//
// The phase solver keeps every mesh tooth-into-gap: with the circular pitch
// π·m shared, the arc phases sA = rA·(θA − φAB) and sB = rB·(θB − φBA) satisfy
// the invariant  sA + sB ≡ π·m/2  (mod π·m)  once, hence at all instants (its
// derivative rA·ωA + rB·ωB vanishes for ωB = −ωA·NA/NB). The solver picks the
// driven wheel's initial angle from that invariant; angles are then pure
// functions of S, θ(S) = θ0 + ω·(S − S0), in float64, so meshing never slips.
//
// t005 builds the first real pair on the existing arbors: the 80-tooth great
// wheel on the drum arbor meshing with the 10-leaf pinion on the minute arbor,
// brass on the darkened-steel arbors, at the exact 8:1 opposite ratio.

import * as THREE from 'three';
import { brass } from './materials.js';

const TWO_PI = Math.PI * 2;
const SECONDS_PER_HOUR = 3600;

// --- the pair of the first train stage (approach.md §4) ----------------------

const GREAT = { name: 'greatWheel', teeth: 80, ratePerHour: 1 / 8 };
const PINION = { name: 'minutePinion', teeth: 10, ratePerHour: -1 };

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
  const pts = gearOutline(N, m, opts);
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
 * Builds the first meshing pair on the given arbor positions: the great wheel
 * on `arbors.drum`, the pinion on `arbors.minute`. Returns { group, update,
 * gears, meshReport } — update(S) sets the angles from the displayed time
 * S = S0 + t (θ = θ0 + ω·(S − S0), float64), gears() and meshReport() read the
 * same state for the test contract.
 */
export function createTrain({ arbors, timeBase, zBack = -0.052, pillarAngle = 0 }) {
  const [dx, dy] = arbors.drum;
  const [mx, my] = arbors.minute;
  // Shared module: the centre distance is exactly m·(N1+N2)/2.
  const centreDist = Math.hypot(mx - dx, my - dy);
  const m = (2 * centreDist) / (GREAT.teeth + PINION.teeth);
  const phi = Math.atan2(my - dy, mx - dx); // line of centres, drum → minute

  const omegaG = (GREAT.ratePerHour * TWO_PI) / SECONDS_PER_HOUR;
  const omegaP = (PINION.ratePerHour * TWO_PI) / SECONDS_PER_HOUR;
  const theta0G = 0; // the great wheel's phase is free (nothing drives it yet)
  const theta0P = solveDrivenAngle(theta0G, GREAT.teeth, PINION.teeth, m, phi);

  const group = new THREE.Group();

  // The great wheel is spoked: five open crossings between hub and rim. The
  // phase puts a crossing over `pillarAngle` (a pillar standing inside the
  // wheel's disc) so it reads as a standoff in the open, not a pierce.
  const crossCount = 5;
  const greatGeo = gearGeometry(GREAT.teeth, m, {
    depth: 0.022,
    bore: 0.021,
    bevel: 0.0012,
    crossings: {
      count: crossCount,
      hub: 0.15,
      rimInner: 0.92,
      width: 0.3,
      phase: pillarAngle + Math.PI / crossCount,
    },
  });
  const greatWheel = new THREE.Mesh(greatGeo, brass);
  greatWheel.position.set(dx, dy, zBack + 0.011);
  greatWheel.castShadow = true;
  group.add(greatWheel);

  const pinionGeo = gearGeometry(PINION.teeth, m, {
    depth: 0.026,
    bore: 0.022,
    bevel: 0.0012,
  });
  const pinion = new THREE.Mesh(pinionGeo, brass);
  pinion.position.set(mx, my, zBack + 0.013);
  pinion.castShadow = true;
  group.add(pinion);

  const state = { greatWheel: theta0G, minutePinion: theta0P };

  function update(S) {
    const dt = S - timeBase;
    state.greatWheel = theta0G + omegaG * dt;
    state.minutePinion = theta0P + omegaP * dt;
    greatWheel.rotation.z = state.greatWheel;
    pinion.rotation.z = state.minutePinion;
  }

  function gears() {
    const out = {};
    for (const w of [GREAT, PINION]) {
      out[w.name] = {
        name: w.name,
        teeth: w.teeth,
        angle: state[w.name],
        ratePerHour: w.ratePerHour,
      };
    }
    return out;
  }

  function meshReport() {
    const e = meshError(
      state.greatWheel,
      state.minutePinion,
      GREAT.teeth,
      PINION.teeth,
      m,
      phi,
    );
    return { pairs: 1, worstMisalignment: Math.abs(e) };
  }

  update(timeBase);
  return { group, update, gears, meshReport, module: m };
}