// The engine for the point-and-click chapters. Like game.js, this has no DOM and no drawing.
// A chapter extends Story with its own tables and rules. The display calls verbs(), act(), use()
// and the chapter's puzzle methods, then draws whatever state results.
{
const NK = globalThis.NK ||= {};
const { Game, PLATFORMS, FLOOR, CATS, RUG, readTime, lasting } = NK;
const levelOf = id => PLATFORMS.find(p => p.id === id).y;
const STILL = { x: 0, jump: false, down: false, act: false, actPressed: false };
const AWAY = -600; // where the human stands when they are not in the room

// The locked cupboard under the TV is the one puzzle that runs through every chapter. The human
// lets slip one part of the code in each.
const CUPBOARD = {
  symbols: ['fish', 'bird', 'sun', 'heart', 'paw', 'moon'],
  code: ['bird', 'moon', 'heart'],
  clues: ['“The first one’s the thing Kitty screams at through the window.”', '“...second one’s the reason nobody sleeps in this house... zzz...”', '“The last one’s what I get when you sit on me like this.”'],
};

class Story extends Game {
  // tables: { GOALS, SPOTS, PATHS, ITEMS, HINTS, OPENING, AGAIN, WHO }. WHO is which human this is about,
  // 'her' or 'him'. saved.cat is which cat is playing.
  constructor(tables, saved = {}, random = Math.random) {
    super({}, random);
    this.tables = tables;
    this.flags = { ...saved.flags };
    this.bag = (saved.bag || []).filter(id => tables.ITEMS[id]);
    this.asked = { ...saved.asked }; // how far each hint has been opened
    this.played = saved.played || 0;
    this.name = CATS.find(k => k.id === saved.cat)?.name || 'Kitty';
    this.phase = 'story'; // then 'chapterend'
    this.events = [];
    this.sneezeIn = Infinity;
    this.attention = { state: 'away', t: 99 };
    this.bird = { here: false, t: 99 };
    this.props = { glass: false, vase: true, plant: true, chicken: false, plate: false, box: true };
    this.queue = []; // the rest of the scene that is playing
    this.wait = 0;
    this.later = []; // small replies, which never hold the player up
    this.walk = []; // legs of the walk still to do
    this.arrived = null;
    this.pending = null; // a tap made in mid-air, for when the cat lands
    this.leap = null; // while aiming or flying a jump
    this.headDir = 1; // which way the human is looking
    this.ownerWalk = null; // { x, speed, then }: where the human is walking to
    this.mate = null; // the other human, while they are in the room too. The same fields as owner.
    this.mateWalk = null;
    this.rug = 0; // prayer rugs rolled out: 0, 1 or 2
    this.misses = 0; this.chat = 0;
    this.newest = 0; // when the latest words went up
    Object.assign(this.cat, { x: 700, y: FLOOR, dir: 1 });
    Object.assign(this.owner, { who: tables.WHO || 'her', plan: [], task: 'tv', sitting: true, react: null, sayT: 0 });
    this.shot = null;
    this.begin();
    this.think(this.played ? tables.AGAIN : tables.OPENING, this.played ? undefined : 6);
  }

  // ---------- for each chapter to fill in ----------
  begin() {} // set the room up from the flags, so a reload looks right
  verbs() { return []; }
  perform() {}
  describe() { return 'Hm.'; }
  combine() {}
  stepFor() { return null; } // which hint a problem is stuck on
  smallTalk() { return []; }
  tick() {}

  // ---------- state ----------
  save() { const { flags, bag, asked, played } = this; return { flags, bag, asked, played }; }
  has(id) { return this.bag.includes(id); }
  gain(id) { if (!this.has(id)) this.bag.push(id); this.emit('gain', { id }); }
  lose(id) { this.bag = this.bag.filter(i => i !== id); }
  goals() { return this.tables.GOALS.map(g => ({ ...g, done: !!this.flags[g.flag] })); }
  allDone() { return this.goals().every(g => g.done); }
  busy() { return this.queue.length > 0 || this.wait > 0 || !!this.leap || !!this.ownerWalk?.hold || this.phase !== 'story'; }
  spots() { return this.tables.SPOTS; }

  // unread: nobody has had time to read it yet, so a scene waits for it. Only a new command or hush() cuts that short.
  think(text, t) { const { cat } = this; cat.unread = false; super.think(this.named(text), this.after(text, t)); cat.unread = true; this.newest = this.time; }
  // One of the humans at a time.
  speak(text, t) { if (this.mate) Object.assign(this.mate, { say: '', sayT: 0 }); const { owner } = this; owner.unread = false; super.speak(this.named(text), this.after(text, t)); owner.unread = true; this.newest = this.time; }
  answer(text, t) { Object.assign(this.owner, { say: '', sayT: 0 }); this.mate.unread = false; Object.assign(this.mate, { say: this.named(text), sayT: this.after(text, t), unread: true }); this.newest = this.time; }
  // With two bubbles up at once, there is twice as much to read.
  after(text, t) {
    const { cat, owner } = this, base = lasting(text, t);
    return base <= 1.5 ? base : base + Math.max(0, cat.unread ? cat.thoughtT : 0, owner.unread ? owner.sayT : 0);
  }
  // Is there anything on screen, or about to be, that still needs reading?
  reading() {
    const { cat, owner, mate, shot } = this;
    return !!(cat.unread && cat.thoughtT > 0 || owner.unread && owner.sayT > 0 || mate?.unread && mate.sayT > 0 || this.voice && this.voiceUnread || shot && (this.captionUp() || shot.next.some(s => s.caption)));
  }
  captionUp() { const { shot: s } = this; return !!s.caption && s.t < Math.max(s.length, readTime(s.caption)); }
  skim() { for (const o of [this.cat, this.owner, this.mate]) if (o) o.unread = false; this.voiceUnread = false; }
  // The player has read it: clear the words away. Returns false if there were none, or they only just came up.
  hush() {
    const { cat, owner, mate, shot } = this;
    if (this.time - this.newest < 0.5) return false;
    if (shot?.caption) { if (shot.t < 0.5) return false; shot.length = shot.t; shot.read = true; return true; }
    if (shot ? !this.shotLine() : !(cat.thoughtT > 0 || owner.sayT > 0 || mate?.sayT > 0 || this.voice)) return false;
    if (!shot || shot.who === 'cat') cat.thoughtT = 0;
    if (!shot || shot.who !== 'cat') { owner.sayT = 0; if (mate) mate.sayT = 0; }
    if (!shot) this.voiceT = 0;
    return true;
  }
  // A close-up stays until its words are read.
  updateShot(dt, input) {
    const { shot } = this;
    const more = !shot.read && (shot.caption ? shot.t < readTime(shot.caption) : shot.caption === undefined && this.shotLine() && this.reading());
    if (more && shot.t + dt >= shot.length) shot.length = shot.t + dt * 2;
    return super.updateShot(dt, input);
  }
  // The cat goes by its own name, except when it is being told no.
  named(text) { return text.replace(/(no, )?Kitty/gi, (all, no) => (no || all !== 'Kitty' ? all : this.name)); }

  // A scene is a list of [seconds to wait first, what to do]. Flags are set before a scene starts,
  // never during it, so closing the game halfway through one loses nothing. Each step waits until what
  // was said before it has been read, unless 'now' comes after it.
  scene(steps) { this.later = []; this.headDir &&= this.restDir(); this.queue.push(...steps); this.emit('save'); }
  // The human answers a moment later, with a glance, while the player gets on with things.
  reply(text, wait = 0.5) {
    this.later.push([wait, () => { this.speak(text); this.headDir = Math.sign(this.cat.x - this.owner.x) || 1; }], [wait + 1.8, () => { this.headDir = this.restDir(); }]);
  }
  restDir() { return 1; }
  nope(text, reply) { this.think(text); if (reply) this.reply(reply); }
  // The other human comes in, at x. sendMate walks them somewhere.
  join(x, more = {}) { this.mate = { who: this.owner.who === 'her' ? 'him' : 'her', x, dir: 1, sitting: false, walking: false, task: 'idle', react: null, reactT: 0, dozing: false, say: '', sayT: 0, ...more }; }
  sendMate(x, { speed = 230, then = null } = {}) { this.mateWalk = { x, speed, then }; }
  // Close-ups never stop a chapter, so scenes keep their own time.
  zoom(...shots) { if (this.closeups) this.film(shots); }

  // ---------- tapping things ----------
  spotAt(x, y, slack = 0) {
    const near = this.spots().map(s => {
      const [a, b, w, h] = s.hit, dx = Math.max(a - x, 0, x - a - w), dy = Math.max(b - y, 0, y - b - h);
      return { s, d: Math.hypot(dx, dy), size: w * h };
    }).filter(e => e.d <= slack);
    // Small things win over the big things behind them.
    return near.sort((p, q) => p.d - q.d || p.size - q.size)[0]?.s || null;
  }

  // The cat walks over, then does it.
  act(id, verb) { this.approach(id, () => (verb === 'look' ? this.think(this.describe(id)) : this.perform(id, verb))); }
  use(item, id) {
    if (!this.has(item)) return;
    this.approach(id, () => (id === 'rug' ? this.think('Not on the rug. They keep that one clean, so I do too. Don’t tell anyone.') : this.combine(item, id)));
  }

  // One carried thing on another.
  mix(a, b) { if (!this.busy() && this.has(a) && this.has(b)) this.blend(a, b); }
  blend() { this.think('Those two have nothing to say to each other.'); }

  approach(id, then) {
    if (this.busy()) return;
    this.skim();
    const spot = this.spots().find(s => s.id === id); if (!spot) return;
    if (!this.cat.on) { this.pending = () => this.approach(id, then); return; }
    if (!spot.at || spot.id === 'box' && this.cat.settled === 'box') { this.walk = []; this.arrived = then; return; }
    this.goTo(spot.at, then);
  }

  goTo({ on, x, dir }, then = null) {
    if (this.busy()) return;
    if (!this.cat.on) { this.pending = () => this.goTo({ on, x, dir }, then); return; }
    if (this.cat.settled) this.stand();
    this.walk = this.route(on, x); this.arrived = () => { if (dir) this.cat.dir = dir; then?.(); };
  }

  // The shortest list of walks and hops from here to there.
  route(on, x) {
    const open = [{ on: this.cat.on, x: this.cat.x, cost: 0, legs: [] }], seen = {};
    while (open.length) {
      const s = open.sort((a, b) => a.cost - b.cost).shift();
      if (s.end) return s.legs;
      const key = `${s.on} ${s.x}`; if (seen[key]) continue; seen[key] = true;
      if (s.on === on) open.push({ end: true, cost: s.cost + Math.abs(s.x - x), legs: [...s.legs, { x }] });
      for (const [a, ax, b, bx, oneWay] of this.tables.PATHS) for (const [from, fx, to, tx, back] of [[a, ax, b, bx], [b, bx, a, ax, true]]) {
        if (from !== s.on || oneWay && back) continue;
        open.push({ on: to, x: tx, cost: s.cost + Math.abs(s.x - fx) + 150, legs: [...s.legs, { x: fx }, { hop: to, x: tx }] });
      }
    }
    return [];
  }

  // Asleep on the rug, the moment there is a rug to be asleep on.
  claimRug() {
    Object.assign(this.cat, { settled: 'rug', settledT: 0, on: 'floor', hidden: false, x: RUG.x, y: RUG.y, dir: 1, vx: 0 });
    this.walk = []; this.arrived = null; this.flop(1);
  }

  stand() {
    const { cat } = this;
    if (cat.settled === 'rug') cat.y = FLOOR;
    if (cat.settled === 'box') cat.x = 425;
    cat.settled = null; cat.hidden = false;
  }

  get lock() { return CUPBOARD; }
  // Returns true if it opens. Until the last chapter is done, that is only a joke for whoever guessed.
  tryCupboard(dials) {
    if (dials.some((d, i) => d !== this.lock.code[i])) { this.think('Clunk. No. Was that a guess? It felt like a guess.'); this.emit('wrong'); return false; }
    this.openCupboard(); return true;
  }
  openCupboard() { this.emit('clean'); this.think('It opened. Forty cans of tuna. ...I’ve closed it again. A cat needs something to live for.'); }

  // ---------- hints ----------
  // The hints already opened for where the player is stuck, and whether there is another.
  hints(goal) { const step = this.stepFor(goal), all = this.tables.HINTS[step], n = this.asked[step] || 0; return { step, shown: all.slice(0, n).map(h => (typeof h === 'function' ? h(this) : h)), more: n < all.length }; }
  askHint(goal) { const step = this.stepFor(goal); this.asked[step] = Math.min(this.tables.HINTS[step].length, (this.asked[step] || 0) + 1); this.emit('save'); return this.hints(goal); }
  hintsUsed() { return Object.values(this.asked).reduce((a, b) => a + b, 0); }

  // ---------- time ----------
  isGroggy() { return false; }
  canSee() { return false; }
  available() { return null; }
  sunbeam() { return null; }
  lapped() { return false; }

  // hold: the player waits until the human gets there.
  sendOwner(x, { speed = 230, hold = false, then = null } = {}) { this.ownerWalk = { x, speed, hold, then }; }

  update(dt) {
    if (this.phase !== 'story') { this.updateAnimations(dt); return; }
    const { cat, owner } = this;
    this.time += dt; this.played += dt;
    if (this.shot) this.updateShot(dt, STILL);
    this.updateAnimations(dt);
    for (const k of ['face', 'meowWait']) this[k] = Math.max(0, this[k] - dt);
    // Words hidden by a close-up of something else keep until it is over.
    const { shot } = this, own = shot && shot.caption === undefined;
    if (cat.thoughtT > 0 && (!shot || !cat.unread || own && shot.who === 'cat')) cat.thoughtT -= dt;
    if (owner.sayT > 0 && (!shot || !owner.unread || own && shot.who !== 'cat')) owner.sayT -= dt;
    cat.settledT = cat.settled ? cat.settledT + dt : 0;
    if (cat.dirty && cat.idle > 9) cat.dirty = false;

    if (this.leap) this.updateLeap(dt); else this.updateWalk(dt);
    cat.idle = cat.on && !cat.settled && !this.walk.length && !this.busy() && cat.thoughtT <= 0 ? cat.idle + dt : 0;

    owner.walking = false;
    if (this.ownerWalk) {
      const w = this.ownerWalk;
      if (Game.prototype.walk.call(this, w.x, w.speed, dt)) { this.ownerWalk = null; w.then?.(); }
    }
    this.updateMate(dt);
    this.tick(dt);
    this.mutter(dt);

    for (const l of this.later) l[0] -= dt;
    const due = this.later.filter(l => l[0] <= 0);
    this.later = this.later.filter(l => l[0] > 0); due.forEach(l => l[1]());

    if (this.wait > 0) this.wait -= dt;
    while (this.queue.length && this.wait <= 0) {
      const next = this.queue[0];
      if (!next.started) { next.started = true; this.wait = next[0]; if (this.wait > 0) break; }
      if (next[2] !== 'now' && this.reading()) break;
      this.queue.shift(); next[1](); this.wait = 0;
    }
  }

  updateLeap() {}

  updateMate(dt) {
    const { mate, mateWalk: w } = this;
    if (!mate) { this.mateWalk = null; return; }
    const { shot } = this;
    if (mate.sayT > 0 && (!shot || !mate.unread || shot.caption === undefined && typeof shot.who === 'object')) mate.sayT -= dt;
    mate.reactT += dt; if (mate.react && mate.reactT >= mate.reactLength) mate.react = null;
    mate.walking = !!w; if (!w) return;
    const d = w.x - mate.x, step = w.speed * dt;
    if (Math.abs(d) > step) { mate.dir = Math.sign(d); mate.x += mate.dir * step; return; }
    mate.x = w.x; mate.walking = false; this.mateWalk = null; w.then?.();
  }

  // Now and then the human says something on their own.
  mutter(dt) {
    const { owner } = this;
    if (owner.sayT > 0 || this.mate?.sayT > 0 || this.voice || this.busy() || owner.x < 0) { this.chat = 0; return; }
    if ((this.chat += dt) < 14) return;
    this.chat = 0;
    const lines = this.smallTalk();
    if (lines.length) this.speak(lines[Math.floor(this.random() * lines.length)]);
  }

  updateWalk(dt) {
    const { cat } = this;
    const leg = this.walk[0];
    if (!leg) { cat.vx = 0; if (this.arrived) { const then = this.arrived; this.arrived = null; then(); } return; }
    if (!leg.hop) {
      const d = leg.x - cat.x, step = 330 * dt;
      if (Math.abs(d) <= step) { cat.x = leg.x; this.walk.shift(); return; }
      cat.dir = Math.sign(d); cat.vx = cat.dir * 330; cat.x += cat.vx * dt; return;
    }
    const y1 = levelOf(leg.hop);
    if (!leg.time) {
      Object.assign(leg, { t: 0, x0: cat.x, y0: cat.y, time: 0.42 + Math.abs(y1 - cat.y) / 1100 }); cat.on = null; this.emit('jump');
      if (Math.abs(leg.x - cat.x) > 5) cat.dir = Math.sign(leg.x - cat.x);
    }
    leg.t = Math.min(leg.time, leg.t + dt);
    const k = leg.t / leg.time, lift = 34 + Math.max(0, leg.y0 - y1) * 0.18, before = cat.y;
    cat.x = leg.x0 + (leg.x - leg.x0) * k; cat.y = leg.y0 + (y1 - leg.y0) * k - Math.sin(k * Math.PI) * lift;
    cat.vx = 0; cat.vy = cat.y - before;
    if (k < 1) return;
    Object.assign(cat, { on: leg.hop, y: y1, vy: 0 }); this.walk.shift(); this.animate('land', 0.18); this.emit('land');
    if (this.pending) { const p = this.pending; this.pending = null; this.walk = []; this.arrived = null; p(); }
  }
}

Object.assign(NK, { Story, AWAY, CUPBOARD });
}
