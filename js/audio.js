// Small synthesised sounds. No audio files.
{
const NK = globalThis.NK ||= {};
let ctx = null, muted = false;

const tone = (from, to, dur, { type = 'triangle', gain = .15, delay = 0, bend = 0 } = {}) => {
  const t = ctx.currentTime + delay, o = ctx.createOscillator(), g = ctx.createGain();
  o.type = type; o.frequency.setValueAtTime(from, t);
  if (bend) o.frequency.linearRampToValueAtTime(bend, t + dur * .4);
  o.frequency.linearRampToValueAtTime(to, t + dur);
  g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(gain, t + Math.min(.04, dur / 4)); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
  o.connect(g).connect(ctx.destination); o.start(t); o.stop(t + dur);
};
const noise = (dur, freq, gain = .2, delay = 0) => {
  const n = Math.floor(ctx.sampleRate * dur), b = ctx.createBuffer(1, n, ctx.sampleRate), d = b.getChannelData(0);
  for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 2;
  const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
  s.buffer = b; f.type = 'bandpass'; f.frequency.value = freq; g.gain.value = gain;
  s.connect(f).connect(g).connect(ctx.destination); s.start(ctx.currentTime + delay);
};
const SOUNDS = {
  meow: () => tone(520, 430, .42, { type: 'sawtooth', gain: .07, bend: 860 }),
  cute: () => { tone(900, 1100, .16, { gain: .1, bend: 1300 }); tone(1200, 1500, .2, { gain: .08, delay: .14 }); },
  chatter: () => { for (let i = 0; i < 9; i++) { tone(1150 + (i % 3) * 90, 760, .045, { type: 'square', gain: .045, delay: i * .085 }); noise(.03, 2600, .25, i * .085); } },
  sneeze: () => { noise(.28, 1900, .7); tone(520, 190, .22, { type: 'sawtooth', gain: .06 }); },
  purr: () => { for (let i = 0; i < 16; i++) noise(.05, 160, .5, i * .07); },
  jump: () => tone(260, 520, .12, { gain: .06 }),
  crash: () => { noise(.5, 3800, .6); noise(.3, 1500, .5); for (const [f, d] of [[2600, .05], [3300, .12], [2100, .2]]) tone(f, f * .9, .25, { type: 'sine', gain: .06, delay: d }); },
  caught: () => { tone(330, 320, .2, { type: 'square', gain: .07 }); tone(220, 205, .45, { type: 'square', gain: .08, delay: .2 }); },
  done: () => [523, 659, 784].forEach((f, i) => tone(f, f, .16, { gain: .11, delay: i * .09 })),
  clean: () => [392, 370, 392, 523].forEach((f, i) => tone(f, f, .13, { gain: .1, delay: i * .11 })),
  flump: () => { noise(.22, 180, 1); tone(120, 60, .2, { type: 'sine', gain: .2 }); },
  woken: () => { tone(300, 180, .9, { type: 'sine', gain: .12 }); tone(180, 120, 1.1, { type: 'sine', gain: .1, delay: .8 }); },
  yawn: () => tone(420, 210, 1.1, { type: 'sine', gain: .1, bend: 560 }),
  photo: () => { noise(.05, 4200, .6, 1.05); noise(.07, 2600, .5, 1.13); },
  boing: () => tone(180, 640, .28, { type: 'sine', gain: .2, bend: 420 }),
  bump: () => tone(170, 110, .12, { type: 'square', gain: .07 }),
  wrong: () => { tone(230, 210, .12, { type: 'square', gain: .06 }); tone(175, 150, .2, { type: 'square', gain: .06, delay: .14 }); },
  pop: () => { tone(300, 900, .09, { type: 'sine', gain: .22 }); noise(.04, 1800, .3); },
  psst: () => { noise(.3, 5200, .5); noise(.18, 3600, .35, .05); },
  gleam: () => [1568, 2093, 2637].forEach((f, i) => tone(f, f, .3, { type: 'sine', gain: .06, delay: i * .06 })),
  ring: () => { for (const d of [0, .12, .24]) tone(880, 880, .09, { type: 'sine', gain: .1, delay: d }); },
  vacuum: () => { noise(1.4, 420, .5); tone(150, 190, 1.4, { type: 'sawtooth', gain: .035 }); },
  munch: () => [0, .13, .26].forEach(d => noise(.08, 900, .5, d)),
  scratch: () => noise(.1, 2400, .35),
  won: () => [523, 659, 784, 1047, 784, 1047].forEach((f, i) => tone(f, f, .22, { gain: .12, delay: i * .13 })),
  hallway: () => [392, 349, 311, 262].forEach((f, i) => tone(f, f * .97, .3, { gain: .12, delay: i * .24 })),
};
// The glasses and the birds, from 1, the lowest, to 5.
const NOTES = [392, 440, 523, 587, 698];
NK.audio = {
  note(n) { if (ctx && !muted) { tone(NOTES[n - 1], NOTES[n - 1], .7, { type: 'sine', gain: .2 }); tone(NOTES[n - 1] * 2.76, NOTES[n - 1] * 2.76, .25, { type: 'sine', gain: .05 }); } },
  // Browsers only allow sound after a tap or key press.
  wake() { try { ctx ||= new (globalThis.AudioContext || globalThis.webkitAudioContext)(); ctx.resume?.().catch?.(() => {}); } catch { ctx = null; } },
  play(name) { if (ctx && !muted && SOUNDS[name]) SOUNDS[name](); },
  get muted() { return muted; }, set muted(v) { muted = v; },
};
}
