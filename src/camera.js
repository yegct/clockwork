// camera.js — the orbit camera: OrbitControls, the default composed view
// and the camera URL parameters (`cam=free` with `pos=` / `target=`).
//
// The camera orbits the chapter-ring centre. State is deterministic: no
// damping, so the camera pose is a pure function of the user's inputs and
// `step()`/frame order cannot drift it. Per the machine profile, OrbitControls
// calls `update()` in its constructor and re-aims the camera at
// `controls.target`, so the target is set *after* construction and
// `update()` is called again here (and every frame from the render loop).
//
// Later tasks extend this module with the four preset poses, the glide
// animation and the keyboard shortcuts; this file owns only the controls
// themselves, their limits and how a pose gets applied.

import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

// The composed default view: a three-quarter view from the upper right, far
// enough out that the whole movement reads *and* the pendulum hangs in frame
// below it (t007: the bob must be visible here, so the pose is wider than
// t002's dial-centred framing).
export const DEFAULT_POS = [2.4, 1.34, 3.9];
export const DEFAULT_TARGET = [0, 0.26, 0]; // a touch below the dial centre

// Orbit limits: close enough to study the hands, far enough to see the
// whole movement; never above the dial's top or below the scene floor.
const MIN_DISTANCE = 1.2;
const MAX_DISTANCE = 10;
const MIN_POLAR_ANGLE = 0.12; // ~7° from straight above
const MAX_POLAR_ANGLE = Math.PI * 0.55; // ~9° below horizontal

/** Parse "x,y,z" into three finite numbers, or null. */
function parseVec(text) {
  if (!text) return null;
  const parts = text.split(',').map(Number);
  if (parts.length !== 3 || parts.some((n) => !Number.isFinite(n))) return null;
  return parts;
}

/**
 * Creates the OrbitControls for `camera` on `domElement`, applies the URL
 * pose (`cam=free&pos=x,y,z&target=x,y,z`; missing parts fall back to the
 * composed default) and returns the controls. Call `controls.update()`
 * once per frame from the render loop.
 */
export function createControls(camera, domElement, params) {
  const controls = new OrbitControls(camera, domElement);
  controls.enableDamping = false; // deterministic camera state
  controls.enablePan = false; // drag orbits; the target never drifts
  controls.minDistance = MIN_DISTANCE;
  controls.maxDistance = MAX_DISTANCE;
  controls.minPolarAngle = MIN_POLAR_ANGLE;
  controls.maxPolarAngle = MAX_POLAR_ANGLE;

  // Target first, then position, then one update to settle the orientation
  // (the constructor's own update aimed at the default target = origin).
  const free = params.get('cam') === 'free';
  const pos = (free && parseVec(params.get('pos'))) || DEFAULT_POS;
  const target = (free && parseVec(params.get('target'))) || DEFAULT_TARGET;
  controls.target.set(target[0], target[1], target[2]);
  camera.position.set(pos[0], pos[1], pos[2]);
  controls.update();

  return controls;
}

/** The current pose as a fresh plain object: position + orbit target. */
export function cameraPose(camera, controls) {
  return {
    x: camera.position.x,
    y: camera.position.y,
    z: camera.position.z,
    tx: controls.target.x,
    ty: controls.target.y,
    tz: controls.target.z,
  };
}