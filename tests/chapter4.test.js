const test = require('node:test');
const assert = require('node:assert/strict');
for (const f of ['data', 'game', 'story', 'chapter1', 'chapter2', 'chapter3', 'chapter4']) require(`../js/${f}.js`);
const { CHAPTERS } = globalThis.NK;
const { Chapter, ITEMS, puzzle: { STARS, starAt, starsMeet, SOUP, soupMix, soupRoute, TABLE, CLUES, LOCK } } = CHAPTERS[3];

const make = saved => new Chapter(saved, () => 0.5);
const wait = (g, s = 0.1) => { for (let i = 0; i < s * 60; i++) g.update(1 / 60); };
const settle = g => { let n = 0; do { g.update(1 / 60); assert.ok(++n < 60 * 200, 'never finished'); } while (g.phase === 'story' && (g.busy() || g.walk.length || g.arrived)); };
const act = (g, id, verb) => { assert.ok(g.spots().some(s => s.id === id), `${id} is there`); assert.ok(g.verbs(id).some(v => v.id === verb), `${id} ${verb} is offered`); g.act(id, verb); settle(g); };
const use = (g, item, id) => { assert.ok(g.has(item), item); g.use(item, id); settle(g); };
const again = g => make(JSON.parse(JSON.stringify(g.save())));

const lantern = g => { STARS.start.forEach((n, i) => { for (let k = g.flags.stars[i]; k % 4; k++) g.turnStar(i); }); settle(g); act(g, 'panel', 'take'); use(g, 'candle', 'lantern'); };
const pot = g => { act(g, 'door', 'listen'); act(g, 'spoon', 'take'); use(g, 'woodspoon', 'sofa'); use(g, 'cumin', 'door'); };
const soup = g => { pot(g); for (const tin of soupRoute(g.flags.face)) g.pinch(tin); settle(g); };
const lay = (g, t = TABLE.answer) => { for (const row of TABLE.rows) t[row].forEach((v, i) => g.place(row, i, v)); return g.serve(); };
const table = g => { g.tryCupboard(LOCK.code); settle(g); act(g, 'cabinet', 'take'); use(g, 'glasses', 'cloth'); assert.equal(lay(g), 'right'); settle(g); };
const can = g => { if (!g.flags.windowOpen) act(g, 'window', 'open'); use(g, 'can', 'window'); };

test('the chapter can be finished, taking the three jobs in any order', () => {
  for (const order of [[lantern, soup, table], [lantern, table, soup], [soup, lantern, table], [soup, table, lantern], [table, lantern, soup], [table, soup, lantern]]) {
    const g = make(); order.forEach(f => f(g));
    assert.ok(g.allDone(), order.map(f => f.name).join()); assert.equal(g.phase, 'story'); assert.equal(g.goals().at(-1).id, 'sunset');
    can(g); assert.equal(g.phase, 'chapterend'); assert.ok(g.flags.won);
  }
});

test('the star door has one answer, and the edge hint leaves only the middle', () => {
  const n = STARS.size, all = STARS.goal.map((_, i) => [...new Set([0, 1, 2, 3].map(k => starAt(Array(n * n).fill(k), i)))]);
  let found = 0; const s = [];
  const go = i => {
    if (i === n * n) { found++; return; }
    const x = i % n, y = Math.floor(i / n);
    for (const m of all[i]) { if (!!(m & 1) !== !!(y && s[i - n] & 4) || !!(m & 8) !== !!(x && s[i - 1] & 2) || x === n - 1 && m & 2 || y === n - 1 && m & 4) continue; s[i] = m; go(i + 1); }
  };
  go(0); assert.equal(found, 1);
  assert.ok(starsMeet(Array(36).fill(0))); assert.ok(!starsMeet(STARS.start));
  // Every piece that can be wrong starts wrong, so nothing is given away.
  STARS.start.forEach((k, i) => assert.equal(starAt(STARS.start, i) === STARS.goal[i], STARS.goal[i] === 15, `piece ${i}`));
  const g = make(); for (let i = 0; i < 3; i++) g.askHint('lantern'); assert.equal(g.flags.stars.filter(k => k).length, 12); assert.ok(!g.flags.panelOpen);
});

test('only the cat can taste the soup, there is one shortest recipe, and too much of anything starts again', () => {
  const way = soupRoute(SOUP.start); assert.equal(way.length, 9);
  const recipes = new Set(), go = (face, left, used) => { if (face.every(v => !v)) { recipes.add([...used].sort().join()); return; } if (left) for (const t in SOUP.tins) { const f = soupMix(face, t); if (f.every(v => Math.abs(v) <= SOUP.limit)) go(f, left - 1, [...used, t]); } };
  go(SOUP.start, 9, []); assert.equal(recipes.size, 1);
  const g = make(); assert.ok(!g.spots().some(s => s.id === 'pot')); pot(g); assert.equal(g.mate.who, 'him');
  assert.equal(g.pinch('cumin'), 'ruined'); assert.deepEqual(g.flags.face, SOUP.start);
  let last = 'on'; for (let i = 0; i < SOUP.most; i++) { assert.equal(last, 'on'); last = g.pinch(Object.keys(SOUP.tins).find(t => { const f = soupMix(g.flags.face, t); return f.some(v => v) && f.every(v => Math.abs(v) <= SOUP.limit); })); }
  assert.equal(last, 'full'); assert.deepEqual(g.flags.face, SOUP.start);
  // The last hint solves it, a pinch at a time, from anywhere.
  g.pinch('salt'); g.asked.taste = 3; for (let n = 0; !g.flags.soup; n++) { assert.ok(n < 14); const tin = /a pinch of (\w+)/.exec(g.hints('soup').shown[2]); if (tin) g.pinch(tin[1]); else g.freshBowl(); }
});

test('the clues allow one table, and every one of them is needed', () => {
  const perms = a => (a.length < 2 ? [a] : a.flatMap((x, i) => perms([...a.slice(0, i), ...a.slice(i + 1)]).map(p => [x, ...p])));
  const [W, G, D] = TABLE.rows.map(r => perms(Object.keys(TABLE[r])));
  const tables = skip => { let n = 0; for (const who of W) for (const glass of G) for (const dates of D) { const t = { who, glass, dates }; if (Object.entries(CLUES).every(([k, c]) => k === skip || c.test(t))) n++; } return n; };
  assert.equal(tables(), 1); assert.ok(Object.values(CLUES).every(c => c.test(TABLE.answer)));
  for (const id of ['most', 'chipped', 'counts', 'end', 'green', 'auntie', 'photo']) assert.ok(tables(id) > 1, id);
  assert.equal(TABLE.answer.dates.reduce((n, d) => n + +d, 0), 25); assert.ok(TABLE.answer.dates.every(d => d % 2));
  const g = make(); g.tryCupboard(LOCK.code); settle(g); act(g, 'cabinet', 'take'); use(g, 'glasses', 'cloth');
  assert.equal(g.serve(), 'unfinished'); assert.equal(lay(g, { ...TABLE.answer, dates: ['1', '5', '3', '7', '9'] }), 'wrong'); assert.ok(!g.flags.laid);
  g.place('who', 0, 'grandma'); assert.equal(g.flags.table.who.filter(w => w === 'grandma').length, 1); g.clearTable(); assert.ok(g.flags.table.glass.every(v => v === null));
});

test('everything there is to hear can be heard', () => {
  const g = make(); assert.equal(g.missing().length, Object.keys(CLUES).length);
  for (let i = 0; i < 3; i++) act(g, 'human', 'ask'); for (let i = 0; i < 3; i++) act(g, 'door', 'listen');
  act(g, 'phone', 'read'); act(g, 'portrait', 'photo'); act(g, 'dates', 'note'); assert.deepEqual(g.missing(), ['chip']);
  g.tryCupboard(LOCK.code); settle(g); act(g, 'cabinet', 'take'); assert.deepEqual(g.missing(), []);
  const h = make(); pot(h); for (let i = 0; i < 2; i++) act(h, 'cook', 'ask'); assert.ok(h.heard('end') && h.heard('green'));
});

test('the can is not for sharing until there is nothing else left to do', () => {
  const g = make(); act(g, 'window', 'open'); use(g, 'can', 'window'); assert.ok(g.has('can')); assert.equal(g.stray, 'waiting');
  lantern(g); soup(g); table(g); assert.ok(g.sun > 0); wait(g, 20); assert.ok(g.sun > 0.2, 'the sun waits'); assert.equal(g.hints('sunset').step, 'stuck');
  g.use('can', 'window'); let fell = false, seen = new Set();
  for (let i = 0; i < 60 * 200 && g.phase === 'story'; i++) { g.update(1 / 60); seen.add(g.stray); if (g.eating && g.sun < 0.01) fell = true; if (g.eating) assert.ok(g.sun < 0.05, 'nobody eats before the sun is down'); }
  assert.ok(fell); assert.deepEqual([...seen], ['waiting', 'eating', 'full']); assert.ok(!g.has('can'));
});

test('the cat never eats what they are waiting for, and keeps quiet while they pray', () => {
  const g = make(); for (let i = 0; i < 4; i++) act(g, 'samosas', 'take'); assert.ok(g.spots().some(s => s.id === 'samosas'));
  lantern(g); soup(g); table(g); act(g, 'window', 'open'); g.drain(); g.use('can', 'window');
  let quiet = 0;
  for (let i = 0; i < 60 * 200 && g.phase === 'story'; i++) { g.update(1 / 60); const events = g.drain().map(e => e.type); if (g.rug === 2) { quiet++; assert.ok(g.owner.x < 0 && !g.mate); assert.equal(g.cat.settled, 'rug'); assert.ok(events.every(e => e === 'fade'), events.join()); } }
  assert.ok(quiet > 60 * 6);
});

test('progress survives closing the game at any point, even mid-scene', () => {
  let g = make(); lantern(g); g = again(g); assert.ok(g.flags.lanternLit); pot(g); g = again(g); assert.equal(g.mate.who, 'him'); assert.ok(g.spots().some(s => s.id === 'pot'));
  for (const tin of soupRoute(g.flags.face)) g.pinch(tin); g = again(g); assert.equal(g.mate, null); table(g); g = again(g); assert.ok(g.mate.sitting); assert.ok(g.has('can'));
  act(g, 'window', 'open'); g.use('can', 'window'); wait(g, 6); assert.equal(g.phase, 'story'); g = again(g); assert.ok(!g.has('can')); settle(g); assert.equal(g.phase, 'chapterend');
});

test('every hint step exists, and every item on every object says something', () => {
  const g = make(), seen = new Set(), look = () => g.goals().filter(k => !k.done).forEach(k => { const h = g.askHint(k.id); assert.ok(h.shown.length); seen.add(h.step); });
  look(); act(g, 'door', 'listen'); look(); act(g, 'spoon', 'take'); use(g, 'woodspoon', 'sofa'); look(); use(g, 'cumin', 'door'); look(); g.tryCupboard(LOCK.code); settle(g); look(); act(g, 'cabinet', 'take'); look(); use(g, 'glasses', 'cloth'); look();
  for (const id of g.missing()) g.hear(id); look(); STARS.start.forEach((n, i) => { for (let k = g.flags.stars[i]; k % 4; k++) g.turnStar(i); }); settle(g); look(); act(g, 'panel', 'take'); use(g, 'candle', 'lantern'); for (const tin of soupRoute(g.flags.face)) g.pinch(tin); settle(g); lay(g); settle(g); look();
  assert.deepEqual([...seen].sort(), Object.keys(g.tables.HINTS).sort());
  for (const flags of [{}, { wanted: true, tinOut: true, soupOut: true }]) for (const item of Object.keys(ITEMS)) for (const s of make({ flags }).spots()) {
    const h = make({ flags }); h.bag = [item]; h.cat.thought = ''; h.use(item, s.id); settle(h);
    assert.ok(h.cat.thought, `${item} on ${s.id}`); assert.ok(h.describe(s.id), s.id);
  }
});

test('the humans use the cat’s own name, except to say no', () => {
  const g = make({ cat: 'cuddlez' }); g.speak('Not long now, Kitty.'); assert.equal(g.owner.say, 'Not long now, Cuddlez.');
  g.speak('NO, KITTY!'); assert.equal(g.owner.say, 'NO, KITTY!'); g.speak('No, Kitty.'); assert.equal(g.owner.say, 'No, Kitty.');
  assert.equal(make().name, 'Kitty'); assert.equal(make({ cat: 'snax' }).name, 'Snax');
});
