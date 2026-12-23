const test = require('node:test');
const assert = require('node:assert/strict');
require('../js/data.js');
require('../js/game.js');
const { Game, ACTS, SPOT, FLOOR } = globalThis.NK;

const idle = { x: 0, jump: false, down: false, act: false, actPressed: false };
const make = saved => new Game(saved, () => 0.5);
const run = (g, seconds, input = {}, each = () => {}) => {
  for (let i = 0; i < Math.round(seconds * 60); i++) { each(g); g.update(1 / 60, { ...idle, ...input, actPressed: i === 0 && !!input.act }); }
};
const place = (g, x, on = 'floor', y = FLOOR) => Object.assign(g.cat, { x, y, on, vx: 0, vy: 0 });
const lookAway = g => { g.attention = { state: 'away', t: 99 }; };
const stare = g => { g.attention = { state: 'watching', t: 99 }; };

test('every activity can be completed', () => {
  const setups = {
    glass: g => place(g, 1480, 'table', 535),
    plate: g => { g.props.chicken = true; place(g, 1390, 'table', 535); },
    scratch: g => place(g, SPOT.scratch), plant: g => place(g, SPOT.plant),
    vase: g => place(g, 1400, 'shelfB', 200), tv: g => place(g, SPOT.tv, 'tvstand', 530),
    bird: g => place(g, 760, 'sill', 398), bowl: g => place(g, SPOT.bowl), lap: g => place(g, SPOT.sofa, 'seat', 545),
    sun: g => { g.clock = 9 * 60; place(g, g.sunbeam().x); }, box: g => place(g, SPOT.box),
  };
  for (const act of ACTS) {
    const g = make(); lookAway(g); setups[act.id](g);
    assert.equal(g.available()?.id, act.id);
    run(g, act.id === 'bowl' ? 14 : act.time + 0.5, { act: true });
    assert.ok(g.done.has(act.id), act.id);
    assert.ok(g.treats > 0);
  }
});

test('being watched mid-crime gets you caught, and the innocent face fixes it', () => {
  const g = make(); stare(g); place(g, SPOT.scratch);
  run(g, 0.5, { act: true });
  assert.ok(g.scold); assert.ok(!g.done.has('scratch')); assert.ok(g.patience < 80);
  const before = g.patience;
  g.innocent();
  assert.equal(g.scold, null); assert.ok(g.patience > before);
});

test('a caught cat that stays put is carried to the scratching post', () => {
  const g = make(); stare(g); place(g, SPOT.scratch);
  run(g, 0.5, { act: true });
  let carried = false;
  run(g, 14, {}, () => { carried ||= g.cat.carried; });
  assert.ok(carried); assert.equal(g.cat.carried, false); assert.ok(g.cat.x > 1900);
});

test('fleeing a crash is a perfect crime, staying is not', () => {
  for (const flee of [true, false]) {
    const g = make(); lookAway(g); place(g, 1480, 'table', 535);
    run(g, 2.5, { act: true });
    run(g, 2.4, flee ? { x: 1 } : {});
    assert.equal(g.cleanCount, flee ? 1 : 0); assert.equal(g.caughtCount, flee ? 0 : 1);
  }
});

test('the box hides the cat', () => {
  const g = make(); stare(g); place(g, SPOT.box);
  assert.ok(g.canSee()); run(g, 0.1, { act: true }); assert.ok(!g.canSee());
});

test('a cat on the lap keeps the human seated and wins affection', () => {
  const g = make(); place(g, SPOT.sofa, 'seat', 545); run(g, 30, { act: true });
  assert.ok(g.owner.sitting); assert.ok(g.affection > 90);
});

test('the climb to the top shelf works with real jumps', () => {
  const g = make(); place(g, 1100);
  for (const [x, on] of [[1100, 'seat'], [1100, 'back'], [1100, 'shelfA'], [1300, 'shelfB']]) {
    g.update(1 / 60, { ...idle, jump: true });
    run(g, 1.2, {}, () => { if (on === 'shelfB' && g.cat.x < x) g.cat.x += 340 / 60; });
    assert.equal(g.cat.on, on);
  }
});

test('no patience means the hallway, and the game carries on', () => {
  const g = make(); g.patience = 0; g.changePatience(-1); stare(g); g.scold = { t: 0, cost: 0 };
  run(g, 0.1); assert.equal(g.phase, 'hallway');
  g.leaveHallway(); run(g, 1); assert.equal(g.phase, 'play'); assert.ok(g.patience >= 50);
});

test('smashed things are swept up and come back', () => {
  const g = make(); lookAway(g); place(g, 1480, 'table', 535); run(g, 2.5, { act: true });
  assert.equal(g.props.glass, false); run(g, 3, { x: 1 }); run(g, 45);
  assert.equal(g.props.glass, true); assert.equal(g.messes.length, 0);
});

test('a save survives a reload, and a bad one is ignored safely', () => {
  const g = make(); lookAway(g); place(g, SPOT.box); run(g, 4, { act: true });
  const h = make(JSON.parse(JSON.stringify(g.save())));
  assert.ok(h.done.has('box')); assert.equal(h.treats, g.treats); assert.equal(h.clock, g.clock);
  assert.equal(make({ done: ['nonsense'] }).done.size, 0);
});

test('chattering back at a sneeze wins affection, even from the lap, and only in time', () => {
  for (const late of [false, true]) {
    const g = make(); place(g, SPOT.sofa, 'seat', 545); run(g, 1, { act: true }); g.sneezeIn = 0;
    run(g, 1.3); assert.equal(g.available().id, 'chatter');
    if (late) run(g, 5);
    const before = g.affection; run(g, 0.1, { act: true });
    assert.equal(g.affection > before + 9, !late); assert.equal(g.cat.settled, late ? null : 'lap');
  }
});

test('a sneeze does not interrupt a crime in progress', () => {
  const g = make(); lookAway(g); place(g, SPOT.plant); g.sneezeIn = 0.5;
  run(g, 2.8, { act: true }); assert.ok(g.done.has('plant'));
});

test('freezing when the human looks over earns a treat, and moving just ends it', () => {
  for (const still of [true, false]) {
    const g = make(); lookAway(g); place(g, SPOT.plant); run(g, 0.8, { act: true });
    g.attention = { state: 'suspicious', t: 0.3 }; run(g, 0.5);
    assert.ok(g.freeze); const before = g.treats;
    run(g, 1.5, still ? {} : { x: 1 });
    assert.equal(g.treats - before, still ? 1 : 0); assert.equal(g.scold, null);
  }
});

test('a long fall can be passed off as deliberate', () => {
  const g = make();
  Object.assign(g.cat, { x: 1600, y: 310, on: null, from: 310, vy: 0 }); run(g, 1);
  assert.equal(g.available().id, 'dignity'); run(g, 0.1, { act: true });
  assert.equal(g.treats, 1); assert.equal(g.cat.anim, 'groom');
});

test('the human remembers repeat offences across days', () => {
  const g = make(); g.caught(5, 'vase'); g.nextDay(); g.caught(5, 'vase');
  assert.equal(g.scold.line, 'That was the BACKUP vase.');
  assert.equal(make(g.save()).offences.vase, 2);
});

test('the bird leaves after a good telling-off and the sill can be reached from the sofa', () => {
  const g = make(); place(g, 930, 'back', 430);
  g.update(1 / 60, { ...idle, x: -1, jump: true }); run(g, 0.75, { x: -1 }); run(g, 0.5);
  assert.equal(g.cat.on, 'sill'); run(g, 2.4, { act: true });
  assert.ok(g.done.has('bird')); assert.equal(g.bird.here, false);
});

test('at 10 PM it becomes 4 AM, and meowing wakes the human', () => {
  const g = make({ clock: 22 * 60 - 2 }); run(g, 2);
  assert.ok(g.night); assert.equal(g.phase, 'play');
  place(g, 850);
  for (let i = 0; i < 5; i++) { g.meow(); run(g, 0.8); }
  assert.ok(g.night.awake); assert.match(g.diary.at(-1).text, /Woke the human at [34]:/);
  run(g, 14); assert.equal(g.phase, 'dayend');
  g.nextDay(); assert.equal(g.day, 2); assert.equal(g.clock, 7 * 60); assert.equal(g.night, null);
});

test('flopping on the human also ends the night, kindly', () => {
  const g = make(); g.startNight(); place(g, 1100, 'seat', 545); const before = g.affection;
  run(g, 5, { act: true }); assert.equal(g.phase, 'dayend'); assert.ok(g.affection > before);
});

test('finishing every crime leads to the ending, once', () => {
  const g = make({ done: ACTS.slice(1).map(a => a.id) }); lookAway(g); place(g, 1480, 'table', 535);
  run(g, 2.5, { act: true }); run(g, 4, { x: 1 }); assert.ok(g.night);
  place(g, 1100, 'seat', 545); run(g, 5, { act: true }); assert.equal(g.phase, 'won');
  g.nextDay(); g.startNight(); place(g, 1100, 'seat', 545); run(g, 5, { act: true }); assert.equal(g.phase, 'dayend');
});

test('caught with chicken in the mouth: forgiven means keeping it, grabbed means giving it back', () => {
  for (const cute of [true, false]) {
    const g = make(); stare(g); g.props.chicken = true; place(g, 1390, 'table', 535);
    run(g, 0.5, { act: true }); assert.equal(g.cat.mouth, 'chicken');
    if (cute) g.innocent(); else run(g, 3);
    assert.equal(g.cat.mouth, null); assert.equal(g.done.has('plate'), cute); assert.equal(g.props.chicken, !cute);
  }
});

const film = g => { g.closeups = true; return g; };

test('being caught holds the world for the cat’s face, then the human’s', () => {
  const g = film(make()); stare(g); place(g, SPOT.scratch); run(g, 0.4, { act: true });
  assert.equal(g.shot.who, 'cat'); const { clock } = g;
  run(g, 1.8); assert.equal(g.shot.who, 'owner'); assert.equal(g.shot.caption, 'Not the sofa!'); assert.equal(g.clock, clock);
  run(g, 2.8); assert.equal(g.shot, null); assert.ok(g.scold); assert.ok(g.clock > clock);
});

test('a fresh press ends a close-up, but a direction already held does not', () => {
  const g = film(make()); g.caught(5, 'vase'); run(g, 0.3, { x: 1 }); assert.ok(g.shot);
  run(g, 0.1, { x: -1 }); assert.equal(g.shot, null); assert.ok(g.cat.vx < 0);
  g.caught(5, 'vase'); g.innocent(); assert.equal(g.scold, null); assert.equal(g.shot.caption, '');
});

test('the third repeat of a scolding is not worth a second close-up', () => {
  const g = film(make({ offences: { vase: 4 } })); g.caught(5, 'vase');
  assert.equal(g.scold.times, 4); assert.equal(g.shot.next.length, 0);
});

test('waking the human at 4 AM shows the next morning, until ten, and survives a reload', () => {
  const g = make(); g.startNight(); place(g, 850);
  for (let i = 0; i < 5; i++) { g.meow(); run(g, 0.8); }
  run(g, 9); g.nextDay(); assert.ok(g.isGroggy()); assert.equal(g.owner.react, 'yawn');
  assert.ok(make(JSON.parse(JSON.stringify(g.save()))).isGroggy());
  g.clock = 10 * 60; assert.ok(!g.isGroggy()); g.startNight(); assert.ok(!g.groggy);
});

test('a long lap puts the human to sleep, and leaving wakes them', () => {
  const g = make(); place(g, SPOT.sofa, 'seat', 545); run(g, 12, { act: true });
  assert.ok(g.owner.dozing); run(g, 0.1, { x: 1 });
  assert.ok(!g.owner.dozing); assert.equal(g.owner.react, 'startle');
});

test('a sleeping cat gets its picture taken once, and each nap starts with a different flop', () => {
  const g = make(); g.clock = 9 * 60; const flops = [];
  for (let i = 0; i < 3; i++) { place(g, g.sunbeam().x); g.cat.on = 'floor'; run(g, 0.1, { act: true }); flops.push(g.cat.flop.id); run(g, 0.1, { act: true }); }
  assert.equal(new Set(flops).size, 3);
  place(g, g.sunbeam().x); run(g, 4, { act: true }); g.owner.react = null; stare(g); const before = g.affection;
  run(g, 0.1); assert.equal(g.owner.react, 'photo'); assert.equal(g.affection, before + 6);
  g.owner.react = null; stare(g); run(g, 0.1); assert.equal(g.owner.react, null);
});

test('digging leaves dirt on the face until the cat washes', () => {
  const g = make(); lookAway(g); place(g, SPOT.plant); run(g, 2.8, { act: true }); assert.ok(g.cat.dirty);
  g.updateAttention = () => {}; run(g, 9.5); assert.ok(!g.cat.dirty);
});
