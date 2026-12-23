// Painted pictures from art/ that take the place of pieces drawn by scenery.js. Each one is set where the drawn
// piece was, so paws, puzzles and light still land on it. If a picture doesn't load, the drawn piece stays.
{
const NK = globalThis.NK;
const FILES = ['room', 'curtain-left', 'curtain-right', 'drape', 'frame', 'coat', 'water', 'plant', 'vase', 'lantern', 'robin', 'bowl', 'dates', 'rolled', 'box'], RES = 3; // pixels per room unit
const { W, H } = NK, SHEET = 1881 / 1620; // the room was painted at this many pixels per room unit
const img = {};

// Draws a picture w wide, its middle at x and its foot at y. from, to: only these rows of it.
const stand = (c, id, x, y, w, from = 0, to = img[id].naturalHeight) => {
  const i = img[id], k = w / i.naturalWidth;
  c.drawImage(i, 0, from, i.naturalWidth, to - from, x - w / 2, y - (to - from) * k, w, (to - from) * k);
};
const words = (c, s, x, y, size, col) => { c.font = `400 ${size}px "Lilita One", sans-serif`; c.fillStyle = col; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(s, x, y); };

// Puts back something that was cut out of the painted room, at the place it was cut from.
const back = (c, id, x, y) => { const i = img[id]; c.drawImage(i, x / SHEET, y / SHEET, i.naturalWidth / SHEET, i.naturalHeight / SHEET); };
const none = () => {};

// The glass in the big frame, and whoever is in it: their face over the painted one.
const PANE = [406, 185, 101, 131];
const face = (c, mood, y = 262) => {
  c.save(); c.beginPath(); c.rect(...PANE); c.clip(); if (mood === 'calm') { c.fillStyle = '#8fa7a4'; c.fillRect(PANE[0], PANE[1], PANE[2], 98); }
  c.translate(457, y); c.scale(.8, .8); NK.catHead(c, NK.look.cat, mood === 'calm' ? 'bliss' : mood); c.restore();
};

// The box, in the picture's own pixels: its corners, and the near edge a cat looks out over.
const BOX = { x: 330, y: 646, w: 196, left: 65, right: 289, edge: 47 };
// id: [the picture it needs, x, y, w, h, draw(canvas, the drawn piece), anything the frame needs to know]
const PLACES = {
  // The whole room, with the glass left out so the sky shows through. Then the string of lights, and the shade under things.
  room: ['room', 0, 0, W, H, c => {
    c.drawImage(img.room, 0, 0, W, H);
    for (const [x, y, a, b] of [[500, 642, 74, 9], [330, 646, 104, 8], [160, 648, 92, 6]]) { c.save(); c.translate(x, y); c.scale(1, b / a); const g = c.createRadialGradient(0, 0, a * .3, 0, 0, a); g.addColorStop(0, 'rgba(50,24,44,.42)'); g.addColorStop(1, 'rgba(50,24,44,0)'); c.fillStyle = g; c.fillRect(-a, -a, a * 2, a * 2); c.restore(); }
    c.strokeStyle = '#3d3350'; c.lineWidth = 2.6; c.lineCap = 'round'; c.beginPath(); c.moveTo(910, 60); c.quadraticCurveTo(1060, 120, 1210, 62); c.quadraticCurveTo(1360, 118, 1510, 58); c.stroke();
  }, { res: 1.45 }],
  photos: ['room', 0, 0, 1, 1, none], panel: ['room', 0, 0, 1, 1, none], // already in the painting
  bars: ['room', 612, 112, 266, 294, c => c.drawImage(img.room, 0, 0, W, H)],
  curtainL: ['curtain-left', 540, 88, 134, 372, c => back(c, 'curtain-left', 636, 110)],
  curtainR: ['curtain-right', 816, 88, 134, 372, c => back(c, 'curtain-right', 964, 110)],
  drape: ['drape', 540, 88, 226, 372, c => c.drawImage(img.drape, 562, 98, 188, 348)],
  portrait: ['frame', 380, 160, 150, 180, c => { back(c, 'frame', 449, 193); face(c, 'calm'); }],
  mugshot: ['frame', 380, 160, 150, 180, c => {
    back(c, 'frame', 449, 193); c.fillStyle = '#b9cbd0'; c.fillRect(...PANE); c.strokeStyle = '#6f8f9c'; c.lineWidth = 3; for (let y = 200; y < 300; y += 20) { c.beginPath(); c.moveTo(PANE[0], y); c.lineTo(PANE[0] + PANE[2], y); c.stroke(); }
    face(c, 'panic', 252); c.fillStyle = '#3b3344'; c.fillRect(414, 292, 86, 22); words(c, 'NO KITTY', 457, 303.5, 16, '#fdeed3');
  }],
  coat: ['coat', 205, 236, 190, 190, c => { back(c, 'coat', 244, 284); words(c, 'milk?', 349, 352, 17, '#8c4f4a'); }],
  // The leaves are drawn larger than the pot. They meet at the soil, which is where the cat digs.
  plant: ['plant', 340, 318, 330, 338, c => { stand(c, 'plant', 500, 642, 201, 284); stand(c, 'plant', 500, 559, 248, 0, 288); }],
  vase: ['vase', 1386, 82, 88, 128, c => stand(c, 'vase', 1430, 201, 70)],
  lantern: ['lantern', 1175, 56, 70, 130, c => { c.strokeStyle = '#6e4430'; c.lineWidth = 2.4; c.beginPath(); c.moveTo(1210, 60); c.lineTo(1210, 80); c.stroke(); stand(c, 'lantern', 1210, 180, 41); }],
  robin: ['robin', -60, -72, 110, 82, c => stand(c, 'robin', -6, 2, 80), { eye: [-26, -48] }],
  bowls: ['bowl', 70, 584, 184, 76, c => {
    back(c, 'water', 204, 700); stand(c, 'bowl', 129, 643, 80); words(c, 'MINE', 129, 630, 14, '#2b3a55');
  }],
  dates: ['dates', 1400, 480, 90, 66, c => stand(c, 'dates', 1443, 538, 54)],
  rolled: ['rolled', 550, 580, 160, 72, c => stand(c, 'rolled', 632, 648, 124)],
  boxBack: ['box', 226, 530, 210, 126, c => stand(c, 'box', BOX.x, BOX.y, BOX.w)],
  boxFront: ['box', 226, 530, 210, 126, c => {
    const { x, y, w, left, right, edge } = BOX, i = img.box, k = w / i.naturalWidth, X = x - w / 2, Y = y - i.naturalHeight * k;
    c.save(); c.beginPath(); for (const [a, b] of [[0, 0], [left, 0], [left, edge], [right, edge], [right, 0], [i.naturalWidth, 0], [i.naturalWidth, i.naturalHeight], [0, i.naturalHeight]]) c.lineTo(X + a * k, Y + b * k);
    c.clip(); stand(c, 'box', x, y, w); c.restore(); words(c, 'FRAGILE', x, 612, 22, '#7d3b2c');
  }, { edge: 551, sides: [270, 430] }],
};
// Gives scenery.js a picture for this piece, or nothing if there isn't one.
NK.pictured = id => {
  const [file, x, y, w, h, fn, more] = PLACES[id] || []; if (!img[file]) return null;
  const res = more?.res || RES;
  const cv = Object.assign(document.createElement('canvas'), { width: Math.ceil(w * res), height: Math.ceil(h * res) }), c = cv.getContext('2d');
  c.imageSmoothingQuality = 'high'; c.scale(res, res); c.translate(-x, -y); fn(c);
  return { cv, x, y, w, h, ...more };
};

NK.paintedRoom = () => !!img.room;
const load = async id => { const i = new Image(); i.src = `art/${id}.webp`; await i.decode(); img[id] = i; };
// Resolves when everything has loaded or failed.
NK.picturesReady = Promise.allSettled([NK.catPicturesReady, NK.couplePicturesReady, ...FILES.map(load)]).then(() => NK.repaint(Object.keys(PLACES)));
}
