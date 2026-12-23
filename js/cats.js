// Snax and Cuddlez: one set of poses, two coats. Big head, big ears, small body, and a nub where a tail would be.
// Cut-out animation: every part is painted once (see paint.js), kept, and moved about each frame. Open eyes and
// anything held in the mouth are drawn live on top. Poses stand on 0,0 (the floor under the cat) and face right.
{
const NK = globalThis.NK;
const { begin, P, egg, clip, line, fill, form, tube, mix, fade, rnd, SHADE } = NK.soft;
const { layer } = NK.slow, { path, oval, limb } = NK.brush;

// The first two are painted from a photo of the two real cats.
const CATS = {
  snax: { name: 'Snax', about: 'Brown tabby', words: 'a brown tabby cat', base: '#ab9473', mark: '#54402f', pale: '#e2d2b0', white: '#fbf3e4', warm: '#b98457', ear: '#dda184', eyes: '#d6cd6a', iris: '#9c9a3c', nose: '#c25a48', line: '#3a2422', soft: '#6b4a3a', paw: '#5d4536', toe: '#38261f', far: '#897459', lit: '#fff0cf', tabby: true },
  cuddlez: { name: 'Cuddlez', about: 'Black tuxedo', words: 'a black tuxedo cat', base: '#423d52', mark: '#2b2736', pale: '#8d84a8', white: '#fdf8ee', warm: '#544c63', ear: '#a87684', eyes: '#d3e592', iris: '#8fae52', nose: '#94707c', line: '#17121f', soft: '#c3bad2', paw: '#fdf8ee', toe: '#9c8f9e', far: '#322d40', lit: '#a99fd0', tabby: false },
  // the thin one who lives outside
  stray: { name: 'The thin one', about: 'Grey', words: 'a thin grey cat', base: '#a59daf', mark: '#746c82', pale: '#cfc8d4', white: '#ece5e6', warm: '#968ca0', ear: '#c79a9f', eyes: '#ecd98a', iris: '#b79a45', nose: '#a5636a', line: '#2f2638', soft: '#6b6078', paw: '#8d8598', toe: '#5c5468', far: '#857c92', lit: '#fff0cf', tabby: true },
};
const LIGHT = '#fff0cf';
let c = null, coat = null;
const start = (ctx, S, n) => { c = ctx; coat = S; begin(ctx, n, S.lit); };

// ---------- parts ----------
const paw = (S, x, y, w = 26, d = 1) => { const h = w * .62, a = w / 2, m = v => x + d * v; form(`M${m(-a)} ${y - 1} Q${m(-a - 2)} ${y - h * .9} ${m(-a * .2)} ${y - h} Q${m(a + 3)} ${y - h} ${m(a + 3)} ${y - h * .34} Q${m(a + 2)} ${y + 1} ${m(a * .5)} ${y + 1} Z`, S.paw, { k: 4, fur: .3, lw: 1.8 }); for (const q of [.05, .55]) line(`M${m(a * q)} ${y - h * .5} Q${m(a * q + 2)} ${y - h * .2} ${m(a * q)} ${y - 1}`, S.toe, 1.6, .75); };
const wedge = (x, y, dx, dy, w) => { const l = Math.hypot(dx, dy) || 1, a = -dy / l * w / 2, b = dx / l * w / 2; fill(`M${x + a} ${y + b} Q${x + dx * .55 + a * .9} ${y + dy * .55 + b * .9} ${x + dx} ${y + dy} Q${x + dx * .4 - a * .7} ${y + dy * .4 - b * .7} ${x - a} ${y - b} Z`, coat.mark, .88); };
const bars = list => { if (coat.tabby) for (const b of list) wedge(...b); };
const rings = (S, list) => { if (S.tabby) for (const [x, y, w, r] of list) { c.save(); c.translate(x, y); c.rotate(r); fill(`M${-w} -3 Q0 3 ${w} -4 L${w} 2 Q0 9 ${-w} 3 Z`, S.mark, .85); c.restore(); } };
const bib = (S, x, y, k = 1) => { c.save(); c.translate(x, y); c.scale(k, k); fill('M-23 -14 Q0 -22 23 -14 Q25 8 10 20 L6 18 L0 31 L-6 19 L-11 20 Q-25 6 -23 -14 Z', S.tabby ? S.pale : S.white, S.tabby ? .75 : 1); if (S.tabby) { fill('M-34 -8 Q0 16 34 -8 L35 -1 Q0 26 -35 -1 Z', S.mark, .85); fill('M-36 14 Q0 38 36 14 L37 20 Q0 46 -37 20 Z', S.mark, .8); } c.restore(); };
const nub = (ctx, S) => { start(ctx, S, 13); form('M-10 10 Q-12 -8 -8 -17 Q0 -25 8 -17 Q12 -8 10 10 Z', S.base, { k: 5, fur: .8, inner() { if (S.tabby) fill('M-14 -10 Q0 -15 14 -10 L14 -28 L-14 -28 Z', S.mark, .9); } }); };
// The end of a leg that is waving about, toes pointing down.
const mitt = (ctx, S) => { start(ctx, S, 15); form('M-12 -7 Q-15 8 -8 14 Q0 18 8 14 Q15 8 12 -7 Q0 -13 -12 -7 Z', S.paw, { k: 4, fur: .3, lw: 1.8, lit: LIGHT }); for (const x of [-3.5, 4]) line(`M${x} 8 L${x} 14`, S.toe, 1.6, .75); };
// The rest of that leg, hanging straight down, 60 long.
const arm = (ctx, S) => { start(ctx, S, 17); form(tube(0, 0, 0, 30, 0, 60, 27, 20), S.base, { k: 6, inner: () => rings(S, [[0, 22, 18, .1], [0, 40, 16, .1]]) }); };
// Fur standing on end, along the back.
const puff = (ctx, S) => { start(ctx, S, 19); form('M-96 -60 L-112 -84 L-92 -88 L-98 -116 L-74 -104 L-70 -134 L-50 -112 L-36 -140 L-22 -113 L-2 -138 L8 -112 L30 -132 L36 -104 L54 -112 L40 -60 Z', S.base, { k: 6, lw: 2 }); };

// ---------- the head ----------
const FACE = 'M0 -40 C25 -40 45 -27 50 -6 C52 1 52 7 51 12 L58 18 L49 21 C42 35 23 41 0 41 C-23 41 -42 35 -49 21 L-58 18 L-51 12 C-52 7 -52 1 -50 -6 C-45 -27 -25 -40 0 -40 Z';
const EYE = [21.5, 3.5];
// ears: how far they fold back. shut: how the eyes are painted when they are closed; open ones are drawn live by eyes().
const MOODS = {
  calm: {}, cute: { mouth: 'small' }, meow: { ears: .06, mouth: 'meow' }, chatter: { ears: .1, mouth: null }, smug: { ears: .1, mouth: 'smirk' }, evil: { ears: .2, mouth: 'smirk' },
  panic: { ears: .5, mouth: 'wobble' }, guilty: { ears: .58, mouth: 'wobble' }, stink: { ears: .4, mouth: 'frown' }, spook: { ears: -.1, mouth: 'dot' }, whistle: { ears: .05, mouth: 'pout' }, oneeye: { ears: .14, mouth: 'frown' },
  bliss: { shut: 'smile' }, sleep: { shut: 'rest', mouth: 'small' }, yawn: { shut: 'squeeze', ears: .25, mouth: 'yawn' },
};
const EARS = [[16, 25, -46], [21, 32, -47], [28, 39, -42]];
function ears(S, fold, behind) {
  for (const s of [-1, 1]) {
    const m = v => s * v; c.save(); c.translate(m(30), -26); c.rotate(m(fold)); c.translate(-m(30), 26);
    form(`M${m(7)} -34 Q${m(20)} -56 ${m(46)} -73 Q${m(50)} -73 ${m(51)} -69 Q${m(59)} -38 ${m(50)} -4 Z`, S.base, { k: 6, lw: 2 });
    if (!behind) {
      const e = P(`M${m(19)} -36 Q${m(29)} -51 ${m(45)} -62 Q${m(52)} -38 ${m(47)} -14 Z`); fill(e, S.ear);
      clip(e, () => { const g = c.createLinearGradient(0, -70, 0, -14); g.addColorStop(0, fade(LIGHT, .3)); g.addColorStop(1, fade(SHADE, .38)); c.fillStyle = g; c.fillRect(-70, -90, 140, 90); });
      for (const [a, b, d] of EARS) fill(`M${m(a)} -30 Q${m(a + 2)} -42 ${m(b)} ${d} Q${m(a + 9)} -36 ${m(a + 8)} -26 Z`, S.tabby ? S.white : S.pale, S.tabby ? .92 : .6);
    }
    c.restore();
  }
}
const blush = (x, y, r, col, a) => { const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, fade(col, a)); g.addColorStop(1, fade(col, 0)); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); };
function head(ctx, S, mood, turn) {
  start(ctx, S, 77); const T = turn * 7, { ears: fold = 0, shut, mouth = 'smile' } = MOODS[mood];
  ears(S, fold);
  form(FACE, S.base, { k: 10, lw: 2, inner() {
    if (S.tabby) {
      for (const s of [-1, 1]) blush(s * 38, 20, 26, S.warm, .7);
      for (const [x, dx, l, w] of [[0, 0, 27, 9.5], [-13, 2, 22, 9], [13, -2, 22, 9], [-26, 5, 15, 8], [26, -5, 15, 8]]) wedge(x + T * .5, -43, dx, l + 3, w);
      for (const s of [-1, 1]) { wedge(s * 56, 0, -s * 17, 4, 5.5); wedge(s * 58, 13, -s * 18, 1, 5.5); fill(egg(s * EYE[0] + T, EYE[1] - 1, 15, 14), S.pale, .62); }
      fill(`M${T - 5} -14 Q${T} -18 ${T + 5} -14 L${T + 7} 12 L${T - 7} 12 Z`, S.warm, .35);
      fill(`M${T - 5} 13 Q${T} 9 ${T + 5} 13 Q${T + 21} 12 ${T + 24} 23 Q${T + 21} 36 ${T} 45 Q${T - 21} 36 ${T - 24} 23 Q${T - 21} 12 ${T - 5} 13 Z`, S.white);
    } else for (const s of [-1, 1]) blush(s * 11 + T, 21, 19, S.pale, .42);
  } });
  form('M-9 -38 Q-6 -46 -2 -47 Q-2 -43 1 -42 Q4 -48 9 -48 Q7 -42 11 -37 Q0 -33 -9 -38 Z', S.tabby ? S.mark : S.base, { k: 2, lw: 0 }); // a tuft, so the crown isn't a perfect curve
  line('M-46 -13 C-42 -25 -30 -34 -14 -37', mix(S.base, LIGHT, .6), 2.2, .55);
  if (shut) for (const s of [-1, 1]) closed(S, shut, s, T);
  form(`M${T - 6.5} 13.5 Q${T} 10.5 ${T + 6.5} 13.5 Q${T + 5} 18.5 ${T} 20.5 Q${T - 5} 18.5 ${T - 6.5} 13.5 Z`, S.nose, { k: 2, lw: 1.4, fur: 0 }); line(`M${T - 3} 14 L${T + 1} 13.6`, '#ffffff', 1.6, .6);
  const ink = S.tabby ? S.line : S.soft, hole = (s, tongue) => { const o = P(s); fill(o, '#6d2734'); clip(o, () => fill(egg(T, tongue, 8, 7), '#e98a8c')); line(o, ink, 1.8, .9); };
  if (mouth === 'yawn') { hole(`M${T - 9} 24 Q${T} 20 ${T + 9} 24 Q${T + 10} 38 ${T} 39 Q${T - 10} 38 ${T - 9} 24 Z`, 37); fill(`M${T - 7} 23.4 L${T - 5} 28.5 L${T - 2.8} 22.6 Z M${T + 7} 23.4 L${T + 5} 28.5 L${T + 2.8} 22.6 Z`, '#ffffff'); }
  else if (mouth === 'meow') hole(`M${T - 7.5} 24 Q${T} 20.5 ${T + 7.5} 24 Q${T + 8} 34 ${T} 35 Q${T - 8} 34 ${T - 7.5} 24 Z`, 34);
  else if (mouth === 'dot') hole(`M${T - 3.6} 26 Q${T} 21 ${T + 3.6} 26 Q${T} 32 ${T - 3.6} 26 Z`, 40);
  else if (mouth === 'pout') hole(`M${T + 5} 26 Q${T + 10} 20 ${T + 14} 25 Q${T + 10} 32 ${T + 5} 26 Z`, 44);
  else if (mouth === 'smirk') { line(`M${T - 9} 25 Q${T - 4} 28 ${T} 21 Q${T + 5} 29 ${T + 14} 21.5`, ink, 2.2); fill(`M${T + 6} 26 L${T + 8.5} 31 L${T + 10.4} 24.8 Z`, '#ffffff'); }
  else if (mouth === 'small') line(`M${T - 6} 25 Q${T - 3} 27.5 ${T} 21.5 Q${T + 3} 27.5 ${T + 6} 25`, ink, 2.1);
  else if (mouth === 'wobble') line(`M${T - 12} 28 Q${T - 8} 22 ${T - 4} 27 Q${T} 31 ${T + 4} 26 Q${T + 8} 22 ${T + 12} 28`, ink, 2.3);
  else if (mouth === 'frown') line(`M${T - 11} 29 Q${T - 4} 22 ${T} 25 Q${T + 4} 22 ${T + 11} 29`, ink, 2.3);
  else if (mouth) line(`M${T - 11} 23 Q${T - 5} 30 ${T} 21.5 Q${T + 5} 30 ${T + 11} 23`, ink, 2.2);
  for (const s of [-1, 1]) for (const q of S.tabby ? [-1, 0, 1] : [-1, 0, 1, 2]) line(S.tabby ? `M${s * 29 + T} ${20 + q * 4} Q${s * 48} ${17 + q * 6} ${s * 66} ${18 + q * 10}` : `M${s * 24 + T} ${20 + q * 3.4} Q${s * 50} ${13 + q * 7} ${s * 78} ${26 + q * 11}`, '#fffaf0', S.tabby ? 1.6 : 2, .92);
}
function closed(S, how, s, T) {
  const x = s * EYE[0] + T, y = EYE[1], m = v => x + s * v, ink = S.tabby ? S.line : S.soft;
  if (how === 'smile') { line(`M${m(-10.5)} ${y - 1} Q${m(0)} ${y + 9.5} ${m(11)} ${y - 2} L${m(15)} ${y - 4}`, ink, 3); line(`M${m(8)} ${y + 2} L${m(12.5)} ${y + 2.5}`, ink, 2); }
  else if (how === 'rest') { line(`M${m(-10.5)} ${y + 3} Q${m(0)} ${y + 9} ${m(11)} ${y + 3}`, ink, 3); line(`M${m(9)} ${y + 5} L${m(13)} ${y + 6.5}`, ink, 2); }
  else line(`M${m(-9)} ${y - 5} Q${m(3)} ${y - 4} ${m(12)} ${y - 9} M${m(-7)} ${y - 1} Q${m(3)} ${y - 3} ${m(9)} ${y - 7}`, ink, 2.8);
  if (!S.tabby) line(`M${m(-8)} ${y - 12} Q${m(1)} ${y - 16} ${m(9)} ${y - 13}`, S.pale, 2, .5);
}
// The same head from behind, for a cat who is not speaking to you.
const nape = (ctx, S) => { start(ctx, S, 78); ears(S, .12, true); form('M0 -40 C25 -40 45 -27 50 -6 C52 14 40 41 0 41 C-40 41 -52 14 -50 -6 C-45 -27 -25 -40 0 -40 Z', S.base, { k: 10, inner() { if (S.tabby) for (const [x, l] of [[0, 58], [-15, 44], [15, 44], [-30, 28], [30, 28]]) wedge(x, -44, -x * .2, l, 11); } }); };

// Open eyes. w,h: the eye. pupil: its half width and height. lid: what covers the top. far: how much the pupils wander.
const OPEN = {
  calm: { w: 13, h: 14, pupil: [8.6, 10.2] }, meow: { w: 13, h: 14, pupil: [7.6, 9.8] }, cute: { w: 14.5, h: 16, pupil: [12, 13.4], far: 1.5 }, spook: { w: 14.5, h: 16, pupil: [10.4, 12], far: 2.5 },
  smug: { w: 13, h: 12.6, pupil: [4, 8.6], lid: 'sly' }, evil: { w: 13, h: 12.6, pupil: [3.2, 9], lid: 'sly' }, stink: { w: 13, h: 12.6, pupil: [4.4, 8.6], lid: 'half', far: 6 }, oneeye: { w: 13, h: 12.6, pupil: [5, 8.6], lid: 'half', far: 6 },
  panic: { w: 15, h: 17, pupil: [3.4, 5.6], far: 5 }, chatter: { w: 14, h: 15.5, pupil: [4, 7], far: 5 }, guilty: { w: 14.5, h: 16, pupil: [4.4, 6.4], far: 7, worry: true }, whistle: { w: 13.5, h: 14, pupil: [5.6, 6.6], up: -6, far: 5 },
};
// lx, ly: where the cat is looking, -1 to 1. shine: glow this colour in the dark, and draw nothing else.
function eyes(ctx, S, mood, { turn = 0, lx = 0, ly = 0, blink = false, shine = null } = {}) {
  const E = OPEN[mood]; if (!E) return; begin(ctx, 1, S.lit); c = ctx; const T = turn * 7, lid = S.tabby ? S.line : '#0f0b16';
  for (const s of [-1, 1]) {
    if (blink || mood === 'oneeye' && s < 0) { if (!shine) closed(S, 'smile', s, T); continue; }
    const x = s * EYE[0] + T, y = EYE[1], m = v => x + s * v, e = egg(x, y, E.w, E.h), far = E.far ?? 4;
    c.save();
    if (E.lid === 'sly') c.clip(new Path2D(`M${m(-18)} ${y - 1} L${m(-13)} ${y - 1.5} L${m(17)} ${y - 9.5} L${m(17)} ${y + 18} L${m(-18)} ${y + 18} Z`)); else if (E.lid) c.clip(new Path2D(`M${x - 18} ${y - 1} L${x + 18} ${y - 1} L${x + 18} ${y + 18} L${x - 18} ${y + 18} Z`));
    fill(e, shine || S.eyes);
    if (!shine) clip(e, () => { fill(egg(x, y + 10, 13, 8), LIGHT, .45); const q = new Path2D(); q.rect(x - 30, y - 30, 60, 60); q.addPath(egg(x, y + 5, 14, 16)); c.fillStyle = fade(S.iris, .7); c.fill(q, 'evenodd'); });
    const [a, b] = E.pupil, px = x + lx * far, py = y + ly * 3 + (E.up || (E.lid ? 2 : .5)), big = a > 7;
    fill(egg(px, py, a, b), '#1d1128'); fill(egg(px - a * .35, py - b * .4, big ? 3.5 : 1.6), '#ffffff'); if (big) fill(egg(px + a * .4, py + b * .45, 1.8), '#ffffff', .9);
    if (!shine) line(e, S.tabby ? S.line : '#0f0b16', 1.7, .75);
    c.restore(); if (shine) continue;
    if (E.lid === 'sly') line(`M${m(-14)} ${y - 1.5} L${m(12)} ${y - 8.6} L${m(17)} ${y - 11.5}`, lid, 3.4); else if (E.lid) line(`M${m(-14)} ${y - .5} L${m(15)} ${y - 2}`, lid, 3.6);
    else line(`M${m(-12.5)} ${y - 6 - E.h + 14} Q${m(-2)} ${y - 3.5 - E.h} ${m(11)} ${y + 5 - E.h} L${m(17)} ${y + 2.5 - E.h}`, lid, 3.4);
    line(E.lid === 'sly' ? `M${m(-10)} ${y - 9} Q${m(2)} ${y - 15} ${m(12)} ${y - 17}` : E.worry ? `M${m(-10)} ${y - 27} Q${m(0)} ${y - 26} ${m(9)} ${y - 21}` : E.lid ? `M${m(-9)} ${y - 9} L${m(10)} ${y - 9}` : `M${m(-7)} ${y - 7 - E.h} Q${m(1)} ${y - 10.5 - E.h} ${m(9)} ${y - 8 - E.h}`, S.tabby ? S.mark : S.pale, 2.6, S.tabby ? .8 : .6);
  }
}

// ---------- the poses ----------
// head: x, y, size, tilt and turn. neck: what the head turns on. nub: x, y and lean. box: room for the picture, if it isn't BOX.
const leg = (S, d, far) => { const col = far ? S.far : S.base; form(d < 0 ? 'M-20 -14 Q-26 8 -14 20 Q-17 32 -14 48 L11 48 Q11 34 17 20 Q25 4 20 -14 Z' : 'M-16 -14 Q-17 12 -13 26 L-13 48 L12 48 Q12 28 16 10 L16 -14 Z', col, { k: 6, inner: () => rings(S, [[0, 14, 22, .1], [0, 29, 18, .1]]) }); paw(far && S.tabby ? { ...S, paw: mix(S.paw, SHADE, .3) } : far ? { ...S, paw: mix(S.paw, SHADE, .14) } : S, 1, 53, 29); };
const POSES = {
  sit: { head: [0, -119, 1.13, 0, 0], neck: [0, -84], nub: [50, -20, 1.05],
    body(S) {
      form('M-25 -88 C-40 -66 -50 -40 -49 -16 Q-46 0 -28 0 L28 0 Q46 0 49 -16 C50 -40 40 -66 25 -88 Q0 -98 -25 -88 Z', S.base, { k: 11, inner() { if (S.tabby) { fill('M-20 -90 L20 -90 Q26 -30 14 0 L-14 0 Q-26 -30 -20 -90 Z', S.pale, .8); } bib(S, 0, S.tabby ? -66 : -72, S.tabby ? 1.05 : 1.12); bars([[-52, -56, 22, 7, 9], [-55, -42, 22, 5, 9], [52, -56, -22, 7, 9], [55, -42, -22, 5, 9]]); } });
      for (const s of [-1, 1]) { const m = v => s * v; form(`M${m(20)} -2 Q${m(17)} -30 ${m(37)} -34 Q${m(56)} -32 ${m(54)} -8 Q${m(52)} 0 ${m(44)} 0 Z`, S.base, { k: 6, inner: () => bars([[m(58), -24, m(-22), 2, 6], [m(58), -12, m(-20), 1, 5]]) }); paw(S, m(41), 1, 27, s); }
      for (const s of [-1, 1]) { const x = s * 12.5; form(`M${x - 11} -39 Q${x} -46 ${x + 11} -39 Q${x + 9} -24 ${x + 11} -6 L${x - 11} -6 Q${x - 9} -24 ${x - 11} -39 Z`, S.base, { k: 5, inner: () => rings(S, [[x, -32, 14, .06], [x, -20, 14, .06]]) }); paw(S, x, 3, 27, s); }
    } },
  loaf: { head: [44, -72, 1.1, .03, .4], neck: [36, -48], nub: [-84, -40, -.95], // every paw tucked away underneath
    body(S) {
      form('M-88 -26 C-94 -58 -68 -84 -26 -86 C14 -87 52 -78 72 -56 C88 -38 92 -20 84 -6 C76 6 58 5 42 5 L-58 5 C-80 5 -86 -8 -88 -26 Z', S.base, { k: 14, inner() { bib(S, 58, -26, 1.12); bars([[-80, -66, 20, 30, 15], [-55, -86, 14, 46, 17], [-28, -94, 9, 50, 17], [-2, -94, 5, 44, 15]]); } });
      line('M-62 3 C-78 -26 -58 -46 -36 -44 C-14 -42 -2 -22 -8 -2', mix(S.base, S.tabby ? SHADE : LIGHT, S.tabby ? .55 : .3), 2.2, .5); line('M18 -2 Q26 -14 40 -10', mix(S.base, S.tabby ? SHADE : LIGHT, S.tabby ? .55 : .3), 2.2, .4);
    } },
  crouch: { head: [58, -46, 1.08, .02, .3], neck: [34, -40], nub: [-84, -78, -.7],
    body(S) {
      form(tube(34, -24, 70, -14, 104, -7, 24, 17), S.far, { k: 5 }); paw(S, 110, 1, 27);
      form('M-88 -26 C-102 -66 -84 -100 -50 -101 C-18 -101 4 -76 36 -66 C64 -58 74 -34 62 -12 Q48 2 20 1 L-62 2 Q-82 0 -88 -26 Z', S.base, { k: 13, inner() { bars([[-96, -80, 28, 26, 15], [-74, -106, 17, 44, 17], [-45, -112, 8, 52, 17], [-16, -102, 1, 48, 16], [10, -84, -4, 38, 14]]); } });
      form('M-84 -20 Q-86 -56 -56 -58 Q-26 -56 -24 -28 Q-26 -8 -40 0 L-70 0 Q-82 -6 -84 -20 Z', S.base, { k: 9, inner: () => bars([[-90, -42, 26, 6, 8], [-90, -26, 26, 4, 8]]) }); paw(S, -42, 3, 32);
      form(tube(22, -22, 54, -8, 82, -6, 27, 19), S.base, { k: 6, inner: () => rings(S, [[52, -10, 12, 1.5], [66, -9, 12, 1.5]]) }); paw(S, 88, 4, 28);
    } },
  stretch: { head: [58, -54, 1.08, .1, .3], neck: [36, -44], nub: [-82, -124, -.45],
    body(S) {
      form('M-60 -104 Q-66 -60 -52 -40 Q-60 -20 -58 -4 L-36 -4 Q-32 -28 -24 -44 Q-12 -76 -24 -98 Z', S.far, { k: 6 }); paw({ ...S, paw: mix(S.paw, SHADE, .16) }, -42, 1, 28);
      form(tube(34, -26, 84, -20, 122, -8, 25, 17), S.far, { k: 5 }); paw({ ...S, paw: mix(S.paw, SHADE, .1) }, 128, 0, 27);
      form('M-94 -98 C-102 -130 -74 -146 -46 -136 C-12 -122 12 -90 46 -66 C66 -52 66 -24 46 -12 C20 -2 -8 -20 -26 -44 C-44 -60 -84 -64 -94 -98 Z', S.base, { k: 13, inner() { bars([[-102, -124, 27, 24, 14], [-71, -152, 9, 48, 17], [-39, -146, -5, 50, 17], [-10, -128, -14, 46, 16], [16, -102, -18, 38, 14]]); } });
      form('M-94 -100 Q-104 -58 -88 -38 Q-96 -20 -94 -4 L-70 -4 Q-66 -28 -56 -44 Q-38 -72 -50 -102 Q-74 -122 -94 -100 Z', S.base, { k: 8, lw: 0, inner: () => rings(S, [[-76, -66, 26, .2], [-78, -48, 22, .1], [-80, -24, 18, 0]]) }); line('M-93 -98 Q-104 -58 -88 -38 Q-96 -20 -94 -4 M-70 -4 Q-66 -28 -56 -44 Q-42 -66 -47 -92', mix(S.base, SHADE, .62), 2, .85); paw(S, -78, 2, 30);
      form(tube(24, -22, 66, -8, 100, -6, 28, 19), S.base, { k: 6, inner: () => rings(S, [[62, -11, 13, 1.5], [78, -9, 13, 1.5]]) }); paw(S, 106, 4, 29);
    } },
  walk: { head: [58, -112, 1.1, 0, .4], neck: [44, -88], nub: [-80, -90, -.75],
    legs: [[-42, -56, -1, true], [40, -56, 1, true], [-62, -54, -1, false], [20, -54, 1, false]],
    body(S) {
      form('M-88 -74 C-92 -102 -66 -114 -38 -108 C-10 -102 18 -114 46 -106 C70 -96 70 -64 52 -54 C24 -42 -14 -46 -34 -44 C-60 -36 -86 -46 -88 -74 Z', S.base, { k: 13, inner() { bib(S, 62, -70, .85); bars([[-94, -88, 25, 20, 13], [-70, -112, 11, 42, 15], [-44, -112, 5, 46, 16], [-17, -110, 1, 46, 16], [9, -110, -3, 42, 14]]); } });
      
    } },
  sprawl: { head: [62, -76, 1.1, -.05, -.2], neck: [54, -50], nub: [-78, -54, -.8],
    body(S) {
      form(tube(-62, -34, -104, -30, -132, -13, 42, 21), S.far, { k: 7, inner: () => rings(S, [[-94, -28, 18, 1.3], [-112, -21, 16, 1.2]]) }); paw({ ...S, paw: mix(S.paw, SHADE, .1) }, -138, -3, 29, -1);
      form('M-90 -30 C-88 -60 -44 -76 0 -74 C44 -73 82 -66 92 -38 C98 -16 88 3 66 4 L-46 5 C-76 5 -92 -8 -90 -30 Z', S.base, { k: 13, inner() { fill('M-60 10 Q-20 -22 40 -10 L40 12 Z', S.tabby ? S.pale : S.warm, .7); bib(S, 66, -32, 1); bars([[-78, -66, 18, 28, 14], [-51, -82, 11, 42, 16], [-23, -84, 7, 46, 16], [5, -84, 3, 42, 15]]); } });
      form('M-18 -22 C-22 -46 -50 -54 -70 -42 C-84 -34 -94 -24 -108 -17 L-104 5 C-84 4 -60 6 -40 4 C-24 2 -16 -8 -18 -22 Z', S.base, { k: 9, inner: () => bars([[-52, -58, 2, 32, 12], [-74, -48, 4, 30, 11], [-93, -34, 4, 26, 9]]) }); paw(S, -109, 5, 30, -1);
    }, front(S) { form(tube(66, -14, 92, -6, 108, -5, 24, 18), S.base, { k: 5, inner: () => rings(S, [[90, -7, 12, 1.5]]) }); paw(S, 114, 5, 28); paw(S, 48, 6, 27, -1); } },
  nap: { head: [46, -39, 1.08, .07, -.1], neck: [30, -30], nub: [-86, -42, -.95],
    body(S) { form('M-92 -18 C-102 -58 -66 -86 -24 -84 C18 -82 62 -66 82 -40 Q92 -8 70 3 L-70 3 Q-88 2 -92 -18 Z', S.base, { k: 13, inner() { bars([[-88, -62, 24, 26, 15], [-62, -84, 16, 44, 17], [-33, -92, 10, 48, 17], [-4, -92, 6, 46, 16]]); } }); line('M-68 0 C-82 -32 -60 -52 -36 -50 C-10 -47 -2 -24 -12 -1', mix(S.base, S.tabby ? SHADE : LIGHT, S.tabby ? .55 : .3), 2.2, .6); paw(S, -24, 3, 28); },
    front(S) { paw(S, 24, 5, 30, -1); paw(S, 78, 5, 29); } },
  // upright on the hind legs, facing front
  stand: { head: [0, -146, 1.1, 0, 0], neck: [0, -108], nub: [34, -20, 1.15],
    body(S) {
      form('M-24 -112 C-40 -90 -50 -52 -44 -26 Q-40 -6 -24 -5 L24 -5 Q40 -6 44 -26 C50 -52 40 -90 24 -112 Q0 -122 -24 -112 Z', S.base, { k: 11, inner() { fill('M-17 -112 L17 -112 Q30 -50 16 -8 L-16 -8 Q-30 -50 -17 -112 Z', S.tabby ? S.pale : S.warm, S.tabby ? .8 : .5); bib(S, 0, -92, 1); bars([[-54, -74, 22, 7, 9], [-56, -58, 22, 5, 9], [-54, -42, 21, 4, 9], [54, -74, -22, 7, 9], [56, -58, -22, 5, 9], [54, -42, -21, 4, 9]]); } });
      for (const s of [-1, 1]) paw(S, s * 24, 2, 31, s);
    } },
  // held up under the arms: there is always more cat
  long: { box: [-60, 8, 120, 154], head: [0, 0, 1.1, 0, 0], neck: [0, 30], nub: [0, 0, 0],
    body(S) { form('M-24 24 C-34 40 -33 90 -36 122 Q-32 148 0 150 Q32 148 36 122 C33 90 34 40 24 24 Z', S.base, { k: 11, inner() { fill('M-16 30 Q0 24 16 30 Q24 90 18 136 Q0 146 -18 136 Q-24 90 -16 30 Z', S.tabby ? S.pale : S.warm, S.tabby ? .85 : .5); bib(S, 0, 46, 1); bars([[-44, 66, 20, 5, 9], [-44, 84, 20, 4, 9], [-44, 102, 20, 3, 9], [44, 66, -20, 5, 9], [44, 84, -20, 4, 9], [44, 102, -20, 3, 9]]); } }); } },
  // sitting with its back to you, on principle
  back: { head: [0, -116, 1.13, 0, 0], neck: [0, -84], nub: [0, -12, 0], nubOver: true,
    body(S) { form('M-25 -88 C-42 -66 -56 -40 -57 -16 Q-54 2 -30 2 L30 2 Q54 2 57 -16 C56 -40 42 -66 25 -88 Q0 -98 -25 -88 Z', S.base, { k: 12, inner() { if (S.tabby) { fill('M-6 -92 L6 -92 Q9 -50 4 -14 L-4 -14 Q-9 -50 -6 -92 Z', S.mark, .85); for (const y of [-74, -58, -42, -27]) for (const s of [-1, 1]) wedge(s * 5, y - 4, s * (30 + (74 + y) * .2), 12, 9); } } }); for (const s of [-1, 1]) line(`M${s * 52} -8 Q${s * 46} -36 ${s * 22} -34`, mix(S.base, S.tabby ? SHADE : LIGHT, S.tabby ? .55 : .3), 2.2, .5); } },
  // no bones at all
  flat: { head: [66, -36, 1.08, .08, .2], neck: [50, -24], nub: [-94, -26, -1.1],
    body(S) {
      for (const [x, d] of [[-92, -1], [34, 1]]) paw({ ...S, paw: mix(S.paw, SHADE, .12) }, x, -8, 28, d);
      form('M-98 -12 C-100 -36 -58 -50 -8 -48 C44 -47 84 -36 92 -14 Q90 3 62 4 L-70 4 Q-96 3 -98 -12 Z', S.base, { k: 11, inner() { bib(S, 74, -10, 1); bars([[-82, -48, 14, 24, 14], [-54, -56, 9, 30, 16], [-24, -58, 6, 32, 16], [6, -56, 2, 30, 15]]); } });
      paw(S, -84, 5, 31, -1); paw(S, 108, 5, 30);
    } },
  // belly to the ceiling: a trap
  belly: { head: [70, -36, 1.08, 2.62, 0], neck: [56, -34], nub: [-88, -16, -1.5],
    body(S) { form('M-88 -26 C-92 -58 -56 -74 -14 -72 C30 -72 66 -62 72 -32 Q70 2 42 4 L-56 4 Q-84 2 -88 -26 Z', S.base, { k: 12, inner() { fill('M-74 -46 C-60 -76 34 -80 62 -48 Q40 -26 -6 -27 Q-54 -26 -74 -46 Z', S.tabby ? S.pale : S.warm, S.tabby ? .9 : .6); if (!S.tabby) fill('M18 -74 Q56 -70 66 -44 Q48 -34 32 -42 Q16 -54 18 -74 Z', S.white); bars([[-72, 8, 6, -28, 13], [-46, 10, 4, -30, 14], [-18, 10, 2, -30, 14], [10, 10, 0, -28, 13]]); } }); } },
};
const BOX = [-172, -226, 344, 240], HEAD = [-92, -100, 184, 158], LEG = [-36, -26, 74, 88], NUB = [-18, -30, 36, 46], ARM = [-20, -14, 40, 88], MITT = [-20, -18, 40, 40];

// ---------- the cut-outs ----------
const kept = {};
const part = (id, name, box, fn, res = 2) => kept[`${id} ${name}`] ||= layer(...box, g => fn(g, CATS[id]), res);
const lay = (g, L) => g.drawImage(L.cv, L.x, L.y, L.w, L.h);
const placed = (g, [x, y, r], fn) => { g.save(); g.translate(x, y); g.rotate(r); fn(); g.restore(); };
const looseLeg = (g, id, [x0, y0], [x1, y1], flat) => { // from the shoulder to wherever the paw is
  const a = Math.atan2(y1 - y0, x1 - x0) - Math.PI / 2, d = Math.hypot(x1 - x0, y1 - y0);
  g.save(); g.translate(x0, y0); g.rotate(a); g.scale(1, d / 60); lay(g, part(id, 'arm', ARM, arm)); g.restore();
  placed(g, [x1, y1, flat ? Math.sign(a) * -.2 : a], () => lay(g, part(id, 'mitt', MITT, mitt)));
};

// Draws a cat. id: which one. o: { pose, mood, look, blink, turn, tilt, lift, wag, breath, legs, back, limbs, bent, puffed, mitts, over, behind }
// legs: swing of each walking leg. limbs: loose legs in front of the body, as [from, to]. back: the same, behind it.
// over: drawn on the head, in its own space, facing the viewer.
function cat(g, id, { pose = 'sit', mood = 'calm', lx = .2, ly = 0, blink = false, turn, tilt = 0, dx = 0, dy = 0, wag = 0, breath = 0, legs, back = [], limbs = [], puffed, over, behind = false, headless = false, shine = null } = {}) {
  if (NK.paintedCat?.(g, id, arguments[2] || {})) return;
  const S = CATS[id], p = POSES[pose], [hx, hy, k, r, t0] = p.head, [nx, ny] = p.neck, tr = turn ?? t0;
  const face = () => { g.save(); g.translate(nx + dx, ny + dy); g.rotate(r + tilt); g.translate(hx - nx, hy - ny); g.scale(k, k); if (behind) lay(g, part(id, 'nape', HEAD, nape, 3)); else { if (!shine) lay(g, part(id, `${mood} ${tr}`, HEAD, (q, s) => head(q, s, mood, tr), 3)); eyes(g, S, mood, { turn: tr, lx, ly, blink, shine }); if (!shine) over?.(g, tr * 7); } g.restore(); };
  if (shine) { face(); return; }
  if (puffed) lay(g, part(id, 'puff', BOX, puff));
  for (const [a, b, flat] of back) looseLeg(g, id, a, b, flat);
  if (p.legs) p.legs.forEach(([x, y], i) => { if (legs?.[i] !== null) placed(g, [x, y, legs ? legs[i] : [.34, -.3, -.28, .32][i]], () => lay(g, part(id, `leg ${i}`, LEG, (q, s) => { start(q, s, 11); leg(s, ...p.legs[i].slice(2)); }))); });
  const tail = () => placed(g, [p.nub[0], p.nub[1], p.nub[2] + wag], () => lay(g, part(id, 'nub', NUB, nub)));
  g.save(); g.scale(1, 1 + breath); if (!p.nubOver) tail(); lay(g, part(id, pose, p.box || BOX, (q, s) => { start(q, s, 5); p.body(s); })); if (p.nubOver) tail(); g.restore();
  if (!headless) face();
  if (p.front) lay(g, part(id, `${pose} front`, BOX, (q, s) => { start(q, s, 9); p.front(s); }));
  for (const [a, b, flat] of limbs) looseLeg(g, id, a, b, flat);
}
// A head on its own, for pictures on the wall and buttons. Painted with whatever canvas it is given.
const portrait = (ctx, id, mood) => { if (NK.paintedFace?.(ctx, id, mood)) return; head(ctx, CATS[id], mood, 0); eyes(ctx, CATS[id], mood); };

Object.assign(NK, { COATS: CATS, cat, catHead: portrait, catPoses: POSES });
}
