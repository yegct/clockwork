import * as THREE from 'three';
import { createClock, minuteAngle, hourAngle } from './time.js';
import { createDial } from './dial.js';
import { createMovement, ARBORS } from './movement.js';
import { createPendulum } from './pendulum.js';
import { createEscapement } from './escapement.js';
import { createControls, cameraPose } from './camera.js';

// ---------------------------------------------------------------------------
// Clockwork — t004: the movement's static skeleton (movement.js:
// backplate, bridges, drum, cord, weight) on top of t003's orbit camera
// and t002's time base, chapter ring and hands.
//
// A near-black scene carrying the open brass chapter ring with its hour
// marks, minute track and hands, driven by the single clock in time.js:
// the time base S0 (seconds-since-midnight at load, overridable by the URL
// `time=` parameter) plus simulation time, with every hand angle a pure
// function of S = S0 + t. The camera orbits the dial centre via
// OrbitControls (camera.js): drag orbits, wheel zooms, and `cam=free` with
// `pos=`/`target=` places it exactly. The full test contract lives at the
// bottom: window.__demo = { ready, frame, step(), hands(), camera(), ... }.
// ---------------------------------------------------------------------------

const params = new URLSearchParams(location.search);
const harnessMode = params.has('harness');

// --- renderer ---------------------------------------------------------------

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.shadowMap.enabled = true; // PCFShadowMap (the r187 default)
// outputColorSpace defaults to THREE.SRGBColorSpace; leave it.
document.body.appendChild(renderer.domElement);

// --- scene and camera ---------------------------------------------------------

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x050506);

const camera = new THREE.PerspectiveCamera(
  45,
  window.innerWidth / window.innerHeight,
  0.1,
  100,
);

// OrbitControls (camera.js): drag orbits, wheel zooms, deterministic state.
// The URL pose (`cam=free&pos=…&target=…`) or the composed default view is
// applied inside; its orientation faces the orbit target.
const controls = createControls(camera, renderer.domElement, params);

// --- lights -------------------------------------------------------------------

// One strong key light raking from the upper side.
const key = new THREE.DirectionalLight(0xfff1dd, 3.8);
key.position.set(3.5, 4.6, 3.0);
key.castShadow = true;
key.shadow.mapSize.set(2048, 2048);
key.shadow.camera.near = 0.5;
key.shadow.camera.far = 20;
key.shadow.camera.left = -4;
key.shadow.camera.right = 4;
key.shadow.camera.top = 4;
key.shadow.camera.bottom = -4;
key.shadow.bias = -0.0005;
scene.add(key);

// Cool-sky / warm-ground hemisphere fill so unlit sides still read.
const fill = new THREE.HemisphereLight(0x8899bb, 0x332211, 0.6);
scene.add(fill);

// --- clock and dial -------------------------------------------------------------

const clock = createClock(params);

const dial = createDial();
// Ring centre at the camera target so the dial centres in the default view.
dial.group.position.set(0, 0.33, 0);
scene.add(dial.group);

// The movement's static skeleton (t004): backplate, bridges, drum, cord
// and the weight hanging at rest beside it. Its weight height is fixed by
// design — weightHeight() below exposes it, constant across steps.
const movement = createMovement(clock.timeBase);
scene.add(movement.group);

// The pendulum (t007): suspension bracket under the backplate's bottom
// edge, slender rod and polished lens bob, swinging side-to-side in the
// x–y plane as θ = A·sin(π·S) — period exactly 2 s, one beat per second.
const pendulum = createPendulum();
scene.add(pendulum.group);
pendulum.update(clock.now); // initial pose before the first frame

// The escape wheel and its beat-locked motion (t008a): the 30-tooth wheel
// and its 10-leaf pinion on the escape arbor (the pinion completes the 120:1
// train against the fourth wheel), turning by the beat function — one tooth
// per whole-second crossing of S, locked between beats. The anchor and
// pallets that lock it arrive in t008b.
const escapement = createEscapement({
  arbors: ARBORS,
  train: movement.train,
  timeBase: clock.timeBase,
});
scene.add(escapement.group);

// --- simulation time ----------------------------------------------------------

const wallOrigin = Date.now();

function updateScene(t) {
  // Pure function of t: nothing accumulates between frames.
  const S = clock.timeBase + t;
  dial.minutePivot.rotation.z = minuteAngle(S);
  dial.hourPivot.rotation.z = hourAngle(S);
  movement.train.update(S);
  pendulum.update(S);
  escapement.update(S);
}

function step(seconds) {
  clock.advance(seconds);
  updateScene(clock.simTime); // transforms update immediately; rendering is next rAF
}

// --- render loop ---------------------------------------------------------------

let firstFrame = true;
let frameCount = 0;

function loop() {
  requestAnimationFrame(loop);
  if (!harnessMode) {
    // Real-time mode: simulation time is the wall clock minus the load origin,
    // so S tracks the wall clock exactly and the hands never drift.
    clock.setSimTime((Date.now() - wallOrigin) / 1000);
  }
  // Under harness=1 nothing above moves time: the loop keeps rendering but
  // the simulation is frozen until step() is called.
  updateScene(clock.simTime);
  controls.update(); // keeps the orbit camera settled (no damping: no drift)
  renderer.render(scene, camera);
  frameCount += 1;
  if (firstFrame) {
    firstFrame = false;
    demo.ready = true;
  }
}

// --- resize ----------------------------------------------------------------------

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

// --- test contract -----------------------------------------------------------------

const demo = {
  ready: false,
  get frame() {
    return frameCount;
  },
  step,
  // Current camera pose: position and orbit target, fresh plain object.
  camera: () => cameraPose(camera, controls),
  // Simulation seconds since load.
  simTime: () => clock.simTime,
  // Time base: seconds-since-midnight at load (or the `time=` override).
  timeBase: () => clock.timeBase,
  // Current base seconds: S = S0 + simTime.
  nowSeconds: () => clock.now,
  // Hand angles in radians, unwrapped (magnitude grows with time); negative
  // is clockwise as seen from the front.
  hands: () => clock.hands(),
  // Current y of the hanging weight — constant by design (no descent,
  // no winding).
  weightHeight: () => movement.weightHeight(),
  // Pendulum state: {angle, amplitude, period}. The swing is θ = A·sin(π·S)
  // — a pure function of the displayed time S: period exactly 2 s, zero
  // crossings at whole seconds, extremes at half-integers.
  pendulum: () => pendulum.state(),
  // World position {x, y, z} of the bob's centre (hangs below the
  // backplate's bottom edge, forward of the wheel plane).
  pendulumBob: () => pendulum.bobWorld(),
  // Escapement state: {wheelAngle, teeth, beats, locked, beatProgress,
  // anchorAngle}. wheelAngle is the beat function's angle (unwrapped): one
  // tooth space (2π/30) per whole-second beat, with a 0.2 s smoothstep
  // impulse at each crossing and a lock on the pallets between beats;
  // beats counts integer beats elapsed since load; beatProgress is the
  // fraction of the current second; anchorAngle is the anchor's rock,
  // KA·sin(π·S) — in phase with the pendulum.
  escapement: () => escapement.state(),
  // Per rotating part {name, teeth, angle, ratePerHour} (radians about +z,
  // unwrapped; rate in revolutions per hour, + = counter-clockwise from the
  // front) and the mesh alignment report {pairs, worstMisalignment} (fractions
  // of a tooth pitch, 0 = tooth exactly into gap).
  gears: () => movement.train.gears(),
  meshReport: () => movement.train.meshReport(),
};
window.__demo = demo;

requestAnimationFrame(loop);