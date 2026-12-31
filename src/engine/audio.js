/* =========================================================================
 * Procedural Web Audio Engine (Zero External Audio Files)
 * ========================================================================= */
import { clamp } from '../data/catalog.js';

const AUDIO = {
  ctx: null, master: null, muted: false, ready: false,
  engOsc1: null, engOsc2: null, engGain: null, engFilter: null,
  screechGain: null, nitroGain: null, ambFilter: null, ambGain: null,
  lastBlinkTick: false
};

export function initAudio() {
  if (AUDIO.ready) {
    if (AUDIO.ctx && AUDIO.ctx.state === 'suspended') AUDIO.ctx.resume().catch(() => {});
    return;
  }
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    const ctx = new AC();
    AUDIO.ctx = ctx;
    AUDIO.master = ctx.createGain();
    AUDIO.master.gain.value = AUDIO.muted ? 0 : 0.42;
    AUDIO.master.connect(ctx.destination);
    AUDIO.engOsc1 = ctx.createOscillator();
    AUDIO.engOsc2 = ctx.createOscillator();
    AUDIO.engOsc1.type = 'sawtooth';
    AUDIO.engOsc2.type = 'triangle';
    AUDIO.engFilter = ctx.createBiquadFilter();
    AUDIO.engFilter.type = 'lowpass';
    AUDIO.engFilter.frequency.value = 260;
    AUDIO.engGain = ctx.createGain();
    AUDIO.engGain.gain.value = 0;
    AUDIO.engOsc1.connect(AUDIO.engFilter);
    AUDIO.engOsc2.connect(AUDIO.engFilter);
    AUDIO.engFilter.connect(AUDIO.engGain);
    AUDIO.engGain.connect(AUDIO.master);
    AUDIO.engOsc1.start(); AUDIO.engOsc2.start();
    const buf = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    const ss = ctx.createBufferSource(); ss.buffer = buf; ss.loop = true;
    const sf = ctx.createBiquadFilter(); sf.type = 'bandpass'; sf.frequency.value = 1400; sf.Q.value = 4.2;
    AUDIO.screechGain = ctx.createGain(); AUDIO.screechGain.gain.value = 0;
    ss.connect(sf); sf.connect(AUDIO.screechGain); AUDIO.screechGain.connect(AUDIO.master); ss.start();
    const ns = ctx.createBufferSource(); ns.buffer = buf; ns.loop = true;
    const nf = ctx.createBiquadFilter(); nf.type = 'bandpass'; nf.frequency.value = 620; nf.Q.value = 1.4;
    AUDIO.nitroGain = ctx.createGain(); AUDIO.nitroGain.gain.value = 0;
    ns.connect(nf); nf.connect(AUDIO.nitroGain); AUDIO.nitroGain.connect(AUDIO.master); ns.start();
    const as = ctx.createBufferSource(); as.buffer = buf; as.loop = true;
    AUDIO.ambFilter = ctx.createBiquadFilter(); AUDIO.ambFilter.type = 'lowpass'; AUDIO.ambFilter.frequency.value = 280;
    AUDIO.ambGain = ctx.createGain(); AUDIO.ambGain.gain.value = 0.07;
    as.connect(AUDIO.ambFilter); AUDIO.ambFilter.connect(AUDIO.ambGain); AUDIO.ambGain.connect(AUDIO.master); as.start();
    AUDIO.ready = true;
  } catch (_) {}
}

export function setMuted(m) {
  AUDIO.muted = m;
  if (AUDIO.master && AUDIO.ctx) AUDIO.master.gain.setTargetAtTime(m ? 0 : 0.42, AUDIO.ctx.currentTime, 0.04);
}

export function playClick(freq = 820, dur = 0.03, vol = 0.2) {
  if (!AUDIO.ready || AUDIO.muted) return;
  const n = AUDIO.ctx.currentTime;
  const o = AUDIO.ctx.createOscillator(), g = AUDIO.ctx.createGain();
  o.type = 'square'; o.frequency.setValueAtTime(freq, n);
  g.gain.setValueAtTime(vol, n); g.gain.exponentialRampToValueAtTime(0.001, n + dur);
  o.connect(g); g.connect(AUDIO.master); o.start(n); o.stop(n + dur);
}

export function playChime(type) {
  if (!AUDIO.ready || AUDIO.muted) return;
  const n = AUDIO.ctx.currentTime;
  const notes = type === 'success' ? [523, 659, 784, 1046] : type === 'violation' ? [440, 310] : [620, 480];
  notes.forEach((hz, i) => {
    const o = AUDIO.ctx.createOscillator(), g = AUDIO.ctx.createGain();
    o.type = 'triangle'; o.frequency.setValueAtTime(hz, n + i * 0.09);
    g.gain.setValueAtTime(0.24, n + i * 0.09); g.gain.exponentialRampToValueAtTime(0.001, n + i * 0.09 + 0.28);
    o.connect(g); g.connect(AUDIO.master); o.start(n + i * 0.09); o.stop(n + i * 0.09 + 0.3);
  });
}

export function playCrash(sev = 0.6) {
  if (!AUDIO.ready || AUDIO.muted) return;
  const n = AUDIO.ctx.currentTime;
  const o = AUDIO.ctx.createOscillator(), g = AUDIO.ctx.createGain();
  o.type = 'sawtooth'; o.frequency.setValueAtTime(115, n); o.frequency.exponentialRampToValueAtTime(28, n + 0.28);
  g.gain.setValueAtTime(clamp(sev, 0.2, 0.9), n); g.gain.exponentialRampToValueAtTime(0.001, n + 0.34);
  o.connect(g); g.connect(AUDIO.master); o.start(n); o.stop(n + 0.36);
}

export function updateEngineAudio(active, rpm, thr, slip, nitro, inTunnel) {
  if (!AUDIO.ready || !AUDIO.ctx) return;
  const n = AUDIO.ctx.currentTime;
  if (!active || AUDIO.muted) {
    AUDIO.engGain.gain.setTargetAtTime(0, n, 0.08);
    AUDIO.screechGain.gain.setTargetAtTime(0, n, 0.08);
    AUDIO.nitroGain.gain.setTargetAtTime(0, n, 0.08);
    return;
  }
  const hz = 56 + rpm * 145;
  AUDIO.engOsc1.frequency.setTargetAtTime(hz, n, 0.04);
  AUDIO.engOsc2.frequency.setTargetAtTime(hz * 1.5, n, 0.04);
  AUDIO.engFilter.frequency.setTargetAtTime(inTunnel ? 460 + rpm * 650 : 240 + rpm * 520, n, 0.05);
  AUDIO.engGain.gain.setTargetAtTime(0.09 + thr * 0.14 + (nitro ? 0.06 : 0), n, 0.06);
  AUDIO.screechGain.gain.setTargetAtTime(clamp(slip * 0.16, 0, 0.16), n, 0.05);
  AUDIO.nitroGain.gain.setTargetAtTime(nitro ? 0.18 : 0, n, 0.05);
  AUDIO.ambFilter.frequency.setTargetAtTime(inTunnel ? 160 : 320, n, 0.12);
  AUDIO.ambGain.gain.setTargetAtTime(inTunnel ? 0.14 : 0.07, n, 0.12);
}

export function getAudioBlinkTick() { return AUDIO.lastBlinkTick; }
export function setAudioBlinkTick(v) { AUDIO.lastBlinkTick = v; }

// Authentic Indian Railways two-tone electric locomotive horn (WAP-7 style)
export function playTrainHorn() {
  if (!AUDIO.ready || AUDIO.muted) return;
  const n = AUDIO.ctx.currentTime;
  [185, 233, 277].forEach(hz => {
    const o = AUDIO.ctx.createOscillator(), g = AUDIO.ctx.createGain(), f = AUDIO.ctx.createBiquadFilter();
    o.type = 'sawtooth'; o.frequency.setValueAtTime(hz, n);
    f.type = 'lowpass'; f.frequency.value = 680;
    g.gain.setValueAtTime(0.001, n);
    g.gain.linearRampToValueAtTime(0.085, n + 0.14);
    g.gain.setValueAtTime(0.085, n + 1.1);
    g.gain.exponentialRampToValueAtTime(0.001, n + 1.55);
    o.connect(f); f.connect(g); g.connect(AUDIO.master);
    o.start(n); o.stop(n + 1.6);
  });
}

// Metallic Indian Railway Level Crossing warning bell
export function playCrossingBell() {
  if (!AUDIO.ready || AUDIO.muted) return;
  const n = AUDIO.ctx.currentTime;
  [1180, 1770].forEach(hz => {
    const o = AUDIO.ctx.createOscillator(), g = AUDIO.ctx.createGain();
    o.type = 'sine'; o.frequency.setValueAtTime(hz, n);
    g.gain.setValueAtTime(0.09, n); g.gain.exponentialRampToValueAtTime(0.001, n + 0.24);
    o.connect(g); g.connect(AUDIO.master); o.start(n); o.stop(n + 0.25);
  });
}
