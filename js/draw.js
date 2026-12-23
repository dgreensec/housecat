// Puts the room together every frame: who is where, what they are doing, the props, and the signs on top.
// The painting itself is done elsewhere: scenery.js (the room), cats.js, couple.js and light.js.
{
const NK = globalThis.NK ||= {};
const { W, H, FLOOR } = NK;
const { path, box, oval, poly, limb, mark, mix, LINE } = NK.brush;

const INK = '#2a1c3d'; // lettering and signs
const C = {
  wood: '#9a6238', woodLight: '#c08650', woodDark: '#6e4430', trim: '#f4ecd8', cream: '#fdeed3', paper: '#fffaf0', pink: '#e8a0a0',
  red: '#d2574f', gold: '#e3a83c', blue: '#4d5f8e', teal: '#3f8f8a', water: '#7cc8e0', violet: '#8b6a9e', leaf: '#4f8a55', metal: '#cfd3dc', dark: '#4b4152', grey: '#b3a9b8', roast: '#c67c3a', glass: '#dceef0',
};
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));

// ---------- the cat ----------
const CAT = .86; // the paintings are a little larger than life
const NAPS = ['belly', 'flat', 'nap', 'sprawl'];
const BELLY = d => [[[-60, -50], [-78 + d, -98]], [[-34, -58], [-34 - d, -108]], [[18, -56], [4, -92 + d]], [[36, -52], [26, -88 - d]]];
// A nap in the sunbeam is a nap on the rug, which lies nearer to us than the wall does.
const rugward = cat => (cat.settled === 'sun' ? 46 * Math.min(1, cat.settledT * 2.5) : cat.settled === 'lap' ? 36 : 0); // and low on a lap, so there's still a face above it

// Whatever is on, in or coming out of the face.
const faceOf = ({ bell, dirt, mouth, chew, blep, chatter, sweat }) => (g, T) => {
  if (dirt) {
    for (const [x, y, r] of [[-3, 15, 7], [-26, 24, 5], [22, 27, 6], [26, -20, 5]]) oval(g, x + T, y, r, r * .75, C.woodDark, 0);
    g.save(); g.translate(-6, -40); g.rotate(-.35); path(g, k => { k.moveTo(0, 0); k.quadraticCurveTo(-15, -14, -4, -30); k.quadraticCurveTo(12, -16, 0, 0); }, C.leaf, 3.5); g.restore();
  }
  if ((chew || mouth) && !NK.hasPictures?.(NK.look.cat)) for (const s of [-1, 1]) oval(g, s * 21 + T, 24 + (chew || 0) * 3, 14, 11, NK.COATS[NK.look.cat].tabby ? '#fbf3e4' : '#4a4459', 3.5); // cheeks full of evidence
  if (mouth && !chew) { limb(g, [[14 + T, 30], [38 + T, 40]], 6, C.cream); oval(g, -8 + T, 34, 24, 13, C.roast, 4, .12); }
  if (chatter) { const j = Math.abs(Math.sin(performance.now() / 28)) * 5; oval(g, T, 27 + j / 2, 8, 3 + j, '#6d2734', 3); for (const s of [-1, 1]) poly(g, [[T + s * 6 - 2, 23], [T + s * 6 + 2, 23], [T + s * 6, 28]], C.paper, 0); }
  if (blep) path(g, k => { k.moveTo(T - 5, 25); k.lineTo(T + 5, 25); k.lineTo(T + 5, 32); k.arc(T, 32, 5, 0, Math.PI); k.closePath(); }, '#e98a8c', 3);
  if (sweat !== null) { g.globalAlpha = 1 - sweat * sweat; path(g, q => { const y = -30 + sweat * 32; q.moveTo(-44, y - 11); q.quadraticCurveTo(-36, y + 2, -44, y + 4); q.quadraticCurveTo(-52, y + 2, -44, y - 11); }, C.water, 3); g.globalAlpha = 1; }
  if (bell) { path(g, k => k.arc(0, 4, 41, .7, Math.PI - .7), null, 11); g.strokeStyle = C.red; g.lineWidth = 5; g.lineCap = 'round'; g.beginPath(); g.arc(0, 4, 41, .74, Math.PI - .74); g.stroke(); oval(g, 0, 50, 10, 10, C.gold, 3.5); oval(g, 0, 53, 2, 2.5, INK, 0); }
};

// shine: draw nothing but the eyes, glowing in this colour.
function drawCat(c, g, t, calm, shine) {
  const { cat, owner } = g;
  const s = cat.settled, moving = Math.abs(cat.vx) > 20 && cat.on, act = g.freeze ? g.freeze.id : cat.anim === 'scratch' ? 'scratch' : g.active;
  if (g.freeze) t = 5.05; // not one whisker moves
  const blink = (t % 3.7) < .13 && act !== 'bird' && cat.anim !== 'chatter';
  let mood = 'calm';
  if (g.face > 0) mood = 'cute';
  else if (cat.carried || g.scold) mood = 'panic';
  else if (g.meowWait > .35 || act === 'bowl') mood = 'meow';
  else if (s === 'sun' || s === 'bed' || s === 'rug') mood = 'sleep';
  else if (s === 'lap' || s === 'box' || s === 'tv') mood = 'smug';
  else if (act && act !== 'bump' || g.leap) mood = 'evil';
  const A = cat.anim, at = cat.animT, idle = cat.idle > 4 && !g.night?.awake ? (cat.idle - 4) % 26 : -1;
  const shifty = act && act !== 'bump' && g.attention.state === 'suspicious';
  if (mood === 'calm' && A === 'smug') mood = 'smug';
  if (A === 'chatter' || act === 'bird') mood = 'chatter';
  if (g.freeze) mood = 'panic';
  if (A === 'slowblink') mood = at > .35 && at < 1.25 ? 'sleep' : 'calm';
  if (A === 'splat') mood = 'panic';
  if (A === 'groom') mood = 'bliss';
  if (A === 'gulp' && g.face <= 0) mood = 'bliss';
  if (A === 'caught') mood = 'panic';
  // Still standing at the scene, with the evidence.
  const crime = g.scold && !moving && cat.on && !s && g.face <= 0 && Math.abs(cat.x - g.scold.x) < 8 ? g.scold : null;
  const toOwner = (Math.sign(owner.x - cat.x) || 1) * cat.dir;
  const blameless = crime && !crime.midAct && A !== 'caught'; // it was like this when I got here
  let gaze = null;
  if (crime && at > .45) { mood = blameless ? 'whistle' : 'guilty'; gaze = blameless ? -toOwner : at < .8 ? 0 : at < 1.5 ? toOwner : at < 1.9 ? -toOwner : 0; }
  const eyed = g.attention.state, walking = moving && !act && !g.scold && !cat.carried && !g.night;
  const slink = walking && eyed === 'suspicious', strut = walking && eyed === 'watching' && g.canSee();
  if (strut && mood === 'calm') { mood = 'whistle'; gaze = -toOwner; }
  if (slink) gaze = Math.sin(t * 9);
  const sulk = A === 'sulk' && !moving && cat.on;
  if (sulk) { mood = 'stink'; gaze = -1; }
  if (A === 'stretch') mood = at < .9 ? 'yawn' : 'bliss';
  if (A === 'biscuits') mood = 'bliss';
  const posing = owner.react === 'photo' && owner.reactT > 1.1 && s === 'sun';
  if (posing) { mood = 'oneeye'; gaze = toOwner; }
  // Something is in that corner. It is not. It might be.
  const haunted = idle > 14 && idle < 19.5;
  if (haunted) { mood = idle > 18.2 ? 'panic' : 'spook'; gaze = Math.sin(idle * 1.3); }
  if (idle > 8 && idle < 9.6) mood = 'yawn'; else if (idle > 1 && idle < 6) mood = 'bliss';
  const chew = A === 'gulp' ? 1 + Math.sin(at * 18) : 0, stuck = crime?.midAct && crime.id === 'scratch';
  const spinning = A === 'flop' && !calm && cat.flop.id === 'spin' && at < cat.flop.lands;

  const swing = calm ? 0 : Math.sin(t * (g.scold || mood === 'chatter' ? 18 : 6)) * 8, wave = calm ? 0 : Math.sin(t * 2.2);
  const o = { pose: 'sit', breath: wave * .008, wag: calm ? 0 : Math.sin(t * 2.3) * .1 + (t % 7 < .7 || g.scold || act ? Math.sin(t * 26) * .16 : 0), tilt: calm ? 0 : Math.sin(t * .9) * .025 };
  c.save(); c.translate(cat.x, cat.y + rugward(cat)); c.scale(cat.dir, 1);
  if (A === 'land') { const q = Math.sin(at / .18 * Math.PI) * .16; c.scale(1 + q, 1 - q); }
  if (haunted && idle > 18.2 && idle < 18.6 && !calm) c.translate(0, -Math.sin((idle - 18.2) / .4 * Math.PI) * 34);
  if (A === 'caught' && !stuck) { // straight up, all fur
    const k = Math.min(1, at / .45); c.translate(calm ? 0 : Math.sin(t * 60) * 2, -Math.sin(k * Math.PI) * 46); c.scale(1.08, 1.05);
  }
  const step = (n, size) => [0, Math.PI, Math.PI, 0].map(q => Math.sin(n + q) * size);

  if (cat.carried) { // the long cat
    Object.assign(o, { pose: 'long', tilt: 0, back: [[[-18, 128], [-22 + swing, 182]], [[18, 128], [16 + swing * .6, 182]]], limbs: [[[-28, 44], [-58, 60 + swing * .4]], [[28, 44], [58, 60 - swing * .4]]] });
  } else if (A === 'flop' && !calm && !spinning) {
    const { id, lands, length } = cat.flop, after = clamp((at - lands) / (length - lands)), k = Math.min(1, at / lands), squash = after ? Math.sin(after * Math.PI) * .26 : 0;
    c.scale(1 + squash, 1 - squash);
    if (after) Object.assign(o, { pose: s === 'bed' ? 'nap' : NAPS[['timber', 'melt', 'spin'].indexOf(id)], tilt: 0 });
    else if (id === 'timber') { // rise, teeter, topple, flump
      const fall = clamp((k - .62) / .38); mood = k < .62 ? 'cute' : 'bliss';
      c.translate(-20 * fall, 0); c.rotate(k < .62 ? Math.sin(k * 19) * .1 : -fall * fall * 1.4);
      Object.assign(o, { pose: 'stand', limbs: [[[-24, -96], [-48, -138 - fall * 12]], [[24, -96], [50, -140 - fall * 8]]] });
    } else { // bones are optional
      const m = k * k * (3 - 2 * k), q = clamp((m - .62) / .38); mood = k < .35 ? 'calm' : 'sleep';
      if (!q) { c.scale(1 + .5 * m, 1 - .72 * m); o.tilt = Math.sin(at * 11) * .06; } else { o.pose = 'flat'; c.scale(.8 + .2 * q, 1.7 - .7 * q); }
    }
    if (o.pose === 'belly') o.limbs = BELLY(0);
  } else if ((s === 'sun' || s === 'bed' || s === 'rug') && !spinning) {
    // The pose they landed in, then a new one every so often.
    const first = Math.max(0, ['timber', 'melt', 'spin'].indexOf(cat.flop?.id)), n = posing ? 0 : Math.floor(cat.settledT / 9), since = cat.settledT % 9;
    if (n && since < .35 && !calm) { const q = Math.sin(since / .35 * Math.PI) * .14; c.scale(1 - q, 1 + q); }
    const dream = !calm && (t % 6) < 1.1 ? Math.sin(t * 30) * 5 : 0;
    Object.assign(o, { pose: s === 'sun' ? NAPS[(first + n) % 4] : 'nap', breath: wave * .02, tilt: wave * .012 });
    if (o.pose === 'belly') o.limbs = BELLY(dream);
  } else if (s === 'lap') { // a loaf, or bread still being made
    o.pose = 'loaf';
    if (A === 'biscuits') { const l = calm ? 0 : Math.max(0, Math.sin(t * 7)) * 13, r = calm ? 9 : Math.max(0, -Math.sin(t * 7)) * 13; Object.assign(o, { limbs: [[[34, -32], [38, -4 - l]], [[62, -30], [72, -4 - r]]], dy: (l + r) * -.25, tilt: (l - r) * .008 }); }
  } else if (sulk) { // the back of a cat, on principle
    const over = at > 1.6 && at < 3.4; Object.assign(o, { pose: 'back', behind: !over, turn: -1, wag: calm ? 0 : Math.sin(t * 8) * .3 });
  } else if (A === 'stretch' && !moving && cat.on) { // front down, rear up, everything creaks
    const k = calm ? 1 : Math.sin(Math.min(1, at / 1.3) * Math.PI); o.pose = 'stretch'; c.scale(1 + .06 * k, 1 + .05 * k);
  } else if (blameless) { o.tilt = -.14; o.ly = -1; } // sitting, admiring the ceiling
  else if (s === 'tv' || g.face > 0 || act === 'bowl' || act === 'bird') { // sitting, upright, blameless
    if (act === 'bird') Object.assign(o, { tilt: -.14, turn: .4, ly: -.6 }); else o.tilt = g.face > 0 ? Math.sin(t * 3) * .12 : 0;
  } else if (A === 'splat' && !moving) { o.pose = 'flat'; o.tilt = .06; } // landed. technically.
  else if (act === 'scratch' || act === 'plant' || stuck) { // up on the hind legs
    const tug = stuck && !calm && (t % .9) < .3 ? Math.sin((t % .9) / .3 * Math.PI) * 9 : 0, rake = stuck ? 0 : Math.sin(t * 22) * 13; // the claws are in there for good
    c.translate(-tug, 0); c.rotate(.12); Object.assign(o, { pose: 'stand', turn: .4, limbs: [[[18, -96], [62 + tug, -98 + rake]], [[22, -82], [64 + tug, -76 - rake]]] });
  } else if (g.leap && !g.leap.flying && cat.on) { o.pose = 'crouch'; o.wag = calm ? 0 : Math.sin(t * 21) * .3; c.translate(calm ? 0 : Math.sin(t * 21) * 1.6, 0); } // the wiggle means business
  else if (!moving && !spinning && cat.on && !crime && !act && A !== 'caught' && (idle >= 0 || A === 'groom' || cat.idle > .5 || !g.scold && A !== 'land')) { // nothing to do, so wash
    if (A === 'groom' || idle > 1 && idle < 6) { const lick = Math.sin(t * (A === 'groom' ? 20 : 9)) * 5; Object.assign(o, { limbs: [[[34, -52], [24, -88 + lick]]], tilt: .08 + lick * .012, dy: lick * .4 }); }
    else if (idle > 8 && idle < 9.6) o.tilt = -.16;
  } else {
    if (spinning) { // round and round first
      if (at < 1.35) { const q = Math.cos(at / 1.35 * Math.PI * 4); c.scale(Math.sign(q || 1) * Math.max(.2, Math.abs(q)), 1); }
      else { const k = (at - 1.35) / .5; c.translate(0, -Math.sin(k * Math.PI) * 26); c.scale(1 + k * .1, 1 - k * .3); }
      mood = at < 1.35 ? 'calm' : 'bliss';
    }
    if (slink) c.scale(1.08, .8);
    const air = !cat.on, up = cat.vy < 0, go = moving || spinning && at < 1.35, bob = go ? Math.abs(Math.sin(t * 19)) * 4 : 0;
    if (air) { c.translate(0, -50); c.rotate(up ? -.32 : .2); c.translate(0, 40); }
    Object.assign(o, { pose: 'walk', legs: air ? [.75, -.7, .85, -.8] : go ? step(t * 19, .46) : undefined, dy: -bob, puffed: A === 'caught', tilt: air ? (up ? .18 : -.12) : strut ? -.14 : o.tilt, wag: air ? .3 : o.wag });
    c.translate(0, -bob);
    if (crime?.midAct && ['glass', 'vase'].includes(crime.id)) { // the paw goes back very, very slowly
      const r = 40 * (1 - clamp((at - 1) / 1.6)); Object.assign(o, { legs: [.2, -.1, -.2, null], limbs: [[[24, -58], [36 + r, -44 + (40 - r) * .8]]] });
    } else if (['glass', 'vase', 'plate', 'bump'].includes(act)) { const reach = Math.sin(t * 9) * 12; Object.assign(o, { legs: [.2, -.1, -.2, null], limbs: [[[24, -58], [74 + reach, -46]]] }); }
  }
  c.scale(CAT, CAT);
  NK.cat(c, NK.look.cat, { ...o, mood, blink, shine, cheeks: chew || (cat.mouth ? .01 : 0), lx: gaze ?? (shifty ? Math.sin(t * 9) : .25), over: faceOf({ bell: g.bell, dirt: cat.dirty, mouth: cat.mouth, chew, blep: idle > 6 && idle < 8 || idle > 9.6 && idle < 14, chatter: mood === 'chatter', sweat: mood === 'guilty' ? (calm ? .3 : t * .6 % 1) : null }) });
  c.restore();
}
// If it fits, it sits. Watched, it sinks until only the eyes are left.
function drawCatPeek(c, g, t, calm, shine) {
  const low = g.attention.state === 'away' || g.face > 0 ? 0 : 1, mood = g.face > 0 ? 'cute' : g.scold ? 'panic' : low ? 'spook' : 'smug';
  const { edge = 582, sides = [150, 510] } = NK.picture('boxFront'); // the near side of the box, and how wide it is inside
  c.save(); c.beginPath(); c.rect(sides[0], 300, sides[1] - sides[0], edge - 282); c.clip(); c.translate(312, edge + 36 + low * 34); c.scale(.8, .8);
  NK.cat(c, NK.look.cat, { pose: 'loaf', mood, blink: (t % 3.7) < .13, turn: 0, lx: low && !calm ? Math.sin(t * 1.4) : 0, breath: calm ? 0 : Math.sin(t * 2) * .01, shine }); c.restore();
}

// ---------- the human ----------
const REST = [[[-62, -42], [-54, -4]], [[66, -40], [63, -2]]]; // standing. Sitting, each pose has its own.
// How they sit: both feet down when something is on their lap, a leg tucked up for the television, legs crossed with the phone,
// and lying back when there is nothing to do but wait. Then which way they turn, if it isn't the way they came.
function sitting(g, o) {
  const f = g.flags || {}, main = o === g.owner, alone = !g.mate?.sitting, busy = o.react || main && g.scold, right = o.x > 1150;
  if (g.id === 4) return main ? [alone && !busy ? 'lounge' : alone ? 'lap' : 'tucked', -1] : ['crossed', 1];
  if (o.task === 'exhausted' || main && g.lapped() || g.id === 1 && (!f.blanketGone || g.tucked) || f.gifted && !f.fed) return ['lap', o.task === 'phone' ? -1 : 0];
  return o.task === 'phone' ? ['crossed', right ? -1 : 1] : [o.task === 'guard' ? 'crossed' : 'tucked', 0];
}
const seat = o => (o.sitting ? 545 : FLOOR + 6 - 150); // where the hips are

// o: which human, when there are two of them at home.
function drawOwner(c, g, t, calm, o = g.owner) {
  const who = NK.whoIs(g, o), S = NK.COUPLE[who], him = who === 'him', main = o === g.owner, state = main ? g.attention.state : 'away';
  const sit = o.sitting, carry = main && g.cat.carried, angry = main && !!g.scold;
  const lookDir = main && g.headDir ? g.headDir : state === 'away' && !angry ? o.dir : Math.sign(g.cat.x - o.x) || o.dir;
  const [pose, turn] = sit ? sitting(g, o) : [null, 0], face = turn || (angry && !o.walking ? Math.sign(g.cat.x - o.x) || o.dir : o.dir), L = turn && main && !g.headDir && state === 'away' ? 1 : lookDir * face;
  const R = o.react, rt = o.reactT, wrecked = o.task === 'exhausted', groggy = main && g.isGroggy(), tired = wrecked || groggy || main && g.patience < 30;
  const wake = wrecked && g.night ? g.night.t : 0, jolt = wrecked && wake < .7, drag = wrecked && wake > 2.7 && wake < 4.5, deadpan = wrecked && wake >= 4.5;
  const over = clamp((wake - 7.3) / .45), topple = over * over;
  // The first offence is a tragedy, the next two are an outrage, and after that it is Tuesday.
  const gasp = angry && g.scold.times === 0 && g.scold.t < .7, resigned = angry && g.scold.times >= 3, furious = angry && !gasp && !resigned;
  const dozing = o.dozing, nod = calm ? .3 : .3 + Math.sin(t * 1.3) * .06, pull = drag ? Math.sin((wake - 2.7) / 1.8 * Math.PI) : 0, lapped = main && g.lapped();
  const flail = furious && !calm ? Math.sin(t * 16) * 12 : 0, stride = o.walking ? Math.sin(t * 8) : 0, yawn = Math.sin(Math.min(1, rt / 3) * Math.PI);
  let [back, front] = sit ? [] : REST, reach = false, held = null;
  if (o.walking && !carry) { back = [[-56, -52], [-46 - stride * 22, -20]]; front = [[56, -52], [46 - stride * 22, -20]]; }

  if (g.eating) { front = [[78, -62], [44, -100], 'fist']; reach = true; held = q => oval(q, 25, -114, 6.5, 5, '#6b3a2a', 2.5); } // one date
  else if (carry) { back = [[-20, -30], [30, -36]]; front = [[62, -62], [66, -38]]; }
  else if (gasp || drag || jolt) { back = [[-76, -62], [-45, -108 + pull * 12]]; front = [[86, -62], [57, -108 + pull * 12]]; reach = true; }
  else if (R === 'yawn') { back = [[-80, -98], [-54, -190]]; front = [[76, -78], [24, -112]]; reach = true; }
  else if (resigned || dozing || topple) { /* arms like wet string */ }
  else if (R === 'photo') { front = [[76, -80], [80, -128]]; held = q => { box(q, 68, -170, 26, 44, 5, '#8ec3b5', 4); oval(q, 86, -160, 4, 4, C.dark, 0); }; reach = true; }
  else if (angry) { back = [[-80, -76], [-74, -138 + flail]]; front = [[82, -76], [94, -142 - flail]]; }
  else if (R === 'startle') { back = [[-74, -60], [-45, -106]]; front = [[84, -60], [57, -106]]; reach = true; }
  else if (R === 'melt') { back = [[-64, -40], [0, -70]]; front = [[68, -40], [24, -72]]; }
  else if (R === 'facepalm') { front = [[72, -92], [18, -150]]; reach = true; }
  else if (R === 'sneeze') { front = [[76, -82], [rt < 1.1 ? 26 : 50, -110]]; reach = true; }
  else if (R === 'baffled') { front = [[82, -104], [44, -196 + (calm ? 0 : Math.sin(t * 14) * 4)]]; reach = true; }
  else if (wrecked) { back = [[-60, -34], [-8, -8]]; front = [[66, -36], [50, -6]]; } // elbows on knees
  else if (lapped) front = [[70, -46], [30 + (calm ? 0 : Math.sin(t * 4) * 16), -70]];
  else if (groggy && sit && o.task === 'tv') { // tea, held like a rope
    back = [[-52, -32], [12, -40]]; front = [[66, -36], [46, -44], 'fist']; held = q => { teaGlass(q, 28, -32); if (!calm) for (const x of [22, 34]) path(q, k => { const w = Math.sin(t * 3 + x) * 4; k.moveTo(x, -72); k.quadraticCurveTo(x + 6 + w, -80, x + w, -88); }, null, 2.5); };
  }
  else if (o.task === 'phone') { back = [[-52, -32], [6, -50], 'fist']; front = [[66, -36], [40, -52], 'fist']; reach = true; held = q => { q.save(); q.translate(23, -70); q.rotate(.06); box(q, -14, -25, 28, 48, 6, '#8ec3b5', 4); box(q, -10, -21, 11, 15, 4, '#5f9488', 0); oval(q, -4.5, -17, 2.6, 2.6, C.dark, 0); oval(q, -4.5, -10.5, 2.6, 2.6, C.dark, 0); q.restore(); }; } // both thumbs on it
  else if (o.task === 'eat') { // a bowl in one hand, the spoon in the other
    const lift = calm ? 10 : Math.max(0, Math.sin(t * 1.7)) * 46; back = [[-54, -30], [4, -30]]; front = [[74, -48], [54, -48 - lift]]; reach = lift > 30;
    held = q => { path(q, k => { k.moveTo(56, -50 - lift); k.lineTo(34, -62 - lift); }, null, 5); oval(q, 32, -63 - lift, 6, 4.5, C.grey, 2.5); path(q, k => { k.moveTo(0, -50); k.quadraticCurveTo(26, -62, 50, -50); k.closePath(); }, '#fff3d6', 3); path(q, k => { k.moveTo(-4, -50); k.lineTo(54, -50); k.quadraticCurveTo(48, -26, 34, -24); k.lineTo(16, -24); k.quadraticCurveTo(2, -26, -4, -50); k.closePath(); }, C.teal, 4); };
  }
  else if (o.task === 'cook') { const w = calm ? 0 : Math.sin(t * 2.2) * 9; front = [[74, -62], [92 + w * .5, -72]]; held = q => { limb(q, [[90 + w * .5, -86], [112 + w, -18]], 6, C.woodLight); }; } // stirring
  else if (o.task === 'guard') { front = [[72, -44], [90, -78], 'fist']; held = q => { q.save(); q.translate(92, -94); q.scale(g.flags?.turned ? -1 : 1, 1); NK.sprayBottle(q); q.restore(); }; } // one finger on the trigger
  else if (o.task === 'tv') { front = [[68, -38], [62, -52], 'fist']; held = q => { q.save(); q.translate(80, -64); q.rotate(-.3); box(q, -26, -8, 56, 15, 5, '#4a4654', 3.5); oval(q, 23, 0, 3.4, 3.4, '#ff6b5e', 0); for (const x of [2, 9, 16]) for (const y of [-3, 3]) oval(q, x, y, 1.9, 1.9, C.paper, 0); q.restore(); }; }
  else if (o.task === 'sweep') { const w = calm ? 0 : Math.sin(t * 7) * 22; back = [[-14, -26], [52, -44]]; front = [[72, -70], [58, -88]]; held = q => { limb(q, [[54, -130], [70 + w, 116]], 6, C.woodLight); poly(q, [[54 + w, 108], [86 + w, 108], [98 + w, 148], [44 + w, 148]], C.gold); }; }
  else if (o.task === 'water') { front = [[70, -50], [66, -34]]; held = q => { poly(q, [[60, -36], [100, -36], [96, 8], [64, 8]], C.teal); path(q, k => { k.moveTo(98, -6); k.lineTo(126, -36); }, null, 7); }; }
  else if (o.task === 'fill') { front = [[68, -44], [60, -16]]; held = q => { box(q, 50, -40, 44, 62, 5, C.gold); oval(q, 72, -10, 12, 9, C.cream, 0); }; }

  const looking = state === 'watching' || angry || R === 'startle', bl = (t % 4.3) < .12 && !R, windup = R === 'sneeze' && rt < 1.1;
  const f = { lx: o.task === 'phone' && sit ? .15 : .6, ly: o.task === 'phone' || o.task === 'eat' || lapped ? .9 : 0, tired: tired && !angry };
  if (gasp || jolt) Object.assign(f, { eyes: 'wide', raise: 7, slant: -4, mouth: 'gasp', lx: 0 });
  else if (drag) Object.assign(f, { eyes: 'drag', k: .4 + pull * .6, raise: 4, slant: -5, mouth: 'yawn' });
  else if (R === 'yawn') Object.assign(f, { eyes: 'shut', raise: 3, mouth: 'yawn', k: yawn });
  else if (dozing || topple) Object.assign(f, { eyes: 'shut', mouth: 'doze', k: calm ? 1 : 1 + Math.sin(t * 1.3) * .8 });
  else if (deadpan || resigned) Object.assign(f, { eyes: 'half', mouth: 'flat', tired: true, ly: 0 });
  else if (R === 'photo') Object.assign(f, { eyes: 'wink', raise: 2, mouth: 'grin' });
  else if (R === 'melt') Object.assign(f, { eyes: 'happy', raise: 2, slant: -2, mouth: 'grin' });
  else if (R === 'facepalm') Object.assign(f, { eyes: 'squeeze', slant: -3, mouth: 'wobble' });
  else if (R === 'sneeze') Object.assign(f, { eyes: 'squeeze', raise: windup ? 4 : 0, slant: -3, mouth: windup ? 'yawn' : 'shout', k: .3 + rt * .4 });
  else if (angry) Object.assign(f, { eyes: 'wide', slant: 7, mouth: 'shout' });
  else if (R === 'startle') Object.assign(f, { eyes: 'wide', raise: 6, slant: -2, mouth: 'gasp' });
  else if (wrecked) Object.assign(f, { eyes: 'one', slant: -3, mouth: 'wobble' });
  else if (R === 'baffled') Object.assign(f, { eyes: 'calm', slant: -4, raise: 2, mouth: 'skew', ly: -1 });
  else {
    const fond = R === 'blink' || lapped || main && g.affection > 65 && state !== 'suspicious';
    Object.assign(f, { eyes: bl || R === 'blink' && rt > .7 && rt < 1.8 ? 'shut' : groggy ? 'half' : 'calm', slant: looking && !fond ? 4 : 0, raise: state === 'suspicious' ? 4 : 0, mouth: g.eating ? 'smile' : fond ? 'smile' : state === 'suspicious' || looking ? 'skew' : him || tired ? 'flat' : 'smile' });
  }
  const tilt = topple ? .1 : dozing ? nod : drag ? -.14 * pull : resigned ? .1 : R === 'yawn' ? -.2 * yawn : R === 'photo' ? .1 : gasp || jolt || deadpan ? 0 : R === 'sneeze' ? (rt < 1.1 ? -.1 - rt * .22 : .4 - (rt - 1.1) * .4) : R === 'melt' ? (calm ? -.06 : Math.sin(t * 4) * .09 - .06) : R === 'facepalm' ? .14 + (calm ? 0 : Math.sin(t * 5) * .05) : wrecked ? (calm ? .1 : Math.sin(t * 1.1) * .12) : state === 'suspicious' || R === 'baffled' ? .1 : 0;
  const hop = R === 'startle' && rt < .35 && !calm ? Math.sin(rt / .35 * Math.PI) * 22 : 0, slump = (tired ? 4 : 0) + (dozing ? 5 : 0) + (resigned ? 7 : 0);
  // Trying to see round a cat-shaped television.
  const peek = main && g.cat.settled === 'tv' && o.task === 'tv' ? (calm ? .12 : Math.sin(t * 1.9) * .2) : 0;
  c.save(); c.translate(o.x + (pose === 'lounge' ? -28 : 0), seat(o)); c.scale(face, 1);
  NK.person(c, who, {
    sit: pose, step: stride, lift: hop + (o.walking && !calm ? Math.abs(stride) * 4 : 0), bend: topple * 1.25 + peek, breath: calm ? 0 : Math.sin(t * 1.6) * .006, back, front, reach, held,
    face: f, flip: L < 0, tilt: tilt * L, dx: L < 0 ? -4 : 0, dy: slump,
    crown: gasp || jolt || hop ? q => { for (const [x, y] of [[-62, -52], [-36, -82], [4, -94], [44, -82], [68, -50]]) limb(q, [[x, y], [x * 1.32, y * 1.24]], 5, C.cream); } : null, // out of their skin
  });
  if (R === 'sneeze' && !windup && !calm) for (let i = 0; i < 9; i++) { const k = (rt - 1.1) / .8; c.globalAlpha = clamp(1 - k); oval(c, L * (34 + k * (60 + i * 9)), -114 + (i - 4) * k * 13, 4, 4, C.paper, 2.5); c.globalAlpha = 1; }
  c.restore();
}
const teaGlass = (c, x, y) => { path(c, k => { k.moveTo(x - 13, y - 34); k.lineTo(x + 13, y - 34); k.quadraticCurveTo(x + 8, y - 20, x + 12, y - 6); k.quadraticCurveTo(x + 10, y, x, y); k.quadraticCurveTo(x - 10, y, x - 12, y - 6); k.quadraticCurveTo(x - 8, y - 20, x - 13, y - 34); k.closePath(); }, '#efe4d4', 3.5); path(c, k => { k.moveTo(x - 10, y - 27); k.lineTo(x + 10, y - 27); k.quadraticCurveTo(x + 6, y - 18, x + 9, y - 7); k.quadraticCurveTo(x + 8, y - 3, x, y - 3); k.quadraticCurveTo(x - 8, y - 3, x - 9, y - 7); k.quadraticCurveTo(x - 6, y - 18, x - 10, y - 27); k.closePath(); }, '#a8481f', 0); };

// Asleep on the sofa, under a blanket. Each stage of the serenade digs them in deeper.
function drawSleeper(c, g, t, calm) {
  const n = g.night, { stage } = n, who = NK.whoIs(g, g.owner), S = NK.COUPLE[who], breath = calm ? 0 : Math.sin(t * 1.7) * 5, flat = g.cat.settled === 'bed' ? g.cat.animT - g.cat.flop.lands : -1, oof = flat > 0 && flat < .9, toss = stage && !calm && g.meowWait > .2 ? Math.sin(t * 40) * 3 : 0;
  c.save(); c.translate(toss, oof && !calm ? Math.sin(flat / .9 * Math.PI) * 5 : 0);
  box(c, 928, 502, 128, 44, 20, C.trim); mark(c, 'M940 530 Q990 538 1044 528', '#b9a98c', 2.5, .7);
  if (stage < 2) {
    c.save(); c.translate(1000, 486); c.rotate(-1.12 + (stage ? .12 : 0)); if (!n.rolled) c.scale(-1, 1); // on their side, one ear up
    NK.personHead(c, who, n.rolled ? 'away' : oof ? { eyes: 'wide', raise: 6, mouth: 'gasp', lx: 0 } : flat > .9 ? { eyes: 'shut', mouth: 'smile' } : { eyes: 'shut', slant: stage ? 6 : 0, mouth: stage ? 'wobble' : 'doze', k: 1 + breath * .16 });
    if (n.plug) { const x = n.rolled ? 53 : -50; oval(c, x, 4, 9, 8, '#e98a3c', 4); oval(c, x + 2, 2, 3, 2.5, '#ffc39a', 0); }
    c.restore();
  } else { // the pillow goes on top
    c.save(); c.translate(984, 494); c.rotate(-1.4); NK.personHead(c, who, 'away'); c.restore();
    limb(c, [[1078, 500], [1050, 440], [1012, 452]], who === 'her' ? 25 : 21, who === 'her' ? S.top : S.skin); c.save(); c.translate(996, 474); c.rotate(-.1); box(c, -62, -36, 124, 50, 22, '#efe6d2'); c.restore(); oval(c, 1010, 446, 13, 13, S.skin);
  }
  const cover = k => { k.moveTo(1022, 550); k.quadraticCurveTo(1030, 482 - breath, 1110, 480 - breath); k.quadraticCurveTo(1200, 490, 1262, 484); k.quadraticCurveTo(1304, 490, 1302, 550); k.quadraticCurveTo(1160, 562, 1022, 550); k.closePath(); };
  path(c, cover, '#c98a4e'); c.save(); c.beginPath(); cover(c); c.clip();
  for (let i = 0; i < 6; i++) path(c, k => { const x = 1052 + i * 46; k.moveTo(x, 470); k.quadraticCurveTo(x + 6, 510, x - 6, 560); }, null, 0);
  for (let i = 0; i < 7; i++) { const x = 1044 + i * 42; mark(c, `M${x} ${476 - breath * .6} Q${x + 7} 512 ${x - 4} 556`, i % 2 ? '#f1dcae' : '#8c3f4c', i % 2 ? 5 : 8, .75); } c.restore();
  path(c, k => { k.moveTo(1024, 536); k.quadraticCurveTo(1034, 486 - breath, 1100, 484 - breath); }, null, 3);
  const kick = calm ? 0 : Math.sin(t * (stage ? 9 : 1.2)) * 5;
  if (n.foot === undefined) oval(c, 1300, 512 + kick, 13, 18, S.sock, 4);
  else if (n.foot) { // out for some air
    c.save(); c.translate(1288, 508); c.rotate(-.1 + kick * .012); const sole = n.bare ? S.skin : C.red;
    limb(c, [[-20, 4], [10, 0]], 24, sole); path(c, k => { k.moveTo(2, 12); k.quadraticCurveTo(-2, -44, 18, -48); k.quadraticCurveTo(34, -44, 30, -14); k.quadraticCurveTo(28, 14, 2, 14); k.closePath(); }, sole);
    if (n.bare) for (const [x, y, r] of [[8, -48, 5], [16, -52, 5], [23, -51, 5.5], [31, -46, 7]]) oval(c, x, y, r, r, S.skin, 3.5);
    else { c.fillStyle = C.cream; c.fillRect(7, -32, 20, 6); c.fillRect(6, -18, 22, 6); }
    c.restore();
  }
  c.restore();
}
const snore = (c, t, x, y) => { for (let i = 0; i < 3; i++) { const k = (t * .35 + i / 3) % 1; c.globalAlpha = 1 - k; text(c, 'Z', x + k * 56, y - k * 86, 20 + k * 19, C.paper, '"Lilita One"'); c.globalAlpha = 1; } };

// Held by its middle, front to the right.
NK.sprayBottle = c => {
  path(c, k => { k.moveTo(-13, 34); k.lineTo(13, 34); k.lineTo(13, 2); k.quadraticCurveTo(12, -8, 5, -10); k.lineTo(-5, -10); k.quadraticCurveTo(-12, -8, -13, 2); k.closePath(); }, C.water, 4); box(c, -8, 8, 16, 14, 2, C.paper, 0);
  poly(c, [[-10, -24], [18, -24], [18, -14], [6, -10], [-10, -10]], C.red, 4); poly(c, [[18, -23], [26, -21], [26, -16], [18, -15]], C.paper, 3); path(c, k => { k.moveTo(9, -10); k.quadraticCurveTo(14, -4, 11, 3); }, null, 4);
};
const heart = (c, x, y, r) => path(c, k => { k.moveTo(x, y + r); k.bezierCurveTo(x - r * 2, y - r * .4, x - r * .8, y - r * 1.5, x, y - r * .4); k.bezierCurveTo(x + r * .8, y - r * 1.5, x + r * 2, y - r * .4, x, y + r); }, '#e8607a', 4);

// ---------- things that move about ----------
const sprite = {
  glass(c, x, y, spin = 0) { c.save(); c.translate(x, y - 20); c.rotate(spin); poly(c, [[-13, -22], [13, -22], [10, 20], [-10, 20]], '#dceef0', 4); poly(c, [[-10, -8], [10, -8], [8, 17], [-8, 17]], C.water, 0); mark(c, 'M-8 -16 L-6 12', '#ffffff', 2.5, .7); c.restore(); },
  vase(c, x, y, spin = 0) { c.save(); c.translate(x, y - 32); c.rotate(spin); c.translate(-1430, -168); NK.piece(c, 'vase'); c.restore(); },
};
// A bird, feet at x, y. worry: it has noticed the cat. peck: it has found something better.
NK.bird = (c, x, y, t, { worry, peck, calm }) => {
  c.save(); c.translate(x, y); if (peck && !calm) c.rotate(-Math.max(0, Math.sin(t * 14)) * .5);
  if (worry) for (const s of [-1, 1]) path(c, k => { k.moveTo(-2, -26); k.quadraticCurveTo(s * 8, -44, s * 22, -46 - (calm ? 0 : Math.sin(t * 30) * 9)); k.quadraticCurveTo(s * 16, -30, 4, -20); k.closePath(); }, '#a53f45', 3);
  NK.piece(c, 'robin'); if (worry) { const [ex, ey] = NK.picture('robin').eye || [-18, -40]; oval(c, ex, ey, 5.5, 5.5, C.paper, 3); oval(c, ex, ey, 1.6, 1.6, INK, 0); } c.restore();
};
// Leaves bend, the pot doesn't: the painting is drawn again in thin slices, each pushed a little to the side.
let bent = null;
function plant(c, t, calm, dig) {
  const L = NK.picture('plant'), res = L.cv.width / L.w; if (bent?.canvas.width !== L.cv.width || bent.canvas.height !== L.cv.height) bent = Object.assign(document.createElement('canvas'), { width: L.cv.width, height: L.cv.height }).getContext('2d');
  if (calm) { NK.piece(c, 'plant'); return; }
  const pot = Math.round((556 - L.y) * res), n = L.cv.height; bent.clearRect(0, 0, L.cv.width, n);
  for (let y = 0; y < pot; y += 4) { const k = 1 - y / pot, h = Math.min(4, pot - y); bent.drawImage(L.cv, 0, y, L.cv.width, h, k * k * (Math.sin(t * 1.3 + k) * 6 + (dig ? Math.sin(t * 24) * 8 : 0)) * res, y, L.cv.width, h); }
  bent.drawImage(L.cv, 0, pot, L.cv.width, n - pot, 0, pot, L.cv.width, n - pot); c.drawImage(bent.canvas, L.x, L.y, L.w, L.h);
}
function television(c, on, t, calm) { // the nature programme: today, mice
  if (!on && NK.paintedRoom?.()) return;
  const [x, y, w, h] = NK.paintedRoom?.() ? [1662, 312, 236, 187] : [1672, 322, 218, 172]; c.save(); c.beginPath(); c.roundRect(x, y, w, h, 22); c.clip(); c.fillStyle = on ? '#bcd8cf' : '#3a3246'; c.fillRect(x, y, w, h);
  if (on) {
    c.fillStyle = '#8fae7e'; c.beginPath(); c.ellipse(x + w * .3, y + h, w * .6, h * .42, 0, 0, 7); c.ellipse(x + w * .9, y + h, w * .5, h * .34, 0, 0, 7); c.fill();
    const mx = x + (calm ? w * .5 : (t * 38) % (w + 110) - 55), my = y + h - 34 - (calm ? 0 : Math.abs(Math.sin(t * 8)) * 7);
    path(c, k => { k.moveTo(mx - 24, my + 2); k.quadraticCurveTo(mx - 46, my - 16, mx - 54, my + 6); }, null, 3.5); oval(c, mx, my, 27, 17, '#a59aa8', 4); oval(c, mx + 12, my - 15, 9, 9, C.pink, 4); oval(c, mx + 18, my - 3, 2.6, 2.6, INK, 0);
    c.fillStyle = 'rgba(20,30,90,.1)'; for (let q = y; q < y + h; q += 5) c.fillRect(x, q, w, 2);
  }
  c.fillStyle = `rgba(255,255,255,${on ? .16 : .06})`; c.beginPath(); c.moveTo(x, y); c.lineTo(x + w * .42, y); c.lineTo(x + w * .16, y + h); c.lineTo(x, y + h); c.fill(); c.restore();
}
function mess(c, m) {
  if (m.id === 'plant') { oval(c, m.x, 640, 46, 10, C.woodDark, 4); for (const d of [-60, 58, 72]) oval(c, m.x + d, 640, 5, 4, C.woodDark, 0); return; }
  oval(c, m.x, 644, 44, 7, '#7cc8e0aa', 0); for (const [d, r] of [[-30, 0], [-8, .5], [14, 1], [34, .2]]) { c.save(); c.translate(m.x + d, 636); c.rotate(r); poly(c, [[-9, 6], [0, -11], [9, 6]], m.id === 'vase' ? '#dfeaf0' : '#e9fafd', 3.5); c.restore(); }
}

function text(c, s, x, y, size, fill = INK, font = 'Nunito') { c.font = `800 ${size}px ${font}, sans-serif`; c.fillStyle = fill; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(s, x, y); }

// ---------- words ----------
// Bubbles look for the clearest spot near whoever is talking: off the cat, off everyone's face, off each
// other. They stay put while people read, and slide aside only when something walks underneath.
const placed = new Map(); // who is talking -> where their bubble is
const covers = (a, b) => Math.max(0, Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x)) * Math.max(0, Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y));
function wrap(c, s, size, max) {
  c.font = `800 ${size}px Nunito, sans-serif`; const lines = [''];
  for (const w of s.split(' ')) { const n = (lines.at(-1) + ' ' + w).trim(); if (c.measureText(n).width > max && lines.at(-1)) lines.push(w); else lines[lines.length - 1] = n; }
  return { lines, w: Math.max(...lines.map(l => c.measureText(l).width)) + 34, h: lines.length * size * 1.25 + 20 };
}
// What a bubble must not cover: the cat and every head, and if it can be helped, the rest of them.
function inTheWay(g) {
  const { cat, owner, mate, night } = g, asleep = night && !night.awake, top = cat.y + rugward(cat), low = ['sun', 'bed', 'lap', 'rug', 'box'].includes(cat.settled);
  const list = [low ? { x: cat.x - 95, y: top - 115, w: 190, h: 120, k: 1 } : { x: cat.x - 75, y: top - 180, w: 150, h: 185, k: 1 }];
  const to = g.walk?.findLast?.(leg => leg.x !== undefined); if (to) list.push({ x: to.x - 70, y: (to.hop ? NK.PLATFORMS.find(p => p.id === to.hop).y : cat.on ? cat.y : 640) - 170, w: 140, h: 170, k: .1 });
  if (asleep) list.push({ x: 880, y: 415, w: 360, h: 130, k: 1 });
  else for (const o of [owner, mate]) if (o && o.x > -150) list.push({ x: o.x - 74, y: headTop(o) - 6, w: 148, h: 146, k: 1 }, { x: o.x - 95, y: headTop(o) + 140, w: 190, h: 260, k: .03 });
  return list;
}
// words: [{ who, s, x, y (their mouth, or near it), thought, size, fill, color }]. avoid: more boxes, each with
// a weight k. view.y is the top edge for words.
function talk(c, words, view, t, avoid = [], calm = false) {
  for (const who of placed.keys()) if (!words.some(w => w.who === who)) placed.delete(who);
  const taken = [], left = view.x + 8, right = view.x + view.w - 8, roof = (view.y || 0) + 6, floor = (view.bottom ?? (view.y || 0) + (view.h || H)) - 8;
  for (const word of words) {
    const { who, s, size = 21, thought = false } = word, ax = Math.max(left + 20, Math.min(right - 20, word.x)), ay = word.y;
    let now = placed.get(who); if (now?.s !== s || now.size !== size) now = null;
    const cost = (x, y, w, h) => {
      const box = { x: x - 6, y: y - 6, w: w + 12, h: h + 12 }, dx = Math.max(x - ax, 0, ax - x - w), dy = Math.max(y - ay, 0, ay - y - h);
      return Math.hypot(dx, dy) * 1.6 + Math.abs(x + w / 2 - ax) * .25 + (y > ay ? 50 : 0) + avoid.reduce((n, a) => n + covers(box, a) * a.k, 0) + taken.reduce((n, a) => n + covers(box, a) * 2, 0);
    };
    let best = null;
    const spots = shape => {
      const { w, h } = shape, x1 = Math.max(left, right - w), y1 = Math.max(roof, floor - h);
      const xs = [ax - w / 2, ax - w - 70, ax + 70], ys = [ay - h - 26];
      for (let i = 0; i <= 16; i++) xs.push(left + (x1 - left) * i / 16); for (let i = 0; i <= 12; i++) ys.push(roof + (y1 - roof) * i / 12);
      for (const p of xs) for (const q of ys) { const x = Math.max(left, Math.min(x1, p)), y = Math.max(roof, Math.min(y1, q)), n = cost(x, y, w, h); if (!best || n < best.n) best = { n, x, y, shape }; }
    };
    if (now) spots(now.shape); else for (const max of [300, 420, 210]) spots(wrap(c, s, size, Math.min(max, view.w - 60)));
    const { shape } = best, { w, h } = shape;
    if (!now) placed.set(who, now = { s, size, shape, x: best.x, y: best.y, toX: best.x, toY: best.y, t });
    const keepX = Math.max(left, Math.min(Math.max(left, right - w), now.toX)), keepY = Math.max(roof, Math.min(Math.max(roof, floor - h), now.toY));
    if (cost(keepX, keepY, w, h) > best.n + 260) [now.toX, now.toY] = [best.x, best.y]; else [now.toX, now.toY] = [keepX, keepY];
    const ease = calm ? 1 : 1 - Math.exp(-Math.max(0, t - now.t) * 9); now.t = t;
    now.x += (now.toX - now.x) * ease; now.y += (now.toY - now.y) * ease;
    taken.push({ x: now.toX, y: now.toY, w, h }); bubble(c, now, ax, ay, word);
  }
}
function bubble(c, { shape: { lines, w, h }, x, y }, ax, ay, { size = 21, thought = false, fill = C.paper, color = INK }) {
  // The tail leaves from the nearest edge and points at whoever is talking.
  const r = thought ? 24 : 12, px = Math.max(x + r + 12, Math.min(x + w - r - 12, ax)), py = Math.max(y + r, Math.min(y + h - r, ay));
  const upright = ay > y + h || ay < y, ex = upright ? px : ax < x ? x : x + w, ey = upright ? (ay < y ? y : y + h) : py;
  const d = Math.hypot(ax - ex, ay - ey) || 1, ux = (ax - ex) / d, uy = (ay - ey) / d, long = Math.min(26, d), inside = ax > x && ax < x + w && ay > y && ay < y + h;
  if (thought && !inside) { oval(c, ex + ux * 9, ey + uy * 9, 8, 7, fill, 4); oval(c, ex + ux * 24, ey + uy * 24, 5, 4, fill, 3.5); }
  // No bristles on a bubble: people have to read it.
  const ink = k => { c.lineJoin = 'round'; c.strokeStyle = INK; c.lineWidth = 4; c.fillStyle = fill; c.beginPath(); k(); c.fill(); c.stroke(); };
  ink(() => c.roundRect(x, y, w, h, r));
  if (!thought && !inside) {
    const [sx, sy] = upright ? [10, 0] : [0, 9], [ix, iy] = upright ? [0, ay < y ? 1 : -1] : [ax < x ? 1 : -1, 0]; // along the edge, and inwards
    ink(() => { c.moveTo(ex - sx, ey - sy); c.lineTo(ex + ux * long, ey + uy * long); c.lineTo(ex + sx, ey + sy); });
    c.beginPath(); c.moveTo(ex - sx * .8, ey - sy * .8); c.lineTo(ex + sx * .8, ey + sy * .8); c.lineTo(ex + sx * .8 + ix * 5, ey + sy * .8 + iy * 5); c.lineTo(ex - sx * .8 + ix * 5, ey - sy * .8 + iy * 5); c.fill();
  }
  lines.forEach((l, i) => text(c, l, x + w / 2, y + 10 + size * .66 + i * size * 1.25, size, color));
}
// Where the bubbles are, for taps and for anything that has to make way.
NK.bubbles = () => [...placed.values()].map(b => ({ x: b.x, y: b.y, w: b.shape.w, h: b.shape.h }));
const bar = (c, x, y, w, k) => { c.fillStyle = INK; c.beginPath(); c.roundRect(x - w / 2, y - 8, w, 18, 9); c.fill(); if (k > 0) { c.fillStyle = '#ffd35c'; c.beginPath(); c.roundRect(x - w / 2 + 2, y - 6, Math.max(14, (w - 4) * Math.min(1, k)), 14, 7); c.fill(); } };
const pebble = (c, x, y, r, fill, rim = true) => { c.beginPath(); c.arc(x, y, r, 0, 7); c.fillStyle = fill; c.fill(); if (rim) { c.strokeStyle = INK; c.lineWidth = 4; c.stroke(); } }; // a crisp disc, for signs

// ---------- one frame ----------
const headTop = o => (o.sitting ? 322 : 272);
const shade = (c, x, w) => { c.save(); c.translate(x, FLOOR + 4); c.scale(1, .13); const g = c.createRadialGradient(0, 0, 10, 0, 0, w); g.addColorStop(0, 'rgba(30,14,50,.5)'); g.addColorStop(1, 'rgba(30,14,50,0)'); c.fillStyle = g; c.beginPath(); c.arc(0, 0, w, 0, 7); c.fill(); c.restore(); };
// view: { x, w } in room units. particles: [{ x, y, text, life, color }]
NK.drawScene = (c, g, view, t, { calm, particles, playing, shot = false, layers = {} }) => {
  if (shot) placed.clear();
  const { props, cat, owner, night } = g, L = NK.lightOf(g), people = [owner, g.mate].filter(o => o && o.x > -150), asleep = night && !night.awake;

  // out of the window
  c.save(); c.beginPath(); c.rect(616, 116, 258, 288); c.clip(); NK.drawSky(c, L, t, calm, clamp((view.x + view.w / 2 - 745) * .06, -50, 50)); layers.window?.(); NK.piece(c, 'bars');
  if (g.bird.here && !night) { const worry = g.active === 'bird', hop = calm ? 0 : Math.abs(Math.sin(t * (worry ? 14 : 3))) * (worry ? 9 : 4); NK.bird(c, 803, 253 - hop, t, { worry, calm }); }
  c.restore(); layers.sill?.();
  NK.drawCurtains(c, L.open, calm ? 0 : g.sliding ? Math.sin(t * 14) * 22 : Math.sin(t * 1.1) * 5);

  // on the walls. After the first arrest, the portrait is a mugshot.
  NK.piece(c, g.caughtCount > 0 ? 'mugshot' : 'portrait'); if (!layers.wall) NK.piece(c, 'coat'); layers.wall?.();
  c.save(); c.translate(1210, 60); c.rotate(calm ? 0 : Math.sin(t * .9) * .035); c.translate(-1210, -60); NK.piece(c, 'lantern'); c.restore(); NK.drawBulbs(c, L.lamp, t, calm);
  const on = g.tvOn ?? (!night && (owner.task === 'tv' || owner.task === 'eat')); television(c, on, t, calm);

  // on the floor and on the furniture
  if (g.rug < 2) NK.piece(c, 'rolled'); if (g.rug !== 0) NK.piece(c, 'rug'); if (g.rug === 2) NK.piece(c, 'rug', -304); // there are two of them
  if (g.doorOpen) box(c, 48, 204, 148, 410, 4, '#fff2c9', 5);
  c.save(); if (!props.plant) { c.translate(500, 640); c.rotate(.28); c.translate(-500, -640); } plant(c, t, calm || !props.plant, g.active === 'plant'); c.restore();
  NK.piece(c, 'bowls'); if (g.kibble !== false && !(g.flags?.scooped && !g.filled)) NK.piece(c, 'kibble');
  if (!g.id) NK.piece(c, 'dates'); if (props.plate) oval(c, 1390, 531, 34, 7, C.paper, 4);
  if (props.chicken) { limb(c, [[1398, 519], [1424, 509]], 6, C.cream); oval(c, 1388, 518, 21, 13, C.roast, 4, -.15); }
  if (props.glass) sprite.glass(c, 1492 + (g.progress.glass || 0) / 2.4 * 40, 535);
  if (props.vase) sprite.vase(c, 1428 + (g.progress.vase || 0) / 1.6 * 36, 200, g.active === 'vase' ? Math.sin(t * 18) * .08 : 0);
  if (g.done.has('scratch') || g.progress.scratch > .5) for (const x of [900, 910, 920]) path(c, k => { k.moveTo(x, 520); k.lineTo(x - 3, 588); }, null, 4);
  g.messes.forEach(m => mess(c, m));
  layers.props?.();

  // everybody
  const inBox = cat.settled === 'box', behind = !night && cat.settled !== 'lap' && ['back', 'shelfA', 'shelfB'].includes(cat.on);
  const everyone = k => (asleep ? drawSleeper(k, g, t, calm) : people.forEach(o => drawOwner(k, g, t, calm, o)));
  const thatCat = (k, shine) => (inBox ? drawCatPeek(k, g, t, calm, shine) : drawCat(k, g, t, calm, shine));
  NK.piece(c, 'boxBack'); if (inBox) thatCat(c); NK.piece(c, 'boxFront');
  if (behind) thatCat(c);
  people.forEach(o => { if (!o.sitting) shade(c, o.x, 74); }); everyone(c); layers.lap?.();
  if (!behind && !inBox) { if (cat.on === 'floor') shade(c, cat.x, cat.settled ? 0.1 : 66); thatCat(c); }
  if (cat.settled === 'bed' && cat.animT > cat.flop.lands + 1) { const S = NK.COUPLE[NK.whoIs(g, owner)], k = calm ? 1 : Math.min(1, (cat.animT - cat.flop.lands - 1) / .5), x = 1052 + 62 * k, y = 464 - 26 * Math.sin(k * Math.PI); limb(c, [[1036, 520], [1052, 456 - 16 * (1 - k)], [x, y]], 21, S.top); oval(c, x, y, 13, 13, S.skin); } // an arm finds you in its sleep
  g.falling.forEach(f => sprite[f.id](c, f.x, f.y, f.spin));

  // the light, and what it doesn't reach
  const spots = playing ? NK.ACTS.filter(a => !g.done.has(a.id) && TAP[a.id]).map(a => TAP[a.id]) : g.spots?.().map(s => s.hit) || [];
  const xs = people.map(o => o.x), left = Math.min(...xs) - 195, wide = Math.max(...xs) - left + 195;
  const them = people.length ? NK.figure('people', asleep ? [880, 380, 460, 260] : [left, 215, wide, 455], k => { everyone(k); NK.LAYERS?.[g.id]?.(k, g, t, calm).lap?.(); }) : null;
  const puss = NK.figure('cat', [cat.x - 130, cat.y - 200, 260, 270], thatCat);
  NK.drawLight(c, L, view, t, { calm, tv: on, who: { owner: asleep ? 1000 : owner.x, cat: cat.x }, them, puss, spots, stands: ['plant', 'boxFront'] });
  c.save(); c.globalCompositeOperation = 'multiply'; c.globalAlpha = .28; puss.put(c); c.restore(); // fur keeps its colour, and black stays black
  const deep = Math.max(L.night * (1 - L.lamp * .6), asleep ? .9 : 0); if (deep > .3) { c.save(); c.globalAlpha = deep; thatCat(c, mix(NK.COATS[NK.look.cat].eyes, '#fbffb0', .45)); c.restore(); } // eyes, in the dark
  if (them) NK.drawEdgeLight(c, L, them, { tv: on, front: behind || inBox ? null : puss });
  if (!inBox) NK.drawEdgeLight(c, L, puss, { tv: on, a: .7, front: behind ? them : null });
  if (g.doorOpen) { c.save(); c.globalCompositeOperation = 'screen'; const q = c.createRadialGradient(122, 420, 40, 122, 420, 330); q.addColorStop(0, '#ffdf9acc'); q.addColorStop(1, '#ffdf9a00'); c.fillStyle = q; c.fillRect(0, 90, 452, 630); c.restore(); } // the kitchen light
  layers.glow?.(); if (!shot) NK.drawEdges(c, view, L.night);

  if (asleep && !night.stage || owner.dozing) if (!calm) snore(c, t, asleep ? 1030 : owner.x + 50, asleep ? 430 : 318);
  if (owner.react === 'photo' && !calm && owner.reactT > 1.05 && owner.reactT < 1.35) { c.globalAlpha = .75 * (1 - (owner.reactT - 1.05) / .3); c.fillStyle = '#fff'; c.fillRect(view.x, 0, view.w, H); c.globalAlpha = 1; }
  if (cat.anim === 'flop' && cat.animT > cat.flop.lands && !calm) { const k = clamp((cat.animT - cat.flop.lands) / (cat.flop.length - cat.flop.lands)); for (const s of [-1, 1]) for (const q of [0, 1]) { c.globalAlpha = 1 - k; oval(c, cat.x + s * (70 + k * 46 + q * 12), cat.y + rugward(cat) - 8 - q * 16 * k, 13 - k * 5, 10 - k * 4, C.paper, 3); c.globalAlpha = 1; } }
  if (owner.react === 'melt' && !calm) for (let i = 0; i < 3; i++) { const k = (t * .8 + i / 3) % 1; c.globalAlpha = 1 - k; heart(c, owner.x + [-84, 86, 64][i] + Math.sin(t * 3 + i) * 6, headTop(owner) + 70 - k * 90, 11); c.globalAlpha = 1; }
  // what the human can see
  if (g.attention.state === 'watching' && !cat.carried && !shot && !g.id) {
    const hy = seat(owner) - 145, a = Math.atan2(cat.y - 55 - hy, cat.x - owner.x), to = turn => [owner.x + Math.cos(a + turn) * 800, hy + Math.sin(a + turn) * 800];
    c.fillStyle = g.canSee() ? '#ff5b5b3d' : '#ffd35c38'; c.beginPath(); c.moveTo(owner.x, hy); c.lineTo(...to(-.17)); c.lineTo(...to(.17)); c.fill();
  }

  if (g.dream) dreamy(c, view);
  layers.front?.();
  if (playing) signs(c, g, view, t, calm);
  for (const p of particles) { c.globalAlpha = Math.min(1, p.life); c.lineJoin = 'round'; c.font = '400 28px "Lilita One", sans-serif'; c.textAlign = 'center'; c.lineWidth = 7; c.strokeStyle = INK; c.strokeText(p.text, p.x, p.y); c.fillStyle = p.color; c.fillText(p.text, p.x, p.y); c.globalAlpha = 1; }
};
// The soft edge of somebody else's dream.
function dreamy(c, view) {
  const x = view.x + view.w / 2, y = (view.y || 0) + (view.h || H) / 2;
  c.save(); c.translate(x, y); c.scale(view.w / 2, (view.h || H) / 2); const g = c.createRadialGradient(0, 0, .55, 0, 0, 1.25); g.addColorStop(0, '#d9ccff00'); g.addColorStop(.5, '#d9ccffb8'); g.addColorStop(1, '#efe8ff'); c.fillStyle = g; c.fillRect(-1, -1, 2, 2); c.restore();
}
// Where each crime can be committed, in free play: a box that stays easy to see.
const TAP = { glass: [1470, 490, 50, 50], plate: [1360, 495, 70, 45], scratch: [890, 480, 50, 130], plant: [420, 360, 160, 280], bird: [770, 190, 80, 70], vase: [1395, 100, 70, 100], bowl: [90, 590, 80, 60], lap: [1160, 430, 110, 110], box: [250, 560, 160, 90] };

// Free play only: jobs still to do, progress, and what is on the human's mind.
function signs(c, g, view, t, calm) {
  const { props, cat, owner, night } = g, mind = cat.y + rugward(cat) - (['sun', 'bed', 'lap'].includes(cat.settled) ? 118 : 165);
  const speech = (x, y, look, avoid = []) => talk(c, [
    ...(owner.sayT > 0 ? [{ who: 'owner', s: owner.say, x, y, ...look }] : []),
    ...(cat.thoughtT > 0 ? [{ who: 'cat', s: cat.thought, x: cat.x + cat.dir * 20, y: mind, thought: true, size: 19 }] : []),
  ], view, t, [...inTheWay(g), ...avoid], calm);
  if (night) {
    const { awake } = night;
    speech(awake ? owner.x : 1010, awake ? headTop(owner) - 6 : 412, {}, awake ? [] : [{ x: 1065, y: 425, w: 190, h: 34, k: 1 }]);
    if (!awake) { const x = 1160, y = 442; c.fillStyle = INK; c.beginPath(); c.roundRect(x - 90, y - 12, 180, 24, 12); c.fill(); if (night.wake > 4) { c.fillStyle = C.red; c.beginPath(); c.roundRect(x - 87, y - 9, Math.max(18, 174 * Math.min(1, night.wake / 100)), 18, 9); c.fill(); } text(c, 'Awake', x, y + 1, 16, '#fff'); }
    return;
  }
  // paw markers over jobs still to do
  const sun = g.sunbeam(), spots = { glass: [1492, 466], plate: [1390, 474], scratch: [915, 440], plant: [500, 328], bird: [803, 176], vase: [1428, 78], tv: [1805, 280], bowl: [129, 575], lap: [1215, owner.sitting ? 296 : 0], sun: [sun?.x, sun ? 616 : 0], box: [330, 540] }, here = g.available();
  for (const act of NK.ACTS) {
    if (g.done.has(act.id) || here?.id === act.id || g.scold || cat.carried) continue;
    if (['glass', 'vase', 'plant'].includes(act.id) && !props[act.id] || act.id === 'plate' && !props.chicken || act.id === 'bird' && !g.bird.here) continue;
    if (act.id === 'tv' && owner.task !== 'tv') continue;
    const [x, y] = spots[act.id]; if (!y) continue;
    const dy = calm ? 0 : Math.sin(t * 3 + x) * 5; pebble(c, x, y + dy, 18, '#ffd35c');
    c.fillStyle = INK; for (const [px, py, a, b] of [[0, 4, 6.5, 5.5], [-8, -2, 2.6, 3], [-3, -7, 2.6, 3], [3, -7, 2.6, 3], [8, -2, 2.6, 3]]) { c.beginPath(); c.ellipse(x + px, y + dy + py, a, b, 0, 0, 7); c.fill(); }
  }
  const low = Math.min(cat.y + 26 + rugward(cat), 690);
  if (here?.kind === 'tap') { const k = calm ? 1 : 1 + Math.sin(t * 12) * .06; c.save(); c.translate(cat.x, Math.min(cat.y + 24, 684)); c.scale(k, k); c.fillStyle = '#ff9aa8'; c.strokeStyle = INK; c.lineWidth = 4; c.beginPath(); c.roundRect(-78, -16, 156, 32, 16); c.fill(); c.stroke(); text(c, here.verb, 0, 1, 19); c.restore(); }
  else if (here && !cat.settled) { const p = (g.progress[here.id] || 0) / here.time; if (p > 0) bar(c, cat.x, low, 118, p); }
  else if (cat.settled) { const act = NK.ACT[cat.settled], p = (g.progress[act.id] || 0) / act.time; if (p > 0 && p < 1) bar(c, cat.x, low, 118, p); }
  // the human's mood, over their head
  const top = headTop(owner);
  if (!cat.carried) {
    if (g.attention.state === 'watching') { c.fillStyle = C.paper; c.strokeStyle = INK; c.lineWidth = 4.5; c.beginPath(); c.ellipse(owner.x, top - 22, 26, 16, 0, 0, 7); c.fill(); c.stroke(); pebble(c, owner.x + (Math.sign(cat.x - owner.x) || 1) * 7, top - 22, 9, '#d92f45', false); }
    else if (g.attention.state === 'suspicious') { pebble(c, owner.x, top - 22, 18, '#ffd35c'); text(c, '?', owner.x, top - 20, 26, INK, '"Lilita One"'); }
  }
  // The mood sign sits above the head, so words start above that.
  speech(owner.x, top - 44, g.scold ? { size: 30, fill: '#d92f45', color: '#fff' } : {}, [{ x: owner.x - 30, y: top - 44, w: 60, h: 44, k: 1 }]);
  // the human is off screen: say where, and what they are up to
  if (owner.x < view.x - 20 || owner.x > view.x + view.w + 20) {
    const left = owner.x < view.x, x = left ? view.x + 40 : view.x + view.w - 40, s = g.attention.state, y = 330, d = left ? -1 : 1;
    c.fillStyle = C.paper; c.strokeStyle = INK; c.lineWidth = 4; c.lineJoin = 'round'; c.beginPath(); c.moveTo(x + d * 36, y); c.lineTo(x + d * 14, y - 22); c.lineTo(x + d * 14, y + 22); c.closePath(); c.fill(); c.stroke();
    pebble(c, x, y, 25, s === 'watching' ? '#d92f45' : s === 'suspicious' ? '#ffd35c' : C.paper);
    if (s === 'watching') { c.fillStyle = '#fff'; c.beginPath(); c.ellipse(x, y, 16, 10, 0, 0, 7); c.fill(); pebble(c, x - d * 4, y, 6, INK, false); } else text(c, s === 'suspicious' ? '?' : 'zz', x, y, 22);
  }
}

// Laid over a close-up, in screen pixels: dark edges, and what is being said in big letters.
NK.drawShot = (c, shot, line, w, h, t, calm) => {
  const cx = w / 2, cy = h * .45, r = Math.hypot(w, h) / 2;
  if (shot.mood === 'shock') {
    c.fillStyle = INK;
    for (let i = 0; i < 40; i++) {
      const a = i / 40 * Math.PI * 2, j = calm ? i % 3 : (i * 7 + Math.floor(t * 14)) % 5, inner = r * (.74 + j * .05), d = .035 + (i % 3) * .012;
      c.beginPath(); c.moveTo(cx + Math.cos(a) * inner, cy + Math.sin(a) * inner); c.lineTo(cx + Math.cos(a - d) * r * 1.3, cy + Math.sin(a - d) * r * 1.3); c.lineTo(cx + Math.cos(a + d) * r * 1.3, cy + Math.sin(a + d) * r * 1.3); c.fill();
    }
  }
  if (!line) return;
  let size = Math.min(w * .085, h * .1, 54) * (line.length > 60 ? .8 : 1), lines; // a long line leaves room for the face
  c.font = `400 ${size}px "Lilita One", sans-serif`;
  lines = ['']; for (const word of line.split(' ')) { const n = `${lines.at(-1)} ${word}`.trim(); if (c.measureText(n).width > w * .86 && lines.at(-1)) lines.push(word); else lines[lines.length - 1] = n; }
  const pop = calm ? 1 : 1 + Math.max(0, .14 - shot.t) * 3;
  c.save(); c.translate(cx, h - size * (lines.length * 1.1 + .1)); c.scale(pop, pop); c.rotate(shot.mood === 'shock' ? -.03 : 0);
  c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.lineWidth = size * .28; c.strokeStyle = INK;
  c.fillStyle = shot.mood === 'shock' ? '#ffd35c' : '#fff';
  lines.forEach((l, i) => { c.strokeText(l, 0, i * size * 1.1 + size * .3); c.fillText(l, 0, i * size * 1.1 + size * .3); });
  c.restore();
};

// Where to point a close-up, and how much of the room to fit in it.
NK.focus = (g, who) => {
  const { cat, owner } = g;
  if (typeof who === 'object') return who;
  if (who === 'owner') return { x: owner.x + (owner.sitting && sitting(g, owner)[0] === 'lounge' ? 24 : owner.dir * 6), y: seat(owner) - 138, size: 310 };
  return { x: cat.x + cat.dir * (cat.settled ? 14 : 16), y: cat.y + rugward(cat) - (['sun', 'bed', 'lap', 'rug'].includes(cat.settled) ? 48 : 92), size: 290 };
};

// For the chapters' own drawing files.
NK.pen = { INK, C, path, box, oval, poly, limb, mark, text, teaGlass, headTop, talk, inTheWay };
}
