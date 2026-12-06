// Synthesised sound: no audio files, everything is WebAudio oscillators.
// Created lazily on the first user gesture so browsers allow it.
let ctx = null;
let muted = false;
let engineNodes = null;

export function setMuted(m) {
  muted = m;
  if (engineNodes) engineNodes.gain.gain.value = 0;
}

export function isMuted() {
  return muted;
}

function audio() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') void ctx.resume();
  return ctx;
}

function blip(freq, dur, type, vol, slideTo) {
  if (muted) return;
  const ac = audio();
  if (!ac) return;
  const osc = ac.createOscillator();
  const gain = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, ac.currentTime);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, ac.currentTime + dur);
  gain.gain.setValueAtTime(vol, ac.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + dur);
  osc.connect(gain).connect(ac.destination);
  osc.start();
  osc.stop(ac.currentTime + dur);
}

export function sfxScan() { blip(880, 0.5, 'sine', 0.12, 1760); }
export function sfxFound() { blip(523, 0.18, 'triangle', 0.14); setTimeout(() => blip(784, 0.3, 'triangle', 0.14), 140); }
export function sfxHit() { blip(140, 0.25, 'sawtooth', 0.16, 60); }
export function sfxPickup() { blip(660, 0.12, 'sine', 0.12, 990); }
export function sfxWin() { [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => blip(f, 0.35, 'triangle', 0.13), i * 160)); }
export function sfxLose() { blip(330, 0.7, 'sawtooth', 0.12, 82); }

// Engine hum while thrusting: a low oscillator whose gain follows thrust.
export function setEngine(on) {
  const ac = audio();
  if (!ac) return;
  if (on && !engineNodes) {
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = 'sawtooth';
    osc.frequency.value = 52;
    gain.gain.value = muted ? 0 : 0.045;
    osc.connect(gain).connect(ac.destination);
    osc.start();
    engineNodes = { osc, gain };
  } else if (!on && engineNodes) {
    engineNodes.osc.stop();
    engineNodes = null;
  }
}
