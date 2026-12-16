// audio.js — tiny WebAudio synth: soft chimes for finds, a low thud for
// mistakes, a hint shimmer and a win arpeggio. No audio files, no network.

let ctx = null;
let muted = false;

function ac() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, at, dur, type = 'sine', gain = 0.16) {
  const a = ac();
  if (!a || muted) return;
  const t = a.currentTime + at;
  const osc = a.createOscillator();
  const g = a.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(gain, t + 0.015);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(g).connect(a.destination);
  osc.start(t);
  osc.stop(t + dur + 0.05);
}

export const sound = {
  get muted() { return muted; },
  toggleMute() { muted = !muted; return muted; },
  found(combo = 1) {
    const base = 660 * Math.pow(1.059, Math.min(combo - 1, 8)); // rises with combo
    tone(base, 0, 0.35, 'sine', 0.18);
    tone(base * 1.5, 0.07, 0.4, 'sine', 0.14);
    tone(base * 2, 0.14, 0.5, 'triangle', 0.1);
  },
  wrong() {
    tone(160, 0, 0.22, 'triangle', 0.16);
    tone(118, 0.05, 0.28, 'triangle', 0.14);
  },
  hint() {
    tone(1180, 0, 0.3, 'sine', 0.08);
    tone(1560, 0.1, 0.4, 'sine', 0.07);
  },
  click() { tone(520, 0, 0.08, 'triangle', 0.07); },
  win() {
    [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, i * 0.11, 0.55, 'triangle', 0.15));
  },
  timeup() {
    [392, 330, 262].forEach((f, i) => tone(f, i * 0.16, 0.4, 'triangle', 0.13));
  },
};
