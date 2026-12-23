// Painted pictures from art/ that take the place of pieces drawn by scenery.js. Each one is set where the drawn
// piece was, so paws, puzzles and light still land on it. If a picture doesn't load, the drawn piece stays.
{
const NK = globalThis.NK;
const FILES = ['plant', 'vase', 'lantern', 'robin', 'bowl', 'dates', 'rolled', 'box'], RES = 3; // pixels per room unit
const img = {};

// Draws a picture w wide, its middle at x and its foot at y. from, to: only these rows of it.
const stand = (c, id, x, y, w, from = 0, to = img[id].naturalHeight) => {
  const i = img[id], k = w / i.naturalWidth;
  c.drawImage(i, 0, from, i.naturalWidth, to - from, x - w / 2, y - (to - from) * k, w, (to - from) * k);
};
const words = (c, s, x, y, size, col) => { c.font = `400 ${size}px "Lilita One", sans-serif`; c.fillStyle = col; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(s, x, y); };

// The box, in the picture's own pixels: its corners, and the near edge a cat looks out over.
const BOX = { x: 330, y: 646, w: 196, left: 65, right: 289, edge: 47 };
// id: [the picture it needs, x, y, w, h, draw(canvas, the drawn piece), anything the frame needs to know]
const PLACES = {
  // The leaves are drawn larger than the pot. They meet at the soil, which is where the cat digs.
  plant: ['plant', 340, 318, 330, 338, c => { stand(c, 'plant', 500, 642, 201, 284); stand(c, 'plant', 500, 559, 248, 0, 288); }],
  vase: ['vase', 1386, 82, 88, 128, c => stand(c, 'vase', 1430, 201, 70)],
  lantern: ['lantern', 1175, 56, 70, 130, c => { c.strokeStyle = '#6e4430'; c.lineWidth = 2.4; c.beginPath(); c.moveTo(1210, 60); c.lineTo(1210, 80); c.stroke(); stand(c, 'lantern', 1210, 180, 41); }],
  robin: ['robin', -60, -72, 110, 82, c => stand(c, 'robin', -6, 2, 80), { eye: [-26, -48] }],
  bowls: ['bowl', 70, 584, 184, 76, (c, drawn) => { // the water bowl is still the drawn one
    c.save(); c.beginPath(); c.rect(172, 584, 82, 76); c.clip(); c.drawImage(drawn.cv, drawn.x, drawn.y, drawn.w, drawn.h); c.restore();
    stand(c, 'bowl', 129, 643, 80); words(c, 'MINE', 129, 630, 14, '#2b3a55');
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
NK.pictured = (id, drawn) => {
  const [file, x, y, w, h, fn, more] = PLACES[id] || []; if (!img[file]) return null;
  const cv = Object.assign(document.createElement('canvas'), { width: Math.ceil(w * RES), height: Math.ceil(h * RES) }), c = cv.getContext('2d');
  c.imageSmoothingQuality = 'high'; c.scale(RES, RES); c.translate(-x, -y); fn(c, id === 'bowls' ? drawn() : null);
  return { cv, x, y, w, h, ...more };
};

const load = async id => { const i = new Image(); i.src = `art/${id}.webp`; await i.decode(); img[id] = i; };
// Resolves when everything has loaded or failed.
NK.picturesReady = Promise.allSettled(FILES.map(load)).then(() => NK.repaint(Object.keys(PLACES)));
}
