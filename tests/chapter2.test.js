const test = require('node:test');
const assert = require('node:assert/strict');
for (const f of ['data', 'game', 'story', 'chapter1', 'chapter2']) require(`../js/${f}.js`);
const { CHAPTERS } = globalThis.NK;
const { Chapter, ITEMS, puzzle: { CLOCK, MIRRORS, SONG, LEVELS, CHART, noteOf, trace } } = CHAPTERS[1];

const make = saved => new Chapter(saved, () => 0.5);
const wait = (g, s = 0.1) => { for (let i = 0; i < s * 60; i++) g.update(1 / 60); };
const settle = g => { let n = 0; do { g.update(1 / 60); assert.ok(++n < 60 * 240, 'never finished'); } while (g.phase === 'story' && (g.busy() || g.walk.length || g.arrived)); };
const act = (g, id, verb) => { assert.ok(g.spots().some(s => s.id === id), `${id} is there`); assert.ok(g.verbs(id).some(v => v.id === verb), `${id} ${verb} is offered`); g.act(id, verb); settle(g); };
const use = (g, item, id) => { assert.ok(g.has(item), item); g.use(item, id); settle(g); };

const sock = g => { if (g.flags.sockTaken) return; act(g, 'lump', 'lie'); act(g, 'foot', 'take'); };
const ears = g => { if (!g.flags.sockTaken && !g.flags.plugOne) act(g, 'human', 'plug'); sock(g); act(g, 'human', 'plug'); };
const light = g => { if (!g.flags.curtainsOpen) act(g, 'window', 'swing'); sock(g); act(g, 'jar', 'take'); use(g, 'jar', 'warmbox'); act(g, 'warmbox', 'take'); use(g, 'spoon', 'beam'); for (const m of 'abdf') g.turnMirrors(m); settle(g); };
const clock = g => { for (const p of [0, 0, 1, 1, 1, 2]) g.pressClock(p); settle(g); };
const bowl = (g, where = 'gym') => { sock(g); use(g, 'sock', 'bowl'); use(g, 'kibble', where); };
const sing = g => { if (g.flags.levels.filter(l => l === 4).length === 2) g.drink(2); const ok = g.playSong(SONG.map(n => g.flags.levels.findIndex(l => noteOf(l) === n))); settle(g); return ok; };

test('the chapter can be finished, taking the four problems in any order', () => {
  const all = [ears, light, clock, bowl];
  const orders = all.flatMap(a => all.filter(x => x !== a).flatMap(b => all.filter(x => x !== a && x !== b).map(c => [a, b, c, all.find(x => ![a, b, c].includes(x))])));
  assert.equal(orders.length, 24);
  for (const order of orders) {
    const g = make(); order.forEach(f => f(g));
    assert.ok(g.allDone(), order.map(f => f.name).join()); assert.equal(g.phase, 'story');
    assert.ok(sing(g)); assert.equal(g.phase, 'chapterend'); assert.ok(g.flags.won);
  }
});

test('the right song does nothing useful until everything is ready, and says why', () => {
  const g = make(); const heard = () => { sing(g); assert.equal(g.phase, 'story'); return g.cat.thought; };
  assert.match(heard(), /ears/); ears(g); assert.match(heard(), /light/); light(g); assert.match(heard(), /clock/); clock(g); assert.match(heard(), /bowl/);
});

test('breakfast hidden anywhere in the morning routine only works in the cat’s head', () => {
  for (const place of ['slippers', 'plant', 'box']) {
    const g = make(); ears(g); light(g); clock(g); bowl(g, place); assert.ok(g.allDone()); sing(g);
    assert.equal(g.phase, 'story'); assert.equal(g.night.awake, false); assert.equal(g.dream, false); assert.ok(!g.allDone()); assert.equal(g.hints('bowl').step, 'hide');
    act(g, place, 'back'); use(g, 'kibble', 'gym'); assert.ok(g.allDone()); sing(g); assert.equal(g.phase, 'chapterend');
  }
  assert.deepEqual(CHART.rows.filter(r => r[2] === 0).map(r => r[1]), ['GYM!!!']);
  const g = make(); bowl(g, 'plant'); act(g, 'plant', 'back'); assert.ok(g.has('kibble') && !g.flags.hid); use(g, 'kibble', 'gym'); assert.equal(g.flags.hid, 'gym');
});

test('the mirrors have one solution, and it needs the spoon', () => {
  const groups = 'abcdef', wins = [];
  for (let n = 0; n < 64; n++) { const turned = [...groups].filter((_, i) => n >> i & 1).join(''); assert.equal(trace(turned, false).hit, false); if (trace(turned, true).hit) wins.push(turned); }
  assert.deepEqual(wins, ['abdf']);
  const mirrors = MIRRORS.rows.flat().filter(c => /[a-f]/.test(c)).length; assert.equal(new Set(trace('abdf', true).points.map(String)).size - 2, mirrors, 'every mirror is used');
});

test('the clock has one answer in six presses, and gives up after six', () => {
  const nets = [0, 1, 2].map(i => CLOCK.buttons[i] + CLOCK.buttons[i + 1]), wins = [];
  for (let a = 0; a <= 6; a++) for (let b = 0; a + b <= 6; b++) for (let c = 0; a + b + c <= 6; c++) if ((CLOCK.start + a * nets[0] + b * nets[1] + c * nets[2] + 14400) % 1440 === CLOCK.goal) wins.push([a, b, c]);
  assert.deepEqual(wins, [[2, 3, 1]]);
  const g = make(); let last; for (let i = 0; i < 6; i++) last = g.pressClock(0); assert.equal(last.result, 'reset'); assert.equal(g.flags.time, CLOCK.start); clock(g); assert.ok(g.flags.clockSet);
});

test('the tune cannot be played until a glass is lowered, and refilling undoes a mistake', () => {
  assert.equal(new Set(SONG).size, 5); assert.ok(new Set(LEVELS).size < 5);
  const g = make(); g.drink(3); assert.equal(g.drink(3), false); g.refill(); assert.deepEqual(g.flags.levels, LEVELS);
  assert.equal(g.playSong([0, 1, 2, 3, 4, 0, 1]), false);
});

test('progress survives closing the game, even mid-scene', () => {
  const g = make(); act(g, 'lump', 'lie'); g.act('foot', 'take'); wait(g, 3);
  const h = make(JSON.parse(JSON.stringify(g.save()))); assert.ok(h.has('sock')); assert.ok(h.night.bare);
  g.turnMirrors('a'); ears(h); light(h); clock(h); bowl(h); const k = make(JSON.parse(JSON.stringify(h.save()))); assert.ok(k.allDone()); sing(k); assert.equal(k.phase, 'chapterend');
});

test('the clock ends up right, not just early, and the room says what right is', () => {
  const g = make(), show = n => `${Math.floor(n / 60)}:${n % 60}`;
  assert.ok(g.describe('warmbox').includes(show(CLOCK.goal))); assert.ok(g.describe('clock').includes(show(CLOCK.start))); assert.match(CHART.rows[0][1], /Fajr/);
});

test('nobody is shown praying, the cat keeps quiet, and it is asleep on the rug when they are done', () => {
  const g = make(); [ears, light, clock, bowl].forEach(f => f(g)); g.drink(2);
  g.playSong(SONG.map(n => g.flags.levels.findIndex(l => noteOf(l) === n)));
  let quiet = 0, slept = false;
  for (let i = 0; i < 60 * 120 && g.phase === 'story'; i++) {
    g.update(1 / 60); const events = g.drain().map(e => e.type);
    if (g.rug === 2 && g.owner.x < 0) { quiet++; assert.equal(g.mate, null); assert.equal(g.cat.on, 'sill'); assert.ok(!g.cat.thought || g.cat.thoughtT <= 0); assert.ok(events.every(e => e === 'fade'), events.join()); }
    if (g.cat.settled === 'rug') { slept = true; assert.ok(g.rug > 0); }
  }
  assert.ok(quiet > 60 * 6, `${quiet / 60} seconds`); assert.ok(slept); assert.equal(g.rug, 1);
});

test('every hint step exists, and every item on every object says something', () => {
  const g = make(), hint = goal => { const h = g.askHint(goal); assert.ok(h.shown.length); return h.step; };
  const seen = new Set(); const look = () => ['ears', 'light', 'clock', 'bowl'].forEach(k => seen.add(hint(k)));
  look(); act(g, 'human', 'plug'); look(); act(g, 'lump', 'lie'); look(); act(g, 'foot', 'take'); look(); act(g, 'human', 'plug'); act(g, 'window', 'swing'); look(); act(g, 'jar', 'take'); look(); use(g, 'jar', 'warmbox'); look(); act(g, 'warmbox', 'take'); look(); use(g, 'spoon', 'beam'); use(g, 'sock', 'bowl'); look();
  use(g, 'kibble', 'gym'); clock(g); for (const m of 'abdf') g.turnMirrors(m); settle(g); seen.add(hint('light'));
  assert.deepEqual([...seen].sort(), Object.keys(g.tables.HINTS).sort());
  for (const item of Object.keys(ITEMS)) for (const s of make({ flags: { curtainsOpen: true, footOut: true, sockTaken: true } }).spots()) {
    const h = make({ flags: { curtainsOpen: true, footOut: true, sockTaken: true } }); h.bag = [item]; h.cat.thought = ''; h.use(item, s.id); settle(h);
    assert.ok(h.cat.thought, `${item} on ${s.id}`); assert.ok(h.describe(s.id), s.id);
  }
});
