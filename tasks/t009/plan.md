# t009 plan: lighting, shadows, vignette and mood
`main.js`: RoomEnvironment PMREM as `scene.environment`, low `environmentIntensity`;
ACESFilmic tone mapping, tuned exposure; shadow camera refitted tightly to the
movement (2048² PCFShadowMap and upper-right-front key light kept, so gear
shadows fall down-left onto the backplate). `materials.js`: brass metalness up
now that an environment exists. `index.html`: vignette div over the canvas,
radial-gradient transparent centre → ~55% black corners, `pointer-events: none`.
`main.js` exposes `window.__demo.lighting()`: `{shadowType, shadowMapSize,
toneMapping, exposure, environmentIntensity, background:[r,g,b], casters,
receivers, shadowCamera:{left,right,top,bottom}, vignette:{present,pointerEvents,gradient}}`.
Risks: shadow acne on the plate after the refit (bias); the vignette div must
not steal pointer events from OrbitControls; frame budget with the 2048² map.
Result: warm brass on near-black; gear-shadow plate areas darker than lit
plate; corners vignette to black; 60 fps.