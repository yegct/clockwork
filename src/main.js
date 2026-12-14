import * as THREE from 'three';

// ---------------------------------------------------------------------------
// Clockwork — t001: minimal page and the test contract.
//
// A near-black scene with a placeholder (a brass cube on a dark plate) at the
// origin, slowly turntable-rotating on simulation time. The full test contract
// lives at the bottom: window.__demo = { ready, frame, step(), ... }.
//
// Time model: one simulation clock `simTime` (seconds). Under harness=1 it
// advances only through step(); otherwise it tracks the wall clock from a
// load-time origin. Everything time-based is a pure function of simTime.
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
camera.position.set(1.6, 1.0, 2.6);
camera.lookAt(0, 0.33, 0);

// --- lights -------------------------------------------------------------------

// One strong key light raking from the upper side; it casts the placeholder's
// shadow onto the plate.
const key = new THREE.DirectionalLight(0xfff1dd, 2.8);
key.position.set(3.5, 5.0, 2.5);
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

// --- placeholder: brass cube on a dark plate ----------------------------------

// Moderate metalness: with no environment map yet (PMREM arrives later) a
// fully metallic surface would read near-black. This reads as lit brass.
const brass = new THREE.MeshStandardMaterial({
  color: 0xc9a24b,
  metalness: 0.55,
  roughness: 0.35,
});

const plate = new THREE.Mesh(
  new THREE.CylinderGeometry(1.4, 1.4, 0.06, 48),
  new THREE.MeshStandardMaterial({
    color: 0x1a1a1e,
    metalness: 0.3,
    roughness: 0.7,
  }),
);
plate.position.y = 0; // top surface at y = 0.03
plate.receiveShadow = true;
scene.add(plate);

const CUBE = 0.6;
const turntable = new THREE.Group(); // rotates about y with simulation time
const cube = new THREE.Mesh(new THREE.BoxGeometry(CUBE, CUBE, CUBE), brass);
cube.position.y = 0.03 + CUBE / 2; // sits on the plate
cube.castShadow = true;
cube.receiveShadow = true;
turntable.add(cube);
scene.add(turntable);

// --- simulation time ----------------------------------------------------------

const TURN_RATE = 0.35; // turntable radians per simulation second (slow)
let simTime = 0; // seconds; advanced by step() or by the wall clock

const wallOrigin = Date.now();

function updateScene(t) {
  // Pure function of t: nothing accumulates between frames.
  turntable.rotation.y = TURN_RATE * t;
}

function step(seconds) {
  simTime += seconds;
  updateScene(simTime); // transforms update immediately; rendering is next rAF
}

// --- render loop ---------------------------------------------------------------

let firstFrame = true;
let frameCount = 0;

function loop() {
  requestAnimationFrame(loop);
  if (!harnessMode) {
    // Real-time mode: simulation time is the wall clock minus the load origin.
    simTime = (Date.now() - wallOrigin) / 1000;
  }
  // Under harness=1 nothing above moves time: the loop keeps rendering but
  // the simulation is frozen until step() is called.
  updateScene(simTime);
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
  // Turntable angle in radians, unbounded (never wrapped).
  placeholderAngle: () => TURN_RATE * simTime,
  // Simulation seconds since load (approach.md surface; grows here as needed).
  simTime: () => simTime,
};
window.__demo = demo;

requestAnimationFrame(loop);