// Glitter and Coffee, put together from painted pictures: a sheet of heads and a sheet of body parts each, in art/.
// couple.js still works out every pose. It asks here first for each part, and draws its own if there is no picture.
{
const NK = globalThis.NK;
const art = {}; // who: { faces, body }
const CELL = 362; // both sheets are three across
// Where each part is: its cell, how many of the sheet's pixels make one room unit, and the room unit that sits in the middle of the cell.
const BODY = {
  her: { top: [0, 1.55, -2, -49], lap: [1, 1.55, 23, 31], crossed: [2, 1.55, 36, 25], tucked: [3, 1.55, 9, 30], lounge: [4, 1.55, 53, -42], leg: [5, 1.5, 0, 59], palm: [8, 4, 6, -3], fist: [9, 4, 2, -1], bowl: [10, 2.3, 0, 13] },
};
BODY.him = { ...BODY.her, top: [0, 1.55, -3, -58] }; delete BODY.him.bowl;
const HEAD = { her: [1.62, -10, 15], him: [1.9, -1, 3] };
const NAPE = { her: [1.62, -10, 15], him: [1.9, 2.2, 3] };
// Cloth and skin to dress the arms with, and the things at the wrist.
const CLOTH = { her: { top: [143, 820, 74, 135] }, him: { top: [142, 812, 76, 98], skin: [524, 832, 38, 130] } };
const CUFF = [504, 966, 77, 30], WATCH = [455, 1211, 176, 115];

const FACE = { calm: 0, wary: 1, flat: 2, gasp: 3, shout: 4, asleep: 5, glad: 6, yawn: 7, cringe: 8, wreck: 9, plain: 10, away: 11 };
// The open eyes, whose pupils move: [left x, right x, y, half width of each, half height], and half the width and height of an iris.
const EYES = {
  her: { round: [181.5, 242, 163, 18.6, 17.4, 16, 14, 14.6], wide: [182, 241.7, 162.5, 20, 18.8, 20, 7.4, 8] },
  him: { round: [164.7, 238.2, 185, 20.6, 19.2, 19.2, 14.2, 15.8], wide: [165.6, 239.6, 184.6, 21.6, 20.2, 26, 9.6, 10.6] },
};
const IRIS = { her: ['#6b4423', '#93622a', '#2c1716'], him: ['#54301d', '#7a4a22', '#22110f'] };

// Which painted face says what couple.js would have drawn with brows, eyes and mouth.
function named({ eyes = 'calm', slant = 0, mouth = 'smile', k = 1 } = {}) {
  if (eyes === 'wide') return mouth === 'shout' ? 'shout' : 'gasp';
  if (mouth === 'yawn' && eyes !== 'drag') return k > .35 ? 'yawn' : 'asleep';
  if (eyes === 'half') return 'flat';
  if (eyes === 'one' || eyes === 'drag') return 'wreck';
  if (eyes === 'happy' || eyes === 'wink') return 'glad';
  if (eyes === 'squeeze' || mouth === 'wobble') return 'cringe';
  if (eyes === 'shut') return 'asleep';
  return mouth === 'smile' ? 'calm' : mouth === 'skew' && slant > 0 ? 'wary' : 'plain';
}
const lay = (g, cv, [i, k, x, y]) => g.drawImage(cv, i % 3 * CELL, Math.floor(i / 3) * CELL, CELL, CELL, x - CELL / 2 / k, y - CELL / 2 / k, CELL / k, CELL / k);
const oval = (g, x, y, a, b, col) => { g.fillStyle = col; g.beginPath(); g.ellipse(x, y, a, b, 0, 0, 7); g.fill(); };
function eyes(g, who, kind, lx, ly) {
  const [l, r, y, wl, wr, h, a, b] = EYES[who][kind], [dark, warm, ink] = IRIS[who], big = kind === 'wide';
  for (const [x, w] of [[l, wl], [r, wr]]) {
    g.save(); g.beginPath(); g.ellipse(x, y, w, h, 0, 0, 7); g.clip();
    g.fillStyle = '#fbf0df'; g.fillRect(x - 30, y - 30, 60, 60);
    const px = x + lx * (big ? 5 : 4.4), py = y + ly * (big ? 5 : 3.6) - .6;
    oval(g, px, py, a, b, dark); oval(g, px, py + b * .42, a * .78, b * .5, warm); oval(g, px, py - b * .06, a * .56, b * .6, ink);
    oval(g, px - a * .3, py - b * .42, a * .3, a * .32, '#fffaf0'); oval(g, px + a * .42, py + b * .44, a * .16, a * .16, '#fff3dc');
    g.fillStyle = 'rgba(94,52,60,.2)'; g.beginPath(); g.rect(x - 30, y - 40, 60, 80); g.ellipse(x, y + h * .22, w * 1.12, h * 1.06, 0, 0, 7); g.fill('evenodd'); // the lid's shadow
    g.restore();
  }
}

NK.paintedPart = (g, who, name) => { const a = art[who], at = BODY[who][name]; if (!a || !at) return false; lay(g, a.body, at); return true; };
// f: what face() in couple.js takes, or 'away' for the back of the head.
NK.paintedHead = (g, who, f) => {
  const a = art[who]; if (!a) return false;
  const name = f === 'away' ? 'away' : named(f), i = FACE[name], [k, x, y] = (name === 'away' ? NAPE : HEAD)[who]; lay(g, a.faces, [i, k, x, y]);
  const kind = name === 'gasp' || name === 'shout' ? 'wide' : ['calm', 'wary', 'plain'].includes(name) ? 'round' : null;
  if (kind) { g.save(); g.translate(x, y); g.scale(1 / k, 1 / k); g.translate(-CELL / 2, -CELL / 2); eyes(g, who, kind, f?.lx || 0, f?.ly || 0); g.restore(); }
  return true;
};
// Paint for an arm whose outline is already the clip: one length down to the elbow, one down to the wrist.
NK.paintedCloth = (g, who, kind, ...points) => {
  const a = art[who], from = CLOTH[who][kind]; if (!a || !from) return false;
  for (let i = points.length - 2; i >= 0; i--) {
    const [x0, y0] = points[i], [x1, y1] = points[i + 1], long = Math.hypot(x1 - x0, y1 - y0) + 44;
    g.save(); g.translate(x0, y0); g.rotate(Math.atan2(y1 - y0, x1 - x0) - Math.PI / 2); g.drawImage(a.body, ...from, kind === 'skin' ? -14 : -21, -22, kind === 'skin' ? 28 : 42, i === points.length - 2 ? long : long - 22); g.restore();
  }
  return true;
};
// Drawn where the hand joins the arm, which points along x.
NK.paintedWrist = (g, who, i) => {
  const a = art[who]; if (!a) return false;
  g.save(); g.rotate(-Math.PI / 2);
  if (who === 'her') g.drawImage(a.body, ...CUFF, -14.5, -8, 29, 11.3);
  else if (i) { g.beginPath(); g.roundRect(-12.5, -16, 25, 20, 4); g.clip(); g.drawImage(a.body, ...WATCH, -14, -14.5, 28, 18.3); }
  g.restore(); return true;
};
NK.hasCouple = who => !!art[who];

const load = async src => { const i = new Image(); i.src = src; await i.decode(); return i; };
NK.couplePicturesReady = Promise.allSettled([['her', 'glitter', {}], ['him', 'coffee', { skin: '#e39a66', top: '#4a3f44' }]].map(async ([who, name, colors]) => {
  const [faces, body] = await Promise.all([load(`art/${name}-faces.webp`), load(`art/${name}-body.webp`)]);
  art[who] = { faces, body }; Object.assign(NK.COUPLE[who], { top: '#54484f', topD: '#2f232b', ...colors }); // for what is still drawn by hand
}));
}
