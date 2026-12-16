import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { createClock, minuteAngle, hourAngle, secondAngle } from './time.js';
import { brass, darkSteel, silver } from './materials.js';
import { createDial } from './dial.js';
import { createMovement, ARBORS } from './movement.js';
import { createPendulum } from './pendulum.js';
import { createEscapement } from './escapement.js';
import { createControls, cameraPose, createPresetRig } from './camera.js';
import { createSound } from './sound.js';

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
// ACES filmic tone mapping: deepens the shadows, rolls the brass highlights
// off instead of clipping (the profile: linear 0.01 shows as ~8/255).
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.05;
// outputColorSpace defaults to THREE.SRGBColorSpace; leave it.
document.body.appendChild(renderer.domElement);

// --- scene and camera ---------------------------------------------------------

const scene = new THREE.Scene();
// Near-black background: not tone mapped (machine profile), so the hex is
// what reaches the screen.
scene.background = new THREE.Color(0x050506);

// Room environment through a PMREM, at low intensity: metals need an
// environment or they read near-black (LESSONS); this is what lets the brass
// carry metalness 0.85+ and still read warm in the dark workshop mood.
const room = new RoomEnvironment();
const pmrem = new THREE.PMREMGenerator(renderer);
scene.environment = pmrem.fromScene(room, 0.04).texture;
scene.environmentIntensity = 0.45;
room.dispose();
pmrem.dispose();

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

// One strong key light raking from the upper side. It casts the gear-shaped
// shadows the design asks for: the only shadow-casting light, 2048² PCF map,
// ortho bounds fitted tightly to the movement below (fitShadowCamera), so
// the texel density stays high and the plate's shadows read crisp.
const key = new THREE.DirectionalLight(0xfff1dd, 4.6);
key.position.set(3.5, 4.6, 3.0);
key.castShadow = true;
key.shadow.mapSize.set(2048, 2048);
key.shadow.bias = -0.0005;
scene.add(key);

/**
 * Fits the light's shadow camera tightly to `root`'s meshes: each mesh's
 * world bounding-box corners are projected into the light's view space — the
 * same orientation the shadow-map renderer uses (camera at the light,
 * looking at its target) — and the ortho bounds plus near/far are set from
 * the union, with a small margin for the swinging parts. Per-mesh corners,
 * not one global box: the scene's extremes sit in different places (great
 * wheel top-right, train below, bob underneath), and a global box's corners
 * would invent empty space far outside every object. The light and scene are
 * static, so this runs once at boot. `pathBox` ({mesh, minY, maxY}) widens
 * one mesh's box to a moving part's whole travel (t015: the weight descends
 * and is lifted again), so the fitted bounds cover the path too without
 * growing past what the boot-time union already spans.
 */
function fitShadowCamera(light, root, pathBox) {
  const cam = light.shadow.camera;
  cam.position.copy(light.position);
  cam.lookAt(light.target.position);
  cam.updateMatrixWorld();
  root.updateMatrixWorld(true);
  const min = new THREE.Vector3(Infinity, Infinity, Infinity);
  const max = new THREE.Vector3(-Infinity, -Infinity, -Infinity);
  const worldBox = new THREE.Box3();
  const v = new THREE.Vector3();
  root.traverse((o) => {
    if (!o.isMesh || !o.geometry) return;
    if (!o.geometry.boundingBox) o.geometry.computeBoundingBox();
    worldBox.copy(o.geometry.boundingBox).applyMatrix4(o.matrixWorld);
    if (pathBox && o === pathBox.mesh) {
      worldBox.min.y = Math.min(worldBox.min.y, pathBox.minY);
      worldBox.max.y = Math.max(worldBox.max.y, pathBox.maxY);
    }
    for (let i = 0; i < 8; i++) {
      v.set(
        i & 1 ? worldBox.max.x : worldBox.min.x,
        i & 2 ? worldBox.max.y : worldBox.min.y,
        i & 4 ? worldBox.max.z : worldBox.min.z,
      ).applyMatrix4(cam.matrixWorldInverse);
      min.min(v);
      max.max(v);
    }
  });
  const M = 0.1; // margin: slop for the pendulum's swing and gear motion
  cam.left = min.x - M;
  cam.right = max.x + M;
  cam.bottom = min.y - M;
  cam.top = max.y + M;
  // The shadow camera looks down −z in its own space, so a point's depth is
  // −z; near/far are positive distances along the view direction.
  cam.near = Math.max(0.05, -max.z - M);
  cam.far = -min.z + M;
  cam.updateProjectionMatrix();
}

// Cool-sky / warm-ground hemisphere fill so unlit sides still read. Kept
// low: metals take nothing from it, and on the near-black backplate it is
// the shadow side's only light — a strong fill would wash the gear shadows
// out (t009: the plate's lit/shadowed contrast is what makes them read).
const fill = new THREE.HemisphereLight(0x8899bb, 0x332211, 0.3);
scene.add(fill);

// --- clock and dial -------------------------------------------------------------

const clock = createClock(params);

const dial = createDial();
// Ring centre at the camera target so the dial centres in the default view.
dial.group.position.set(0, 0.33, 0);
scene.add(dial.group);

// The movement's static skeleton (t004): backplate, bridges, drum, cord
// and the weight hanging beside it. Since t015 the weight descends as the
// clock runs and is lifted again at the bottom: weightHeight() below
// exposes its y, a pure function of simulation time.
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

// Fit the key light's shadow camera tightly to the whole clock now that
// every group is in the scene (t009: crisp gear shadows on the backplate),
// widened over the weight's whole descent-and-lift path (t015).
fitShadowCamera(key, scene, movement.shadowPath);

// --- preset viewpoints and the glide (t010) --------------------------------------

// The four curated poses, reachable from the DOM buttons, Digit1..4,
// `__demo.preset(name)` and the canvas double-click. Selecting one glides the
// camera position and orbit target over 1.2 s of *simulation* time (smoothstep
// easing); the glide is advanced from `updateScene` so `step()` completes it
// deterministically under `harness=1`, and any orbit drag cancels it.
const presetRig = createPresetRig({
  camera,
  controls,
  dom: renderer.domElement,
  getSimTime: () => clock.simTime,
});

// --- tick-tock sound (t011) ------------------------------------------------------

// Web Audio tick/tock (sound.js): the context is created or resumed on the
// viewer's first pointerdown/keydown; until then (and whenever muted) beats
// pass silently. The beat hook runs from updateScene below, so sounds fire
// exactly when floor(S) increments — in step() under harness=1, within a
// frame of the wall-clock second in real-time mode.
const audio = createSound();

// --- simulation time ----------------------------------------------------------

const wallOrigin = Date.now();

function updateScene(t) {
  // Pure function of t: nothing accumulates between frames.
  const S = clock.timeBase + t;
  dial.minutePivot.rotation.z = minuteAngle(S);
  dial.hourPivot.rotation.z = hourAngle(S);
  dial.secondPivot.rotation.z = secondAngle(S); // stepped: one second per beat
  movement.update(t); // weight descends / is lifted: sim time, not S
  movement.train.update(S);
  pendulum.update(S);
  escapement.update(S);
  audio.beat(S); // tick on even beats, tock on odd; silent until a gesture
  presetRig.update(t); // the preset glide runs on simulation time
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
  // Preset viewpoints (t010): the names in selection order, and
  // preset(name) — select one (same as its button / Digit key): glides the
  // camera over 1.2 s of simulation time and returns the target pose
  // {x, y, z, tx, ty, tz}, or null for an unknown name.
  presets: () => presetRig.presets(),
  preset: (name) => presetRig.preset(name),
  // Simulation seconds since load.
  simTime: () => clock.simTime,
  // Time base: seconds-since-midnight at load (or the `time=` override).
  timeBase: () => clock.timeBase,
  // Current base seconds: S = S0 + simTime.
  nowSeconds: () => clock.now,
  // Hand angles in radians, unwrapped (magnitude grows with time); negative
  // is clockwise as seen from the front. The second hand's angle steps: it
  // moves exactly one second's worth (π/30 rad) at each whole-second crossing
  // of S — the escapement's beat — one revolution per minute (t014).
  hands: () => clock.hands(),
  // Current y of the hanging weight (t015): descends steadily as the clock
  // runs, lifted back to the top at the bottom; a pure function of
  // simulation time, exposed so checks can watch the cycle.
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
  // Sound state (t011): {muted, state, ticks, tocks, volume} — state is the
  // AudioContext's state ('none' before the first gesture creates it),
  // ticks/tocks count the sounds actually played (silent skips don't count),
  // volume is the master gain's current value.
  sound: () => audio.state(),
  // Flip the mute (the same path as the speaker button); returns the new
  // state object.
  toggleSound: () => audio.toggle(),
  // The dial's materials (t013): {hands, brass, tube} — the hands' silver,
  // the chapter ring's brass and the hands' tubes' darkened steel — each
  // {color: [r, g, b] as 8-bit sRGB channels, metalness, roughness}, read
  // live from the shared material instances.
  materials: () => {
    const describe = (m) => {
      const hex = m.color.getHex(); // sRGB by default in r187
      return {
        color: [(hex >> 16) & 255, (hex >> 8) & 255, hex & 255],
        metalness: m.metalness,
        roughness: m.roughness,
      };
    };
    return {
      hands: describe(silver),
      brass: describe(brass),
      tube: describe(darkSteel),
    };
  },
  // Lighting/mood state (t009): the shadow setup, tone mapping, environment,
  // background, shadow-caster/receiver counts, the fitted shadow camera's
  // ortho bounds and the vignette overlay's presence and styling.
  lighting: () => {
    const bg = scene.background;
    let casters = 0;
    let receivers = 0;
    scene.traverse((o) => {
      if (o.isMesh) {
        if (o.castShadow) casters += 1;
        if (o.receiveShadow) receivers += 1;
      }
    });
    const sc = key.shadow.camera;
    const vig = document.getElementById('vignette');
    const vigStyle = vig ? getComputedStyle(vig) : null;
    return {
      shadowType: renderer.shadowMap.type,
      shadowMapSize: key.shadow.mapSize.x,
      toneMapping: renderer.toneMapping,
      exposure: renderer.toneMappingExposure,
      environmentIntensity: scene.environmentIntensity,
      // Background as 8-bit sRGB channels (the clear colour: not tone mapped).
      background: [
        Math.round(bg.r * 255),
        Math.round(bg.g * 255),
        Math.round(bg.b * 255),
      ],
      casters,
      receivers,
      shadowCamera: {
        left: sc.left,
        right: sc.right,
        top: sc.top,
        bottom: sc.bottom,
      },
      vignette: vig
        ? {
            present: true,
            pointerEvents: vigStyle.pointerEvents,
            gradient: vigStyle.backgroundImage,
          }
        : { present: false, pointerEvents: 'auto', gradient: '' },
    };
  },
};
window.__demo = demo;

requestAnimationFrame(loop);