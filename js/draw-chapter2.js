// What chapter 2 adds to the living room: night, moonlight and everything the cat rearranges.
{
const NK = globalThis.NK;
const { INK, C, path, box, oval, poly, limb, text } = NK.pen;
const { CLOCK, SONG, SHOES } = NK.CHAPTERS.find(k => k.id === 2).puzzle;

const digits = n => `${Math.floor(n / 60)}:${String(n % 60).padStart(2, '0')}`;
const kibble = (c, x, y, n = 5) => { for (let i = 0; i < n; i++) oval(c, x + (i - (n - 1) / 2) * 9, y - (i % 2) * 5, 5.5, 4.5, C.wood, 3); };
// Moonlight, bouncing from one shiny thing to the next. It fades in where it leaves the window.
const beam = (c, pts) => {
  const [[x0, y0], [x1, y1]] = pts, g = c.createLinearGradient(x0, y0, x1, y1); g.addColorStop(0, '#fff4cf00'); g.addColorStop(.35, '#fff4cf'); c.save(); c.globalCompositeOperation = 'screen'; c.strokeStyle = g; c.lineJoin = c.lineCap = 'round';
  for (const [w, a] of [[46, .06], [30, .1], [17, .16], [7, .34]]) { c.beginPath(); pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.globalAlpha = a; c.lineWidth = w; c.stroke(); }
  c.restore();
};
const pool = (c, x, y, r, a) => { const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, '#fff4cf'); g.addColorStop(1, '#fff4cf00'); c.save(); c.globalCompositeOperation = 'screen'; c.globalAlpha = a; c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); c.restore(); };

NK.WEATHER[2] = s => ({ hour: s.dream ? 9 : s.night ? 23 : 6.95, open: s.curtain, lamp: s.night && !s.dream ? undefined : 0 }); // moonlight, once the curtains are open, and at last the dawn
NK.LAYERS[2] = (c, s, t, calm) => {
  const f = s.flags, T = calm ? 0 : t, n = s.night;
  return {
    window() { // the wires, and who is asleep on them. All five fit under the middle bar of the window.
      const y = k => 395 - k * 21, line = (pts, w, col) => { c.beginPath(); c.moveTo(...pts[0]); c.quadraticCurveTo(...pts[1], ...pts[2]); c.lineCap = 'round'; c.lineWidth = w; c.strokeStyle = col; c.stroke(); };
      for (const k of [1, 2, 3, 4, 5]) { const at = [[616, y(k)], [745, y(k) + 5], [874, y(k)]]; line(at, 4.5, '#15123a'); line(at, 1.8, '#a7a4d6'); }
      const places = [642, 669, 696, 722, 768, 794, 820, 845]; let i = 0;
      SONG.forEach((k, j) => {
        if (j === SHOES.after) { const x = places[i++], Y = y(SHOES.wire) + 3; for (const d of [-6, 5]) { line([[x, Y], [x + d / 2, Y + 5], [x + d, Y + 9]], 2, '#a7a4d6'); box(c, x + d - 5, Y + 8, 11, 7, 3, C.water, 2.5); } }
        const x = places[i++], puff = calm ? 0 : Math.sin(t * 1.6 + j) * .8, Y = y(k) - 5;
        poly(c, [[x + 7, Y - 1], [x + 15, Y - 5], [x + 14, Y + 3]], '#a94540', 2.5); oval(c, x, Y, 9, 7.5 + puff, '#e06a55', 2.5); oval(c, x - 3, Y + 2, 4.5, 4, '#f3d9b8', 0); poly(c, [[x - 8, Y - 2], [x - 14, Y], [x - 8, Y + 2]], C.gold, 2);
      });
    },
    wall() {
      // the chart, where the coats were
      c.save(); c.translate(300, 262); c.rotate(-.03); box(c, -54, -70, 108, 140, 3, C.cream, 4); box(c, -14, -78, 28, 14, 2, C.pink, 3); c.fillStyle = C.red; c.fillRect(-40, -52, 80, 8);
      for (let r = 0; r < 6; r++) { c.fillStyle = INK; c.fillRect(-44, -34 + r * 16, 30, 4); for (let k = 0; k < (r === 5 ? 0 : 6); k++) path(c, q => { const x = -6 + k * 9, y = -32 + r * 16; q.moveTo(x, y); q.lineTo(x + 2, y + 3); q.lineTo(x + 6, y - 4); }, null, 2.2); } c.restore();
    },
    props() {
      if (f.hid === 'box') kibble(c, 330, 640, 4); if (f.hid === 'plant') kibble(c, 500, 559, 5);
      // slippers with faces
      for (const x of [1020, 1078]) { path(c, k => { k.moveTo(x - 24, 648); k.quadraticCurveTo(x - 30, 616, x, 618); k.quadraticCurveTo(x + 30, 624, x + 30, 648); k.closePath(); }, C.grey, 4); poly(c, [[x - 18, 622], [x - 20, 606], [x - 6, 618]], C.grey, 3.5); poly(c, [[x + 2, 618], [x + 12, 606], [x + 16, 622]], C.grey, 3.5); for (const d of [-9, 7]) path(c, q => q.arc(x + d, 630, 4, .3, Math.PI - .3), null, 2.5); }
      if (f.hid === 'slippers') kibble(c, 1048, 616, 3);
      // alarm clock
      box(c, 1074, 254, 90, 52, 12, C.dark); box(c, 1083, 262, 72, 34, 5, '#1b1029', 3); for (const x of [1090, 1148]) oval(c, x, 308, 6, 3, INK, 0);
      // five glasses
      f.levels.forEach((l, i) => { const x = 1364 + i * 37, y = 535, w = 13, top = y - 4 - l * 9; poly(c, [[x - w + 1, top], [x + w - 1, top], [x + 10, y - 3], [x - 10, y - 3]], C.water, 0); poly(c, [[x - w - 1, y - 58], [x + w + 1, y - 58], [x + 10, y - 2], [x - 10, y - 2]], '#d9f3f733', 4); });
      // the gym bag, unloved
      box(c, 1378, 588, 134, 56, 20, C.blue); path(c, q => { q.moveTo(1410, 590); q.quadraticCurveTo(1445, 556, 1480, 590); }, null, 6); c.fillStyle = C.cream; c.fillRect(1382, 612, 126, 7); text(c, 'NEW ME', 1445, 632, 15, C.paper, '"Lilita One"'); box(c, 1492, 574, 20, 26, 3, C.cream, 3); text(c, '$', 1502, 588, 14);
      if (f.hid === 'gym') kibble(c, 1424, 589, 3);
      // the humming box
      box(c, 1974, 600, 74, 40, 6, C.dark); box(c, 1995, 608, 46, 23, 3, '#1d1424', 2.5);
      for (const k of [0, 14, 28]) { const o = calm ? 5 : (T * 12 + k) % 16; path(c, q => { q.moveTo(1997 + k, 594 - o); q.quadraticCurveTo(2003 + k, 588 - o, 1997 + k, 582 - o); }, null, 2.5); }
      if (f.jarWarm) jar(c, 2011, 599, !f.spoonTaken, true); if (f.sockTaken && !f.jarTaken) { c.save(); c.translate(1212, 634); c.rotate(1.35); jar(c, 0, 22, true); c.restore(); }
      if (f.spoonPlaced) { c.save(); c.translate(1720, 300); c.rotate(.3); path(c, q => { q.moveTo(0, 0); q.lineTo(0, -34); }, null, 9); limb(c, [[0, 0], [0, -34]], 2, C.metal); oval(c, 0, -46, 11, 15, C.metal, 4); oval(c, -3, -50, 3, 5, C.paper, 0); c.restore(); }
    },
    lap() {
      if (!n || n.awake) return;
      if (n.jar) { c.save(); c.translate(1092, 482); c.rotate(-.16); jar(c, 0, 20, true); c.restore(); const S = NK.COUPLE[NK.whoIs(s, s.owner)]; limb(c, [[1046, 526], [1072, 502], [1104, 500]], 19, S.skin); oval(c, 1108, 498, 12, 11, S.skin); }
    },
    glow() { // whatever shines in the dark
      text(c, digits(n ? f.time : s.clock), 1119, 280, 25, f.clockSet ? '#8ff0a4' : '#ff6b6b', '"Lilita One"'); oval(c, 1985, 620, 3, 3, '#ff5b5b', 0); text(c, digits(n ? CLOCK.goal : s.clock), 2018, 620.5, 18, '#8fe0ea', '"Lilita One"'); // the box is never wrong
      if (!n || n.awake) return;
      if (f.curtainsOpen && f.spoonPlaced) beam(c, [[700, 214], [1420, 486], [1720, 254], ...(f.lit ? [[1560, 420], [1010, 470]] : [])]);
      if (f.lit) pool(c, 1005, 468, 130, calm ? .5 : .5 + Math.sin(t * 2) * .06);
    },
  };
};

function jar(c, x, y, spoon, soft) {
  c.save(); c.translate(x, y);
  if (spoon) { c.save(); c.rotate(soft ? .5 : .2); path(c, q => { q.moveTo(6, -36); q.lineTo(10, -66); }, null, 9); limb(c, [[6, -36], [10, -66]], 2, C.metal); c.restore(); }
  box(c, -17, -40, 34, 40, 7, '#b98046', 4); box(c, -17, -30, 34, 16, 0, C.cream, 3); oval(c, 0, -22, 5, 5, '#b98046', 0); c.restore();
}
}
