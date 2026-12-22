// What chapter 3 adds to the living room: a chicken, its defences and what is in the cupboard.
{
const NK = globalThis.NK;
const { INK, C, path, box, oval, poly, limb, text } = NK.pen;
const STRING = '#e8cfa0';

const cord = (c, pts) => { for (const [w, col] of [[6.5, INK], [3, STRING]]) { c.beginPath(); pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.strokeStyle = col; c.lineWidth = w; c.lineCap = c.lineJoin = 'round'; c.stroke(); } };
const chicken = (c, x, y, k = 1) => { c.save(); c.translate(x, y); c.scale(k, k); for (const d of [-1, 1]) { limb(c, [[d * 30, -14], [d * 48, -26]], 6, C.cream); oval(c, d * 26, -14, 15, 11, '#a9602c', 4, d * -.4); } oval(c, 0, -20, 32, 21, C.roast, 4.5); path(c, q => { q.moveTo(-14, -31); q.quadraticCurveTo(-4, -37, 8, -34); }, null, 3); c.restore(); };
const lid = (c, x, y) => { path(c, q => { q.moveTo(x - 58, y); q.quadraticCurveTo(x - 56, y - 66, x, y - 66); q.quadraticCurveTo(x + 56, y - 66, x + 58, y); q.closePath(); }, C.metal); path(c, q => { q.moveTo(x - 42, y - 14); q.quadraticCurveTo(x - 40, y - 44, x - 18, y - 52); }, null, 0); c.strokeStyle = C.paper; c.lineWidth = 6; c.lineCap = 'round'; c.stroke(); oval(c, x, y - 72, 8, 8, C.gold, 4); };

NK.WEATHER[3] = () => ({ hour: 18.35, lamp: .6 }); // the sun is going down behind the mountains
NK.LAYERS[3] = (c, s, t, calm) => {
  const f = s.flags, T = calm ? 0 : t, X = 1440, name = s.name.toUpperCase();
  return {
    props() {
      // what is left of the scratching post
      if (f.stringTaken) { box(c, 2086, 442, 36, 182, 6, C.woodLight, 5); for (const y of [470, 520, 566]) path(c, q => { q.moveTo(2090, y); q.lineTo(2100, y - 3); }, null, 3); }
      // lost things in the dark under the sofa
      if (!f.mouseOut) { oval(c, 1010, 640, 17, 9, C.grey, 3.5); oval(c, 1000, 632, 6, 6, C.pink, 3); path(c, q => { q.moveTo(1026, 642); q.quadraticCurveTo(1044, 640, 1046, 650); }, null, 3); oval(c, 1062, 642, 7, 5, '#ff8a3c', 3); box(c, 1082, 636, 34, 8, 2, C.blue, 3); }
      // dinner
      oval(c, X, 531, 72, 9, C.paper, 4.5);
      if (!f.fed) chicken(c, X, 530); else for (const d of [-14, 6, 20]) oval(c, X + d, 528, 3, 2, C.roast, 0);
      const up = f.floating ? 74 : 0, bob = f.floating && !calm ? Math.sin(t * 1.8) * 3 : 0;
      if (f.lidTied) {
        const Y = 527 - up + bob, tub = 398 + up - bob; cord(c, [[X, Y - 74], [X, 226], [1332, 226], [1332, tub]]); cord(c, [[1306, tub + 30], [1332, tub], [1358, tub + 30]]);
        if (f.load.book) box(c, 1312, tub + 12, 26, 26, 3, C.blue, 3.5); if (f.load.lemon) oval(c, 1346, tub + 26, 9, 7, C.gold, 3); if (f.load.shoe) box(c, 1334, tub + 14, 20, 20, 4, C.red, 3);
        poly(c, [[1300, tub + 30], [1364, tub + 30], [1356, tub + 56], [1308, tub + 56]], '#b98046', 4); path(c, q => { q.moveTo(1304, tub + 42); q.lineTo(1360, tub + 42); }, null, 3);
        lid(c, X, Y);
      } else lid(c, X, 527);
      if (!f.fed && !calm) for (const k of [-26, 4, 30]) { const o = (T * 14 + k * 3) % 40; c.globalAlpha = .8 - o / 50; path(c, q => { const y = (f.floating ? 480 : 440) - o; q.moveTo(X + 74 + k * .6, y); q.quadraticCurveTo(X + 84 + k * .6, y - 10, X + 74 + k * .6, y - 20); }, null, 3); c.globalAlpha = 1; }
      // the napkin, and what was under it all along
      if (s.plateShown || s.halfBack) { oval(c, 1690, 526, 40, 7, C.paper, 4); chicken(c, 1682, 525, .55); limb(c, [[1718, 524], [1718, 476]], 3, C.wood); const w = 14 + name.length * 9.5; poly(c, [[1718, 468], [1718 + w, 468], [1710 + w, 482], [1718 + w, 496], [1718, 496]], C.pink, 3.5); text(c, name, 1715 + w / 2, 483, 13); } // a little flag, as long as the name
      else if (!f.fed) { path(c, q => { q.moveTo(1654, 530); q.quadraticCurveTo(1666, 494, 1690, 492); q.quadraticCurveTo(1716, 494, 1726, 530); q.closePath(); }, C.cream, 4); path(c, q => { q.moveTo(1690, 494); q.lineTo(1685, 508); }, null, 3); text(c, name, 1690, 519, 12, '#b33c42'); }
      // the cupboard, open at last
      if (s.opened) {
        box(c, 1652, 540, 306, 74, 4, '#ffe9a8', 5); for (let r = 0; r < 2; r++) for (let i = 0; i < 9; i++) { const x = 1664 + i * 32, y = 546 + r * 33; box(c, x, y, 27, 30, 4, C.metal, 3); c.fillStyle = i % 2 ? '#35b8ac' : C.red; c.fillRect(x + 1.5, y + 8, 24, 13); poly(c, [[x + 7, y + 14], [x + 16, y + 10], [x + 16, y + 18]], C.paper, 0); }
      }
      if (f.charmed && !f.turned) { c.save(); c.translate(1070, 508); NK.sprayBottle(c); c.restore(); }
    },
    glow() { // the light of eighteen tins
      if (!s.opened) return;
      const g = c.createRadialGradient(1805, 580, 40, 1805, 580, 460); g.addColorStop(0, '#ffe9a8'); g.addColorStop(1, '#ffe9a800'); c.save(); c.globalCompositeOperation = 'screen'; c.fillStyle = g; c.globalAlpha = .3; c.fillRect(1652, 540, 306, 74);
      for (let i = 0; i < 5; i++) { const a = -Math.PI / 2 + (i - 2) * .42 + (calm ? 0 : Math.sin(t * .5) * .05); c.beginPath(); c.moveTo(1805, 580); c.lineTo(1805 + Math.cos(a - .1) * 460, 580 + Math.sin(a - .1) * 460); c.lineTo(1805 + Math.cos(a + .1) * 460, 580 + Math.sin(a + .1) * 460); c.fill(); } c.restore();
    },
    lap() { if (f.gifted && !f.fed) { oval(c, 1176, 532, 15, 9, C.grey, 3.5); oval(c, 1168, 523, 6, 6, C.pink, 3); } },
    over() {
      if (s.soaked > 0 && !calm) { // psst
        const k = 1 - s.soaked / .9, x0 = 1215 + (s.spray || 1) * 114, y0 = 432;
        for (let i = 0; i < 14; i++) {
          const a = (i % 7 - 3) * .1, d = (k * 1.5 - (i % 3) * .12) * 260; if (d < 0) continue;
          c.globalAlpha = Math.max(0, 1 - k); const out = i * .449, far = 22 + k * 80, x = s.spray ? x0 + s.spray * Math.cos(a) * d : 1228 + Math.cos(out) * far, y = s.spray ? y0 + Math.sin(a) * d + k * k * 60 : 390 + Math.sin(out) * far + k * k * 40; oval(c, x, y, 5, 5, '#9be3f5', 2.5); c.globalAlpha = 1;
        }
      }
      if (s.crowned) { const { x, y, dir, settled, vx } = s.cat, [a, b] = settled === 'lap' ? [38, 100] : Math.abs(vx) > 20 ? [50, 134] : [0, 144]; c.save(); c.translate(x + a * dir, y - b); c.rotate(-.06 * dir); poly(c, [[-24, 8], [-28, -20], [-12, -6], [0, -28], [12, -6], [28, -20], [24, 8]], C.gold, 4); for (const [a, b] of [[-28, -22], [0, -30], [28, -22]]) oval(c, a, b, 4, 4, '#ff5b7a', 3); c.restore(); }
    },
  };
};
}
