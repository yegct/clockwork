// sound.js — the tick-tock sound and the speaker toggle (t011).
//
// Plain Web Audio, synthesised entirely in code: a dry woody strike is a
// short white-noise burst through a bandpass (~2 kHz for the tick, ~1.4 kHz
// for the tock) plus a low "wood" thump (sine ~170/140 Hz, fast exponential
// decay), all through a modest master gain (~0.12). No reverb, no delay.
//
// The AudioContext is created (or resumed) on the first pointerdown or
// keydown anywhere — sound begins only once the viewer has interacted, per
// the browser autoplay policy. Until then, and whenever sound is muted or
// the context is not running, beats are skipped silently: no node churn, no
// errors, so harness=1 (which never clicks) stays quiet and clean.
//
// Beat hook: main.js calls beat(S) from the simulation update; when
// floor(S) crosses an integer, exactly one sound fires — tick on an even
// beat, tock on an odd one (approach.md §3/§8) — so the sound, the pallet
// lock and the train share the one clock. A large jump (step(3600)) sounds
// only its latest beat rather than machine-gunning every crossing.

const MASTER_VOLUME = 0.12; // modest: the tick is present, not loud (DESIGN)
const NOISE_SECONDS = 0.03; // the white-noise burst: ~30 ms

export function createSound() {
  let ctx = null; // AudioContext, created on the first gesture
  let master = null; // master gain node (mute switches it 0 <-> level)
  let noise = null; // the pre-generated white-noise buffer
  let muted = false; // sound is on by default
  let ticks = 0; // sounds actually played (checkable counters)
  let tocks = 0;
  let lastBeat = null; // floor(S) at the previous update

  // --- context lifecycle ------------------------------------------------------

  function ensureContext() {
    if (ctx) {
      if (ctx.state === 'suspended') ctx.resume().catch(() => {});
      return;
    }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return; // no Web Audio here: the demo runs silently
    try {
      ctx = new AC();
    } catch {
      ctx = null;
      return;
    }
    master = ctx.createGain();
    master.gain.value = muted ? 0 : MASTER_VOLUME;
    master.connect(ctx.destination);
    // The noise burst, generated once and reused for every strike.
    const len = Math.max(1, Math.floor(ctx.sampleRate * NOISE_SECONDS));
    noise = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = noise.getChannelData(0);
    for (let i = 0; i < len; i += 1) data[i] = Math.random() * 2 - 1;
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});
  }

  // --- synthesis ----------------------------------------------------------------

  /** One woody strike: noise burst through the bandpass plus the low thump. */
  function strike(kind) {
    const t0 = ctx.currentTime;
    const tick = kind === 'tick';

    // The pallet's click: ~30 ms of white noise through a moderate-Q bandpass,
    // fast exponential decay.
    const src = ctx.createBufferSource();
    src.buffer = noise;
    const band = ctx.createBiquadFilter();
    band.type = 'bandpass';
    band.frequency.value = tick ? 2000 : 1400;
    band.Q.value = 1.4; // moderate: woody, not ringing
    const nGain = ctx.createGain();
    nGain.gain.setValueAtTime(tick ? 0.9 : 0.75, t0);
    nGain.gain.exponentialRampToValueAtTime(0.001, t0 + NOISE_SECONDS);
    src.connect(band);
    band.connect(nGain);
    nGain.connect(master);
    src.start(t0);
    src.stop(t0 + NOISE_SECONDS + 0.02);

    // The wood's body: a low sine thump, faster still out of hearing.
    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(tick ? 170 : 140, t0);
    const oGain = ctx.createGain();
    oGain.gain.setValueAtTime(0.8, t0);
    oGain.gain.exponentialRampToValueAtTime(0.001, t0 + 0.05);
    osc.connect(oGain);
    oGain.connect(master);
    osc.start(t0);
    osc.stop(t0 + 0.07);
  }

  // --- beat hook -------------------------------------------------------------------

  /**
   * Called from the simulation update with the displayed time S. Fires one
   * sound when floor(S) crosses an integer — tick on an even beat, tock on an
   * odd one — and nothing when muted or the context is not running.
   */
  function beat(S) {
    const b = Math.floor(S);
    if (lastBeat === null) {
      lastBeat = b;
      return;
    }
    if (b <= lastBeat) return;
    lastBeat = b;
    if (muted || !ctx || ctx.state !== 'running') return; // silent skip
    const kind = b % 2 === 0 ? 'tick' : 'tock';
    strike(kind);
    if (kind === 'tick') ticks += 1;
    else tocks += 1;
  }

  // --- mute / toggle ------------------------------------------------------------------

  /** The button's rendered state follows the mute (checked via its outerHTML). */
  function syncButton() {
    const b = document.getElementById('sound');
    if (!b) return;
    b.textContent = muted ? 'Sound: off' : 'Sound: on';
    b.setAttribute('aria-pressed', muted ? 'true' : 'false');
  }

  /** Flip the mute (button and __demo.toggleSound() share this path). */
  function toggle() {
    muted = !muted;
    if (master) master.gain.value = muted ? 0 : MASTER_VOLUME;
    syncButton();
    return state();
  }

  function state() {
    return {
      muted,
      state: ctx ? ctx.state : 'none',
      ticks,
      tocks,
      volume: master ? master.gain.value : MASTER_VOLUME,
    };
  }

  // --- wiring ------------------------------------------------------------------------------

  // The first pointerdown or keydown anywhere creates or resumes the context;
  // the handlers are idempotent and cheap, so they simply stay attached.
  window.addEventListener('pointerdown', ensureContext);
  window.addEventListener('keydown', ensureContext);

  // The speaker toggle button (index.html): the same path as toggleSound().
  const button = document.getElementById('sound');
  if (button) button.addEventListener('click', toggle);

  syncButton();

  return { beat, toggle, state };
}