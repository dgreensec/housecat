// The paintbox. Three brushes for the same gouache look:
// - slow: rich, for things that hold still. Painted once with layer() and kept as a picture.
// - soft: rounded and shaded, for the cats and the people. Also painted once, one body part at a time.
// - brush: quick, for props and anything that bends. Repainted every frame.
{
const NK = globalThis.NK ||= {};
const LINE = '#3b2440'; // no black anywhere: lines are the colour underneath, gone dark

// ---------- colour ----------
const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const mixed = new Map();
const mix = (a, b, k) => {
  const key = `${a}${b}${k}`; let m = mixed.get(key);
  if (!m) { const p = rgb(a), q = rgb(b); m = '#' + p.map((v, i) => Math.round(v + (q[i] - v) * k).toString(16).padStart(2, '0')).join(''); if (mixed.size > 4000) mixed.clear(); mixed.set(key, m); }
  return m;
};
const fade = (h, a) => `rgba(${rgb(h).join()},${a})`;
let seed = 7;
const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const reseed = n => { seed = n; };

// ---------- shapes from SVG-style strings (M, L, Q, C and Z only) ----------
const parsed = new Map();
const commands = s => {
  let list = parsed.get(s); if (list) return list;
  list = s.match(/[MLQCZ][^MLQCZ]*/g).flatMap(t => {
    const k = t[0], n = (t.slice(1).match(/-?[\d.]+/g) || []).map(Number), size = { M: 2, L: 2, Q: 4, C: 6, Z: 0 }[k];
    if (!size) return [['Z']];
    const out = []; for (let i = 0; i < n.length; i += size) out.push([k, ...n.slice(i, i + size)]); return out;
  });
  if (parsed.size > 3000) parsed.clear();
  parsed.set(s, list); return list;
};
const follow = (k, s) => { for (const [o, a, b, c, d, e, f] of commands(s)) o === 'M' ? k.moveTo(a, b) : o === 'L' ? k.lineTo(a, b) : o === 'Q' ? k.quadraticCurveTo(a, b, c, d) : o === 'C' ? k.bezierCurveTo(a, b, c, d, e, f) : k.closePath(); };

// ---------- the quick brush ----------
// A hand that can't draw a straight line. It takes canvas path calls, then retraces them with edges that wander.
// How far a point wanders depends only on where it is, so shapes hold still while they hold still.
const hand = {
  n: 0, p: new Float32Array(4096), subs: [], x: 0, y: 0,
  start() { this.n = 0; this.subs.length = 0; },
  put(x, y) { if (this.n + 2 > this.p.length) { const q = new Float32Array(this.p.length * 2); q.set(this.p); this.p = q; } this.p[this.n++] = this.x = x; this.p[this.n++] = this.y = y; },
  open() { if (!this.subs.length || this.subs.at(-1).shut) this.subs.push({ from: this.n, shut: false }); },
  moveTo(x, y) { this.subs.push({ from: this.n, shut: false }); this.put(x, y); },
  lineTo(x, y) {
    if (!this.subs.length) { this.moveTo(x, y); return; }
    const X = this.x, Y = this.y, n = Math.max(1, Math.min(60, Math.round(Math.hypot(x - X, y - Y) / 10)));
    for (let i = 1; i <= n; i++) this.put(X + (x - X) * i / n, Y + (y - Y) * i / n);
  },
  quadraticCurveTo(a, b, x, y) {
    const X = this.x, Y = this.y, n = Math.max(4, Math.min(26, Math.round((Math.hypot(a - X, b - Y) + Math.hypot(x - a, y - b)) / 8)));
    for (let i = 1; i <= n; i++) { const t = i / n, u = 1 - t; this.put(u * u * X + 2 * u * t * a + t * t * x, u * u * Y + 2 * u * t * b + t * t * y); }
  },
  bezierCurveTo(a, b, c, d, x, y) {
    const X = this.x, Y = this.y, n = Math.max(5, Math.min(30, Math.round((Math.hypot(a - X, b - Y) + Math.hypot(c - a, d - b) + Math.hypot(x - c, y - d)) / 8)));
    for (let i = 1; i <= n; i++) { const t = i / n, u = 1 - t; this.put(u ** 3 * X + 3 * u * u * t * a + 3 * u * t * t * c + t ** 3 * x, u ** 3 * Y + 3 * u * u * t * b + 3 * u * t * t * d + t ** 3 * y); }
  },
  ellipse(x, y, rx, ry, rot, from, to) {
    const all = Math.abs(to - from) >= Math.PI * 2, sweep = all ? Math.PI * 2 : to < from ? to - from + Math.PI * 2 : to - from, n = Math.max(6, Math.min(44, Math.round(Math.max(rx, ry) * sweep / 7))), C = Math.cos(rot), S = Math.sin(rot);
    if (all) this.subs.push({ from: this.n, shut: true }); else this.open();
    for (let i = 0; i <= n - (all ? 1 : 0); i++) { const a = from + sweep * i / n, u = Math.cos(a) * rx, v = Math.sin(a) * ry; this.put(x + u * C - v * S, y + u * S + v * C); }
  },
  arc(x, y, r, from, to) { this.ellipse(x, y, r, r, 0, from, to); },
  roundRect(x, y, w, h, r = 0) {
    r = Math.min(r, w / 2, h / 2); const X = x + w, Y = y + h;
    this.moveTo(x + r, y); this.lineTo(X - r, y); if (r) this.quadraticCurveTo(X, y, X, y + r); this.lineTo(X, Y - r); if (r) this.quadraticCurveTo(X, Y, X - r, Y);
    this.lineTo(x + r, Y); if (r) this.quadraticCurveTo(x, Y, x, Y - r); this.lineTo(x, y + r); if (r) this.quadraticCurveTo(x, y, x + r, y); this.closePath();
  },
  rect(x, y, w, h) { this.roundRect(x, y, w, h, 0); },
  closePath() { const s = this.subs.at(-1); if (s) s.shut = true; },
  // Puts the path on the canvas and returns the box around it.
  trace(c) {
    const { p, subs, n } = this; let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (let i = 0; i < n; i += 2) { const x = p[i], y = p[i + 1]; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    const w = x1 - x0, h = y1 - y0, k = Math.min(1.7, Math.max(0, (Math.max(w, h) - 12) * .03));
    c.beginPath();
    for (let s = 0; s < subs.length; s++) {
      const end = s + 1 < subs.length ? subs[s + 1].from : n;
      for (let i = subs[s].from; i < end; i += 2) {
        const x = p[i], y = p[i + 1], X = x + (Math.sin(x * .093 + y * .061) * .6 + Math.sin(x * .19 - y * .147 + 2) * .4) * k, Y = y + (Math.sin(y * .089 - x * .053 + 4) * .6 + Math.sin(y * .17 + x * .151) * .4) * k;
        i === subs[s].from ? c.moveTo(X, Y) : c.lineTo(X, Y);
      }
      if (subs[s].shut) c.closePath();
    }
    return { x0, y0, w, h };
  },
};

// Dry strokes of light and dark, laid over every painted shape.
let strokes = null;
const bristle = c => {
  if (strokes) return strokes;
  const N = 256, cv = document.createElement('canvas'); cv.width = cv.height = N;
  const g = cv.getContext('2d'); g.lineCap = 'round';
  let s = 99; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 520; i++) {
    const x = r() * N, y = r() * N, a = .12 + (r() - .5) * .7, l = 10 + r() * 46;
    g.strokeStyle = r() < .5 ? `rgba(255,240,200,${.03 + r() * .1})` : `rgba(66,54,110,${.03 + r() * .09})`; g.lineWidth = 1 + r() * 6;
    for (const dx of [-N, 0, N]) for (const dy of [-N, 0, N]) { g.beginPath(); g.moveTo(x + dx, y + dy); g.lineTo(x + dx + Math.cos(a) * l, y + dy + Math.sin(a) * l); g.stroke(); }
  }
  return (strokes = c.createPattern(cv, 'repeat'));
};
const plain = f => typeof f === 'string' && f.length === 7;
const edge = f => (plain(f) ? mix(f, LINE, .62) : LINE);

// build: a function that makes canvas path calls. w: how heavy the line is, 0 for none.
const path = (c, build, fill, w = 5, ink = null) => {
  hand.start(); build(hand); const b = hand.trace(c);
  if (fill) {
    c.fillStyle = fill; c.fill();
    if (plain(fill) && Math.min(b.w, b.h) > 13) {
      c.fillStyle = bristle(c); c.fill();
      const g = c.createLinearGradient(b.x0, b.y0, b.x0 + b.w * .55, b.y0 + b.h); g.addColorStop(0, 'rgba(255,243,196,.26)'); g.addColorStop(.45, 'rgba(255,243,196,0)'); g.addColorStop(1, 'rgba(62,48,110,.25)');
      c.fillStyle = g; c.fill();
    }
  }
  if (w) { c.strokeStyle = ink || (fill ? edge(fill) : LINE); c.lineWidth = fill ? w * .42 + .5 : w * .74; c.lineJoin = c.lineCap = 'round'; c.stroke(); }
};
const shape = (c, s, fill, w = 5, ink = null) => path(c, k => follow(k, s), fill, w, ink);
const box = (c, x, y, w, h, r, fill, lw = 5) => path(c, k => k.roundRect(x, y, w, h, r), fill, lw);
const oval = (c, x, y, rx, ry, fill, lw = 5, rot = 0) => path(c, k => k.ellipse(x, y, rx, ry, rot, 0, 7), fill, lw);
const poly = (c, pts, fill, lw = 5) => path(c, k => { pts.forEach(([x, y], i) => (i ? k.lineTo(x, y) : k.moveTo(x, y))); k.closePath(); }, fill, lw);
const mark = (c, s, col, w = 3, a = 1) => { hand.start(); follow(hand, s); hand.trace(c); c.globalAlpha *= a; c.strokeStyle = col; c.lineWidth = w; c.lineJoin = c.lineCap = 'round'; c.stroke(); c.globalAlpha /= a; };
// Draws only inside a shape.
const within = (c, s, fn) => { c.save(); hand.start(); typeof s === 'string' ? follow(hand, s) : s(hand); hand.trace(c); c.clip(); fn(); c.restore(); };
// An arm or a leg, a little thicker where it starts.
const limb = (c, pts, w, fill, ink = null) => {
  const [[x0, y0], mid, end] = pts, [x1, y1] = end || mid, [cx, cy] = end ? mid : [(x0 + x1) / 2, (y0 + y1) / 2];
  if (w < 8) { c.lineCap = c.lineJoin = 'round'; for (const [lw, col] of [[w + 4, ink || edge(fill)], [w + 1, fill]]) { c.strokeStyle = col; c.lineWidth = lw; c.beginPath(); c.moveTo(x0, y0); c.quadraticCurveTo(cx, cy, x1, y1); c.stroke(); } return; }
  path(c, k => {
    const N = 9, back = []; let a = 0, first = 0;
    for (let i = 0; i <= N; i++) {
      const t = i / N, u = 1 - t, x = u * u * x0 + 2 * u * t * cx + t * t * x1, y = u * u * y0 + 2 * u * t * cy + t * t * y1, r = (w + 4) / 2 * (1.08 - .16 * t);
      a = Math.atan2(u * (cy - y0) + t * (y1 - cy), u * (cx - x0) + t * (x1 - cx)); if (!i) first = a;
      const px = x + Math.sin(a) * r, py = y - Math.cos(a) * r; i ? k.lineTo(px, py) : k.moveTo(px, py); back.push([x - Math.sin(a) * r, y + Math.cos(a) * r]);
    }
    const cap = (x, y, from, r) => { for (let i = 1; i < 6; i++) { const q = from - Math.PI / 2 + i * Math.PI / 6; k.lineTo(x + Math.cos(q) * r, y + Math.sin(q) * r); } };
    cap(x1, y1, a, (w + 4) / 2 * .92); for (const [x, y] of back.reverse()) k.lineTo(x, y); cap(x0, y0, first + Math.PI, (w + 4) / 2 * 1.08); k.closePath();
  }, fill, 5, ink);
};

// ---------- the slow brush ----------
const S = 1.5; // pixels per room unit in a painted layer
let c = null;
const D = s => {
  const p = new Path2D(); let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
  follow(p, s); for (const [, ...n] of commands(s)) for (let i = 0; i < n.length; i += 2) { x0 = Math.min(x0, n[i]); x1 = Math.max(x1, n[i]); y0 = Math.min(y0, n[i + 1]); y1 = Math.max(y1, n[i + 1]); }
  return { p, x0, y0, x1, y1 };
};
// Moves every point of a shape, to lay a flat pattern down on the floor.
const bend = (s, f) => commands(s).map(([o, ...n]) => { const q = []; for (let i = 0; i < n.length; i += 2) q.push(...f(n[i], n[i + 1])); return o + q.join(' '); }).join(' ');
const round = (x, y, w, h, r = 0) => { r = Math.min(r, w / 2, h / 2); const p = new Path2D(); p.roundRect(x, y, w, h, r); return { p, x0: x, y0: y, x1: x + w, y1: y + h }; };
const ring = (x, y, a, b = a) => { const p = new Path2D(); p.ellipse(x, y, a, b, 0, 0, 7); return { p, x0: x - a, y0: y - b, x1: x + a, y1: y + b }; };
const corners = (...n) => D(n.map(([x, y], i) => `${i ? 'L' : 'M'}${x} ${y}`).join(' ') + ' Z');
const radial = (x, y, r, col, a) => { const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, fade(col, a)); g.addColorStop(.45, fade(col, a * .45)); g.addColorStop(1, fade(col, 0)); return g; };
// lw: line width, 0 for none. dir: which way the bristles run. flat: no bristles.
const paint = (s, col, { lw = 2.2, dir, flat } = {}) => {
  c.fillStyle = col; c.fill(s.p); const w = s.x1 - s.x0, h = s.y1 - s.y0;
  if (!flat) {
    c.save(); c.clip(s.p); dir ??= h > w * 1.3 ? 1.5 : .08; c.lineCap = 'round';
    for (let i = 0, n = Math.min(260, 6 + w * h / 420); i < n; i++) {
      const x = s.x0 + rnd() * w, y = s.y0 + rnd() * h, a = dir + (rnd() - .5) * .5, l = 14 + rnd() * Math.min(110, Math.max(w, h) * .5);
      c.strokeStyle = fade(mix(col, rnd() < .5 ? '#fff0c8' : '#4c4a80', Math.round((.1 + rnd() * .2) * 20) / 20), .1 + rnd() * .16); c.lineWidth = 2 + rnd() * Math.min(13, Math.min(w, h) * .2);
      c.beginPath(); c.moveTo(x - Math.cos(a) * l / 2, y - Math.sin(a) * l / 2); c.lineTo(x + Math.cos(a) * l / 2, y + Math.sin(a) * l / 2); c.stroke();
    }
    const g = c.createLinearGradient(s.x0, s.y0, s.x0 + w * .55, s.y1); g.addColorStop(0, 'rgba(255,243,196,.34)'); g.addColorStop(.45, 'rgba(255,243,196,0)'); g.addColorStop(1, 'rgba(62,48,110,.26)');
    c.fillStyle = g; c.fillRect(s.x0, s.y0, w, h); c.restore();
  }
  if (lw) { c.lineJoin = 'round'; c.strokeStyle = fade(mix(col, LINE, .62), .75); c.lineWidth = lw; c.stroke(s.p); c.save(); c.translate(1.6, 1.2); c.globalAlpha = .3; c.stroke(s.p); c.restore(); }
};
const draw = (s, col, lw = 3, a = 1) => { c.lineJoin = c.lineCap = 'round'; c.strokeStyle = fade(col, a); c.lineWidth = lw; c.stroke((typeof s === 'string' ? D(s) : s).p); };
const inside = (s, fn) => { c.save(); c.clip(s.p); fn(); c.restore(); };
const shadow = (x, y, rx, ry) => { c.save(); c.translate(x, y); c.scale(1, ry / rx); const g = c.createRadialGradient(0, 0, rx * .3, 0, 0, rx * 1.15); g.addColorStop(0, 'rgba(70,40,70,.5)'); g.addColorStop(1, 'rgba(70,40,70,0)'); c.fillStyle = g; c.beginPath(); c.arc(0, 0, rx * 1.15, 0, 7); c.fill(); c.restore(); };

// The finish: edges wander a little and pigment pools in the paper.
const N = 256;
const noise = n => {
  const g = new Float32Array(n * n).map(() => rnd()), out = new Float32Array(N * N), st = N / n;
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const fx = x / st, fy = y / st, ix = fx | 0, iy = fy | 0, X = (ix + 1) % n, Y = (iy + 1) % n; let u = fx - ix, v = fy - iy; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v);
    out[y * N + x] = (g[iy * n + ix] * (1 - u) + g[iy * n + X] * u) * (1 - v) + (g[Y * n + ix] * (1 - u) + g[Y * n + X] * u) * v;
  }
  return out;
};
let grain = null;
const gouache = (cv, ox, oy, res) => {
  if (!grain) {
    const [ax, ay, bx, by, paper] = [noise(8), noise(8), noise(64), noise(32), noise(128)];
    grain = { dx: ax.map((v, i) => (v - .5) * 7 + (bx[i] - .5) * 1.1), dy: ay.map((v, i) => (v - .5) * 7 + (by[i] - .5) * 1.1), k: paper.map((v, i) => .93 + v * .1 + by[((i / N | 0) * 2 & 255) * N + (i % N >> 1)] * .07) };
  }
  const g = cv.getContext('2d'), w = cv.width, h = cv.height, a = g.getImageData(0, 0, w, h), b = g.createImageData(w, h), from = new Uint32Array(a.data.buffer), to = new Uint32Array(b.data.buffer), { dx, dy, k } = grain;
  ox = Math.round(ox * res) + 4096; oy = Math.round(oy * res) + 4096;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = ((y + oy) & 255) * N + ((x + ox) & 255); let sx = Math.round(x + dx[i]), sy = Math.round(y + dy[i]); sx = sx < 0 ? 0 : sx >= w ? w - 1 : sx; sy = sy < 0 ? 0 : sy >= h ? h - 1 : sy;
    const v = from[sy * w + sx]; if (!(v >>> 24)) continue;
    const q = k[i]; to[y * w + x] = v & 0xff000000 | Math.min(255, (v >> 16 & 255) * q + (1 - q) * 22) << 16 | Math.min(255, (v >> 8 & 255) * q) << 8 | Math.min(255, (v & 255) * q);
  }
  g.putImageData(b, 0, 0);
};
// Paints a picture w by h, placed at x, y in the room. fn paints with the slow brush, or gives the canvas to another.
// res: pixels per room unit. Faces get more, because the camera goes right up to them.
const layer = (x, y, w, h, fn, res = S) => {
  const cv = document.createElement('canvas'), before = c; cv.width = Math.ceil(w * res); cv.height = Math.ceil(h * res);
  c = cv.getContext('2d', { willReadFrequently: true }); c.scale(res, res); c.translate(-x, -y); fn(c); c = before; gouache(cv, x, y, res);
  // Hand it over on a canvas the graphics card can keep.
  const out = document.createElement('canvas'); out.width = cv.width; out.height = cv.height; out.getContext('2d').drawImage(cv, 0, 0);
  return { cv: out, x, y, w, h };
};
const put = (to, L, dx = 0, dy = 0) => to.drawImage(L.cv, L.x + dx, L.y + dy, L.w, L.h);
const words = (c, s, x, y, size, col, rot = 0) => { c.save(); c.translate(x, y); c.rotate(rot); c.font = `400 ${size}px "Lilita One", sans-serif`; c.fillStyle = col; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(s, 0, 0); c.restore(); };

// ---------- the soft brush ----------
const SHADE = '#3a2350', LIGHT = '#fff0cf';
let f = null, rim = LIGHT; // the canvas being painted, and the colour that catches the light: warm on brown, cool on black
const begin = (ctx, n, lit = LIGHT) => { f = ctx; seed = n; rim = lit; };
const P = s => { const p = new Path2D(s), n = s.match(/-?\d*\.?\d+/g).map(Number), x = n.filter((_, i) => !(i % 2)), y = n.filter((_, i) => i % 2); p.box = [Math.min(...x), Math.min(...y), Math.max(...x), Math.max(...y)]; return p; };
const egg = (x, y, a, b = a, r = 0) => { const p = new Path2D(); p.ellipse(x, y, a, b, r, 0, 7); p.box = [x - a, y - b, x + a, y + b]; return p; };
const asPath = s => (typeof s === 'string' ? new Path2D(s) : s);
const slid = (p, x, y) => { const q = new Path2D(); q.rect(-400, -400, 800, 800); q.addPath(p, new DOMMatrix([1, 0, 0, 1, x, y])); return q; }; // all but the shape, moved
const clip = (p, fn) => { f.save(); f.clip(p); fn(); f.restore(); };
const line = (s, col, w = 2, a = 1) => { f.lineCap = f.lineJoin = 'round'; f.strokeStyle = fade(col, a); f.lineWidth = w; f.stroke(asPath(s)); };
const fill = (s, col, a = 1) => { f.fillStyle = a < 1 ? fade(col, a) : col; f.fill(asPath(s)); };
// A rounded shape: a few dry strokes, a shaded edge low on the right, a lit edge high on the left.
const form = (s, col, { k = 9, lw = 2, fur = 1, inner, shade = .62, lit = rim } = {}) => {
  const p = typeof s === 'string' ? P(s) : s, [x0, y0, x1, y1] = p.box, w = x1 - x0, h = y1 - y0, dark = mix(col, SHADE, .5);
  fill(p, col);
  clip(p, () => {
    f.lineCap = 'round';
    for (let i = 0, n = Math.min(90, w * h / 170) * fur; i < n; i++) { const x = x0 + rnd() * w, y = y0 + rnd() * h, a = 1.2 + (rnd() - .5) * .8, l = 6 + rnd() * 15; f.strokeStyle = fade(rnd() < .5 ? mix(col, LIGHT, .3) : mix(col, SHADE, .3), .1 + rnd() * .16); f.lineWidth = 1.5 + rnd() * 4; f.beginPath(); f.moveTo(x, y); f.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); f.stroke(); }
    inner?.();
    f.fillStyle = fade(dark, shade * .55); f.fill(slid(p, -k * .55, -k * 1.25), 'evenodd'); f.fillStyle = fade(dark, shade * .6); f.fill(slid(p, -k * .28, -k * .62), 'evenodd');
    f.fillStyle = lit === LIGHT ? fade(mix(col, LIGHT, .6), .38) : fade(lit, .3); f.fill(slid(p, k * .3, k * .45), 'evenodd');
  });
  if (lw) line(p, mix(col, SHADE, .62), lw, .85);
};
// A leg or a sleeve as a shape: from x0,y0 bending past cx,cy to x1,y1, and a to b wide.
const tube = (x0, y0, cx, cy, x1, y1, a, b) => {
  const L = [], R = [], at = (x, y) => `${x.toFixed(2)} ${y.toFixed(2)}`, q0 = Math.atan2(cy - y0, cx - x0);
  for (let i = 0; i <= 10; i++) {
    const t = i / 10, u = 1 - t, x = u * u * x0 + 2 * u * t * cx + t * t * x1, y = u * u * y0 + 2 * u * t * cy + t * t * y1, q = Math.atan2(u * (cy - y0) + t * (y1 - cy), u * (cx - x0) + t * (x1 - cx)), r = (a + (b - a) * t) / 2;
    L.push(at(x + Math.sin(q) * r, y - Math.cos(q) * r)); R.unshift(at(x - Math.sin(q) * r, y + Math.cos(q) * r));
  }
  return `M${L.join(' L')} L${R.join(' L')} Q${at(x0 - Math.cos(q0) * a * .7, y0 - Math.sin(q0) * a * .7)} ${L[0]} Z`;
};

Object.assign(NK, {
  brush: { path, shape, box, oval, poly, limb, mark, within, mix, fade, LINE },
  slow: { D, bend, round, ring, corners, radial, paint, draw, inside, shadow, layer, put, words, rnd, reseed, mix, fade },
  soft: { begin, P, egg, clip, line, fill, form, tube, mix, fade, rnd, SHADE },
});
}
