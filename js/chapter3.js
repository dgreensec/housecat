// Chapter 3, "The Chicken". One roast chicken, under a lid, guarded by a human with a spray bottle.
// The cat has a bell on. Then the cupboard, with whatever the cat has overheard since chapter 1.
// First the tables, then the rules. Nothing here calls the browser.
{
const NK = globalThis.NK ||= {};
const { Story, AWAY } = NK;

const GOALS = [
  { id: 'bell', name: 'The bell', flag: 'quiet' },
  { id: 'bottle', name: 'The spray bottle', flag: 'turned' },
  { id: 'lid', name: 'The lid', flag: 'floating' },
];

// hit: the tappable area. at: where the cat stands to deal with it.
const SPOTS = [
  { id: 'door', name: 'The door', hit: [34, 190, 176, 390], at: { on: 'floor', x: 200, dir: -1 } },
  { id: 'bowl', name: 'Food bowl', hit: [84, 585, 150, 70], at: { on: 'floor', x: 215, dir: -1 } },
  { id: 'box', name: 'Cardboard box', hit: [250, 540, 160, 105], at: { on: 'floor', x: 425, dir: -1 } },
  { id: 'portrait', name: 'Portrait of me', hit: [385, 165, 140, 170], at: { on: 'floor', x: 440, dir: 1 } },
  { id: 'plant', name: 'The big plant', hit: [430, 350, 140, 290], at: { on: 'floor', x: 590, dir: -1 } },
  { id: 'window', name: 'The window', hit: [610, 110, 270, 310], at: { on: 'sill', x: 710, dir: 1 } },
  { id: 'rug', name: 'The rolled-up rug', hit: [575, 594, 110, 56], at: { on: 'floor', x: 735, dir: -1 } },
  { id: 'stash', name: 'Under the sofa', hit: [925, 604, 220, 52], at: { on: 'floor', x: 1010, dir: 1 } },
  { id: 'human', name: 'The human', hit: [1160, 330, 125, 200], at: { on: 'seat', x: 1125, dir: 1 } },
  { id: 'bottle', name: 'The spray bottle', hit: [1035, 455, 70, 95], at: { on: 'seat', x: 985, dir: 1 } },
  { id: 'shelf', name: 'The top shelf', hit: [1240, 80, 240, 165], at: null },
  { id: 'chicken', name: 'The chicken', hit: [1365, 420, 155, 118], at: { on: 'floor', x: 1575, dir: -1 } },
  { id: 'napkin', name: 'A folded napkin', hit: [1650, 478, 78, 58], at: { on: 'floor', x: 1620, dir: 1 } },
  { id: 'tv', name: 'The television', hit: [1735, 300, 227, 200], at: { on: 'floor', x: 1690, dir: 1 } },
  { id: 'cabinet', name: 'The locked cupboard', hit: [1640, 540, 330, 95], at: { on: 'floor', x: 1760, dir: 1 } },
  { id: 'post', name: 'Scratching post', hit: [2050, 420, 110, 220], at: { on: 'floor', x: 2045, dir: 1 } },
];

const PATHS = [
  ['floor', 1090, 'seat', 1100], ['seat', 1100, 'back', 1110], ['back', 940, 'sill', 865], ['sill', 700, 'floor', 700, true],
  ['back', 1090, 'shelfA', 1090], ['floor', 1625, 'tvstand', 1760],
];

const ITEMS = {
  bell: { name: 'My bell', look: 'It’s on my neck. It tells on me. If somebody stuffed something soft in its mouth, it would have nothing to say.' },
  plug: { name: 'Earplug', look: 'Small, soft, squishy. Made for stopping noise. Found under the sofa, with some fluff on.' },
  mouse: { name: 'Toy mouse', look: 'My oldest enemy. My dearest friend. Humans go to pieces when I bring them things.' },
  string: { name: 'Long string', look: 'Four yards of it. I’m being very brave and not chasing it.' },
};

// The lost things under the sofa, seen from above, in a 6 by 6 space. Each slides along its own
// length only. The mouse (M) gets out on the right of its row.
const STASH = {
  size: 6, exit: 4, // the mouse's column when its nose is out
  rows: ['.BBBGH', '..DEGH', 'MMDE.H', '.FAE..', 'IFA.CC', 'I...JJ'],
  names: { M: 'the toy mouse', A: 'the pen', B: 'the ruler', C: 'the sock', D: 'the comb', E: 'the spoon', F: 'the crayon', G: 'the key', H: 'the long candle', I: 'the battery', J: 'the hair clip' },
};
const PIECES = (() => {
  const found = {};
  STASH.rows.forEach((r, y) => [...r].forEach((id, x) => { if (id === '.') return; const p = found[id] ||= { id, x, y, n: 0, flat: true }; p.n++; if (y > p.y) p.flat = false; }));
  return Object.values(found).map(({ id, x, y, n, flat }) => ({ id, n, flat, line: flat ? y : x, at: flat ? x : y }));
})();
const stashStart = () => Object.fromEntries(PIECES.map(p => [p.id, p.at]));
const cellsOf = (p, at) => Array.from({ length: p.n }, (_, k) => (p.flat ? p.line * 6 + at + k : (at + k) * 6 + p.line));
// How far one thing can slide, as the lowest and highest place it can reach.
function reach(state, id) {
  const p = PIECES.find(q => q.id === id), full = new Set(PIECES.filter(q => q !== p).flatMap(q => cellsOf(q, state[q.id])));
  const free = at => at >= 0 && at + p.n <= STASH.size && cellsOf(p, at).every(c => !full.has(c));
  let lo = state[id], hi = lo; while (free(lo - 1)) lo--; while (free(hi + 1)) hi++;
  return [lo, hi];
}
// The shortest way out from here, as [thing, where to] pairs.
function stashRoute(state) {
  const key = s => PIECES.map(p => s[p.id]).join(''), queue = [{ s: state, moves: [] }], seen = new Set([key(state)]);
  for (let i = 0; i < queue.length; i++) {
    const { s, moves } = queue[i]; if (s.M === STASH.exit) return moves;
    for (const { id } of PIECES) { const [lo, hi] = reach(s, id); for (let at = lo; at <= hi; at++) { const n = { ...s, [id]: at }, k = key(n); if (!seen.has(k)) { seen.add(k); queue.push({ s: n, moves: [...moves, [id, at]] }); } } }
  }
  return null;
}

// Every human has a code. Four of these six, in the right order, no repeats.
const CHARMS = { blink: 'Slow blink', purr: 'Purr', knead: 'Knead', bonk: 'Head bonk', flop: 'Flop', chirp: 'Chirp' };

// What there is to hang on the other end of the string. The lid only floats when the two sides match.
const LID = 19;
const WEIGHTS = { book: 10, lemon: 2, teapot: 8, remote: 3, shoe: 7, apple: 5 };

// The room from above. Each time the cat moves, the human looks the next way in GLANCES. The human sees a
// triangle that widens with distance, over the furniture. o: somewhere to hide, but not with a chicken.
const SNEAK = { rows: ['.#.o...', '...#...', '##..#o.', '..o....', '.......'], human: [4, 1], start: [0, 4], chicken: [5, 1], glances: 'ludurr' };
const STEPS = { l: [-1, 0], r: [1, 0], u: [0, -1], d: [0, 1], w: [0, 0] };
const SNEAK_ROUTE = 'rurrrrrulduurddlllulrddlll';
function sees(way, x, y) {
  const [dx, dy] = STEPS[way], a = x - SNEAK.human[0], b = y - SNEAK.human[1], ahead = a * dx + b * dy;
  return ahead > 0 && Math.abs(dx ? b : a) <= ahead;
}
const isHome = (x, y) => x === SNEAK.start[0] && y === SNEAK.start[1];
const isSpotted = (way, x, y) => !isHome(x, y) && SNEAK.rows[y][x] !== 'o' && sees(way, x, y);

const HINTS = {
  stuff: ['The bell rings because there’s room in there for it to ring. So take away the room.', 'Something small, soft and made for stopping noise. Small things get lost in this house, always in the same place.', 'Look under the sofa. There is an earplug behind the toy mouse.'],
  toy: ['They squirt me the moment I get near that lap. It’s as if I’d have to be nice first.', 'Humans melt when a cat brings them a present. A dead one is traditional. A toy one would do.', 'Get the toy mouse out from under the sofa.'],
  stash: ['The mouse needs its whole row clear, all the way to the right. The candle is the tallest thing in the way, and it needs somewhere tall to stand.', 'The candle can only clear the row by going all the way down. So first the bottom right corner has to be empty.',
    s => { const [id, at] = stashRoute(s.flags.stash)[0], p = PIECES.find(q => q.id === id), by = at - s.flags.stash[id], way = p.flat ? (by > 0 ? 'right' : 'left') : by > 0 ? 'down' : 'up'; return `From how it is now, slide ${STASH.names[id]} ${way} by ${Math.abs(by)}. Come back here after that and I’ll have the next one.`; }],
  bell: ['I have a noisy thing and a thing that stops noise.', 'Both of them are in my bag.', 'Tap the earplug, then tap the bell.'],
  gift: ['I have a present. It should go to somebody.', 'Somebody with a lap.', 'Use the toy mouse on the human.'],
  charm: ['A full heart is the right thing at the right time. An empty heart is a right thing at the wrong time.', 'Try four, then keep the order and swap one at a time. If the number of hearts drops, the one you took out mattered.', s => `This human’s code is: ${s.flags.code.map(c => CHARMS[c].toLowerCase()).join(', ')}.`],
  nozzle: ['They’ve put the bottle down. It’s on the sofa, all alone.', 'A spray bottle only sprays one way. Whichever way the front is.', 'Turn the nozzle on the spray bottle round.'],
  hush: ['Each time I touch that lid, I jingle, and they look.', 'The bell comes first. Then the lid.', 'Stuff the earplug from under the sofa into my bell.'],
  string: ['The lid is heavier than I am, and it clangs. It would have to go straight up, very gently.', 'There’s a sturdy bracket under the shelf, right above it. Now, who has a lot of string? Something wrapped in it, perhaps.', 'Unwind the scratching post.'],
  tie: ['String goes up, over and down. Something on one end, something else on the other.', 'The lid has a handle on top.', 'Use the string on the chicken’s lid.'],
  weigh: ['Too light and nothing happens. Too heavy and it clangs. It has to be the same on both sides.', 'You can weigh things against each other, too: put one on the lid and one in the basket. The book is the heaviest, and you’ll need it.', 'Put the book, the lemon and the shoe in the basket.'],
  sneak: ['Plan for where the human looks NEXT, not where they’re looking now. The strip along the top never changes.', 'The table right below the chicken is a good place to sit out a glance or two. On the way back I won’t fit under it, so go round by the right and come home along the bottom.', `The whole way: ${[...SNEAK_ROUTE].map(k => ({ l: 'left', r: 'right', u: 'up', d: 'down' }[k])).join(', ')}.`],
  cupboard: ['The house is empty, and I know things. Things I’ve heard.', 'The cupboard shows everything I overheard. The bird outside, what keeps the house awake at night, and what they get when I sit on them.', 'Bird, moon, heart.'],
};

class Chapter3 extends Story {
  get id() { return 3; }
  constructor(saved, random) {
    super({ GOALS, STRIKE: true, WHO: 'him', SPOTS, PATHS, ITEMS, HINTS, AGAIN: 'It’s still there. I can smell it through the lid.',
      OPENING: 'Chicken. A whole one. Between us: a lid, a spray bottle, and this stupid bell they put on me.' }, saved, random);
  }

  begin() {
    const f = this.flags;
    if (!f.quiet && !this.has('bell')) this.bag.unshift('bell');
    f.stash ??= stashStart(); f.load ??= {}; f.tries ??= [];
    f.code ??= (() => { const left = Object.keys(CHARMS); return [0, 1, 2, 3].map(() => left.splice(Math.floor(this.random() * left.length), 1)[0]); })();
    this.clock = 18 * 60 + 20;
    this.tvOn = false;
    this.bell = !f.quiet;
    this.soaked = 0; // seconds of spray left to draw
    this.spray = 0; // which way it goes
    this.doorOpen = this.opened = this.crowned = this.plateShown = false;
    this.owner.task = this.ownerTask(); this.headDir = this.restDir();
    this.resetSneak();
    if (f.fed) this.owner.x = AWAY;
  }
  ownerTask() { const f = this.flags; return f.charmed && !f.turned ? 'idle' : 'guard'; }
  restDir() { return this.flags.charmed && !this.flags.turned ? -1 : 1; }

  verbs(id) {
    const f = this.flags, look = ['look', 'Sniff it'];
    const list = {
      door: [look, ['meow', 'Yell at it']], bowl: [look, ['eat', 'Eat it']], box: [look, ['enter', 'Get in']], portrait: [look], plant: [look],
      window: [look], rug: [look, ['lie', 'Lie on it']], stash: [look, ...(f.mouseOut ? [] : [['open', 'Reach under']])],
      human: [look, ['meow', 'Ask for chicken'], ...(f.charmed ? [] : [['lap', 'Take the lap']])],
      bottle: [look, ['turn', 'Turn the nozzle']], shelf: [look],
      chicken: [look, ...(f.lidTied && !f.floating ? [['weigh', 'Balance the lid']] : []), ['grab', this.allDone() ? 'Steal it' : 'Grab it']],
      napkin: [look, ['push', 'Lift a corner']], tv: [look], cabinet: [look, ['open', 'Try the lock']],
      post: [look, f.stringTaken ? ['scratch', 'Scratch it'] : ['unwind', 'Unwind it']],
    }[id] || [];
    return list.map(([verb, label]) => ({ id: verb, label }));
  }

  spots() {
    const f = this.flags;
    return SPOTS.filter(s => !(s.id === 'human' && f.fed || s.id === 'bottle' && !(f.charmed && !f.turned) || s.id === 'chicken' && f.fed || s.id === 'napkin' && f.fed));
  }

  perform(id, verb) {
    const f = this.flags;
    switch (`${id} ${verb}`) {
      case 'door meow': this.emit('meow'); this.nope('Somebody should go and check on something. Out there. For an hour or so.', f.fed ? '' : 'Not now, Kitty. I’m guarding.'); break;
      case 'bowl eat': this.nope('Kibble. With a chicken in the room. I have never been so insulted.'); break;
      case 'box enter': Object.assign(this.cat, { settled: 'box', settledT: 0, hidden: true, x: 330, vx: 0 }); this.think('The box. A good place to eat something in private.'); break;
      case 'rug lie': this.nope('It’s rolled up. It’s only any good when it’s rolled out, and only when somebody needs it.', 'Later, Kitty. After dinner.'); break;
      case 'stash open': f.stashSeen = true; this.emit('open', { what: 'stash' }); break;
      case 'human meow': this.emit('meow'); this.nope('They know. They know that I know. I know that they know.', 'No, Kitty. It’s MY chicken. I’ve got a lid, a bell and a bottle this time.'); break;
      case 'human lap': this.takeLap(); break;
      case 'bottle turn':
        f.turned = true; this.emit('pop'); this.think('Click. Now it’s a mirror, in a way.');
        this.scene([[0.8, () => { this.owner.task = this.ownerTask(); this.headDir = 1; this.speak('Right. Back to guarding. Where’s my bottle?'); this.emit('goal'); }]]); break;
      case 'chicken weigh': this.emit('open', { what: 'pulley' }); break;
      case 'chicken grab': this.grab(); break;
      case 'napkin push': this.nope(`It says “${this.name.toUpperCase()}” on it. A trap, clearly. Or a bill.`, 'Ah-ah. No peeking.'); break;
      case 'cabinet open': this.emit('open', { what: 'cabinet' }); break;
      case 'post unwind':
        f.stringTaken = true; this.gain('string'); this.animate('scratch', 1.4); this.emit('scratch'); this.think('Round and round and round and... I have so much string now.'); this.emit('save');
        this.reply('That post cost me thirty dollars.', 1.2); break;
      case 'post scratch': this.animate('scratch', 1.2); this.emit('scratch'); this.think('It’s just a stick now. I still hate it a normal amount.'); break;
    }
  }

  describe(id) {
    const f = this.flags;
    return {
      door: 'Closed. Nobody’s coming to help either of us.', bowl: 'Kibble. Brown. Dry. The chef must be very proud.', box: 'My office. I’m in a meeting.',
      portrait: 'That is the face of somebody who deserves a chicken.', plant: 'Still not a chicken. I’ve checked twice.',
      window: 'The sun’s going down. It’s dinner time for everyone but me. No, no. I’m fine.', rug: 'The good rug. Rolled up. I don’t know why I’m even looking at it. I have a chicken to think about.',
      stash: f.mouseOut ? 'Fluff. Some more fluff. I’ll leave it for the archaeologists.' : 'Everything I’ve ever batted under there. It’s a bit of a jam. I can see my toy mouse, and something small and orange behind it.',
      human: f.fed ? '' : f.gifted ? (f.charmed ? 'Soft as butter. The hand has let go of the bottle.' : 'They’re holding my mouse and making a noise like a kettle. The lap is open. But there’s a way to do these things.') : 'On guard, against one small cat. Finger on the trigger. That lap is closed until I do something nice. Ugh.',
      bottle: 'The bottle. My nemesis. On a sofa, all alone. The front end twists.', shelf: 'There’s a strong bracket under that shelf, right above the chicken. You could hang something off it.',
      chicken: f.floating ? 'The lid is just... hanging there. Like a tiny, delicious moon.' : f.lidTied ? 'String on the handle, up over the bracket, and down to a basket. All it needs is something in the basket.' : `The lid is solid steel. It weighs more than me, and it clangs. ${f.quiet ? 'It would have to go straight up.' : 'And I jingle.'}`,
      napkin: `A napkin, folded over something small. It says “${this.name.toUpperCase()}”. I don’t like the look of that.`, tv: 'Off. The human says dinner deserves their full attention. How inconvenient.',
      cabinet: f.fed ? 'Nobody is looking. Nobody is even here.' : 'The cat cupboard. One crime at a time.', post: f.stringTaken ? 'Naked. We’re both embarrassed.' : 'A stick, wrapped in about a mile of string. They paid extra for the stick.',
    }[id];
  }

  combine(item, id) {
    const f = this.flags;
    switch (`${item} ${id}`) {
      case 'mouse human': this.give(); return;
      case 'mouse chicken': this.nope('A straight swap? I don’t think they’d go for it.', 'Ha. No deal.'); return;
      case 'mouse box': case 'mouse stash': this.nope('It took me ages to get it out of a mess. It’s not going into another one.'); return;
      case 'plug human': this.nope('Their ears aren’t the problem. My neck is the problem.'); return;
      case 'plug chicken': this.nope('The chicken makes no sound. That’s one of its best points.'); return;
      case 'string chicken':
        if (!f.quiet) { this.jingle(); return; }
        f.lidTied = true; this.lose('string'); this.emit('scratch'); this.think('Up, over the bracket, and down to the fruit basket. It’s a machine. I’ve built a machine.'); this.emit('save'); this.emit('open', { what: 'pulley' }); return;
      case 'string shelf': this.nope('It goes over that bracket nicely. But something needs to be on the end of it. Something with a handle.'); return;
      case 'string human': this.nope('They’d enjoy it too much.', 'Aw, do you want to play? ...Not falling for it.'); return;
      case 'string post': this.nope('Wind it all back on? I’m a cat, not a housekeeper.'); return;
      case 'bell human': this.nope('“Take it off.” I said it with my eyes.', 'No, Kitty. The bell stays on.'); return;
      case 'bell post': case 'bell door': this.nope('Clang. Clang. Clang. Tougher than it looks.', 'What ARE you doing over there?'); return;
    }
    if (item === 'bell') { this.nope('Jingle. Yes, thank you. We all heard.', 'I can hear you, Kitty.'); return; }
    this.misses++;
    this.nope([`${ITEMS[item].name}, meet ${SPOTS.find(s => s.id === id).name.toLowerCase()}. No? No.`, 'Nothing. I’ll walk away as if that was the plan.', 'No. But full marks for confidence.'][this.misses % 3]);
  }

  blend(a, b) {
    if ([a, b].sort().join() !== 'bell,plug') { this.think('Those two have nothing to say to each other.'); return; }
    this.flags.quiet = true; this.bell = false; this.lose('plug'); this.lose('bell');
    this.emit('pop'); this.think('Jing— ...mf. mf. Silence. I am the night.');
    this.scene([[1.4, () => { this.emit('goal'); this.speak('Kitty? Where are... oh, there you are. I couldn’t hear you.'); this.headDir = Math.sign(this.cat.x - this.owner.x) || 1; }], [2.6, () => { this.headDir = this.restDir(); }]]);
  }

  // ---------- guarding ----------
  jingle() {
    this.emit('ring'); this.animate('caught', 0.7); this.react('startle', 0.9); this.headDir = Math.sign(this.cat.x - this.owner.x) || 1;
    this.nope('Jingle. Oh, LOVELY. I can’t get near it with this bell on.', 'Ah! I heard that. No, no, no.');
  }
  squirt(line, thought) {
    this.scene([
      [0, () => { this.owner.dir = this.headDir = Math.sign(this.cat.x - this.owner.x) || 1; this.speak(line); }],
      [0.5, () => { this.soaked = 0.8; this.spray = this.headDir; this.emit('psst'); this.animate('caught', 0.9); }, 'now'],
      [1, () => { this.think(thought); this.owner.dir = 1; this.headDir = this.restDir(); this.walk = this.route('floor', this.cat.x > 1300 ? 1700 : 1010); }],
    ]);
  }
  grab() {
    const f = this.flags;
    if (!f.quiet) { this.jingle(); return; }
    if (!f.turned) { this.squirt('NO, Kitty!', 'Wet. I’m WET. As long as that bottle points at me, there is no chicken.'); return; }
    if (!f.floating) { this.nope(f.lidTied ? 'The lid isn’t balanced yet. It would clang the house down.' : 'It won’t budge. It’s heavier than I am. It would have to float. Easy, then.'); return; }
    this.emit('open', { what: 'sneak' });
  }

  // ---------- under the sofa ----------
  // Slides one thing as near to that place as it will go. Returns where it ended up.
  slideStash(id, to) {
    const f = this.flags; if (f.mouseOut) return f.stash[id];
    const [lo, hi] = reach(f.stash, id); f.stash = { ...f.stash, [id]: Math.max(lo, Math.min(hi, to)) };
    if (f.stash.M === STASH.exit) {
      f.mouseOut = true;
      this.gain('mouse'); this.gain('plug');
      this.scene([[0.8, () => this.think('MOUSE! It’s been four months. You look terrible.')], [2.6, () => this.think('And an earplug rolled out after it. So that’s where those go.')]]);
    }
    return f.stash[id];
  }
  resetStash() { if (!this.flags.mouseOut) this.flags.stash = stashStart(); }

  // ---------- the lap ----------
  give() {
    this.flags.gifted = true; this.lose('mouse');
    this.scene([
      [0.2, () => { this.speak('What’s that? Is that... for me?'); }],
      [2, () => { this.react('melt', 3.2); this.emit('cute'); this.speak('You brought me a MOUSE? Oh, Kitty!'); this.zoom({ who: 'owner', length: 2.6 }); }],
      [2.8, () => { this.think('A mouse for a chicken. The oldest trade there is. The lap is open.'); }],
    ]);
  }
  takeLap() {
    if (!this.flags.gifted) { this.squirt('Oh no you don’t. I know that face.', 'Psst. Right in the dignity. The lap’s shut. I’d have to bring something.'); return; }
    this.sitOnLap(); this.think('I’m in. Now, every human has a code.'); this.emit('purr'); this.emit('open', { what: 'charm' });
  }
  sitOnLap() { Object.assign(this.cat, { settled: 'lap', settledT: 0, x: this.owner.x + 8, y: 512, vx: 0, dir: 1 }); }
  stand() { if (this.cat.settled === 'lap') Object.assign(this.cat, { on: 'seat', y: 545, x: 1110 }); super.stand(); }

  // Four charms in a row. right: the right one at the right time. close: right, but at the wrong time.
  charm(four) {
    const f = this.flags, right = four.filter((c, i) => f.code[i] === c).length, close = four.filter(c => f.code.includes(c)).length - right;
    f.tries = [...f.tries, { four, right, close }].slice(-12);
    if (right === 4) this.melt(); else this.emit('save');
    return { right, close };
  }
  melt() {
    this.flags.charmed = true;
    if (this.cat.settled !== 'lap') this.sitOnLap();
    this.animate('biscuits', 9); this.emit('purr');
    this.scene([
      [0.6, () => { this.react('melt', 3.4); this.speak('Ohhh. Who’s my baby? Who’s my BABY?'); this.zoom({ who: 'owner', length: 2.8 }); }],
      [3, () => { this.owner.task = this.ownerTask(); this.headDir = this.restDir(); this.emit('thud'); this.speak('Hold on, I need both hands for this.'); }],
      [2.6, () => { this.speak('You know, the cat cupboard code...', 2.6); this.zoom({ who: 'owner', length: 6.4 }); }],
      [2.7, () => { this.speak('The last one’s what I get when you sit on me like this.', 4.2); }],
      [4.4, () => { this.emit('overheard', { clue: 2 }); this.think('A feeling? ...Oh. OH. And the bottle is on the sofa, all by itself.'); }],
    ]);
  }

  // ---------- the lid ----------
  // where: 'basket', 'lid' or null. Returns the balance: below 0 the lid stays down, above 0 it clangs.
  hang(id, where) {
    const f = this.flags; if (f.floating) return 0;
    f.load = { ...f.load, [id]: where }; if (!where) delete f.load[id];
    const by = this.balance();
    if (by === 0 && !Object.values(f.load).includes('lid')) {
      f.floating = true;
      this.scene([[0.9, () => { this.emit('gleam'); this.think('Up it goes. No clang. Not a sound. I’m an engineer.'); }], [1.6, () => { this.emit('goal'); this.speak('Mmm. It smells even better now.'); }]]);
    } else this.emit('save');
    return by;
  }
  balance() { const sum = side => Object.entries(this.flags.load).reduce((n, [id, s]) => n + (s === side ? WEIGHTS[id] : 0), 0); return sum('basket') - sum('lid') - LID; }

  // ---------- the theft ----------
  resetSneak() { this.sneak = { x: SNEAK.start[0], y: SNEAK.start[1], chicken: false, t: 0, past: [] }; }
  // The way the human will look when the cat has made its next move.
  nextGlance(n = 1) { return SNEAK.glances[(this.sneak.t + n) % SNEAK.glances.length]; }
  // Returns 'ok', 'blocked', 'seen', 'chicken' or 'home'.
  step(way) {
    const s = this.sneak, [dx, dy] = STEPS[way], x = s.x + dx, y = s.y + dy, cell = SNEAK.rows[y]?.[x];
    if (!cell || cell === '#' || x === SNEAK.human[0] && y === SNEAK.human[1] || cell === 'o' && s.chicken) return 'blocked';
    const { past, ...was } = s, look = this.nextGlance();
    Object.assign(s, { x, y, t: s.t + 1, past: [...past, was] });
    if (isSpotted(look, x, y)) return 'seen';
    if (!s.chicken && x === SNEAK.chicken[0] && y === SNEAK.chicken[1]) { s.chicken = true; return 'chicken'; }
    if (s.chicken && isHome(x, y)) { this.heist(); return 'home'; }
    return 'ok';
  }
  unstep() { const s = this.sneak, was = s.past.at(-1); if (was) this.sneak = { ...was, past: s.past.slice(0, -1) }; }

  heist() {
    const { cat, owner } = this;
    this.flags.fed = true;
    this.stand();
    this.scene([
      [0.3, () => { this.emit('fade'); Object.assign(cat, { on: 'floor', y: 640, x: 900, dir: -1, mouth: 'chicken' }); this.walk = this.route('floor', 425); }],
      [1.7, () => { this.headDir = 1; this.speak('And now, finally, my chick—'); }],
      [1.8, () => { this.react('startle', 1.2); this.emit('caught'); this.speak('MY CHICKEN!'); this.zoom({ who: 'owner', mood: 'shock', length: 1.8 }); }, 'now'],
      [1.9, () => { cat.dir = 1; this.headDir = -1; this.speak('NO, KITTY! Right. You asked for it.'); this.zoom({ who: 'cat', length: 1.6, caption: '...mpf.' }, { who: 'owner', length: 3.6 }); }],
      [2.2, () => { this.soaked = 0.9; this.spray = 0; this.emit('psst'); this.react('sneeze', 2.2); this.speak('Pfffbt.'); }],
      [2.4, () => { this.speak('...it’s pointing at me.'); }],
      [2.6, () => { owner.sitting = false; owner.task = 'idle'; this.headDir = null; this.sendOwner(1600, { hold: true }); this.speak('Kitty. Come here. I want to show you something.'); }],
      [2.2, () => { this.plateShown = true; owner.dir = 1; this.emit('gleam'); this.zoom({ who: { x: 1690, y: 470, size: 300 }, length: 3.4, caption: this.name.toUpperCase() }); }],
      [3.6, () => { this.speak('I’d already made you a plate.'); this.zoom({ who: 'owner', length: 2.6 }, { who: 'cat', length: 2.6, caption: 'Mine? All along?' }); }],
      [5.4, () => { this.walk = this.route('floor', 1500); this.think('...I may have misjudged this.'); }],
      [4, () => { cat.dir = 1; cat.mouth = null; owner.dir = -1; this.emit('thud'); this.halfBack = true; this.think('Here. You can have half. I’ve only licked it twice.'); }],
      [2.8, () => { this.react('melt', 3); this.emit('purr'); this.speak('You little monster. Come on, dinner.'); this.zoom({ who: 'owner', length: 2.6 }); }],
      [3, () => { this.emit('fade'); this.halfBack = this.plateShown = false; this.cat.dirty = false; Object.assign(cat, { x: 1500 }); owner.x = 900; this.speak('I’m going to go and dry my face.'); this.doorOpen = true; this.sendOwner(122, { hold: true, then: () => { this.doorOpen = false; owner.x = AWAY; this.emit('thud'); } }); }],
      [3.6, () => { this.think('Full. Alone. And I know three pictures.'); }],
    ]);
  }

  // ---------- the cupboard ----------
  openCupboard() {
    const { cat, owner } = this;
    if (!this.flags.fed) { super.openCupboard(); return; }
    this.scene([
      [0.4, () => { this.opened = true; this.emit('gleam'); this.emit('won'); this.zoom({ who: { x: 1805, y: 560, size: 400 }, length: 3.4, caption: 'Forty cans of tuna.' }); }],
      [3.4, () => { this.think('They’re all here. Every one of them. My children.'); this.zoom({ who: 'cat', length: 2 }); }],
      [2.4, () => { this.doorOpen = true; Object.assign(owner, { x: 150, dir: 1, sitting: false, task: 'idle' }); this.headDir = null; this.sendOwner(1560, { speed: 330 }); this.speak('Kitty? It’s gone very quiet in h—'); }],
      [4.7, () => { this.doorOpen = false; this.react('baffled', 2.2); this.speak('That lock has two hundred and sixteen combinations.'); this.zoom({ who: 'owner', length: 2.8 }); }],
      [3, () => { this.react('facepalm', 2.4); this.speak('...I talk in my sleep, don’t I?'); this.zoom({ who: 'owner', length: 2.6 }); }],
      [2.8, () => { this.emit('fade'); Object.assign(cat, { on: 'tvstand', y: 530, x: 1805, dir: -1, settled: 'tv', settledT: 0, vx: 0 }); this.walk = []; this.crowned = true; owner.dir = 1; }],
      [1.2, () => { this.react('melt', 4); this.speak('Fine. One can. ...Your Majesty.'); this.emit('clean'); this.zoom({ who: { x: 1790, y: 455, size: 330 }, length: 4.4, caption: 'All forty, please.' }); }],
      [4.6, () => { this.flags.won = true; this.phase = 'chapterend'; this.emit('chapterend'); }],
    ]);
  }

  stepFor(goal) {
    const f = this.flags;
    if (f.fed) return 'cupboard';
    if (this.allDone()) return 'sneak';
    if (goal === 'bell') return f.mouseOut ? 'bell' : f.stashSeen ? 'stash' : 'stuff';
    if (goal === 'bottle') return f.charmed ? 'nozzle' : f.gifted ? 'charm' : f.mouseOut ? 'gift' : f.stashSeen ? 'stash' : 'toy';
    return !f.quiet ? 'hush' : f.lidTied ? 'weigh' : f.stringTaken ? 'tie' : 'string';
  }

  get follow() { return this.ownerWalk && this.owner.x > 0 ? this.owner.x : null; }
  idleLine() { return this.flags.fed ? 'Now. About that cupboard.' : this.allDone() ? 'Just the chicken left. No pressure.' : null; }
  smallTalk() { return this.flags.fed ? [] : ['Not today, Kitty.', 'It’s just resting. Chicken has to rest.', 'I can see you, you know.', 'Mmm. Rosemary.']; }
  tick(dt) { this.soaked = Math.max(0, this.soaked - dt); }
}

NK.CHAPTERS.push({ id: 3, name: 'The Chicken', about: 'There’s a roast chicken under a lid. There’s a human with a spray bottle. There’s a bell on you.', Chapter: Chapter3,
  ending: 'Supreme Feline Overlord', diary: 'Today I stole a chicken that was already mine. Then I opened the cupboard. Forty cans, and I know the code. The human works for me now. I think they always did.',
  ITEMS, puzzle: { STASH, PIECES, reach, stashRoute, CHARMS, WEIGHTS, LID, SNEAK, SNEAK_ROUTE, STEPS, isSpotted } });
}
