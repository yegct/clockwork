// escape-wheel.js — the escape wheel's hook-tooth profile generator (t008).
//
// The going train's gear/pinion profiles live in gears.js (shared module,
// tooth-into-gap phase solver). The escape wheel needs a different outline:
// N asymmetric hook teeth whose tips sit at exact pitch angles so the beat
// function can phase the wheel against the pallets. The shared loop→shape→
// extrude plumbing (bore, lightening holes, crossings) comes from gears.js.

import * as THREE from 'three';
import { shapeFromLoop } from './gears.js';

const TWO_PI = Math.PI * 2;

/**
 * Point loop of an escape-wheel outline, counter-clockwise, with one hook
 * tooth centred on each pitch angle `phase + k·2π/N` — the tip lies at
 * exactly that local angle (radius ra) so the beat function can phase the
 * wheel against the pallets. Each tooth: a concave scooped back sweeping
 * from the root up to a small tip land, then a near-radial impulse face
 * dropping back to the root. The hook leans counter-clockwise, the direction
 * the escape arbor turns.
 */
export function escapeOutline(N, m, opts = {}) {
  const p = TWO_PI / N;
  const r = (m * N) / 2;
  const ra = r + m;
  const rf = r - 1.25 * m;
  const phase = opts.phase ?? 0;
  const pts = [];
  const P = (rad, ang) => [rad * Math.cos(ang), rad * Math.sin(ang)];
  // Sample a quadratic Bézier, dropping its first point (the caller pushes it).
  const quad = (p0, p1, p2, n) => {
    for (let i = 1; i <= n; i++) {
      const t = i / n;
      const a = (1 - t) * (1 - t);
      const b = 2 * (1 - t) * t;
      const c = t * t;
      pts.push([
        a * p0[0] + b * p1[0] + c * p2[0],
        a * p0[1] + b * p1[1] + c * p2[1],
      ]);
    }
  };
  for (let k = 0; k < N; k++) {
    const a = phase + k * p;
    // Concave back: root → tip, control pulled in so the back scoops.
    const backRoot = P(rf, a - 0.44 * p);
    const backTip = P(ra, a - 0.02 * p);
    pts.push(backRoot);
    quad(backRoot, P(rf + 0.1 * (ra - rf), a - 0.3 * p), backTip, 4);
    // Tip land, centred on the tooth angle `a`.
    pts.push(P(ra, a + 0.02 * p));
    // Impulse face: tip → root, very slightly convex.
    const faceRoot = P(rf, a + 0.34 * p);
    quad(P(ra, a + 0.02 * p), P((ra + rf) / 2 - 0.006, a + 0.19 * p), faceRoot, 2);
    // Root arc to the next tooth's back.
    pts.push(P(rf, a + 0.45 * p));
  }
  return pts;
}

/** THREE.Shape for the escape wheel: hook-tooth outline plus bore/crossings. */
export function escapeWheelShape(N, m, opts = {}) {
  return shapeFromLoop(escapeOutline(N, m, opts), opts);
}

/**
 * Extruded escape wheel, centred on z = 0. No bevel: the hook tips are far
 * finer than a gear's tip lands and a bevel self-intersects there (the
 * approach's rule); the teeth read through the lighting instead.
 */
export function escapeWheelGeometry(N, m, opts = {}) {
  const depth = opts.depth ?? 0.02;
  const geo = new THREE.ExtrudeGeometry(escapeWheelShape(N, m, opts), {
    depth,
    bevelEnabled: false,
    curveSegments: 24,
  });
  geo.translate(0, 0, -depth / 2);
  return geo;
}