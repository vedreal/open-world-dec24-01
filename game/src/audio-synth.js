// audio-synth.js — every sound is synthesized with WebAudio: a gentle vale
// arpeggio, sword whooshes, coin chimes, cart rumble and quest fanfares.
// No audio files, nothing loaded over the network.

let ctx = null, master = null, muted = false, musicTimer = null, step = 0;
const SCALE = [262, 294, 330, 392, 440, 523, 587, 659];
const MELODY = [0, 2, 4, 7, 4, 2, 3, 4, 5, 4, 2, 1, 2, 0, -1, 2];

export function startAudio() {
  if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return; }
  try {
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    master = ctx.createGain(); master.gain.value = 0.5; master.connect(ctx.destination);
    musicTimer = setInterval(playMusicStep, 340);
  } catch (e) { ctx = null; }
}

export function toggleMute() {
  muted = !muted;
  if (master) master.gain.value = muted ? 0 : 0.5;
  return muted;
}

function tone(freq, dur, type, vol, slideTo) {
  if (!ctx || muted) return;
  const o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime;
  o.type = type; o.frequency.setValueAtTime(freq, t);
  if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
  g.gain.setValueAtTime(vol, t);
  g.gain.exponentialRampToValueAtTime(0.001, t + dur);
  o.connect(g); g.connect(master); o.start(t); o.stop(t + dur + 0.02);
}

function playMusicStep() {
  if (!ctx || muted) return;
  const n = MELODY[step % MELODY.length]; step++;
  if (n >= 0) tone(SCALE[n], 0.5, 'triangle', 0.055);
  if (step % 8 === 0) tone(SCALE[0] / 2, 1.6, 'sine', 0.07);
  if (step % 16 === 8) tone(SCALE[4] / 2, 1.6, 'sine', 0.06);
}

export const sfx = {
  swing() { tone(720, 0.14, 'sawtooth', 0.05, 180); },
  hit() { tone(160, 0.16, 'square', 0.09, 70); },
  hurt() { tone(220, 0.22, 'sawtooth', 0.1, 110); },
  coin() { tone(988, 0.1, 'sine', 0.09); setTimeout(() => tone(1319, 0.16, 'sine', 0.09), 70); },
  pickup() { tone(659, 0.12, 'triangle', 0.1); setTimeout(() => tone(880, 0.2, 'triangle', 0.1), 90); },
  quest() { [523, 659, 784, 1047].forEach((f, i) => setTimeout(() => tone(f, 0.34, 'triangle', 0.11), i * 120)); },
  cart() { tone(90, 0.3, 'sawtooth', 0.05, 130); },
  splash() { tone(400, 0.2, 'sine', 0.06, 140); },
  boss() { tone(98, 0.7, 'sawtooth', 0.13, 65); },
  dawn() { [392, 523, 659, 784, 1047].forEach((f, i) => setTimeout(() => tone(f, 0.6, 'triangle', 0.11), i * 180)); },
};
