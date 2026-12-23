// Chapter 2, "Breakfast at Five". The humans get up before dawn to pray Fajr, and breakfast comes
// straight after. The cat has sat on the alarm clock and broken it, so now it has to wake them itself.
// The joke is always the cat. It never tricks anyone out of their prayer, and it never interrupts one.
// First the tables, then the rules. Nothing here calls the browser.
{
const NK = globalThis.NK ||= {};
const { Story, AWAY, FLOOR } = NK;

const GOALS = [
  { id: 'ears', name: 'Open ears', flag: 'earsOpen' },
  { id: 'light', name: 'A bit of light', flag: 'lit' },
  { id: 'clock', name: 'The right time', flag: 'clockSet' },
  { id: 'bowl', name: 'An empty bowl', flag: 'hid' },
];

// hit: the tappable area. at: where the cat stands to deal with it.
const SPOTS = [
  { id: 'door', name: 'The door', hit: [34, 190, 176, 390], at: { on: 'floor', x: 200, dir: -1 } },
  { id: 'chart', name: 'The morning chart', hit: [238, 184, 124, 156], at: { on: 'floor', x: 300, dir: 1 } },
  { id: 'bowl', name: 'Food bowl', hit: [84, 585, 150, 70], at: { on: 'floor', x: 215, dir: -1 } },
  { id: 'box', name: 'Cardboard box', hit: [250, 540, 160, 105], at: { on: 'floor', x: 425, dir: -1 } },
  { id: 'portrait', name: 'Portrait of me', hit: [385, 165, 140, 170], at: { on: 'floor', x: 440, dir: 1 } },
  { id: 'plant', name: 'The big plant', hit: [430, 350, 140, 290], at: { on: 'floor', x: 590, dir: -1 } },
  { id: 'window', name: 'The window', hit: [610, 110, 270, 310], at: { on: 'sill', x: 665, dir: 1 } },
  { id: 'rug', name: 'A rolled-up rug', hit: [575, 594, 110, 56], at: { on: 'floor', x: 735, dir: -1 } },
  { id: 'beam', name: 'The moonbeam', hit: [700, 600, 240, 60], at: { on: 'floor', x: 705, dir: 1 } },
  { id: 'clock', name: 'The alarm clock', hit: [1068, 236, 104, 76], at: { on: 'shelfA', x: 1040, dir: 1 } },
  { id: 'human', name: 'The sleeping human', hit: [935, 418, 125, 105], at: { on: 'back', x: 1090, dir: -1 } },
  { id: 'lump', name: 'The lump under the blanket', hit: [1070, 470, 180, 80], at: { on: 'back', x: 1150, dir: 1 } },
  { id: 'foot', name: 'One foot', hit: [1262, 448, 84, 100], at: { on: 'back', x: 1235, dir: 1 } },
  { id: 'slippers', name: 'The slippers', hit: [990, 608, 130, 50], at: { on: 'floor', x: 1160, dir: -1 } },
  { id: 'jar', name: 'The jar', hit: [1175, 585, 75, 75], at: { on: 'floor', x: 1160, dir: 1 } },
  { id: 'glasses', name: 'Five glasses of water', hit: [1345, 440, 190, 95], at: { on: 'floor', x: 1575, dir: -1 } },
  { id: 'gym', name: 'The gym bag', hit: [1370, 565, 150, 85], at: { on: 'floor', x: 1325, dir: 1 } },
  { id: 'tv', name: 'The television', hit: [1650, 300, 312, 214], at: { on: 'floor', x: 1690, dir: 1 } },
  { id: 'cabinet', name: 'The locked cupboard', hit: [1640, 535, 310, 95], at: { on: 'floor', x: 1760, dir: 1 } },
  { id: 'warmbox', name: 'The humming box', hit: [1972, 580, 78, 65], at: { on: 'floor', x: 1945, dir: 1 } },
  { id: 'post', name: 'Scratching post', hit: [2055, 420, 110, 220], at: { on: 'floor', x: 2045, dir: 1 } },
];

const PATHS = [
  ['floor', 900, 'back', 950], ['back', 940, 'sill', 865], ['sill', 640, 'floor', 600, true], ['back', 1040, 'shelfA', 1040],
  ['back', 1285, 'table', 1370], ['floor', 1320, 'table', 1370], ['floor', 1625, 'tvstand', 1680],
];

const ITEMS = {
  plug: { name: 'Earplug', look: 'Orange. Squishy. Tastes of ear. Delightful.' },
  sock: { name: 'Warm sock', look: 'Smells strongly of human. VERY strongly. Holds about one breakfast.' },
  kibble: { name: 'Sock of breakfast', look: 'An entire breakfast, in a sock. It has to go where the human will NOT look this morning.' },
  jar: { name: 'Peanut butter', look: 'Cold. Set like concrete. There’s a spoon stuck in it, right up to the neck. A very shiny spoon.' },
  spoon: { name: 'Shiny spoon', look: 'I can see my face in it. Upside down. Still gorgeous.' },
};

// What the human does every morning. The one thing they never do is the place to hide a breakfast.
const CHART = {
  title: 'My Perfect Morning', days: 7,
  rows: [['4:34', 'Up for Fajr', 7], ['5:00', 'Feed Kitty', 7], ['5:02', 'Slippers on', 7], ['5:10', 'Water the plant', 7], ['5:15', 'Look in that box', 6], ['5:30', 'GYM!!!', 0]],
  note: 'Breakfast is AFTER the prayer. Not before. Kitty, this means you.',
};
const PLACES = { gym: { at: 1390 }, slippers: { at: 1130, line: 'Why is my slipper... crunchy?' }, plant: { at: 610, line: 'Who planted... cat food?' }, box: { at: 450, line: 'Why is there breakfast in the box?' } };

// The clock stopped when the cat sat on it. The box by the TV still knows the right time. A paw is
// wide enough to press two buttons at once, never one.
const CLOCK = { start: 60 + 30, goal: 4 * 60 + 30, buttons: [60, -10, 45, -70], presses: 6 };

// Moonlight comes down into column 4 and has to leave through the right side of the bottom row.
// Letter: which mirrors turn together. Slash: which way each starts. ##: furniture. f is the spoon.
const MIRRORS = {
  from: 4, to: 4,
  rows: ['.. .. .. e/ .. a/', '## .. e/ c/ .. ..', '.. f\\ c/ .. b\\ d\\', '## e\\ a\\ d\\ b\\ ..', '.. .. ## a/ .. ..'].map(r => r.split(' ')),
};
const GROUPS = 'abcdef';

// Which wire each bird is on, left to right. 1 is the lowest wire. The shoes are not a bird.
const SONG = [3, 1, 4, 2, 5, 4, 1];
const SHOES = { after: 3, wire: 3 };
const LEVELS = [2, 5, 4, 1, 4]; // how full each glass starts. Less water sings higher.
const noteOf = level => 6 - level;

const HINTS = {
  plug1: ['They can’t hear a thing. I screamed all night and got nothing. Look at the side of that head.', 'Something orange is in the ear. It comes out.', 'Pull the earplug out of the sleeping human’s ear.'],
  foot: ['Humans have two ears. The other one is squashed into the pillow, so they need to roll over. What makes a sleeper roll over?', 'A cold foot would do it. But the feet are tucked in, and only come out when it’s too hot under there. I am an excellent heater.', 'Lie on the lump under the blanket until a foot comes out.'],
  sock: ['One foot, out in the open, in a sock.', 'It would be a shame if that foot got cold.', 'Steal the sock.'],
  plug2: ['They rolled over. There’s a whole new ear.', 'Same trick, other side.', 'Pull the second earplug.'],
  curtains: ['It’s far too dark in here to wake anybody. The curtains are shut.', 'They hang down to where a cat could swing on them.', 'Go to the window and swing on the curtains.'],
  jar: ['The moonbeam bounces off shiny things, but there’s a gap where one is missing. I need something else that shines.', 'The human went to sleep hugging a jar with a spoon in it. If they rolled over, they’d drop it.', 'Steal the sock off their foot, so they roll over and drop the jar. Then pick the jar up.'],
  melt: ['The spoon is stuck in cold peanut butter. Cold things go soft when they’re warm.', 'One thing in this room is always warm and always humming. It’s on the floor by the TV.', 'Use the jar on the humming box.'],
  spoon: ['That should be soft by now.', 'The spoon will slide right out.', 'Pull the spoon out of the jar on the humming box.'],
  place: ['I have something shiny. The moonbeam wants something shiny.', 'There is a gap on the moonbeam’s path.', 'Use the spoon on the moonbeam.'],
  mirrors: ['Mirrors with the same mark turn together, so fixing one may break another. Work backwards from the human’s face.', 'The light arrives along the bottom row, off the red one on it. The spoon and the blue pair both have to turn from where they started.', 'From how they started, turn four sets once each: red, blue, green and the spoon. Leave yellow and purple alone.'],
  clock: ['It says 1:30. That’s when I sat on it, not what time it is. Something else in this room is never wrong. And my paw always lands on two buttons, so what does each PAIR do?', 'The humming box by the TV says 4:30. The pairs do +50, +35 and −25 minutes. From 1:30 that’s 180 minutes, in exactly six presses.', 'Left pair twice, middle pair three times, right pair once.'],
  carry: ['The bowl is 90% full, and nobody fills a full bowl. I can’t eat it. I’m stuffed. It has to go somewhere, in something.', 'Something like a small bag. Something that comes off a foot.', 'Lie on the lump until a foot comes out, take the sock, then use the sock on the food bowl.'],
  scoop: ['This sock is roughly the size of one breakfast.', 'The breakfast is in the bowl.', 'Use the sock on the food bowl.'],
  hide: ['It has to go where the human will not look in the morning. They have a routine. It’s written down.', 'Read the chart on the wall. One of those things has never, ever been ticked.', 'Use the sock of breakfast on the gym bag.'],
  levels: ['The birds on the wires are asleep in the shape of a tune. The glasses can play it. High wire, high note.', 'Five wires, five notes. But two of the glasses sound the same. A thirsty cat could fix that. And shoes don’t sing.', 'Drink from one of the two matching glasses, once. Then play: middle note, lowest, second highest, second lowest, highest, second highest, lowest.'],
};

// Follows the light. Returns the corners it turned at, whether it got there, and whether it fell through the gap.
function trace(turned, spoon) {
  const { rows, from, to } = MIRRORS, points = [[from, -1]];
  let x = from, y = -1, dx = 0, dy = 1;
  for (let i = 0; i < 200; i++) {
    x += dx; y += dy;
    if (y === to && x === rows[0].length && dx === 1) return { points: [...points, [x, y]], hit: true };
    const cell = rows[y]?.[x];
    if (!cell || cell === '##') return { points: [...points, [x - dx * 0.5, y - dy * 0.5]], hit: false };
    if (cell === '..') continue;
    if (cell[0] === 'f' && !spoon) return { points: [...points, [x, y]], hit: false, gap: true };
    points.push([x, y]);
    const back = (cell[1] === '\\') !== turned.includes(cell[0]);
    [dx, dy] = back ? [dy, dx] : [-dy, -dx];
  }
  return { points, hit: false };
}

class Chapter2 extends Story {
  get id() { return 2; }
  constructor(saved, random) {
    super({ GOALS, SPOTS, PATHS, ITEMS, HINTS, WHO: 'him', AGAIN: 'Still dark. Still starving. Still my fault.',
      OPENING: 'Every day they get up in the dark to pray, and then they fill my bowl. But I sat on the alarm clock, and now it’s broken. ...Fine. I’ll wake them up myself.' }, saved, random);
  }

  begin() {
    const f = this.flags;
    f.time ??= CLOCK.start; f.turned ??= ''; f.levels ??= [...LEVELS];
    this.clock = 28 * 60;
    this.patience = 10; // for the bags under the eyes
    this.presses = 0;
    this.night = { stage: 0, awake: false, t: 0, hole: true };
    this.wakeTo = 0; // how far through the waking-up poses the human may go
    this.curtain = f.curtainsOpen ? 1 : 0;
    this.filled = false; // breakfast has been served
    this.tvOn = this.doorOpen = this.dream = false;
    this.watch = null; // where the camera looks during the last scene
    this.dress();
    Object.assign(this.owner, { x: 1000, dir: -1, sitting: true, task: 'asleep' });
    this.headDir = null;
    Object.assign(this.cat, { x: 760, dir: 1 });
  }
  // How the sleeper looks, for drawing.
  dress() {
    const f = this.flags;
    Object.assign(this.night, { rolled: !!f.sockTaken && !f.earsOpen, plug: f.sockTaken ? !f.earsOpen : !f.plugOne, foot: !!f.footOut, bare: !!f.sockTaken, jar: !f.sockTaken, face: !!f.lit });
  }
  restDir() { return null; }
  // Asleep, the words come from the pillow.
  get sayAt() { return !this.night || this.night.awake ? null : { x: 1010, y: 405 }; }
  // Breakfast only counts as gone while the cat has not thought better of where it is.
  goals() { const f = this.flags; return GOALS.map(g => ({ ...g, done: !!f[g.flag] && !(g.id === 'bowl' && f.hid === f.doubted) })); }

  verbs(id) {
    const f = this.flags, look = ['look', 'Sniff it'], back = f.hid === id ? [['back', 'Scoop it back up']] : [];
    const list = {
      door: [look, ['meow', 'Yell at it']], rug: [look, ['lie', 'Lie on it']], chart: [look, ['open', 'Read it']], bowl: [look, ...(f.scooped ? [] : [['eat', 'Eat it all']])],
      box: [look, ...back], plant: [look, ...back], slippers: [look, ...back], gym: [look, ...back], portrait: [look],
      window: f.curtainsOpen ? [look, ['open', 'Study the birds']] : [look, ['swing', 'Swing on the curtains']],
      beam: [look, ['open', 'Follow the light']], clock: f.clockSet ? [look] : [look, ['open', 'Paw at it']],
      human: [look, ['meow', 'Scream'], ...(this.night.plug ? [['plug', 'Pull the earplug']] : [])],
      lump: [look, ['lie', 'Lie on it']], foot: [look, ...(f.sockTaken ? [['bite', 'Bite a toe']] : [['take', 'Steal the sock']])],
      jar: [look, ['take', 'Take it']], glasses: [look, ['open', 'Tap them']], tv: [look], cabinet: [look, ['open', 'Try the lock']],
      warmbox: f.jarWarm && !f.spoonTaken ? [look, ['take', 'Pull the spoon out']] : [look], post: [look, ['scratch', 'Scratch it']],
    }[id] || [];
    return list.map(([verb, label]) => ({ id: verb, label }));
  }

  spots() {
    const f = this.flags;
    return SPOTS.filter(s => !(s.id === 'beam' && !f.curtainsOpen || s.id === 'foot' && !f.footOut || s.id === 'jar' && (!f.sockTaken || f.jarTaken)));
  }

  perform(id, verb) {
    const f = this.flags;
    switch (`${id} ${verb}`) {
      case 'door meow': this.emit('meow'); this.think('The other one’s asleep in there. So they’re BOTH going to miss it. ...This is a lot of pressure for a cat.'); break;
      case 'rug lie': this.think('On THAT? It isn’t even rolled out. I have standards, and it’s a tube.'); break;
      case 'chart open': this.emit('open', { what: 'chart' }); break;
      case 'bowl eat': this.emit('munch'); this.think('One piece. ...I’m full. But nobody must ever find out.'); break;
      case 'window swing':
        f.curtainsOpen = true;
        this.scene([[0.1, () => { this.emit('scratch'); this.think('Wheee—', 1); this.sliding = true; }], [1, () => { this.sliding = false; this.curtain = 1; this.emit('thud'); this.think('The moon! Free light. And there are birds on the wires, fast asleep.'); }, 'now']]); break;
      case 'window open': this.emit('open', { what: 'wires' }); break;
      case 'beam open': this.emit('open', { what: 'mirrors' }); break;
      case 'clock open': this.emit('open', { what: 'clock' }); break;
      case 'glasses open': this.emit('open', { what: 'glasses' }); break;
      case 'cabinet open': this.emit('open', { what: 'cabinet' }); break;
      case 'human meow':
        this.emit('meow'); this.animate('caught', 0.6);
        if (f.earsOpen) { this.reply('mmf... no, Kitty... not time yet...', 0.6); this.think('I’ve screamed at every hour of every night. Nobody gets up for MY voice. Their loss.'); } else this.think('MROOOOW. ...Nothing. All this talent, wasted. There’s something orange in that ear.'); break;
      case 'human plug': this.pullPlug(); break;
      case 'lump lie': this.warmUp(); break;
      case 'foot take': this.stealSock(); break;
      case 'foot bite': this.animate('caught', 0.6); this.reply('mmf... shark...', 0.5); this.think('A dream shark. I’ll take it.'); break;
      case 'jar take': f.jarTaken = true; this.gain('jar'); this.think('Peanut butter, cold and hard as a brick. With a spoon in it, up to the neck. Somebody gave up.'); this.emit('save'); break;
      case 'warmbox take': f.spoonTaken = true; this.gain('spoon'); this.emit('munch'); this.think('Schlup. One very shiny spoon. ...And one lick. For quality.'); this.emit('save'); break;
      case 'post scratch': this.animate('scratch', 1.2); this.emit('scratch'); this.think('Scritch. In the dark, it doesn’t count as obeying.'); break;
      default:
        if (verb === 'back') { delete f.hid; delete f.doubted; this.lose('sock'); this.gain('kibble'); this.think('Breakfast is on the move again. I should charge for this.'); this.emit('save'); }
    }
  }

  describe(id) {
    const f = this.flags;
    const full = f.hid === id ? ' It has my breakfast in it.' : '';
    return {
      door: 'Everyone’s asleep. By now somebody is usually up, and there’s water running, and the light’s on under the door.', chart: '“My Perfect Morning.” It starts before the sun does. Everything they do is on there. Everything they SAY they do.',
      rug: 'Rolled up by the window. They get it out for the quiet part of the morning, then they put it away again. I’ve never seen the appeal.',
      bowl: f.scooped ? 'Empty. Tragic. Perfect.' : '90% full. They’ll look at that and say “you’ve still got some”. Monsters.', box: `My box. The human checks it every morning. In case I’ve moved out, I suppose.${full}`,
      portrait: 'Me, in the dark. The dark has never looked better.', plant: `Leaves. Dirt. It gets a drink every single morning, and it doesn’t even scream for it. Amateur.${full}`,
      window: f.curtainsOpen ? 'Moon. Wires. Birds, all asleep in a row, like notes in a song.' : 'Curtains. Shut. No light gets in. They reach down just far enough for a cat to swing on.',
      beam: f.lit ? 'It goes round the whole room and lands right on that sleepy face. So sorry.' : 'Moonlight, on the floor, where it’s no use to anybody. It bounces off shiny things.',
      clock: f.clockSet ? '4:30. For once in its life, it’s right. The buzzer’s still broken, though.' : 'Big red numbers. 1:30. I sat on it, and it hasn’t moved or buzzed since. So dramatic. They’re counting on that buzzer.',
      human: f.earsOpen ? 'Both ears open. Snoring in B flat. And they complain about MY singing.' : this.night.plug ? 'Fast asleep, with an orange earplug in. I sing at midnight, for free, and THIS is the thanks I get.' : 'One ear is open. The other one is down in the pillow.',
      lump: f.footOut ? 'Warm. Very warm. One foot had to be let out.' : 'Legs, probably. Feet are in there somewhere. They only come out when it gets too hot.',
      foot: f.sockTaken ? 'Five little toes. All cold. Who would do such a thing?' : 'One foot, out for some air. In a very nice sock. For now.', slippers: `The slippers. On their feet by two minutes past five, every day.${full}`,
      jar: 'It rolled out of their arms. They sleep with peanut butter. And they call ME strange.',
      glasses: 'Five glasses. A new one every night, and not one ever goes back. But I’M the animal. Lots of water goes “bong”. A little goes “ting”.',
      gym: `It says “NEW YEAR, NEW ME”. The price tag is still on it. So that’s going well.${full}`, tv: 'The mouse is asleep in there. Even the mouse will be up for breakfast.',
      cabinet: 'The cat cupboard. Still locked. I’ve only checked nine times.', warmbox: f.jarWarm && !f.spoonTaken ? 'The peanut butter has gone soft. The spoon is leaning.' : 'It feeds the TV. Always on, always humming, always warm. It’s got tiny numbers on the front that nobody ever has to set: 4:30. I approve of it.',
      post: 'The post. We don’t talk about the post.',
    }[id];
  }

  combine(item, id) {
    const f = this.flags;
    switch (`${item} ${id}`) {
      case 'sock bowl':
        if (f.scooped) { this.think('Already empty. I did that. Do keep up.'); return; }
        f.scooped = true; this.lose('sock'); this.gain('kibble'); this.emit('munch'); this.think('The whole breakfast fits in the sock. Now it has to disappear.'); this.emit('save'); return;
      case 'kibble bowl': f.scooped = false; this.lose('kibble'); this.gain('sock'); this.emit('munch'); this.think('Back in the bowl. Wonderful progress, everyone.'); this.emit('save'); return;
      case 'kibble gym': case 'kibble slippers': case 'kibble plant': case 'kibble box':
        f.hid = id; this.lose('kibble'); this.gain('sock'); this.emit('munch'); this.emit('goal'); this.think('Hidden. Unless somebody looks in there this morning. Would they?'); this.emit('save'); return;
      case 'kibble human': this.think('Breakfast in bed? For THEM? No. That’s backwards.'); return;
      case 'kibble window': case 'kibble beam': this.think('Feed the birds? They haven’t even sung yet. This isn’t a charity.'); return;
      case 'sock foot': this.think('Give it back? I’ve only just stolen it.'); return;
      case 'plug human': this.think('Put it back IN? Lovely. Let’s undo everything.'); return;
      case 'plug glasses': this.think('Plop. It floats. I got it back out. Nobody saw.'); return;
      case 'jar warmbox': this.meltJar(); return;
      case 'jar beam': case 'jar window': this.think('The jar isn’t shiny. The spoon is. The spoon is stuck.'); return;
      case 'jar human': this.think('They’ll only hug it again.'); return;
      case 'jar post': this.think('I hit it. It didn’t notice. That is some serious peanut butter.'); return;
      case 'jar glasses': this.think('Cold water on cold peanut butter. Now it’s wet AND hard.'); return;
      case 'spoon beam': case 'spoon window':
        if (!f.curtainsOpen) { this.think('Reflect WHAT? It’s pitch dark in here.'); return; }
        f.spoonPlaced = true; this.lose('spoon'); this.emit('gleam'); this.think('Ting. The light goes a bit further now.'); this.emit('save'); this.emit('open', { what: 'mirrors' }); return;
      case 'spoon glasses': this.think('Ting. Ting. TONG. ...Paws are quieter.'); return;
      case 'spoon human': this.think('I looked. They’re asleep upside down, too.'); return;
    }
    this.misses++;
    this.think([`${ITEMS[item].name}, meet ${SPOTS.find(s => s.id === id).name.toLowerCase()}. No? No.`, 'Nothing. At this hour, that’s fair.', 'I’m tired too, you know.'][this.misses % 3]);
  }

  // ---------- ears and feet ----------
  pullPlug() {
    const f = this.flags;
    this.gain('plug'); this.emit('pop');
    if (!f.sockTaken) { f.plugOne = true; this.dress(); this.think('Pop. One ear open. The other one’s down in the pillow. They’d have to roll over.'); this.emit('save'); return; }
    f.earsOpen = true; this.dress(); this.emit('goal'); this.think('Pop. They rolled back over. Both ears, open for business.'); this.emit('save');
  }

  warmUp() {
    const f = this.flags, { cat } = this, first = !f.footOut;
    f.footOut = true;
    Object.assign(cat, { settled: 'bed', settledT: 0, x: 1125, y: 490, dir: -1, vx: 0 });
    this.flop(0); this.speak('oof.', 1.4); this.think('Nine pounds of heating. No need to thank me.');
    this.scene([
      [2.8, () => { this.emit('purr'); this.speak(first ? 'mmf... hot... too hot...' : 'mmf... heavy...'); }],
      [2, () => { this.stand(); Object.assign(cat, { on: 'back', y: 430, x: 1150, dir: 1 }); if (!first) return; this.night.foot = true; this.emit('flump'); }],
      [0.5, () => this.think(first ? 'A foot! It came out for air.' : 'They’re done on this side.')],
    ]);
  }

  stealSock() {
    const f = this.flags;
    f.sockTaken = true; this.gain('sock'); this.emit('scratch'); this.night.bare = true;
    this.think('Tug. Tug. Mine.');
    this.scene([
      [1.4, () => { this.night.stage = 1; this.speak('brrr... cold... who opened the foot...'); }],
      [2.4, () => { this.night.stage = 0; this.dress(); this.emit('flump'); this.emit('thud'); this.think('They rolled over! And something rolled out.'); }],
      [2.2, () => { this.speak('...cat cupboard... don’t tell... second one’s the reason nobody sleeps in this house... zzz...', 5.5); this.zoom({ who: { x: 1000, y: 465, size: 330 }, length: 5 }); }],
      [5.6, () => { this.emit('overheard', { clue: 1 }); this.think('Talking in their sleep. Very useful. Do go on.'); }],
    ]);
  }

  meltJar() {
    const f = this.flags;
    f.jarWarm = true; this.lose('jar'); this.emit('thud'); this.think('Peanut butter, meet the warm box. Hmmmmm.');
    this.scene([[3, () => { this.emit('purr'); this.think('It’s going soft. So am I. It’s so warm down here.'); }]]);
  }

  // ---------- the light ----------
  light() { return trace(this.flags.turned, this.flags.spoonPlaced); }
  turnMirrors(group) {
    const f = this.flags;
    if (f.lit || group === 'f' && !f.spoonPlaced) return this.light();
    f.turned = f.turned.includes(group) ? f.turned.replace(group, '') : f.turned + group;
    const beam = this.light();
    if (beam.hit) {
      f.lit = true; this.dress();
      this.scene([
        [0.9, () => { this.emit('gleam'); this.zoom({ who: { x: 1000, y: 465, size: 330 }, length: 3 }); this.speak('mm... sunny...'); }],
        [2.8, () => { this.emit('goal'); this.think('I have moved the moon. Remember that next time you’re late with dinner.'); }],
      ]);
    } else this.emit('save');
    return beam;
  }
  resetMirrors() { if (!this.flags.lit) this.flags.turned = ''; return this.light(); }

  // ---------- the clock ----------
  // pair: 0, 1 or 2, the left button of the two the paw lands on. Gives the time it reached, and
  // 'set', 'on', or 'reset' if that was one press too many and it has gone back to the start.
  pressClock(pair) {
    const f = this.flags, { buttons, goal, presses, start } = CLOCK;
    if (f.clockSet) return { time: f.time, result: 'set' };
    const time = f.time = (f.time + buttons[pair] + buttons[pair + 1] + 1440) % 1440;
    this.presses++;
    if (time === goal) {
      f.clockSet = true;
      this.scene([[0.6, () => { this.emit('goal'); this.think('Half past four. I’ve mended time. I also broke it, but let’s not dwell on that.'); }]]);
      return { time, result: 'set' };
    }
    if (this.presses < presses) return { time, result: 'on' };
    f.time = start; this.presses = 0; return { time, result: 'reset' };
  }
  resetClock() { if (!this.flags.clockSet) { this.flags.time = CLOCK.start; this.presses = 0; } }

  // ---------- the song ----------
  drink(i) { const l = this.flags.levels; if (l[i] < 2) return false; l[i]--; this.emit('save'); return true; }
  refill() { this.flags.levels = [...LEVELS]; this.emit('save'); }
  // glasses: the ones tapped, in order. Returns true if that was the birds' tune.
  playSong(glasses) {
    const f = this.flags;
    if (glasses.length !== SONG.length || glasses.some((g, i) => noteOf(f.levels[g]) !== SONG[i])) return false;
    this.serenadeAll(); return true;
  }

  // The tune is right. Whatever is not ready yet is what sends the human back to sleep. The bowl is
  // the cat's own condition, so that one it checks before it makes a sound.
  serenadeAll() {
    const f = this.flags, face = { x: 1000, y: 465, size: 330 };
    if (!f.earsOpen) { this.think(f.plugOne ? 'Beautiful. One eyebrow moved. The other ear is still plugged.' : 'Beautiful. And not a twitch. No taste? Or is there something in those ears?'); return; }
    const birds = [0.4, () => { this.zoom({ who: face, length: 6 }); this.speak('mm... birds...'); }];
    const again = text => [2.6, () => { this.night.stage = 0; this.think(text); }];
    if (!f.lit) { this.scene([birds, [2.4, () => { this.night.stage = 1; this.speak('...pitch dark. Must be dreaming...'); }], again('It’s the light. They peeked, and it was as dark as the inside of a cat.')]); return; }
    if (!f.clockSet) { this.scene([birds, [2.4, () => { this.night.stage = 1; this.speak('...half past one? Hours yet. Zzz...'); }], again('It’s the clock. It’s wrong, and they believe it. They’d be so sorry later. It has to be RIGHT.')]); return; }
    if (!f.hid) { this.think('Stop. STOP. If they get up now, they’ll see a full bowl and say “you’ve still got some”. That breakfast has to vanish first.'); return; }
    if (f.hid !== 'gym') { this.imagine(f.hid); return; }
    this.finale();
  }

  wake(x, sitting) {
    Object.assign(this.night, { awake: true, t: 1.5 }); this.wakeTo = 1.5;
    Object.assign(this.owner, { x, dir: 1, sitting, task: 'exhausted', react: null });
  }
  sleep() { Object.assign(this.night, { awake: false, t: 0, stage: 0 }); Object.assign(this.owner, { x: 1000, dir: -1, sitting: true, task: 'asleep' }); this.dress(); }

  // Only the cat's idea of how it would go. Nobody is woken up for nothing.
  imagine(where) {
    this.flags.doubted = where;
    this.scene([
      [0.3, () => this.think('Wait. Before I play it out loud, let me picture how this goes.')],
      [2.8, () => { this.emit('fade'); this.dream = true; this.wake(PLACES[where].at, false); this.emit('munch'); }],
      [1.1, () => { this.zoom({ who: 'owner', length: 3 }); this.speak(PLACES[where].line); }],
      [3, () => { this.speak('Oh, it’s your breakfast, Kitty! Lucky you. Back in the bowl.'); }],
      [3.2, () => { this.emit('fade'); this.dream = false; this.sleep(); }],
      [1, () => this.think('No. They go straight to it, every single morning. I need somewhere they never, ever look.')],
    ]);
  }

  // ---------- the end ----------
  finale() {
    const { cat, owner, night } = this, sill = { x: 745, y: 290, size: 380 };
    const both = (x, y) => { this.watch = 700; Object.assign(owner, { x: y, dir: -1, sitting: false, task: 'idle', react: null }); this.join(x); };
    this.scene([
      [0.4, () => { this.zoom({ who: { x: 1000, y: 465, size: 330 }, length: 6.6 }); this.speak('mm... birds...'); }],
      [2.2, () => { this.speak('...light...'); }], [1.8, () => { this.speak('...half past four...'); }],
      [2.6, () => {
        Object.assign(night, { awake: true, t: 0 }); this.wakeTo = 1.9; Object.assign(owner, { x: 1010, sitting: true, dir: 1, task: 'exhausted' });
        this.emit('woken'); this.speak('FAJR! We nearly slept through Fajr!', 2.2); this.zoom({ who: 'owner', mood: 'shock', length: 2.2 });
      }],
      [2.6, () => { cat.settled = null; this.speak('The alarm never went off. How did the alarm not go off?'); this.zoom({ who: 'owner', length: 2.6 }, { who: 'cat', length: 1.8, caption: 'A mystery.' }); }],
      [4.6, () => { owner.task = 'idle'; this.speak('Habibti! Wake up! It’s nearly dawn!'); this.sendOwner(240, { speed: 330, hold: true }); }],
      [3.4, () => { this.doorOpen = true; }],
      [1, () => { this.emit('fade'); this.doorOpen = false; both(540, 880); Object.assign(cat, { on: 'floor', x: 700, y: FLOOR, dir: -1, vx: 0 }); this.walk = []; }],
      [1.2, () => { this.answer('You woke up by yourself?'); }],
      [2.6, () => { this.speak('No. I think Kitty woke me.'); }],
      [2.8, () => { this.answer('Kitty? On PURPOSE?'); }],
      [1.6, () => { this.zoom({ who: 'cat', length: 2, caption: 'I have no idea what they mean.' }); }],
      [2.6, () => { this.rug = 2; this.emit('flump'); this.speak('Come on. Before the sun beats us to it.'); }],
      // Nobody is drawn praying. The cat waits on the windowsill, and it gets light.
      [3, () => { this.emit('fade'); owner.x = AWAY; this.mate = null; Object.assign(cat, { on: 'sill', x: 745, y: 398, dir: -1 }); this.watch = 745; }],
      [0.4, () => { this.zoom({ who: sill, length: 4, mood: 'plain', caption: 'And now it’s the quiet part.' }, { who: sill, length: 4.6, mood: 'plain', caption: 'I don’t sing in the quiet part. Even I have rules.' }); }],
      [4.4, () => { this.emit('fade'); this.night = null; this.clock = 6 * 60; }, 'now'],
      [4.8, () => { this.emit('fade'); both(530, 930); this.zoom({ who: { x: 695, y: 600, size: 330 }, length: 2.2, mood: 'plain', caption: 'Hang on. What is THAT?' }); }],
      [2.6, () => { this.walk = this.route('floor', 700); this.think('It’s been a tube by the window my whole life. Now it’s flat. And it’s soft. And somebody wants to put it away.'); }],
      [5.6, () => { this.claimRug(); }],
      [2.2, () => { this.emit('purr'); this.sendMate(490); this.answer('I was just about to fold that.'); }],
      [2.8, () => { this.zoom({ who: 'cat', length: 2, caption: 'No.' }); }],
      [2.4, () => { this.speak('Asleep in four seconds. Leave it. We’ll fold the other one.'); }],
      [3.8, () => { this.emit('fade'); this.rug = 1; this.watch = 450; Object.assign(this.mate, { x: 420, dir: -1 }); this.mateWalk = null; Object.assign(owner, { x: 290, dir: -1, task: 'fill' }); this.speak('And the bowl’s empty! You poor thing. No wonder.'); this.emit('munch'); }],
      [3.2, () => { this.filled = true; owner.task = 'idle'; owner.dir = 1; this.emit('munch'); this.speak('Kitty? Breakfast! That’s what you wanted, isn’t it?'); }],
      [3.4, () => { this.zoom({ who: 'cat', length: 2.4, caption: 'mmf... five more minutes...' }); }],
      [2.8, () => { this.react('baffled', 2.2); this.answer('Now who won’t get up?'); this.emit('purr'); }],
      [3, () => { this.speak('Can you smell cat food?'); }],
      [2.4, () => { this.answer('It’s coming from your gym bag.'); }],
      [2.8, () => { this.speak('Oh. Then we’ll never know.'); this.zoom({ who: 'owner', length: 2.6 }); }],
      [3.2, () => { this.flags.won = true; this.phase = 'chapterend'; this.emit('chapterend'); }],
    ]);
  }

  stepFor(goal) {
    const f = this.flags;
    if (this.allDone()) return f.curtainsOpen ? 'levels' : 'curtains';
    if (goal === 'ears') return !f.plugOne && !f.sockTaken ? 'plug1' : !f.footOut ? 'foot' : !f.sockTaken ? 'sock' : 'plug2';
    if (goal === 'light') return !f.curtainsOpen ? 'curtains' : f.spoonPlaced ? 'mirrors' : f.spoonTaken ? 'place' : f.jarWarm ? 'spoon' : f.jarTaken ? 'melt' : 'jar';
    if (goal === 'clock') return 'clock';
    return this.has('kibble') || f.hid ? 'hide' : this.has('sock') ? 'scoop' : 'carry';
  }

  get follow() { return this.watch ?? (this.ownerWalk || this.night.awake && this.owner.x > 0 ? this.owner.x : null); }
  idleLine() { return this.allDone() ? 'Everything’s ready. Now, the birds.' : null; }
  smallTalk() { return ['zzz... no, Kitty...', 'zzz... not on the table...', 'zzz... forty cans...', 'zzz... he’s near the cheese...']; }

  tick(dt) {
    if (this.sliding) { this.curtain = Math.min(1, this.curtain + dt); this.cat.x = 665 + 60 * Math.sin(this.curtain * 9); }
    if (this.night?.awake) this.night.t = Math.min(this.wakeTo, this.night.t + dt);
  }
}

NK.CHAPTERS.push({ id: 2, name: 'Breakfast at Five', about: 'They want to be up before dawn, and breakfast comes straight after. But someone sat on the alarm clock.', Chapter: Chapter2,
  diary: 'Today I moved the moon, mended the time and got everybody up before dawn. They were so grateful, they rolled out a rug for me. I haven’t eaten yet. I’m busy.',
  ITEMS, puzzle: { CHART, CLOCK, MIRRORS, GROUPS, SONG, SHOES, LEVELS, noteOf, trace } });
}
