// Everything you can see in the room. Drawn with canvas shapes, no image files.
{
const NK = globalThis.NK ||= {};
const { W, H, FLOOR, SPOT } = NK;

const INK = '#2a1c3d';
const C = {
  wall: '#6f78d6', wallDark: '#636bc7', panel: '#8d95e6', trim: '#f3ecff',
  floor: '#e2a978', floorDark: '#d0925f', rug: '#f6e4d3', rugEdge: '#e4556d',
  sofa: '#1f9d93', sofaLight: '#35b8ac', sofaDark: '#167c75',
  wood: '#a4603c', woodLight: '#c27b50', woodDark: '#7d4529',
  cat: '#f58a2c', catDark: '#d4661a', cream: '#fff1dc', pink: '#ff9aa8',
  skin: '#c98662', skinDark: '#b06f4d', hair: '#43283a', sweater: '#e4556d', sweaterDark: '#c43f58', jeans: '#3c4a86',
};

const line = (c, w = 5) => { c.strokeStyle = INK; c.lineWidth = w; c.lineJoin = c.lineCap = 'round'; };
const path = (c, build, fill, w = 5) => {
  c.beginPath(); build(c);
  if (fill) { c.fillStyle = fill; c.fill(); }
  if (w) { line(c, w); c.stroke(); }
};
const box = (c, x, y, w, h, r, fill, lw = 5) => path(c, k => k.roundRect(x, y, w, h, r), fill, lw);
const oval = (c, x, y, rx, ry, fill, lw = 5, rot = 0) => path(c, k => k.ellipse(x, y, rx, ry, rot, 0, 7), fill, lw);
const poly = (c, pts, fill, lw = 5) => path(c, k => { pts.forEach(([x, y], i) => i ? k.lineTo(x, y) : k.moveTo(x, y)); k.closePath(); }, fill, lw);
// A limb: a thick inked line with a coloured line inside it.
const limb = (c, pts, w, fill) => {
  const go = () => { c.beginPath(); c.moveTo(...pts[0]); pts.length === 3 ? c.quadraticCurveTo(...pts[1], ...pts[2]) : c.lineTo(...pts[1]); c.stroke(); };
  line(c, w + 9); go(); c.strokeStyle = fill; c.lineWidth = w; go();
};

// ---------- the parts of the room that never move ----------
NK.drawRoom = c => {
  c.fillStyle = C.wall; c.fillRect(0, 0, W, H);
  c.fillStyle = C.wallDark;
  for (let x = 0; x < W; x += 88) c.fillRect(x, 0, 44, 480);
  c.fillStyle = C.panel; c.fillRect(0, 480, W, 130);
  c.fillStyle = C.trim; c.fillRect(0, 470, W, 14); c.fillRect(0, 596, W, 18);
  c.fillStyle = C.floor; c.fillRect(0, 612, W, H - 612);
  c.fillStyle = C.floorDark;
  for (const y of [640, 676, 712]) c.fillRect(0, y, W, 3);
  for (let i = 0; i < 26; i++) c.fillRect((i * 337) % W, [614, 643, 679][i % 3], 3, 30);

  // rug under the sofa
  oval(c, 1240, 668, 440, 34, C.rugEdge, 0); oval(c, 1240, 666, 405, 25, C.rug, 0);

  // front door
  box(c, 34, 190, 176, 424, 8, C.woodDark); box(c, 48, 204, 148, 410, 4, C.wood);
  box(c, 68, 232, 108, 130, 6, C.woodLight, 4); box(c, 68, 396, 108, 150, 6, C.woodLight, 4);
  oval(c, 178, 408, 9, 9, '#ffd35c', 4);

  // window
  box(c, 610, 110, 270, 300, 10, C.trim);
  // curtain rail
  box(c, 560, 88, 370, 14, 7, C.woodDark, 4);

  // family portrait: the important member is centred
  box(c, 390, 170, 130, 160, 6, '#ffd35c'); box(c, 406, 186, 98, 128, 2, '#bfe4ea', 4);

  // shelves
  for (const [x, y, w] of [[990, 310, 190], [1240, 200, 240]]) {
    poly(c, [[x + 26, y + 16], [x + 44, y + 16], [x + 26, y + 46]], C.woodDark, 4);
    poly(c, [[x + w - 26, y + 16], [x + w - 44, y + 16], [x + w - 26, y + 46]], C.woodDark, 4);
    box(c, x, y, w, 18, 5, C.woodLight);
  }
  // books on the lower shelf's near end
  [['#e4556d', 58], ['#ffd35c', 50], ['#35b8ac', 62]].forEach(([f, h], i) => box(c, 996 + i * 17, 310 - h, 17, h, 3, f, 4));

  // sofa
  box(c, 905, 430, 410, 180, 30, C.sofa);
  for (const x of [925, 1110]) box(c, x, 446, 182, 110, 18, C.sofaLight, 4);
  for (const x of [930, 1270]) box(c, x, 606, 20, 28, 4, C.woodDark, 4);
  box(c, 920, 543, 380, 66, 16, C.sofaLight);
  path(c, k => { k.moveTo(1110, 548); k.lineTo(1110, 606); }, null, 4);

  // side table
  box(c, 1364, 552, 16, 86, 4, C.woodDark, 4); box(c, 1500, 552, 16, 86, 4, C.woodDark, 4);
  box(c, 1340, 535, 200, 20, 6, C.woodLight);

  // TV stand
  box(c, 1636, 530, 340, 104, 8, C.wood);
  for (const x of [1652, 1812]) { box(c, x, 548, 148, 70, 5, C.woodLight, 4); oval(c, x + 74, 583, 6, 6, '#ffd35c', 3); }
  box(c, 1780, 512, 50, 20, 3, INK, 0); box(c, 1650, 300, 312, 214, 12, INK);

  // scratching post, almost unused
  box(c, 2000, 624, 130, 18, 6, C.woodDark); box(c, 2086, 440, 36, 186, 6, '#e8cfa4');
  for (let y = 456; y < 620; y += 14) path(c, k => { k.moveTo(2088, y); k.lineTo(2120, y + 5); }, null, 2);
  box(c, 2062, 424, 84, 20, 8, C.sweater);

  // food mat
  box(c, 84, 634, 150, 12, 6, C.sweater, 4);
};

// ---------- the cat ----------
// Origin is between the ears' base and chin, facing the viewer.
function catHead(c, { mood = 'calm', blink = false, look = 0, ear = 0, chew = 0, mouth = null, blep = false, dirt = false, t = 0 }) {
  const flat = { panic: .55, guilty: .62, stink: .5, evil: .18, spook: -.12 }[mood] || 0; // ears tell you everything
  for (const s of [-1, 1]) {
    c.save(); c.scale(s, 1); c.rotate(flat + (s === 1 ? ear : 0));
    path(c, k => { k.moveTo(9, -24); k.lineTo(31, -47); k.lineTo(37, -10); k.closePath(); }, C.cat);
    poly(c, [[17, -26], [28, -38], [31, -18]], C.pink, 0);
    c.restore();
  }
  oval(c, 0, 0, 39, 32, C.cat);
  c.save(); c.beginPath(); c.ellipse(0, 0, 37, 30, 0, 0, 7); c.clip();
  oval(c, 0, 24, 27, 19, C.cream, 0);
  for (const x of [-9, 0, 9]) poly(c, [[x - 3.5, -33], [x + 3.5, -33], [x, x ? -17 : -12]], C.catDark, 0);
  for (const s of [-1, 1]) for (const y of [-2, 8]) poly(c, [[s * 40, y - 3], [s * 40, y + 4], [s * 28, y]], C.catDark, 0);
  c.restore();
  const eye = s => {
    const x = s * 15 + look * 2;
    if (blink || mood === 'sleep' || mood === 'yawn' || mood === 'oneeye' && s < 0) { path(c, k => k.arc(x, -2, 8, .2, Math.PI - .2), null, 4); return; }
    if (mood === 'cute') {
      oval(c, x, -2, 13, 14.5, INK, 0); oval(c, x - 4, -7, 5, 5.5, '#fff', 0); oval(c, x + 4, 4, 3, 3, '#fff', 0); return;
    }
    if (mood === 'bliss') { path(c, k => k.arc(x, 2, 8, Math.PI + .2, -.2), null, 4); return; }
    if (mood === 'guilty') { // all white, with a pupil that would rather be elsewhere
      oval(c, x, -3, 13, 14.5, '#e9f27a', 3.5); oval(c, x + look * 3.4, -2, 3, 4.5, INK, 0); oval(c, x + look * 3.4 - 1, -4, 1.1, 1.3, '#fff', 0); return;
    }
    if (mood === 'spook') { oval(c, x, -3, 12.5, 13.5, '#e9f27a', 3.5); oval(c, x + look * 2, -4, 9, 10, INK, 0); oval(c, x + look * 2 - 3, -8, 3, 3, '#fff', 0); return; }
    if (mood === 'whistle') { oval(c, x, -2, 11, 11, '#e9f27a', 3.5); oval(c, x + look * 3.5, -7, 4.5, 5, INK, 0); return; }
    if (mood === 'stink' || mood === 'oneeye') { // half a lid, all the contempt
      c.save(); c.beginPath(); c.rect(x - 16, -2, 32, 20); c.clip();
      oval(c, x, -2, 11, 10, '#e9f27a', 3.5); oval(c, x + look * 4, 0, 3, 7, INK, 0); c.restore();
      path(c, k => { k.moveTo(x - 13, mood === 'stink' ? -2 - s : -2); k.lineTo(x + 13, mood === 'stink' ? -2 + s : -2); }, null, 5); return;
    }
    const wide = mood === 'panic' || mood === 'chatter';
    oval(c, x, -2, wide ? 12 : 10, wide ? 13 : 10, '#e9f27a', 3.5);
    oval(c, x + look * 3, -2, wide ? 2.5 : mood === 'evil' ? 2.6 : 4.5, wide ? 5 : 7.5, INK, 0);
    if (mood === 'evil' || mood === 'smug') {
      c.save(); c.beginPath(); c.ellipse(x, -2, 12, 12, 0, 0, 7); c.clip();
      poly(c, [[x - 15, -18], [x + 15, -18], [x + 15, s < 0 ? -2 : -9], [x - 15, s < 0 ? -9 : -2]], C.cat, 3.5); c.restore();
    }
  };
  eye(-1); eye(1);
  poly(c, [[-5, 8], [5, 8], [0, 13]], C.pink, 3);
  if (dirt) {
    for (const [x, y, r] of [[-3, 9, 8], [-24, 14, 5], [17, 17, 6], [22, -15, 5]]) oval(c, x, y, r, r * .75, C.woodDark, 0);
    c.save(); c.translate(-6, -33); c.rotate(-.35); path(c, k => { k.moveTo(0, 0); k.quadraticCurveTo(-15, -14, -4, -30); k.quadraticCurveTo(12, -16, 0, 0); }, '#59b86e', 3.5); c.restore();
  }
  if (mouth && !chew) for (const s of [-1, 1]) oval(c, s * 20, 13, 15, 12, C.cream, 3.5); // cheeks full of evidence
  if (chew) { for (const s of [-1, 1]) oval(c, s * 17, 15 + chew * 3, 14, 11, C.cream, 3.5); }
  if (mood === 'chatter') { const j = Math.abs(Math.sin(performance.now() / 28)) * 5; oval(c, 0, 19 + j / 2, 8, 3 + j, '#a42a48', 3.5); for (const s of [-1, 1]) poly(c, [[s * 6 - 2, 15], [s * 6 + 2, 15], [s * 6, 20]], '#fff', 0); }
  else if (mood === 'yawn') { oval(c, 0, 21, 11, 13, '#a42a48', 3.5); oval(c, 0, 28, 6, 5, C.pink, 0); }
  else if (mouth) { path(c, k => { k.moveTo(-11, 17); k.lineTo(11, 17); }, null, 4); limb(c, [[12, 20], [34, 30]], 6, C.cream); oval(c, -8, 23, 23, 13, '#d9813b', 4, .12); }
  else if (mood === 'meow') oval(c, 0, 20, 7, 8, '#a42a48', 3.5);
  else if (mood === 'guilty') path(c, k => { k.moveTo(-12, 20); k.quadraticCurveTo(-8, 14, -4, 19); k.quadraticCurveTo(0, 23, 4, 18); k.quadraticCurveTo(8, 14, 12, 20); }, null, 3.5);
  else if (mood === 'whistle') oval(c, 9, 20, 4, 4.5, '#a42a48', 3.5);
  else if (mood === 'spook') oval(c, 0, 19, 3.5, 4, '#a42a48', 3.5);
  else if (mood === 'stink') path(c, k => { k.moveTo(-10, 21); k.quadraticCurveTo(-4, 14, 0, 17); k.quadraticCurveTo(4, 14, 10, 21); }, null, 3.5);
  else path(c, k => { k.moveTo(-9, 16); k.quadraticCurveTo(-4, 21, 0, 14); k.quadraticCurveTo(4, 21, mood === 'evil' || mood === 'smug' ? 13 : 9, mood === 'evil' || mood === 'smug' ? 13 : 16); }, null, 3);
  if (blep) { path(c, k => { k.moveTo(-5, 17); k.lineTo(5, 17); k.lineTo(5, 24); k.arc(0, 24, 5, 0, Math.PI); k.closePath(); }, '#ff7f93', 3); }
  if (mood === 'guilty') { const k = (t * .6) % 1; c.globalAlpha = 1 - k * k; path(c, q => { const y = -26 + k * 30; q.moveTo(-34, y - 11); q.quadraticCurveTo(-26, y + 2, -34, y + 4); q.quadraticCurveTo(-42, y + 2, -34, y - 11); }, '#9be3f5', 3); c.globalAlpha = 1; }
  c.strokeStyle = '#fff'; c.lineWidth = 2;
  for (const s of [-1, 1]) for (const d of [-3, 3]) { c.beginPath(); c.moveTo(s * 24, 12 + d * .4); c.lineTo(s * 50, 10 + d * 2.2); c.stroke(); }
}

function drawCat(c, g, t, calm) {
  const { cat, owner } = g;
  const s = cat.settled, moving = Math.abs(cat.vx) > 20 && cat.on, act = g.freeze ? g.freeze.id : cat.anim === 'scratch' ? 'scratch' : g.active;
  if (g.freeze) t = 5.05; // not one whisker moves
  const blink = (t % 3.7) < .13 && act !== 'bird' && cat.anim !== 'chatter';
  let mood = 'calm';
  if (g.face > 0) mood = 'cute';
  else if (cat.carried || g.scold) mood = 'panic';
  else if (g.meowWait > .35 || act === 'bowl') mood = 'meow';
  else if (s === 'sun' || s === 'bed' || s === 'rug') mood = 'sleep';
  else if (s === 'lap' || s === 'box' || s === 'tv') mood = 'smug';
  else if (act && act !== 'bump') mood = 'evil';
  const A = cat.anim, at = cat.animT, idle = cat.idle > 4 && !g.night?.awake ? (cat.idle - 4) % 26 : -1;
  const shifty = act && act !== 'bump' && g.attention.state === 'suspicious';
  if (mood === 'calm' && A === 'smug') mood = 'smug';
  if (A === 'chatter' || act === 'bird') mood = 'chatter';
  if (g.freeze) mood = 'panic';
  if (A === 'slowblink') mood = at > .35 && at < 1.25 ? 'sleep' : 'calm';
  if (A === 'splat') mood = 'panic';
  if (A === 'groom') mood = 'bliss';
  if (A === 'gulp' && g.face <= 0) mood = 'bliss';
  if (A === 'caught') mood = 'panic';
  // Still standing at the scene, with the evidence.
  const crime = g.scold && !moving && cat.on && !s && g.face <= 0 && Math.abs(cat.x - g.scold.x) < 8 ? g.scold : null;
  const toOwner = (Math.sign(owner.x - cat.x) || 1) * cat.dir;
  const blameless = crime && !crime.midAct && A !== 'caught'; // it was like this when I got here
  let gaze = null;
  if (crime && at > .45) { mood = blameless ? 'whistle' : 'guilty'; gaze = blameless ? -toOwner : at < .8 ? 0 : at < 1.5 ? toOwner * 1.7 : at < 1.9 ? -toOwner * 1.7 : 0; }
  const eyed = g.attention.state, walking = moving && !act && !g.scold && !cat.carried && !g.night;
  const slink = walking && eyed === 'suspicious', strut = walking && eyed === 'watching' && g.canSee();
  if (strut && mood === 'calm') { mood = 'whistle'; gaze = -toOwner; }
  if (slink) gaze = Math.sin(t * 9) * 1.6;
  const sulk = A === 'sulk' && !moving && cat.on;
  if (sulk) { mood = 'stink'; gaze = -1; }
  if (A === 'stretch') mood = at < .9 ? 'yawn' : 'bliss';
  if (A === 'biscuits') mood = 'bliss';
  const posing = owner.react === 'photo' && owner.reactT > 1.1 && s === 'sun';
  if (posing) { mood = 'oneeye'; gaze = toOwner; }
  // Something is in that corner. It is not. It might be.
  const haunted = idle > 14 && idle < 19.5;
  if (haunted) { mood = idle > 18.2 ? 'panic' : 'spook'; gaze = Math.sin(idle * 1.3); }
  if (idle > 8 && idle < 9.6) mood = 'yawn'; else if (idle > 1 && idle < 6) mood = 'bliss';
  const chew = A === 'gulp' ? 1 + Math.sin(at * 18) : 0;
  const swing = calm ? 0 : Math.sin(t * (g.scold || mood === 'chatter' ? 18 : 6)) * 8;
  c.save(); c.translate(cat.x, cat.y); c.scale(cat.dir, 1);
  if (A === 'land') { const q = Math.sin(at / .18 * Math.PI) * .16; c.scale(1 + q, 1 - q); }
  const spinning = A === 'flop' && !calm && cat.flop.id === 'spin' && at < cat.flop.lands;
  const stuck = crime?.midAct && crime.id === 'scratch';
  if (haunted && idle > 18.2 && idle < 18.6 && !calm) c.translate(0, -Math.sin((idle - 18.2) / .4 * Math.PI) * 34);
  if (A === 'caught' && !stuck) { // straight up, all fur
    const k = Math.min(1, at / .45); c.translate(calm ? 0 : Math.sin(t * 60) * 2, -Math.sin(k * Math.PI) * 46); c.scale(1.12, 1.08);
  }
  const head = (x, y, look = 1, rot = 0) => { c.save(); c.translate(x, y); c.rotate(rot); catHead(c, { mood, blink, look: gaze ?? (shifty ? Math.sin(t * 9) * 1.6 : look), t: calm ? 0 : t, dirt: cat.dirty, blep: idle > 6 && idle < 8 || idle > 9.6 && idle < 14, chew, mouth: cat.mouth, ear: (t % 5.3) < .2 ? .16 : 0 }); if (g.bell) { path(c, k => k.arc(0, 4, 32, .75, Math.PI - .75), null, 9); path(c, k => k.arc(0, 4, 32, .8, Math.PI - .8), null, 0); c.strokeStyle = '#d92f45'; c.lineWidth = 4; c.stroke(); oval(c, 0, 41, 9, 9, '#ffd35c', 3.5); oval(c, 0, 44, 2, 2.5, INK, 0); } c.restore(); };
  const stripes = (x, y) => { for (let i = 0; i < 3; i++) stripe(c, x + i * 15, y); };
  const paw = (x, y) => oval(c, x, y, 10, 7, C.cream, 4);

  if (cat.carried) { // the long cat
    limb(c, [[-8, 112], [-26, 130], [-18 + swing, 158]], 11, C.cat);
    limb(c, [[-13, 104], [-15 + swing * .4, 142]], 14, C.cat); limb(c, [[13, 104], [15 + swing * .4, 142]], 14, C.cat);
    paw(-15 + swing * .4, 146); paw(15 + swing * .4, 146);
    box(c, -27, 6, 54, 112, 26, C.cat); oval(c, 0, 66, 15, 40, C.cream, 0);
    limb(c, [[-24, 32], [-44, 40]], 13, C.cat); limb(c, [[24, 32], [44, 40]], 13, C.cat);
    head(0, 0, 0);
  } else if (A === 'flop' && !calm && !spinning) {
    const { id, lands, length } = cat.flop, after = Math.max(0, (at - lands) / (length - lands));
    const squash = after ? Math.sin(after * Math.PI) * .28 : 0;
    c.scale(1 + squash, 1 - squash);
    if (id === 'timber') { // rise, teeter, topple, flump
      const k = at / lands, fall = Math.max(0, Math.min(1, (k - .62) / .38));
      c.translate(-20 * fall, 0); c.rotate(k < .62 ? Math.sin(k * 19) * .1 : fall * fall * 1.45); mood = k < .62 ? 'cute' : 'bliss';
      limb(c, [[-14, -10], [-46, -16], [-52, -48]], 12, C.cat);
      path(c, q => q.ellipse(0, -46, 27, 46, 0, 0, 7), C.cat); oval(c, 9, -42, 12, 30, C.cream, 0);
      paw(-10, -2); paw(12, -2);
      limb(c, [[-16, -70], [-34, -100 - fall * 14]], 12, C.cat); limb(c, [[18, -70], [40, -104 + fall * 10]], 12, C.cat);
      head(4, -100, 0);
    } else if (id === 'melt') { // bones are optional
      const k = Math.min(1, at / lands), m = k * k * (3 - 2 * k), wob = Math.sin(at * 11) * 3 * (1 - m); mood = k < .35 ? 'calm' : 'sleep';
      limb(c, [[-20 - 28 * m, -12], [-56 - 24 * m, -8], [-60 - 32 * m, -34 + 26 * m]], 12, C.cat);
      path(c, q => q.ellipse(-8 * m + wob, -38 + 21 * m, 32 + 28 * m, 40 - 22 * m, 0, 0, 7), C.cat);
      oval(c, 8, -34 + 22 * m, 15 + 12 * m, 26 - 19 * m, C.cream, 0);
      paw(-4 - 40 * m, -3); paw(20 + 54 * m, -3);
      head(6 + 38 * m + wob, -86 + 62 * m, 0, .1 * m);
    } else nap(c, 'croissant', { at, t, calm, head, paw, stripes });
  } else if ((s === 'sun' || s === 'bed' || s === 'rug') && !spinning) {
    // The pose they landed in, then a new one every so often.
    const order = ['sprawl', 'puddle', 'croissant'], first = Math.max(0, ['timber', 'melt', 'spin'].indexOf(cat.flop?.id));
    const n = posing ? 0 : Math.floor(cat.settledT / 9), since = cat.settledT % 9;
    if (n && since < .35 && !calm) { const q = Math.sin(since / .35 * Math.PI) * .14; c.scale(1 - q, 1 + q); }
    nap(c, s === 'bed' ? 'croissant' : order[(first + n) % 3], { at, t, calm, head, paw, stripes });
  } else if (s === 'lap' && A === 'biscuits') { // kneading, with feeling
    const l = calm ? 0 : Math.max(0, Math.sin(t * 7)) * 13, r = calm ? 9 : Math.max(0, -Math.sin(t * 7)) * 13;
    path(c, k => { k.moveTo(-56, 0); k.quadraticCurveTo(-66, -62, -14, -58); k.quadraticCurveTo(44, -58, 36, 0); k.closePath(); }, C.cat); stripes(-38, -54);
    head(24, -70 - (l + r) * .25, 1, (l - r) * .008);
    limb(c, [[14, -30], [26, -8 - l]], 13, C.cat); paw(28, -4 - l); limb(c, [[32, -28], [50, -8 - r]], 13, C.cat); paw(52, -4 - r);
  } else if (s === 'lap') { // loaf
    path(c, k => { k.moveTo(-56, 0); k.quadraticCurveTo(-62, -52, -10, -54); k.quadraticCurveTo(48, -54, 46, 0); k.closePath(); }, C.cat); stripes(-34, -50);
    paw(20, -4); paw(38, -4); head(28, -52);
  } else if (sulk) { // the back of a cat, on principle
    const over = at > 1.6 && at < 3.4;
    limb(c, [[20, -10], [54, -4], [66, -14 - Math.max(0, swing) * 2.4]], 12, C.cat);
    path(c, k => { k.moveTo(-36, 0); k.quadraticCurveTo(-44, -66, 0, -74); k.quadraticCurveTo(42, -64, 34, 0); k.closePath(); }, C.cat);
    for (const y of [-52, -36, -20]) poly(c, [[-15, y - 4], [15, y - 4], [0, y + 7]], C.catDark, 0);
    if (over) head(-4, -86, -1); else catBack(c, 0, -86, (t % 2.1) < .15 ? .2 : 0);
  } else if (A === 'stretch' && !moving && cat.on) { // front down, rear up, everything creaks
    const k = calm ? 1 : Math.sin(Math.min(1, at / 1.3) * Math.PI);
    limb(c, [[-42, -56 - 12 * k], [-70, -84], [-62, -112 - swing * .4]], 12, C.cat);
    for (const x of [-46, -32]) { limb(c, [[x, -44 - 10 * k], [x, -7]], 13, C.cat); paw(x + 3, -4); }
    path(c, q => { q.moveTo(-60, -44 - 16 * k); q.quadraticCurveTo(-52, -78 - 12 * k, -18, -62 - 4 * k); q.quadraticCurveTo(26, -54 + 26 * k, 40, -44 + 22 * k); q.quadraticCurveTo(38, -18 + 8 * k, 10, -22 + 4 * k); q.quadraticCurveTo(-34, -20 - 14 * k, -60, -44 - 16 * k); }, C.cat);
    for (const x of [24, 38]) { limb(c, [[x, -26 + 8 * k], [x + 16 + 28 * k, -7]], 13, C.cat); paw(x + 20 + 30 * k, -4); }
    head(44, -74 + 34 * k, 1, -.2 * k);
  } else if (blameless) { // sitting, admiring the ceiling
    limb(c, [[-24, -10], [-56, -4], [-60, -32 + swing]], 12, C.cat);
    path(c, k => { k.moveTo(-34, 0); k.quadraticCurveTo(-42, -66, 2, -74); k.quadraticCurveTo(38, -64, 32, 0); k.closePath(); }, C.cat);
    oval(c, 8, -32, 15, 26, C.cream, 0); paw(-2, -4); paw(20, -4); head(6, -86, 0, -.16);
  } else if (s === 'tv' || g.face > 0 || act === 'bowl' || act === 'bird') { // sitting, upright, blameless
    limb(c, [[-24, -10], [-56, -4], [-60, -32 + swing]], 12, C.cat);
    path(c, k => { k.moveTo(-34, 0); k.quadraticCurveTo(-42, -66, 2, -74); k.quadraticCurveTo(38, -64, 32, 0); k.closePath(); }, C.cat);
    oval(c, 8, -32, 15, 26, C.cream, 0);
    paw(-2, -4); paw(20, -4); if (act === 'bird') head(8, -84, 1, -.3); else head(6, -86, .4, g.face > 0 ? Math.sin(t * 3) * .12 : 0);
  } else if (A === 'splat' && !moving) { // landed. technically.
    limb(c, [[-48, -14], [-80, -18], [-92, -8]], 12, C.cat);
    path(c, k => k.ellipse(-8, -17, 58, 19, 0, 0, 7), C.cat); stripes(-40, -34);
    for (const [x, y] of [[-66, -3], [-44, 0], [40, 0], [74, -3]]) paw(x, y);
    head(42, -28, 0, .1);
  } else if ((idle >= 0 || A === 'groom' && !moving) && cat.on) { // nothing to do, so wash
    const washing = A === 'groom' || idle > 1 && idle < 6;
    const lick = washing ? Math.sin(t * (A === 'groom' ? 20 : 9)) * 5 : 0;
    limb(c, [[-24, -10], [-56, -4], [-60, -32 + swing]], 12, C.cat);
    path(c, k => { k.moveTo(-34, 0); k.quadraticCurveTo(-42, -66, 2, -74); k.quadraticCurveTo(38, -64, 32, 0); k.closePath(); }, C.cat);
    oval(c, 8, -32, 15, 26, C.cream, 0); paw(-2, -4);
    head(6, -86 + lick * .5, 1, idle > 8 && idle < 9.6 ? -.25 : lick * .02);
    if (washing) { limb(c, [[24, -44], [46, -56], [28, -68 + lick]], 12, C.cat); oval(c, 24, -72 + lick, 10, 9, C.cream, 4); } else paw(20, -4);
  } else if (act === 'scratch' || act === 'plant' || stuck) { // up on the hind legs
    const tug = stuck && !calm && (t % .9) < .3 ? Math.sin((t % .9) / .3 * Math.PI) * 9 : 0; // the claws are in there for good
    c.translate(-tug, 0);
    const rake = stuck ? 0 : Math.sin(t * 22) * 13;
    limb(c, [[-24, -12], [-56, -6], [-58, -34]], 12, C.cat);
    c.save(); c.rotate(.18);
    path(c, k => k.ellipse(0, -44, 28, 48, 0, 0, 7), C.cat); oval(c, 13, -40, 11, 30, C.cream, 0); c.restore();
    paw(-14, -4); paw(12, -4);
    limb(c, [[18, -66], [48 + tug, -66 + rake]], 13, C.cat); limb(c, [[20, -52], [48 + tug, -52 - rake]], 13, C.cat);
    head(16, -100, 1);
  } else {
    if (spinning) { // round and round first
      if (at < 1.35) { const q = Math.cos(at / 1.35 * Math.PI * 4); c.scale(Math.sign(q || 1) * Math.max(.2, Math.abs(q)), 1); }
      else { const k = (at - 1.35) / .5; c.translate(0, -Math.sin(k * Math.PI) * 26); c.scale(1 + k * .1, 1 - k * .3); }
      mood = at < 1.35 ? 'calm' : 'bliss';
    }
    if (slink) c.scale(1.08, .78);
    const step = moving || spinning && at < 1.35 ? Math.sin(t * 19) * 15 : 0;
    const air = !cat.on, up = cat.vy < 0, puff = g.scold ? 9 : 0;
    const bob = moving ? Math.abs(Math.sin(t * 19)) * 4 : calm ? 0 : Math.sin(t * 2.4) * 1.2;
    c.save();
    if (air) { c.translate(0, -10); c.rotate(up ? -.35 : .22); }
    limb(c, [[-46, -46 - bob], [-80, -56], [-74 + swing * .6, -92 - swing * .5]], 12 + puff * 1.6, C.cat);
    if (A === 'caught') for (const x of [-46, -28, -10, 8]) poly(c, [[x - 9, -60], [x - 5, -84], [x + 9, -62]], C.cat, 4);
    const leg = (x, d) => { limb(c, [[x, -26], [x + d, -7]], 13, C.cat); paw(x + d + 3, -4); };
    leg(-34, air ? -16 : -step); leg(24, air ? 18 : step);
    path(c, k => k.roundRect(-56, -66 - bob, 102, 46, 23), C.cat);
    c.save(); c.beginPath(); c.roundRect(-54, -64 - bob, 98, 42, 21); c.clip(); oval(c, 0, -20 - bob, 46, 11, C.cream, 0); c.restore();
    stripes(-32, -62 - bob);
    leg(-44, air ? -20 : step);
    if (crime?.midAct && (crime.id === 'glass' || crime.id === 'vase')) { // the paw goes back very, very slowly
      const r = 34 * (1 - Math.max(0, Math.min(1, (at - 1) / 1.6)));
      limb(c, [[34, -36], [38 + r, -30 + (34 - r) * .7]], 13, C.cat); paw(42 + r, -30 + (34 - r) * .76);
    } else if (act === 'glass' || act === 'vase' || act === 'plate' || act === 'bump') {
      const reach = Math.sin(t * 9) * 10; limb(c, [[34, -36], [60 + reach, -30]], 13, C.cat); paw(66 + reach, -30);
    } else leg(34, air ? 24 : -step);
    head(46, (slink ? -62 : strut ? -84 : -76) - bob, 1, air ? (up ? .2 : -.12) : strut ? -.14 : 0);
    c.restore();
  }
  c.restore();
}
// Ways to be asleep.
function nap(c, pose, { at, t, calm, head, paw, stripes }) {
  const b = calm ? 0 : Math.sin(t * 2) * 2, dream = !calm && (t % 6) < 1.1 ? Math.sin(t * 30) * 5 : 0;
  if (pose === 'croissant') {
    path(c, k => k.ellipse(0, -27 - b / 2, 60, 29 + b / 2, 0, 0, 7), C.cat); stripes(-28, -52);
    head(34, -26, 0, .12);
    limb(c, [[-52, -14], [-10, 6], [30, -5]], 12, C.cat);
  } else if (pose === 'puddle') {
    limb(c, [[-54, -12], [-84, -6], [-96, -6]], 12, C.cat);
    path(c, k => k.ellipse(-8, -17 - b / 2, 60 + b, 18 + b / 2, 0, 0, 7), C.cat); stripes(-40, -33);
    for (const [x, y] of [[-66, -3], [-40, 0], [74, -3]]) paw(x + (x > 0 ? dream * .6 : 0), y);
    head(44, -24, 0, .1);
  } else { // belly to the ceiling: a trap
    limb(c, [[-52, -14], [-78, -4], [-98, -14 + b]], 12, C.cat);
    path(c, k => k.ellipse(-6, -25 - b / 2, 56, 25 + b / 2, 0, 0, 7), C.cat); oval(c, -4, -34 - b / 2, 42, 15, C.cream, 0);
    limb(c, [[-38, -36], [-54, -62], [-48 + dream, -78]], 13, C.cat); paw(-48 + dream, -80);
    limb(c, [[-20, -40], [-16, -62], [-24 - dream, -76]], 13, C.cat); paw(-24 - dream, -78);
    limb(c, [[14, -40], [14, -60], [2, -58 + dream * .5]], 12, C.cat); paw(1, -58 + dream * .5);
    head(50, -30, 0, 2.55);
    limb(c, [[26, -42], [32, -68], [20, -74 - dream * .5]], 12, C.cat); paw(19, -74 - dream * .5);
  }
}
function catBack(c, x, y, ear) {
  c.save(); c.translate(x, y);
  for (const s of [-1, 1]) { c.save(); c.scale(s, 1); c.rotate(.5 + (s > 0 ? ear : 0)); poly(c, [[9, -24], [31, -47], [37, -10]], C.catDark); c.restore(); }
  oval(c, 0, 0, 39, 32, C.cat);
  for (const px of [-11, 0, 11]) poly(c, [[px - 4, -30], [px + 4, -30], [px, px ? -10 : 0]], C.catDark, 0);
  c.restore();
}
function stripe(c, x, y) {
  c.strokeStyle = C.catDark; c.lineWidth = 6; c.lineCap = 'round';
  c.beginPath(); c.moveTo(x, y + 2); c.quadraticCurveTo(x + 4, y + 9, x, y + 17); c.stroke();
}

// ---------- the human ----------
// The other human is drawn the same way, with themselves in the owner's place.
const drawMate = (c, g, t, calm) => { if (g.mate) drawOwner(c, Object.create(g, { owner: { value: g.mate }, headDir: { value: null } }), t, calm); };
// The two of them, in house clothes: her with her hood up, him in a black tee.
const LOOKS = { her: { ...C, skin: '#ad6a49', skinDark: '#8f5237', jeans: '#5b5f7d', sleeve: C.sweater }, him: { ...C, sweater: '#443d55', sweaterDark: '#352f44', jeans: '#8a90a8', skin: '#cf9670', skinDark: '#b47c58', hair: '#2f2030', sleeve: '#cf9670' } };
const looks = NK.looks = who => LOOKS[who] || LOOKS.her;
const beard = (c, x, y, k = 1) => { c.globalAlpha = .82; path(c, q => { q.moveTo(x - 46 * k, y - 16 * k); q.quadraticCurveTo(x - 30 * k, y + 4 * k, x - 12 * k, y - 1 * k); q.quadraticCurveTo(x, y - 6 * k, x + 12 * k, y - 1 * k); q.quadraticCurveTo(x + 30 * k, y + 4 * k, x + 46 * k, y - 16 * k); q.lineTo(x + 46 * k, y + 40 * k); q.lineTo(x - 46 * k, y + 40 * k); q.closePath(); }, looks('him').hair, 0); c.globalAlpha = 1; };
function drawOwner(c, g, t, calm) {
  const o = g.owner, state = g.attention.state, him = o.who === 'him', C = looks(o.who);
  const sit = o.sitting, carry = g.cat.carried, angry = !!g.scold;
  const lookDir = g.headDir ? g.headDir : state === 'away' && !angry ? o.dir : Math.sign(g.cat.x - o.x) || o.dir;
  const face = angry || o.walking ? (Math.sign(g.cat.x - o.x) && angry ? Math.sign(g.cat.x - o.x) : o.dir) : o.dir;
  const bob = calm ? 0 : o.walking ? Math.abs(Math.sin(t * 8)) * 5 : Math.sin(t * 1.8) * 1.5;
  c.save(); c.translate(o.x, sit ? 552 : FLOOR + 6); c.scale(face, 1);
  const hip = sit ? -14 : -150, step = o.walking ? Math.sin(t * 8) * 30 : 0;
  if (sit) {
    for (const d of [0, 16]) { limb(c, [[d - 4, hip], [58 + d, hip + 2]], 32, C.jeans); limb(c, [[60 + d, hip + 4], [62 + d, 76]], 28, C.jeans); box(c, 44 + d, 74, 54, 20, 10, C.trim, 5); }
  } else {
    for (const s of [-1, 1]) { limb(c, [[s * 14, hip], [s * 16 + s * step * .4, hip / 2], [s * 16 + s * step, -18]], 30, C.jeans); box(c, s * 16 + s * step - 20, -20, 54, 20, 10, C.trim, 5); }
  }
  const R = o.react, rt = o.reactT, wrecked = o.task === 'exhausted', groggy = g.isGroggy(), tired = wrecked || groggy || g.patience < 30;
  const wake = wrecked && g.night ? g.night.t : 0, jolt = wrecked && wake < .7, drag = wrecked && wake > 2.7 && wake < 4.5, deadpan = wrecked && wake >= 4.5;
  const over = Math.max(0, Math.min(1, (wake - 7.3) / .45)), topple = over * over * 1.32;
  // The first offence is a tragedy, the next two are an outrage, and after that it is Tuesday.
  const gasp = angry && g.scold.times === 0 && g.scold.t < .7, resigned = angry && g.scold.times >= 3, furious = angry && !gasp && !resigned;
  const dozing = o.dozing, nod = calm ? .3 : .3 + Math.sin(t * 1.3) * .06, pull = drag ? Math.sin((wake - 2.7) / 1.8 * Math.PI) : 0;
  const hop = R === 'startle' && rt < .35 && !calm ? Math.sin(rt / .35 * Math.PI) * 26 : 0;
  const top = hip - 122 - bob - hop + (tired ? 6 : 0) + (dozing ? 5 : 0) + (resigned ? 8 : 0); // shoulders
  if (topple) { c.translate(0, hip); c.rotate(topple); c.translate(0, -hip); }
  // Trying to see round a cat-shaped television.
  if (g.cat.settled === 'tv' && o.task === 'tv') { c.translate(0, hip); c.rotate(calm ? .12 : Math.sin(t * 1.9) * .2); c.translate(0, -hip); }
  const arm = (a, b, d, back) => { limb(c, [a, b, d], 23, him ? back ? C.skinDark : C.skin : back ? C.sweaterDark : C.sweater); if (him) limb(c, [a, [a[0] + (b[0] - a[0]) * .55, a[1] + (b[1] - a[1]) * .55]], 27, back ? C.sweaterDark : C.sweater); oval(c, d[0], d[1], 13, 13, C.skin); };
  const S = [[-30, top + 26], [28, top + 26]];
  const flail = furious && !calm ? Math.sin(t * 16) * 12 : 0;
  // arm behind the body
  if (carry) arm(S[0], [10, top + 70], [30, top + 96], true);
  else if (gasp || drag || jolt) arm(S[0], [-64, top + 34], [-36, top - 22 + pull * 14], true);
  else if (R === 'yawn') arm(S[0], [-66, top - 6], [-46, top - 66], true);
  else if (resigned || dozing) arm(S[0], [-52, top + 64], [-40, top + 108], true);
  else if (angry) arm(S[0], [-70, top + 4], [-62, top - 44 + flail], true);
  else if (R === 'startle') arm(S[0], [-64, top + 40], [-34, top - 18], true);
  else if (R === 'melt') arm(S[0], [-50, top + 56], [4, top + 34], true);
  else if (o.task === 'sweep') arm(S[0], [0, top + 80], [48, top + 76 + Math.sin(t * 7) * 6], true);
  else arm(S[0], [-52, top + 64], [sit ? -18 : -44, top + 112], true);

  path(c, k => { k.moveTo(-42, hip + 12); k.quadraticCurveTo(-48, top + 6, -22, top); k.lineTo(22, top); k.quadraticCurveTo(48, top + 6, 42, hip + 12); k.closePath(); }, C.sweater);
  if (!him) { path(c, k => { k.moveTo(-26, hip + 4); k.lineTo(-18, hip - 24); k.lineTo(22, hip - 24); k.lineTo(30, hip + 4); }, C.sweaterDark, 3.5); for (const x of [-7, 9]) path(c, k => { k.moveTo(x, top + 6); k.lineTo(x + 1, top + 36); }, null, 3.5); }

  // head
  c.save(); c.translate(2, top - 42 + bob * .3); const L = lookDir * face; c.rotate(topple ? -.2 : dozing ? nod * L : drag ? -.16 * pull * L : resigned ? .1 * L : R === 'yawn' ? -.24 * L * Math.sin(Math.min(1, rt / 3) * Math.PI) : R === 'photo' ? .1 * L : gasp || jolt || deadpan ? 0 : R === 'sneeze' ? L * (rt < 1.1 ? -.12 - rt * .28 : .5 - (rt - 1.1) * .5) : R === 'melt' ? Math.sin(t * 4) * .1 - .08 : R === 'facepalm' ? .16 + Math.sin(t * 5) * .06 : wrecked ? (calm ? .1 : Math.sin(t * 1.1) * .12) : state === 'suspicious' || R === 'baffled' ? .12 * L : 0);
  if (tired || hop || gasp) for (const [x, y, a, b] of [[-38, -30, -58, -44], [-22, -44, -34, -68], [22, -44, 36, -66], [38, -28, 58, -38]]) path(c, k => { k.moveTo(x, y); k.quadraticCurveTo(a, y - 8, a + 4, b); }, null, wrecked ? 7 : 5);
  if (jolt) for (const [x, y] of [[-46, -8], [-32, -40], [0, -50], [32, -38], [46, -6]]) limb(c, [[x, y], [x * 1.6, y * 1.5 - 8]], 5, C.hair);
  box(c, -13, 22, 26, 26, 6, C.skinDark);
  if (him) { oval(c, 0, -5, 42, 43, '#8b6353'); path(c, k => { k.moveTo(-39, -20); k.quadraticCurveTo(-34, -53, 0, -54); k.quadraticCurveTo(34, -53, 39, -20); k.closePath(); }, C.hair); } else { path(c, k => { k.moveTo(-50, 32); k.quadraticCurveTo(-62, -58, 0, -62); k.quadraticCurveTo(62, -58, 50, 32); k.quadraticCurveTo(0, 56, -50, 32); }, C.sweater); oval(c, L * 4, -1, 43, 43, C.sweaterDark, 4); }
  path(c, k => k.ellipse(L * 7, 3, 35, 36, 0, 0, 7), C.skin);
  c.save(); c.beginPath(); c.ellipse(L * 7, 3, 35, 36, 0, 0, 7); c.clip(); oval(c, L * 2, him ? -41 : -35, 44, 22, C.hair, 0); if (him) beard(c, L * 12, 22); c.restore();
  const looking = state === 'watching' || angry || R === 'startle', ex = L * 12, bl = (t % 4.3) < .12 && !R;
  const windup = R === 'sneeze' && rt < 1.1, burst = R === 'sneeze' && !windup;
  if (burst && !calm) for (let i = 0; i < 9; i++) { const k = (rt - 1.1) / .8; c.globalAlpha = 1 - k; oval(c, ex + L * (20 + k * (60 + i * 9)), 22 + (i - 4) * k * 13, 4, 4, '#fff', 2.5); c.globalAlpha = 1; }
  const soft = R === 'sneeze' || R === 'blink' && rt > .7 && rt < 1.8 || R === 'melt' || R === 'facepalm';
  for (const s of [-1, 1]) {
    const x = ex + s * 13;
    if (tired && !angry) path(c, k => k.arc(x, 9, 9, .4, Math.PI - .4), null, 3); // bags
    if (gasp || jolt) { oval(c, x, 1, 10, 12, '#fff', 3.5); oval(c, x + L * 1.5, 2, 2.5, 3, INK, 0); }
    else if (drag) { oval(c, x, 6 + pull * 4, 9, 9 + pull * 7, '#f2a0a0', 3.5); oval(c, x, 3, 8, 8, '#fff', 0); oval(c, x, -1, 3, 3.5, INK, 0); }
    else if (topple || dozing || R === 'yawn') path(c, k => k.arc(x, 0, 8, .2, Math.PI - .2), null, 4);
    else if (deadpan || resigned) { // beyond anger
      const tw = !calm && s > 0 && (t % 1.7) < .25 ? Math.sin(t * 60) * 1.5 : 0;
      oval(c, x, 3, 9, 8, '#fff', 3.5); oval(c, x + L * 3, 5, 3, 3.5, INK, 0); c.fillStyle = C.skinDark; c.fillRect(x - 10, -8, 20, 9 + tw); path(c, k => { k.moveTo(x - 10, 1 + tw); k.lineTo(x + 10, 1 + tw); }, null, 4);
    } else if (R === 'photo' && s < 0) path(c, k => { k.moveTo(x - 7, 3); k.lineTo(x + 7, 3); }, null, 4);
    else if (wrecked) { // one eye has not reported for duty
      if (s < 0) path(c, k => { k.moveTo(x - 7, 2); k.lineTo(x + 7, 3); }, null, 4.5);
      else { oval(c, x, 2, 9, 8, '#fff', 3.5); oval(c, x, 5, 3, 3, INK, 0); c.fillStyle = C.skinDark; c.fillRect(x - 9, -7, 18, 8); path(c, k => { k.moveTo(x - 9, 1); k.lineTo(x + 9, 1 + (calm ? 0 : Math.sin(t * 7))); }, null, 4); }
    } else if (soft) path(c, k => R === 'melt' ? k.arc(x, 6, 7, Math.PI + .2, -.2) : (k.moveTo(x - 7, 4), k.lineTo(x + 7, 4)), null, 4);
    else if (bl) path(c, k => { k.moveTo(x - 6, 3); k.lineTo(x + 6, 3); }, null, 4);
    else { oval(c, x, 2, 7.5, looking ? 9.5 : 6.5, '#fff', 3.5); oval(c, x + L * 2.5, looking ? 3 : (o.task === 'phone' || o.task === 'eat' ? 5 : 2), 3.5, 4, INK, 0); }
    const inner = furious ? 5 : gasp || jolt || drag ? -4 : 0, up = gasp || jolt ? -7 : drag ? -4 : state === 'suspicious' && s > 0 ? -6 : 0;
    path(c, k => { k.moveTo(x - 8, -12 + (s < 0 ? -inner : inner) + up); k.lineTo(x + 8, -12 + (s < 0 ? inner : -inner) + up); }, null, 4.5);
  }
  path(c, k => { k.moveTo(ex + L * 1, 8); k.lineTo(ex + L * 7, 14); k.lineTo(ex, 15); }, null, 3);
  if (R === 'melt') for (const s of [-1, 1]) oval(c, ex + s * 24, 14, 7, 5, '#ff9aa8aa', 0);
  if (gasp || jolt) oval(c, ex, 28, 7, 10, '#8d2240', 3.5);
  else if (drag) oval(c, ex, 28 + pull * 4, 8, 3 + pull * 8, '#8d2240', 3.5);
  else if (R === 'yawn') oval(c, ex, 26, 12, 4 + 11 * Math.sin(Math.min(1, rt / 3) * Math.PI), '#8d2240', 3.5);
  else if (dozing || topple) { oval(c, ex, 26, 6, 5 + Math.sin(t * 1.3) * 2, '#8d2240', 3.5); if (dozing) path(c, k => { k.moveTo(ex + 6, 28); k.quadraticCurveTo(ex + 9, 35, ex + 7, 38); }, null, 2.5); }
  else if (deadpan || resigned) path(c, k => { k.moveTo(ex - 9, 26); k.lineTo(ex + 9, 26); }, null, 4.5);
  else if (R === 'photo') path(c, k => { k.arc(ex, 19, 10, .1, Math.PI - .1); k.closePath(); }, '#8d2240', 3.5);
  else if (angry) oval(c, ex, 27, 11, 8, '#8d2240', 3.5);
  else if (windup || burst) oval(c, ex, 27, windup ? 8 : 13, windup ? 5 + rt * 5 : 9, '#8d2240', 3.5);
  else if (R === 'startle') oval(c, ex, 28, 8, 10, '#8d2240', 3.5);
  else if (R === 'melt') path(c, k => { k.arc(ex, 19, 11, .1, Math.PI - .1); k.closePath(); }, '#8d2240', 3.5);
  else if (wrecked) path(c, k => { k.moveTo(ex - 9, 26); k.quadraticCurveTo(ex - 4, 20, ex, 26); k.quadraticCurveTo(ex + 5, 31, ex + 9, 25); }, null, 4);
  else if (R === 'blink' || g.lapped() || g.affection > 65 && state !== 'suspicious') path(c, k => k.arc(ex, 19, 9, .3, Math.PI - .3), null, 4);
  else path(c, k => { k.moveTo(ex - 7, 25); k.lineTo(ex + 7, state === 'suspicious' ? 22 : 25); }, null, 4);
  c.restore();

  // arm in front, with whatever it is holding
  const front = (b, d) => arm(S[1], b, d);
  if (carry) front([56, top + 60], [62, top + 88]);
  else if (gasp || drag || jolt) front([66, top + 34], [47, top - 22 + pull * 14]);
  else if (topple || resigned) front([54, top + 62], [46, top + 108]);
  else if (R === 'photo') { front([66, top + 30], [76, top - 22]); box(c, 66, top - 62, 24, 42, 5, INK, 4); oval(c, 82, top - 54, 4, 4, '#bfe4ea', 0); oval(c, 72, top - 24, 10, 8, C.skin, 4); }
  else if (R === 'yawn') front([64, top + 30], [30, top + 4]);
  else if (angry) front([72, top + 10], [84, top - 34 - flail]);
  else if (R === 'startle') front([66, top + 38], [38, top - 18]);
  else if (R === 'melt') front([54, top + 56], [14, top + 32]);
  else if (R === 'facepalm') front([64, top + 22], [16, top - 40]);
  else if (R === 'sneeze') front([66, top + 30], [rt < 1.1 ? 34 : 50, top - 6]);
  else if (R === 'baffled') front([72, top + 40], [36, top - 74 + Math.sin(t * 14) * 4]);
  else if (wrecked) front([40, top + 70], [58, hip - 2]);
  else if (g.lapped()) front([54, top + 76], [18 + (dozing || calm ? 0 : Math.sin(t * 4) * 16), top + 52]);
  else if (groggy && sit && o.task === 'tv') { // coffee, held like a rope
    box(c, 52, top + 44, 30, 34, 6, C.trim, 4); path(c, k => k.arc(84, top + 60, 8, -1.4, 1.4), null, 4); front([50, top + 88], [58, top + 66]);
    for (const x of [60, 72]) path(c, k => { const y = top + 34, w = calm ? 0 : Math.sin(t * 3 + x) * 4; k.moveTo(x, y); k.quadraticCurveTo(x + 6 + w, y - 10, x + w, y - 20); }, null, 2.5);
  }
  else if (o.task === 'phone') { box(c, 46, top + 26, 24, 42, 5, INK, 4); front([56, top + 92], [52, top + 66]); }
  else if (o.task === 'eat') {
    const lift = Math.max(0, Math.sin(t * 1.7)) * 46; path(c, k => { k.moveTo(56, top + 86 - lift); k.lineTo(44, top + 58 - lift); }, null, 5); front([60, top + 84], [58, top + 90 - lift]);
  } else if (o.task === 'guard') { // one finger on the trigger
    c.save(); c.translate(88, top + 34); c.scale(g.flags?.turned ? -1 : 1, 1); NK.sprayBottle(c); c.restore(); front([62, top + 74], [84, top + 46]);
  } else if (o.task === 'tv') { front([54, top + 80], [60, top + 82]); box(c, 60, top + 64, 34, 12, 4, INK, 0); }
  else if (o.task === 'sweep') {
    const w = Math.sin(t * 7) * 22; path(c, k => { k.moveTo(48, top - 6); k.lineTo(64 + w, -26); }, null, 12); poly(c, [[50 + w, -34], [80 + w, -34], [92 + w, 0], [38 + w, 0]], '#ffd35c'); front([60, top + 60], [50, top + 48]);
  } else if (o.task === 'water') { poly(c, [[58, top + 70], [96, top + 70], [92, top + 112], [62, top + 112]], C.sofaLight); path(c, k => { k.moveTo(94, top + 100); k.lineTo(120, top + 72); }, null, 7); front([52, top + 50], [64, top + 78]); }
  else if (o.task === 'fill') { box(c, 48, top + 70, 44, 60, 5, '#ffd35c'); front([54, top + 70], [54, top + 96]); }
  else front([54, top + 62], [46, top + 112]);
  c.restore();
}

// Asleep on the sofa, under a blanket. Each stage of the serenade digs them in deeper.
function drawSleeper(c, g, t, calm) {
  const him = g.owner.who === 'him', C = looks(g.owner.who), stage = g.night.stage, breath = calm ? 0 : Math.sin(t * 1.7) * 5, flat = g.cat.settled === 'bed' ? g.cat.animT - g.cat.flop.lands : -1, oof = flat > 0 && flat < .9, toss = stage && !calm && g.meowWait > .2 ? Math.sin(t * 40) * 3 : 0;
  c.save(); c.translate(toss, oof && !calm ? Math.sin(flat / .9 * Math.PI) * 5 : 0);
  box(c, 936, 508, 118, 38, 18, C.trim);
  const n = g.night, plug = () => { c.save(); c.translate(...(n.rolled ? [4, -4] : [43, 2])); if (n.plug) { oval(c, 0, 0, 9, 8, '#ff8a3c', 4); oval(c, 2, -2, 3, 2.5, '#ffc39a', 0); } c.restore(); };
  if (n.rolled && stage < 2) { // the back of a head
    c.save(); c.translate(996, 492); c.rotate(-1.15 + (stage ? .12 : 0));
    if (!him) oval(c, -4, -50, 20, 18, C.hair); oval(c, 0, -6, 43, 44, C.hair); path(c, k => { k.moveTo(-20, -30); k.quadraticCurveTo(-34, 0, -18, 24); }, null, 3);
    oval(c, 4, -4, 14, 16, C.skin, 4); path(c, k => k.arc(4, -4, 7, 2, 5.4), null, 3); plug(); c.restore();
  } else if (stage < 2) {
    c.save(); c.translate(996, 492); c.rotate(-1.15 + (stage ? .12 : 0));
    if (!him) oval(c, -4, -50, 20, 18, C.hair); oval(c, 0, -6, 43, 44, C.hair); oval(c, 6, 4, 34, 35, C.skin); if (him) { c.save(); c.beginPath(); c.ellipse(6, 4, 32, 33, 0, 0, 7); c.clip(); beard(c, 9, 20); c.restore(); }
    for (const x of [-4, 22]) { if (oof) { oval(c, x, 0, 9, 10, '#fff', 3.5); oval(c, x, 0, 2.5, 3, INK, 0); } else path(c, k => k.arc(x, 0, 7, .2, Math.PI - .2), null, 4); path(c, k => { k.moveTo(x - 7, -12); k.lineTo(x + 7, -12 + (stage ? (x < 0 ? 5 : -5) : 0)); }, null, 4); }
    if (flat > .9) path(c, k => k.arc(10, 18, 8, .3, Math.PI - .3), null, 4); else oval(c, 10, 24, oof ? 9 : 6, oof ? 10 : stage ? 3 : 5 + breath * .5, '#8d2240', 3.5); if (n.plug !== undefined) { oval(c, 41, 2, 9, 11, C.skin, 4); plug(); } c.restore();
  } else { oval(c, 962, 494, 24, 20, C.hair); limb(c, [[1070, 500], [1040, 446], [1000, 462]], 23, C.sleeve); c.save(); c.translate(1000, 486); c.rotate(-.12); box(c, -56, -34, 112, 44, 20, '#fff'); c.restore(); oval(c, 1002, 458, 13, 13, C.skin); }
  path(c, k => { k.moveTo(1020, 550); k.quadraticCurveTo(1030, 480 - breath, 1110, 480 - breath); k.quadraticCurveTo(1200, 490, 1262, 484); k.quadraticCurveTo(1300, 490, 1300, 550); k.closePath(); }, '#ffd35c');
  for (const x of [1090, 1150, 1210]) path(c, k => { k.moveTo(x, 492 - breath * .5); k.lineTo(x - 5, 547); }, null, 3);
  const kick = calm ? 0 : Math.sin(t * (stage ? 9 : 1.2)) * 5;
  if (n.foot === undefined) oval(c, 1296, 506 + kick, 13, 19, C.trim, 5);
  else if (n.foot) { // out for some air
    c.save(); c.translate(1288, 508); c.rotate(-.1 + kick * .012); const sole = n.bare ? C.skin : '#e4556d';
    limb(c, [[-20, 4], [10, 0]], 24, sole); path(c, k => { k.moveTo(2, 12); k.quadraticCurveTo(-2, -44, 18, -48); k.quadraticCurveTo(34, -44, 30, -14); k.quadraticCurveTo(28, 14, 2, 14); k.closePath(); }, sole);
    if (n.bare) for (const [x, y, r] of [[8, -48, 5], [16, -52, 5], [23, -51, 5.5], [31, -46, 7]]) oval(c, x, y, r, r, C.skin, 3.5);
    else { for (const y of [-30, -14]) path(c, k => { k.moveTo(6, y); k.lineTo(29, y + 2); }, null, 0); c.fillStyle = C.cream; c.fillRect(7, -32, 20, 6); c.fillRect(6, -18, 22, 6); }
    c.restore();
  }
  c.restore();
  if (!stage) for (let i = 0; i < 3; i++) { const k = ((t * .35 + i / 3) % 1); c.globalAlpha = 1 - k; text(c, 'Z', 1030 + k * 60 + i * 4, 440 - k * 90, 20 + k * 20, '#fff', '"Lilita One"'); c.globalAlpha = 1; }
}
// Held by its middle, front to the right.
NK.sprayBottle = c => {
  path(c, k => { k.moveTo(-13, 34); k.lineTo(13, 34); k.lineTo(13, 2); k.quadraticCurveTo(12, -8, 5, -10); k.lineTo(-5, -10); k.quadraticCurveTo(-12, -8, -13, 2); k.closePath(); }, '#6cc7e0', 4); box(c, -8, 8, 16, 14, 2, '#fff', 0);
  poly(c, [[-10, -24], [18, -24], [18, -14], [6, -10], [-10, -10]], '#e4556d', 4); poly(c, [[18, -23], [26, -21], [26, -16], [18, -15]], '#fff', 3); path(c, k => { k.moveTo(9, -10); k.quadraticCurveTo(14, -4, 11, 3); }, null, 4);
};
const heart = (c, x, y, r) => path(c, k => { k.moveTo(x, y + r); k.bezierCurveTo(x - r * 2, y - r * .4, x - r * .8, y - r * 1.5, x, y - r * .4); k.bezierCurveTo(x + r * .8, y - r * 1.5, x + r * 2, y - r * .4, x, y + r); }, '#ff5b7a', 4);

// ---------- props that change ----------
const sprite = {
  glass(c, x, y, spin = 0) { c.save(); c.translate(x, y - 20); c.rotate(spin); poly(c, [[-13, -22], [13, -22], [10, 20], [-10, 20]], '#d9f3f7', 4); poly(c, [[-10, -8], [10, -8], [8, 17], [-8, 17]], '#6cc7e0', 0); c.restore(); },
  vase(c, x, y, spin = 0) { c.save(); c.translate(x, y - 32); c.rotate(spin);
    for (const [a, f] of [[-16, '#ff9aa8'], [2, '#ffd35c'], [18, '#fff']]) { path(c, k => { k.moveTo(0, -20); k.lineTo(a, -52); }, null, 4); oval(c, a, -56, 10, 10, f, 4); }
    path(c, k => { k.moveTo(-9, -28); k.quadraticCurveTo(-9, -16, -22, -4); k.quadraticCurveTo(-26, 24, -11, 32); k.lineTo(11, 32); k.quadraticCurveTo(26, 24, 22, -4); k.quadraticCurveTo(9, -16, 9, -28); k.closePath(); }, '#bfe4ea'); path(c, k => { k.moveTo(-22, 6); k.quadraticCurveTo(0, 16, 22, 6); }, null, 4); c.restore(); },
};

function text(c, s, x, y, size, fill = INK, font = 'Nunito') { c.font = `800 ${size}px ${font}, sans-serif`; c.fillStyle = fill; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(s, x, y); }

function bubble(c, s, x, y, view, { thought = false, size = 21, fill = '#fff', color = INK } = {}) {
  c.font = `800 ${size}px Nunito, sans-serif`;
  const words = s.split(' '), lines = ['']; const max = Math.min(300, view.w - 60);
  for (const w of words) { const n = (lines.at(-1) + ' ' + w).trim(); if (c.measureText(n).width > max && lines.at(-1)) lines.push(w); else lines[lines.length - 1] = n; }
  const w = Math.max(...lines.map(l => c.measureText(l).width)) + 34, h = lines.length * size * 1.25 + 20;
  const bx = Math.max(view.x + w / 2 + 8, Math.min(view.x + view.w - w / 2 - 8, x)), by = Math.max((view.y || 0) + h + 6, y);
  if (thought) { oval(c, bx + (x - bx) * .6, by + 9, 8, 7, fill, 4); oval(c, bx + (x - bx) * .85, by + 23, 5, 4, fill, 3.5); }
  box(c, bx - w / 2, by - h, w, h, thought ? 24 : 12, fill, 4);
  if (!thought) { const tx = Math.max(bx - w / 2 + 24, Math.min(bx + w / 2 - 24, x)); c.fillStyle = fill; path(c, k => { k.moveTo(tx - 9, by); k.lineTo(tx + 2, by + 17); k.lineTo(tx + 11, by); }, fill, 4); c.fillRect(tx - 7, by - 5, 16, 6); }
  lines.forEach((l, i) => text(c, l, bx, by - h + 10 + size * .66 + i * size * 1.25, size, color));
}

function sky(clock) {
  if (clock < 8 * 60) return ['#ffc8a2', '#ffe9c4'];
  if (clock < 17 * 60) return ['#7fd0f2', '#d3f2fb'];
  if (clock < 19 * 60) return ['#f0728f', '#ffc27a'];
  return ['#27235c', '#4c448f'];
}

// view: { x, w } in room units. particles: [{ x, y, text, life, color }]
NK.drawScene = (c, g, view, t, { calm, particles, playing, shot = false, layers = {} }) => {
  const { props, cat, owner } = g;
  // window glass and weather
  const [a, b] = sky(g.clock), grad = c.createLinearGradient(0, 120, 0, 400); grad.addColorStop(0, a); grad.addColorStop(1, b);
  box(c, 624, 124, 242, 272, 4, grad, 4);
  if (g.clock > 19 * 60) { for (const [x, y] of [[660, 160], [720, 210], [830, 150], [800, 250]]) oval(c, x, y, 3, 3, '#fff', 0); oval(c, 812, 200, 20, 20, '#fff4cf', 0); }
  else {
    oval(c, 690 + (t * 4) % 120, 190, 32, 13, '#ffffffcc', 0);
    poly(c, [[626, 394], [626, 345], [700, 322], [790, 350], [864, 330], [864, 394]], '#59b86e', 0);
  }
  layers.window?.();
  box(c, 739, 122, 12, 276, 0, C.trim, 0); box(c, 622, 252, 246, 12, 0, C.trim, 0);
  if (g.bird.here && !g.night) { // a suspicious bird, on the crossbar, unbothered
    const worry = g.active === 'bird', hop = calm ? 0 : Math.abs(Math.sin(t * (worry ? 14 : 3))) * (worry ? 9 : 5), y = 238 - hop;
    for (const x of [796, 804]) path(c, k => { k.moveTo(x, y + 8); k.lineTo(x, y + 15); }, null, 3);
    poly(c, [[818, y - 4], [840, y - 12], [838, y + 4]], '#c43f58', 4); oval(c, 803, y, 20, 14, C.sweater, 4); oval(c, 786, y - 14, 12, 12, C.sweater, 4);
    poly(c, [[776, y - 17], [762, y - 12], [776, y - 8]], '#ffd35c', 3); oval(c, 783, y - 16, worry ? 4 : 2.5, worry ? 4 : 2.5, worry ? '#fff' : INK, worry ? 3 : 0);
    if (worry) for (const s of [-1, 1]) path(c, k => { k.moveTo(806, y - 6); k.lineTo(806 + s * 16, y - 26 - Math.sin(t * 30) * 8); }, null, 5);
  } box(c, 600, 398, 290, 16, 5, C.trim, 4);
  for (const s of [-1, 1]) path(c, k => { const x = 745 + s * 185, i = 745 + s * 110; k.moveTo(x, 100); k.lineTo(i, 100); k.quadraticCurveTo(i + s * 8, 260, i + s * 38, 440); k.lineTo(x, 440); k.closePath(); }, '#ffd35c');

  // The portrait. After the first arrest it is a mugshot.
  c.save(); c.beginPath(); c.rect(408, 188, 94, 124); c.clip();
  const wanted = g.caughtCount > 0;
  if (wanted) for (const y of [206, 226, 246, 266]) { c.fillStyle = '#7fb4bf'; c.fillRect(408, y, 94, 4); }
  c.translate(455, wanted ? 252 : 290); c.scale(.8, .8); catHead(c, { mood: wanted ? 'panic' : 'smug' }); c.restore();
  if (wanted) { box(c, 418, 284, 74, 24, 3, INK, 0); text(c, 'NO KITTY', 455, 297, 15, '#fff'); }

  // television
  const on = g.tvOn ?? (owner.task === 'tv' || owner.task === 'eat');
  box(c, 1662, 312, 288, 188, 6, on ? '#8fe0ea' : '#3b2d52', 0);
  if (on) {
    c.save(); c.beginPath(); c.rect(1662, 312, 288, 188); c.clip();
    c.fillStyle = '#59b86e'; c.fillRect(1662, 440, 288, 60);
    const mx = 1700 + (calm ? 90 : (t * 60) % 260), my = calm ? 432 : 432 - Math.abs(Math.sin(t * 6)) * 14; // nature programme: mouse
    path(c, k => { k.moveTo(mx - 24, my); k.quadraticCurveTo(mx - 46, my - 14, mx - 52, my + 6); }, null, 4);
    oval(c, mx, my, 27, 17, '#b9b2c9', 4); oval(c, mx + 14, my - 15, 10, 10, C.pink, 4); oval(c, mx + 19, my - 2, 3, 3, INK, 0); c.restore();
  }

  // bowls
  path(c, k => { k.moveTo(96, 612); k.lineTo(162, 612); k.lineTo(152, 638); k.lineTo(106, 638); k.closePath(); }, '#bfe4ea', 4);
  oval(c, 129, 612, 32, 7, C.woodDark, 4); oval(c, 129, 610, 24, 5, C.woodLight, 0);
  path(c, k => { k.moveTo(176, 614); k.lineTo(228, 614); k.lineTo(220, 638); k.lineTo(184, 638); k.closePath(); }, '#fff', 4); oval(c, 202, 614, 25, 6, '#6cc7e0', 4);

  // plant
  const lean = calm ? 0 : Math.sin(t * 1.3) * 5 + (g.active === 'plant' ? Math.sin(t * 24) * 6 : 0);
  c.save(); if (!props.plant) { c.translate(500, 640); c.rotate(.28); c.translate(-500, -640); }
  for (const [dx, h, w] of [[-62, 120, 18], [-34, 175, 22], [0, 205, 24], [36, 170, 22], [66, 115, 18]])
    path(c, k => { const tx = 500 + dx * 1.35 + lean, ty = 566 - h; k.moveTo(500, 570); k.quadraticCurveTo(500 + dx * .5 - w * 1.5, 566 - h * .6, tx, ty); k.quadraticCurveTo(500 + dx * .5 + w * 1.5, 566 - h * .45, 500, 570); }, dx % 4 ? '#3fa85c' : '#59b86e', 4);
  poly(c, [[452, 572], [548, 572], [536, 638], [464, 638]], '#e07a4a'); box(c, 445, 558, 110, 20, 6, '#f0905e'); c.restore();

  // things on surfaces
  if (props.plate) { oval(c, 1395, 531, 34, 7, '#fff', 4); }
  if (props.chicken) { limb(c, [[1398, 519], [1424, 509]], 6, C.cream); oval(c, 1388, 518, 21, 13, '#d9813b', 4, -.15); }
  const nudge = (g.progress.glass || 0) / 2.4;
  if (props.glass) sprite.glass(c, 1492 + nudge * 40, 535);
  if (props.vase) sprite.vase(c, 1428 + (g.progress.vase || 0) / 1.6 * 36, 200, g.active === 'vase' ? Math.sin(t * 18) * .08 : 0);
  if (g.done.has('scratch') || g.progress.scratch > .5) for (const x of [914, 924, 934]) path(c, k => { k.moveTo(x, 500); k.lineTo(x - 3, 566); }, null, 4);

  for (const m of g.messes) {
    if (m.id === 'plant') { oval(c, m.x, 640, 46, 10, C.woodDark, 4); for (const d of [-60, 58, 72]) oval(c, m.x + d, 640, 5, 4, C.woodDark, 0); }
    else { oval(c, m.x, 644, 44, 7, '#6cc7e0aa', 0); for (const [d, r] of [[-30, 0], [-8, .5], [14, 1], [34, .2]]) { c.save(); c.translate(m.x + d, 636); c.rotate(r); poly(c, [[-9, 6], [0, -11], [9, 6]], m.id === 'vase' ? '#bfe4ea' : '#e9fafd', 3.5); c.restore(); } }
  }

  const sun = g.sunbeam();
  const beam = (light, pool) => { // most of it behind the cat, so a sunlit face stays readable
    if (!sun) return;
    poly(c, [[650, 396], [840, 396], [sun.x2, 650], [sun.x1, 650]], light, 0); if (pool) oval(c, sun.x, 648, 78, 13, pool, 0);
  };

  // what the human can see
  if (g.attention.state === 'watching' && !cat.carried && !shot) {
    const hy = owner.sitting ? 380 : 330, a = Math.atan2(cat.y - 45 - hy, cat.x - owner.x);
    const at = turn => [owner.x + Math.cos(a + turn) * 800, hy + Math.sin(a + turn) * 800];
    poly(c, [[owner.x, hy], at(-.17), at(.17)], g.canSee() ? '#ff5b5b3d' : '#ffd35c38', 0);
  }

  const boxBack = () => { poly(c, [[262, 560], [398, 560], [390, 640], [270, 640]], '#a9733f'); };
  const boxFront = () => { poly(c, [[258, 582], [402, 582], [396, 642], [264, 642]], '#d9a066'); poly(c, [[258, 582], [240, 606], [250, 610], [264, 594]], '#c48a50', 4); poly(c, [[402, 582], [420, 606], [410, 610], [396, 594]], '#c48a50', 4); text(c, 'FRAGILE', 330, 614, 19, '#7d4529', '"Lilita One"'); };
  const night = g.night;
  if (night) { // hole: the chapters leave the window bright, and add their own moonlight
    c.fillStyle = '#1b1450b8'; c.beginPath(); c.rect(0, 0, W, H); if (night.hole) c.rect(626, 126, 238, 268); c.fill('evenodd');
    if (!night.hole) poly(c, [[650, 396], [840, 396], [960, 650], [700, 650]], '#bcd0ff30', 0);
  }
  layers.props?.();
  drawMate(c, g, t, calm);
  boxBack();
  beam('#fff2a840', '#fff2a8b0');
  const inBox = cat.settled === 'box';
  if (inBox) { c.save(); c.translate(0, -26); drawCatPeek(c, g, t); c.restore(); }
  boxFront();
  if (!night && cat.settled !== 'lap' && (cat.on === 'back' || cat.on === 'shelfA' || cat.on === 'shelfB')) { drawCat(c, g, t, calm); drawOwner(c, g, t, calm); layers.lap?.(); }
  else { night && !night.awake ? drawSleeper(c, g, t, calm) : drawOwner(c, g, t, calm); layers.lap?.(); if (!inBox) { if (cat.on === 'floor') oval(c, cat.x, FLOOR + 3, 56, 8, '#2a1c3d30', 0); drawCat(c, g, t, calm); } }
  beam('#fff2a826');
  if (cat.settled === 'bed' && cat.animT > cat.flop.lands + 1) { const k = calm ? 1 : Math.min(1, (cat.animT - cat.flop.lands - 1) / .5); limb(c, [[1036, 520], [1052, 466 - 16 * (1 - k)], [1052 + 62 * k, 474 - 26 * Math.sin(k * Math.PI)]], 21, C.sweater); oval(c, 1052 + 62 * k, 474 - 26 * Math.sin(k * Math.PI), 13, 13, C.skin); }
  if (owner.dozing && !calm) for (let i = 0; i < 3; i++) { const k = (t * .35 + i / 3) % 1; c.globalAlpha = 1 - k; text(c, 'Z', owner.x + 50 + k * 50, 330 - k * 80, 20 + k * 18, '#fff', '"Lilita One"'); c.globalAlpha = 1; }
  if (owner.react === 'photo' && !calm && owner.reactT > 1.05 && owner.reactT < 1.35) { c.globalAlpha = .75 * (1 - (owner.reactT - 1.05) / .3); c.fillStyle = '#fff'; c.fillRect(view.x, 0, view.w, H); c.globalAlpha = 1; }
  if (cat.anim === 'flop' && cat.animT > cat.flop.lands && !calm) { const k = (cat.animT - cat.flop.lands) / (cat.flop.length - cat.flop.lands); for (const s of [-1, 1]) for (const q of [0, 1]) { c.globalAlpha = 1 - k; oval(c, cat.x + s * (60 + k * 46 + q * 12), cat.y - 8 - q * 16 * k, 13 - k * 5, 10 - k * 4, '#fff', 3); c.globalAlpha = 1; } }
  if (owner.react === 'melt' && !calm) for (let i = 0; i < 3; i++) { const k = (t * .8 + i / 3) % 1; c.globalAlpha = 1 - k; heart(c, owner.x + [-72, 74, 52][i] + Math.sin(t * 3 + i) * 6, (owner.sitting ? 380 : 330) - k * 90, 11); c.globalAlpha = 1; }
  for (const f of g.falling) sprite[f.id](c, f.x, f.y, f.spin);

  layers.front?.();
  if (playing && night) {
    const awake = night.awake;
    if (owner.sayT > 0) bubble(c, owner.say, awake ? owner.x : 1010, awake ? 266 : 400, view);
    if (cat.thoughtT > 0) bubble(c, cat.thought, cat.x + cat.dir * 20, cat.y - (cat.settled ? 130 : 158) + (awake && cat.x > 1050 ? 60 : 0), view, { thought: true, size: 19 });
    if (!awake) { const x = 1160, y = 446; box(c, x - 90, y - 12, 180, 24, 12, INK, 4); if (night.wake > 4) box(c, x - 87, y - 9, Math.max(18, 174 * Math.min(1, night.wake / 100)), 18, 9, '#ff5b5b', 0); text(c, 'Awake', x, y + 1, 16, '#fff'); }
  } else if (playing) {
    // paw markers over jobs still to do
    const spots = { glass: [1492, 470], plate: [1395, 480], scratch: [915, 408], plant: [500, 340], bird: [803, 196], vase: [1428, 96], tv: [1805, 280], bowl: [129, 575], lap: [1215, owner.sitting ? 300 : 0], sun: [sun?.x, sun ? 610 : 0], box: [330, 540] };
    const here = g.available();
    for (const act of NK.ACTS) {
      if (g.done.has(act.id) || here?.id === act.id || g.scold || cat.carried) continue;
      if (['glass', 'vase', 'plant'].includes(act.id) && !props[act.id] || act.id === 'plate' && !props.chicken || act.id === 'bird' && !g.bird.here) continue;
      if (act.id === 'tv' && owner.task !== 'tv') continue;
      const [x, y] = spots[act.id]; if (!y) continue;
      const dy = calm ? 0 : Math.sin(t * 3 + x) * 5;
      oval(c, x, y + dy, 18, 18, '#ffd35c', 4); oval(c, x, y + dy + 4, 6.5, 5.5, INK, 0);
      for (const [px, py] of [[-8, -2], [-3, -7], [3, -7], [8, -2]]) oval(c, x + px, y + dy + py, 2.6, 3, INK, 0);
    }
    if (here?.kind === 'tap') { const k = calm ? 1 : 1 + Math.sin(t * 12) * .06; c.save(); c.translate(cat.x, Math.min(cat.y + 24, 684)); c.scale(k, k); box(c, -78, -16, 156, 32, 16, '#ff9aa8', 4); text(c, here.verb, 0, 1, 19); c.restore(); }
    else if (here && !cat.settled) {
      const p = Math.min(1, (g.progress[here.id] || 0) / here.time), w = 118, x = cat.x, y = Math.min(cat.y + 26, 690);
      if (p > 0) { box(c, x - w / 2, y - 8, w, 18, 9, INK, 4); box(c, x - w / 2 + 2, y - 6, Math.max(14, (w - 4) * p), 14, 7, '#ffd35c', 0); }
    } else if (cat.settled) {
      const act = NK.ACT[cat.settled], p = Math.min(1, (g.progress[act.id] || 0) / act.time);
      if (p > 0 && p < 1) { const x = cat.x, y = Math.min(cat.y + 26, 690); box(c, x - 59, y - 8, 118, 18, 9, INK, 4); box(c, x - 57, y - 6, Math.max(14, 114 * p), 14, 7, '#ffd35c', 0); }
    }
    // the human's mood, over their head
    const top = owner.sitting ? 318 : 262;
    if (!cat.carried) {
      if (g.attention.state === 'watching') { oval(c, owner.x, top - 22, 26, 16, '#fff', 5); oval(c, owner.x + (Math.sign(cat.x - owner.x) || 1) * 7, top - 22, 9, 9, '#d92f45', 0); }
      else if (g.attention.state === 'suspicious') { oval(c, owner.x, top - 22, 18, 18, '#ffd35c', 5); text(c, '?', owner.x, top - 20, 26, INK, '"Lilita One"'); }
    }
    // Speak to one side when the cat is up on a shelf overhead, so the bubble never covers it.
    const overhead = cat.y < 360 && Math.abs(cat.x - owner.x) < 260, sayX = overhead ? owner.x + (cat.x > owner.x ? -190 : 190) : owner.x;
    if (owner.sayT > 0) bubble(c, owner.say, sayX, overhead ? top + 40 : top - 52, view, g.scold ? { size: 30, fill: '#d92f45', color: '#fff' } : {});
    if (cat.thoughtT > 0) bubble(c, cat.thought, cat.x + cat.dir * (cat.carried ? 130 : 20), cat.y - (cat.carried ? 70 : 158), view, { thought: true, size: 19 });
    // the human is off screen: say where, and what they are up to
    if (owner.x < view.x - 20 || owner.x > view.x + view.w + 20) {
      const left = owner.x < view.x, x = left ? view.x + 40 : view.x + view.w - 40, s = g.attention.state, y = 330, d = left ? -1 : 1;
      poly(c, [[x + d * 34, y], [x + d * 14, y - 22], [x + d * 14, y + 22]], '#fff', 4);
      oval(c, x, y, 25, 25, s === 'watching' ? '#d92f45' : s === 'suspicious' ? '#ffd35c' : '#fff', 5);
      if (s === 'watching') { oval(c, x, y, 16, 10, '#fff', 0); oval(c, x - d * 4, y, 6, 6, INK, 0); } else text(c, s === 'suspicious' ? '?' : 'zz', x, y, 22);
    }
  }
  for (const p of particles) { c.globalAlpha = Math.min(1, p.life); c.lineJoin = 'round'; c.font = '400 28px "Lilita One", sans-serif'; c.textAlign = 'center'; c.lineWidth = 7; c.strokeStyle = INK; c.strokeText(p.text, p.x, p.y); c.fillStyle = p.color; c.fillText(p.text, p.x, p.y); c.globalAlpha = 1; }
};

// Laid over a close-up, in screen pixels: dark edges, and what is being said in big letters.
NK.drawShot = (c, shot, line, w, h, t, calm) => {
  const cx = w / 2, cy = h * .45, r = Math.hypot(w, h) / 2;
  if (shot.mood === 'shock') {
    c.fillStyle = INK;
    for (let i = 0; i < 40; i++) {
      const a = i / 40 * Math.PI * 2, j = calm ? i % 3 : (i * 7 + Math.floor(t * 14)) % 5, inner = r * (.74 + j * .05), d = .035 + (i % 3) * .012;
      c.beginPath(); c.moveTo(cx + Math.cos(a) * inner, cy + Math.sin(a) * inner); c.lineTo(cx + Math.cos(a - d) * r * 1.3, cy + Math.sin(a - d) * r * 1.3); c.lineTo(cx + Math.cos(a + d) * r * 1.3, cy + Math.sin(a + d) * r * 1.3); c.fill();
    }
  }
  if (!line) return;
  let size = Math.min(w * .085, h * .1, 54), lines;
  c.font = `400 ${size}px "Lilita One", sans-serif`;
  lines = ['']; for (const word of line.split(' ')) { const n = `${lines.at(-1)} ${word}`.trim(); if (c.measureText(n).width > w * .86 && lines.at(-1)) lines.push(word); else lines[lines.length - 1] = n; }
  const pop = calm ? 1 : 1 + Math.max(0, .14 - shot.t) * 3;
  c.save(); c.translate(cx, h - size * (lines.length * 1.1 + .1)); c.scale(pop, pop); c.rotate(shot.mood === 'shock' ? -.03 : 0);
  c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.lineWidth = size * .28; c.strokeStyle = INK;
  c.fillStyle = shot.mood === 'shock' ? '#ffd35c' : '#fff';
  lines.forEach((l, i) => { c.strokeText(l, 0, i * size * 1.1 + size * .3); c.fillText(l, 0, i * size * 1.1 + size * .3); });
  c.restore();
};

// Where to point a close-up, and how much of the room to fit in it.
NK.focus = (g, who) => {
  const { cat, owner } = g;
  if (typeof who === 'object') return who;
  if (who === 'owner') return { x: owner.x + owner.dir * 10, y: owner.sitting ? 385 : 335, size: 300 };
  return { x: cat.x + cat.dir * (cat.settled ? 14 : 24), y: cat.y - (['sun', 'bed', 'rug'].includes(cat.settled) ? 42 : 74), size: 270 };
};

// For the other drawing files.
NK.pen = { INK, C, path, box, oval, poly, limb, text, bubble };

function drawCatPeek(c, g, t) {
  // Watched, the cat sinks until only the eyes are left.
  const low = g.attention.state === 'away' || g.face > 0 ? 0 : 1, mood = g.face > 0 ? 'cute' : g.scold ? 'panic' : low ? 'spook' : 'smug';
  c.translate(0, low * 17);
  limb(c, [[288, 600], [270, 560], [282 + Math.sin(t * 3) * 10, 532]], 12, C.cat);
  c.save(); c.translate(338, 574); catHead(c, { mood, blink: (t % 3.7) < .13, look: 0 }); c.restore();
  if (!low) for (const x of [312, 364]) oval(c, x, 608, 11, 8, C.cream, 4);
}
}
