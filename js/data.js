// The house and its jobs as plain data: positions, timings, costs and words.
// Nothing here calls the browser, so another engine can read the same tables.
{
const W = 2200, H = 720, FLOOR = 640;
const GRAVITY = 2200, JUMP = 915, SPEED = 340;
const DAY_START = 7 * 60, DAY_END = 22 * 60, MINUTES_PER_SECOND = 2;
const NIGHT_START = 27 * 60 + 58; // 3:58 AM, counted on from the day before

// One-way platforms: the cat can jump up through them and drop back down.
const PLATFORMS = [
  { id: 'floor', x1: 0, x2: W, y: FLOOR },
  { id: 'seat', x1: 925, x2: 1295, y: 545 },
  { id: 'back', x1: 920, x2: 1300, y: 430 },
  { id: 'shelfA', x1: 1000, x2: 1170, y: 310 },
  { id: 'shelfB', x1: 1250, x2: 1470, y: 200 },
  { id: 'sill', x1: 612, x2: 888, y: 398 },
  { id: 'table', x1: 1345, x2: 1535, y: 535 },
  { id: 'tvstand', x1: 1640, x2: 1970, y: 530 },
];
const SPOT = { bird: 800, bowl: 150, box: 330, plant: 500, window: 740, scratch: 915, sofa: 1215, plate: 1390, glass: 1485, vase: 1410, tv: 1805, post: 2060 };

// kind "hold": keep the button down until the bar fills.
// kind "settle": press once, then stay put.
const ACTS = [
  { id: 'glass', name: 'The Glass Experiment', verb: 'Push the glass', kind: 'hold', time: 2.4, naughty: true, cost: 14, treats: 2,
    hint: 'Jump on the table by the sofa. Push while the human looks away, then be elsewhere when it lands.',
    diary: 'Tested gravity on a glass. Gravity still works.' },
  { id: 'plate', name: 'The Plate Swipe', verb: 'Steal the chicken', kind: 'hold', time: 1.1, naughty: true, cost: 16, treats: 3,
    hint: 'When dinner is on the table, take the chicken while nobody is watching.',
    diary: 'Liberated one piece of chicken from its plate.' },
  { id: 'scratch', name: 'Furniture Inspector', verb: 'Scratch the sofa', kind: 'hold', time: 2.6, naughty: true, cost: 12, treats: 2,
    hint: 'The left arm of the sofa needs an inspection. With claws.',
    diary: 'Inspected the sofa. It failed.' },
  { id: 'plant', name: 'Plant Archaeology', verb: 'Dig up the plant', kind: 'hold', time: 2.6, naughty: true, cost: 12, treats: 2,
    hint: 'There is something buried in the big pot. It is dirt.',
    diary: 'Excavated the plant. Found dirt. Important dirt.' },
  { id: 'vase', name: 'King of the Castle', verb: 'Knock the vase off', kind: 'hold', time: 1.6, naughty: true, cost: 18, treats: 4,
    hint: 'Climb the sofa back, then both shelves. There is a vase up there. For now.',
    diary: 'Reached the summit. A vase was in my seat.' },
  { id: 'tv', name: 'The Television Blocker', verb: 'Block the TV', kind: 'settle', time: 4, treats: 2,
    hint: 'Sit in front of the TV while the human is on the sofa watching it.',
    diary: 'Replaced the television. My ratings were excellent.' },
  { id: 'bowl', name: 'The Empty Bowl Emergency', verb: 'Report empty bowl', kind: 'hold', time: 1.2, treats: 2,
    hint: 'The bowl is only 90% full. Scream at it until the human comes over.',
    diary: 'Survived a famine. The bowl had been 90% full.' },
  { id: 'lap', name: 'Hostage Situation', verb: 'Sit on the lap', kind: 'settle', time: 6, treats: 2,
    hint: 'When the human is sitting, hop on the sofa seat and take the lap. They cannot get up now.',
    diary: 'Took one human hostage. Demands were met with pets.' },
  { id: 'sun', name: 'Sunbeam Hunter', verb: 'Nap in the sunbeam', kind: 'settle', time: 6, treats: 1,
    hint: 'Find the warm patch under the window before the sun goes down at 6 PM.',
    diary: 'Located the warm patch. Absorbed it.' },
  { id: 'bird', name: 'Suspicious Bird Patrol', verb: 'Chatter at the bird', kind: 'hold', time: 2.2, treats: 3,
    hint: 'Hop from the back of the sofa to the windowsill. When the bird shows up, tell it what you think. Ek-ek-ek.',
    diary: 'Threatened a bird through the glass. It knows what it did.' },
  { id: 'box', name: 'Box Acquisition', verb: 'Claim the box', kind: 'settle', time: 3, treats: 1,
    hint: 'If it fits, sit. Nobody can see you in there, either.',
    diary: 'Acquired a box. It is a good box.' },
];

// What the human says after "NO, KITTY!". The nth offence gets the nth line, and the last one repeats.
const SCOLDINGS = {
  glass: ['That was a GLASS.', 'We talked about the glass.', 'I am buying plastic cups.', 'I drink from my hands now.'],
  vase: ['My grandmother’s vase!', 'That was the BACKUP vase.', 'How are you even up there?', 'I don’t own vases any more. That was a jar.'],
  plate: ['That is MY dinner!', 'You have your own food!', 'I turned my head for ONE second.', 'Just... leave me the bone.'],
  scratch: ['Not the sofa!', 'You have a post. It’s RIGHT THERE.', 'I paid extra for that fabric.', 'It’s your sofa now, isn’t it.'],
  plant: ['Leave the plant alone!', 'What is IN there that you want?', 'That plant has done nothing to you.', 'The plant and I are moving out.'],
};

// Ways to lie down, in the order the cat uses them. lands: when the body hits the floor, in seconds.
const FLOPS = [
  { id: 'timber', length: 1, lands: 0.72 },
  { id: 'melt', length: 1.6, lands: 1.2 },
  { id: 'spin', length: 2.2, lands: 1.85 },
];

// What the human manages to say at 4 AM. Each time it happens, the next set.
const WAKEUPS = [
  ['...it’s four...', '...in the MORNING.', 'You HAVE food.'],
  ['...again?', 'I have a MEETING today.', 'It’s 90% FULL.'],
  ['I was having such a nice dream.', 'There was no cat in it.', '...I missed you. Go to bed.'],
  ['...', '......', 'What do you WANT?'],
];

const ROUTINES = ['tv', 'eat', 'window', 'tv', 'phone', 'eat', 'water'];

// Who can be played. A face (an SVG drawing) puts the cat on the title screen to choose.
const CATS = [{ id: 'snax', name: 'Snax' }, { id: 'cuddlez', name: 'Cuddlez' }];
// Where the prayer rug goes when it is rolled out, and where on it the cat sleeps.
const RUG = { x: 695, y: 690, x1: 554, x2: 836, y1: 652, y2: 708 };

Object.assign(globalThis.NK ||= {}, { CATS, RUG, GRAVITY, JUMP, SPEED, DAY_START, DAY_END, MINUTES_PER_SECOND, NIGHT_START, W, H, FLOOR, PLATFORMS, SPOT, ACTS, SCOLDINGS, FLOPS, WAKEUPS, ROUTINES });
}
