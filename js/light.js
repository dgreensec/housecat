// The hour of the day, and where its light falls. The room is painted in plain colours, then this lays one
// small, blurry picture over it: the colour of the shade everywhere, and the colour of the light where it falls.
{
const NK = globalThis.NK;
const { W, H } = NK, { mix, fade } = NK.brush;
const LAMP = [1589, 300], LANTERN = [1210, 130], TV = [1664, 314, 232, 183];
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), ease = (a, b, v) => { v = clamp((v - a) / (b - a)); return v * v * (3 - 2 * v); };

// Colours by the hour, blended in between.
const at = (keys, h) => { let i = 0; while (i < keys.length - 2 && h > keys[i + 1][0]) i++; const [a, ...p] = keys[i], [b, ...q] = keys[i + 1], k = Math.round(clamp((h - a) / (b - a)) * 50) / 50; return p.map((v, j) => mix(v, q[j], k)); };
const SKY = [[7, '#8fa9dc', '#ffd2a8'], [9, '#86c2ea', '#e2f1ee'], [13, '#6fb9ea', '#d3edf5'], [16.5, '#7fb0e0', '#ffe6b4'], [18.6, '#6a5bb0', '#ff935c'], [19.6, '#2b2a6c', '#a45a8c'], [20.6, '#141c50', '#46549e'], [23, '#0f1746', '#3b4990']];
const SHADE = [[7, '#a9afd8', '#6468a4'], [9, '#cdc6ce', '#7a739f'], [13, '#d8cecb', '#857ca0'], [17, '#d3b2ac', '#715e90'], [18.7, '#b08399', '#5b4680'], [20, '#5a62a2', '#363a74'], [23, '#5560a4', '#33376f']]; // near the window, far from it
const SUN = [[7, '#ffd2a0'], [9, '#ffe0a6'], [13, '#fff0cc'], [16.5, '#ffd993'], [18.6, '#ff9f5c'], [20, '#ffd9a4'], [23, '#ffd9a4']];
const LAND = [[7, '#ffe6d2'], [9, '#ffffff'], [16.5, '#ffffff'], [18.6, '#ffae92'], [20, '#4a549c'], [23, '#424c94']];

// Chapters set their own: (story) => ({ hour, rain, lamp, lantern, open, sunAt, crescent }). open: how far the curtains are, 0 to 1.
// lantern: when it isn't lit along with the lamp. sunAt: [x, y], when the sun is part of the story.
const WEATHER = NK.WEATHER ||= {};
// What the light is doing. sun and moon: how strongly they come in through the window. sky: true if there's a sunbeam to lie in.
NK.lightOf = g => {
  const set = g.id ? WEATHER[g.id]?.(g) || {} : {}, dark = !!g.night, hour = set.hour ?? (dark ? 23 : g.clock / 60), rain = set.rain || 0, open = set.open ?? 1;
  const day = ease(6.4, 7.6, hour) * (1 - ease(18.8, 19.6, hour)), night = ease(18.9, 20.3, hour);
  const sun = (g.id ? day : day * ease(7.2, 7.9, hour) * (1 - ease(17.6, 18.05, hour))) * (1 - rain) * open;
  const lamp = set.lamp ?? (dark ? (g.night.awake ? ease(0, .5, g.night.t) : 0) : ease(18, 18.9, hour));
  const beam = !g.id && g.sunbeam(), off = clamp((13 - hour) / 6, -1, 1) * 610;
  // two shafts, one through each half of the window: [top left, top right, bottom left, bottom right]
  const shafts = beam ? [[628, 737, beam.x1 - 34, beam.x - 8], [753, 862, beam.x + 8, beam.x2 + 34]] : [[624, 737], [753, 866]].map(([a, b]) => [a, b, a + off + (a - 745) * .3, b + off + (b - 745) * .3]);
  let [near, far] = at(SHADE, hour), [light] = at(SUN, hour);
  if (rain) { near = mix(near, '#a9b4d0', rain * .8); far = mix(far, '#6a6c98', rain * .6); light = mix(light, '#ffdca8', rain); }
  if (open < 1) near = mix(far, near, open);
  return { hour, rain, open, day, night, sun, moon: night * open * (dark ? 1 : .7), lamp, lantern: set.lantern ?? lamp, sunAt: set.sunAt, crescent: set.crescent, shafts, near, far, light };
};

// ---------- the view ----------
const spot = (c, x, y, r, col, a) => { const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, fade(col, a)); g.addColorStop(.5, fade(col, a * .35)); g.addColorStop(1, fade(col, 0)); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); };
const cloud = (c, x, y) => { c.beginPath(); for (const [a, b, r] of [[0, 0, 15], [18, -8, 19], [38, 0, 15], [19, 5, 18]]) { c.moveTo(x + a + r, y + b); c.arc(x + a, y + b, r, 0, 7); } c.fill(); };
// Everything outside, clipped by whoever calls. slide: how far the land has moved against the window as the camera goes by.
NK.drawSky = (c, L, t, calm, slide = 0) => {
  const { hour, night, rain } = L, [a, b] = at(SKY, hour), [sun] = at(SUN, hour), g = c.createLinearGradient(0, 122, 0, 400);
  g.addColorStop(0, mix(a, '#7f8cae', rain)); g.addColorStop(1, mix(b, '#bcc6d8', rain)); c.fillStyle = g; c.fillRect(600, 110, 290, 300);
  if (night > 0) { c.globalAlpha = night; c.fillStyle = '#fffaf0'; for (let i = 0; i < 16; i++) { c.beginPath(); c.arc(630 + i * 97 % 230, 134 + i * 53 % 130, 1 + i % 2 * .6, 0, 7); c.fill(); } spot(c, 690 + slide * .3, 186, 110, '#d9e8ff', .5); c.fillStyle = '#f2f6ff'; c.beginPath(); if (L.crescent) { const x = 694 + slide * .3; c.arc(x, 186, 24, .512, 4.844); c.arc(x + 10, 181, 20, 4.363, .993, true); c.closePath(); } else c.arc(690 + slide * .3, 186, 25, 0, 7); c.fill(); c.globalAlpha = 1; }
  if ((hour < 19.6 || L.sunAt) && !rain) { const u = clamp((hour - 7) / 12), [x, y] = L.sunAt || [640 + u * 205, 300 - Math.sin(clamp(u, .06, .97) * Math.PI) * 165]; spot(c, x, y, 150, sun, .8); c.fillStyle = mix(sun, '#ffffff', .5); c.beginPath(); c.arc(x, y, 21, 0, 7); c.fill(); }
  c.fillStyle = fade(rain ? '#8e9ab8' : mix('#ffffff', b, .3), .8 * (1 - night)); if (L.sunAt) { for (const [x, y, w] of [[668, 206, 40], [716, 216, 26], [804, 176, 46], [776, 186, 22]]) { c.beginPath(); c.ellipse(x + (calm ? 0 : Math.sin(t * .05) * 12), y, w, 3.4, 0, 0, 7); c.fill(); } } else if (night < 1) for (const [q, y] of rain ? [[0, 160], [120, 200], [220, 150]] : [[0, 176]]) cloud(c, 590 + (q + (calm ? 170 : t * 7)) % 340, y);
  NK.piece(c, 'outside', slide); c.globalCompositeOperation = 'multiply'; c.fillStyle = mix(at(LAND, hour)[0], '#8f9cbb', rain * .8); c.fillRect(600, 250, 290, 160); c.globalCompositeOperation = 'source-over';
  if (night > 0) for (const x of [766.4, 775.7, 785.1]) { const X = x + slide; c.globalAlpha = night; c.fillStyle = '#ffd98a'; c.beginPath(); c.moveTo(X, 350); c.lineTo(X, 340); c.quadraticCurveTo(X + 2.8, 332, X + 5.6, 340); c.lineTo(X + 5.6, 350); c.fill(); spot(c, X + 3, 343, 20, '#ffb95c', .35); c.globalAlpha = 1; }
  if (rain) { c.strokeStyle = '#eef3ffaa'; c.lineWidth = 2; c.beginPath(); for (let i = 0; i < 30; i++) { const x = 626 + (i * 97) % 250, y = 110 + ((i * 53 + (calm ? 0 : t * 420)) % 300); c.moveTo(x, y); c.lineTo(x - 5, y + 20); } c.stroke(); }
};

// ---------- the light itself ----------
const Q = 4; // room units in one pixel of the blurry picture
const side = () => { const cv = document.createElement('canvas'); cv.width = W / Q; cv.height = H / Q; return cv.getContext('2d'); };
let mask, tint, shade, people, cat;
const fresh = g => { g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; g.clearRect(0, 0, W / Q, H / Q); g.setTransform(1 / Q, 0, 0, 1 / Q, 0, 0); return g; };
const pool = (g, x, y, r, a, sy = 1) => { g.save(); g.translate(x, y); g.scale(1, sy); const q = g.createRadialGradient(0, 0, 0, 0, 0, r); q.addColorStop(0, `rgba(255,255,255,${a})`); q.addColorStop(.45, `rgba(255,255,255,${a * .6})`); q.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = q; g.fillRect(-r, -r, r * 2, r * 2); g.restore(); };
const quad = (g, [a, b, d, e]) => { g.beginPath(); g.moveTo(a, 410); g.lineTo(b, 410); g.lineTo(e, 708); g.lineTo(d, 708); g.closePath(); };
const MOONBEAMS = [[624, 737, 745, 885], [753, 866, 910, 1055]];
const motes = Array.from({ length: 46 }, (_, i) => [i * .618 % 1, i * .377 % 1, 1 + i % 3, i * 2.4]);
// How much light reaches somebody standing at x: 0 to 1.
const reaches = (L, x) => { let e = 0; for (const [a, b, d, f] of L.shafts) if (x > a + (d - a) * .8 - 50 && x < b + (f - b) * .8 + 50) e = L.sun; return Math.max(e, L.lamp * .95 * Math.exp(-(((x - LAMP[0]) / 420) ** 2)), .55 * L.moon * Math.exp(-(((x - 880) / 150) ** 2))); };

// them and puss: the people and the cat as figures, see below. spots: boxes [x, y, w, h] that should stay easy to see.
NK.drawLight = (c, L, view, t, { calm, tv, who, them, puss, spots = [], stands = [] }) => {
  mask ||= side(); tint ||= side(); shade ||= side(); people ||= side(); cat ||= side();
  const g = fresh(mask), { sun, moon, lamp, lantern, night, light, near, far, day, rain, open } = L, flicker = calm ? 1 : .92 + Math.sin(t * 9) * .05 + Math.sin(t * 23.7) * .03;
  if (sun > 0) { const q = g.createLinearGradient(0, 410, 0, 700); for (const [k, a] of [[0, .62], [.68, .86], [.74, 1], [1, 1]]) q.addColorStop(k, `rgba(255,255,255,${a * sun})`); g.fillStyle = q; for (const f of L.shafts) { quad(g, f); g.fill(); } }
  pool(g, 745, 320, 560, (.34 + .2 * rain) * day * open); if (lamp > 0) pool(g, 1589, 330, 640, .9 * lamp); if (lantern > 0) pool(g, ...LANTERN, 230 + 260 * Math.max(0, lantern - lamp), .9 * lantern);
  // whoever stands in the light throws a shadow, pushed away from it
  const strong = Math.max(sun, lamp, .6 * lantern, .5 * rain), from = lamp > .5 ? LAMP[0] : 745 - clamp((13 - L.hour) / 6, -1, 1) * 700;
  them?.put(fresh(people)); if (!them) fresh(people); puss.put(fresh(cat)); g.globalCompositeOperation = 'destination-out';
  const cast = (cv, mid, a, x = 0, y = 0, w = W, h = H) => { const dx = clamp((mid - from) * .16, -110, 110); g.globalAlpha = a * strong; g.drawImage(cv, x + dx - w * .02, y + 16 - h * .03, w * 1.04, h * 1.04); };
  for (const id of stands) { const p = NK.picture(id); cast(p.cv, p.x + p.w / 2, .65, p.x, p.y, p.w, p.h); }
  cast(people.canvas, who.owner, .6); cast(cat.canvas, who.cat, .5);
  // what shines by itself, or takes the light first
  g.globalCompositeOperation = 'source-over';
  g.globalAlpha = .3 + .55 * reaches(L, who.owner); g.drawImage(people.canvas, 0, 0, W, H); g.globalAlpha = .3 + .4 * reaches(L, who.cat); g.drawImage(cat.canvas, 0, 0, W, H); g.globalAlpha = 1;
  for (const [x, y, w, h] of spots) { const r = Math.max(w, h) * .62; pool(g, x + w / 2, y + h / 2, Math.min(150, Math.max(46, r)), .3); }
  g.fillStyle = `rgba(255,255,255,${(1 - .45 * night) * open})`; g.fillRect(640, 118, 212, 284);
  if (tv) { g.fillStyle = '#fff'; g.fillRect(...TV); pool(g, 1800, 520, 260, (.16 + .3 * night) * flicker, .8); }
  if (lamp > 0) { g.globalAlpha = lamp; g.fillStyle = '#fff'; g.beginPath(); g.moveTo(1560, 258); g.lineTo(1618, 258); g.lineTo(1640, 340); g.lineTo(1538, 340); g.fill(); g.globalAlpha = 1; }

  const T = fresh(tint); T.drawImage(mask.canvas, 0, 0, W, H); T.globalCompositeOperation = 'source-in'; T.fillStyle = mix(light, '#ffffff', .25); T.fillRect(0, 0, W, H);
  const S = fresh(shade), wide = S.createRadialGradient(745, 330, 60, 745, 330, 1350); wide.addColorStop(0, near); wide.addColorStop(.38, mix(near, far, .5)); wide.addColorStop(1, far); S.fillStyle = wide; S.fillRect(0, 0, W, H); S.drawImage(tint.canvas, 0, 0, W, H);
  c.save(); c.imageSmoothingQuality = 'high'; c.globalCompositeOperation = 'multiply'; c.drawImage(shade.canvas, 0, 0, W, H); c.globalCompositeOperation = 'soft-light'; c.globalAlpha = .4; c.drawImage(tint.canvas, 0, 0, W, H); c.globalAlpha = 1;

  // light hanging in the air
  c.globalCompositeOperation = 'screen';
  if (sun > 0) {
    const q = c.createLinearGradient(0, 410, 0, 706); q.addColorStop(0, fade(light, .24 * sun)); q.addColorStop(1, fade(light, .07 * sun)); c.fillStyle = q; for (const f of L.shafts) { quad(c, f); c.fill(); }
    spot(c, 745, 262, 330, light, .22 * sun); spot(c, (L.shafts[0][2] + L.shafts[1][3]) / 2, 640, 380, mix(light, '#ff9a5c', .35), .16 * sun);
    const w = calm ? 0 : 1; for (const [a, b, r, p] of motes) { const f = L.shafts[p * 10 % 2 | 0], v = (b + t * .012 * w) % 1, x0 = f[0] + (f[1] - f[0]) * a, x = x0 + (f[2] + (f[3] - f[2]) * a - x0) * v + Math.sin(t * .5 + p) * 8 * w; c.fillStyle = `rgba(255,240,200,${sun * (.25 + .6 * Math.sin(t * w + p) ** 2)})`; c.beginPath(); c.arc(x, 414 + v * 280, r * .85, 0, 7); c.fill(); }
  }
  if (rain && open) spot(c, 745, 262, 300, '#c9d6f2', .16);
  if (lamp > 0) { spot(c, ...LAMP, 520, '#ff9a3c', .26 * lamp); spot(c, 1589, 300, 130, '#ffd99a', .5 * lamp); }
  if (lantern > 0) spot(c, ...LANTERN, 150 + 110 * Math.max(0, lantern - lamp), '#ffc46a', .6 * lantern);
  if (tv) spot(c, 1782, 410, 320, '#7fb4ff', .1 + .12 * night);
  if (moon > 0) { const m = c.createLinearGradient(0, 410, 0, 706); m.addColorStop(0, `rgba(110,160,255,${.3 * moon})`); m.addColorStop(1, `rgba(110,160,255,${.18 * moon})`); c.fillStyle = m; for (const f of MOONBEAMS) { quad(c, f); c.fill(); } }
  c.restore();
};

// Somebody, painted once per frame on a canvas of their own, to use as a shadow, a silhouette and an outline of light.
const K = 1.5; // pixels per room unit
const kept = {}, own = () => document.createElement('canvas').getContext('2d');
const wipe = (g, w, h) => { const cv = g.canvas; if (cv.width < w || cv.height < h) { cv.width = Math.max(w, cv.width); cv.height = Math.max(h, cv.height); } g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; g.clearRect(0, 0, cv.width, cv.height); return g; };
NK.figure = (name, [x, y, w, h], draw) => {
  const W0 = Math.ceil(w * K), H0 = Math.ceil(h * K), g = wipe(kept[name] ||= own(), W0, H0);
  g.setTransform(K, 0, 0, K, -x * K, -y * K); g.save(); draw(g); g.restore();
  return { cv: g.canvas, x, y, w, h, W0, H0, put: to => to.drawImage(g.canvas, 0, 0, W0, H0, x, y, W0 / K, H0 / K) };
};
// A bright line along the side of a figure that faces the light. front: another figure standing in the way.
NK.drawEdgeLight = (c, L, f, { tv, a = 1, front } = {}) => {
  const { x, y, w, W0, H0 } = f, X = x + w / 2, near = at => Math.exp(-(((X - at) / 900) ** 2)), way = at => Math.sign(at - X) || 1;
  const from = [ // [which way, colour, strength]
    [way(745), L.night > .5 ? '#a9c6ff' : mix(L.light, '#ffd796', .4), Math.max(L.sun, .5 * L.day * L.open, .75 * L.moon) * near(745)],
    [way(LAMP[0]), '#ffc584', .95 * L.lamp * near(LAMP[0])],
    [way(LANTERN[0]), '#ffce8a', .7 * Math.max(0, L.lantern - L.lamp) * near(LANTERN[0])],
    [way(1780), '#8fbcff', tv ? .5 * L.night * (1 - L.lamp) * near(1780) : 0],
  ];
  for (const [d, col, k] of from) if (k * a > .06) {
    const g = wipe(kept.edge ||= own(), W0, H0);
    for (const [q, u] of [[2.1, .4], [1, 1]]) { g.globalAlpha = u; g.drawImage(f.cv, d * 2.6 * q * K, -1.7 * q * K); } g.globalAlpha = 1;
    g.globalCompositeOperation = 'destination-out'; g.drawImage(f.cv, 0, 0); if (front) g.drawImage(front.cv, (front.x - x) * K, (front.y - y) * K);
    g.globalCompositeOperation = 'source-in'; g.fillStyle = col; g.fillRect(0, 0, W0, H0);
    c.globalAlpha = Math.min(.85, k * a); c.drawImage(g.canvas, 0, 0, W0, H0, x, y, W0 / K, H0 / K); c.globalAlpha = 1;
  }
};
// Dark corners, over whatever part of the room is showing.
NK.drawEdges = (c, view, night) => { const x = view.x + view.w / 2, v = c.createRadialGradient(x, 380, 300, x, 380, Math.max(620, view.w * .62)); v.addColorStop(0, 'rgba(26,16,56,0)'); v.addColorStop(1, `rgba(26,16,56,${.2 + .16 * night})`); c.fillStyle = v; c.fillRect(view.x, 0, view.w, H); };
}
