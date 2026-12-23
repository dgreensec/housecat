const test = require('node:test');
const assert = require('node:assert/strict');
for (const f of ['data', 'game', 'story', 'verbs', 'chapter1', 'chapter2', 'chapter3', 'chapter4']) require(`../js/${f}.js`);
const { CHAPTERS, VERBS, tryVerb, the, phrase } = globalThis.NK;
const settle = g => { let n = 0; do { g.update(1 / 60); assert.ok(++n < 60 * 240, 'never finished'); } while (g.busy() || g.walk.length || g.arrived); };
const verb = id => VERBS.find(v => v.id === id);

// Any mix of flags, from a fixed list of random numbers, so a failure can be repeated.
const mixes = id => {
  const source = require('node:fs').readFileSync(require.resolve(`../js/chapter${id}.js`), 'utf8');
  const names = [...new Set([...source.matchAll(/\bf\.(\w+)/g)].map(m => m[1]))].filter(n => n !== 'won');
  let seed = id; const next = () => (seed = seed * 48271 % 2147483647) / 2147483647;
  return Array.from({ length: 400 }, () => { const f = Object.fromEntries(names.map(n => [n, next() < .5])); if (f.birdBeen) f.windowOpen = true; return f; });
};

for (const { id, Chapter } of CHAPTERS) test(`chapter ${id}: every action has a verb, and no thing has two for the same one`, () => {
  const g = new Chapter({}, () => .5);
  for (const flags of mixes(id)) for (const on of ['floor', 'shelfB']) {
    g.flags = flags; g.cat.on = on;
    for (const { id: spot } of g.tables.SPOTS) {
      const used = g.verbs(spot).map(a => { const v = VERBS.filter(q => q.does.includes(a.id)); assert.equal(v.length, 1, `${spot} ${a.id}`); return v[0].id; });
      assert.equal(new Set(used).size, used.length, `${spot}: ${used} with ${JSON.stringify(flags)}`);
    }
  }
});

test('a verb does the thing, or the cat walks over and says why not', () => {
  const { Chapter } = CHAPTERS[0], g = new Chapter({}, () => .5);
  assert.ok(tryVerb(g, 'crackers', verb('paw'))); settle(g); assert.ok(g.has('cracker'));
  assert.ok(!tryVerb(g, 'door', verb('shove'), 1)); settle(g); assert.equal(g.cat.thought, verb('shove').no[1]); assert.equal(g.cat.x, 200);
});

test('the line reads like a sentence', () => {
  assert.equal(phrase('Shove', the('Mug of tea')), 'Shove the mug of tea');
  assert.equal(phrase('Use ' + the('TV remote') + ' on', the('The television')), 'Use the TV remote on the television');
  assert.equal(phrase('Paw at', the('Under the sofa')), 'Paw under the sofa');
  assert.equal(phrase('Meow at', the('My human')), 'Meow at my human');
});
