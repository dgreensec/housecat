// The extra things on show in the point-and-click chapters, drawn in layers over the living room.
{
const NK = globalThis.NK ||= {};
const { INK, C, path, box, oval, poly, limb, bubble, headTop } = NK.pen;
const { FLOOR } = NK;

function phone(c, x, y) { c.save(); c.translate(x, y); c.rotate(-.12); box(c, -13, -40, 26, 42, 5, INK, 4); box(c, -9, -35, 18, 30, 2, '#bcd8cf', 0); c.restore(); }

// The latch, or one pane pushed up and the weather coming in.
const sash = NK.sash = (c, up, T, y = 324) => {
  if (!up) { box(c, 737, 300, 16, 34, 5, C.gold, 4); return; }
  c.fillStyle = '#dfe9f238'; c.fillRect(754, 268, 100, y - 262); box(c, 752, y, 104, 11, 3, C.trim, 3.5);
  if (y > 300) for (const k of [0, 1]) { const o = (T * .7 + k * .5) % 1, X = 764 + o * 14, Y = 348 + k * 17; c.beginPath(); c.moveTo(X, Y); c.bezierCurveTo(X + 24, Y - 12, X + 36, Y + 12, X + 62 - o * 6, Y); c.strokeStyle = '#f4f8ff'; c.lineWidth = 3; c.lineCap = 'round'; c.globalAlpha = .8 * Math.sin(o * Math.PI); c.stroke(); c.globalAlpha = 1; }
};

// Each chapter returns layers for drawScene to call in its own order: window, wall, props, lap, glow, over.
const LAYERS = NK.LAYERS ||= {};
NK.WEATHER[1] = () => ({ hour: 14, rain: 1, lamp: .8 }); // a grey, wet afternoon
LAYERS[1] = (c, s, t, calm) => {
  const f = s.flags, T = calm ? 0 : t, cat = s.cat;
  const hem = { x: 1196, y: 628 }, yarn = '#eab09a';
  const string = (to, slack) => { for (const [w, col] of [[7, INK], [3.5, yarn]]) { c.beginPath(); c.moveTo(hem.x, hem.y); c.quadraticCurveTo((hem.x + to.x) / 2, Math.min(660, Math.max(hem.y, to.y) + slack), to.x, to.y); c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'round'; c.stroke(); } };
  return {
    window() { // a branch, and somebody on it
      limb(c, [[872, 306], [800, 264], [766, 272]], 9, C.wood); for (const [x, y] of [[782, 262], [828, 268]]) path(c, q => { q.moveTo(x, y); q.quadraticCurveTo(x + 4, y - 14, x + 16, y - 18); q.quadraticCurveTo(x + 14, y - 4, x, y); }, C.leaf, 2.5);
      if (!s.birdIn && !(f.birdBeen && s.busy())) NK.bird(c, 804, 262 - (calm ? 0 : Math.abs(Math.sin(t * 2)) * 2), t, { calm });
    },
    props() {
      sash(c, f.windowOpen, T);
      if (f.crackerOut && (!f.birdBeen || s.birdIn)) box(c, 772, 388, 30, 9, 3, '#f0c983', 4);
      if (s.birdIn) NK.bird(c, 812, 397, t, { peck: s.pecking, calm });
      if (f.birdBeen && !f.featherTaken && !s.birdIn && !s.busy()) feather(c, 800, 392);
      // the album, spine out, with a paw on it
      box(c, 1048, 246, 26, 64, 3, C.violet, 4); oval(c, 1061, 274, 6, 5, C.cream, 0); for (const k of [-6, 0, 6]) oval(c, 1061 + k, 265 - (k ? 0 : 2), 2.4, 3, C.cream, 0);
      if (!f.phoneDown) phone(c, 1335, 200);
      if (f.cushionPlaced && !s.tucked) { const q = s.leap?.bounces && s.leap.trail.length && !calm ? Math.max(0, 1 - (s.leap.squash = (s.leap.squash || 0) + .08)) * .5 : 0; c.save(); c.translate(1040, 545); c.scale(1 + q * .4, 1 - q); box(c, -55, -30, 110, 30, 14, C.pink); for (const x of [-26, 0, 26]) oval(c, x, -15, 4, 4, C.red, 0); c.restore(); }
      // table: a mug with an eye kept on it, and a plate
      oval(c, 1490, 531, 40, 7, C.paper, 4); for (const [x, y] of [[1470, 522], [1486, 520], [1503, 522], ...(f.crackerTaken ? [] : [[1490, 511]])]) box(c, x - 11, y - 4, 24, 8, 3, '#f0c983', 3.5);
      if (!f.teaGone) mug(c, 1372, 535, 0, T);
      else if (s.mugFall != null) { const k = s.mugFall / .55; mug(c, 1372 - k * 50, 535 + k * k * 95, -k * 2.4, null); }
      else { oval(c, 1322, 645, 46, 7, '#b5774a', 0); c.save(); c.translate(1322, 632); c.rotate(-1.6); mug(c, 0, 10, 0, null); c.restore(); }
      // the Beast
      if (!f.blanketGone || s.unravelling != null) {
        const x = s.vacX, buzz = s.unravelling != null && !calm ? Math.sin(t * 50) * 1.5 : 0;
        oval(c, x, FLOOR + 4, 46, 7, '#2a1c3d30', 0); box(c, x - 42, 616 + buzz, 84, 24, 11, '#e9ecf5'); box(c, x - 14, 606 + buzz, 28, 12, 5, C.dark, 4);
        const on = s.unravelling != null; for (const k of [-1, 1]) oval(c, x - 24 + k * 6, 628 + buzz, 3.5, on ? 4.5 : 1.5, on ? '#d92f45' : INK, 0); oval(c, x + 25, 628 + buzz, 4, 4, C.leaf, 0);
      }
      if (f.remoteDown && !f.remoteTaken && s.owner.react !== 'sneeze') { c.save(); c.translate(1366, 636); c.rotate(-.12); box(c, -27, -8, 54, 15, 5, INK, 3); for (const x of [-16, -6, 4]) oval(c, x, 0, 3, 3, C.paper, 0); oval(c, 17, 0, 4, 4, '#d92f45', 0); c.restore(); }
      if (f.tvLocked && !s.tvOn) { box(c, 1776, 398, 60, 48, 8, C.gold, 5); path(c, q => q.arc(1806, 398, 20, Math.PI, 0), null, 9); path(c, q => { q.moveTo(1806, 414); q.lineTo(1806, 428); }, null, 7); }
    },
    glow() {
      if (!s.allDone() || s.busy() || s.phase !== 'story') return; // still warm
      const k = .5 + .15 * Math.sin(T * 3), g = c.createRadialGradient(0, 0, 0, 0, 0, 100); g.addColorStop(0, '#ffb45c'); g.addColorStop(1, '#ffb45c00');
      c.save(); c.globalCompositeOperation = 'screen'; c.translate(1215, 540); c.scale(1, .34); c.globalAlpha = k; c.fillStyle = g; c.fillRect(-100, -100, 200, 200); c.restore();
      c.strokeStyle = '#ffd9a0'; c.lineWidth = 4; c.lineCap = 'round'; for (const q of [-34, 0, 34]) { const y = 526 - (T * 16 + q + 40) % 14, X = 1215 + q; c.beginPath(); c.moveTo(X, y); c.quadraticCurveTo(X + 10, y - 14, X, y - 26); c.quadraticCurveTo(X - 10, y - 38, X, y - 50); c.globalAlpha = .8; c.stroke(); } c.globalAlpha = 1;
    },
    lap() {
      const left = f.blanketGone ? s.unravelling != null ? 1 - s.unravelling : 0 : 1;
      if (left > .04 && s.owner.x > 0) {
        const foot = 506 + 126 * left;
        path(c, q => { q.moveTo(1170, 506); q.quadraticCurveTo(1225, 488, 1284, 516); q.quadraticCurveTo(1308, 560, 1302, foot); q.lineTo(1160, foot); q.quadraticCurveTo(1152, 556, 1170, 506); q.closePath(); }, yarn);
        c.save(); c.beginPath(); c.rect(1150, 490, 160, foot - 492); c.clip(); c.strokeStyle = C.red; c.lineWidth = 7;
        for (const y of [532, 562, 592, 620]) { c.beginPath(); for (let x = 1162; x <= 1300; x += 14) c.lineTo(x, y + ((x / 14 | 0) % 2 ? 7 : 0)); c.stroke(); } c.restore();
      }
      if (f.blanketGone ? s.unravelling != null : f.threadTied) string({ x: s.vacX - 40, y: 630 }, 14);
      else if (s.has('thread')) string({ x: cat.x + cat.dir * 40, y: cat.y - 40 }, 30);
      else if (!f.threadTaken) for (const [w, col] of [[8, INK], [4, yarn]]) { c.beginPath(); c.moveTo(hem.x, hem.y); c.bezierCurveTo(1176, 642, 1214, 650, 1196, 664); c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'round'; c.stroke(); }
      if (s.tucked) { path(c, q => { q.moveTo(985, 520); q.quadraticCurveTo(1100, 488, 1262, 524); q.quadraticCurveTo(1280, 580, 1270, 626); q.lineTo(978, 626); q.quadraticCurveTo(972, 566, 985, 520); q.closePath(); }, '#8fae7e'); for (const y of [552, 584]) path(c, q => { q.moveTo(984, y); q.quadraticCurveTo(1120, y - 14, 1268, y); }, null, 3); }
    },
    over() { if (s.leap || s.lastLeap) flight(c, s); },
  };
};

// Over everything else, in any chapter: the player's markers, then what is being said and thought.
NK.storyLayers = (c, s, view, t, { calm, picked, sniff, shot }) => {
  const T = calm ? 0 : t, { cat } = s, own = LAYERS[s.id]?.(c, s, t, calm) || {};
  return {
    ...own,
    front() {
      own.over?.();
      if (shot) return;
      // what can be tapped: labels when asked for, brackets round the thing chosen
      if (sniff > 0) for (const p of s.spots()) {
        const [x, y, w, h] = p.hit, a = Math.min(1, sniff * 2); c.globalAlpha = a;
        path(c, q => q.roundRect(x, y, w, h, 12), null, 6); c.strokeStyle = '#ffd35c'; c.lineWidth = 3.5; c.stroke(); c.globalAlpha = 1;
      }
      else if (!s.busy()) s.spots().forEach((p, i) => { // now and then, a glint
        const k = ((t * .16 + i * .37) % 1) * 7; if (k > 1 || calm) return;
        const [x, y, w, h] = p.hit, r = Math.sin(k * Math.PI) * 15, X = x + w * .72, Y = y + h * .28;
        poly(c, [[X, Y - r], [X + r * .22, Y - r * .22], [X + r, Y], [X + r * .22, Y + r * .22], [X, Y + r], [X - r * .22, Y + r * .22], [X - r, Y], [X - r * .22, Y - r * .22]], C.paper, 0);
      });
      const chosen = picked && !s.busy() && s.spots().find(p => p.id === picked);
      if (chosen && !s.leap) { const [x, y, w, h] = chosen.hit, e = 5 + Math.sin(T * 5) * 3, n = 24; for (const [lw, col] of [[11, INK], [5, '#ffd35c']]) { c.strokeStyle = col; c.lineWidth = lw; c.lineCap = c.lineJoin = 'round'; for (const [px, py, sx, sy] of [[x - e, y - e, 1, 1], [x + w + e, y - e, -1, 1], [x - e, y + h + e, 1, -1], [x + w + e, y + h + e, -1, -1]]) { c.beginPath(); c.moveTo(px + sx * n, py); c.lineTo(px, py); c.lineTo(px, py + sy * n); c.stroke(); } } }
      if (s.leap && !s.leap.flying) return;
      const size = Math.max(21, Math.min(27, 17 / view.px)), top = headTop(s.owner);
      if (s.owner.sayT > 0 && s.owner.x > -100) bubble(c, s.owner.say, s.sayAt?.x ?? s.owner.x, s.sayAt?.y ?? top - 40, view, { size });
      if (s.mate?.sayT > 0 && s.mate.x > -100) bubble(c, s.mate.say, s.mate.x, headTop(s.mate) - 40, view, { size });
      if (s.voice) bubble(c, s.voice, 150, 210, view, { size }); // from behind the kitchen door
      if (cat.thoughtT > 0) { // over the cat's head, or off to the side of a human who is talking
        const side = Math.sign(cat.x - s.owner.x) || 1, crowded = s.owner.sayT > 0 && Math.abs(cat.x - s.owner.x) < 170 && cat.y < 600;
        bubble(c, cat.thought, cat.x + (crowded ? side * 130 : cat.dir * 20), cat.y - (['sun', 'rug', 'lap'].includes(cat.settled) ? 120 : cat.settled === 'box' ? 140 : 182), view, { thought: true, size });
      }
    },
  };
};

function mug(c, x, y, rot, steam) {
  c.save(); c.translate(x, y); c.rotate(rot);
  path(c, q => q.arc(-20, -22, 10, 1.4, 4.9), null, 6); box(c, -19, -42, 40, 42, 6, C.trim, 4.5); box(c, -16, -30, 34, 9, 0, C.teal, 0);
  if (steam !== null) for (const k of [-7, 8]) path(c, q => { const w = Math.sin(steam * 3 + k) * 5; q.moveTo(k, -50); q.quadraticCurveTo(k + 8 + w, -62, k + w, -76); }, null, 3);
  c.restore();
}
function feather(c, x, y) { c.save(); c.translate(x, y); c.rotate(-.5); path(c, q => { q.moveTo(-22, 0); q.quadraticCurveTo(0, -17, 26, -2); q.quadraticCurveTo(0, 11, -22, 0); }, C.red, 4); path(c, q => { q.moveTo(-32, 2); q.lineTo(16, -2); }, null, 2.5); c.restore(); }

// The dotted line for a jump, and a faint one for where the last attempt went.
function flight(c, s) {
  const dot = (p, r, col, lw) => oval(c, p.x, p.y - 34, r, r, col, lw);
  if (s.leap?.flying) return;
  if (s.lastLeap && s.leap) s.lastLeap.forEach((p, i) => { if (i % 4 === 0) { c.globalAlpha = .55; dot(p, 4, C.paper, 0); c.globalAlpha = 1; } });
  if (!s.leap) return;
  s.preview().forEach((p, i) => { if (i % 3 === 2) dot(p, 8 - i * .12, '#ffd35c', 3); });
}
}
