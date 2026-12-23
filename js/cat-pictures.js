// Cats put together from painted pictures, like paper puppets: a sheet of faces and a sheet of body parts in art/.
// They answer to the same poses, moods and options as the drawn cats in cats.js, which stand in until these load.
{
const NK = globalThis.NK;
const art = {}; // id: { cat, faces, body, dim }
const FACE = .417, FAR = '#33201f';

// ---------- the sheets, in their own pixels ----------
// x: the middle of the face. chin: its lowest point. eyes: [left x, right x, y, width, height], live ones get pupils that move.
// pupil: half its width and height. lid: a straight eyelid, with nothing showing above it.
const FACES = {
  calm: { x: 221, chin: 376, box: [20, 80, 402, 312], eyes: [157, 285, 255, 37, 38], pupil: [23, 26] },
  cute: { x: 628, chin: 376, box: [430, 80, 396, 312], eyes: [565, 690, 257, 38, 38], pupil: [30, 31] },
  smug: { x: 1036, chin: 376, box: [832, 80, 410, 312], eyes: [963, 1109, 260, 42, 36], pupil: [14, 16], lid: 259 },
  caught: { x: 221, chin: 730, box: [20, 488, 402, 258], eyes: [161, 281, 600, 36, 35], pupil: [8, 8] },
  full: { x: 629, chin: 716, box: [430, 488, 400, 262], eyes: [567, 689, 595, 36, 32], pupil: [8, 8] },
  grumpy: { x: 1041, chin: 737, box: [840, 482, 398, 270], eyes: [974, 1106, 618, 41, 38], pupil: [14, 16], lid: 617 },
  yowl: { x: 221, chin: 1140, box: [20, 840, 402, 314] },
  sleep: { x: 629, chin: 1144, box: [430, 846, 400, 312] },
  behind: { x: 1038, chin: 1145, box: [870, 846, 336, 312] },
};
// What each cat's sheets have of their own: the eye color and its shade, the faces whose pupils move, and where the face differs from Snax's.
const CATS = {
  snax: { iris: '#ecd353', rim: 'rgba(150,110,30,.28)', live: ['calm', 'cute', 'caught', 'full'], faces: FACES },
  cuddlez: { iris: '#cde38b', rim: 'rgba(84,120,40,.28)', live: ['calm', 'cute', 'caught'], faces: {
    calm: { ...FACES.calm, chin: 381, eyes: [158, 285, 258, 36, 37] },
    cute: { ...FACES.cute, chin: 381, eyes: [567, 690, 258, 38, 40] },
    smug: { ...FACES.smug, chin: 383, eyes: [967, 1105, 262, 41, 36], lid: 265 },
    caught: { ...FACES.caught, chin: 732, eyes: [162, 282, 600, 35, 36] },
    full: { ...FACES.full, chin: 733, eyes: [569, 688, 596, 34, 30] },
    grumpy: { ...FACES.grumpy, chin: 739, eyes: [977, 1108, 618, 38, 35], lid: 621 },
    yowl: { ...FACES.yowl, chin: 1144 }, sleep: { ...FACES.sleep, chin: 1145 }, behind: { ...FACES.behind, chin: 1148 },
  } },
};
const MOODS = { calm: 'calm', cute: 'cute', meow: 'yowl', chatter: 'cute', smug: 'smug', evil: 'smug', panic: 'caught', guilty: 'caught', stink: 'grumpy', spook: 'cute', whistle: 'cute', oneeye: 'smug', bliss: 'sleep', sleep: 'sleep', yawn: 'yowl' };
// box: where the part is. x, foot: the point of it that stands on the floor under the cat's middle.
// head: where the middle of the face goes, and its lean. neck: what it turns on. up: how far off the floor.
const front = { k: .51 }, side = { k: .6 };
const BODIES = {
  sit: { ...front, box: [90, 122, 245, 244], x: 200, foot: 357, head: [0, -138, 0], neck: [0, -96] },
  stand: { ...front, box: [468, 96, 178, 270], x: 556, foot: 357, head: [0, -150, 0], neck: [0, -110] },
  back: { ...front, box: [788, 122, 238, 246], x: 907, foot: 358, head: [0, -138, 0], neck: [0, -96] },
  walk: { ...side, box: [62, 530, 306, 166], x: 226, foot: 688, up: 34, head: [62, -118, 0], neck: [46, -88] },
  loaf: { ...side, box: [36, 890, 306, 154], x: 195, foot: 1032, head: [48, -74, .03], neck: [40, -48] },
  crouch: { ...side, box: [398, 846, 270, 202], x: 530, foot: 1036, head: [62, -60, .02], neck: [44, -44] },
  stretch: { ...side, box: [730, 848, 324, 200], x: 872, foot: 1036, head: [56, -62, .08], neck: [36, -48] },
  sprawl: { ...side, box: [38, 1217, 320, 128], x: 195, foot: 1333, head: [56, -78, -.05], neck: [50, -50] },
  nap: { ...side, box: [38, 1217, 320, 128], x: 195, foot: 1333, head: [52, -50, .06], neck: [40, -34] },
  flat: { ...side, box: [38, 1217, 320, 128], x: 195, foot: 1333, squash: .8, head: [60, -44, .08], neck: [48, -28] },
  belly: { ...side, box: [402, 1212, 290, 142], x: 547, foot: 1343, head: [78, -44, 2.62], neck: [62, -40] },
  // held up under the arms: the standing body, without its feet
  long: { ...front, box: [468, 134, 178, 182], x: 556, foot: 134, up: -26, tall: 1.34, head: [0, -6, 0], neck: [0, 28] },
};
// Legs hang from x, y in the sheet, and from at, on the cat. Far ones first; the near hind leg goes over the body.
const HIND = { box: [816, 492, 152, 230], x: 888, y: 562, k: .5 }, FORE = { box: [516, 516, 118, 197], x: 566, y: 556, k: .5 };
const LEGS = [[HIND, [-44, -76], true], [FORE, [48, -74], true], [HIND, [-64, -76]], [FORE, [26, -74]]];
const ARM = { x: 901, top: 1216, wrist: 1322, end: 1368, half: 40, k: .42 };

// ---------- putting one together ----------
const lay = (g, cv, [x, y, w, h], k, X, Y) => g.drawImage(cv, x, y, w, h, X, Y, w * k, h * k);
const hang = (g, a, part, [x, y], turn, far) => {
  g.save(); g.translate(x, y); g.rotate(turn); lay(g, far ? a.dim : a.body, part.box, part.k, (part.box[0] - part.x) * part.k, (part.box[1] - part.y) * part.k); g.restore();
};
// A loose front leg, from the shoulder to wherever the paw is. Only the leg stretches.
const reach = (g, a, [x0, y0], [x1, y1]) => {
  const { x, top, wrist, end, half, k } = ARM, long = Math.hypot(x1 - x0, y1 - y0), w = half * 2 * k, paw = (end - wrist) * k;
  g.save(); g.translate(x0, y0); g.rotate(Math.atan2(y1 - y0, x1 - x0) - Math.PI / 2);
  const arm = Math.max(4, long - paw * .4);
  g.save(); g.beginPath(); g.roundRect(-w / 2, 0, w, arm + 1, [w / 2, w / 2, 0, 0]); g.clip(); g.drawImage(a.body, x - half, top, half * 2, wrist - top, -w / 2, 0, w, arm + .5); g.restore();
  g.drawImage(a.body, x - half, wrist, half * 2, end - wrist, -w / 2, arm, w, paw); g.restore();
};
const oval = (g, x, y, a, b, col) => { g.fillStyle = col; g.beginPath(); g.ellipse(x, y, a, b, 0, 0, 7); g.fill(); };
function pupils(g, C, F, lx, ly, shine) {
  const [l, r, y, w, h] = F.eyes, [a, b] = F.pupil;
  for (const [x, s] of [[l, 1], [r, -1]]) {
    g.save(); g.beginPath(); if (F.lid) g.rect(x - 60, F.lid + (shine ? 3 : 0), 120, 60); else g.rect(x - 60, y - 60, 120, 120); g.clip();
    g.beginPath(); g.ellipse(x, y, w, h, 0, 0, 7); g.clip();
    g.fillStyle = shine || C.iris; g.fillRect(x - 60, y - 60, 120, 120);
    if (!shine) { g.strokeStyle = C.rim; g.lineWidth = 9; g.beginPath(); g.ellipse(x, y + 3, w + 2, h + 2, 0, 0, 7); g.stroke(); }
    const px = x + s * 3 + lx * (w - a) * .75, py = y + ly * (h - b) * .75 + (F.lid ? 8 : 0);
    oval(g, px, py, a, b, '#2b1c26'); if (a > 12) { oval(g, px - a * .32, py - b * .42, a * .27, a * .27, '#fffaf0'); if (!F.lid) oval(g, px + a * .4, py + b * .42, a * .13, a * .13, '#fffaf0'); }
    g.restore();
  }
}
// The face, its middle at 0, 0, one unit to a room unit.
function face(g, a, name, { lx = 0, ly = 0, shine = null } = {}) {
  const C = a.cat, F = C.faces[name], [x, y] = F.box, mid = F.chin - 111;
  if (!shine) lay(g, a.faces, F.box, FACE, (x - F.x) * FACE, (y - mid) * FACE);
  if (F.eyes && (shine || C.live.includes(name))) { g.save(); g.scale(FACE, FACE); g.translate(-F.x, -mid); pupils(g, C, F, lx, ly, shine); g.restore(); }
}

// Draws the cat if there are pictures of it. Takes what NK.cat takes, plus cheeks: a mouth full of evidence.
NK.paintedCat = (g, id, { pose = 'sit', mood = 'calm', lx = .2, ly = 0, blink = false, tilt = 0, dx = 0, dy = 0, breath = 0, legs, back = [], limbs = [], over, behind = false, headless = false, shine = null, cheeks = 0 }) => {
  const a = art[id]; if (!a) return false;
  const B = BODIES[pose], [hx, hy, lean] = B.head, [nx, ny] = B.neck;
  let name = behind ? 'behind' : cheeks ? 'full' : MOODS[mood]; if (blink && a.cat.live.includes(name) && name !== 'full') name = 'sleep';
  const head = () => {
    g.save(); g.translate(nx + dx, ny + dy); g.rotate(lean + tilt); g.translate(hx - nx, hy - ny); if (cheeks) g.scale(1, 1 - .025 * cheeks);
    face(g, a, name, { lx, ly, shine }); if (!shine && !behind && over) { g.scale(1.13, 1.13); g.translate(0, -5); over(g, 0); } g.restore();
  };
  if (shine) { if (!behind) head(); return true; }
  for (const [p, q] of back) reach(g, a, p, q);
  const swing = i => (legs ? legs[i] : [.3, -.26, -.24, .28][i]), step = i => { const [part, at, far] = LEGS[i]; if (swing(i) !== null) hang(g, a, part, at, swing(i), far); };
  if (pose === 'walk') for (const i of [0, 1, 3]) step(i);
  g.save(); g.scale(1, (1 + breath) * (B.squash || 1));
  if (B.tall) { const w = B.box[2] * B.k; g.beginPath(); g.roundRect(-41, 0, 82, 150, [0, 0, 26, 26]); g.clip(); g.drawImage(a.body, ...B.box, -w / 2, -B.up, w, B.box[3] * B.k * B.tall); } else lay(g, a.body, B.box, B.k, (B.box[0] - B.x) * B.k, (B.box[1] - B.foot) * B.k - (B.up || 0)); g.restore();
  if (pose === 'walk') step(2);
  if (!headless) head();
  for (const [p, q] of limbs) reach(g, a, p, q);
  return true;
};
// Just the face, as big as the drawn one, for frames on the wall.
NK.paintedFace = (g, id, mood) => { const a = art[id]; if (!a) return false; g.save(); g.scale(.86, .86); g.translate(0, 3); face(g, a, MOODS[mood]); g.restore(); return true; };
NK.hasPictures = id => !!art[id];

const load = async src => { const i = new Image(); i.src = src; await i.decode(); return i; };
// Legs on the far side are the same picture in shadow.
const dim = i => { const cv = Object.assign(document.createElement('canvas'), { width: i.naturalWidth, height: i.naturalHeight }), c = cv.getContext('2d'); c.drawImage(i, 0, 0); c.globalCompositeOperation = 'source-atop'; c.globalAlpha = .28; c.fillStyle = FAR; c.fillRect(0, 0, cv.width, cv.height); return cv; };
NK.catPicturesReady = Promise.allSettled(Object.keys(CATS).map(async id => {
  const [faces, body] = await Promise.all([load(`art/${id}-faces.webp`), load(`art/${id}-body.webp`), load(`art/${id}-button.webp`)]);
  art[id] = { cat: CATS[id], faces, body, dim: dim(body) };
}));
}
