// camera.js — the orbit camera: OrbitControls, the four preset poses, the
// glide between them, the double-click reset, and the camera URL parameters
// (`cam=<preset>` for the initial viewpoint, `cam=free` with `pos=`/`target=`).
//
// The camera orbits the chapter-ring centre. State is deterministic: no
// damping, so the camera pose is a pure function of the user's inputs and
// `step()`/frame order cannot drift it. Per the machine profile, OrbitControls
// calls `update()` in its constructor and re-aims the camera at
// `controls.target`, so the target is set *after* construction and
// `update()` is called again here (and every frame from the render loop).
//
// The preset rig (t010) selects poses from DOM buttons, Digit1..4,
// `__demo.preset(name)` and the canvas double-click, and glides camera
// position + orbit target over 1.2 s of *simulation* time with smoothstep
// easing — so `step()` completes a glide deterministically under `harness=1`.
// Any orbit interaction ('start': drag or wheel) cancels the glide.

import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

// The composed default view: a three-quarter view from the upper right, far
// enough out that the *whole* movement reads — the great wheel's tip circle
// (top at y ≈ 2.43) with clear space above it, the train below, and the bob
// and weight hanging in frame (t012: the fit is vertical, so one distance
// serves both 16:9 and 16:10). The target sits at the movement's visual
// centre (between the dial and the great wheel/third-wheel mass, mid-height
// of the whole train plus pendulum) so the composition centres in frame.
export const DEFAULT_POS = [3.67, 1.97, 5.48];
export const DEFAULT_TARGET = [0.3, 0.45, 0];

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

// --- the four curated preset poses (t010) --------------------------------------

// Movement is the composed default view the page loads with (DEFAULT_POS /
// DEFAULT_TARGET); the others frame the escapement close on the wheel and
// pallets (the same framing t008's accepted close view used), the dial
// square-on at the chapter ring, and the pendulum bob from a low angle.
// All four sit inside the orbit limits above (distance 1.2..10, polar
// ~7°..99°) so controls.update() never clamps a pose the user selected.
export const PRESETS = {
  movement: { pos: DEFAULT_POS, target: DEFAULT_TARGET },
  escapement: { pos: [-0.45, -0.05, 1.7], target: [-0.75, -0.35, 0] },
  dial: { pos: [0, 0.33, 2.4], target: [0, 0.33, 0] },
  pendulum: { pos: [0.45, -1.42, 1.45], target: [0, -1.3, 0.1] },
};

// Selection order: the DOM buttons left to right, and Digit1..4.
export const PRESET_ORDER = ['movement', 'escapement', 'dial', 'pendulum'];

export const PRESET_KEYS = {
  Digit1: 'movement',
  Digit2: 'escapement',
  Digit3: 'dial',
  Digit4: 'pendulum',
};

const GLIDE_SECONDS = 1.2; // of simulation time
const smoothstep = (t) => t * t * (3 - 2 * t);
const clamp01 = (t) => (t < 0 ? 0 : t > 1 ? 1 : t);
const lerp = (a, b, t) => a + (b - a) * t;

/**
 * Creates the OrbitControls for `camera` on `domElement`, applies the URL
 * pose (`cam=<preset>` places that pose at once; `cam=free&pos=x,y,z&target=
 * x,y,z`; missing parts fall back to the composed default) and returns the
 * controls. Call `controls.update()` once per frame from the render loop.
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
  const camParam = params.get('cam');
  const pose = PRESETS[camParam]; // a named preset, or undefined
  const free = camParam === 'free';
  const pos =
    (free && parseVec(params.get('pos'))) ||
    (pose && pose.pos) ||
    DEFAULT_POS;
  const target =
    (free && parseVec(params.get('target'))) ||
    (pose && pose.target) ||
    DEFAULT_TARGET;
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

// --- the preset rig (t010) -------------------------------------------------------

/**
 * Wires preset selection (DOM buttons with `data-preset`, Digit1..4, the
 * canvas double-click) to the glide, and returns { select, update, presets,
 * preset }:
 *
 * - `select(name)` / `preset(name)` start a glide from the current pose to
 *   the named preset over GLIDE_SECONDS of simulation time and return the
 *   target pose (a plain object, or null for an unknown name). Calling it
 *   again mid-glide restarts from the current pose.
 * - `update(simTime)` advances the glide — call it from the simulation update
 *   so `step()` completes it deterministically (under `harness=1` the frozen
 *   sim time cannot move the camera on its own).
 *
 * Any orbit interaction cancels the glide: OrbitControls fires 'start' on
 * pointerdown and on wheel, and once the user takes over the camera is theirs
 * again. The double-click on the canvas glides back to the Movement view.
 */
export function createPresetRig({ camera, controls, dom, getSimTime }) {
  let glide = null; // { from, to, start } — poses as plain {x,y,z,tx,ty,tz}

  function poseOf(name) {
    const p = PRESETS[name];
    if (!p) return null;
    return {
      x: p.pos[0], y: p.pos[1], z: p.pos[2],
      tx: p.target[0], ty: p.target[1], tz: p.target[2],
    };
  }

  function select(name) {
    const to = poseOf(name);
    if (!to) return null;
    glide = { from: cameraPose(camera, controls), to, start: getSimTime() };
    return { ...to };
  }

  function update(simTime) {
    if (!glide) return;
    const u = clamp01((simTime - glide.start) / GLIDE_SECONDS);
    const e = smoothstep(u);
    const { from, to } = glide;
    camera.position.set(
      lerp(from.x, to.x, e),
      lerp(from.y, to.y, e),
      lerp(from.z, to.z, e),
    );
    controls.target.set(
      lerp(from.tx, to.tx, e),
      lerp(from.ty, to.ty, e),
      lerp(from.tz, to.tz, e),
    );
    if (u >= 1) glide = null;
  }

  // A drag or a zoom takes over: cancel the glide (OrbitControls 'start').
  controls.addEventListener('start', () => {
    glide = null;
  });

  // The DOM buttons (index.html) and the Digit1..4 keys.
  for (const btn of document.querySelectorAll('#presets button[data-preset]')) {
    btn.addEventListener('click', () => select(btn.dataset.preset));
  }
  window.addEventListener('keydown', (e) => {
    const name = PRESET_KEYS[e.code];
    if (name) select(name);
  });

  // Double-click on the canvas: glide back to the composed default view.
  dom.addEventListener('dblclick', () => select('movement'));

  return {
    select,
    update,
    presets: () => [...PRESET_ORDER],
    preset: (name) => select(name),
  };
}