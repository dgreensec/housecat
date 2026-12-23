const test = require('node:test');
const assert = require('node:assert/strict');
for (const f of ['data', 'game', 'story', 'chapter1']) require(`../js/${f}.js`);
const { CHAPTERS, CUPBOARD, PLATFORMS } = globalThis.NK;
const { Chapter, ITEMS, puzzle: { LEAP, slide, pin } } = CHAPTERS[0];

const make = saved => new Chapter(saved, () => 0.5);
const wait = (g, s = 0.1) => { for (let i = 0; i < s * 60; i++) g.update(1 / 60); };
// Runs until the cat has arrived and any scene is over.
const settle = g => { let n = 0; do { g.update(1 / 60); assert.ok(++n < 60 * 240, 'never finished'); } while (g.phase === 'story' && (g.busy() || g.walk.length || g.arrived)); };
const act = (g, id, verb) => { assert.ok(g.verbs(id).some(v => v.id === verb), `${id} ${verb} is offered`); g.act(id, verb); settle(g); };
const use = (g, item, id) => { assert.ok(g.has(item), item); g.use(item, id); settle(g); };
const ROUTE = 'left up left up left down left up right down left'.split(' ');
const jump = (g, from, vx, vy) => { g.goTo({ on: from, x: LEAP.from[from] }); settle(g); g.act('shelf', 'leap'); wait(g, 1); assert.ok(g.leap, 'aiming'); g.setAim(vx, vy); g.launch(); settle(g); };

const blanket = g => { if (!g.flags.sharp) act(g, 'post', 'scratch'); act(g, 'blanket', 'take'); use(g, 'thread', 'vacuum'); ROUTE.forEach(m => g.driveVacuum(m)); settle(g); };
const openBox = g => { if (!g.flags.sharp) act(g, 'post', 'scratch'); if (!g.flags.boxOpen) act(g, 'box', 'open'); };
const show = g => { openBox(g); if (!g.flags.crackerTaken) act(g, 'crackers', 'take'); act(g, 'window', 'open'); use(g, 'cracker', 'window'); act(g, 'box', 'enter'); act(g, 'window', 'take'); use(g, 'feather', 'human'); act(g, 'remote', 'take'); assert.equal(g.enterPin('326'), 'open'); settle(g); };
const tea = g => { openBox(g); use(g, 'cushion', 'cushions'); jump(g, 'sill', 300, -590); assert.equal(g.cat.on, 'shelfB'); act(g, 'shelf', 'push'); assert.ok(g.drawPattern('7415963')); g.call('mum'); settle(g); act(g, 'mug', 'push'); };

test('the chapter can be finished, taking the three problems in any order', () => {
  for (const order of [[blanket, show, tea], [blanket, tea, show], [show, blanket, tea], [show, tea, blanket], [tea, show, blanket], [tea, blanket, show]]) {
    const g = make(); order.forEach(f => f(g));
    assert.ok(g.allDone()); assert.equal(g.bag.length, 0); assert.equal(g.owner.x, globalThis.NK.AWAY);
    g.act('warm', 'sit'); settle(g); assert.equal(g.phase, 'chapterend'); assert.ok(g.flags.won);
  }
});

test('the PIN leaves out the photos the cat is innocent of', () => {
  assert.equal(pin, '326');
  const g = make(); assert.equal(g.enterPin('436'), 'close'); assert.equal(g.enterPin('111'), 'wrong'); assert.ok(!g.flags.tvLocked);
});

test('blunt claws open nothing', () => {
  const g = make(); act(g, 'box', 'open'); act(g, 'blanket', 'take'); assert.deepEqual(g.bag, []);
});

test('the bird only comes when the window is open, the cracker is out and the cat is hidden', () => {
  const g = make(); act(g, 'crackers', 'take'); use(g, 'cracker', 'window'); assert.ok(g.has('cracker'));
  act(g, 'window', 'open'); use(g, 'cracker', 'window'); wait(g, 20); assert.ok(!g.flags.birdBeen);
  openBox(g); act(g, 'box', 'enter'); assert.ok(g.flags.birdBeen);
});

test('the tea is guarded until the human is on a long call', () => {
  const g = make(); act(g, 'mug', 'push'); assert.ok(!g.flags.teaGone);
  for (const who of ['work', 'vet', 'pizza']) assert.equal(g.call(who), false);
  g.call('mum'); settle(g); act(g, 'mug', 'push'); assert.ok(g.flags.teaGone);
});

test('the top shelf needs the cushion, and only the windowsill is high enough to use it', () => {
  const { max, from } = LEAP, wins = {};
  for (const cushion of [false, true]) for (const [on, x] of Object.entries(from)) {
    const g = make(); g.flags.cushionPlaced = cushion; const y = PLATFORMS.find(p => p.id === on).y; let n = 0;
    for (let vx = -max; vx <= max; vx += 20) for (let vy = -max; vy < 0; vy += 20) {
      if (Math.hypot(vx, vy) > max) continue;
      const s = { x, y, vx, vy, bounces: 0 }; let hit = null; for (let i = 0; i < 400 && (!hit || hit === 'bounce'); i++) hit = g.fly(s, 1 / 60);
      n += hit === 'shelfB';
    }
    wins[`${on} ${cushion}`] = n;
  }
  assert.ok(wins['sill true'] >= 30, 'forgiving enough');
  delete wins['sill true']; assert.ok(Object.values(wins).every(n => n === 0), JSON.stringify(wins));
});

test('the vacuum route is the shortest one, and takes eleven moves', () => {
  const g = make(), seen = new Set(), queue = [[{ ...g.vacuum }, 0]]; let best = null;
  while (queue.length && best === null) {
    const [p, n] = queue.shift(); if (seen.has(`${p.x},${p.y}`)) continue; seen.add(`${p.x},${p.y}`);
    for (const m of ['left', 'right', 'up', 'down']) { const to = slide(p, m); if (to.out) { best = n + 1; break; } queue.push([to, n + 1]); }
  }
  assert.equal(best, ROUTE.length);
});

test('the pattern works from either end and nothing else opens it', () => {
  for (const [dots, right] of [['7415963', true], ['3695147', true], ['1478', false]]) assert.equal(make().drawPattern(dots), right);
});

test('progress survives closing the game at any point, even mid-scene', () => {
  const g = make(); blanket(g); openBox(g); act(g, 'crackers', 'take');
  const h = make(JSON.parse(JSON.stringify(g.save())));
  assert.ok(h.flags.blanketGone); assert.deepEqual(h.bag, g.bag);
  h.flags.mumCalled = true; h.act('mug', 'push'); wait(h, 4); // the mug is mid-air or just landed
  const k = make(JSON.parse(JSON.stringify(h.save()))); assert.ok(k.flags.teaGone); show(k); assert.ok(k.allDone());
  const done = make(k.save()); assert.equal(done.owner.x, globalThis.NK.AWAY); done.act('warm', 'sit'); settle(done); assert.equal(done.phase, 'chapterend');
});

test('hints are only given when asked, one at a time, about the problem in hand', () => {
  const g = make(); assert.deepEqual(g.hints('tea').shown, []);
  assert.equal(g.askHint('blanket').shown.length, 1); assert.equal(g.hints('blanket').step, 'claws');
  for (let i = 0; i < 5; i++) g.askHint('blanket'); assert.equal(g.hints('blanket').more, false); assert.equal(g.hintsUsed(), 3);
  act(g, 'post', 'scratch'); assert.equal(g.hints('blanket').step, 'thread'); assert.deepEqual(g.hints('blanket').shown, []);
});

test('a tap in mid-hop is remembered, and every item on every object says something', () => {
  const g = make(); g.act('album', 'look'); while (g.cat.on) g.update(1 / 60);
  g.act('box', 'look'); settle(g); assert.equal(Math.round(g.cat.x), 425);
  for (const item of Object.keys(ITEMS)) for (const s of g.spots()) {
    const h = make({ flags: { sharp: true } }); h.bag = [item]; h.cat.thought = ''; h.use(item, s.id); settle(h);
    assert.ok(h.cat.thought || h.owner.say || h.events.some(e => e.type === 'open'), `${item} on ${s.id}`);
  }
});

test('the cupboard opens for the right pictures only, and stays a joke until the end', () => {
  const g = make(); assert.equal(g.tryCupboard(['fish', 'fish', 'fish']), false);
  assert.ok(g.tryCupboard(CUPBOARD.code)); assert.equal(g.phase, 'story');
  g.call('mum'); settle(g); assert.equal(CUPBOARD.clues.length, 3);
});

// Plays on until the scene is over, noting how long each line was on screen.
const lines = (g, each = () => {}) => {
  const up = {}; let n = 0;
  while ((g.busy() || g.reading()) && g.phase === 'story') {
    g.update(1 / 60); assert.ok(++n < 60 * 240, 'never finished'); each(n);
    const seen = g.shot ? [g.shotLine()] : [g.owner.sayT > 0 && g.owner.say, g.cat.thoughtT > 0 && g.cat.thought];
    for (const s of seen) if (s) up[s] = (up[s] || 0) + 1 / 60;
  }
  return { up, time: n / 60 };
};
const { readTime } = globalThis.NK;

test('every line in a scene stays up long enough to read, with or without close-ups', () => {
  for (const closeups of [true, false]) {
    const g = make(); openBox(g); g.closeups = closeups; g.flags.phoneOpen = true; g.call('mum');
    const { up } = lines(g); assert.ok(Object.keys(up).length >= 5);
    for (const [s, t] of Object.entries(up)) assert.ok(t >= readTime(s) - 0.1, `${s}: ${t}`);
  }
});

test('a tap moves a scene on once its words have been seen, and skips nothing in it', () => {
  const play = tap => { const g = make(); openBox(g); g.flags.phoneOpen = true; g.call('mum'); const { up, time } = lines(g, n => { if (tap && n % 60 === 0) g.hush(); }); assert.ok(g.flags.mumCalled); return { said: Object.keys(up), time }; };
  const slow = play(false), quick = play(true);
  assert.ok(quick.time < slow.time - 3); assert.deepEqual(quick.said.slice(-4), slow.said.slice(-4));
  const g = make(); g.think('Hello there, I am a cat.'); assert.equal(g.hush(), false, 'too soon to have read it');
});
