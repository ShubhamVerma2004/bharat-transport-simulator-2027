/* =========================================================================
 * Bharat Transport Simulator 2027 — Real Audio + Web Audio Hybrid Engine
 * Real uploaded MP3 assets for Bus, Car/Taxi, Delhi Metro & Indian Railways
 * with graceful Web Audio fallback & strict mute/mobile-autoplay safety.
 * ========================================================================= */
import { clamp } from '../data/catalog.js';

const AUDIO = {
  ctx: null, master: null, muted: false, ready: false,
  engOsc1: null, engOsc2: null, engGain: null, engFilter: null,
  screechGain: null, nitroGain: null, ambFilter: null, ambGain: null,
  lastBlinkTick: false,
  clips: {},
  loops: {},
  activeLoop: null,
  lastAnnounceTime: 0
};

const ONE_SHOT_URLS = {
  carStart:      '/audio/car_start.mp3',
  carHorn:       '/audio/car_horn.mp3',
  carRev:        '/audio/car_rev.mp3',
  doorThud:      '/audio/door_thud.mp3',
  railHorn:      '/audio/rail_horn.mp3',
  railAnnounce:  '/audio/rail_announce.mp3',
  metroAnnounce: '/audio/metro_announce.mp3',
  metroRush:     '/audio/metro_rush.mp3'
};

const LOOP_URLS = {
  bus:   '/audio/bus_drive.mp3',
  metro: '/audio/metro_drive.mp3',
  rail:  '/audio/rail_clatter.mp3'
};

function getClip(key) {
  if (!AUDIO.clips[key] && ONE_SHOT_URLS[key]) {
    const a = new Audio(ONE_SHOT_URLS[key]);
    a.preload = 'auto';
    AUDIO.clips[key] = a;
  }
  return AUDIO.clips[key] || null;
}

function getLoop(mode) {
  if (!AUDIO.loops[mode] && LOOP_URLS[mode]) {
    const a = new Audio(LOOP_URLS[mode]);
    a.loop = true;
    a.preload = 'auto';
    a.volume = 0;
    AUDIO.loops[mode] = a;
  }
  return AUDIO.loops[mode] || null;
}

function playOneShot(key, vol = 0.72, rate = 1.0, restart = true) {
  if (AUDIO.muted || typeof Audio === 'undefined') return false;
  try {
    const a = getClip(key);
    if (!a) return false;
    if (restart) a.currentTime = 0;
    a.volume = clamp(vol, 0, 1);
    a.playbackRate = clamp(rate, 0.5, 2.0);
    const p = a.play();
    if (p && typeof p.catch === 'function') p.catch(() => {});
    return true;
  } catch (_) {
    return false;
  }
}

export function stopAllLoops() {
  Object.values(AUDIO.loops).forEach(a => {
    try { a.pause(); a.volume = 0; } catch (_) {}
  });
  AUDIO.activeLoop = null;
}

export function stopAnnouncements() {
  ['railAnnounce', 'metroAnnounce'].forEach(k => {
    const a = AUDIO.clips[k];
    if (a) { try { a.pause(); a.currentTime = 0; } catch (_) {} }
  });
}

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
    AUDIO.ambGain = ctx.createGain(); AUDIO.ambGain.gain.value = 0.05;
    as.connect(AUDIO.ambFilter); AUDIO.ambFilter.connect(AUDIO.ambGain); AUDIO.ambGain.connect(AUDIO.master); as.start();
    AUDIO.ready = true;
  } catch (_) {}
}

export function setMuted(m) {
  AUDIO.muted = m;
  if (AUDIO.master && AUDIO.ctx) AUDIO.master.gain.setTargetAtTime(m ? 0 : 0.42, AUDIO.ctx.currentTime, 0.04);
  if (m) {
    stopAllLoops();
    stopAnnouncements();
    Object.values(AUDIO.clips).forEach(a => { try { a.pause(); } catch (_) {} });
  }
}

export function updateVehicleLoop(mode, kmh = 0, active = true) {
  if (!active || AUDIO.muted || !LOOP_URLS[mode] || typeof Audio === 'undefined') {
    if (AUDIO.activeLoop) stopAllLoops();
    return;
  }
  if (AUDIO.activeLoop && AUDIO.activeLoop !== mode) {
    const prev = AUDIO.loops[AUDIO.activeLoop];
    if (prev) { try { prev.pause(); prev.volume = 0; } catch (_) {} }
  }
  const a = getLoop(mode);
  if (!a) return;
  AUDIO.activeLoop = mode;

  const spdNorm = clamp(Math.abs(kmh) / (mode === 'rail' ? 120 : mode === 'metro' ? 80 : 90), 0, 1.3);
  const targetVol = mode === 'bus'
    ? clamp(0.16 + spdNorm * 0.48, 0.14, 0.68)
    : clamp(0.06 + spdNorm * 0.58, 0.0, 0.72);
  const targetRate = mode === 'bus'
    ? clamp(0.78 + spdNorm * 0.48, 0.72, 1.38)
    : clamp(0.68 + spdNorm * 0.62, 0.65, 1.45);

  a.volume = targetVol;
  a.playbackRate = targetRate;
  if (a.paused && targetVol > 0.04) {
    const p = a.play();
    if (p && typeof p.catch === 'function') p.catch(() => {});
  }
}

export function playEngineStart() { playOneShot('carStart', 0.65, 1.0, true); }
export function playCarHorn()     { playOneShot('carHorn', 0.72, 1.0, true); }
export function playCarRev()      { playOneShot('carRev', 0.55, 1.0, true); }
export function playDoorSound()   { playOneShot('doorThud', 0.75, 1.0, true); }
export function playMetroRush()   { playOneShot('metroRush', 0.52, 1.0, true); }

export function playRailAnnouncement() {
  const now = Date.now();
  if (now - AUDIO.lastAnnounceTime < 12000) return;
  AUDIO.lastAnnounceTime = now;
  stopAnnouncements();
  playOneShot('railAnnounce', 0.8, 1.0, true);
}

export function playMetroAnnouncement() {
  const now = Date.now();
  if (now - AUDIO.lastAnnounceTime < 14000) return;
  AUDIO.lastAnnounceTime = now;
  stopAnnouncements();
  playOneShot('metroAnnounce', 0.78, 1.0, true);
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
  AUDIO.engGain.gain.setTargetAtTime(0.07 + thr * 0.12 + (nitro ? 0.05 : 0), n, 0.06);
  AUDIO.screechGain.gain.setTargetAtTime(clamp(slip * 0.16, 0, 0.16), n, 0.05);
  AUDIO.nitroGain.gain.setTargetAtTime(nitro ? 0.16 : 0, n, 0.05);
  AUDIO.ambFilter.frequency.setTargetAtTime(inTunnel ? 160 : 320, n, 0.12);
  AUDIO.ambGain.gain.setTargetAtTime(inTunnel ? 0.12 : 0.05, n, 0.12);
}

export function getAudioBlinkTick() { return AUDIO.lastBlinkTick; }
export function setAudioBlinkTick(v) { AUDIO.lastBlinkTick = v; }

// Authentic Indian Railways real horn + track pass (with Web Audio fallback)
export function playTrainHorn() {
  if (AUDIO.muted) return;
  const played = playOneShot('railHorn', 0.78, 1.0, true);
  if (played || !AUDIO.ready) return;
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
