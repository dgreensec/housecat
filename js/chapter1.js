// Chapter 1, "The Warm Spot". First the tables: where things are, what can be done to them and what
// everyone says about it. Then the rules that use them. Nothing here calls the browser.
{
const NK = globalThis.NK ||= {};
const { Story, AWAY, PLATFORMS, SPOT, GRAVITY } = NK;

// Three reasons the human will not get up. Each is a chain of puzzles, and they can be done in any order.
const GOALS = [
  { id: 'tea', name: 'The tea', flag: 'teaGone' },
  { id: 'show', name: 'The mouse show', flag: 'tvLocked' },
  { id: 'blanket', name: 'The blanket', flag: 'blanketGone' },
];

// hit: the tappable area. at: where the cat stands to deal with it.
const SPOTS = [
  { id: 'door', name: 'The door', hit: [34, 190, 176, 424], at: { on: 'floor', x: 200, dir: -1 } },
  { id: 'bowl', name: 'Food bowl', hit: [84, 585, 150, 70], at: { on: 'floor', x: 215, dir: -1 } },
  { id: 'box', name: 'Cardboard box', hit: [250, 540, 160, 105], at: { on: 'floor', x: 425, dir: -1 } },
  { id: 'portrait', name: 'Portrait of me', hit: [385, 165, 140, 170], at: { on: 'floor', x: 440, dir: 1 } },
  { id: 'plant', name: 'The big plant', hit: [430, 350, 140, 290], at: { on: 'floor', x: 590, dir: -1 } },
  { id: 'window', name: 'The window', hit: [610, 110, 270, 310], at: { on: 'sill', x: 710, dir: 1 } },
  { id: 'rug', name: 'A rolled-up rug', hit: [575, 594, 110, 56], at: { on: 'floor', x: 735, dir: -1 } },
  { id: 'cushions', name: 'Empty end of the sofa', hit: [925, 440, 200, 170], at: { on: 'seat', x: 1120, dir: -1 } },
  { id: 'album', name: 'Photo album', hit: [985, 235, 75, 80], at: { on: 'shelfA', x: 1095, dir: -1 } },
  { id: 'human', name: 'The human', hit: [1160, 330, 125, 185], at: { on: 'seat', x: 1125, dir: 1 } },
  { id: 'blanket', name: 'The blanket', hit: [1130, 515, 190, 130], at: { on: 'floor', x: 1110, dir: 1 } },
  { id: 'shelf', name: 'The top shelf', hit: [1240, 80, 240, 145], at: null },
  { id: 'mug', name: 'Mug of tea', hit: [1335, 455, 75, 85], at: { on: 'table', x: 1430, dir: -1 } },
  { id: 'crackers', name: 'Plate of crackers', hit: [1440, 475, 100, 65], at: { on: 'table', x: 1430, dir: 1 } },
  { id: 'vacuum', name: 'Robot vacuum', hit: [1545, 585, 95, 65], at: { on: 'floor', x: 1500, dir: 1 } },
  { id: 'tv', name: 'The television', hit: [1650, 300, 312, 214], at: { on: 'floor', x: 1690, dir: 1 } },
  { id: 'cabinet', name: 'The locked cupboard', hit: [1640, 535, 330, 95], at: { on: 'floor', x: 1760, dir: 1 } },
  { id: 'post', name: 'Scratching post', hit: [2050, 420, 110, 220], at: { on: 'floor', x: 2045, dir: 1 } },
];

// Ways between the platforms: leave from one x, land on another. true: one way only.
const PATHS = [
  ['floor', 1090, 'seat', 1110], ['seat', 1110, 'back', 1120], ['back', 940, 'sill', 865], ['sill', 700, 'floor', 700, true],
  ['back', 1090, 'shelfA', 1090], ['shelfB', 1262, 'shelfA', 1160, true], ['floor', 1320, 'table', 1370], ['floor', 1625, 'tvstand', 1680],
];

const ITEMS = {
  cushion: { name: 'Bouncy cushion', look: 'Extremely springy. Where am I keeping it? Rude question.' },
  cracker: { name: 'Cracker', look: 'Dry. Joyless. Humans pay money for these.' },
  feather: { name: 'Feather', look: 'Soft. Very, very tickly. I’m sure that will never come up.' },
  remote: { name: 'TV remote', opens: 'remote' },
  thread: { name: 'End of the blanket', look: 'One loose thread, attached to one entire blanket. I am not strong enough to pull it far.' },
  phone: { name: 'The phone', opens: 'phone' },
};

// The album holds the answer to the remote's PIN. Each photo counts towards it unless the cat is innocent.
const PIN_NOTE = 'PIN = how many of each Kitty has destroyed';
const PIN_ORDER = ['vase', 'plant', 'sock'];
const ALBUM = [
  { things: { vase: 2 }, words: 'Monday. Both of them. BOTH.' },
  { things: { sock: 3 }, words: 'Why only the left ones?' },
  { things: { plant: 1, sock: 1 }, words: 'Buried it. With a sock. Like a funeral.' },
  { things: { vase: 1 }, words: 'OK, this one was me. Sorry, Grandma.' },
  { things: { mug: 3 }, words: 'Eye contact the whole time.' },
  { things: { sock: 2, vase: 1 }, words: 'Birthday party. Never again.' },
  { things: { plant: 1 }, words: 'Rest in peace, Fern.' },
  { things: { plant: 1, mug: 1 }, words: 'Not even home that day. I forgot to water it.' },
];
const INNOCENT = [3, 7];

// The phone unlocks with a shape drawn through a 3 by 3 grid of dots, numbered like a phone keypad.
const PATTERN = '7415963';
const PATTERN_NOTE = 'Hint: first letter of the word I say ALL DAY';
const CONTACTS = [
  { id: 'work', name: 'Work', detail: 'Closed until Monday' },
  { id: 'vet', name: 'The V-E-T', detail: 'Last called: after the ribbon incident' },
  { id: 'pizza', name: 'Pizza Palace', detail: 'Usually 40 seconds' },
  { id: 'mum', name: 'Mum', detail: 'Usually 2 hours 14 minutes' },
];

// The vacuum drives until it bumps into something. It starts at S and has to leave through the gap at >.
const VACUUM_MAP = [
  ' ..#...#',
  ' .....#.',
  '>...#...',
  ' .#.....',
  ' ...##.S',
  ' ..#....',
];

// A jump the cat has to work out. bounce: how much speed the cushion gives back.
const LEAP = { max: 740, preview: 0.42, bounce: 1.4, cushion: { x1: 985, x2: 1095, y: 515 }, from: { sill: 850, shelfA: 1095, back: 1120, seat: 1120 } };

// Asked for, never offered. Each step has a nudge, a shove and the answer.
const HINTS = {
  claws: ['Something here needs hooking or slicing, and my claws are like spoons.', 'Claws get blunt in winter. The human bought a thing for that. I have never once used it.', 'Scratch the post at the far right of the room.'],
  thread: ['That blanket is knitted. Knitted things have a weakness.', 'There is a loose thread at the hem. Sharp claws could hook it.', 'Hook the loose thread on the blanket.'],
  tie: ['I have the thread, but I weigh nine pounds. I need something that pulls harder than me.', 'Something in this room drags itself around all day and never gets tired.', 'Use the end of the blanket on the robot vacuum.'],
  route: ['The vacuum only stops when it hits something. Start at the door and think backwards.', 'It has to be sitting in the third row down, with nothing between it and the left wall. Which squares let it stop there?', 'From the start: left, up, left, up, left, down, left, up, right, down, left.'],
  cracker: ['The human needs both hands for that remote. What makes a person lose control of their hands?', 'Sneezing does it. Something light could tickle that nose. Who around here is covered in feathers?', 'Birds like crackers. Take one from the plate on the table.'],
  sill: ['A bird can’t smell a cracker through my mouth.', 'Birds land at the window. It would have to be open, with something worth landing for.', 'Open the window, then use the cracker on it.'],
  hide: ['The cracker is out and the bird can see me. It has always been able to see me.', 'It will not land while there is a cat in the room. So there must not be a cat in the room.', 'Get inside the cardboard box and wait.'],
  hideBox: ['The bird won’t come while it can see me. That box would be perfect, if it weren’t taped shut.', 'Tape needs sharp claws. Claws need the scratching post.', 'Scratch the post, slice the tape on the box, then climb in and wait.'],
  featherGet: ['The bird has been. Birds are messy eaters.', 'It left a tip at the window.', 'Take the feather from the window.'],
  tickle: ['One feather. One nose.', 'The human’s nose, specifically.', 'Use the feather on the human.'],
  remote: ['The remote is on the floor. For once, nobody is holding it.', 'It landed by the human’s feet.', 'Pick up the remote from in front of the sofa.'],
  pin: ['The remote has a child lock. I am, legally, a child. Read the note on it.', 'The photo album is evidence of everything I ever broke. Count carefully, and read what the human wrote. I am innocent of two of those pictures.', 'Three vases, two plants, six socks. The PIN is 326.'],
  cushionGet: ['I need that phone, and it’s on the top shelf. My legs don’t go that high. Not without help.', 'A bounce would do it. That box was delivered yesterday and rattled softly.', 'Sharpen my claws on the post, then slice the tape on the box.'],
  cushionPut: ['I own the bounciest cushion in the house. It should be somewhere I can land on it.', 'Under the top shelf, more or less. The sofa has an empty end.', 'Use the cushion on the empty end of the sofa.'],
  leap: ['Fall further, bounce higher. Where can I jump from that is a long way above the cushion?', 'Jump from the windowsill: go up first, come down on the cushion, and let the bounce carry me right.', 'From the windowsill, aim up and to the right, about as far across as half as high, at nearly full power. If I land short of the shelf, lean further right.'],
  phoneDrop: ['I am up here with a phone and an edge.', 'Phone. Edge. I was born for this.', 'Push the phone off the top shelf.'],
  unlock: ['The phone wants a shape. The hint is on its screen, and the human says it to me constantly.', 'The word is “No”. Now draw its first letter through the dots, without lifting.', 'Draw an N: start bottom left, go up to the top left, diagonally down to the bottom right, then up to the top right.'],
  call: ['The human guards that tea like treasure. They need to be busy with something else.', 'A long phone call would do. One of those contacts talks far longer than the others.', 'Open the phone and call Mum.'],
  tip: ['The human is on the phone and looking the other way.', 'The tea is unguarded.', 'Push the mug off the table.'],
  finish: ['The human is gone. The spot is warm. I don’t need a hint.', 'It’s the sofa. Sit on the sofa.', 'Tap the warm spot on the sofa.'],
};

// Each photo the cat is guilty of adds to the count.
const pin = PIN_ORDER.map(thing => ALBUM.reduce((n, p, i) => n + (INNOCENT.includes(i) ? 0 : p.things[thing] || 0), 0)).join('');
const naivePin = PIN_ORDER.map(thing => ALBUM.reduce((n, p) => n + (p.things[thing] || 0), 0)).join('');

// ---------- the vacuum's map ----------
const MOVES = { left: [-1, 0], right: [1, 0], up: [0, -1], down: [0, 1] };
const vacuumStart = (() => { const y = VACUUM_MAP.findIndex(r => r.includes('S')); return { x: VACUUM_MAP[y].indexOf('S'), y }; })();
// Drives until something is in the way. Column 0 is the wall, and its only gap is the door.
function slide({ x, y }, move) {
  const [dx, dy] = MOVES[move];
  for (;;) {
    const cell = VACUUM_MAP[y + dy]?.[x + dx];
    if (cell === '>') return { x: x + dx, y, out: true };
    if (cell !== '.' && cell !== 'S') return { x, y, out: false };
    x += dx; y += dy;
  }
}

class Chapter1 extends Story {
  get id() { return 1; }
  constructor(saved, random) {
    super({ GOALS, STRIKE: true, SPOTS, PATHS, ITEMS, HINTS, AGAIN: 'Where was I? Ah, yes. Crime.',
      OPENING: 'The heating is broken. There is one warm spot left in this house, and the human is sitting on it. Naturally.' }, saved, random);
  }

  begin() {
    const f = this.flags;
    this.clock = 14 * 60;
    this.lastLeap = null; // the path of the last attempt, to learn from
    this.vacuum = { ...vacuumStart, moves: 0 }; // on its map
    this.vacX = 1590; // in the room
    this.unravelling = null; // 0 to 1 while the blanket goes
    this.mugFall = null; // seconds since the mug left the table
    this.birdIn = this.pecking = this.doorOpen = this.tucked = false;
    this.tvOn = !f.tvLocked;
    this.owner.task = this.ownerTask();
    this.headDir = this.restDir();
    if (this.allDone()) this.owner.x = AWAY;
  }

  ownerTask() { const f = this.flags; return f.mumCalled && !f.teaGone ? 'phone' : f.tvLocked || f.remoteDown ? 'idle' : 'tv'; }
  restDir() { return this.flags.mumCalled && !this.flags.teaGone ? -1 : 1; }
  // What the human is holding off the cat with, in their own words.
  comforts() { return [['teaGone', 'my tea'], ['tvLocked', 'my mouse show'], ['blanketGone', 'my blanket']].filter(([f]) => !this.flags[f]).map(c => c[1]); }

  verbs(id) {
    const f = this.flags, look = ['look', 'Sniff it'];
    const list = {
      door: [look, ['meow', 'Yell at it']], bowl: [look, ['meow', 'Report it empty']],
      box: f.boxOpen ? [look, ['enter', 'Get in']] : [look, ['open', 'Open it']],
      portrait: [look], plant: [look, ['dig', 'Dig']],
      window: [look, ...(f.windowOpen ? [] : [['open', 'Open the latch']]), ...(f.birdBeen && !f.featherTaken ? [['take', 'Take the feather']] : [])],
      rug: [look, ['lie', 'Lie on it']],
      cushions: [look, ...(f.cushionPlaced ? [['bounce', 'Test the bounce']] : [])],
      album: [look, ['open', 'Open it']],
      human: [look, ['meow', 'Ask them to move'], ['push', 'Shove them']],
      blanket: [look, ...(f.threadTaken ? [] : [['take', 'Hook the thread']])],
      shelf: this.cat.on === 'shelfB' ? [look, ...(f.phoneDown ? [] : [['push', 'Push the phone off']])] : [look, ['leap', 'Work out a jump']],
      mug: [look, ['push', 'Push it off'], ['drink', 'Dip a paw']],
      crackers: [look, ...(f.crackerTaken ? [] : [['take', 'Take a cracker']])],
      vacuum: [look, ['go', f.threadTied ? 'Set its route' : 'Press the button']],
      tv: [look, ['block', 'Sit in front of it']], cabinet: [look, ['open', 'Try the lock']],
      post: [look, ['scratch', 'Scratch it']], remote: [['take', 'Take it']], warm: [['sit', 'Claim it']],
    }[id] || [];
    return list.map(([verb, label]) => ({ id: verb, label }));
  }

  spots() {
    const f = this.flags;
    return SPOTS.filter(s => !(s.id === 'vacuum' && f.blanketGone || s.id === 'mug' && f.teaGone || s.id === 'blanket' && f.blanketGone || s.id === 'human' && this.allDone()))
      .concat(f.remoteDown && !f.remoteTaken ? [{ id: 'remote', name: 'The remote', hit: [1325, 610, 85, 50], at: { on: 'floor', x: 1300, dir: 1 } }] : [])
      .concat(this.allDone() ? [{ id: 'warm', name: 'The warm spot', hit: [1125, 430, 190, 180], at: { on: 'seat', x: 1125, dir: 1 } }] : []);
  }

  // ---------- doing things ----------
  perform(id, verb) {
    const f = this.flags;
    switch (`${id} ${verb}`) {
      case 'door meow': this.emit('meow'); this.nope('Open. OPEN. ...I don’t want to go out. I want it to be open.', 'No, Kitty.'); break;
      case 'bowl meow': this.emit('meow'); this.nope('I’ll just waste away, then. Don’t get up.', 'It’s 90% full. No.'); break;
      case 'plant dig': this.cat.dirty = true; this.animate('groom', 1.8); this.nope('Dirt. What a shock. Good dirt, but not useful dirt.', 'No! Out of the plant!'); break;
      case 'rug lie': this.think('On a rolled-up rug? No. There’s a whole house to lie in, and exactly one warm spot.'); break;
      case 'album open': this.emit('open', { what: 'album' }); break;
      case 'human meow':
        this.emit('meow');
        this.nope('I asked nicely. Let the record show that.', this.comforts().length === 3 ? 'No, Kitty. I’ve got my tea, my mouse show and my blanket. I am never getting up.' : `No, no. I’ve still got ${this.comforts().join(' and ')}.`); break;
      case 'human push': this.nope('Solid. Heavy. Full of soup. And they call ME lazy.', 'Hey! No. No pushing.'); break;
      case 'crackers take':
        f.crackerTaken = true; this.gain('cracker'); this.emit('munch'); this.emit('save'); this.reply('You don’t even LIKE crackers.'); this.think('Oh, it’s not for me. I have standards. And plans.'); break;
      case 'window open':
        f.windowOpen = true; this.emit('scratch'); this.emit('save'); this.reply('Brr. Did it just get colder?'); this.think('Click. The outside is now slightly inside. You’re welcome.'); break;
      case 'window take': f.featherTaken = true; this.gain('feather'); this.think('A tip. One whole feather. Don’t go mad, bird.'); this.emit('save'); break;
      case 'cushions bounce': this.think('Boing. Very dignified.'); this.startLeap({ vx: -150, vy: -450 }); break;
      case 'post scratch':
        this.animate('scratch', 1.5); this.emit('scratch');
        if (f.sharp) { this.think('Still sharp. I could shave a mouse.'); break; }
        f.sharp = true;
        this.scene([[0.5, () => this.emit('scratch')], [0.5, () => { this.emit('scratch'); this.react('melt', 2.4); this.speak('You used the POST! Good kitty!'); }], [0.8, () => this.think('“Good kitty”, am I? Tell no one. ...Ooh. Sharp.')]]);
        break;
      case 'box open':
        if (!f.sharp) { this.nope('Tape. Beaten by TAPE. My claws are too blunt. It’s been a long, lazy winter.'); break; }
        f.boxOpen = true; this.gain('cushion'); this.emit('scratch'); this.think('A cushion? In MY box? The nerve. ...It’s very bouncy. I’ll allow it.'); this.emit('save'); break;
      case 'box enter': this.enterBox(); break;
      case 'blanket take':
        if (!f.sharp) { this.nope('One loose thread, and my claws just slide off it. Terrifying predator, me.'); break; }
        f.threadTaken = true; this.gain('thread'); this.emit('scratch'); this.think('Got it. If I pull this, the whole blanket goes. Shame I pull like a kitten.'); this.emit('save'); break;
      case 'mug push': this.pushMug(); break;
      case 'mug drink': this.nope('Hot leaf water. They guard THIS with their life?', f.mumCalled ? 'Mm-hm. Yes, Mum.' : 'No! Paws out of my tea!'); break;
      case 'vacuum go':
        if (f.threadTied) { this.emit('open', { what: 'vacuum' }); break; }
        this.emit('vacuum'); this.think('It woke up, drove in a circle and went back to sleep. And they say I do nothing.');
        this.animate('caught', 0.9); this.reply('No, leave the robot alone.', 1); break;
      case 'tv block': this.goTo({ on: 'tvstand', x: SPOT.tv, dir: -1 }, () => {
        this.cat.settled = 'tv'; this.cat.settledT = 0;
        this.nope('I am the show now. Better plot, too.', this.tvOn ? 'Down in front! No, no, no.' : 'It’s not even on, Kitty.');
      }); break;
      case 'cabinet open': this.emit('open', { what: 'cabinet' }); break;
      case 'shelf leap': this.aim(); break;
      case 'shelf push':
        f.phoneDown = true; this.gain('phone'); this.emit('thud');
        this.emit('save'); this.reply('Was that my phone? ...I’m too warm to check.'); this.think('Oh no. Gravity. Again. What are the odds?'); break;
      case 'remote take': f.remoteTaken = true; this.gain('remote'); this.think('Mine. They made less fuss when I ran away. ...It has a note on the back.'); this.emit('save'); break;
      case 'warm sit': this.finale(); break;
    }
  }

  describe(id) {
    const f = this.flags;
    return {
      door: 'The door. I could open it. I prefer to have staff.', bowl: 'I can see a bit of the bottom. Does nobody care? Fine. One emergency at a time.',
      box: f.boxOpen ? 'A box. If I fits, I am invisible.' : 'It says FRAGILE. So am I, and nobody wraps ME. Taped shut. Something soft shifts inside.',
      portrait: 'A fine likeness. They didn’t get my good side. It’s all my good side.', plant: 'It stands there all day, being watered. And I’m the spoiled one.',
      window: f.birdBeen && !f.featherTaken ? 'Crumbs everywhere. No manners at all. And one feather.' : f.crackerOut ? 'The cracker’s out there. The bird’s watching it. And me. As if I’d do anything.'
        : f.windowOpen ? 'Open a crack. There’s a bird in that tree, looking hungry. Join the club.' : 'There’s a bird out there. And a latch, at exactly my height. Whoever did that, well done.',
      rug: 'A rug, rolled up by the window. They get it out a few times a day, and then they put it away again. It’s of no interest to me whatsoever.',
      cushions: f.cushionPlaced ? 'The bounciest cushion in the house. I do all the decorating here.' : 'The other end of the sofa. Flat. Firm. No bounce in it at all. Five stars.',
      album: '“Things Kitty Has Destroyed.” Finally, some recognition.',
      human: f.mumCalled && !f.teaGone ? 'Busy. Facing the other way. What a terrible shame.' : `Sitting on the only warm spot in the house. No, no, don’t get up. ${f.remoteDown ? 'The remote is gone from that hand.' : 'Gripping the remote. Twitchy nose.'}`,
      blanket: f.threadTaken ? 'Knitted. One long, long thread. Brave, in a house with a cat.' : 'Hand-knitted by Mum. There’s a loose thread at the bottom. That’s practically an invitation.',
      shelf: this.cat.on === 'shelfB' ? (f.phoneDown ? 'I can see everything I own from up here.' : 'The phone! They put it up here after I ordered forty cans of tuna. So touchy.') : f.phoneDown ? 'I have conquered it once. It knows.' : 'The phone’s up there, “out of reach”. Sweet of them to think so. I’d just need to bounce off something.',
      mug: f.mumCalled ? 'Hot tea. Unattended. Oh dear.' : 'Hot tea. The human always has one eye on it. You’d think they didn’t trust me.',
      crackers: f.crackerTaken ? 'More crackers. One was already too many.' : 'Crackers. Dry as a Tuesday. You’d have to be a bird to want one.',
      vacuum: f.threadTied ? 'It’s tied to the blanket. It hasn’t noticed. Not a deep thinker.' : 'The Beast. It pulls itself around all day and never gets tired. Show-off.',
      tv: this.tvOn ? 'The mouse show. Again. He’s about to find the cheese. He’s been about to for six years.' : 'Locked. By a child. By me.',
      cabinet: 'The cat cupboard. Locked since the Incident. ONE little Incident. It’s a picture lock, with three dials.', post: f.sharp ? 'I used it once. They’ve been unbearable about it.' : 'They bought me this. With a perfectly good sofa RIGHT THERE. I’ve never touched it.',
    }[id];
  }

  combine(item, id) {
    const f = this.flags;
    switch (`${item} ${id}`) {
      case 'cushion cushions': f.cushionPlaced = true; this.lose(item); this.emit('thud'); this.emit('save'); this.reply('Oh, is that my new cushion? Thank you?'); this.think('It’s not a present. It’s a landing pad.'); return;
      case 'cracker window':
        if (!f.windowOpen) { this.nope('Tock. Ah. Glass. The window’s closed. Nobody saw that.'); return; }
        f.crackerOut = true; this.lose(item); this.think('One cracker, served outdoors. Take your time, bird. ...It can see me.'); this.emit('save'); return;
      case 'feather human': this.tickle(); return;
      case 'thread vacuum': f.threadTied = true; this.lose(item); this.think('Tied with a very good knot. Some would say a tangle. Now, where should it drive?'); this.emit('save'); this.emit('open', { what: 'vacuum' }); return;
      case 'remote tv': this.emit('open', { what: 'remote' }); return;
      case 'phone human': this.nope('Give it BACK? After all that? No. It needs to ring somebody first.'); return;
      case 'remote human': this.nope('Give it back? I would rather eat it.'); return;
      case 'cracker human': this.nope('Here. Have a dry square. ...No? But they BOUGHT them.', 'No thank you, Kitty.'); return;
      case 'cracker bowl': this.nope('Cat food is for cats. Crackers are for nobody.'); return;
      case 'cushion box': this.nope('It came from there. I’m not running a returns desk.'); return;
      case 'cushion human': this.nope('Oh, let’s make them MORE comfortable. Wonderful plan. No.'); return;
      case 'cushion window': case 'cushion post': case 'cushion shelf': this.nope('And watch it slide straight off? Fun, but no. It needs somewhere flat.'); return;
      case 'feather cushions': case 'feather blanket': this.nope('Tickling the furniture. A new low.'); return;
      case 'feather window': this.nope('No refunds.'); return;
      case 'thread human': this.nope('Tied to the human, the blanket goes nowhere. Like the human.'); return;
      case 'thread door': case 'thread post': case 'thread tv': case 'thread cabinet': this.nope('That holds still. I need something that LEAVES.'); return;
      case 'phone tv': case 'remote vacuum': this.nope('Wrong rectangle. They own so many rectangles.'); return;
    }
    this.misses++;
    this.nope([`${ITEMS[item].name}, meet ${(this.spots().find(s => s.id === id) || SPOTTED[id]).name.toLowerCase()}. No? No.`, 'That did nothing. I’ll pretend it was on purpose.', 'Brilliant. Truly. What was I expecting?'][this.misses % 3]);
  }

  // ---------- the show ----------
  enterBox() {
    const f = this.flags, { cat } = this;
    Object.assign(cat, { settled: 'box', settledT: 0, hidden: true, x: SPOT.box, vx: 0 });
    this.think('There is no cat in this room.', 2.4);
    if (!f.crackerOut || f.birdBeen) return;
    f.birdBeen = true;
    const at = { x: 750, y: 260, size: 330 };
    this.scene([
      [2, () => { this.zoom({ who: at, length: 5.4, mood: 'plain', caption: '' }); }],
      [0.7, () => { this.birdIn = true; this.emit('cute'); }],
      [1.3, () => { this.pecking = true; this.emit('munch'); }], [0.8, () => this.emit('munch')], [0.8, () => this.emit('munch')],
      [0.9, () => { this.pecking = false; this.birdIn = false; this.emit('jump'); }],
      [1, () => this.think('It ate the lot. Not so much as a thank-you. But it left something behind.')],
    ]);
  }

  tickle() {
    const f = this.flags;
    if (f.remoteDown) { this.nope('Once was science. Twice is bullying.'); return; }
    f.remoteDown = true; this.lose('feather'); this.think('Kitchy kitchy.');
    this.scene([
      [0.8, () => { this.speak('ah... ahh...', 1.1); this.react('sneeze', 1.9); this.zoom({ who: 'owner', length: 2.2 }); }],
      [1.1, () => { this.speak('CHOO!', 1.2); this.emit('sneeze'); this.owner.task = this.ownerTask(); }],
      [1.2, () => { this.emit('thud'); this.speak('Ugh. Where did the remote go? ...Whatever. It’s on my channel.'); }],
      [0.6, () => this.think('It’s on the floor. By their feet. Eagle-eyed, this one.')],
    ]);
  }

  // Returns 'open', 'close' (counted the innocent photos too) or 'wrong'.
  enterPin(code) {
    if (code !== pin) {
      this.speak('No, Kitty, stop chewing that.');
      this.think(code === naivePin ? 'So close. But two of those photos weren’t my work. I only sign my own.' : 'Beep. Wrong. There’s a note. With instructions. Just a thought.');
      return code === naivePin ? 'close' : 'wrong';
    }
    if (this.flags.tvLocked) return 'open';
    this.flags.tvLocked = true; this.lose('remote');
    this.scene([
      [0.3, () => { this.tvOn = false; this.owner.task = this.ownerTask(); this.emit('caught'); this.zoom({ who: { x: 1806, y: 405, size: 360 }, length: 1.6, caption: 'CHILD LOCK ON' }); }],
      [1.7, () => { this.react('startle', 1.4); this.speak('No! He was about to find the CHEESE!'); this.zoom({ who: 'owner', mood: 'shock', length: 2 }); }],
      [2.1, () => this.afterGoal('What was the PIN? Vases, plants... I’d have to get up to check.')],
    ]);
    return 'open';
  }

  // ---------- the blanket ----------
  driveVacuum(move) {
    if (this.flags.blanketGone) return null;
    const to = slide(this.vacuum, move);
    if (to.x === this.vacuum.x && to.y === this.vacuum.y) return to;
    Object.assign(this.vacuum, to); this.vacuum.moves++;
    if (to.out) this.unravel();
    return to;
  }
  resetVacuum() { this.vacuum = { ...vacuumStart, moves: 0 }; }

  unravel() {
    this.flags.blanketGone = true;
    this.unravelling = 0;
    this.scene([
      [0.4, () => { this.emit('vacuum'); this.think('Go. Be free.'); }],
      [2.6, () => { this.emit('vacuum'); this.speak('...is it getting colder?'); }],
      [2.4, () => { this.unravelling = null; this.vacX = -200; this.react('startle', 1.6); this.speak('My BLANKET! It’s... it’s string!'); this.zoom({ who: 'owner', mood: 'shock', length: 2.2 }); }],
      [2.3, () => this.afterGoal('Mum knitted that. She can never know.')],
    ]);
  }

  // ---------- the tea ----------
  // from: a launch speed for a jump that needs no aiming.
  startLeap(speed) {
    const { cat } = this;
    if (cat.settled) this.stand();
    this.walk = []; this.arrived = null;
    this.leap = { x: cat.x, y: cat.y, from: cat.on, flying: true, bounces: 0, t: 0, trail: [], ...speed };
    Object.assign(cat, { on: null, vx: speed.vx, vy: speed.vy, dir: Math.sign(speed.vx) || cat.dir });
    this.emit('jump');
  }

  aim() {
    const x = LEAP.from[this.cat.on];
    if (this.cat.on === 'shelfB') return;
    if (!x) { this.nope('From down here? I’d need a rocket. Somewhere higher, then I’ll do the sums.'); return; }
    this.goTo({ on: this.cat.on, x, dir: 1 }, () => {
      this.leap = { x: this.cat.x, y: this.cat.y, from: this.cat.on, flying: false, vx: 0, vy: 0 };
      this.emit('aim');
    });
  }
  // Points the jump. Power is capped, however far back the player pulls.
  setAim(vx, vy) {
    if (!this.leap || this.leap.flying) return;
    const size = Math.hypot(vx, vy), k = size > LEAP.max ? LEAP.max / size : 1;
    this.leap.vx = vx * k; this.leap.vy = vy * k;
    if (Math.abs(vx) > 20) this.cat.dir = Math.sign(vx);
  }
  cancelAim() { if (this.leap && !this.leap.flying) { this.leap = null; this.emit('aimed'); } }
  launch() {
    const l = this.leap; if (!l || l.flying) return false;
    if (Math.hypot(l.vx, l.vy) < 120) return false;
    this.startLeap({ vx: l.vx, vy: l.vy });
    return true;
  }

  // One step through the air. Also used to draw the dotted line.
  fly(s, dt) {
    const y0 = s.y, crossed = y => s.vy > 0 && y0 <= y && s.y >= y;
    s.vy = Math.min(s.vy + GRAVITY * dt, 1700); s.x += s.vx * dt; s.y += s.vy * dt;
    if (s.x < 60 || s.x > 2140) { s.x = Math.max(60, Math.min(2140, s.x)); s.vx *= -0.4; }
    const pad = LEAP.cushion;
    if (this.flags.cushionPlaced && s.bounces < 1 && crossed(pad.y) && s.x >= pad.x1 && s.x <= pad.x2) { s.y = pad.y; s.vy *= -LEAP.bounce; s.bounces++; return 'bounce'; }
    // The sofa back is behind the cat on this one, so it flies past.
    for (const id of ['shelfB', 'shelfA', 'sill', 'seat', 'table', 'tvstand', 'floor']) {
      const p = PLATFORMS.find(q => q.id === id);
      if (crossed(p.y) && s.x >= p.x1 && s.x <= p.x2) { s.y = p.y; return id; }
    }
    return null;
  }

  preview() {
    const l = this.leap; if (!l || l.flying || Math.hypot(l.vx, l.vy) < 120) return [];
    const s = { ...l, bounces: 0 }, dots = [];
    for (let t = 0; t < LEAP.preview; t += 1 / 60) { if (this.fly(s, 1 / 60)) break; dots.push({ x: s.x, y: s.y }); }
    return dots;
  }

  updateLeap(dt) {
    const { cat, leap } = this;
    if (!leap.flying) return;
    const hit = this.fly(leap, dt);
    leap.t += dt; leap.trail.push({ x: leap.x, y: leap.y });
    Object.assign(cat, { x: leap.x, y: leap.y, vx: leap.vx, vy: leap.vy });
    if (hit === 'bounce') { this.emit('boing'); return; }
    if (!hit) return;
    this.leap = null; this.lastLeap = leap.trail;
    Object.assign(cat, { on: hit, vx: 0, vy: 0 });
    this.emit('land'); this.emit('aimed');
    if (hit === 'shelfB') {
      this.lastLeap = null; this.animate('smug', 2.4); this.emit('clean');
      this.think(this.flags.phoneDown ? 'Still got it.' : 'Flawless. Ignore any earlier attempts. And there’s the phone.');
      this.zoom({ who: 'cat', length: 1.4 }); return;
    }
    if (leap.trail.length < 40 && Math.abs(leap.vx) < 200) return; // only testing the cushion
    this.animate('splat', 0.9); this.emit('thud');
    const nearHuman = hit === 'seat' && cat.x > 1140 && !this.allDone();
    if (nearHuman) { cat.x = 1125; this.react('startle', 1); this.speak('OOF. No!'); }
    this.think(leap.bounces ? (cat.x < 1250 ? 'So high. So graceful. So wrong. A little further across.' : 'Right over it. Now I’m just showing off. A little less.')
      : hit === 'shelfA' ? 'A shelf. Not THE shelf. But well done, me.'
      : this.flags.cushionPlaced ? 'There’s a cushion RIGHT THERE. I put it there myself. And yet.' : 'Not even close. My legs aren’t springs. If only something were.');
  }

  // Returns true if the shape is right. Either end will do as a start.
  drawPattern(dots) {
    const right = dots === PATTERN || dots === [...PATTERN].reverse().join('');
    if (right) this.flags.phoneOpen = true;
    else this.think('Buzz. Wrong shape. What do they say to me all day? It isn’t “please”.');
    this.emit(right ? 'save' : 'wrong');
    return right;
  }

  call(who) {
    const f = this.flags;
    if (who === 'work') { this.speak('Is that my office voicemail? No, no, hang up!'); this.think('Closed until Monday. Which is what it said. Right there.'); return false; }
    if (who === 'vet') { this.emit('meow'); this.think('NO. Hang up. HANG UP.'); return false; }
    if (who === 'pizza') { this.speak('Hello? No, no pizza. Sorry. Bye.'); this.think('Forty seconds. Who hangs up on PIZZA? I need longer than that.'); return false; }
    f.mumCalled = true; this.lose('phone');
    const { owner } = this;
    this.scene([
      [0.4, () => { this.react('startle', 1); this.speak('Is that... why is my phone ringing Mum?'); }],
      [1.6, () => { owner.task = 'phone'; this.speak('Hi, Mum! No, no, I wasn’t busy.'); this.zoom({ who: 'owner', length: 2.6 }); }],
      [2.8, () => { this.headDir = -1; this.speak('Yes, Mum, the cat cupboard’s locked. Three pictures.', 3.4); }],
      [3.6, () => { this.speak('No, I’m not saying them out loud. The first one’s the thing Kitty screams at through the window.', 5); }],
      [5.1, () => { this.emit('overheard', { clue: 0 }); this.think('Interesting. And they’ve turned away from the tea. For two whole hours. What a pity.'); }],
    ]);
    return true;
  }

  pushMug() {
    const f = this.flags;
    if (!f.mumCalled) {
      this.react('startle', 0.8); this.nope('One eye on the tea, always. You spill a few mugs and they never let it go.', 'No. No, no, no. I saw that.'); return;
    }
    f.teaGone = true; this.mugFall = 0; this.think('Oops.');
    this.scene([
      [0.55, () => { this.mugFall = null; this.emit('crash', { x: 1318 }); this.react('startle', 1.6); this.speak('My TEA! No, not you, Mum.'); this.zoom({ who: 'owner', mood: 'shock', length: 2.4 }); }, 'now'],
      [2.5, () => { this.owner.task = this.ownerTask(); this.afterGoal('Got to go, Mum. Kitty happened.'); }],
    ]);
  }

  // ---------- the end ----------
  afterGoal(line) {
    this.emit('goal');
    if (!this.allDone()) { this.speak(line); return; }
    const { owner } = this;
    this.scene([
      [0, () => { this.react('facepalm', 2.4); this.speak('No tea. No mouse. No blanket.'); this.zoom({ who: 'owner', length: 3.8 }); }],
      [2.5, () => { this.headDir = 1; this.speak('...Fine. FINE. I’m getting up.'); }],
      [1.6, () => { this.headDir = null; this.doorOpen = true; this.sendOwner(122, { hold: true, then: () => { this.doorOpen = false; owner.x = AWAY; this.emit('thud'); } }); }],
      [0.4, () => this.think('It’s happening. It’s HAPPENING.')],
    ]);
  }

  finale() {
    const { cat, owner } = this;
    this.ownerWalk = null; this.doorOpen = false; owner.x = AWAY;
    Object.assign(cat, { settled: 'sun', settledT: 0, x: 1200, vx: 0, dir: 1 });
    this.flop(2); this.think('Warm. Mine. Worth it.');
    this.scene([
      [3.2, () => this.zoom({ who: 'cat', length: 2.6, caption: 'The warm spot. At last.' })],
      [2.8, () => { this.emit('fade'); this.doorOpen = true; Object.assign(owner, { x: 150, dir: 1, sitting: false, task: 'idle' }); this.sendOwner(1010); }],
      [0.1, () => { this.speak('New tea, new blanket, and now I can...'); }],
      [4.4, () => { this.react('baffled', 2); this.speak('...oh, you have GOT to be kidding me.'); this.zoom({ who: 'owner', mood: 'shock', length: 2.6 }, { who: 'cat', length: 1.6, caption: '...zzz.' }, { who: 'owner', length: 2.2 }); }],
      [4.3, () => { this.react('melt', 3); this.speak('...fine. You win. Budge up.'); }],
      [2.6, () => { this.emit('fade'); this.tucked = true; this.doorOpen = false; this.ownerWalk = null; Object.assign(owner, { x: 1020, dir: 1, sitting: true, task: 'idle', react: null }); this.emit('purr'); }],
      [2.4, () => { this.speak('Love you too, you monster.'); this.zoom({ who: { x: 1110, y: 440, size: 430 }, length: 3.6, caption: 'Love you too, you monster.' }); }],
      [3.6, () => { this.flags.won = true; this.phase = 'chapterend'; this.emit('chapterend'); }],
    ]);
  }

  stepFor(goal) {
    const f = this.flags;
    if (this.allDone()) return 'finish';
    if (goal === 'blanket') return !f.sharp ? 'claws' : !f.threadTaken ? 'thread' : !f.threadTied ? 'tie' : 'route';
    if (goal === 'show') return f.remoteTaken ? 'pin' : f.remoteDown ? 'remote' : f.featherTaken ? 'tickle' : f.birdBeen ? 'featherGet' : f.crackerOut ? (f.boxOpen ? 'hide' : 'hideBox') : f.crackerTaken ? 'sill' : 'cracker';
    return f.mumCalled ? 'tip' : f.phoneOpen ? 'call' : f.phoneDown ? 'unlock' : this.cat.on === 'shelfB' ? 'phoneDrop' : f.cushionPlaced ? 'leap' : f.boxOpen ? 'cushionPut' : 'cushionGet';
  }

  // What the camera should watch instead of the cat.
  get follow() { return this.unravelling !== null ? this.vacX : this.ownerWalk ? this.owner.x : this.tucked ? 1110 : null; }

  idleLine() { return this.allDone() ? 'The spot is free. Any day now.' : null; }

  smallTalk() {
    const f = this.flags;
    if (f.mumCalled && !f.teaGone) return ['Yes, Mum.', 'No, Mum.', 'She did WHAT?', 'Mm-hm. Mm-hm. No.', 'I AM eating properly.'];
    return this.tvOn ? ['Shh. He’s near the cheese.', 'So cozy.', 'Behind you, little mouse!', 'No, Kitty. Whatever it is, no.'] : ['Hm. Quiet.', 'No, Kitty. Whatever it is, no.', 'It’s fine. This is fine.'];
  }

  tick(dt) {
    if (this.unravelling !== null) { this.unravelling = Math.min(1, this.unravelling + dt / 4.8); this.vacX = 1590 - 1500 * this.unravelling ** 1.3; }
    if (this.mugFall !== null) this.mugFall += dt;
  }
}

(NK.CHAPTERS ||= []).push({ id: 1, name: 'The Warm Spot', about: 'It’s a cold day, the heating is broken, and the human is sitting on the only warm spot in the house.', Chapter: Chapter1,
  diary: 'Today I removed one tea, one mouse and one blanket from my human. In exchange I received the warm spot, a new blanket, and the human. A productive day.',
  ITEMS, puzzle: { LEAP, PIN_NOTE, PIN_ORDER, ALBUM, PATTERN_NOTE, CONTACTS, VACUUM_MAP, slide, pin } });
}
