const test = require('node:test');
const assert = require('node:assert/strict');
for (const f of ['data', 'game', 'story', 'chapter1', 'chapter2', 'chapter3']) require(`../js/${f}.js`);
const { CHAPTERS, CUPBOARD } = globalThis.NK;
const { Chapter, ITEMS, puzzle: { STASH, PIECES, stashRoute, CHARMS, WEIGHTS, LID, SNEAK, SNEAK_ROUTE, STEPS, isSpotted } } = CHAPTERS[2];

const make = saved => new Chapter(saved, () => 0.5);
const wait = (g, s = 0.1) => { for (let i = 0; i < s * 60; i++) g.update(1 / 60); };
const settle = g => { let n = 0; do { g.update(1 / 60); assert.ok(++n < 60 * 120, 'never finished'); } while (g.phase === 'story' && (g.busy() || g.walk.length || g.arrived)); };
const act = (g, id, verb) => { assert.ok(g.spots().some(s => s.id === id), `${id} is there`); assert.ok(g.verbs(id).some(v => v.id === verb), `${id} ${verb} is offered`); g.act(id, verb); settle(g); };
const use = (g, item, id) => { assert.ok(g.has(item), item); g.use(item, id); settle(g); };

const stash = g => { if (g.flags.mouseOut) return; act(g, 'stash', 'open'); stashRoute(g.flags.stash).forEach(([id, at]) => assert.equal(g.slideStash(id, at), at)); settle(g); };
const bell = g => { if (g.flags.quiet) return; stash(g); g.mix('plug', 'bell'); settle(g); };
const bottle = g => { stash(g); use(g, 'mouse', 'human'); act(g, 'human', 'lap'); assert.equal(g.charm(g.flags.code).right, 4); settle(g); act(g, 'bottle', 'turn'); };
const lid = g => { bell(g); act(g, 'post', 'unwind'); use(g, 'string', 'chicken'); for (const id of ['book', 'lemon', 'shoe']) g.hang(id, 'basket'); settle(g); };
const steal = g => { act(g, 'chicken', 'grab'); assert.ok(g.events.some(e => e.type === 'open' && e.what === 'sneak')); const last = [...SNEAK_ROUTE].map(k => g.step(k)).at(-1); assert.equal(last, 'home'); settle(g); };

test('the chapter can be finished in any order, and ends with the cupboard', () => {
  for (const order of [[bell, bottle, lid], [bell, lid, bottle], [bottle, bell, lid], [bottle, lid, bell], [lid, bell, bottle], [lid, bottle, bell]]) {
    const g = make(); order.forEach(f => f(g));
    assert.ok(g.allDone()); assert.deepEqual(g.bag, []);
    steal(g); assert.equal(g.phase, 'story'); assert.equal(g.owner.x, globalThis.NK.AWAY);
    act(g, 'cabinet', 'open'); assert.equal(g.tryCupboard(['bird', 'bird', 'bird']), false); assert.ok(g.tryCupboard(CUPBOARD.code)); settle(g);
    assert.equal(g.phase, 'chapterend'); assert.ok(g.flags.won);
  }
});

test('the chicken is out of reach while anything still guards it', () => {
  const g = make(); act(g, 'chicken', 'grab'); assert.match(g.cat.thought, /bell/i); act(g, 'human', 'lap'); assert.match(g.cat.thought, /bring/);
  bell(g); act(g, 'chicken', 'grab'); assert.match(g.cat.thought, /wet/i); bottle(g); act(g, 'chicken', 'grab'); assert.ok(!g.events.some(e => e.what === 'sneak'));
  assert.ok(g.tryCupboard(CUPBOARD.code)); assert.equal(g.phase, 'story'); settle(g); assert.ok(!g.flags.won);
});

test('the things under the sofa take eighteen slides, and nothing passes through anything', () => {
  const g = make(); assert.equal(stashRoute(g.flags.stash).length, 18); assert.equal(PIECES.length, 11);
  assert.equal(g.slideStash('M', 4), 0); assert.ok(!g.flags.mouseOut);
  assert.ok(PIECES.every(p => STASH.names[p.id]));
});

test('the charm code never repeats, and the hearts add up', () => {
  for (let i = 0; i < 50; i++) { const g = new Chapter(); assert.equal(new Set(g.flags.code).size, 4); assert.ok(g.flags.code.every(c => CHARMS[c])); }
  const g = make(), [a, b, c, d] = g.flags.code, no = Object.keys(CHARMS).filter(k => !g.flags.code.includes(k));
  assert.deepEqual(g.charm([b, a, c, no[0]]), { right: 1, close: 2 }); assert.deepEqual(g.charm([no[0], no[1], a, b]), { right: 0, close: 2 }); assert.ok(!g.flags.charmed);
  assert.deepEqual(new Chapter(JSON.parse(JSON.stringify(g.save()))).flags.code, [a, b, c, d]);
});

test('one set of weights floats the lid', () => {
  const ids = Object.keys(WEIGHTS), wins = [];
  for (let n = 0; n < 2 ** ids.length; n++) { const set = ids.filter((_, i) => n >> i & 1); if (set.reduce((s, id) => s + WEIGHTS[id], 0) === LID) wins.push(set.join()); }
  assert.deepEqual(wins, ['book,lemon,shoe']);
  const g = make(); g.hang('book', 'basket'); assert.ok(g.hang('teapot', 'lid') < 0); g.hang('teapot', null); g.hang('teapot', 'basket'); assert.equal(g.hang('shoe', 'basket') > 0, true); assert.ok(!g.flags.floating);
});

test('the route past the human is the shortest, and being seen is noticed', () => {
  const L = SNEAK.glances.length, seen = new Set(), queue = [[...SNEAK.start, false, 0, 0]]; let best = null;
  for (let i = 0; i < queue.length && best === null; i++) {
    const [x, y, carry, t, n] = queue[i];
    for (const [dx, dy] of Object.values(STEPS)) {
      const X = x + dx, Y = y + dy, T = (t + 1) % L, cell = SNEAK.rows[Y]?.[X];
      if (!cell || cell === '#' || X === SNEAK.human[0] && Y === SNEAK.human[1] || cell === 'o' && carry || isSpotted(SNEAK.glances[T], X, Y)) continue;
      const c = carry || X === SNEAK.chicken[0] && Y === SNEAK.chicken[1];
      if (c && X === SNEAK.start[0] && Y === SNEAK.start[1]) { best = n + 1; break; }
      const key = [X, Y, c, T].join(); if (!seen.has(key)) { seen.add(key); queue.push([X, Y, c, T, n + 1]); }
    }
  }
  assert.equal(best, SNEAK_ROUTE.length);
  const g = make(), log = [...'rrrrrr'].map(k => g.step(k)); assert.ok(log.includes('seen')); while (g.sneak.past.length) g.unstep(); assert.deepEqual([g.sneak.x, g.sneak.y], SNEAK.start);
  for (const k of SNEAK_ROUTE.slice(0, -1)) assert.notEqual(g.step(k), 'seen');
});

test('progress survives closing the game, even mid-scene', () => {
  const g = make(); act(g, 'stash', 'open'); stashRoute(g.flags.stash).forEach(([id, at]) => g.slideStash(id, at)); wait(g, 1);
  const h = make(JSON.parse(JSON.stringify(g.save()))); assert.deepEqual(h.bag.sort(), ['bell', 'mouse', 'plug']); bell(h);
  const k = make(JSON.parse(JSON.stringify(h.save()))); assert.ok(!k.has('bell')); bottle(k); lid(k); act(k, 'chicken', 'grab'); [...SNEAK_ROUTE].forEach(s => k.step(s)); wait(k, 5);
  const last = make(JSON.parse(JSON.stringify(k.save()))); assert.equal(last.owner.x, globalThis.NK.AWAY); assert.ok(last.tryCupboard(CUPBOARD.code)); settle(last); assert.equal(last.phase, 'chapterend');
});

test('every hint step exists, the sofa hints solve the sofa, and every item on every object says something', () => {
  const g = make(), seen = new Set(), look = () => { for (const k of ['bell', 'bottle', 'lid']) { const h = g.askHint(k); assert.ok(h.shown.length); seen.add(h.step); } };
  look(); act(g, 'stash', 'open'); look(); g.askHint('bell'); for (let i = 0; i < 18; i++) { const h = g.askHint('bell'); const id = stashRoute(g.flags.stash)[0][0]; assert.ok(h.shown.at(-1).includes(STASH.names[id])); g.slideStash(...stashRoute(g.flags.stash)[0]); } settle(g); assert.ok(g.flags.mouseOut);
  look(); bell(g); look(); use(g, 'mouse', 'human'); act(g, 'post', 'unwind'); look(); use(g, 'string', 'chicken'); look(); g.charm(g.flags.code); settle(g); look(); act(g, 'bottle', 'turn'); for (const id of ['book', 'lemon', 'shoe']) g.hang(id, 'basket'); settle(g); look(); steal(g); look();
  assert.deepEqual([...seen].sort(), Object.keys(g.tables.HINTS).sort());
  for (const item of Object.keys(ITEMS)) for (const s of g.tables.SPOTS) {
    const h = make({ flags: { charmed: true } }); h.bag = [item]; h.cat.thought = ''; h.use(item, s.id); settle(h);
    assert.ok(h.cat.thought || h.owner.say, `${item} on ${s.id}`); assert.ok(h.describe(s.id), s.id);
  }
});
