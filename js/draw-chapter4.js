// What chapter 4 adds to the living room: the sunset, the lantern, the table on the floor and the cat outside.
{
const NK = globalThis.NK;
const { INK, C, path, box, oval, poly, limb, text } = NK.pen, { mix } = NK.brush;
const GLASS = { red: '#c9524a', blue: '#3f6f9f', green: '#5f9460', gold: '#dda243', purple: '#7d6496' };
const GOLD = C.gold, TEAL = '#2f7a74';
const clamp = v => Math.max(0, Math.min(1, v));

const star = (c, x, y, r, fill, lw = 0, turn = 0) => poly(c, Array.from({ length: 16 }, (_, i) => { const a = i * Math.PI / 8 + turn, k = i % 2 ? r * .72 : r; return [x + Math.cos(a) * k, y + Math.sin(a) * k]; }), fill, lw);
const glow = (c, x, y, r, col, a) => { const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, col); g.addColorStop(1, `${col}00`); c.globalAlpha = a; c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); c.globalAlpha = 1; };
const glass = (c, x, y, col, k = 1) => { c.save(); c.translate(x, y); c.scale(k, k); path(c, q => { q.moveTo(-10, -30); q.quadraticCurveTo(-4, -18, -9, -8); q.quadraticCurveTo(-9, 0, 0, 0); q.quadraticCurveTo(9, 0, 9, -8); q.quadraticCurveTo(4, -18, 10, -30); q.closePath(); }, col, 3.5); path(c, q => { q.moveTo(-10, -30); q.lineTo(10, -30); }, null, 3); c.fillStyle = '#fffaf099'; c.fillRect(-6, -24, 2.5, 15); c.restore(); };
const date = (c, x, y) => { oval(c, x, y, 5.5, 3.8, '#6b3a2a', 2.5); c.fillStyle = '#c98a5a'; c.fillRect(x - 2.5, y - 2, 3.5, 1.3); };
const can = (c, x, y, col) => { box(c, x, y, 27, 30, 4, C.metal, 3); c.fillStyle = col; c.fillRect(x + 1.5, y + 8, 24, 13); poly(c, [[x + 7, y + 14], [x + 16, y + 10], [x + 16, y + 18]], C.paper, 0); };
const steam = (c, x, y, T, n = 1, gap = 24) => { for (let i = 0; i < n; i++) { const o = (T * 14 + i * gap) % 34; c.globalAlpha = .75 - o / 46; path(c, q => { const X = x + i * gap, Y = y - o; q.moveTo(X, Y); q.quadraticCurveTo(X + 10, Y - 10, X, Y - 20); }, null, 3, '#fff6e4'); c.globalAlpha = 1; } };
const candle = (c, x, y, T) => { box(c, x - 14, y - 26, 28, 26, 5, C.cream, 4); const k = 1 + Math.sin(T * 7) * .08; c.save(); c.translate(x, y - 28); c.scale(k, k); path(c, q => { q.moveTo(0, -24); q.quadraticCurveTo(12, -8, 0, 0); q.quadraticCurveTo(-12, -8, 0, -24); }, '#ffb347', 3.5); c.restore(); };

// Tonight's cloth, lying on the floor. Painted once, with the slow brush.
let spread = null;
const cloth = c => {
  spread ||= NK.slow.layer(1160, 640, 480, 80, () => {
    const { corners, paint, draw, inside, reseed } = NK.slow, edge = (a, b, x, y, v) => corners([a, x], [b, x], [b + v, y], [a - v, y]); reseed(44);
    const whole = edge(1206, 1594, 653, 710, 30); paint(whole, '#f3e4c2', { dir: .02 }); paint(edge(1218, 1582, 659, 704, 24), TEAL, { lw: 1.4, dir: .02 }); paint(edge(1229, 1571, 665, 698, 18), '#f6ead2', { lw: 1.4, dir: .02 });
    inside(whole, () => { for (let i = 0; i < 26; i++) { const u = (i + .5) / 26; for (const [y, x0, x1] of [[662, 1220, 1580], [701, 1198, 1602]]) { const x = x0 + (x1 - x0) * u; draw(`M${x - 5} ${y} L${x} ${y - 2.6} L${x + 5} ${y} L${x} ${y + 2.6} Z`, '#e3b45a', 1.8, .95); } } });
    for (let i = 0; i < 44; i++) { const u = i / 43; draw(`M${1206 + 388 * u} 653 L${1205.5 + 389 * u} 648`, '#f3e4c2', 1.8, .9); draw(`M${1176 + 448 * u} 710 L${1175 + 450 * u} 716`, '#f3e4c2', 2.2, .9); }
  });
  NK.slow.put(c, spread);
};

// The thin one, on the wall. It has a tail, wrapped round to keep warm.
function stray(c, s, t, calm) {
  const eat = s.stray === 'eating', full = s.stray === 'full', bob = eat && !calm ? Math.sin(t * 11) * 5 : 0;
  c.save(); c.translate(806, 370); c.scale(.33, .37);
  limb(c, [[30, -12], [104, 4], [112, -46]], 15, NK.COATS.stray.base); limb(c, [[108, -30], [113, -40], [112, -52]], 15, NK.COATS.stray.mark);
  c.scale(-1, 1); NK.cat(c, 'stray', { pose: eat ? 'crouch' : 'sit', mood: eat ? 'sleep' : full ? 'bliss' : 'calm', lx: .5, ly: .3, dy: eat ? 16 + bob : 0, tilt: eat ? .12 : 0, breath: calm ? 0 : Math.sin(t * 2) * .008, blink: !eat && !full && t % 5.2 < .13 });
  c.restore();
  if (eat || full) { box(c, 752, 358, 24, 13, 3, C.metal, 3); c.fillStyle = C.teal; c.fillRect(754, 362, 20, 5); }
  if (s.strayPlate) { oval(c, 846, 369, 19, 4, C.paper, 3); oval(c, 846, 364, 10, 5, C.roast, 2.6); }
}

// 1 is well above the mountains, .26 is sitting on them, 0 is gone.
const hourOf = sun => (sun > .26 ? 18.2 - (sun - .26) * 2.6 : sun > 0 ? 18.8 - sun * 2.3 : 18.8 - sun * 4.6);
NK.WEATHER[4] = s => { const late = clamp(-s.sun / .4), lit = s.flags.lanternLit; return { hour: hourOf(s.sun), sunAt: [694, 338 - s.sun * 170], crescent: true, lamp: late * (lit ? .35 : .8), lantern: lit ? .55 + .45 * late : 0 }; };
NK.LAYERS[4] = (c, s, t, calm) => {
  const f = s.flags, T = calm ? 0 : t, late = clamp(-s.sun / .4), dusk = clamp((.6 - s.sun) / .6);
  return {
    window() { // a low wall, and who is on it
      box(c, 612, 370, 266, 44, 0, mix(mix('#d9b48c', '#c98468', dusk), '#5a5488', late * .85), 4); for (const x of [672, 730, 790, 846]) path(c, q => { q.moveTo(x, 373); q.lineTo(x, 398); }, null, 2.5);
      stray(c, s, t, calm);
    },
    wall() {
      NK.piece(c, 'coat');
      c.save(); c.translate(503, 308); c.rotate(.12); box(c, -22, -20, 46, 40, 2, C.paper, 3.5); box(c, -17, -15, 36, 24, 0, '#8fa7a4', 0); oval(c, 14, -2, 5, 6, '#e9e2e4', 1.6); [[-12, GLASS.red], [-4, GLASS.green], [4, GOLD]].forEach(([x, col]) => box(c, x - 2.5, 0, 5, 8, 1, col, 1.4)); c.restore(); // last year's photo
      if (f.panelOpen) { box(c, 1044, 112, 102, 102, 4, '#3a2430', 5); if (!f.candleTaken) candle(c, 1095, 206, T); poly(c, [[1044, 110], [1020, 96], [1020, 234], [1044, 216]], C.woodLight, 4); poly(c, [[1039, 122], [1026, 114], [1026, 216], [1039, 206]], TEAL, 2.5); }
    },
    props() {
      NK.sash(c, f.windowOpen, T, 270); // high enough to see who is there
      if (!s.allDone()) { c.save(); c.translate(985, 540); c.rotate(-.06); box(c, -26, -8, 52, 11, 5, INK, 3); c.restore(); }
      if (!f.tinOut) { box(c, 998, 628, 28, 20, 3, '#d08a3f', 3.5); c.fillStyle = C.cream; c.fillRect(1000, 634, 24, 8); }
      // the side table: a spoon, dates and something under a cloth
      if (!f.spoonTaken) { limb(c, [[1348, 528], [1378, 492]], 6, C.woodLight); c.save(); c.translate(1384, 485); c.rotate(.7); oval(c, 0, 0, 9, 13, C.woodLight, 4); oval(c, 0, -1, 4.5, 8, C.wood, 0); c.restore(); }
      NK.piece(c, 'dates'); if (!f.laid) { c.save(); c.translate(1472, 496); c.rotate(.2); box(c, -10, -14, 22, 24, 1, C.paper, 2.5); for (const y of [-7, -1, 5]) path(c, q => { q.moveTo(-6, y); q.lineTo(8, y); }, null, 1.8); c.restore(); }
      oval(c, 1516, 531, 30, 6, C.paper, 4);
      if (s.feast) for (const x of [1500, 1516, 1532]) poly(c, [[x - 11, 529], [x + 11, 529], [x, 509]], '#d79a4c', 3.5);
      else { path(c, q => { q.moveTo(1486, 531); q.quadraticCurveTo(1491, 494, 1516, 489); q.quadraticCurveTo(1541, 494, 1546, 531); q.quadraticCurveTo(1516, 536, 1486, 531); }, C.cream, 4); for (const [x, y] of [[1503, 516], [1518, 507], [1532, 518]]) star(c, x, y, 5, C.red); }
      if (s.spots().some(p => p.id === 'pot')) { // the soup
        for (const x of [1684, 1792]) oval(c, x, 494, 9, 8, C.dark, 3); path(c, q => { q.moveTo(1692, 476); q.lineTo(1784, 476); q.lineTo(1782, 516); q.quadraticCurveTo(1778, 531, 1762, 531); q.lineTo(1714, 531); q.quadraticCurveTo(1698, 531, 1694, 516); q.closePath(); }, '#b9713f', 5); path(c, q => { q.moveTo(1702, 486); q.quadraticCurveTo(1700, 506, 1706, 520); }, null, 4, '#f0c290');
        oval(c, 1738, 475, 47, 8, '#d9a052', 4); for (const [x, y] of [[1722, 474], [1744, 477], [1758, 473]]) oval(c, x, y, 4, 2, C.leaf, 0); steam(c, 1716, 460, T, 3);
      }
      if (f.cupboardOpen) { // cans, and the five good glasses behind them
        box(c, 1652, 540, 306, 74, 4, '#4a2f38', 5);
        for (let r = 0; r < 2; r++) for (let i = 0; i < 9; i++) if (!(r && i > 2 && i < 7)) can(c, 1664 + i * 32, 546 + r * 33, i % 2 ? C.teal : C.red);
        if (!f.glassesTaken) Object.values(GLASS).forEach((col, i) => glass(c, 1772 + i * 25, 610, col, .85));
      }
      // tonight's table
      cloth(c);
      if (s.feast) for (const [x, col] of [[1362, '#e0a552'], [1440, C.roast], [1518, C.leaf]]) { path(c, q => { q.moveTo(x - 23, 651); q.lineTo(x + 23, 651); q.quadraticCurveTo(x + 17, 668, x, 668); q.quadraticCurveTo(x - 17, 668, x - 23, 651); }, '#8fb6b3', 3.5); oval(c, x, 651, 22, 5.5, col, 3); steam(c, x, 641, T + x); }
      for (let i = 0; i < 5; i++) {
        const x = 1246 + i * 77, y = 684; oval(c, x, y, 25, 8.5, C.paper, 3.5);
        if (f.laid) { const n = +f.table.dates[i], left = s.eating && i < 2 ? n - 1 : n; for (let k = 0; k < left; k++) date(c, x - 12 + (k % 4) * 8, y - 1 - Math.floor(k / 4) * 6); glass(c, x + 32, y + 3, GLASS[f.table.glass[i]], .9); }
        else if (f.glassesOut) glass(c, x + 32, y + 3, Object.values(GLASS)[(i * 2 + 1) % 5], .9);
      }
      if (s.plate) { oval(c, 1184, 645, 27, 7, C.paper, 4); oval(c, 1184, 639, 15, 7, C.roast, 3.5); }
    },
    glow() {
      if (!s.allDone()) { c.save(); c.translate(985, 540); c.rotate(-.06); c.fillStyle = Math.sin(T * 5) > .4 ? '#ffffff' : '#a9dce4'; c.fillRect(-20, -7, 40, 4); c.restore(); }
      c.save(); c.globalCompositeOperation = 'screen';
      if (f.panelOpen && !f.candleTaken) glow(c, 1095, 168, 74, '#ffb95c', .6);
      if (f.lanternLit) { // the stars it throws
        glow(c, 1210, 131, 60, '#ffd98a', .7);
        for (const [x, y, r] of [[1070, 40, 10], [1130, 74, 8], [1290, 44, 11], [1352, 92, 8], [1172, 28, 8], [1248, 24, 9], [985, 78, 9], [1424, 40, 9], [900, 44, 8], [1506, 60, 8], [1160, 236, 8], [1270, 268, 9], [1560, 150, 7], [1016, 262, 8]]) { glow(c, x, y, r * 2.6, '#ffce7a', .3); c.globalAlpha = (.45 + .4 * late) * (.8 + .2 * Math.sin(T * 1.3 + x)); star(c, x, y, r, '#ffe9a8'); c.globalAlpha = 1; }
      }
      c.restore();
    },
  };
};
}
