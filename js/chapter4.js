// Chapter 4, "Fetching the Sunset". It is Ramadan, and nobody in the house has eaten since before dawn.
// The cat has noticed that the sun always goes down once the lantern is lit, the soup is right and the
// table is laid. So it does all three. The joke is that it thinks this is how sunsets work.
// It never spoils the food or the fast, and the last thing it needs is the one thing it won't share.
// First the tables, then the rules. Nothing here calls the browser.
{
const NK = globalThis.NK ||= {};
const { Story, AWAY, FLOOR, lasting } = NK;

const GOALS = [
  { id: 'lantern', name: 'The lantern', flag: 'lanternLit' },
  { id: 'soup', name: 'The soup', flag: 'soup' },
  { id: 'table', name: 'The table', flag: 'laid' },
];
const LAST = { id: 'sunset', name: 'The sunset', flag: 'given' };

// hit: the tappable area. at: where the cat stands to deal with it.
const SPOTS = [
  { id: 'door', name: 'The kitchen door', hit: [34, 190, 176, 390], at: { on: 'floor', x: 200, dir: -1 } },
  { id: 'bowl', name: 'Food bowl', hit: [84, 585, 150, 70], at: { on: 'floor', x: 215, dir: -1 } },
  { id: 'box', name: 'Cardboard box', hit: [250, 540, 160, 105], at: { on: 'floor', x: 425, dir: -1 } },
  { id: 'portrait', name: 'Portrait of me', hit: [385, 165, 140, 170], at: { on: 'floor', x: 440, dir: 1 } },
  { id: 'plant', name: 'The big plant', hit: [430, 350, 140, 290], at: { on: 'floor', x: 590, dir: -1 } },
  { id: 'rug', name: 'The rolled-up rug', hit: [575, 594, 110, 56], at: { on: 'floor', x: 735, dir: -1 } },
  { id: 'window', name: 'The window', hit: [610, 110, 270, 310], at: { on: 'sill', x: 665, dir: 1 } },
  { id: 'phone', name: 'Her phone', hit: [945, 494, 80, 56], at: { on: 'seat', x: 1065, dir: -1 } },
  { id: 'panel', name: 'The star cupboard', hit: [1032, 100, 126, 126], at: { on: 'shelfA', x: 1095, dir: 1 } },
  { id: 'lantern', name: 'The lantern', hit: [1165, 58, 92, 126], at: { on: 'shelfA', x: 1150, dir: 1 } },
  { id: 'sofa', name: 'Under the sofa', hit: [925, 600, 220, 50], at: { on: 'floor', x: 1010, dir: 1 } },
  { id: 'human', name: 'My human', hit: [1165, 330, 125, 200], at: { on: 'seat', x: 1125, dir: 1 } },
  { id: 'cloth', name: 'The cloth on the floor', hit: [1180, 654, 440, 60], at: { on: 'floor', x: 1150, dir: 1 } },
  { id: 'spoon', name: 'A wooden spoon', hit: [1338, 478, 62, 62], at: { on: 'floor', x: 1320, dir: 1 } },
  { id: 'dates', name: 'A bowl of dates', hit: [1405, 468, 76, 72], at: { on: 'floor', x: 1575, dir: -1 } },
  { id: 'samosas', name: 'A covered plate', hit: [1486, 468, 60, 72], at: { on: 'floor', x: 1575, dir: -1 } },
  { id: 'cook', name: 'The cook', hit: [1545, 250, 100, 330], at: { on: 'floor', x: 1500, dir: 1 } },
  { id: 'pot', name: 'The soup', hit: [1678, 436, 120, 96], at: { on: 'tvstand', x: 1850, dir: -1 } },
  { id: 'tv', name: 'The television', hit: [1650, 300, 312, 132], at: { on: 'floor', x: 1690, dir: 1 } },
  { id: 'cabinet', name: 'The cat cupboard', hit: [1640, 540, 330, 95], at: { on: 'floor', x: 1760, dir: 1 } },
  { id: 'post', name: 'Scratching post', hit: [2050, 420, 110, 220], at: { on: 'floor', x: 2045, dir: 1 } },
];

const PATHS = [
  ['floor', 1090, 'seat', 1100], ['seat', 1100, 'back', 1110], ['back', 940, 'sill', 865], ['sill', 700, 'floor', 700, true],
  ['back', 1090, 'shelfA', 1090], ['floor', 1625, 'tvstand', 1680],
];

const ITEMS = {
  can: { name: 'Emergency can', look: 'Tuna. One of forty. It’s for emergencies. I have never shared a can in my life, and I’m not starting with this one.' },
  woodspoon: { name: 'Wooden spoon', look: 'Long. Good for stirring things, for reaching things, and for being told off with.' },
  cumin: { name: 'Runaway tin', look: 'It says CUMIN. It smells like a very interesting carpet. Somebody in the kitchen wants this.' },
  candle: { name: 'Little candle', look: 'Not a real flame. It flickers, it glows, and it can’t burn my whiskers. It belongs inside something made of coloured glass.' },
  glasses: { name: 'Five tea glasses', look: 'Red, blue, green, gold and purple. The gold one has a chip in it. That was me. They go on the table, wherever the table is today.' },
};

// They changed the code. Three pictures again, but this time it is a riddle.
const LOCK = { code: ['sun', 'moon', 'heart'], note: '“New code. Cat-proof. First it goes down. Then it comes up. And the last one is why we do it.”' };

// The door of the star cupboard: 36 pieces that turn. Each number says which sides its lines reach
// (1 up, 2 right, 4 down, 8 left) when it is the right way round. This is the only way that every line
// meets another and none runs into the frame.
const STARS = {
  size: 6,
  goal: [6, 14, 12, 6, 14, 12, 7, 9, 7, 13, 3, 13, 3, 14, 15, 15, 14, 9, 6, 11, 15, 15, 11, 12, 7, 12, 7, 13, 6, 13, 3, 11, 9, 3, 11, 9],
  start: [2, 1, 3, 1, 3, 2, 3, 1, 2, 1, 2, 1, 1, 2, 0, 0, 3, 3, 3, 1, 0, 0, 1, 2, 2, 3, 1, 3, 1, 1, 1, 2, 2, 3, 1, 1],
};
const turned = (mask, n) => { for (n %= 4; n > 0; n--) mask = mask << 1 & 15 | mask >> 3; return mask; };
const starAt = (turns, i) => turned(STARS.goal[i], turns[i]);
// Are all the lines joined up?
function starsMeet(turns) {
  const n = STARS.size, at = (x, y) => (x < 0 || y < 0 || x >= n || y >= n ? 0 : starAt(turns, y * n + x));
  return turns.every((_, i) => { const x = i % n, y = Math.floor(i / n), m = at(x, y); return !!(m & 1) === !!(at(x, y - 1) & 4) && !!(m & 2) === !!(at(x + 1, y) & 8) && !!(m & 4) === !!(at(x, y + 1) & 1) && !!(m & 8) === !!(at(x - 1, y) & 2); });
}

// The soup. Nobody who is fasting can taste it, so the cat does, and its face says what is wrong with it.
// Every pinch moves the ears, the eyes and the whiskers. All three back in the middle means it is right.
const SOUP = {
  parts: ['ears', 'eyes', 'whiskers'], limit: 3, most: 12, start: [-1, 1, 2],
  tins: { salt: [1, -1, 0], lemon: [-2, 0, -1], cumin: [0, 1, 2], pepper: [1, 0, -2] },
};
const soupMix = (face, tin) => face.map((v, i) => v + SOUP.tins[tin][i]);
// The shortest way to a happy face from here, or null if this bowl is past saving.
function soupRoute(face, left = SOUP.most) {
  const queue = [{ face, way: [] }], seen = new Set([face.join()]);
  for (const { face: f, way } of queue) {
    if (f.every(v => !v)) return way;
    if (way.length >= left) continue;
    for (const tin of Object.keys(SOUP.tins)) { const n = soupMix(f, tin), k = n.join(); if (n.every(v => Math.abs(v) <= SOUP.limit) && !seen.has(k)) { seen.add(k); queue.push({ face: n, way: [...way, tin] }); } }
  }
  return null;
}

// Who sits where, with which glass and how many dates. Places run from the window to the TV.
const TABLE = {
  rows: ['who', 'glass', 'dates'],
  who: { him: 'Him', her: 'Her', grandma: 'Grandma', grandpa: 'Grandpa', auntie: 'Auntie' },
  glass: { red: 'Red', blue: 'Blue', green: 'Green', gold: 'Gold', purple: 'Purple' },
  dates: { 1: '1', 3: '3', 5: '5', 7: '7', 9: '9' },
  answer: { who: ['him', 'grandpa', 'her', 'auntie', 'grandma'], glass: ['red', 'green', 'gold', 'purple', 'blue'], dates: ['5', '1', '3', '7', '9'] },
};
// Everything that has to be heard, read or noticed first. test: does this table agree with it?
const seat = (t, who) => t.who.indexOf(who), dates = (t, who) => +t.dates[seat(t, who)], beside = (a, b) => Math.abs(a - b) === 1;
const CLUES = {
  odd: { where: 'the bowl of dates', text: 'A note in the date bowl: “25 dates, 5 plates. Everyone gets an odd number, and no two the same.”', test: t => new Set(t.dates).size === 5 },
  most: { where: 'my human', text: 'Her: “Grandma gets the most dates. And Grandpa gets the fewest. Doctor’s orders.”', test: t => dates(t, 'grandma') === 9 && dates(t, 'grandpa') === 1 },
  chipped: { where: 'my human', text: 'Her: “I’ll take the chipped glass, and sit right in the middle with it, where nobody will notice.”', test: t => seat(t, 'her') === 2 && t.glass[2] === 'gold' },
  counts: { where: 'my human', text: 'Her: “He’s been cooking all day, so he gets more dates than me. But Auntie gets more than either of us. She counts.”', test: t => dates(t, 'her') < dates(t, 'him') && dates(t, 'him') < dates(t, 'auntie') },
  end: { where: 'the kitchen door', text: 'Him: “Put me at the window end, so I can run for the soup!”', test: t => seat(t, 'him') === 0 },
  green: { where: 'the kitchen door', text: 'Him: “Grandpa has the green glass! He says tea tastes better out of it!”', test: t => t.glass[seat(t, 'grandpa')] === 'green' },
  auntie: { where: 'the phone', text: 'Auntie’s message: “Put me next to Grandma! NOT next to Grandpa, he takes my dates. And please, not the blue glass.”', test: t => beside(seat(t, 'auntie'), seat(t, 'grandma')) && !beside(seat(t, 'auntie'), seat(t, 'grandpa')) && t.glass[seat(t, 'auntie')] !== 'blue' },
  photo: { where: 'the photo in my portrait', text: 'Last year’s photo: Grandma at one end, with her legs stretched out. The red glass next to the green one. Same as every year.', test: t => [0, 4].includes(seat(t, 'grandma')) && beside(t.glass.indexOf('red'), t.glass.indexOf('green')) },
  chip: { where: 'the glasses', text: 'The gold glass is the one with the chip.', test: () => true },
};
const HERS = ['most', 'chipped', 'counts'], HIS = ['end', 'green'];

const HINTS = {
  stars: ['There’s something behind that star door. Every piece of it turns, and every line is looking for another line.', 'No line may run into the frame. So start with a corner, then the edges, then work inwards. The finished star looks the same from every side.', 'All right. I’ve turned every piece around the outside the right way. The middle is up to you.'],
  candle: ['I have a very small light. It should be inside something.', 'Something made of coloured glass, hanging by the shelf.', 'Use the little candle on the lantern.'],
  listen: ['Something’s gone quiet in the kitchen. Too quiet for soup.', 'Somebody’s talking to himself in there.', 'Listen at the kitchen door.'],
  reach: ['He’s lost a tin. It rolled. I know where rolling things go.', 'It’s under the sofa, right at the back. My arm is one paw too short, so I need a longer arm. There’s one on the side table.', 'Take the wooden spoon, and use it under the sofa.'],
  deliver: ['I have his tin. He’s in the kitchen.', 'The kitchen is behind the door.', 'Use the runaway tin on the kitchen door.'],
  taste: ['Each tin always moves my face the same way. Try one pinch of each on a fresh bowl, and write down what my ears, eyes and whiskers do.', 'Lemon is the only thing that brings my ears down. Cumin is the only thing that opens my eyes. Both of them drag my whiskers about, and the rest puts them back.',
    s => { const way = soupRoute(s.flags.face, SOUP.most - s.flags.pinches); return way ? `From how my face is now: a pinch of ${way[0]}. Come back here after that and I’ll have the next one.` : 'This bowl is past saving. Ask for a fresh one, then come back here.'; }],
  code: ['The five good glasses are in my cupboard, and somebody changed the code. There’s a note on the lock. It’s a riddle.', 'What goes down tonight? What comes up after it? And why do people do anything nice at all?', 'Sun, moon, heart.'],
  glasses: ['The cupboard’s open. Look past the tuna.', 'Behind the cans.', 'Take the glasses out of the cat cupboard.'],
  spread: ['I have five glasses, and nowhere to put them. Where’s the table?', 'Tonight, the table is on the floor.', 'Use the tea glasses on the cloth.'],
  ask: [s => `I can’t lay the table until I know who likes what. ${s.missing().length === 1 ? 'There’s one thing' : `There are ${s.missing().length} things`} I haven’t heard yet.`,
    s => `I should try ${[...new Set(s.missing().map(id => CLUES[id].where))][0]}.`, s => `I still have to try: ${[...new Set(s.missing().map(id => CLUES[id].where))].join(', ')}. My human and the cook have more than one thing to say each, so ask again.`],
  lay: ['Start with what can only go in one place. He wants the window end, and somebody wants the middle.', 'He’s at the window end, she’s in the middle, and Grandma likes an end. Auntie wants to be next to Grandma, so there’s only one place left for Grandpa.',
    'From the window: him, Grandpa, her, Auntie, Grandma. Glasses: red, green, gold, purple, blue. Dates: 5, 1, 3, 7, 9.'],
  stuck: ['I’ve done everything that happens before a sunset, and it’s still sitting there. Maybe it’s waiting for something. Look out of the window. Who else is waiting?', 'They always make one plate too many, for whoever turns up. Somebody’s turned up. And I’m carrying something I said I’d never share.', s => `${s.flags.windowOpen ? 'Use' : 'Open the window, then use'} my emergency can on the window.`],
};

class Chapter4 extends Story {
  get id() { return 4; }
  constructor(saved, random) {
    super({ GOALS, STRIKE: false, SPOTS, PATHS, ITEMS, HINTS, WHO: 'her', AGAIN: 'It’s still light. They’re still not eating. I still have work to do.',
      OPENING: 'They got up in the dark and ate a huge breakfast. I was so proud. Since then? Nothing. Not a crumb. All day. They’re waiting for the sunset. ...Fine. I’ll go and get it.' }, saved, random);
  }

  begin() {
    const f = this.flags;
    if (f.given) this.lose('can'); else if (!this.has('can')) this.bag.unshift('can');
    f.stars ??= [...STARS.start]; f.face ??= [...SOUP.start]; f.pinches ??= 0; f.heard ??= [];
    f.table ??= { who: Array(5).fill(null), glass: Array(5).fill(null), dates: Array(5).fill(null) };
    this.clock = 17 * 60 + 40;
    this.tvOn = this.doorOpen = this.feast = this.eating = this.plate = this.strayPlate = false;
    this.watch = null; // where the camera looks during the last scene
    this.stray = f.given ? 'full' : 'waiting'; // the thin cat on the wall outside
    this.sun = this.sunTo(); // 1 is well above the mountains, 0 is gone
    this.voiceT = 0; this.voice = null; // someone talking behind the door
    this.begun = false;
    Object.assign(this.owner, { x: 1222, dir: 1, sitting: true, task: 'idle' });
    this.headDir = null;
    this.walkedIn();
  }
  sunTo() { const f = this.flags; return f.given ? 0 : this.allDone() ? 0.26 : 0.8 - 0.16 * this.goals().filter(g => g.done).length; }
  // Him: in the kitchen, out here with the pot, or on the sofa waiting.
  walkedIn() {
    const f = this.flags;
    if (this.allDone()) { this.join(1000, { sitting: true }); } else if (f.soupOut && !f.soup) this.join(1590, { task: 'cook' }); else this.mate = null;
  }
  restDir() { return null; }

  goals() { const all = super.goals(); return all.every(g => g.done) ? [...all, { ...LAST, done: !!this.setting }] : all; }
  allDone() { return GOALS.every(g => this.flags[g.flag]); }
  heard(id) { return this.flags.heard.includes(id); }
  missing() { return Object.keys(CLUES).filter(id => !this.heard(id)); }
  hear(id) { if (this.heard(id)) return; this.flags.heard.push(id); this.emit('clue', { id }); this.emit('save'); }
  get lock() { return LOCK; }
  // Somebody shouting from the kitchen.
  shout(text) { this.cat.thoughtT = 0; Object.assign(this.owner, { say: '', sayT: 0 }); this.voice = this.named(text); this.voiceT = lasting(text); this.voiceUnread = true; this.newest = this.time; }

  verbs(id) {
    const f = this.flags, look = ['look', 'Sniff it'], waiting = this.allDone();
    const list = {
      door: waiting ? [look] : [look, ['listen', 'Listen'], ['meow', 'Yell at it']],
      bowl: [look, ['eat', 'Eat something']], box: [look, ['enter', 'Get in']], portrait: [look, ['photo', 'Look at the photo']], plant: [look],
      rug: [look, ['lie', 'Lie on it']],
      window: [look, ['push', 'Push the sun']].concat(f.windowOpen ? [] : [['open', 'Open the latch']]),
      phone: [look, ['read', 'Read the message']], panel: f.panelOpen ? [look, ...(f.candleTaken ? [] : [['take', 'Take the candle']])] : [look, ['open', 'Paw at the star']],
      lantern: [look], sofa: [look, ...(f.tinOut ? [] : [['reach', 'Reach under']])],
      human: [look, ['ask', 'Bump her hand'], ['lap', 'Take the lap']],
      cloth: [look, ...(f.glassesOut && !f.laid ? [['open', 'Lay the table']] : [])], spoon: [look, ['take', 'Take it']],
      dates: [look, ['note', 'Read the note']], samosas: [look, ['take', 'Steal one']], cook: [look, ['ask', 'Bump his ankles']],
      pot: [look, ['open', 'Taste it']], tv: [look], post: [look, ['scratch', 'Scratch it']],
      cabinet: f.cupboardOpen ? [look, ...(f.glassesTaken ? [] : [['take', 'Take the glasses']])] : [look, ['open', 'Try the lock']],
    }[id] || [];
    return list.map(([verb, label]) => ({ id: verb, label }));
  }

  spots() {
    const f = this.flags, out = f.soupOut && !f.soup;
    return SPOTS.filter(s => !(s.id === 'spoon' && f.spoonTaken || ['cook', 'pot'].includes(s.id) && !out || s.id === 'phone' && this.allDone()));
  }

  perform(id, verb) {
    const f = this.flags;
    switch (`${id} ${verb}`) {
      case 'door meow': this.emit('meow'); this.think('No answer. Just a lot of stirring. I’ll try not to take it personally.'); break;
      case 'door listen': this.listen(); break;
      case 'bowl eat': this.emit('munch'); this.think('I’ve had breakfast. And second breakfast. And lunch. Eating on my own while nobody else does is... quieter than I like.'); break;
      case 'box enter': Object.assign(this.cat, { settled: 'box', settledT: 0, hidden: true, x: 330, vx: 0 }); this.think('I can still smell the soup from in here.'); break;
      case 'portrait photo': this.think('Last year’s photo, tucked in my frame. Grandma at the end, with her legs stretched out. The red glass next to the green one. Me, under the cloth. Same as every year.'); this.hear('photo'); break;
      case 'rug lie': this.think('Not yet. It has to be flat, and somebody has to need it. Those are the rules.'); break;
      case 'window push': this.animate('caught', 0.6); this.think(this.allDone() ? 'I pushed. It didn’t budge. It’s waiting for something.' : 'I pushed the sun. It moved a tiny bit. Do I have to do EVERYTHING in this house?'); break;
      case 'window open': f.windowOpen = true; this.emit('scratch'); this.emit('save'); this.reply('Mm, fresh air. Now the whole desert can smell the soup.'); this.think('Click. The thin one didn’t even run.'); break;
      case 'phone read': this.think('It’s from Auntie. “Put me next to Grandma! NOT next to Grandpa, he takes my dates. And please, not the blue glass.”'); this.hear('auntie'); break;
      case 'panel open': this.emit('open', { what: 'stars' }); break;
      case 'panel take': f.candleTaken = true; this.gain('candle'); this.think('A little candle that isn’t hot. Clever. It wants to be inside something.'); this.emit('save'); break;
      case 'sofa reach': this.animate('scratch', 1); this.think('Nnngh. My arm is exactly one paw too short. I need a longer arm.'); break;
      case 'human ask': this.askHer(); break;
      case 'human lap': Object.assign(this.cat, { settled: 'lap', settledT: 0, x: this.owner.x + 8, y: 512, vx: 0, dir: 1 }); this.emit('purr'); this.react('melt', 2.2); this.reply('Oh, you’re warm. Stay there until sunset.'); this.later.push([3.2, () => this.think('She’s had nothing all day, and there’s still room for me.')]); break;
      case 'cloth open': this.emit('open', { what: 'table' }); break;
      case 'spoon take': f.spoonTaken = true; this.gain('woodspoon'); this.think('Longer than my arm. Show-off.'); this.emit('save'); break;
      case 'dates note': this.think('“25 dates, 5 plates. Everyone gets an odd number, and no two the same.” So that’s how they do it.'); this.hear('odd'); break;
      case 'samosas take': this.think(['They’ve waited since before dawn. I can wait until... later. I don’t want to talk about it.', 'Still no. I don’t know what’s happening to me.', 'I’m only guarding them. Write that down.'][this.temptations = ((this.temptations ?? -1) + 1) % 3]); break;
      case 'cook ask': this.askHim(); break;
      case 'pot open': this.emit('open', { what: 'soup' }); break;
      case 'cabinet open': this.emit('open', { what: 'cabinet' }); break;
      case 'cabinet take': f.glassesTaken = true; this.gain('glasses'); this.think('Five good glasses, all different. The gold one has a chip in it. That was me.'); this.hear('chip'); break;
      case 'post scratch': this.animate('scratch', 1.2); this.emit('scratch'); this.think('Scritch. That’s for the waiting.'); break;
    }
  }

  describe(id) {
    const f = this.flags, waiting = this.allDone();
    return {
      door: 'The kitchen’s behind it. It smells of chicken, and spices, and somebody losing track of time.',
      bowl: 'Full. It’s always full. Nobody asked ME to wait.', box: 'My box. Everyone else is working tonight. I’m management.',
      portrait: 'Me. And a photo, tucked into the corner of the frame. As if I needed decorating.', plant: 'It gets its water after sunset, too. It just doesn’t make a fuss about it.',
      rug: 'The rug. Rolled up. We understand each other now. The second it’s flat, it’s mine.',
      window: waiting ? 'The sun has sat down on a mountain and it won’t move. And the thin one’s still out there. It’s looking at our table. It’s not even asking.' : `Mountains. A cactus. Sun, much too high. And there’s a cat on my wall. A thin one. Not my problem.${f.windowOpen ? '' : ' The window’s shut.'}`,
      phone: 'It keeps buzzing. Somebody has opinions about tonight. In THIS family? Never.',
      panel: f.panelOpen ? (f.candleTaken ? 'An empty little cupboard with a very beautiful door.' : 'It opened! There’s a little candle in there.') : 'A little cupboard with a star on its door, all in pieces. The pieces turn. Who scrambled them? We may never know.',
      lantern: f.lanternLit ? 'There are stars all over the ceiling. I did that.' : 'Coloured glass, all round. It ought to throw stars on the ceiling. But there’s nobody home in there.',
      sofa: f.tinOut ? 'Only fluff now. My life’s work.' : 'There’s a tin under there. It’s rolled all the way to the back.',
      human: waiting ? 'She keeps not looking at the clock. Very hard.' : 'Nothing since before dawn. Not even water. And she’s still smiling. I’d be screaming.',
      cloth: f.laid ? 'Five places, five glasses, twenty-five dates. I haven’t licked any of it.' : f.glassesOut ? 'Five plates and five glasses. Now somebody has to work out who sits where.' : 'Tonight’s table is on the floor, where a table should be. Five plates on it. No glasses.',
      spoon: 'A long wooden spoon. It’s been in every soup in this house.', dates: 'A bowl of dates. They always start with these. There’s a note stuck in it.',
      samosas: 'Samosas, under a cloth. I can smell every single one. I know their names.',
      cook: 'He’s holding very still, and watching my ears. Finally, some respect.', pot: 'Chicken soup. He can’t taste it. She can’t taste it. I can.',
      tv: 'I switched it on once today. Somebody was baking. I switched it off again. I’m not a monster.',
      cabinet: f.cupboardOpen ? (f.glassesTaken ? 'Thirty-nine cans. I have the other one with me. For emergencies.' : 'Thirty-nine cans of tuna. And behind them, the five good tea glasses.') : 'My cupboard. They’ve changed the code, and left a note on it: “Cat-proof.” How sweet.',
      post: 'It’s had a hard year. I was there for most of it.',
    }[id];
  }

  combine(item, id) {
    const f = this.flags;
    switch (`${item} ${id}`) {
      case 'can window':
        if (!this.allDone()) { this.think('Give it to the thin one? This is MY emergency can. And this isn’t an emergency. ...Stop looking at me like that.'); return; }
        if (!f.windowOpen) { this.think('Tock. The window’s shut. The thin one jumped, and then it came back.'); return; }
        this.give(); return;
      case 'can human': case 'can cook': this.nope('They can’t have it before sunset. Also, it’s mine.', 'Put it away, Kitty. It’s not time yet.'); return;
      case 'can bowl': this.think('I have a full bowl. This can is for somebody who hasn’t. ...I mean for ME, when I haven’t.'); return;
      case 'can cloth': this.think('Put something ON the table? Me? That’s not the direction things go.'); return;
      case 'can cabinet': this.think('It’s safer with me.'); return;
      case 'woodspoon sofa':
        if (f.tinOut) break;
        f.tinOut = true; this.lose('woodspoon'); this.gain('cumin'); this.animate('scratch', 1); this.emit('scratch'); this.think('Hook. Drag. Got it! ...The spoon lives under there now. That’s the price.'); this.emit('save'); return;
      case 'woodspoon pot': this.think('He’s got his own spoon. He’s very proud of it.'); return;
      case 'woodspoon human': this.nope('It would only give her ideas.', 'Is that my good spoon?'); return;
      case 'woodspoon lantern': this.think('Bong. It’s empty. I could have told you that by looking.'); return;
      case 'cumin door': this.deliver(); return;
      case 'cumin human': this.nope('She’s pointing at the kitchen.', 'Oh, he’s been looking everywhere for that!'); return;
      case 'cumin cloth': case 'cumin dates': this.think('Nobody wants that on their dates. I’ve asked myself.'); return;
      case 'candle lantern': this.light(); return;
      case 'candle window': this.think('One very small sun. It’s a start.'); return;
      case 'candle cloth': this.think('Pretty. But then the lantern’s still dark, and I’d have to look at it.'); return;
      case 'glasses cloth':
        f.glassesOut = true; this.lose('glasses'); this.emit('pop'); this.think('Five glasses, and I didn’t push a single one. Now, who sits where?'); this.emit('save'); this.emit('open', { what: 'table' }); return;
      case 'glasses human': case 'glasses cook': this.nope('Not before sunset. They’re very strict with themselves.', 'Careful with those!'); return;
      case 'glasses dates': case 'glasses samosas': this.think('That table’s full. They’re using the floor tonight.'); return;
    }
    this.misses++;
    this.think([`${ITEMS[item].name}, meet ${SPOTS.find(s => s.id === id).name.toLowerCase()}. No? No.`, 'Nothing. I blame the hunger. Theirs, not mine.', 'No. But it passed the time.'][this.misses % 3]);
  }

  blend(a, b) { this.think([a, b].includes('can') ? 'Nothing touches the emergency can.' : 'Those two have nothing to say to each other.'); }

  // ---------- who likes what ----------
  // Both of them have more than one thing to say, and say the next one each time.
  askHer() {
    const n = this.herTurn = ((this.herTurn ?? -1) + 1) % HERS.length;
    this.cat.thoughtT = 0; this.emit('purr'); this.react('blink', 1.6);
    this.reply(['Grandma gets the most dates tonight, Kitty. And Grandpa gets the fewest. Doctor’s orders.', 'I’ll take the chipped glass. I’ll sit right in the middle with it, where nobody will notice.', 'He’s been cooking all day, so he gets more dates than me. But Auntie gets more than either of us. She counts.'][n], 0.3);
    this.hear(HERS[n]);
  }
  askHim() {
    const n = this.hisTurn = ((this.hisTurn ?? -1) + 1) % HIS.length, line = ['Put me at the window end, so I can run for the soup!', 'Grandpa has the green glass! He says tea tastes better out of it!'][n];
    this.cat.thoughtT = 0; if (this.mate) this.answer(line); else this.shout(line);
    this.hear(HIS[n]);
  }
  listen() {
    const f = this.flags;
    if (this.mate) { this.think('He’s out here with me. The kitchen’s having a rest.'); return; }
    if (f.soupOut || f.tinOut && f.wanted && !this.has('cumin')) { this.askHim(); return; }
    // First what he has lost, then the rest, and round again.
    const n = this.ear = ((this.ear ?? -1) + 1) % 3;
    if (n) { this.askHim(); return; }
    f.wanted = true; this.shout('Where’s the cumin? It rolled out of the kitchen and I never saw it again!'); this.emit('save');
    this.later.push([3.2, () => this.think('It rolled. I know where rolling things go.')]);
  }

  // Three times a job gets done, and each of them thinks it was the other.
  finished(hers, his, mine) {
    this.scene([
      [1.8, () => { this.emit('goal'); this.speak(hers); }],
      [3.2, () => { if (this.mate) this.answer(his); else this.shout(his); }],
      [2.6, () => { this.zoom({ who: 'cat', length: 2, caption: mine }); }],
      [2.2, () => { if (this.allDone()) this.gather(); else this.think(['One thing done. And look, the sun moved!', 'Two things. It’s going down! It’s WORKING!'][GOALS.filter(g => this.flags[g.flag]).length - 1]); }],
    ]);
  }

  // ---------- the lantern ----------
  turnStar(i) {
    const f = this.flags; if (f.panelOpen) return true;
    f.stars = f.stars.map((n, k) => (k === i ? (n + 1) % 4 : n));
    if (!starsMeet(f.stars)) return false;
    f.panelOpen = true;
    this.scene([[1, () => { this.emit('pop'); this.think('Click. The star let go. There’s something in here.'); }]]);
    return true;
  }
  resetStars() { if (!this.flags.panelOpen) this.flags.stars = [...STARS.start]; }
  askHint(goal) {
    const step = this.stepFor(goal), was = this.asked[step] || 0, said = super.askHint(goal), n = STARS.size;
    if (step === 'stars' && was === 2) { this.flags.stars = this.flags.stars.map((k, i) => (i % n === 0 || i % n === n - 1 || i < n || i >= n * (n - 1) ? 0 : k)); this.emit('save'); }
    return said;
  }
  light() {
    this.flags.lanternLit = true; this.lose('candle'); this.emit('gleam'); this.think('Oh. OH. There are stars on the ceiling. I made STARS.');
    this.finished('Oh, the lantern! When did you light the lantern?', 'I didn’t! I thought you did!', 'It looked lonely.');
  }

  // ---------- the soup ----------
  deliver() {
    const f = this.flags, { owner } = this;
    f.soupOut = true; this.lose('cumin');
    this.scene([
      [0.4, () => { this.emit('bump'); this.shout('Is that... my CUMIN? Who... Kitty?!'); }],
      [2.6, () => { this.emit('fade'); this.join(1590, { task: 'cook' }); this.watch = 1430; Object.assign(this.cat, { on: 'floor', x: 1440, y: FLOOR, dir: 1, vx: 0 }); this.walk = []; }],
      [1.4, () => { this.answer('It’s nearly done. But is it RIGHT? I won’t know until sunset.'); }],
      [3.8, () => { this.speak('Don’t look at me. I’m fasting too.'); }],
      [2.8, () => { this.mate.dir = -1; this.answer('Then who in this house has eaten today?'); }],
      [3, () => { owner.dir = 1; this.zoom({ who: { x: 1400, y: 430, size: 560 }, length: 2, mood: 'plain', caption: '...' }, { who: 'cat', length: 2.2, caption: 'What? Why is everyone looking at me?' }); }],
      [4.2, () => { this.mate.dir = 1; this.answer('One lick, chef. There’s no onion in it yet.'); }],
      [2.8, () => { this.watch = null; this.think('At last. Somebody has recognised my gift.'); }],
    ]);
  }
  // A pinch from one of the tins. Returns 'right', 'on', 'ruined' (too much of something) or 'full'.
  pinch(tin) {
    const f = this.flags; if (f.soup) return 'right';
    const next = soupMix(f.face, tin);
    f.pinches++;
    if (next.some(v => Math.abs(v) > SOUP.limit)) { this.freshBowl(); return 'ruined'; }
    f.face = next;
    if (next.every(v => !v)) { this.approve(); return 'right'; }
    if (f.pinches >= SOUP.most) { this.freshBowl(); return 'full'; }
    this.emit('save'); return 'on';
  }
  freshBowl() { const f = this.flags; if (f.soup) return; f.face = [...SOUP.start]; f.pinches = 0; this.emit('save'); }
  approve() {
    this.flags.soup = true;
    this.scene([
      [1.2, () => { this.animate('smug', 3); this.emit('purr'); this.answer('LOOK at that face. That’s it! That’s the soup!'); this.zoom({ who: 'cat', length: 2.6, caption: 'Mmmmm.' }); }],
      [3.2, () => { this.emit('goal'); this.speak('You’re trusting the CAT?'); }],
      [2.6, () => { this.answer('The cat’s the only one who’s had lunch.'); }],
      [3, () => { this.emit('fade'); this.mate = null; if (this.allDone()) this.gather(); else this.think(GOALS.filter(g => this.flags[g.flag]).length === 1 ? 'One thing done. And look, the sun moved!' : 'Two things. It’s going down! It’s WORKING!'); }],
    ]);
  }

  // ---------- the table ----------
  // Puts something in a place, or takes it off (what: null). Whatever was there goes back.
  place(row, i, what) { const t = this.flags.table; t[row] = t[row].map((v, k) => (k === i ? what : v === what ? null : v)); this.emit('save'); }
  clearTable() { this.flags.table = { who: Array(5).fill(null), glass: Array(5).fill(null), dates: Array(5).fill(null) }; this.emit('save'); }
  // Returns 'unfinished', 'wrong' or 'right'. It never says what is wrong.
  serve() {
    const f = this.flags, t = f.table;
    if (TABLE.rows.some(r => t[r].some(v => v === null))) return 'unfinished';
    if (!Object.values(CLUES).every(k => k.test(t))) return 'wrong';
    f.laid = true; this.think('Five places, five glasses, twenty-five dates. I licked nothing.');
    this.finished('You’ve laid the table! It’s perfect! Even Auntie!', 'I haven’t left the kitchen!', 'I was bored.');
    return 'right';
  }

  // ---------- waiting ----------
  gather() {
    const { owner } = this;
    this.scene([
      [0.6, () => { this.speak('Lantern, soup, table... we’re ready. We’re EARLY.'); }],
      [3, () => { this.doorOpen = true; this.join(150); this.watch = 700; this.sendMate(1000, { speed: 330, then: () => { Object.assign(this.mate, { sitting: true, dir: 1 }); } }); }],
      [3, () => { this.doorOpen = false; this.watch = 1110; this.answer('So now we just wait.'); }],
      [2.6, () => { this.speak('Don’t look at the samosas.'); }],
      [2.4, () => { this.answer('I’m not looking at the samosas.'); }],
      [2.8, () => { this.zoom({ who: { x: 745, y: 270, size: 360 }, length: 3, mood: 'plain', caption: '' }); }],
      [3, () => { this.watch = null; owner.dir = 1; this.think('That’s everything! That’s everything that happens before a sunset! So why is it just SITTING there?'); }],
    ]);
  }

  // ---------- the can ----------
  give() {
    const out = { x: 770, y: 290, size: 300 };
    this.flags.given = true; this.begun = true;
    this.scene([
      [0.4, () => { this.think('This is my emergency can. It’s only for emergencies.'); }],
      [3.8, () => { this.zoom({ who: out, length: 2.8, mood: 'plain', caption: '' }); }],
      [2.8, () => { this.think('...Fine.'); }],
      [1.8, () => { this.lose('can'); this.emit('pop'); this.stray = 'eating'; this.zoom({ who: out, length: 5.2, mood: 'plain', caption: 'Don’t look at me. Eat.' }); }],
      [1.6, () => this.emit('munch')], [1.4, () => this.emit('munch')],
      [2.2, () => { this.stray = 'full'; this.animate('slowblink', 1.6); this.zoom({ who: 'cat', length: 2.2, caption: '' }); }],
      [2.6, () => { this.think('Thirty-nine left. It doesn’t feel like fewer. That’s not how counting works.'); }],
      [4.6, () => this.sunset()],
    ]);
  }

  sunset() {
    const { cat, owner } = this, sky = { x: 745, y: 280, size: 370 }, sofa = { x: 1110, y: 420, size: 440 };
    this.begun = true; this.stray = 'full'; this.watch = 745;
    if (!this.mate) this.join(1000, { sitting: true });
    this.scene([
      [0.1, () => { this.setting = true; this.emit('gleam'); this.think('It’s MOVING.'); }],
      [3.6, () => { this.emit('goal'); this.zoom({ who: sky, length: 5, mood: 'plain', caption: 'And from far away, the call to prayer.' }); }],
      // They break the fast with a date, and everything else waits a little longer.
      [5.2, () => { this.watch = 1110; this.clock = 19 * 60 + 1; this.answer('Bismillah.'); }],
      [1.8, () => { this.eating = true; this.zoom({ who: sofa, length: 4.4, mood: 'plain', caption: 'They waited all day long. And they started with one date.' }); }],
      [4.6, () => { this.react('melt', 2.6); this.speak('That is the best date I’ve ever had.'); }],
      [3, () => { this.answer('You say that every day.'); }],
      [2.8, () => { this.emit('fade'); this.eating = false; this.rug = 1; this.watch = 700; Object.assign(owner, { x: 440, dir: 1, sitting: false, react: null }); Object.assign(this.mate, { x: 960, dir: -1, sitting: false }); Object.assign(cat, { on: 'floor', settled: null, x: 880, y: FLOOR, dir: -1, vx: 0 }); this.walk = []; }],
      [1, () => { this.answer('Prayer first. Then soup.'); }],
      [1.8, () => { this.walk = this.route('floor', 700); }],
      [1, () => { this.claimRug(); }],
      [2.2, () => { this.emit('purr'); this.speak('It’s been flat for two seconds.'); }],
      [2.6, () => { this.zoom({ who: 'cat', length: 2, caption: 'Zzz.' }); }],
      [2.2, () => { this.answer('It’s fine. We’ve got more rugs than cats.'); }],
      // Nobody is drawn praying. This time there are two cats being quiet.
      [3.2, () => { this.emit('fade'); owner.x = AWAY; this.mate = null; this.rug = 2; this.watch = 745; }],
      [0.4, () => { this.zoom({ who: sky, length: 4, mood: 'plain', caption: 'The quiet part.' }, { who: sky, length: 4.4, mood: 'plain', caption: 'The thin one was quiet, too. Some things you just know.' }); }],
      [9, () => { this.emit('fade'); this.feast = true; this.rug = 1; this.watch = 1110; Object.assign(owner, { x: 1222, dir: -1, sitting: true }); this.join(1000, { sitting: true }); }],
      [1.2, () => { this.emit('ring'); this.shout('Ramadan Mubarak! Are we late?'); }],
      [2.8, () => { this.speak('Right on time! Come in, come in!'); }],
      [2.8, () => { this.emit('fade'); this.plate = true; Object.assign(cat, { on: 'floor', settled: null, x: 1130, y: FLOOR, dir: 1, vx: 0 }); this.speak('And this plate’s for you, Kitty.'); }],
      [2.8, () => { this.zoom({ who: 'cat', length: 2.6, caption: 'A whole plate. And I didn’t even have to scream.' }); }],
      [3, () => { cat.dir = -1; this.think('...But what about the thin one?'); }],
      [2.8, () => { this.strayPlate = true; this.answer('Already done. We always make one plate too many.'); this.zoom({ who: { x: 1000, y: 385, size: 330 }, length: 2.2 }, { who: { x: 770, y: 290, size: 300 }, length: 2.8, mood: 'plain', caption: '' }); }],
      [5.2, () => { cat.dir = 1; this.speak('You do know the sun sets by itself, don’t you? Every day?'); }],
      [3.8, () => { this.emit('caught'); this.zoom({ who: 'cat', mood: 'shock', length: 2.8, caption: 'EVERY day? I have to do this EVERY DAY?' }); }],
      [3, () => { this.flags.won = true; this.phase = 'chapterend'; this.emit('chapterend'); }],
    ]);
  }

  openCupboard() {
    this.flags.cupboardOpen = true; this.emit('clean'); this.emit('save');
    this.think('Sun, moon, heart. Cat-proof? Please. Now, the glasses are behind my cans.');
  }

  stand() { if (this.cat.settled === 'lap') Object.assign(this.cat, { on: 'seat', y: 545, x: 1110 }); super.stand(); }

  stepFor(goal) {
    const f = this.flags;
    if (this.allDone()) return 'stuck';
    if (goal === 'lantern') return f.panelOpen ? 'candle' : 'stars';
    if (goal === 'soup') return f.soupOut ? 'taste' : f.tinOut ? 'deliver' : f.wanted ? 'reach' : 'listen';
    return !f.cupboardOpen ? 'code' : !f.glassesTaken ? 'glasses' : !f.glassesOut ? 'spread' : this.missing().length ? 'ask' : 'lay';
  }

  get follow() { return this.watch; }
  idleLine() { return this.allDone() ? 'Everything’s ready, except the sun. Typical.' : null; }
  smallTalk() {
    if (this.allDone()) return ['We always make one plate too many. Somebody always turns up.', 'Not long now, Kitty.', 'Is it me, or has that sun stopped?'];
    return ['Not long now, Kitty.', 'I can smell that soup from here.', 'Is that clock going slower?', 'I keep thinking about samosas.'];
  }

  tick(dt) {
    if (this.voice && !(this.shot && this.voiceUnread) && (this.voiceT -= dt) <= 0) this.voice = null;
    const to = this.flags.given ? (!this.setting ? 0.26 : this.feast ? -0.4 : this.rug > 1 ? -0.2 : 0) : this.sunTo();
    this.sun += Math.max(-dt * 0.06, Math.min(dt * 0.06, to - this.sun));
    // Closed halfway through the ending: pick it up from the sunset.
    if (this.flags.given && !this.begun) this.sunset();
  }
}

NK.CHAPTERS.push({ id: 4, name: 'Fetching the Sunset', about: 'It’s Ramadan. Nobody will eat until the sun goes down, so the cat is going to make it.', Chapter: Chapter4, ending: 'Keeper of the Sunset',
  diary: 'Nobody ate all day, so I went and got the sunset. It took one lantern, one soup, one table and one can. I have thirty-nine left. It doesn’t feel like fewer.',
  ITEMS, puzzle: { STARS, starAt, starsMeet, SOUP, soupMix, soupRoute, TABLE, CLUES, LOCK } });
}
