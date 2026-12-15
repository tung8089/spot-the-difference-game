// Synthesised sound: every noise in the atlas is a WebAudio oscillator.
//
// No audio files ship with the game. A find rings a bell whose pitch climbs
// with the streak, a wrong tap thuds, the last seconds tick, and page and
// campaign fanfares are little arpeggios. The context is created lazily on
// the first user gesture, as browsers require.

let ctx = null;
let master = null;
let muted = false;

function ensureContext() {
  if (ctx) {
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  }
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  ctx = new AC();
  master = ctx.createGain();
  master.gain.value = 0.5;
  master.connect(ctx.destination);
  return ctx;
}

/** Call from any pointer/key handler so later sounds are allowed. */
export function unlockAudio() {
  ensureContext();
}

export function isMuted() {
  return muted;
}

export function toggleMute() {
  muted = !muted;
  if (master) master.gain.value = muted ? 0 : 0.5;
  return muted;
}

function tone({ freq, end, type = 'sine', at = 0, dur = 0.25, gain = 0.2 }) {
  if (muted || !ensureContext()) return;
  const t0 = ctx.currentTime + at;
  const osc = ctx.createOscillator();
  const env = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (end) osc.frequency.exponentialRampToValueAtTime(Math.max(20, end), t0 + dur);
  env.gain.setValueAtTime(0, t0);
  env.gain.linearRampToValueAtTime(gain, t0 + 0.012);
  env.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(env).connect(master);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

function noiseBurst({ at = 0, dur = 0.18, gain = 0.16, cutoff = 420 }) {
  if (muted || !ensureContext()) return;
  const t0 = ctx.currentTime + at;
  const length = Math.max(1, Math.floor(ctx.sampleRate * dur));
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / length);
  const source = ctx.createBufferSource();
  source.buffer = buffer;
  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = cutoff;
  const env = ctx.createGain();
  env.gain.value = gain;
  source.connect(filter).connect(env).connect(master);
  source.start(t0);
}

// Pentatonic ladder the find-chime climbs as the streak grows.
const CHIME_LADDER = [523.25, 587.33, 659.25, 783.99, 880, 1046.5, 1174.66, 1318.51, 1567.98, 1760, 2093];

export function playFind(streak) {
  const step = Math.min(CHIME_LADDER.length - 1, Math.max(0, streak));
  const freq = CHIME_LADDER[step];
  tone({ freq, type: 'sine', dur: 0.42, gain: 0.22 });
  tone({ freq: freq * 2, type: 'sine', dur: 0.3, gain: 0.07 });
  tone({ freq: freq * 1.5, type: 'triangle', at: 0.05, dur: 0.32, gain: 0.08 });
}

export function playWrong() {
  tone({ freq: 150, end: 70, type: 'sawtooth', dur: 0.24, gain: 0.12 });
  noiseBurst({ dur: 0.16, gain: 0.14, cutoff: 300 });
}

export function playAlreadyFound() {
  tone({ freq: 392, type: 'triangle', dur: 0.14, gain: 0.08 });
}

export function playHint() {
  tone({ freq: 987.77, type: 'sine', dur: 0.3, gain: 0.12 });
  tone({ freq: 1318.51, type: 'sine', at: 0.09, dur: 0.36, gain: 0.12 });
  tone({ freq: 1975.53, type: 'sine', at: 0.18, dur: 0.4, gain: 0.07 });
}

export function playTick() {
  tone({ freq: 1200, type: 'square', dur: 0.045, gain: 0.045 });
}

export function playClick() {
  tone({ freq: 740, end: 620, type: 'triangle', dur: 0.09, gain: 0.09 });
}

export function playPageClear(stars) {
  const notes = [523.25, 659.25, 783.99, 1046.5];
  notes.forEach((freq, i) => tone({ freq, type: 'triangle', at: i * 0.11, dur: 0.45, gain: 0.16 }));
  if (stars >= 3) tone({ freq: 1318.51, type: 'sine', at: 0.46, dur: 0.6, gain: 0.14 });
}

export function playGameOver() {
  [392, 349.23, 311.13, 261.63].forEach((freq, i) =>
    tone({ freq, type: 'triangle', at: i * 0.17, dur: 0.5, gain: 0.14 }),
  );
}

export function playVictory() {
  const melody = [523.25, 659.25, 783.99, 1046.5, 783.99, 1046.5, 1318.51, 1567.98];
  melody.forEach((freq, i) => tone({ freq, type: 'triangle', at: i * 0.13, dur: 0.55, gain: 0.15 }));
  tone({ freq: 261.63, type: 'sine', dur: 1.4, gain: 0.1 });
  tone({ freq: 392, type: 'sine', at: 0.26, dur: 1.2, gain: 0.08 });
}
