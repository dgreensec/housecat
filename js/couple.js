// The couple the cats live with. Cut-out animation, like the cats: painted parts that lean, turn and breathe,
// with arms, eyes, brows and mouths drawn live. 0,0 is the hip. The floor is 95 below it sitting, 150 standing.
{
const NK = globalThis.NK;
const { begin, P, egg, clip, line, fill, form, mix, fade, rnd, SHADE } = NK.soft;
const { layer } = NK.slow, { limb, box } = NK.brush;

// At home, so house clothes: her hood is up, he is in a T-shirt and sweatpants.
const HER = { name: 'Her', skin: '#cd8755', top: '#34323f', topD: '#17141d', seam: '#77738c', pants: '#454c78', motif: '#e8cf93', sock: '#efe5d2', string: '#e9dcc4', lips: '#a04a42', eyes: '#6b4527', glint: '#b98a4e', brow: '#33211f', line: '#4a2630' };
const HIM = { name: 'Him', skin: '#d8956c', hair: '#1f1819', top: '#33313b', topD: '#17151d', seam: '#77738c', pants: '#8f93a3', sock: '#f3ecde', eyes: '#3c2318', glint: '#8a5a36', brow: '#1f1819', line: '#5a3140' };
const INK = '#1c121d'; // round every part of them, so they stand out from the furniture
const COUPLE = { her: HER, him: HIM };
let c = null;
const start = (ctx, n) => { c = ctx; begin(ctx, n); };

// ---------- painted parts ----------
const lines = (list, col, w = 2, a = .5) => { for (const f of list) line(f, col, w, a); };
// Two hands: one resting, one holding on. Both point right, thumb on top.
const palm = S => {
  form('M-8 -5 Q-3 -15 6 -18 Q14 -20 14 -14 Q12 -10 6 -5 Z', S.skin, { k: 3, fur: .2, lw: 1.6 });
  form('M-11 -8 Q-1 -12 9 -10 Q18 -9 22 -6 Q26 -3 23 0 Q27 2 23 5 Q24 9 18 9 Q16 13 9 12 Q0 13 -6 10 Q-13 6 -11 -8 Z', S.skin, { k: 4, fur: .3, lw: 1.7 });
  lines(['M13 -3 Q18 -2 23 0', 'M12 2 Q17 3 22 5', 'M10 7 Q14 8 18 9'], S.line, 1.5, .6);
};
const fist = S => {
  form('M-11 -9 Q0 -14 9 -11 Q16 -7 15 2 Q14 12 4 13 Q-7 13 -11 8 Q-14 0 -11 -9 Z', S.skin, { k: 4, fur: .3, lw: 1.7 });
  lines(['M14 -2 Q8 -1 6 1', 'M14 4 Q8 4 5 6', 'M10 10 Q6 9 3 10'], S.line, 1.5, .6);
  form('M-6 -9 Q3 -15 11 -11 Q14 -6 8 -4 Q1 -4 -4 -2 Z', S.skin, { k: 3, fur: .2, lw: 1.5 });
};
const slipper = (x, y, col, sock) => { form(`M${x - 16} ${y - 13} Q${x} ${y - 19} ${x + 12} ${y - 12} Q${x + 31} ${y - 8} ${x + 31} ${y + 1} Q${x + 29} ${y + 6} ${x + 18} ${y + 6} L${x - 12} ${y + 6} Q${x - 20} ${y + 4} ${x - 16} ${y - 13} Z`, col, { k: 5, fur: .4, lw: 1.8 }); if (sock) line(`M${x + 20} ${y - 8} Q${x + 17} ${y} ${x + 21} ${y + 5}`, mix(col, SHADE, .35), 1.8, .6); else line(`M${x - 15} ${y + 2} L${x + 29} ${y + 2}`, mix(col, SHADE, .5), 2, .6); };
const cheeks = (S, a = .3) => { for (const x of [-17, 35]) { const g = c.createRadialGradient(x, 19, 0, x, 19, 13); g.addColorStop(0, `rgba(214,84,72,${a})`); g.addColorStop(1, 'rgba(214,84,72,0)'); c.fillStyle = g; c.fillRect(x - 14, 5, 28, 28); } };
const strand = (s, col, w, a) => { c.globalAlpha = a; c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'round'; c.stroke(new Path2D(s)); c.globalAlpha = 1; };
// her hood: roomy, falling back behind her
const HOOD = 'M14 -66 C-12 -74 -44 -62 -60 -36 C-74 -14 -86 14 -76 36 C-68 52 -50 62 -30 64 L30 62 C48 50 58 28 58 0 C58 -34 44 -60 14 -66 Z';
function herHead(S) {
  form(HOOD, S.top, { k: 13, lw: 2.4, shade: .9 });
  lines(['M-18 -64 C-46 -44 -66 -8 -64 40', 'M-32 -52 C-50 -28 -60 4 -46 48', 'M-74 20 C-64 40 -50 50 -36 54'], S.topD, 2.6, .8); lines(['M-26 -60 C-52 -40 -70 -10 -72 18', 'M-40 -36 C-50 -16 -54 8 -48 30'], S.seam, 1.8, .5);
  form('M12 -58 C42 -60 57 -32 56 2 C55 36 36 60 8 62 C-24 60 -46 38 -47 4 C-48 -32 -20 -56 12 -58 Z', mix(S.top, '#ffffff', .05), { k: 5, lw: 2 }); // the hem the string runs through
  form('M11 -49 C37 -50 49 -27 48 2 C47 32 31 53 9 54 C-19 54 -38 34 -39 4 C-40 -26 -18 -48 11 -49 Z', S.topD, { k: 5, lw: 2 });
  const f = P('M8 -38 C30 -39 42 -22 42 0 C42 21 32 37 20 44 C13 48 6 47 -1 43 C-16 35 -29 20 -31 0 C-32 -21 -16 -37 8 -38 Z'); form(f, S.skin, { k: 8, lw: 2, fur: .4, shade: .42 });
  clip(f, () => { cheeks(S, .3); const g = c.createLinearGradient(0, -40, 0, -18); g.addColorStop(0, fade(SHADE, .5)); g.addColorStop(1, fade(SHADE, 0)); c.fillStyle = g; c.fillRect(-50, -45, 110, 40); });
  line('M15 2 Q18 9 21.5 15 Q22 19.5 17 20 M9 18.5 Q11.5 21.5 14.5 20', mix(S.skin, SHADE, .55), 2.1, .85); line('M17 6 Q18 10 20 13', '#ffe2bd', 1.8, .55);
  gather(S);
}
function gather(S) { // the neck of the hoodie, in folds, with the two ends of the string
  form('M-50 44 Q-66 56 -58 74 Q-4 96 52 74 Q60 56 50 42 Q32 64 6 64 Q-26 64 -50 44 Z', S.top, { k: 8, lw: 2.4, shade: .9 }); lines(['M-44 56 Q-4 82 42 58', 'M-50 68 Q-6 92 46 68', 'M-30 58 Q-12 70 8 72'], S.topD, 2.4, .85); lines(['M-50 58 Q-30 72 -8 77'], S.seam, 1.8, .5);
  for (const [x, y, d] of [[-7, 66, -4], [22, 66, 4]]) { line(`M${x} ${y} Q${x + d} ${y + 16} ${x + d * .6} ${y + 32}`, INK, 5.6, .9); line(`M${x} ${y} Q${x + d} ${y + 16} ${x + d * .6} ${y + 32}`, S.string, 3.2); line(`M${x + d * .6} ${y + 31} L${x + d * .5} ${y + 37}`, '#c9964a', 4.4); }
}
const ear = (S, x, d) => { const m = v => x + d * v; form(`M${m(0)} -8 Q${m(-15)} -14 ${m(-16)} 3 Q${m(-15)} 21 ${m(0)} 20 Z`, S.skin, { k: 4, lw: 2, fur: .3 }); line(`M${m(-10)} -3 Q${m(-4)} 0 ${m(-7)} 6 Q${m(-10)} 9 ${m(-7)} 13`, S.line, 2, .6); };
function hisHead(S) {
  ear(S, -43, 1);
  const f = P('M4 -50 C34 -50 50 -30 49 -2 C48 30 30 52 7 52 C-20 52 -43 32 -45 0 C-47 -30 -28 -50 4 -50 Z'); form(f, S.skin, { k: 9, lw: 2, fur: .4, shade: .42 });
  clip(f, () => { cheeks(S, .3);
    // the fade: clipped close by the ears, darker towards the top
    for (const [x0, x1, x2] of [[-52, -30, -36], [54, 45, 47]]) { const g = c.createLinearGradient(0, -36, 0, 12); g.addColorStop(0, S.hair); g.addColorStop(.35, fade(S.hair, .86)); g.addColorStop(.75, fade(S.hair, .5)); g.addColorStop(1, fade(S.hair, .62)); c.fillStyle = g; c.beginPath(); c.moveTo(x0, -52); c.lineTo(x1, -52); c.lineTo(x1, -26); c.quadraticCurveTo(x1 - 1, -16, x2, -8); c.lineTo(x2, 14); c.lineTo(x0, 14); c.fill(); }
  });
  // a full beard, combed down, joined to the moustache
  const beard = P('M-46 0 C-49 20 -45 38 -33 51 C-22 62 -6 67 10 67 C27 66 42 58 48 43 C53 30 53 14 50 -2 C49 8 46 17 41 22 C36 26 31 26 28 22 C24 18.5 18 17.5 13 20 C7 17.5 0 19 -4 23.5 C-8 28 -15 28 -22 23 C-32 16 -41 8 -46 0 Z');
  c.fillStyle = S.hair; for (let i = 0; i < 30; i++) { // its edge isn't cut with scissors
    const a = -.02 + (i + rnd() * .5) / 30 * 3.12, X = Math.cos(a), Y = Math.sin(a), x = 3 + X * 45, y = 25 + Y * 39, r = 3 + rnd() * 4.5; c.beginPath(); c.moveTo(x - Y * 4, y + X * 4); c.quadraticCurveTo(x + X * r * .6, y + Y * r * .6, x + X * r - 1, y + Y * r + 2.5); c.lineTo(x + Y * 4, y - X * 4); c.fill();
  }
  form(beard, S.hair, { k: 9, lw: 0, fur: .2, shade: .5 });
  clip(beard, () => { for (let i = 0; i < 130; i++) { const x = -46 + rnd() * 98, y = 6 + rnd() * 52, d = (x - 6) * .1; strand(`M${x} ${y} Q${x + d * .2} ${y + 6} ${x + d} ${y + 11}`, rnd() < .4 ? '#54444a' : '#0f0a0d', 1.5, .45); } });
  for (let i = 0; i < 26; i++) { const k = i / 25, x = -43 + k * 34, y = 5 + Math.sin(k * 1.7) * 21; strand(`M${x} ${y + 3} L${x + 1.5} ${y - 2.5}`, S.hair, 1.7, .75); }
  // bare skin beside the tuft under his lip
  for (const q of ['M-7 31 Q-3 45 7 45 Q10 42 7.5 37 Q0 37 -7 31 Z', 'M31 30 Q28 44 19 45 Q16 42 17.5 37 Q25 37 31 30 Z']) fill(q, mix(S.skin, SHADE, .1));
  fill('M13 21 C6 17 -4 19 -9 26 C-11 31 -10 35 -9 37 C-6 31 1 27.5 12.5 27.5 C23 27.5 29 30 32.5 36 C36 31 35 26 31 23 C27 18 19 17 13 21 Z', S.hair);
  line('M14 0 Q19 7 25 12.5 Q26 19 19.5 19.5 M5 14 Q2.5 18.5 7.5 20 Q12 21.5 16 20', mix(S.skin, SHADE, .55), 2.4, .85); line('M17 5 Q19 9 21.5 11.5', '#ffe2bd', 2.2, .55);
  // short on top, combed over from the side
  form('M-45 -12 C-52 -34 -46 -50 -30 -58 C-12 -68 18 -69 34 -61 C49 -53 55 -36 51 -10 C50 -20 48 -27 44 -31 C36 -34 27 -36 17 -37 C2 -41 -14 -40 -25 -36 C-32 -31 -34 -24 -36 -14 C-39 -9 -43 -8 -45 -12 Z', S.hair, { k: 8, lw: 2, shade: .4, fur: .3 });
  for (const q of ['M30 -40 C14 -54 -14 -56 -38 -40', 'M38 -44 C20 -60 -12 -62 -40 -46', 'M22 -40 C8 -49 -12 -50 -30 -40', 'M44 -38 C40 -52 26 -60 10 -62', 'M47 -30 C46 -40 42 -48 36 -53']) { strand(q, '#5d4d55', 2, .6); strand(q.replace(/M(-?[\d.]+)/, (_, n) => `M${+n + 3}`), '#0c080b', 1.6, .6); }
}

// the back of each head, for when they turn over and pretend not to hear
function herNape(S) {
  form(HOOD, S.top, { k: 13, lw: 2.4, shade: .9 });
  lines(['M0 -66 C-8 -30 -8 20 2 60', 'M-34 -54 C-56 -30 -58 10 -44 48', 'M36 -54 C50 -28 50 12 38 44'], S.topD, 2.6, .8); lines(['M-28 -58 C-48 -34 -52 4 -40 38'], S.seam, 1.8, .5); gather(S);
}
function hisNape(S) {
  ear(S, -43, 1); ear(S, 47, -1); form('M-34 34 L42 34 L40 70 Q4 80 -30 70 Z', mix(S.skin, SHADE, .12), { k: 6, lw: 2, fur: .3 });
  const f = P('M4 -62 C38 -62 53 -36 50 -2 C48 30 30 52 7 52 C-20 52 -44 32 -46 0 C-49 -36 -30 -62 4 -62 Z'); form(f, S.skin, { k: 9, lw: 2, fur: .4, shade: .42 });
  clip(f, () => { const g = c.createLinearGradient(0, -30, 0, 44); g.addColorStop(0, S.hair); g.addColorStop(.45, fade(S.hair, .92)); g.addColorStop(1, fade(S.hair, .2)); c.fillStyle = g; c.fillRect(-60, -66, 124, 116); for (let i = 0; i < 120; i++) { const x = -46 + rnd() * 96, y = -60 + rnd() * 70; strand(`M${x} ${y} L${x + (x - 4) * .04} ${y + 6}`, rnd() < .4 ? '#5d4d55' : '#0c080b', 1.5, .45); } });
}
const popcorn = (x, y) => { for (const [n, dy, x0] of [[4, -14, -18], [6, -7, -29], [7, 0, -33]]) for (let i = 0; i < n; i++) { const X = x + x0 + i * 11 + rnd() * 3, Y = y + dy + rnd() * 3; form(`M${X - 7} ${Y} Q${X - 8} ${Y - 7} ${X - 1} ${Y - 7} Q${X + 4} ${Y - 10} ${X + 7} ${Y - 2} Q${X + 9} ${Y + 4} ${X + 1} ${Y + 5} Q${X - 6} ${Y + 6} ${X - 7} ${Y} Z`, i % 3 ? '#fff6d8' : '#ffe39a', { k: 2, fur: 0, lw: 1.1 }); }
  form(`M${x - 40} ${y} Q${x} ${y + 9} ${x + 40} ${y} Q${x + 36} ${y + 28} ${x + 16} ${y + 36} L${x - 16} ${y + 36} Q${x - 36} ${y + 28} ${x - 40} ${y} Z`, '#f1e6cf', { k: 7, lw: 2 }); for (let i = -2; i <= 2; i++) fill(`M${x + i * 14 - 5} ${y + 17} L${x + i * 14} ${y + 11} L${x + i * 14 + 5} ${y + 17} L${x + i * 14} ${y + 23} Z`, '#3f7f9f', .85); };
const moons = S => { if (!S.motif) return; for (let y = -16, r = 0; y < 90; y += 17, r++) for (let x = -46 + r % 2 * 10; x < 106; x += 20) (r + Math.round(x / 20)) % 2 ? fill(`M${x + 3} ${y - 4} Q${x - 5} ${y - 4} ${x - 4} ${y} Q${x - 3} ${y + 5} ${x + 4} ${y + 3} Q${x - 1} ${y + 1} ${x + 3} ${y - 4} Z`, S.motif, .8) : fill(`M${x} ${y - 4} L${x + 1.3} ${y - 1.3} L${x + 4} ${y} L${x + 1.3} ${y + 1.3} L${x} ${y + 4} L${x - 1.3} ${y + 1.3} L${x - 4} ${y} L${x - 1.3} ${y - 1.3} Z`, S.motif, .8); };
const cuffs = (S, x0, x1, y) => { form(`M${x0} ${y} Q${(x0 + x1) / 2} ${y + 3} ${x1} ${y - 1} L${x1 - 1} ${y + 9} Q${(x0 + x1) / 2} ${y + 12} ${x0 + 1} ${y + 10} Z`, mix(S.pants, SHADE, .16), { k: 3, fur: .3, lw: 1.6 }); for (let x = x0 + 5; x < x1 - 2; x += 5) line(`M${x} ${y + 3} L${x} ${y + 9}`, mix(S.pants, SHADE, .5), 1.2, .45); };
// Four ways to sit on a sofa. In each, the far leg is painted first.
const turned = (x, y, a, fn) => { c.save(); c.translate(x, y); c.rotate(a); fn(); c.restore(); };
const trouser = (S, d, far) => form(d, far ? mix(S.pants, SHADE, .17) : S.pants, { k: 10, lw: 2.2, inner: () => moons(S) });
const folds = (S, dark, light = []) => { lines(dark, mix(S.pants, SHADE, .6), 2.3, .5); lines(light, mix(S.pants, '#ffffff', .4), 2, .4); };
// both feet on the floor
function lap(S, cuff) {
  slipper(71, 94, S.sock, 1); slipper(31, 97, S.sock, 1);
  trouser(S, 'M8 -26 C40 -36 78 -36 90 -18 C99 -2 91 28 85 82 L59 82 C62 50 60 28 48 12 L4 10 Z', true); if (cuff) cuffs(S, 58, 86, 78);
  trouser(S, 'M-52 -20 C-62 -4 -56 16 -36 17 C-20 20 -4 20 6 24 C14 32 15 52 14 85 L43 85 C50 46 58 18 53 -4 C48 -24 26 -31 0 -30 C-20 -30 -40 -28 -52 -20 Z'); if (cuff) cuffs(S, 13, 44, 80);
  folds(S, ['M7 23 Q20 16 28 5', 'M58 22 Q70 14 75 3', 'M-30 6 Q-12 0 6 5', 'M18 48 Q28 52 40 46'], ['M-34 -14 Q-4 -24 30 -19', 'M46 0 Q48 20 42 44']);
}
// one knee over the other, the top foot in the air
function crossed(S, cuff) {
  slipper(53, 97, S.sock, 1);
  trouser(S, 'M6 -24 C36 -34 70 -34 80 -16 C87 4 77 40 69 85 L41 85 C43 52 42 32 32 14 L0 10 Z', true); if (cuff) cuffs(S, 40, 70, 80);
  turned(101, 47, .5, () => slipper(0, 0, S.sock, 1));
  trouser(S, 'M-52 -20 C-62 -4 -56 16 -36 18 C-14 22 14 16 38 6 C52 1 62 0 67 6 C74 16 78 26 81 42 L110 32 C110 12 108 -12 102 -30 C96 -48 80 -54 60 -50 C32 -44 -26 -34 -52 -20 Z');
  if (cuff) turned(96, 36, -.33, () => cuffs(S, -16, 16, -4));
  folds(S, ['M66 5 Q76 -4 80 -16', 'M-30 6 Q-8 4 14 -4', 'M40 5 Q46 -4 46 -12', 'M84 14 Q94 14 102 6'], ['M-34 -14 Q8 -30 56 -40', 'M95 -28 Q102 -8 103 12']);
}
// one leg tucked up on the seat, the other over the edge
function tucked(S, cuff) {
  slipper(73, 96, S.sock, 1);
  trouser(S, 'M2 -26 C40 -38 80 -38 93 -18 C101 0 94 34 89 84 L61 84 C64 52 62 34 50 16 L0 12 Z', true); if (cuff) cuffs(S, 60, 90, 79);
  folds(S, ['M60 24 Q72 16 78 4'], ['M88 -4 Q90 20 84 48']);
  trouser(S, 'M-34 -28 C-58 -24 -80 -10 -80 8 C-78 22 -60 24 -40 18 C-8 10 24 -4 40 -20 L20 -30 Z');
  turned(47, 13, -.1, () => slipper(0, 0, S.sock, 1));
  trouser(S, 'M-78 2 C-86 18 -76 32 -54 33 C-24 35 14 32 41 25 L38 0 C16 4 -18 4 -44 -2 C-60 -6 -73 -6 -78 2 Z');
  if (cuff) turned(39, 12, Math.PI / 2 - .12, () => cuffs(S, -14, 14, -5));
  folds(S, ['M-70 6 Q-54 0 -38 4', 'M-60 18 Q-44 22 -30 18', 'M6 16 Q14 10 14 5'], ['M-60 -10 Q-40 -20 -16 -22', 'M-48 6 Q-10 10 26 8']);
}
// lying back with both feet up on the seat
function loungeLegs(S, cuff) {
  slipper(128, 1, S.sock, 1);
  trouser(S, 'M-6 -22 C30 -36 62 -62 82 -68 C100 -72 112 -62 118 -48 C128 -28 136 -14 142 -8 L116 2 C108 -10 100 -22 92 -32 C70 -20 40 6 14 14 Z', true); if (cuff) turned(129, -4, -.36, () => cuffs(S, -15, 15, -6));
  slipper(94, 5, S.sock, 1);
  trouser(S, 'M-46 -20 C-58 0 -48 18 -26 18 C0 20 18 6 32 -12 C42 -26 50 -40 57 -48 C64 -34 72 -18 80 2 L108 -5 C104 -30 96 -64 84 -86 C74 -102 56 -102 44 -90 C24 -70 -4 -42 -24 -32 Z');
  if (cuff) turned(94, -1, -.24, () => cuffs(S, -15, 15, -5));
  folds(S, ['M57 -48 Q66 -56 70 -68', 'M-12 4 Q8 -4 18 -18', 'M76 -26 Q86 -26 94 -34'], ['M-14 -30 Q20 -56 50 -88', 'M78 -82 Q90 -56 96 -30']);
}
function leg(S, cuff) { // standing: one leg, hung from the hip, with its foot
  const y = cuff ? 128 : 134;
  slipper(-4, 144, S.sock, 1); form(`M-25 -26 Q0 -34 25 -26 C28 20 22 80 19 ${y} Q0 ${y + 5} -19 ${y} C-24 80 -30 20 -25 -26 Z`, S.pants, { k: 9, lw: 2.1, inner: () => moons(S) }); if (cuff) cuffs(S, -19, 19, 125);
  lines(['M-8 50 Q4 56 16 50', 'M-14 104 Q-2 110 12 105'], mix(S.pants, SHADE, .6), 2.2, .45); lines(['M-13 0 Q-16 40 -11 84'], mix(S.pants, '#ffffff', .4), 2, .35);
}
function herTop(S) {
  // the hoodie: soft, a size too big, with a pocket for snacks
  form('M-34 -98 C-52 -90 -60 -52 -57 -6 Q-4 12 53 -6 C55 -52 49 -88 34 -98 Q0 -108 -34 -98 Z', S.top, { k: 12, lw: 2.4, shade: .9 }); lines(['M-56 -14 Q-4 3 52 -14'], S.topD, 2.6, .9); for (let x = -50; x < 50; x += 8) line(`M${x} ${-3 - Math.abs(x) * .09} L${x} ${3 - Math.abs(x) * .1}`, S.topD, 1.6, .7);
  lines(['M-30 -14 Q-30 -30 -18 -42 L20 -42 Q32 -30 31 -14', 'M-43 -70 Q-48 -44 -44 -24', 'M42 -66 Q46 -44 42 -24'], S.topD, 2.6, .85); lines(['M-38 -84 Q-49 -56 -48 -30', 'M-16 -45 L18 -45'], S.seam, 2, .5);
}
function hisTop(S) {
  // broad shoulders in an old T-shirt
  form('M-21 -124 L29 -124 L36 -92 Q6 -70 -28 -92 Z', mix(S.skin, SHADE, .16), { k: 5, lw: 2 });
  form('M-28 -103 C-50 -100 -66 -86 -69 -60 C-71 -36 -66 -18 -65 -4 Q-4 12 61 -4 C62 -18 67 -36 66 -60 C63 -86 52 -98 36 -103 Q5 -76 -28 -103 Z', S.top, { k: 13, lw: 2.4, shade: .9 });
  lines(['M-50 -58 Q-56 -34 -49 -14', 'M-24 -14 Q0 -4 28 -14', 'M46 -56 Q52 -34 45 -16', 'M-34 -62 Q-14 -50 2 -58', 'M8 -58 Q26 -50 42 -62'], S.topD, 2.6, .85); lines(['M-50 -80 Q-61 -52 -57 -26', 'M-12 -26 Q8 -18 30 -28'], S.seam, 2, .5);
  line('M-27 -99 Q5 -71 35 -99', mix(S.top, '#ffffff', .16), 4.5, .95); line('M-29 -95 Q5 -65 37 -95', S.topD, 1.8, .9);
}

const LEGS = cuff => ({ lap: [[-70, -46, 186, 154], S => lap(S, cuff)], crossed: [[-70, -62, 212, 174], S => crossed(S, cuff)], tucked: [[-94, -48, 206, 156], S => tucked(S, cuff)], lounge: [[-62, -108, 230, 132], S => loungeLegs(S, cuff)], leg: [[-34, -38, 68, 194], S => leg(S, cuff)] });
const HANDS = { palm: [[-20, -26, 52, 46], palm], fist: [[-20, -22, 44, 42], fist] };
const PARTS = {
  her: { head: [[-92, -84, 164, 198], herHead], nape: [[-92, -84, 164, 198], herNape], ...LEGS(false), ...HANDS, top: [[-72, -112, 140, 126], herTop], bowl: [[-50, -22, 100, 70], () => popcorn(0, 0)] },
  him: { head: [[-68, -78, 134, 162], hisHead], nape: [[-68, -78, 144, 162], hisNape], ...LEGS(true), ...HANDS, top: [[-80, -132, 154, 148], hisTop] },
};
const kept = {};
// A dark line round the painted shape, the way a comic artist would go over it last.
const outlined = L => {
  const cv = document.createElement('canvas'), g = cv.getContext('2d'), k = L.cv.width / L.w; cv.width = L.cv.width; cv.height = L.cv.height;
  for (let i = 0; i < 16; i++) g.drawImage(L.cv, Math.cos(i * Math.PI / 8) * 1.7 * k, Math.sin(i * Math.PI / 8) * 1.7 * k);
  g.globalCompositeOperation = 'source-in'; g.fillStyle = INK; g.fillRect(0, 0, cv.width, cv.height); g.globalCompositeOperation = 'source-over'; g.drawImage(L.cv, 0, 0);
  return { ...L, cv };
};
const part = (who, name) => kept[who + name] ||= (() => { const [box, fn] = PARTS[who][name]; return outlined(layer(...box, g => { start(g, 21); fn(COUPLE[who]); }, name === 'head' || name === 'nape' ? 3 : 2)); })();
const lay = (g, who, name) => { if (NK.paintedPart?.(g, who, name)) return; const L = part(who, name); g.drawImage(L.cv, L.x, L.y, L.w, L.h); };

// ---------- faces ----------
// The face looks a little to the right, so everything sits off centre.
const EX = [-9, 27], EY = 2;
// A big round eye, a touch flatter on top and a touch higher at its outer end. s: which way is out. a, b: half its width and height.
const upper = (x, y, a, b, s) => { const m = v => x + s * v * a, n = v => y + v * b; return `M${m(-1)} ${n(.12)} C${m(-.98)} ${n(-.62)} ${m(-.5)} ${n(-.98)} ${m(.05)} ${n(-.98)} C${m(.6)} ${n(-.98)} ${m(1)} ${n(-.7)} ${m(1)} ${n(-.06)}`; };
const round = (x, y, a, b, s) => { const m = v => x + s * v * a, n = v => y + v * b; return new Path2D(`${upper(x, y, a, b, s)} C${m(1)} ${n(.62)} ${m(.55)} ${n(1)} ${m(0)} ${n(1)} C${m(-.55)} ${n(1)} ${m(-1)} ${n(.66)} ${m(-1)} ${n(.12)} Z`); };
// eyes: calm, wide, half, drag, shut, happy, squeeze, wink or one. raise and slant: the brows. mouth: see below. k: how open.
function face(g, who, { eyes = 'calm', raise = 0, slant = 0, mouth = 'smile', k = 1, lx = 0, ly = 0, tired = false } = {}) {
  const S = COUPLE[who], her = who === 'her', crease = mix(S.skin, SHADE, .62), shutLine = mix(S.brow, S.skin, .22); start(g, 3);
  // Big round eyes with only a soft crease round them, never a dark lash line.
  EX.forEach((x, i) => {
    const w = (her ? 11.6 : 10.6) - (i ? .8 : 0), how = eyes === 'wink' ? (i ? 'squeeze' : 'happy') : eyes === 'one' ? (i ? 'half' : 'shut') : eyes;
    if (tired) line(`M${x - w + 1} ${EY + 14} Q${x} ${EY + 19} ${x + w - 1} ${EY + 14}`, mix(S.skin, '#6a3a6a', .55), 2.4, .8);
    if (how === 'happy') line(`M${x - w} ${EY + 4} Q${x} ${EY - 9} ${x + w} ${EY + 4}`, shutLine, 2.8);
    else if (how === 'shut') line(`M${x - w} ${EY + 1} Q${x} ${EY + 9} ${x + w} ${EY + 1}`, shutLine, 2.8);
    else if (how === 'squeeze') line(`M${x - w} ${EY + 1} L${x + w} ${EY + 1}`, shutLine, 3);
    else {
      const big = how === 'wide', a = big ? w + 1.4 : w, b = big ? 14 : her ? 11 : 9.6, sag = how === 'drag' ? k * 8 : 0, e = big || sag ? egg(x, EY, a, sag ? 10 : b) : round(x, EY, a, b, i ? 1 : -1), top = how === 'half' ? EY + .5 : EY - b;
      if (sag) { const q = egg(x, EY + 5 + sag * .5, a, 9 + sag * .6); fill(q, '#e09a86'); line(q, S.line, 1.6, .6); }
      fill(e, '#fffaf0');
      clip(e, () => {
        const px = x + 1 + lx * (big ? 2.4 : 3), py = EY + ly * 2.6 + (how === 'half' ? 3.5 : how === 'drag' ? -4 : -.6), z = big || sag ? .7 : her ? 1.32 : 1.18;
        fill(egg(px, py, 6.8 * z, 7.8 * z), mix(S.eyes, '#150b12', .3)); fill(egg(px, py, 5.8 * z, 6.8 * z), S.eyes); fill(egg(px, py + 3.2 * z, 4.8 * z, 3.6 * z), S.glint, .9); fill(egg(px, py, 3.6 * z, 4.5 * z), '#150b12'); fill(egg(px - 2.1 * z, py - 3.1 * z, 2.4 * z), '#ffffff'); fill(egg(px + 2.5 * z, py + 3.3 * z, 1.2 * z), '#ffffff', .9);
        c.fillStyle = fade(SHADE, .16); c.fillRect(x - 16, EY - 20, 32, 20 - b * .66); // the lid's shadow
        if (how === 'half') { c.fillStyle = mix(S.skin, SHADE, .14); c.fillRect(x - 16, EY - 18, 32, 18.5); }
      });
      line(e, crease, 1.3, .55);
      if (how === 'half') line(`M${x - w} ${top} L${x + w} ${top}`, shutLine, 2.4);
      else line(sag ? `M${x - a} ${EY - 2} Q${x} ${EY - 17} ${x + a} ${EY - 2}` : big ? `M${x - a * .96} ${EY - b * .3} C${x - a * .7} ${EY - b * 1.24} ${x + a * .7} ${EY - b * 1.24} ${x + a * .96} ${EY - b * .3}` : upper(x, EY, a, b, i ? 1 : -1), crease, 2, .85);
    }
  });
  // slant above 0 is cross, below 0 is worried
  const up = -raise - 2.5, brow = (x0, y0, x1, y1, x2, y2, w) => { const d = `M${x0} ${y0} Q${x1} ${y1} ${x2} ${y2}`; line(d, S.brow, w); line(`M${(x0 + x1) / 2} ${(y0 + y1) / 2} Q${(x0 + 2 * x1 + x2) / 4} ${(y0 + 2 * y1 + y2) / 4 - .5} ${x2} ${y2}`, S.brow, w * 1.35); };
  brow(-21.5, -11 + up - slant * .5, -12, -20 + up, 0, -15.5 + up + slant, her ? 3 : 5); brow(37.5, -10 + up - slant * .5, 29, -19.5 + up, 18.5, -15.5 + up + slant, her ? 3 : 5);
  const him = !her, lips = him ? '#b96a58' : S.lips, dark = him ? '#2a1519' : mix(S.lips, SHADE, .5);
  const hole = (x, y, a, b, teeth) => { const e = egg(x, y, a, b); if (him) fill(egg(x, y, a + 3, b + 3), lips); fill(e, '#5e1f2e'); clip(e, () => { fill(egg(x, y + b, a * .8, b * .6), '#d9727a'); if (teeth) fill(`M${x - a} ${y - b} L${x + a} ${y - b} L${x + a} ${y - b * .45} Q${x} ${y - b * .2} ${x - a} ${y - b * .45} Z`, '#fffaf0'); }); line(e, him ? '#8e4a44' : lips, 2.4); };
  if (mouth === 'smile') { if (him) { fill('M-4 27 Q12 30 28 26 Q22 38 12.5 38 Q2 38 -4 27 Z', lips); line('M-6 26 Q12 36 30 25', dark, 2.4, .95); line('M7 35.5 Q12.5 37 18 35', '#eaa184', 1.8, .7); }
    else { fill('M0 29 Q6 24.5 10.5 26 Q13 27 15 25.5 Q20 24.5 25 27 Q20 37.5 12.5 37.5 Q5 37.5 0 29 Z', lips); line('M0 29 Q8 31 13 30.5 Q20 30 26 26', dark, 1.9, .9); line('M9 34 Q13 35.5 17 33.5', '#e9a08c', 2, .7); } }
  else if (mouth === 'flat' || mouth === 'skew' || mouth === 'wobble') { const s = mouth === 'flat' ? 'M2 29.5 Q12 29 22 29.5' : mouth === 'skew' ? 'M2 31.5 Q12 30 22 26.5' : 'M1 31 Q6 26 11 30 Q17 34 23 28'; fill(egg(12, 30, 9.5, 4.2), lips); line(s, dark, 2.2, .95); }
  else if (mouth === 'gasp') hole(12, 32, 6.5, 9.5); else if (mouth === 'yawn') hole(12, 32, 10, 4 + 10 * k); else if (mouth === 'shout') hole(12, 32, 12, 9, true); else if (mouth === 'doze') hole(12, 31, 5, 4 + k);
  else if (mouth === 'grin') { const e = P('M-1 25 Q12 30 25 25 Q22 41 12 41 Q2 41 -1 25 Z'); if (him) line(e, lips, 5); fill(e, '#5e1f2e'); clip(e, () => { fill('M-3 22 L27 22 L27 30 Q12 34 -3 30 Z', '#fffaf0'); fill(egg(12, 43, 8, 6), '#d9727a'); }); line(e, him ? '#8e4a44' : lips, 2.2); }
}

const head = (g, who, f) => { if (NK.paintedHead?.(g, who, f)) return; lay(g, who, f === 'away' ? 'nape' : 'head'); if (f && f !== 'away') face(g, who, f); };

// ---------- putting them together ----------
const HEAD = [2, -146, .98];
const SHOULDER = { her: [[-38, -77], [38, -77]], him: [[-49, -78], [47, -78]] };
const lerp = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];
// The two edges of a limb that bends once, wider at the top than at the wrist.
function edges(from, elbow, to, [w0, w1, w2]) {
  const a = lerp(from, elbow, .66), b = lerp(elbow, to, .34), mid = [];
  for (let i = 0; i <= 5; i++) mid.push([lerp(from, a, i / 5), w0 + (w1 - w0) * i / 5 * .8]);
  for (let i = 1; i <= 8; i++) { const k = i / 8; mid.push([lerp(lerp(a, elbow, k), lerp(elbow, b, k), k), w1 + (k < .5 ? (w0 - w1) * .2 * (1 - 2 * k) : (w2 - w1) * .3 * (2 * k - 1))]); }
  for (let i = 1; i <= 5; i++) mid.push([lerp(b, to, i / 5), w1 + (w2 - w1) * (.3 + .7 * i / 5)]);
  const one = [], two = [];
  mid.forEach(([p, w], i) => { const q = mid[Math.max(0, i - 1)][0], r = mid[Math.min(mid.length - 1, i + 1)][0], d = Math.hypot(r[0] - q[0], r[1] - q[1]) || 1, x = -(r[1] - q[1]) / d * w / 2, y = (r[0] - q[0]) / d * w / 2; one.push([p[0] + x, p[1] + y]); two.push([p[0] - x, p[1] - y]); });
  return [one, two];
}
const trace = (g, pts, on) => pts.forEach((p, i) => (i || on ? g.lineTo(...p) : g.moveTo(...p)));
// A sleeve or a bare arm, painted live: a dark edge that fades into the shoulder, a lit side, a shaded side and creases in the bend.
function sleeve(g, who, from, elbow, to, widths, col, { lit, dark, creases, paint }) {
  const [one, two] = edges(from, elbow, to, widths), n = one.length, wide = who === 'her' ? 42 : 56, low = one[n >> 1][1] + one[n - 2][1] > two[n >> 1][1] + two[n - 2][1] ? one : two, high = low === one ? two : one;
  const inside = ([x, y], i) => i < n * .4 && Math.abs(x) < wide && y > -98;
  const shape = () => { g.beginPath(); trace(g, one); trace(g, [...two].reverse(), true); g.closePath(); };
  g.save(); g.lineCap = g.lineJoin = 'round'; g.strokeStyle = NK.hasCouple?.(who) ? '#40252f' : INK; g.lineWidth = 7;
  for (const side of [one, two]) { g.beginPath(); trace(g, side.filter((p, i) => !inside(p, i))); g.stroke(); }
  if (!inside(from, 0)) { g.beginPath(); g.arc(...from, widths[0] / 2, 0, 7); g.stroke(); }
  g.fillStyle = col; shape(); g.fill(); g.beginPath(); g.arc(...from, widths[0] / 2, 0, 7); g.fill();
  if (NK.hasCouple?.(who)) { g.save(); g.beginPath(); g.arc(...from, widths[0] / 2, 0, 7); g.clip(); NK.paintedCloth(g, who, paint, from, elbow, to); g.restore(); }
  shape(); g.clip(); const painted = NK.paintedCloth?.(g, who, paint, from, elbow, to);
  for (const [side, tone, w, a] of painted ? [[low, dark, 9, .28]] : [[low, dark, 13, .3], [low, dark, 6, .4], [high, lit, 4.5, .5]]) { g.strokeStyle = tone; g.lineWidth = w; g.globalAlpha = a; g.beginPath(); trace(g, side.slice(3)); g.stroke(); }
  if (creases) { // the cloth bunches up on the inside of the elbow
    const e = lerp(lerp(from, elbow, .8), lerp(elbow, to, .2), .5), into = lerp(from, to, .5), d = Math.hypot(into[0] - e[0], into[1] - e[1]) || 1, a = Math.atan2(into[1] - e[1], into[0] - e[0]);
    g.strokeStyle = dark; if (d > 7) for (const [t, r, w] of [[-.75, 15, 2.2], [.1, 7, 2.6], [.95, 13, 2]]) { const x = Math.cos(a + t), y = Math.sin(a + t); g.lineWidth = w; g.globalAlpha = .75; g.beginPath(); g.moveTo(e[0] + x * 16, e[1] + y * 16); g.quadraticCurveTo(e[0] + x * 8 - y * 4, e[1] + y * 8 + x * 4, e[0] + x * (15 - r), e[1] + y * (15 - r)); g.stroke(); }
  }
  g.restore();
}
// Shoulder i, past an elbow, to the wrist, and then the hand: 'palm' or 'fist'. Her sleeves are long, his stop above the elbow.
const wristOf = ([elbow, to]) => { const a = Math.atan2(to[1] - elbow[1], to[0] - elbow[0]); return [a, [to[0] - Math.cos(a) * 9, to[1] - Math.sin(a) * 9]]; };
function arm(g, who, i, to) {
  const S = COUPLE[who], from = SHOULDER[who][i], [elbow] = to, [, wrist] = wristOf(to), cloth = { lit: S.seam, dark: S.topD, paint: 'top' };
  if (who === 'her') sleeve(g, who, from, elbow, wrist, [33, 29, 22], S.top, { ...cloth, creases: true });
  else {
    sleeve(g, who, from, elbow, wrist, [25, 25, 18], S.skin, { lit: '#f0b98f', dark: mix(S.skin, SHADE, .6), paint: 'skin' });
    const hem = lerp(from, elbow, .62); sleeve(g, who, from, lerp(from, hem, .5), hem, [33, 35, 35], S.top, cloth);
  }
}
function handAt(g, who, i, to) {
  const S = COUPLE[who], [a, wrist] = wristOf(to);
  g.save(); g.translate(...wrist); g.rotate(a);
  if (NK.paintedWrist?.(g, who, i)); else if (who === 'her') { box(g, -7, -12.5, 9, 25, 3, S.top, 3.4); g.strokeStyle = S.topD; g.lineWidth = 1.5; for (const y of [-6, 0, 6]) { g.beginPath(); g.moveTo(-5, y); g.lineTo(0, y); g.stroke(); } }
  else if (i) { box(g, -9, -11, 8, 22, 2, '#26222c', 3); box(g, -11, -6, 12, 12, 4, '#3d3946', 3); } // he never takes his watch off
  g.translate(10, 0); if (Math.abs(a) > Math.PI / 2) g.scale(1, -1); lay(g, who, to[2] || 'palm'); g.restore();
}
// What each way of sitting does to the rest of the body: how far it leans, and where the arms go with nothing in them.
const SIT = {
  lap: { back: [[-68, -34], [-30, -9]], front: [[68, -36], [38, -12]] },
  crossed: { bend: -.05, back: [[-66, -34], [-26, -8]], front: [[62, -54], [88, -39]] },
  tucked: { bend: -.04, back: [[-70, -38], [-54, 2]], front: [[68, -38], [62, -26]] },
  lounge: { bend: -.42, lift: 13, tilt: .2, back: [[-96, -112], [-46, -150]], front: [[92, -120], [46, -156]], behind: true },
};
// o: { sit, step, lean, bend, breath, back, front, tilt, flip, dx, dy, face, held, reach, behind, crown }
// sit: true for both feet on the floor, or 'crossed', 'tucked' or 'lounge'. back, front: the two arms, each [elbow, hand, grip]. step: -1 to 1 while walking.
// lean turns the whole body, bend only what is above the hip. flip: looking behind. held(g): something in their hands.
// reach: the arms go over the face. behind: the back arm goes behind the body. crown(g): drawn behind the head.
function person(g, who, o = {}) {
  const pose = o.sit ? o.sit === true ? 'lap' : o.sit : null, way = SIT[pose] || {}, { step = 0, lean = 0, breath = 0, flip = false, dx = 0, dy = 0, face: f = {}, held, reach = false, crown } = o;
  const [hx, hy, k] = HEAD, back = o.back || way.back, front = o.front || way.front, behind = o.behind ?? (pose ? way.behind && !o.back : true), [bend, lift, tilt] = ['bend', 'lift', 'tilt'].map(n => (o[n] || 0) + (way[n] || 0));
  g.save(); g.rotate(lean);
  if (pose) lay(g, who, pose);
  else for (const [x, q] of [[1, -step], [-1, step]]) { g.save(); g.translate(x * (23 - 12 * Math.abs(step)), -Math.max(0, q) * 5); g.rotate(-q * .2); lay(g, who, 'leg'); g.restore(); }
  g.translate(0, -lift); g.rotate(bend); if (back && behind) { arm(g, who, 0, back); handAt(g, who, 0, back); }
  g.save(); g.scale(1, 1 + breath); lay(g, who, 'top'); g.restore();
  const wave = () => { // a fist closes over what they hold, an open hand carries it
    const near = back && !behind, grip = near && back[2] === 'fist';
    if (near) arm(g, who, 0, back); if (near && !grip) handAt(g, who, 0, back); if (front) arm(g, who, 1, front); held?.(g); if (grip) handAt(g, who, 0, back); if (front) handAt(g, who, 1, front);
  };
  if (!reach) wave();
  g.save(); g.translate(hx + dx, hy + dy); g.translate(0, 40); g.rotate(tilt); g.translate(0, -40); g.scale(flip ? -k : k, k); crown?.(g); head(g, who, f); g.restore();
  if (reach) wave();
  g.restore();
}
const popBowl = g => lay(g, 'her', 'bowl');

Object.assign(NK, { COUPLE, person, personHead: head, popBowl });
}
