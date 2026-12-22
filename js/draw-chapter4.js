// What chapter 4 adds to the living room: the sunset, the lantern, the table on the floor and the cat
// outside. Also the prayer rugs, which any chapter can roll out.
{
const NK = globalThis.NK;
const { INK, C, path, box, oval, poly, limb, text } = NK.pen;
const { RUG } = NK;
const { TABLE } = NK.CHAPTERS.find(k => k.id === 4).puzzle;
const GLASS = { red: '#e4556d', blue: '#4b7be0', green: '#3fa85c', gold: '#ffd35c', purple: '#8d5bd1' };
const GOLD = '#f2c14e', TEAL = '#1f7f86';

const star = (c, x, y, r, fill, lw = 0, turn = 0) => poly(c, Array.from({ length: 16 }, (_, i) => { const a = i * Math.PI / 8 + turn, k = i % 2 ? r * .72 : r; return [x + Math.cos(a) * k, y + Math.sin(a) * k]; }), fill, lw);

// ---------- the rugs ----------
// Lying flat, with the arch at the right-hand end.
function flat(c, x1, x2, main) {
  const { y1, y2 } = RUG, lean = 16, at = (u, v) => [x1 + lean * (1 - v) + (x2 - x1 - lean) * u, y1 + (y2 - y1) * v];
  for (let i = 0; i <= 9; i++) for (const u of [-.022, 1.022]) { const [x, y] = at(u, .05 + i * .1), [a, b] = at(u < 0 ? .01 : .99, .05 + i * .1); path(c, q => { q.moveTo(a, b); q.lineTo(x, y); }, null, 3); }
  poly(c, [at(0, 0), at(1, 0), at(1, 1), at(0, 1)], main, 4.5); poly(c, [at(.05, .13), at(.95, .13), at(.95, .87), at(.05, .87)], GOLD, 3); poly(c, [at(.075, .2), at(.925, .2), at(.925, .8), at(.075, .8)], '#7a2338', 0);
  path(c, q => { q.moveTo(...at(.12, .3)); q.lineTo(...at(.66, .3)); q.quadraticCurveTo(...at(.8, .3), ...at(.88, .5)); q.quadraticCurveTo(...at(.8, .7), ...at(.66, .7)); q.lineTo(...at(.12, .7)); q.closePath(); }, '#c8475a', 3);
  const [sx, sy] = at(.7, .5); c.save(); c.translate(sx, sy); c.scale(1, .42); star(c, 0, 0, 15, GOLD); c.restore();
}
function rolled(c) {
  oval(c, 632, 646, 60, 6, '#2a1c3d30', 0); box(c, 582, 606, 100, 36, 16, '#b23a4e', 4.5);
  for (const x of [606, 654]) { c.fillStyle = GOLD; c.fillRect(x, 609, 7, 30); }
  oval(c, 668, 624, 15, 17, '#c8475a', 4); path(c, q => { q.moveTo(676, 624); q.quadraticCurveTo(674, 612, 664, 616); q.quadraticCurveTo(656, 626, 668, 632); }, null, 3);
}
NK.drawRugs = (c, s) => { if (s.rug < 2) rolled(c); if (s.rug > 1) flat(c, 250, 532, '#2f6f73'); if (s.rug) flat(c, RUG.x1, RUG.x2, '#a5304a'); };

// ---------- chapter 4 ----------
const tint = (a, b, k) => { const p = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), [x, y] = [p(a), p(b)]; return `rgb(${x.map((v, i) => Math.round(v + (y[i] - v) * k)).join()})`; };
const glass = (c, x, y, col, k = 1) => { c.save(); c.translate(x, y); c.scale(k, k); path(c, q => { q.moveTo(-10, -30); q.quadraticCurveTo(-4, -18, -9, -8); q.quadraticCurveTo(-9, 0, 0, 0); q.quadraticCurveTo(9, 0, 9, -8); q.quadraticCurveTo(4, -18, 10, -30); q.closePath(); }, col, 3.5); path(c, q => { q.moveTo(-10, -30); q.lineTo(10, -30); }, null, 3); c.restore(); };
const date = (c, x, y) => oval(c, x, y, 5.5, 3.8, '#7d3f22', 2.5);
const tin = (c, x, y) => { box(c, x - 14, y - 20, 28, 20, 3, '#e8923a', 3.5); c.fillStyle = C.cream; c.fillRect(x - 12, y - 14, 24, 8); };

// The thin one. It has a tail, wrapped round to keep warm.
function stray(c, s, t, calm) {
  const eat = s.stray === 'eating', full = s.stray === 'full', bob = eat && !calm ? Math.sin(t * 11) * 2.5 : 0, fur = '#a7a0b5';
  c.save(); c.translate(802, 368);
  limb(c, [[14, -5], [36, -4], [38, -20]], 5, fur);
  path(c, q => { q.moveTo(-13, 0); q.quadraticCurveTo(-15, -30, 0, -38); q.quadraticCurveTo(17, -30, 17, 0); q.closePath(); }, fur, 4); for (const y of [-22, -14]) path(c, q => { q.moveTo(4, y); q.lineTo(13, y + 2); }, null, 2.5);
  c.translate(-4, (eat ? -14 : -46) + bob); if (eat) c.rotate(-.35);
  for (const d of [-1, 1]) poly(c, [[d * 15, -4], [d * 14, -23], [d * 3, -13]], fur, 3.5);
  oval(c, 0, 0, 17, 14, fur, 4);
  for (const d of [-6, 7]) { if (full || eat) path(c, q => q.arc(d, full ? 1 : -1, 4, full ? Math.PI + .3 : .3, full ? -.3 : Math.PI - .3), null, 2.6); else { oval(c, d, -1, 5, 6, '#fff6c9', 2.6); oval(c, d - .5, 0, 2, 3.6, INK, 0); } }
  path(c, q => { q.moveTo(-2, 6); q.quadraticCurveTo(1, 9, 4, 6); }, null, 2.4); c.restore();
  if (eat || full) { box(c, 768, 356, 24, 12, 3, '#cfd6e8', 3); c.fillStyle = '#35b8ac'; c.fillRect(770, 360, 20, 5); }
  if (s.strayPlate) { oval(c, 836, 367, 19, 4, '#fff', 3); oval(c, 836, 362, 10, 5, '#d9813b', 2.6); }
}

NK.LAYERS[4] = (c, s, t, calm) => {
  const f = s.flags, T = calm ? 0 : t, dusk = Math.max(0, Math.min(1, (.8 - s.sun) / .54)), late = Math.max(0, Math.min(1, (.26 - s.sun) / .6));
  return {
    window() {
      c.save(); c.beginPath(); c.rect(626, 126, 238, 268); c.clip();
      const g = c.createLinearGradient(0, 126, 0, 340);
      g.addColorStop(0, late ? tint('#e8788a', '#2c2a66', late) : tint('#8fc4e8', '#e8788a', dusk)); g.addColorStop(1, late ? tint('#ffb45c', '#8a5a9c', late) : tint('#ffe3a8', '#ffb45c', dusk)); c.fillStyle = g; c.fillRect(626, 126, 238, 268);
      const y = 340 - s.sun * 180; for (const [r, a] of [[60, .16], [42, .25]]) { c.globalAlpha = a * (1 - late); oval(c, 692, y, r, r, '#fff1b8', 0); c.globalAlpha = 1; } oval(c, 692, y, 26, 26, '#ffd35c', 0);
      if (late > .3) { c.globalAlpha = Math.min(1, (late - .3) / .4); for (const [x, q] of [[650, 152], [724, 180], [778, 146], [846, 212]]) star(c, x, q, 4, '#fff'); path(c, q => { q.arc(820, 178, 20, .6, 5.2); q.quadraticCurveTo(812, 180, 836.5, 189.3); q.closePath(); }, '#fff4cf', 0); c.globalAlpha = 1; }
      // mountains, a small mosque a long way off, and a cactus just behind the wall
      const far = tint('#a8759a', '#3c3270', late), near = tint('#7a4f7d', '#2a2356', late), sand = tint('#e0a878', '#4a3a70', late);
      poly(c, [[610, 400], [610, 322], [640, 304], [668, 322], [694, 312], [726, 334], [758, 306], [790, 330], [832, 296], [880, 336], [880, 400]], far, 0);
      c.fillStyle = near; c.fillRect(722, 334, 34, 22); oval(c, 739, 334, 13, 12, near, 0); c.fillRect(737.5, 316, 3, 8); c.fillRect(761, 306, 6, 50); oval(c, 764, 306, 4.5, 6, near, 0);
      if (late > .4) for (const x of [728, 739, 750]) { c.fillStyle = '#ffd98a'; c.fillRect(x - 2, 341, 4, 7); }
      path(c, q => { q.moveTo(610, 360); q.quadraticCurveTo(700, 340, 780, 354); q.quadraticCurveTo(830, 360, 880, 350); q.lineTo(880, 410); q.lineTo(610, 410); q.closePath(); }, sand, 0);
      const cactus = tint('#4f9a5f', '#2c4a5c', late); for (const [x, y, k] of [[655, 372, 1], [853, 372, .72]]) { c.save(); c.translate(x, y); c.scale(k, k); limb(c, [[0, 0], [0, -62]], 11, cactus); limb(c, [[0, -22], [-17, -24], [-17, -42]], 7, cactus); limb(c, [[0, -30], [16, -32], [16, -52]], 7, cactus); c.restore(); }
      box(c, 616, 368, 260, 40, 0, tint('#c99a7a', '#5a4470', late), 4); for (const x of [672, 730, 790, 846]) path(c, q => { q.moveTo(x, 370); q.lineTo(x, 394); }, null, 2.5);
      stray(c, s, t, calm); c.restore();
    },
    props() {
      if (f.windowOpen) box(c, 754, 330, 110, 66, 2, null, 4); else box(c, 737, 300, 16, 34, 5, '#ffd35c', 4);
      c.save(); c.translate(500, 306); c.rotate(.12); box(c, -20, -18, 42, 36, 2, '#fff', 3.5); c.fillStyle = '#8d95e6'; c.fillRect(-15, -13, 32, 21); for (const [x, col] of [[-9, '#e4556d'], [-1, '#3fa85c'], [7, '#ffd35c']]) oval(c, x, 2, 3, 4, col, 0); c.restore();
      // the star cupboard
      if (f.panelOpen) { box(c, 1040, 108, 110, 110, 6, '#3b2438', 5); if (!f.candleTaken) candle(c, 1095, 204, T); poly(c, [[1040, 108], [1022, 96], [1022, 232], [1040, 218]], C.woodLight, 4); }
      else { box(c, 1040, 108, 110, 110, 6, C.woodDark, 5); box(c, 1050, 118, 90, 90, 3, TEAL, 3.5); star(c, 1095, 163, 40, GOLD, 3.5); star(c, 1095, 163, 27, TEAL, 3, Math.PI / 8); star(c, 1095, 163, 12, GOLD, 3); for (const [x, q] of [[1060, 128], [1130, 128], [1060, 198], [1130, 198]]) star(c, x, q, 9, GOLD, 2.5); }
      // the lantern, and the stars it throws
      const lit = f.lanternLit, sway = calm ? 0 : Math.sin(t * .9) * .025;
      if (lit) for (const [x, y, r] of [[1070, 40, 9], [1130, 62, 7], [1290, 44, 10], [1350, 80, 7], [1180, 26, 7], [1240, 22, 8], [985, 74, 8], [1420, 36, 8], [900, 40, 7], [1500, 90, 7]]) { c.globalAlpha = .55 + .25 * Math.sin(T * 1.3 + x); star(c, x, y, r, '#ffe9a8'); c.globalAlpha = 1; }
      c.save(); c.translate(1210, 0); c.rotate(sway); path(c, q => { q.moveTo(0, 0); q.lineTo(0, 66); }, null, 4);
      if (lit) { c.globalAlpha = .28; oval(c, 0, 118, 86, 80, '#ffd98a', 0); c.globalAlpha = 1; }
      path(c, q => { q.moveTo(-14, 84); q.quadraticCurveTo(0, 58, 14, 84); q.closePath(); }, GOLD, 4); oval(c, 0, 66, 5, 5, GOLD, 3);
      const pane = (pts, on, off) => poly(c, pts, lit ? on : off, 3.5);
      pane([[-24, 90], [-8, 90], [-8, 142], [-16, 142]], '#ff7d8f', '#8c4a5d'); pane([[-8, 90], [8, 90], [8, 142], [-8, 142]], '#ffe08a', '#8f7a4c'); pane([[8, 90], [24, 90], [16, 142], [8, 142]], '#5fd6c8', '#3f7477');
      box(c, -27, 82, 54, 10, 3, GOLD, 3.5); box(c, -19, 140, 38, 9, 3, GOLD, 3.5); star(c, 0, 116, 7, lit ? '#fff' : '#b39a62'); path(c, q => { q.moveTo(0, 150); q.lineTo(0, 158); }, null, 4); c.restore();
      if (!s.allDone()) { c.save(); c.translate(985, 540); c.rotate(-.06); box(c, -26, -8, 52, 11, 5, INK, 3); c.fillStyle = Math.sin(T * 5) > .4 ? '#fff' : '#8fe0ea'; c.fillRect(-20, -7, 40, 4); c.restore(); }
      if (!f.tinOut) tin(c, 1012, 648);
      // the side table: a spoon, dates and something under a cloth
      if (!f.spoonTaken) { limb(c, [[1348, 528], [1378, 492]], 5, C.woodLight); c.save(); c.translate(1384, 485); c.rotate(.7); oval(c, 0, 0, 8, 12, C.woodLight, 4); c.restore(); }
      path(c, q => { q.moveTo(1410, 508); q.lineTo(1476, 508); q.quadraticCurveTo(1470, 535, 1443, 535); q.quadraticCurveTo(1416, 535, 1410, 508); }, '#4b7be0', 4); for (const [x, y] of [[1424, 503], [1436, 500], [1449, 503], [1461, 501], [1430, 495], [1443, 493], [1455, 495]]) date(c, x, y); if (!f.laid) { c.save(); c.translate(1470, 492); c.rotate(.2); box(c, -9, -13, 20, 22, 1, '#fff', 2.5); for (const y of [-6, 0]) path(c, q => { q.moveTo(-5, y); q.lineTo(6, y); }, null, 1.8); c.restore(); }
      oval(c, 1516, 531, 30, 6, '#fff', 4);
      if (s.feast) for (const x of [1500, 1516, 1532]) poly(c, [[x - 11, 529], [x + 11, 529], [x, 510]], '#e0a04a', 3.5); else { path(c, q => { q.moveTo(1488, 530); q.quadraticCurveTo(1492, 494, 1516, 490); q.quadraticCurveTo(1540, 494, 1544, 530); q.closePath(); }, C.cream, 4); for (const x of [1504, 1520, 1534]) star(c, x, 516, 4.5, C.sweater); }
      if (s.spots().some(p => p.id === 'pot')) { box(c, 1692, 474, 92, 56, 12, '#cfd6e8', 5); box(c, 1684, 468, 108, 12, 6, '#e9ecf5', 4); for (const x of [1680, 1796]) oval(c, x, 494, 8, 7, INK, 0); for (const k of [0, 24, 48]) { const o = (T * 14 + k) % 34; c.globalAlpha = .8 - o / 44; path(c, q => { q.moveTo(1716 + k, 458 - o); q.quadraticCurveTo(1726 + k, 448 - o, 1716 + k, 438 - o); }, null, 3); c.globalAlpha = 1; } }
      if (f.cupboardOpen) { box(c, 1652, 540, 306, 74, 4, '#3b2438', 5); for (let r = 0; r < 2; r++) for (let i = 0; i < 9; i++) { if (r && i > 2 && i < 7) continue; const x = 1664 + i * 32, y = 546 + r * 33; box(c, x, y, 27, 30, 4, '#cfd6e8', 3); c.fillStyle = i % 2 ? '#35b8ac' : '#e4556d'; c.fillRect(x + 1.5, y + 8, 24, 13); } if (!f.glassesTaken) Object.values(GLASS).forEach((col, i) => glass(c, 1772 + i * 25, 610, col, .85)); }
      // tonight's table
      poly(c, [[1206, 653], [1594, 653], [1624, 710], [1176, 710]], '#f6ead2', 4.5); poly(c, [[1218, 659], [1582, 659], [1606, 704], [1194, 704]], TEAL, 0); poly(c, [[1226, 663], [1574, 663], [1594, 700], [1206, 700]], '#f6ead2', 0);
      for (let i = 0; i < 5; i++) {
        const x = 1246 + i * 77, y = 684; oval(c, x, y, 25, 8.5, '#fff', 3.5);
        if (f.laid) { const n = +f.table.dates[i], left = s.eating && i < 2 ? n - 1 : n; for (let k = 0; k < left; k++) date(c, x - 12 + (k % 4) * 8, y - 1 - Math.floor(k / 4) * 6); glass(c, x + 32, y + 3, GLASS[f.table.glass[i]], .9); } else if (f.glassesOut) glass(c, x + 32, y + 3, Object.values(GLASS)[(i * 2 + 1) % 5], .9);
      }
      if (s.feast) for (const [x, col] of [[1284, '#f0b45c'], [1440, '#d9813b'], [1540, '#59b86e']]) { path(c, q => { q.moveTo(x - 24, 664); q.lineTo(x + 24, 664); q.quadraticCurveTo(x + 18, 682, x, 682); q.quadraticCurveTo(x - 18, 682, x - 24, 664); }, '#fff', 3.5); oval(c, x, 664, 23, 6, col, 3); if (!calm) { const o = (T * 12 + x) % 24; c.globalAlpha = .7 - o / 36; path(c, q => { q.moveTo(x, 652 - o); q.quadraticCurveTo(x + 8, 645 - o, x, 638 - o); }, null, 3); c.globalAlpha = 1; } }
      if (s.plate) { oval(c, 1184, 645, 27, 7, '#fff', 4); oval(c, 1184, 639, 15, 7, '#d9813b', 3.5); }
      if (s.doorOpen) box(c, 48, 204, 148, 410, 4, '#fff2c9', 5);
    },
    lap() { if (s.eating) for (const o of [s.owner, s.mate]) if (o) { const k = NK.looks(o.who); limb(c, [[o.x + 40, 470], [o.x + 26, 424]], 20, k.sleeve); oval(c, o.x + 24, 418, 12, 12, k.skin, 4); date(c, o.x + 20, 406); } },
    over() { // the light goes gold, then blue
      c.fillStyle = late ? '#1b1450' : '#ff9a3c'; c.globalAlpha = late ? .12 + late * .2 : dusk * .12; c.fillRect(0, 0, NK.W, NK.H); c.globalAlpha = 1;
      if (late && f.lanternLit) for (const [r, a] of [[430, .07], [280, .09], [150, .12]]) { c.globalAlpha = a * late; oval(c, 1210, 160, r, r, '#ffd98a', 0); c.globalAlpha = 1; }
    },
  };
};

function candle(c, x, y, t) { box(c, x - 14, y - 26, 28, 26, 5, C.cream, 4); const k = 1 + Math.sin(t * 7) * .08; c.save(); c.translate(x, y - 28); c.scale(k, k); path(c, q => { q.moveTo(0, -24); q.quadraticCurveTo(12, -8, 0, 0); q.quadraticCurveTo(-12, -8, 0, -24); }, '#ffb347', 3.5); c.restore(); }
}
