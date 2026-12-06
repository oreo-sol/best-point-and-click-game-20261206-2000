// All sound is synthesized with WebAudio: no audio files, no network, nothing to load.
// A soft pentatonic pluck loop plays while the game runs; every action answers at once
// with its own short sound so a click never feels dead.
let ctx = null;
let muted = false;
let loopTimer = null;

// Pelog-ish pentatonic ladder the night market hums on.
const SCALE = [220.0, 261.63, 293.66, 329.63, 392.0, 440.0, 523.25];
let step = 0;

/** Lazily create the AudioContext on the first user gesture (browsers demand one). */
export function ensureAudio() {
  if (ctx === null) {
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      ctx = new AC();
    } catch {
      ctx = null;
    }
  }
  if (ctx && ctx.state === 'suspended') ctx.resume().catch(() => {});
  return ctx;
}

/** One plucked note: a triangle wave with a fast decay, like a kacapi string. */
function pluck(freq, when, gainValue, seconds) {
  if (!ctx || muted) return;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'triangle';
  osc.frequency.value = freq;
  gain.gain.setValueAtTime(0, when);
  gain.gain.linearRampToValueAtTime(gainValue, when + 0.008);
  gain.gain.exponentialRampToValueAtTime(0.0001, when + seconds);
  osc.connect(gain).connect(ctx.destination);
  osc.start(when);
  osc.stop(when + seconds + 0.05);
}

/** A breath of filtered noise, for steam and pouring. */
function noiseBurst(seconds, filterFreq, gainValue) {
  if (!ctx || muted) return;
  const length = Math.max(1, Math.floor(ctx.sampleRate * seconds));
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < length; i += 1) data[i] = (Math.random() * 2 - 1) * (1 - i / length);
  const source = ctx.createBufferSource();
  source.buffer = buffer;
  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = filterFreq;
  const gain = ctx.createGain();
  gain.gain.value = gainValue;
  source.connect(filter).connect(gain).connect(ctx.destination);
  source.start();
}

/** The market hum: one soft pluck every 2.4 s, wandering up the scale. */
export function startAmbience() {
  if (loopTimer !== null) return;
  loopTimer = window.setInterval(() => {
    if (!ctx || muted || document.hidden) return;
    step = (step + 1 + Math.floor(Math.random() * 2)) % SCALE.length;
    pluck(SCALE[step], ctx.currentTime, 0.045, 1.6);
    if (Math.random() < 0.3) pluck(SCALE[(step + 2) % SCALE.length] / 2, ctx.currentTime + 0.12, 0.03, 1.8);
  }, 2400);
}

export function stopAmbience() {
  if (loopTimer !== null) {
    window.clearInterval(loopTimer);
    loopTimer = null;
  }
}

/** Every named game sound. Each is instant: a click answers in the same frame. */
export function playSound(name) {
  ensureAudio();
  if (!ctx || muted) return;
  const now = ctx.currentTime;
  if (name === 'click') pluck(660, now, 0.08, 0.12);
  else if (name === 'take') { pluck(523.25, now, 0.09, 0.2); pluck(784, now + 0.07, 0.07, 0.25); }
  else if (name === 'pour') noiseBurst(0.9, 2400, 0.12);
  else if (name === 'chime') { pluck(880, now, 0.1, 0.5); pluck(1174.66, now + 0.09, 0.09, 0.6); pluck(1567.98, now + 0.18, 0.07, 0.7); }
  else if (name === 'locked') { pluck(196, now, 0.1, 0.18); pluck(185, now + 0.1, 0.1, 0.22); }
  else if (name === 'unlock') { pluck(392, now, 0.09, 0.3); pluck(587.33, now + 0.08, 0.09, 0.4); }
  else if (name === 'talk') pluck(440, now, 0.06, 0.18);
  else if (name === 'step') noiseBurst(0.08, 900, 0.05);
  else if (name === 'win') {
    [523.25, 659.25, 783.99, 1046.5].forEach((freq, i) => pluck(freq, now + i * 0.13, 0.1, 0.8));
  }
}

/** Mute toggle, bound to the M key and the speaker button in the corner. */
export function toggleMute() {
  muted = !muted;
  return muted;
}

export function isMuted() {
  return muted;
}
