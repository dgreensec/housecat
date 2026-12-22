// What chapter 2 adds to the living room: night, moonlight and everything the cat rearranges.
{
const NK = globalThis.NK;
const { INK, C, path, box, oval, poly, limb, text } = NK.pen;
const { SONG, SHOES } = NK.CHAPTERS.find(k => k.id === 2).puzzle;

const kibble = (c, x, y, n = 5) => { for (let i = 0; i < n; i++) oval(c, x + (i - (n - 1) / 2) * 9, y - (i % 2) * 5, 5.5, 4.5, C.wood, 3); };
const glow = (c, pts, w) => { for (const [lw, a] of [[w * 2.4, .16], [w, .34]]) { c.beginPath(); pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.globalAlpha = a; c.strokeStyle = '#fff4cf'; c.lineWidth = lw; c.lineJoin = c.lineCap = 'round'; c.stroke(); } c.globalAlpha = 1; };

NK.LAYERS[2] = (c, s, t, calm) => {
  const f = s.flags, T = calm ? 0 : t, n = s.night;
  return {
    window() { // the wires, and who is asleep on them
      c.save(); c.beginPath(); c.rect(626, 126, 238, 268); c.clip();
      const y = k => 372 - k * 23, w = [1, 2, 3, 4, 5];
      for (const k of w) path(c, q => { q.moveTo(626, y(k)); q.quadraticCurveTo(745, y(k) + 5, 864, y(k)); }, null, 3);
      let i = 0;
      const next = () => 646 + i++ * 28;
      SONG.forEach((k, j) => {
        if (j === SHOES.after) { const x = next(), Y = y(SHOES.wire) + 3; for (const d of [-6, 5]) { path(c, q => { q.moveTo(x, Y); q.lineTo(x + d, Y + 9); }, null, 2); box(c, x + d - 5, Y + 9, 11, 7, 3, '#6cc7e0', 2.5); } }
        const x = next(), puff = calm ? 0 : Math.sin(t * 1.6 + j) * .8, Y = y(k) - 7 + 3;
        poly(c, [[x + 7, Y - 1], [x + 15, Y - 5], [x + 14, Y + 3]], C.sweaterDark, 2.5); oval(c, x, Y, 9, 7.5 + puff, C.sweater, 2.5); poly(c, [[x - 8, Y - 2], [x - 14, Y], [x - 8, Y + 2]], '#ffd35c', 2);
      });
      c.restore();
    },
    props() {
      if (s.curtain < 1) { // closed curtains, sliding apart as the cat swings
        for (const d of [-1, 1]) {
          const x = 745 + d * 190, i = 745 + d * (-3 + 118 * s.curtain), sway = s.sliding && !calm ? Math.sin(t * 14) * 8 : 0;
          path(c, q => { q.moveTo(x, 100); q.lineTo(i, 100); q.quadraticCurveTo(i + sway, 280, i + d * 30 * s.curtain + sway, 446); q.lineTo(x, 446); q.closePath(); }, '#c9a24f');
          for (let k = 1; k < 4; k++) { const X = x + (i - x) * k / 4; path(c, q => { q.moveTo(X, 112); q.quadraticCurveTo(X + sway, 280, X + sway, 432); }, null, 3); }
        }
      } else if (!f.lit) { poly(c, [[650, 396], [840, 396], [930, 652], [700, 652]], '#fff4cf26', 0); oval(c, 815, 648, 112, 11, '#fff4cf66', 0); }
      // the chart
      c.save(); c.translate(300, 262); c.rotate(-.03); box(c, -54, -70, 108, 140, 3, C.cream, 4); box(c, -14, -78, 28, 14, 2, '#ff9aa8', 3); c.fillStyle = '#e4556d'; c.fillRect(-40, -52, 80, 8);
      for (let r = 0; r < 5; r++) { c.fillStyle = INK; c.fillRect(-44, -32 + r * 19, 30, 4); for (let k = 0; k < (r === 4 ? 0 : 6); k++) path(c, q => { const x = -6 + k * 9, y = -30 + r * 19; q.moveTo(x, y); q.lineTo(x + 2, y + 3); q.lineTo(x + 6, y - 4); }, null, 2.2); } c.restore();
      // the bowls, lit by nothing in particular
      path(c, k => { k.moveTo(96, 612); k.lineTo(162, 612); k.lineTo(152, 638); k.lineTo(106, 638); k.closePath(); }, '#bfe4ea', 4); oval(c, 129, 612, 32, 7, f.scooped && !s.filled ? '#8fb9c4' : C.woodDark, 4);
      if (!f.scooped || s.filled) kibble(c, 129, 609, 6);
      if (f.hid === 'box') kibble(c, 330, 640, 4); if (f.hid === 'plant') kibble(c, 500, 559, 5);
      // slippers with faces
      for (const x of [1020, 1078]) { path(c, k => { k.moveTo(x - 24, 648); k.quadraticCurveTo(x - 30, 616, x, 618); k.quadraticCurveTo(x + 30, 624, x + 30, 648); k.closePath(); }, '#b9b2c9', 4); poly(c, [[x - 18, 622], [x - 20, 606], [x - 6, 618]], '#b9b2c9', 3.5); poly(c, [[x + 2, 618], [x + 12, 606], [x + 16, 622]], '#b9b2c9', 3.5); for (const d of [-9, 7]) path(c, q => q.arc(x + d, 630, 4, .3, Math.PI - .3), null, 2.5); }
      if (f.hid === 'slippers') kibble(c, 1048, 616, 3);
      // alarm clock
      box(c, 1074, 254, 90, 52, 12, '#57456f'); box(c, 1083, 262, 72, 34, 5, '#1b1029', 3); text(c, `${Math.floor((s.night ? f.time : s.clock) / 60)}:${String((s.night ? f.time : s.clock) % 60).padStart(2, '0')}`, 1119, 280, 25, f.clockSet ? '#8ff0a4' : '#ff6b6b', '"Lilita One"'); for (const x of [1090, 1148]) oval(c, x, 308, 6, 3, INK, 0);
      // five glasses
      f.levels.forEach((l, i) => { const x = 1364 + i * 37, y = 535, w = 13, top = y - 4 - l * 9; poly(c, [[x - w + 1, top], [x + w - 1, top], [x + 10, y - 3], [x - 10, y - 3]], '#6cc7e0', 0); poly(c, [[x - w - 1, y - 58], [x + w + 1, y - 58], [x + 10, y - 2], [x - 10, y - 2]], '#d9f3f733', 4); });
      // the gym bag, unloved
      box(c, 1378, 588, 134, 56, 20, '#4b7be0'); path(c, q => { q.moveTo(1410, 590); q.quadraticCurveTo(1445, 556, 1480, 590); }, null, 6); c.fillStyle = C.cream; c.fillRect(1382, 612, 126, 7); text(c, 'NEW ME', 1445, 632, 15, '#fff', '"Lilita One"'); box(c, 1492, 574, 20, 26, 3, C.cream, 3); text(c, '$', 1502, 588, 14);
      if (f.hid === 'gym') kibble(c, 1424, 589, 3);
      // the humming box
      box(c, 1980, 606, 62, 34, 6, '#57456f'); oval(c, 1994, 624, 4, 4, '#ff5b5b', 0); c.fillStyle = '#8fe0ea'; c.fillRect(2006, 620, 26, 7);
      for (const k of [0, 14, 28]) { const o = calm ? 5 : (T * 12 + k) % 16; path(c, q => { q.moveTo(1997 + k, 598 - o); q.quadraticCurveTo(2003 + k, 592 - o, 1997 + k, 586 - o); }, null, 2.5); }
      if (f.jarWarm) jar(c, 2011, 604, !f.spoonTaken, true); if (f.sockTaken && !f.jarTaken) { c.save(); c.translate(1212, 634); c.rotate(1.35); jar(c, 0, 22, true); c.restore(); }
      if (f.spoonPlaced) { c.save(); c.translate(1720, 300); c.rotate(.3); path(c, q => { q.moveTo(0, 0); q.lineTo(0, -34); }, null, 9); limb(c, [[0, 0], [0, -34]], 2, '#dfe6f5'); oval(c, 0, -46, 11, 15, '#dfe6f5', 4); oval(c, -3, -50, 3, 5, '#fff', 0); c.restore(); }
      if (f.curtainsOpen && f.spoonPlaced && !f.lit) glow(c, [[790, 330], [1420, 480], [1720, 254]], 9);
      if (f.lit && n) glow(c, [[790, 330], [1420, 480], [1720, 254], [1560, 420], [1010, 470]], 12);
    },
    lap() {
      if (!n || n.awake) return;
      if (n.jar) { c.save(); c.translate(1085, 500); c.rotate(-.25); jar(c, 0, 20, true); c.restore(); limb(c, [[1050, 524], [1070, 500], [1104, 506]], 21, C.sweater); oval(c, 1106, 506, 12, 12, C.skin); }
      if (f.lit) { c.globalAlpha = calm ? .18 : .18 + Math.sin(t * 2) * .04; oval(c, 1000, 468, 74, 66, '#fff4cf', 0); c.globalAlpha = 1; }
    },
  };
};

function jar(c, x, y, spoon, soft) {
  c.save(); c.translate(x, y);
  if (spoon) { c.save(); c.rotate(soft ? .5 : .2); path(c, q => { q.moveTo(6, -36); q.lineTo(10, -66); }, null, 9); limb(c, [[6, -36], [10, -66]], 2, '#dfe6f5'); c.restore(); }
  box(c, -17, -40, 34, 40, 7, '#c98a4b', 4); box(c, -17, -30, 34, 16, 0, C.cream, 3); oval(c, 0, -22, 5, 5, '#c98a4b', 0); c.restore();
}
}
