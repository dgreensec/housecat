// The painted living room: everything that holds still, or moves in one piece. Painted once with the slow
// brush (see paint.js) and kept. Positions follow PLATFORMS in data.js, because that is where paws land.
{
const NK = globalThis.NK ||= {};
const { W, H } = NK;
const { D, bend, round, ring, corners, radial, paint, draw, inside, shadow, layer, put, words, rnd, reseed, mix, fade } = NK.slow;

const P = {
  wall: '#a3c39b', panel: '#f3e8c8', floor: '#cf8c4e', wood: '#9a6238', woodL: '#c08650', woodD: '#6e4430', sofa: '#3f7f9f', cushion: '#5d9cb8', curtain: '#fae2a2', frame: '#f4ecd8',
  pot: '#c9663f', leaf: '#4f8a55', leafL: '#7fae5f', box: '#d3a068', rug: '#b9525a', gold: '#e3a83c', cream: '#fdeed3', red: '#d2574f', blue: '#4d5f8e', dark: '#3b3344', vase: '#dfeaf0',
};

// ---------- the room itself ----------
function walls(c) {
  paint(round(0, 0, W, 480), P.wall, { lw: 0, dir: 1.5 });
  for (let y = 30, r = 0; y < 470; y += 74, r++) for (let x = r % 2 ? 40 : 95; x < W; x += 110) { // wallpaper sprigs, one by one
    const a = (rnd() - .5) * .5, s = .85 + rnd() * .3; c.save(); c.translate(x, y); c.rotate(a); c.scale(s, s); draw('M0 22 Q5 0 0 -18', '#7d9d7c', 2.4);
    c.fillStyle = '#8bab87'; for (const [lx, ly, q] of [[-9, 8, -.8], [10, 2, .8], [-8, -6, -.7]]) { c.beginPath(); c.ellipse(lx, ly, 4, 10, q, 0, 7); c.fill(); }
    c.fillStyle = r % 3 ? '#e9d9b4' : '#d99a86'; for (let i = 0; i < 5; i++) { c.beginPath(); c.arc(Math.cos(i * 1.256) * 5, -21 + Math.sin(i * 1.256) * 5, 4, 0, 7); c.fill(); } c.restore();
  }
  for (const [x, y, r, col, a] of [[745, 300, 640, '#ffe9a0', .42], [2200, 0, 800, '#4b4a78', .4], [0, 0, 520, '#4b4a78', .32]]) { c.fillStyle = radial(x, y, r, col, a); c.fillRect(0, 0, W, 480); }
  for (let x = 0; x < W; x += 46) paint(round(x, 482, 46, 122), mix(P.panel, rnd() < .5 ? '#e0d0ac' : '#f7f1df', .5), { lw: 1.4, dir: 1.5 });
  paint(round(-10, 468, W + 20, 16, 4), P.frame, { dir: 0 }); paint(round(-10, 594, W + 20, 22, 3), P.frame, { dir: 0 });
  for (let r = 0, y = 614; y < H; r++) { const h = 20 + r * 9; for (let x = -rnd() * 200; x < W;) { const w = 190 + rnd() * 170; paint(round(x, y, w, h), mix(P.floor, rnd() < .5 ? '#e2ad72' : '#a96f45', Math.round(rnd() * 11) / 20), { lw: 1.4, dir: 0 }); x += w; } y += h; }
  c.fillStyle = 'rgba(80,45,70,.2)'; c.fillRect(0, 614, W, 9);
  shadow(1240, 672, 460, 38); paint(ring(1240, 670, 450, 40), P.rug); paint(ring(1240, 669, 412, 33), '#f1dcb8', { lw: 1.4 }); paint(ring(1240, 668, 372, 27), '#c96a62', { lw: 1.4 }); paint(ring(1240, 667, 300, 19), '#7f9f9a', { lw: 1.4 });
  for (let i = 0; i < 44; i++) { const a = i / 44 * 6.283; paint(ring(1240 + Math.cos(a) * 392, 668.5 + Math.sin(a) * 30, 7, 3), P.rug, { lw: 0, flat: true }); }
}
function door() {
  shadow(122, 616, 100, 8); paint(round(32, 188, 180, 428, 6), P.frame); paint(round(48, 204, 148, 412, 3), '#8c4f4a');
  paint(D('M70 330 L70 270 Q122 214 174 270 L174 330 Z'), '#f5d99a'); draw('M122 240 L122 330 M70 290 L174 290', '#5d3436', 4);
  for (const x of [72, 128]) paint(round(x, 372, 44, 190, 4), mix('#8c4f4a', '#2b1838', .14)); paint(ring(183, 404, 9), P.gold);
}
function shelves(c) {
  for (const [x, y, w] of [[990, 310, 190], [1240, 200, 240]]) {
    c.fillStyle = 'rgba(60,50,80,.18)'; c.fillRect(x + 8, y + 18, w - 6, 16);
    for (const q of [x + 24, x + w - 42]) paint(D(`M${q} ${y + 14} L${q + 18} ${y + 14} Q${q + 14} ${y + 34} ${q} ${y + 48} Z`), P.woodD);
    paint(round(x, y, w, 18, 4), P.woodL);
  }
  let x = 996; for (const [w, h, col] of [[17, 58, P.red], [16, 50, P.gold], [17, 62, P.leaf]]) { paint(round(x, 310 - h, w, h, 2), col); paint(round(x + 3, 322 - h, w - 6, 5), P.cream, { lw: 0, flat: true }); x += w; }
  let y = 200; for (const [q, w, h, col] of [[1252, 56, 13, P.blue], [1256, 48, 12, P.sofa], [1250, 52, 11, P.gold]]) { y -= h; paint(round(q, y, w, h, 2), col); }
}
function sofa(c) {
  for (const x of [938, 1258]) paint(D(`M${x} 600 L${x + 24} 600 L${x + 17} 636 L${x + 7} 636 Z`), P.woodD);
  paint(D('M922 560 L922 452 Q926 424 990 428 Q1050 410 1110 424 Q1170 410 1230 428 Q1294 424 1298 452 L1298 560 Z'), P.sofa);
  for (let i = 0; i < 8; i++) { const x = 962 + i * 42, y = i % 2 ? 484 : 462; for (const d of [-1, 1]) draw(`M${x} ${y} Q${x + d * 14} ${y + 14} ${x + d * 40} ${y + (i % 2 ? -20 : 22)}`, '#355a72', 2, .45); paint(ring(x, y, 4), '#35607a', { lw: 1 }); }
  paint(round(926, 540, 368, 70, 12), P.sofa); paint(D('M928 548 Q1016 530 1108 546 L1108 578 Q1016 588 930 578 Z'), P.cushion); paint(D('M1112 546 Q1200 530 1292 548 L1290 578 Q1200 588 1112 578 Z'), P.cushion);
  for (const x of [916, 1304]) { paint(D(`M${x - 24} 612 L${x - 22} 510 Q${x - 30} 476 ${x} 474 Q${x + 30} 476 ${x + 22} 510 L${x + 24} 612 Z`), P.sofa); paint(ring(x, 502, 22, 21), P.cushion); draw(ring(x, 502, 12, 11), '#355a72', 2, .5); }
  const quilt = D('M960 424 L1066 418 L1072 512 L952 516 Z');
  inside(quilt, () => { for (let r = 0; r < 5; r++) for (let q = 0; q < 6; q++) paint(round(950 + q * 22, 416 + r * 21, 22, 21), ['#e7c56a', '#d2776a', '#f3e4c4', '#8fae7e', '#d79a55'][(q * 2 + r * 3) % 5], { lw: 1.4 }); }); draw(quilt, '#5b3a44', 2.2, .7);
  c.save(); c.translate(944, 512); c.rotate(-.18); paint(round(-24, -30, 58, 56, 14), P.gold); for (let i = 0; i < 9; i++) paint(ring(-10 + i % 3 * 16, -16 + (i / 3 | 0) * 15, 3.5), P.cream, { lw: 0, flat: true }); c.restore();
}
function lamp() {
  shadow(1590, 640, 44, 7); paint(round(1560, 630, 58, 10, 5), P.woodD); paint(D('M1585 320 Q1580 420 1588 500 Q1591 580 1585 634 L1595 634 Q1600 580 1597 500 Q1590 420 1594 320 Z'), P.woodD);
  paint(D('M1562 262 L1616 262 L1642 332 Q1589 344 1536 332 Z'), '#f0c36a'); for (const x of [1562, 1589, 1616]) draw(`M1589 262 L${x + (x - 1589) * .9} 334`, '#a96f45', 1.6, .5); for (let x = 1540; x < 1640; x += 12) paint(ring(x, 340, 4), P.red, { lw: 0 });
}
function television() { // and, underneath it, a cupboard with three little picture dials
  shadow(1806, 638, 190, 10); paint(round(1636, 530, 340, 104, 9), P.wood);
  for (const x of [1650, 1816]) { paint(round(x, 546, 146, 74, 6), P.woodL); draw(round(x + 14, 558, 118, 50, 4), P.woodD, 2, .4); }
  paint(round(1768, 562, 76, 36, 7), '#57485c'); for (const x of [1781, 1806, 1831]) { paint(round(x - 10, 570, 20, 20, 3), '#f4ecd8', { lw: 1.4 }); draw(`M${x - 4} 580 L${x + 4} 580`, '#8c4f4a', 3, .7); }
  draw('M1790 304 L1752 280 M1816 304 L1862 278', '#5b3a44', 4); for (const x of [1690, 1896]) paint(round(x, 516, 24, 16), P.woodD);
  paint(round(1650, 300, 312, 218, 20), P.wood); paint(round(1664, 314, 234, 188, 24), P.dark); for (const y of [350, 392]) paint(ring(1930, y, 14), P.gold); for (let y = 430; y < 496; y += 10) draw(`M1914 ${y} L1946 ${y}`, '#5b3a34', 3, .7);
}
function post() { // still has the price on it
  paint(round(2000, 624, 136, 18, 7), P.woodD); paint(round(2084, 440, 40, 188, 6), '#e3c596'); for (let y = 452; y < 622; y += 9) draw(`M2086 ${y} L2122 ${y + 5}`, '#8a6845', 2, .6);
  paint(round(2058, 422, 92, 22, 9), P.red); draw('M2070 442 Q2068 470 2066 492', '#d9cbb0', 2.5); paint(ring(2066, 502, 11, 10), P.gold); paint(D('M2064 512 L2056 530 L2076 530 Z'), P.red);
  draw('M2140 442 Q2146 456 2144 466', '#d9cbb0', 2); paint(D('M2132 466 L2158 466 L2160 500 L2130 500 Z'), '#fffaf0');
}
function frame(c) { // the hole in the wall, and the wood around it
  c.clearRect(622, 122, 246, 276);
  for (const r of [[604, 104, 282, 22, 5], [604, 112, 20, 294, 4], [866, 112, 20, 294, 4], [592, 397, 306, 19, 5]]) paint(round(...r), P.frame);
}
function everything(c) {
  walls(c); frame(c); door(); shelves(c); draw('M910 60 Q1060 120 1210 62 Q1360 118 1510 58', '#3d3350', 2.6);
  for (const [x, y, a, b] of [[1110, 636, 220, 13], [1440, 640, 110, 8], [500, 642, 74, 9], [330, 646, 92, 8], [160, 648, 92, 6], [2068, 643, 82, 7]]) shadow(x, y, a, b);
  sofa(c); for (const x of [1364, 1500]) paint(D(`M${x} 552 L${x + 16} 552 L${x + 13} 640 L${x + 3} 640 Z`), P.woodD); paint(round(1340, 535, 200, 20, 6), P.woodL);
  television(); lamp(); post(); paint(round(80, 634, 160, 13, 6), P.red);
  paint(round(552, 84, 388, 13, 6), P.woodD); for (const x of [552, 940]) paint(ring(x, 90, 11), P.gold);
  c.fillStyle = 'rgba(60,50,80,.22)'; c.fillRect(1049, 119, 108, 108);
}

// ---------- the pieces that move, or come and go ----------
const curtain = side => () => {
  const a = side < 0 ? 566 : 926, i = side < 0 ? 650 : 842, d = i - a, s = D(`M${a} 98 L${i} 98 Q${i + d * .06} 260 ${a + d * .5} 440 Q${a + d * .2} 452 ${a - d * .06} 440 Z`); paint(s, P.curtain, { dir: 1.5 });
  inside(s, () => { for (let q = 0; q < 5; q++) { const x = a + d * (.12 + q * .2); draw(`M${x} 98 Q${x + d * .02} 270 ${a + (x - a) * .55} 446`, mix(P.curtain, '#a9763f', .55), 7, .3); } for (let q = 0; q < 34; q++) paint(ring(Math.min(a, i) + rnd() * 84, 112 + rnd() * 320, 4, 3.4), rnd() < .5 ? '#d2776a' : '#7ba465', { lw: 0, flat: true }); });
};
// A tall cactus standing at x, y. arms: [side, where it leaves the trunk, where it ends].
const SAGUAROS = [[850, 372, .52, [[-1, -34, -52], [1, -26, -48]]], [655, 398, .98, [[-1, -30, -56], [1, -40, -70]]], [908, 396, .9, [[-1, -36, -60]]], [588, 392, .7, [[1, -30, -52]]]];
const saguaro = (c, x, y, k, arms) => {
  const col = '#6b9a63'; c.save(); c.translate(x, y); c.scale(k, k);
  for (const [d, a, b] of arms) paint(D(`M0 ${a} Q${d * 17} ${a + 2} ${d * 17} ${a - 10} L${d * 17} ${b} Q${d * 22} ${b - 8} ${d * 27} ${b} L${d * 27} ${a - 6} Q${d * 26} ${a + 13} 0 ${a + 12} Z`), col, { lw: 1.6 });
  paint(D('M-9 4 L-9 -78 Q-8 -90 0 -91 Q8 -90 9 -78 L9 4 Z'), col, { lw: 1.6 }); for (const q of [-3.5, 2.5]) draw(`M${q} -84 L${q} 0`, '#41683f', 1.6, .55); c.restore();
};
const star = (x, y, r, k = .72) => corners(...Array.from({ length: 16 }, (_, i) => { const a = i * Math.PI / 8, q = i % 2 ? r * k : r; return [x + Math.cos(a) * q, y + Math.sin(a) * q]; }));
// A prayer rug, drawn flat (300 by 120, the arch at the right) and then laid on the floor by "down".
const prayerRug = down => {
  const F = s => D(bend(s, down)), wide = (a, col, o) => paint(F(`M${a} ${a} L150 ${a} L${300 - a} ${a} L${300 - a} 60 L${300 - a} ${120 - a} L150 ${120 - a} L${a} ${120 - a} L${a} 60 Z`), col, { dir: 0, ...o });
  const gem = (x, y) => paint(F(`M${x} ${y - 5} L${x + 5} ${y} L${x} ${y + 5} L${x - 5} ${y} Z`), '#8c3f4c', { lw: 0, flat: true });
  const flower = (x, y, r, col, lw = 1) => paint(corners(...Array.from({ length: 16 }, (_, i) => { const a = i * Math.PI / 8, q = i % 2 ? r * .72 : r; return down(x + Math.cos(a) * q, y + Math.sin(a) * q); })), col, { lw });
  for (let i = 0; i < 17; i++) for (const s of [-1, 1]) { const y = 4 + i * 7; draw(F(s < 0 ? `M0 ${y} L-11 ${y + 2}` : `M300 ${y} L311 ${y + 2}`), '#f3e4c2', 2.2, .95); }
  wide(0, '#8c3f4c'); wide(7, '#e3b45a', { lw: 1.2 }); wide(19, '#8c3f4c', { lw: 1.2 }); wide(24, '#2f7a74', { lw: 1.4 });
  for (let x = 13; x < 300; x += 13.7) for (const y of [13, 107]) gem(x, y); for (let y = 26; y < 100; y += 13.6) for (const x of [13, 287]) gem(x, y);
  paint(F('M34 32 L190 32 Q214 34 226 46 Q240 56 264 60 Q240 64 226 74 Q214 86 190 88 L34 88 Z'), '#f1dfb4', { lw: 1.6, dir: 0 }); paint(F('M42 40 L188 40 Q208 42 220 52 Q230 58 244 60 Q230 62 220 68 Q208 78 188 80 L42 80 Z'), '#3f9189', { lw: 1.3, dir: 0 });
  for (const y of [38, 82]) flower(250, y, 9, '#e3b45a');
  draw(F('M242 60 L214 60'), '#e3b45a', 2); paint(F('M214 60 L206 52 L192 50 L184 60 L192 70 L206 68 Z'), '#e3b45a', { lw: 1.2 }); flower(108, 60, 15, '#f1dfb4', 1.2); flower(108, 60, 7, '#8c3f4c', 0); flower(66, 60, 9, '#e3b45a'); flower(150, 60, 9, '#e3b45a');
};
const PIECES = {
  room: [0, 0, W, H, everything],
  bars: [612, 118, 266, 284, () => { paint(round(739, 124, 12, 276), P.frame); paint(round(622, 252, 246, 12), P.frame); }],
  outside: [560, 220, 380, 200, c => { // the desert, wider than the window so it can slide past it: two ranges of mountains, a small mosque a long way off, sand and saguaros
    paint(D('M560 334 L588 306 L606 314 L640 284 L668 310 L690 298 L716 318 L744 300 L770 312 L806 282 L834 306 L856 294 L888 314 L912 296 L940 312 L940 420 L560 420 Z'), '#a893b8', { lw: 0 }); draw('M640 284 L632 304 L640 318 M806 282 L800 302 L810 314 M744 300 L740 314', '#7f6d9a', 3, .35);
    paint(D('M560 350 L572 330 L630 328 L640 344 L700 350 L742 340 L770 350 L812 338 L828 326 L884 326 L896 342 L940 348 L940 420 L560 420 Z'), '#c98f78', { lw: 0 }); draw('M574 337 L632 335 M830 333 L886 333 M596 330 L594 346 M856 328 L858 344', '#9a5f58', 2.4, .4);
    c.save(); c.translate(775, 353); c.scale(.72, .72); c.translate(-775, -353);
    paint(round(745, 256, 8, 100), '#f1e2c2', { lw: 1.4 }); paint(round(741, 284, 16, 6, 2), '#e3c890', { lw: 1.2 }); paint(D('M743 257 Q743 245 749 239 Q755 245 755 257 Z'), '#5a9a97', { lw: 1.3 });
    paint(round(757, 314, 46, 44), '#f4e7cc', { lw: 1.4 }); paint(D('M761 315 Q756 296 780 283 Q804 296 799 315 Z'), '#5a9a97', { lw: 1.5 }); for (const x of [767, 780, 793]) paint(D(`M${x - 4} 350 L${x - 4} 335 Q${x - 4} 329 ${x} 325 Q${x + 4} 329 ${x + 4} 335 L${x + 4} 350 Z`), '#8a6a4a', { lw: 0 });
    for (const [x, y] of [[780, 275], [749, 231]]) { draw(`M${x} ${y + 8} L${x} ${y + 3}`, '#b98a3a', 1.6); draw(`M${x + 3} ${y - 4} Q${x - 5} ${y - 4} ${x - 4} ${y} Q${x - 3} ${y + 5} ${x + 4} ${y + 2}`, '#d9a93f', 2); } c.restore();
    paint(D('M560 356 Q640 340 730 354 Q830 366 940 346 L940 420 L560 420 Z'), '#ebc78f', { lw: 0 }); paint(D('M560 384 Q650 356 760 378 Q850 392 940 370 L940 420 L560 420 Z'), '#dba869', { lw: 0 }); draw('M600 374 Q660 362 720 372 M800 386 Q850 390 900 380', '#b9824e', 2, .4);
    for (const s of SAGUAROS) saguaro(c, ...s);
    for (const [x, y, a, b] of [[716, 392, 13, 11], [733, 395, 8, 7]]) { paint(ring(x, y, a, b), '#7ba765', { lw: 1.4 }); for (const q of [-.5, 0, .5]) draw(`M${x + q * a} ${y - b * .85} Q${x + q * a * 1.7} ${y} ${x + q * a} ${y + b * .8}`, '#4b7345', 1.3, .5); } paint(ring(716, 380, 4, 3.4), '#e0708a', { lw: 1 });
    for (const [x, y] of [[690, 366], [772, 372], [820, 390], [630, 370]]) for (const q of [-6, -2, 2, 6]) draw(`M${x} ${y} L${x + q} ${y - 8 + Math.abs(q) * .5}`, '#8b8f55', 1.8, .8);
  }],
  robin: [-60, -60, 100, 76, () => { // a bird with opinions, facing left, feet at 0,0
    for (const x of [-6, 3]) draw(`M${x} -10 L${x} 0`, '#3b2440', 3); const col = '#c9524a', dark = mix(col, '#401838', .3);
    paint(D('M14 -24 L34 -32 L31 -16 Z'), dark); paint(D('M-32 -28 Q-32 -54 -10 -52 Q6 -48 20 -28 Q24 -8 -2 -6 Q-30 -6 -32 -28 Z'), col); paint(ring(-12, -18, 13, 10), P.cream, { lw: 0, flat: true });
    paint(corners([-30, -38], [-46, -33], [-29, -28]), P.gold); paint(ring(-18, -40, 3.4), '#1c1230', { lw: 0, flat: true }); draw('M-24 -48 L-13 -45', '#1c1230', 2.6); paint(D('M-2 -34 Q18 -34 22 -18 Q4 -12 -4 -24 Z'), mix(col, '#401838', .25));
  }],
  drape: [540, 88, 226, 372, () => { // one side, drawn right across
    const cloth = D('M566 98 L748 98 Q752 270 750 440 Q660 454 562 440 Z'); paint(cloth, P.curtain, { dir: 1.5 });
    inside(cloth, () => { for (let q = 0; q < 8; q++) { const x = 580 + q * 23; draw(`M${x} 98 Q${x + 5} 270 ${x - 3} 446`, mix(P.curtain, '#a9763f', .55), 7, .3); } for (let q = 0; q < 60; q++) paint(ring(566 + rnd() * 182, 112 + rnd() * 320, 4, 3.4), rnd() < .5 ? '#d2776a' : '#7ba465', { lw: 0, flat: true }); });
  }],
  curtainL: [540, 88, 134, 372, curtain(-1)], curtainR: [816, 88, 134, 372, curtain(1)],
  plant: [340, 318, 330, 338, c => {
    for (const [a, h, w, r] of [[-86, 96, 26, 0], [84, 104, 26, 1], [-62, 158, 30, 1], [60, 168, 30, 0], [-28, 180, 30, 0], [32, 186, 30, 1], [2, 150, 30, 1]]) {
      const x = 500 + a, y = 566 - h; draw(`M500 566 Q${500 + a * .2} ${566 - h * .6} ${x} ${y}`, '#38583a', 4); c.save(); c.translate(x, y); c.rotate(a * .011); c.translate(-x, -y);
      paint(D(`M${x} ${y + 34} Q${x - w * 1.2} ${y + 22} ${x - w} ${y - 4} L${x - w * .45} ${y + 2} L${x - w * .85} ${y - 18} Q${x - w * .5} ${y - 36} ${x} ${y - 42} Q${x + w * .5} ${y - 36} ${x + w * .85} ${y - 18} L${x + w * .45} ${y + 2} L${x + w} ${y - 4} Q${x + w * 1.2} ${y + 22} ${x} ${y + 34} Z`), r ? P.leafL : P.leaf); draw(`M${x} ${y + 32} L${x} ${y - 34}`, '#d6e2a8', 2, .6); c.restore();
    }
    paint(ring(500, 568, 44, 9), '#5b3a2c'); paint(corners([452, 570], [548, 570], [536, 640], [464, 640]), P.pot); paint(round(444, 560, 112, 20, 6), mix(P.pot, '#ffffff', .18)); draw('M462 600 L476 612 L488 600 L500 612 L512 600 L524 612 L538 600', P.cream, 3, .8);
  }],
  boxBack: [226, 540, 210, 116, () => paint(corners([264, 562], [396, 562], [404, 590], [390, 640], [270, 640], [256, 590]), mix(P.box, '#3a2030', .5))],
  boxFront: [226, 540, 210, 116, c => {
    paint(corners([258, 582], [402, 582], [396, 644], [264, 644]), P.box); paint(corners([258, 582], [234, 604], [248, 612], [266, 594]), mix(P.box, '#ffe0a8', .3)); paint(corners([402, 582], [428, 600], [414, 610], [396, 594]), mix(P.box, '#ffe0a8', .3));
    paint(corners([318, 583], [342, 583], [341, 602], [319, 602]), '#e9d4a4', { lw: 0 }); words(c, 'FRAGILE', 330, 621, 21, '#7d3b2c', -.03);
  }],
  bowls: [70, 584, 184, 76, c => {
    paint(D('M92 612 Q129 620 166 612 L156 640 L102 640 Z'), '#8fb3bd'); paint(ring(129, 612, 36, 7), '#6b8d98'); words(c, 'MINE', 129, 629, 14, '#3b2440');
    paint(D('M178 616 Q203 622 228 616 L220 640 L186 640 Z'), '#ffffff'); paint(ring(203, 616, 21, 4), '#7cc8e0');
  }],
  kibble: [70, 584, 184, 76, () => { for (const [q, y, x0] of [[4, 602, 114], [6, 607, 105], [8, 612, 98]]) for (let i = 0; i < q; i++) paint(ring(x0 + i * 9 + rnd() * 2, y + rnd() * 2, 6, 4.6), i % 2 ? '#a8653a' : '#8c4f2e', { lw: .8, flat: true }); }],
  vase: [1386, 86, 88, 124, () => {
    for (const [a, b, col] of [[-18, 0, P.red], [2, -8, P.gold], [20, 2, P.cream]]) { draw(`M1430 160 Q${1430 + a * .3} 140 ${1430 + a} ${116 + b}`, '#3f7a48', 4); for (let i = 0; i < 5; i++) paint(ring(1430 + a + Math.cos(i * 1.257) * 7, 114 + b + Math.sin(i * 1.257) * 7, 6), col, { lw: 1 }); paint(ring(1430 + a, 114 + b, 4), '#7d4529', { lw: 0 }); }
    paint(D('M1420 150 L1440 150 Q1440 162 1452 172 Q1458 192 1442 200 L1418 200 Q1402 192 1408 172 Q1420 162 1420 150 Z'), P.vase); draw('M1408 178 Q1430 188 1452 178', '#3f6fa8', 3); draw('M1410 185 Q1430 195 1450 185', '#3f6fa8', 2);
  }],
  coat: [214, 228, 172, 194, c => { // hooks, a coat and a bag for the shopping
    paint(round(234, 236, 136, 14, 4), P.wood); for (const x of [258, 304, 348]) paint(ring(x, 254, 5, 6), P.gold); const col = '#d8a648', dark = '#5b3a34';
    paint(D('M236 274 Q216 330 216 384 L236 384 Q242 330 250 280 Z'), col); paint(D('M280 274 Q300 330 300 384 L280 384 Q274 330 266 280 Z'), col); paint(D('M242 262 Q258 254 274 262 L288 276 L290 410 Q258 420 226 410 L228 276 Z'), col);
    paint(D('M242 260 Q258 250 274 260 L280 284 L258 296 L236 284 Z'), mix(col, '#7a4a2a', .3)); draw('M258 296 L258 412', dark, 2, .8); for (const y of [318, 344, 370]) paint(ring(266, y, 3.6), dark, { lw: 0, flat: true }); draw('M234 362 L250 366 M268 382 L282 379', dark, 2, .7);
    paint(D('M326 316 L370 316 L374 386 L322 386 Z'), '#e7d9bd'); draw('M334 316 Q336 266 348 262 Q360 266 362 316', '#7a6552', 4); words(c, 'milk?', 348, 352, 17, '#8c4f4a', -.06);
    draw('M304 256 Q288 286 295 310 Q304 322 313 310 Q320 286 304 256', '#6e4430', 1.4, .8); // prayer beads, well out of a cat's reach
    for (let i = 0; i < 17; i++) { const a = i / 16 * 2 * Math.PI - Math.PI / 2; paint(ring(304 + Math.cos(a) * 11 * (1 + .1 * Math.sin(a)), 289 + Math.sin(a) * 27, 3.4), i % 6 === 5 ? P.gold : '#4f8a7f', { lw: .9, flat: true }); }
    draw('M304 317 L304 326', P.gold, 3); for (const q of [-3, 0, 3]) draw(`M304 326 Q${304 + q} 332 ${304 + q * 1.4} 340`, '#4f8a7f', 1.8);
  }],
  panel: [1030, 98, 130, 130, () => { // carved wood, one eight-pointed star growing out of another
    const x = 1095, y = 163, pane = round(1049, 117, 92, 92, 2); paint(round(1040, 108, 110, 110, 4), P.wood); paint(pane, '#efe0bd', { lw: 1.4 });
    inside(pane, () => {
      for (const [a, b] of [[-46, -46], [46, -46], [-46, 46], [46, 46]]) { paint(star(x + a, y + b, 30), '#3f8f8a', { lw: 1.3 }); paint(star(x + a, y + b, 17), '#e3b04a', { lw: 1.2 }); }
      for (const [a, b] of [[0, -46], [0, 46], [-46, 0], [46, 0]]) paint(corners([x + a, y + b - 13], [x + a + 13, y + b], [x + a, y + b + 13], [x + a - 13, y + b]), P.rug, { lw: 1.2 });
      paint(star(x, y, 36), '#2f6f8f', { lw: 1.6 }); paint(star(x, y, 26), '#f3e6c6', { lw: 1.3 }); paint(star(x, y, 18), '#e3b04a', { lw: 1.3 }); paint(star(x, y, 8), P.rug, { lw: 1 });
    });
  }],
  lantern: [1180, 56, 60, 124, () => { // brass and coloured glass, hung from the string of lights
    const g = '#c9964a'; draw('M1210 60 L1210 84', '#6e4430', 2.4); paint(ring(1210, 87, 5), g, { lw: 1.3 }); paint(D('M1194 106 Q1196 94 1210 90 Q1224 94 1226 106 Z'), g, { lw: 1.6 }); paint(round(1190, 105, 40, 6, 2), g, { lw: 1.4 });
    paint(D('M1193 111 L1227 111 L1231 130 L1224 150 L1196 150 L1189 130 Z'), '#ffdf9a', { lw: 1.6 }); for (const [a, col] of [[1197, P.red], [1223, P.red], [1210, '#3f9189']]) paint(D(`M${a - 5} 131 L${a} 118 L${a + 5} 131 L${a} 144 Z`), col, { lw: 1.1 }); draw('M1203.5 111 L1202 150 M1216.5 111 L1218 150', '#94612f', 2);
    paint(round(1192, 149, 36, 7, 2), g, { lw: 1.4 }); paint(D('M1200 156 L1220 156 L1210 168 Z'), g, { lw: 1.4 }); paint(ring(1210, 170, 2.6), g, { lw: 1 });
  }],
  dates: [1408, 498, 70, 48, c => {
    for (const [x, y, r] of [[1431, 520, .5], [1443, 516, -.3], [1455, 520, .2], [1437, 512, .1], [1450, 511, -.5]]) { c.save(); c.translate(x, y); c.rotate(r); paint(ring(0, 0, 8, 5.4), '#6b3a2a', { lw: 1.2 }); draw('M-4 -2 Q0 -4 4 -2', '#c98a5a', 1.4, .8); c.restore(); }
    paint(D('M1419 520 Q1443 527 1467 520 Q1464 534 1452 537 L1434 537 Q1422 534 1419 520 Z'), '#3f9189', { lw: 1.6 }); draw('M1423 527 Q1443 533 1463 527', '#f1dfb4', 1.8, .9);
  }],
  rug: [536, 646, 318, 72, () => prayerRug((x, y) => { const v = y / 120, u = x / 300; return [(572 - 18 * v) * (1 - u) + (818 + 18 * v) * u, 652 + 56 * v]; })],
  rolled: [560, 588, 140, 68, () => { // standing by the wall, waiting for the next prayer
    paint(round(580, 604, 98, 42, 20), '#8c3f4c', { dir: 0 }); for (const x of [600, 612, 646, 658]) draw(`M${x} 605 Q${x + 5} 624 ${x} 645`, '#e3b45a', 3.4, .9); paint(star(629, 625, 10), '#f1dfb4', { lw: 1 }); paint(star(629, 625, 5), '#2f7a74', { lw: 0 });
    paint(ring(674, 625, 11, 20), '#a9505c'); draw('M674 610 Q682 625 674 639 Q667 630 671 620 Q675 616 677 625', '#e3b45a', 2.4, .9); for (let i = 0; i < 6; i++) draw(`M${577 - (i % 2)} ${611 + i * 6} L${568 + (i % 2) * 2} ${612 + i * 6}`, '#f3e4c2', 2.2, .95);
  }],
  portrait: [380, 160, 150, 180, c => { // the most important member of the family
    paint(round(388, 168, 134, 164, 6), P.gold); const [canvas, hole] = [round(404, 184, 102, 132, 3), round(406, 186, 98, 128)]; paint(canvas, '#8fa7a4');
    inside(hole, () => { paint(D('M410 330 Q414 278 455 274 Q496 278 500 330 Z'), '#8c3f4c'); paint(D('M424 282 L455 296 L486 282 L478 304 L455 294 L432 304 Z'), P.cream); c.translate(455, 254); c.scale(.74, .74); NK.catHead(c, NK.look.cat, 'bliss'); });
  }],
  mugshot: [380, 160, 150, 180, c => { // the same frame, after the first arrest
    paint(round(388, 168, 134, 164, 6), P.gold); const hole = round(406, 186, 98, 128); paint(hole, '#b9cbd0');
    inside(hole, () => { for (const y of [204, 224, 244, 264, 284]) draw(`M404 ${y} L506 ${y}`, '#6f8f9c', 3, .8); c.save(); c.translate(455, 252); c.scale(.74, .74); NK.catHead(c, NK.look.cat, 'panic'); c.restore(); paint(round(416, 286, 78, 24, 2), P.dark); words(c, 'NO KITTY', 455, 299, 15, '#fffaf0'); });
  }],
};
const LETTERED = ['boxFront', 'bowls', 'coat', 'mugshot'], OF_THE_CAT = ['portrait', 'mugshot'];
const kept = {};
// Paints a piece the first time it is asked for.
const drawn = id => { const [x, y, w, h, fn] = PIECES[id]; reseed(4711); return layer(x, y, w, h, fn); };
const piece = id => kept[id] ||= NK.pictured?.(id, () => drawn(id)) || drawn(id);
// Anything with writing on it is painted again once the lettering has loaded.
document.fonts?.load?.('400 20px "Lilita One"').then(() => LETTERED.forEach(id => { delete kept[id]; }), () => {});

// Four photos on the wall, of both cats.
PIECES.photos = [394, 78, 1222, 124, c => [[404, 96, 58, 50, -.04, '#9dbdb4'], [476, 88, 50, 60, .05, '#d9a4ae'], [932, 118, 62, 74, .03, '#e0c07a'], [1520, 118, 78, 60, -.05, '#a5b3d2']].forEach(([x, y, w, h, r, col], i) => {
  c.save(); c.translate(x + w / 2, y + h / 2); c.rotate(r); c.translate(-x - w / 2, -y - h / 2); paint(round(x, y, w, h, 3), P.woodL); const pane = round(x + 7, y + 7, w - 14, h - 14); paint(pane, col);
  inside(pane, () => { c.translate(x + w / 2, y + h - 20); c.scale(.36, .36); NK.catHead(c, i % 2 ? 'cuddlez' : 'snax', i % 2 ? 'smug' : 'bliss'); }); c.restore();
})];

NK.drawRoom = c => { put(c, piece('room')); put(c, piece('photos')); put(c, piece('panel')); };
// A change of cat means a new portrait. Pictures that have just loaded take the place of drawn pieces.
NK.repaint = (ids = OF_THE_CAT) => ids.forEach(id => { delete kept[id]; });
// Draws one piece, nudged by dx, dy.
NK.piece = (c, id, dx, dy) => put(c, piece(id), dx, dy);
NK.picture = piece;
// Curtains from closed (0) to open (1). sway: how far the hems swing.
NK.drawCurtains = (c, open, sway = 0) => {
  for (const s of [-1, 1]) {
    const edge = s < 0 ? 562 : 930, L = piece(open < 1 ? 'drape' : s < 0 ? 'curtainL' : 'curtainR');
    c.save(); c.translate(edge, 92); c.transform(1, 0, sway / 340, 1, 0, 0);
    if (open < 1) { c.scale(-s * (1 - .55 * open), 1); c.translate(-562, -92); } else c.translate(-edge, -92);
    put(c, L); c.restore();
  }
};
// The string of moons and stars above the sofa. on: 0 to 1.
NK.drawBulbs = (c, on, t, calm) => {
  for (let i = 0; i <= 14; i++) {
    if (i === 7) continue; // the lantern hangs here
    const u = i / 14, x = 910 + u * 600, y = 67 + Math.sin((u * 2 % 1 || (u === 1 ? 1 : 0)) * Math.PI) * 29, k = calm ? 1 : .7 + .3 * Math.sin(t * 2 + i * 2.1);
    if (on > 0) { c.save(); c.globalCompositeOperation = 'screen'; const g = c.createRadialGradient(x, y + 6, 0, x, y + 6, 34), col = ['#ffb14d', '#ff7a8a', '#7fd0ff'][i % 3]; g.addColorStop(0, fade(col, .5 * k * on)); g.addColorStop(1, fade(col, 0)); c.fillStyle = g; c.fillRect(x - 34, y - 28, 68, 68); c.restore(); }
    c.fillStyle = mix('#d8c48a', '#fff3d0', Math.round(on * 10) / 10); c.beginPath();
    if (i % 2) for (let j = 0; j < 10; j++) { const a = j * Math.PI / 5 - Math.PI / 2, r = j % 2 ? 3.6 : 8.5; c.lineTo(x + Math.cos(a) * r, y + 7 + Math.sin(a) * r); } else { c.arc(x, y + 7, 8, .9, 5.4); c.arc(x + 3.6, y + 5.6, 6.2, 5.2, 1, true); }
    c.closePath(); c.fill(); c.strokeStyle = 'rgba(90,60,70,.55)'; c.lineWidth = 1.2; c.stroke();
  }
};
}
