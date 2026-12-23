// The rules of the house. No DOM and no drawing in here, so it runs in Node for tests.
// Each step reads an input, changes plain state and queues events. The state names the
// animation to play (cat.anim, owner.react) and the drawing code decides how it looks.
{
const NK = globalThis.NK ||= {};

const { GRAVITY, JUMP, SPEED, DAY_START, DAY_END, MINUTES_PER_SECOND, NIGHT_START, W, H, FLOOR, PLATFORMS, SPOT, ACTS, SCOLDINGS, FLOPS, WAKEUPS, ROUTINES } = NK;
const ACT = Object.fromEntries(ACTS.map(a => [a.id, a]));
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

NK.clockText = m => {
  const t = Math.floor(m), h = Math.floor(t / 60) % 24;
  return `${h % 12 || 12}:${String(t % 60).padStart(2, '0')} ${h < 12 ? 'AM' : 'PM'}`;
};

// How long words stay up, in seconds: unhurried, for someone who is looking at the cat as well.
const readTime = text => Math.max(2.2, 1.6 + text.length * 0.09);
// Under 1.5 seconds is a noise in time with the action, such as a sneeze. Anything else stays long enough to read.
const lasting = (text, t = 0) => (t > 0 && t <= 1.5 ? t : Math.max(t, readTime(text)));

class Game {
  constructor(saved = {}, random = Math.random) {
    this.random = random;
    this.day = saved.day || 1;
    this.done = new Set((saved.done || []).filter(id => ACT[id]));
    this.treats = saved.treats || 0;
    this.affection = saved.affection ?? 50;
    this.won = this.done.size === ACTS.length;
    this.offences = { ...saved.offences }; // the human never forgets
    this.groggy = !!saved.groggy; // woken at 4 AM, and it shows until 10
    this.wakeups = saved.wakeups || 0;
    this.closeups = false; // the display turns this on if it can show them
    this.flops = 0;
    this.events = [];
    this.startDay();
    if (saved.clock) {
      this.clock = clamp(saved.clock, DAY_START, DAY_END - 1);
      this.patience = clamp(saved.patience ?? 80, 10, 100);
      this.diary = saved.diary || [];
      this.caughtCount = saved.caughtCount || 0;
      this.cleanCount = saved.cleanCount || 0;
    }
  }

  save() {
    const { day, treats, affection, patience, clock, diary, caughtCount, cleanCount, offences, groggy, wakeups } = this;
    return { day, treats, affection, patience, clock, diary, caughtCount, cleanCount, offences, groggy, wakeups, done: [...this.done] };
  }

  startDay() {
    this.phase = 'play'; // play, hallway, dayend, won
    this.time = 0;
    this.clock = DAY_START;
    this.patience = 80;
    this.diary = [];
    this.caughtCount = 0;
    this.cleanCount = 0;
    this.cat = { x: 780, y: FLOOR, vx: 0, vy: 0, dir: 1, on: 'floor', settled: null, hidden: false, carried: false, thought: '', thoughtT: 0, anim: null, animT: 0, mouth: null, idle: 0, dirty: false, flop: null, settledT: 0 };
    this.night = null;
    this.owner = { x: SPOT.sofa, dir: 1, sitting: true, walking: false, task: 'tv', say: '', sayT: 0, react: null, reactT: 0, dozing: false, plan: [{ do: 'tv', t: 16, sit: true }] };
    this.attention = { state: 'away', t: 6 };
    this.routine = 0;
    this.props = { glass: true, vase: true, plant: true, chicken: false, plate: false, box: true };
    this.respawn = {};
    this.messes = [];
    this.falling = [];
    this.progress = {};
    this.cooldown = {};
    this.active = null;
    this.exposed = 0;
    this.scold = null;
    this.inquiry = null;
    this.face = 0;
    this.faceWait = 0;
    this.meowWait = 0;
    this.pendingEnd = null;
    this.bird = { here: true, t: 45 };
    this.sneezeIn = 22; // seconds until the next sneeze
    this.sneeze = null; // counts up from the first "ah"
    this.freeze = null; // holding very still, paw out, while the human stares
    this.lastCrime = null; // the crime the paw just left, for a moment
    this.dignity = 0; // seconds left to pretend a fall was on purpose
    this.photoWait = 0;
    this.shot = null; // the close-up on screen now
    this.filmed = {}; // close-ups already used today, which are shorter or skipped after that
    this.think('Good morning. Everything here is mine.', 4);
    if (this.groggy) {
      this.react('yawn', 3); this.speak('I have been awake since FOUR.', 4);
      this.think('Good morning. You look terrible.', 4);
      this.film([{ who: 'owner', length: 2.4, hold: true }]);
    }
  }

  nextDay() { this.day++; this.startDay(); }

  emit(type, data = {}) { this.events.push({ type, ...data }); }
  drain() { return this.events.splice(0); }
  think(text, t) { this.cat.thought = text; this.cat.thoughtT = lasting(text, t); }
  speak(text, t) { this.owner.say = text; this.owner.sayT = lasting(text, t); }
  // One-shot animations. animT and reactT count up from 0; the lengths are in the call.
  animate(name, length) { Object.assign(this.cat, { anim: name, animT: 0, animLength: length }); }
  react(name, length) { Object.assign(this.owner, { react: name, reactT: 0, reactLength: length }); }
  // Close-ups. "hold" stops the world while the face does its work, and any fresh press cuts it short.
  film(shots) {
    if (!this.closeups) return;
    const [first, ...next] = shots.map(s => ({ ...s, length: s.caption?.length > 12 ? Math.max(s.length, readTime(s.caption)) : s.length })); // a yelp can be quick, a sentence can't
    this.shot = { ...first, t: 0, x: null, next };
  }
  // The words under a close-up: its own caption, or whatever the one in the picture is saying.
  shotLine() {
    const { shot, owner, mate, cat } = this;
    if (shot.caption !== undefined) return shot.caption;
    if (shot.who === 'cat') return cat.thoughtT > 0 ? cat.thought : '';
    if (owner.sayT > 0) return owner.say;
    return shot.who !== 'owner' && mate?.sayT > 0 ? mate.say : '';
  }
  isGroggy() { return this.groggy && !this.night && this.clock < 10 * 60; }
  flop(i) {
    this.cat.flop = FLOPS[i];
    this.animate('flop', FLOPS[i].length); this.emit('flop');
  }
  between(a, b) { return a + (b - a) * this.random(); }
  changeAffection(n) { this.affection = clamp(this.affection + n, 0, 100); }
  changePatience(n) { this.patience = clamp(this.patience + n, 0, 100); }
  note(text) { this.diary.push({ clock: Math.floor(this.clock), text }); }

  sunbeam() {
    const from = 8 * 60, to = 18 * 60;
    if (this.clock < from - 45 || this.clock > to) return null;
    const x = 790 - 140 * clamp((this.clock - from) / (to - from), 0, 1);
    return { x, x1: x - 75, x2: x + 75 };
  }

  canSee() {
    return this.attention.state === 'watching' && !this.cat.hidden && Math.abs(this.cat.x - this.owner.x) < 950;
  }

  // What the action button would do right here, or null.
  available() {
    const { cat, owner, props } = this;
    if (cat.carried || !cat.on || this.phase !== 'play') return null;
    // A sneeze can be answered from anywhere, even a lap or a box.
    if (this.canAnswerSneeze()) return Game.CHATTER;
    if (this.dignity > 0 && !cat.settled) return Game.DIGNITY;
    if (cat.settled) return cat.settled === 'bed' ? Game.BED : ACT[cat.settled];
    if (this.night) return !this.night.awake && cat.on === 'seat' ? Game.BED : null;
    const near = (x, d) => Math.abs(cat.x - x) < d;
    const ready = id => !this.cooldown[id];
    const floor = cat.on === 'floor';
    if (floor && near(SPOT.box, 80)) return ACT.box;
    if (this.scold) return null;
    if (cat.on === 'table') {
      if (props.chicken && cat.x < 1440) return ACT.plate;
      if (props.glass) return ACT.glass;
      if (props.chicken) return ACT.plate;
    }
    if (cat.on === 'sill' && this.bird.here) return ACT.bird;
    if (cat.on === 'shelfB' && props.vase) return ACT.vase;
    if (cat.on === 'tvstand' && ready('tv')) return ACT.tv;
    if (cat.on === 'seat' && owner.sitting && near(owner.x, 150)) return ACT.lap;
    if (floor) {
      if (near(SPOT.bowl, 95) && ready('bowl')) return ACT.bowl;
      if (near(SPOT.plant, 85) && props.plant) return ACT.plant;
      if (near(SPOT.scratch, 60) && ready('scratch')) return ACT.scratch;
      if (!owner.sitting && near(owner.x, 90) && ready('bump')) return Game.BUMP;
      const sun = this.sunbeam();
      if (sun && cat.x > sun.x1 && cat.x < sun.x2) return ACT.sun;
    }
    return null;
  }

  meow() {
    if (this.meowWait > 0 || this.phase !== 'play') return;
    this.meowWait = 0.7;
    if (this.shot?.hold) this.shot = null;
    this.emit('meow');
    if (this.night) { this.serenade(); return; }
    this.changePatience(-1);
    this.think(['Mrow.', 'MEOW.', 'Mrrp?', 'Me. Now.'][Math.floor(this.random() * 4)], 1.1);
    if (this.attention.state === 'away' && !this.lapped()) this.attention = { state: 'suspicious', t: 0.7 };
  }

  innocent() {
    if (this.faceWait > 0 || this.phase !== 'play' || this.cat.carried || this.night) return;
    this.face = 1.3;
    this.faceWait = 12;
    if (this.shot?.hold) this.shot = null;
    this.emit('cute');
    if (this.scold) this.forgive();
    else if (this.inquiry) this.think('Who, me?', 1.5);
    else if (this.canSee()) {
      // The slow blink: cat for "I love you". Humans can learn to say it back.
      this.changeAffection(6); this.changePatience(4);
      this.animate('slowblink', 1.6); this.react('blink', 2.4);
      this.speak('...love you too.', 2.4); this.emit('blink');
    } else this.think('Nobody was looking. My best angle, wasted.', 1.8);
  }

  forgive() {
    this.changePatience(this.scold.cost * 0.6);
    this.changeAffection(4);
    this.scold = null;
    this.cat.anim = null;
    this.react('melt', 2.4);
    this.speak(this.cat.mouth ? '...fine. Keep the chicken.' : '...I can’t stay mad at that face.');
    this.think('Works every time. Almost too easy.', 2.2);
    this.swallow();
    this.emit('forgiven');
    this.attention = { state: 'away', t: 4 };
    this.owner.plan = [];
    if (!this.filmed.forgiven) {
      this.filmed.forgiven = true;
      this.film([{ who: 'cat', length: 0.9, hold: true, caption: '' }, { who: 'owner', length: 1.4, hold: true }]);
    }
  }

  // Whatever is still in the cat's mouth when the fuss dies down belongs to the cat.
  swallow() {
    if (!this.cat.mouth) return;
    this.cat.mouth = null;
    this.animate('gulp', 1.2);
    this.emit('munch');
    this.finish(ACT.plate);
  }

  lapped() { return this.cat.settled === 'lap'; }

  stand() {
    const { cat, owner } = this;
    if (cat.settled === 'bed') cat.y = 545;
    if (cat.settled === 'sun' && cat.settledT > 3) this.animate('stretch', 1.3);
    if (this.lapped()) {
      cat.y = 545; cat.on = 'seat';
      if (owner.dozing) {
        owner.dozing = false;
        this.react('startle', 1); this.speak('Mm! I’m up. ...my leg is asleep.', 3);
      }
      if (owner.plan[0]) owner.plan[0].t = Math.max(owner.plan[0].t, 4);
      this.attention = { state: 'away', t: this.between(3, 5) };
    }
    cat.settled = null; cat.hidden = false;
  }

  finish(act) {
    const first = !this.done.has(act.id);
    this.progress[act.id] = 0;
    const treats = first ? act.treats : 1;
    this.treats += treats;
    if (first) {
      this.done.add(act.id);
      this.note(act.diary);
      if (this.done.size === ACTS.length && !this.won) this.pendingEnd = 3.5;
    }
    this.emit('done', { act, first, treats });
  }

  caught(cost, id) {
    const midAct = !!this.active;
    this.stopHold();
    this.freeze = this.lastCrime = null;
    const times = this.offences[id] || 0;
    const lines = SCOLDINGS[id] || ['What did you DO?'];
    const line = lines[Math.min(times, lines.length - 1)];
    if (id) this.offences[id] = times + 1;
    this.inquiry = null;
    const loss = cost * (1.25 - this.affection / 200);
    this.changePatience(-loss);
    this.changeAffection(-3);
    this.caughtCount++;
    this.scold = { t: 0, cost: loss, line, id, midAct, times, x: this.cat.x };
    if (id === 'plant') this.cat.dirty = true;
    this.animate('caught', 0.9);
    this.attention = { state: 'watching', t: 9 };
    this.interrupt();
    Object.assign(this.owner, { sitting: false, task: 'scold' });
    this.speak('NO, KITTY!', 2);
    this.think('Quick. Look innocent.', 2);
    this.emit('caught');
    const shots = [{ who: 'cat', mood: 'shock', length: this.filmed.caught ? 0.8 : 1.7, hold: true, caption: 'NO, KITTY!' }];
    // A new line gets the human's face too. By the third repeat there is nothing new to see.
    if (times < lines.length) {
      shots.push({ who: 'owner', mood: times < 3 ? 'shock' : 'plain', length: 1.5, hold: true, caption: line });
      if (this.closeups) this.scold.line = null;
    }
    this.filmed.caught = true;
    this.film(shots);
  }

  crash(id, x, y) {
    this.props[id] = false;
    this.falling.push({ id, x, y, vy: 0, spin: 0 });
  }

  land(item) {
    this.messes.push({ id: item.id, x: item.x });
    this.emit('crash', { x: item.x });
    // The human needs a moment to turn around. Use it.
    if (!this.scold) this.inquiry = { x: item.x, t: 1.7, id: item.id };
    this.attention = { state: 'suspicious', t: 1.7 };
    this.speak('What was THAT?', 1.6);
    this.react('startle', 1.6);
  }

  judge() {
    const { x, id } = this.inquiry;
    this.inquiry = null;
    this.interrupt();
    if (!this.cat.hidden && Math.abs(this.cat.x - x) < 320) {
      this.caught(ACT[id].cost, id);
      if (this.face > 0) this.forgive();
      return;
    }
    this.cleanCount++;
    this.treats += 2;
    this.changePatience(-4);
    this.attention = { state: 'away', t: 5 };
    this.speak('...must have been the wind.', 2.6);
    this.think('Yes. The wind. Awful, that wind.', 2.4);
    this.animate('smug', 2.4);
    if (!this.filmed.clean && this.cat.on && !this.cat.hidden) {
      this.filmed.clean = true;
      this.film([{ who: 'owner', length: 1.1, hold: true }, { who: 'cat', length: 1.2, hold: true }]);
    }
    this.emit('clean');
  }

  // Drops whatever the human was about to do. A bowl call that gets cut short can be made again.
  interrupt() {
    if (this.owner.plan.some(s => s.then === 'bowl')) delete this.cooldown.bowl;
    this.owner.plan = [];
  }

  stopHold() {
    this.active = null; this.exposed = 0;
  }

  // input: { x: -1..1, jump, down, act, actPressed }. jump and actPressed are true for one step only.
  update(dt, input) {
    if (this.phase !== 'play') return;
    if (this.shot && this.updateShot(dt, input)) return;
    this.time += dt;
    this.clock += dt * MINUTES_PER_SECOND;
    for (const k in this.cooldown) if ((this.cooldown[k] -= dt) <= 0) delete this.cooldown[k];
    for (const k in this.respawn) if ((this.respawn[k] -= dt) <= 0) { delete this.respawn[k]; this.props[k] = true; }
    for (const k of ['face', 'faceWait', 'meowWait']) this[k] = Math.max(0, this[k] - dt);
    if (this.cat.thoughtT > 0) this.cat.thoughtT -= dt;
    if (this.owner.sayT > 0) this.owner.sayT -= dt;

    this.updateAnimations(dt);
    this.cat.settledT = this.cat.settled ? this.cat.settledT + dt : 0;
    if (this.cat.idle > 9 || this.cat.anim === 'groom' && this.cat.animT > 1.5) this.cat.dirty = false;
    if (this.photoWait > 0) this.photoWait -= dt;
    this.cat.idle = this.cat.on && !this.cat.settled && !this.active && !input.x && !this.scold ? this.cat.idle + dt : 0;

    if (this.night) { this.updateNight(dt, input); return; }
    this.moveCat(dt, input);
    this.act(dt, input);
    this.moveFalling(dt);
    this.updateFreeze(dt, input);
    this.updateSneeze(dt);
    this.updateBird(dt);
    this.updateAttention(dt);
    this.updateOwner(dt);
    if (!this.active && !this.scold) this.changePatience(0.35 * dt);

    if (this.patience <= 0 && !this.cat.carried) {
      this.phase = 'hallway';
      this.note('Was placed in the hallway. Screamed about it.');
      this.emit('hallway');
    } else if (this.pendingEnd !== null && (this.pendingEnd -= dt) <= 0) {
      this.startNight();
    } else if (this.clock >= DAY_END) {
      this.startNight();
    }
  }

  updateAnimations(dt) {
    const { cat, owner } = this, before = cat.animT;
    cat.animT += dt;
    if (cat.anim === 'flop' && before < cat.flop.lands && cat.animT >= cat.flop.lands) this.emit('thud');
    if (cat.anim && cat.animT >= cat.animLength) cat.anim = null;
    owner.reactT += dt;
    if (owner.react && owner.reactT >= owner.reactLength) owner.react = null;
  }

  // Returns true while the world is holding still for a close-up.
  updateShot(dt, input) {
    const s = this.shot;
    s.x ??= input.x; // a direction already held when the shot began does not count as a new press
    if (s.hold && (input.jump || input.down || input.actPressed || input.x && input.x !== s.x)) { this.shot = null; return false; }
    if (!input.x) s.x = 0;
    if (!this.night?.waiting && (s.t += dt) >= s.length) this.shot = s.next.length ? { ...s.next[0], t: 0, x: s.x, next: s.next.slice(1) } : null;
    if (!s.hold) return false;
    this.updateAnimations(dt);
    return true;
  }

  // Caught looking guilty rather than caught in the act: stay put and it blows over.
  updateFreeze(dt, input) {
    if (this.dignity > 0) this.dignity -= dt;
    if (this.freeze) {
      if (this.scold || this.inquiry || !this.cat.on || input.x || input.jump || input.down || this.active) { this.freeze = null; return; }
      if ((this.freeze.t += dt) < 1.3) return;
      this.freeze = null;
      this.treats++; this.changeAffection(2);
      this.attention = { state: 'away', t: this.between(4, 6) };
      this.speak('...hm. Okay.'); this.think('Statues can’t commit crimes.');
      this.emit('froze');
      return;
    }
    if (!this.lastCrime) return;
    if (!this.scold && !this.inquiry && !this.active && this.canSee() && Math.abs(this.cat.x - this.lastCrime.x) < 6) {
      this.freeze = { id: this.lastCrime.id, t: 0 };
      this.lastCrime = null;
      this.speak('...what are you doing?', 1.3);
      this.emit('freeze');
    } else if ((this.lastCrime.t -= dt) <= 0) this.lastCrime = null;
  }

  canAnswerSneeze() { return this.sneeze !== null && this.sneeze > 1.1 && !this.active && !this.scold; }

  updateSneeze(dt) {
    const { owner } = this;
    if (this.sneeze !== null) {
      const before = this.sneeze; this.sneeze += dt;
      if (this.scold || this.inquiry) { this.sneeze = null; return; }
      if (before < 1.1 && this.sneeze >= 1.1) { this.speak('CHOO!', 1.3); this.emit('sneeze'); }
      if (this.sneeze > 5) this.sneeze = null; // too late, the moment has passed
      return;
    }
    if (owner.dozing) return;
    if ((this.sneezeIn -= dt) > 0 || this.scold || this.inquiry || this.cat.carried || owner.react) return;
    this.sneezeIn = this.between(24, 40);
    this.sneeze = 0;
    this.speak('ah... ahh...', 1.1); this.react('sneeze', 1.9);
    this.attention = { state: 'away', t: 3 }; // nobody sneezes with their eyes open
  }

  chatter() {
    this.sneeze = null;
    this.animate('chatter', 1.2);
    this.think('Ek-ek-ek-ek!', 1.6);
    this.changeAffection(10); this.changePatience(4);
    this.react('melt', 2.2); this.speak('Did you just say bless you?!', 2.6);
    this.emit('chatter');
  }

  saveFace() {
    this.dignity = 0;
    this.treats++;
    this.animate('groom', 1.8);
    this.think('I meant to do that.', 2.2);
    this.emit('dignity');
  }

  updateBird(dt) {
    if (this.active === 'bird' || (this.bird.t -= dt) > 0) return;
    this.bird.here = !this.bird.here;
    this.bird.t = this.bird.here ? this.between(18, 28) : this.between(7, 11);
  }

  // Every day ends the same way: it is almost 4 AM and the human is asleep.
  startNight() {
    this.stand(); this.stopHold();
    this.pendingEnd = this.scold = this.inquiry = null;
    this.props.chicken = this.props.plate = false;
    this.messes = []; this.falling = []; this.sneeze = this.freeze = this.lastCrime = null; this.dignity = 0;
    this.clock = NIGHT_START;
    this.groggy = false; this.shot = null;
    this.night = { wake: 0, stage: 0, awake: false, t: 0 };
    this.attention = { state: 'away', t: 99 };
    Object.assign(this.cat, { x: 760, y: FLOOR, vx: 0, vy: 0, dir: 1, on: 'floor', carried: false, mouth: null, anim: null, dirty: false });
    Object.assign(this.owner, { dozing: false, x: SPOT.sofa, dir: -1, sitting: true, walking: false, task: 'asleep', plan: [], sayT: 0, react: null });
    this.think('Asleep? At four in the morning? How selfish.', 4);
    this.emit('night');
  }

  serenade() {
    const { night, cat } = this;
    if (night.awake) return;
    const close = Math.abs(cat.x - 985) < 330;
    this.think(['MROOOW.', 'Meow meow MEEEOW.', 'mrrrrOOOOW.', 'Me. OW.'][Math.floor(this.random() * 4)], 1.1);
    night.wake += close ? 26 : 11;
    const stage = night.wake >= 100 ? 3 : night.wake >= 66 ? 2 : night.wake >= 25 ? 1 : 0;
    if (stage <= night.stage) return;
    night.stage = stage;
    if (stage === 1) this.speak('mmf... five more minutes...');
    if (stage === 2) this.speak('nooo. no kitty. no.');
    if (stage === 3) {
      Object.assign(night, { awake: true, t: 0, line: 0, words: WAKEUPS[this.wakeups % WAKEUPS.length] });
      this.wakeups++; this.groggy = true;
      this.owner.task = 'exhausted';
      this.animate('smug', 9);
      this.changePatience(-12);
      this.note(`Woke the human at ${NK.clockText(this.clock)}. A productive day.`);
      this.speak('HUH?!', 0.6);
      this.emit('woken');
      this.film([{ who: 'owner', length: 5.9 }, { who: 'cat', length: 1.3 }]);
    }
  }

  updateNight(dt, input) {
    const { night, cat } = this;
    this.clock -= dt * MINUTES_PER_SECOND * 0.75; // the small hours crawl
    this.moveCat(dt, input);
    if (night.awake) {
      const [a, b, c] = night.words, lines = [[0.7, a], [2.7, b], [4.7, c]];
      // Nothing moves on until the last line has been up long enough to read.
      const next = lines[night.line]?.[0] ?? (night.t < 7.25 ? 7.25 : Infinity), unread = this.owner.sayT > 0 || night.t > 5.9 && this.cat.thoughtT > 0;
      night.waiting = unread && night.t + dt > next;
      if (night.waiting) return;
      night.t += dt;
      while (night.line < lines.length && night.t > lines[night.line][0]) this.speak(lines[night.line++][1]);
      const passed = s => night.t > s && night.t - dt <= s;
      if (passed(4.6)) this.owner.dir = Math.sign(cat.x - this.owner.x) || -1;
      if (passed(5.9)) this.think('It was 90% full.', 2.2);
      if (passed(7.3)) this.owner.dir = -1; // the pillow is that way
      if (passed(7.75)) this.emit('thud');
      if (night.t > 8.9) this.endDay();
      return;
    }
    night.wake = Math.max([0, 25, 66][night.stage], night.wake - 3 * dt);
    if (cat.settled === 'bed') {
      if (input.actPressed && night.t < 1) return;
      if ((night.t += dt) > 4.6) { this.changeAffection(8); this.note('Slept on the human’s face. They did not object.'); this.endDay(); }
    } else if (input.actPressed && this.available()) {
      cat.settled = 'bed'; cat.vx = 0; cat.x = 1125; cat.y = 490; cat.dir = -1; night.t = 0;
      this.flop(0); this.speak('oof.', 1.6); this.think('You are the bed now.', 3);
    } else night.t = 0;
  }

  endDay() {
    this.stand();
    const first = this.done.size === ACTS.length && !this.won;
    this.won ||= first;
    this.phase = first ? 'won' : 'dayend';
    this.emit(this.phase);
  }

  leaveHallway() {
    const thought = 'I’ve thought about what I did. It was great.';
    this.phase = 'play';
    this.patience = 50;
    this.changeAffection(-6);
    this.stand(); this.stopHold();
    this.scold = this.inquiry = null;
    Object.assign(this.cat, { x: 1080, y: FLOOR, vx: 0, vy: 0, on: 'floor', carried: false, mouth: null, anim: null });
    Object.assign(this.owner, { dozing: false, x: SPOT.post, plan: [], sitting: false, walking: false });
    this.attention = { state: 'away', t: 6 };
    this.think(thought, 3);
  }

  moveCat(dt, input) {
    const { cat } = this;
    if (cat.carried) return;
    if (cat.settled && (Math.abs(input.x) > 0.2 || input.jump || input.down)) this.stand();
    if (cat.settled) { cat.vx = 0; return; }
    const target = this.active ? 0 : input.x * SPEED;
    cat.vx += clamp(target - cat.vx, -2600 * dt, 2600 * dt);
    if (Math.abs(cat.vx) > 8) cat.dir = Math.sign(cat.vx);
    cat.x = clamp(cat.x + cat.vx * dt, 60, W - 60);
    if (cat.on) {
      cat.from = cat.y; // where any fall starts
      const p = PLATFORMS.find(q => q.id === cat.on);
      if (input.jump) { cat.vy = -JUMP; cat.on = null; this.stopHold(); this.emit('jump'); }
      else if (input.down && cat.on !== 'floor') { cat.on = null; cat.y += 2; cat.vy = 60; this.stopHold(); }
      else if (cat.x < p.x1 || cat.x > p.x2) { cat.on = null; cat.vy = 0; }
    }
    if (!cat.on) {
      const before = cat.y;
      cat.vy = Math.min(cat.vy + GRAVITY * dt, 1500);
      cat.y += cat.vy * dt;
      if (cat.vy > 0) for (const p of PLATFORMS) {
        if (before <= p.y && cat.y >= p.y && cat.x >= p.x1 && cat.x <= p.x2) {
          cat.y = p.y; cat.vy = 0; cat.on = p.id;
          if (p.y - cat.from > 260 && !this.scold && !this.inquiry && !this.night) { this.animate('splat', 0.7); this.dignity = 3; this.think('...did anyone see that?', 2); this.emit('flump'); }
          else if (!cat.anim) this.animate('land', 0.18);
           this.emit('land'); break;
        }
      }
    }
  }

  act(dt, input) {
    const { cat, owner } = this;
    const act = this.available();
    if (act?.kind === 'tap') {
      if (input.actPressed) act === Game.CHATTER ? this.chatter() : this.saveFace();
      else if (cat.settled) this.settle(ACT[cat.settled], dt);
      return;
    }
    if (cat.settled) {
      if (input.actPressed) { this.stand(); return; }
      this.settle(act, dt);
      return;
    }
    if (this.active && ACT[this.active]?.naughty && !input.act) this.lastCrime = { id: this.active, x: cat.x, t: 1.3 };
    if (!act || (act.kind === 'hold' && !input.act)) { this.stopHold(); return; }
    if (act.kind === 'settle') {
      if (!input.actPressed) return;
      cat.settled = act.id; cat.settledT = 0; cat.vx = 0; this.stopHold();
      this.progress[act.id] = 0;
      if (act.id === 'box') { cat.x = SPOT.box; cat.hidden = true; this.think('If I fits, I sits.'); }
      if (act.id === 'lap') { cat.x = owner.x + 8; cat.y = 512; this.speak('Oh! Hello, you.'); this.animate('biscuits', 4); this.emit('purr'); }
      if (act.id === 'sun') { this.flop(this.flops++ % FLOPS.length); this.think('Warm. Mine.'); this.emit('purr'); }
      if (act.id === 'tv' && owner.task !== 'tv') this.think('Nobody’s watching. It’s the principle.');
      return;
    }
    if (this.active !== act.id) {
      // A new hold needs a fresh press, so finishing one crime never starts the next.
      if (!input.actPressed) return;
      this.active = act.id;
      this.emit('begin', { act });
    }
    const target = { glass: SPOT.glass, plate: SPOT.plate, vase: SPOT.vase, plant: SPOT.plant, bird: SPOT.bird, scratch: 960, bowl: SPOT.bowl, bump: owner.x }[act.id];
    if (Math.abs(target - cat.x) > 4) cat.dir = Math.sign(target - cat.x);
    this.progress[act.id] = (this.progress[act.id] || 0) + dt;
    if (act.naughty && this.canSee()) {
      this.exposed += dt;
      if (this.exposed > 0.3) { this.progress[act.id] /= 2;
        if (act.id === 'plate') { this.props.chicken = false; cat.mouth = 'chicken'; }
        this.caught(act.cost, act.id);
        if (cat.mouth) this.think('Mmf. This isn’t what it looks like.', 2);
        return;
      }
    } else this.exposed = 0;
    if (this.progress[act.id] >= act.time) { this.stopHold(); this.complete(act); }
  }

  complete(act) {
    const { props, cat } = this;
    this.progress[act.id] = 0;
    switch (act.id) {
      case 'bump':
        this.cooldown.bump = 9; this.changeAffection(7); this.changePatience(5);
        this.speak('Aw, hi, sweetie.'); this.react('melt', 1.6); this.emit('purr'); return;
      case 'bowl':
        this.cooldown.bowl = 30;
        this.owner.plan = [{ go: SPOT.bowl + 95 }, { do: 'fill', t: 2.2, then: 'bowl' }];
        this.speak('Okay, okay, I’m coming!'); this.emit('meow'); return;
      case 'bird': this.bird = { here: false, t: 14 }; this.think('And STAY out.'); this.changeAffection(2); break;
      case 'glass': this.crash('glass', 1552, 520); break;
      case 'vase': this.crash('vase', 1490, 190); break;
      case 'plate': props.chicken = false; this.changePatience(-3); this.think('Oh, was this yours?');
        this.animate('gulp', 1.2); this.emit('munch');
        if (this.owner.task === 'eat') { this.react('baffled', 2.6); this.speak('...didn’t I have chicken?', 2.6); }
        break;
      case 'scratch': this.cooldown.scratch = 20; this.changePatience(-3); this.think('Much better. It looked far too new.'); break;
      case 'plant': props.plant = false; cat.dirty = true; this.messes.push({ id: 'plant', x: SPOT.plant + 70 }); this.changePatience(-3); this.think('Fascinating. Dirt.'); break;
    }
    this.finish(act);
  }

  settle(act, dt) {
    const { cat, owner } = this;
    const p = this.progress[act.id] || 0;
    let counts = true;
    if (act.id === 'sun') {
      const sun = this.sunbeam();
      if (!sun || cat.x < sun.x1 || cat.x > sun.x2) { this.stand(); this.think('The warm moved. Nobody asked me.'); return; }
      this.changePatience(1.6 * dt);
      if (cat.settledT > 3.5 && this.canSee() && !this.scold && !this.inquiry && !owner.react && this.photoWait <= 0) this.takePhoto();
    } else if (act.id === 'box') this.changePatience(0.6 * dt);
    else if (act.id === 'lap') {
      this.changeAffection(2.2 * dt); this.changePatience(1.8 * dt);
      const passed = s => cat.settledT > s && cat.settledT - dt <= s;
      if (passed(1.8) && this.sneeze === null) this.speak('Ow. Claws. Ow. Thank you.', 2.2);
      if (passed(11) && this.sneeze === null) { owner.dozing = true; owner.sayT = 0; this.think('Got one.', 3); }
    }
    else if (act.id === 'tv') counts = owner.task === 'tv' && owner.sitting && !this.scold;
    if (!counts || p >= act.time) return;
    this.progress[act.id] = p + dt;
    if (this.progress[act.id] < act.time) return;
    this.finish(act);
    this.progress[act.id] = act.time;
    if (act.id === 'tv') {
      this.cooldown.tv = 15; this.changePatience(-6); this.speak('Down in front!'); this.think('You’re welcome.');
      this.stand();
    }
    if (act.id === 'lap') this.think('Nobody moves.');
    if (act.id === 'sun') this.think('Zzz...', 3);
  }

  // Nobody can walk past a sleeping cat without taking its picture.
  takePhoto() {
    this.photoWait = 60;
    this.react('photo', 3); this.speak('Look at that little face.', 2.6);
    this.changeAffection(6); this.changePatience(4);
    this.attention = { state: 'away', t: 6 };
    this.emit('photo');
    this.film([{ who: 'owner', length: 1.3, hold: true }, { who: 'cat', length: 1.6, hold: true, caption: 'My good side, please.' }]);
  }

  moveFalling(dt) {
    for (const f of [...this.falling]) {
      f.vy += GRAVITY * dt; f.y += f.vy * dt; f.spin += dt * 7;
      if (f.y >= FLOOR) { this.falling.splice(this.falling.indexOf(f), 1); this.land(f); }
    }
  }

  updateAttention(dt) {
    const a = this.attention;
    if (this.inquiry) {
      if ((this.inquiry.t -= dt) <= 0) this.judge();
      return;
    }
    if (this.scold) { a.state = 'watching'; return; }
    if (this.lapped()) { a.state = 'away'; a.t = 4; return; }
    if ((a.t -= dt) > 0) return;
    if (a.state === 'away') Object.assign(a, { state: 'suspicious', t: 0.9 });
    else if (a.state === 'suspicious') Object.assign(a, { state: 'watching', t: this.between(1.4, 2.4) });
    else {
      // A loved cat is checked on less often.
      const absorbed = ['window', 'water', 'eat'].includes(this.owner.task) ? 1.25 : 1;
      Object.assign(a, { state: 'away', t: this.between(3.6, 6.5) * absorbed * (this.isGroggy() ? 1.35 : 1) * (0.8 + this.affection / 250) });
    }
  }

  walk(x, speed, dt) {
    const o = this.owner, d = x - o.x;
    o.sitting = false; o.walking = true;
    if (Math.abs(d) > 2) o.dir = Math.sign(d);
    o.x += clamp(d, -speed * dt, speed * dt);
    if (Math.abs(x - o.x) < 2) { o.walking = false; return true; }
    return false;
  }

  updateOwner(dt) {
    const { owner, cat } = this;
    owner.walking = false;
    if (cat.carried) {
      const there = this.walk(SPOT.post - 60, 250, dt);
      cat.x = owner.x + owner.dir * 64; cat.y = FLOOR - 165; cat.dir = owner.dir;
      if (there) {
        Object.assign(cat, { carried: false, x: SPOT.post - 10, y: FLOOR - 60, vy: 0, on: null, dir: 1 });
        this.animate('sulk', 5); // back turned, on principle
        this.changePatience(6);
        this.speak('Scratch THIS. Please.'); this.think('This changes nothing.');
        this.attention = { state: 'away', t: 5 };
        owner.plan = [];
      }
      return;
    }
    if (this.scold) { this.chase(dt); return; }
    if (this.inquiry || owner.react && owner.react !== 'baffled' && !owner.sitting) return; // frozen, listening
    if (!owner.plan.length) this.choosePlan();
    const step = owner.plan[0];
    if ('go' in step) {
      owner.task = 'walk';
      if (this.walk(step.go, 200, dt)) owner.plan.shift();
      return;
    }
    if (owner.task !== step.do) {
      owner.task = step.do;
      if (step.do === 'eat' && !this.props.chicken) { this.props.chicken = this.props.plate = true; }
      if (step.sit) owner.dir = 1;
      if (step.do === 'fill') owner.dir = -1;
    }
    owner.sitting = !!step.sit;
    if (this.lapped()) return; // a hostage does not get up
    if ((step.t -= dt) > 0) return;
    owner.plan.shift();
    if (step.then === 'bowl') { this.changePatience(-4); this.speak('It was almost full!'); this.think('Almost.'); this.finish(ACT.bowl); }
    if (step.then === 'tidy') {
      this.messes = this.messes.filter(m => m !== step.mess);
      this.respawn[step.mess.id] = 14;
    }
  }

  choosePlan() {
    const { owner } = this;
    const mess = this.messes[0];
    if (mess) { owner.plan = [{ go: mess.x + (owner.x > mess.x ? 60 : -60) }, { do: 'sweep', t: 2.8, then: 'tidy', mess }]; return; }
    const r = ROUTINES[this.routine = (this.routine + 1) % ROUTINES.length];
    const seated = (task, t) => [{ go: SPOT.sofa }, { do: task, t, sit: true }];
    owner.plan = {
      tv: () => seated('tv', 17), eat: () => seated('eat', 17), phone: () => seated('phone', 13),
      window: () => [{ go: SPOT.window }, { do: 'window', t: 7 }],
      water: () => [{ go: SPOT.plant + 85 }, { do: 'water', t: 5 }],
    }[r]();
  }

  chase(dt) {
    const { owner, cat, scold } = this;
    if (scold.line && scold.t > 1.2 && !cat.mouth) { this.speak(scold.line, 2.4); scold.line = null; }
    scold.t += dt;
    owner.task = 'scold';
    const giveUp = line => {
      this.scold = null; owner.plan = []; this.speak(line);
      this.attention = { state: 'away', t: 5 }; this.emit('escaped');
      this.react('facepalm', 2.2); this.swallow();
    };
    if (scold.t < 0.7) { owner.dir = Math.sign(cat.x - owner.x) || 1; return; }
    if (cat.hidden) { if (scold.t > 1.5) giveUp('...where did that cat go?'); return; }
    const close = Math.abs(cat.x - owner.x) < 60;
    if (!close) this.walk(cat.x, 215, dt);
    if (close && cat.y > 320) {
      this.stand();
      this.scold = null;
      Object.assign(cat, { carried: true, on: null, vx: 0, vy: 0 });
      this.speak(cat.mouth ? 'Give me that. Come here.' : 'Come here, you.'); this.think('Unhand me.');
      if (cat.mouth) { cat.mouth = null; this.props.chicken = this.props.plate = true; }
      this.emit('grabbed');
    } else if (close && scold.t > 3) giveUp('How did you even get up there?');
    else if (scold.t > 7) giveUp('Ugh. Fine. You win.');
  }
}
Game.BUMP = { id: 'bump', name: 'Head bump', verb: 'Head bump', kind: 'hold', time: 0.5 };

Game.CHATTER = { id: 'chatter', name: 'Gesundheit', verb: 'Chatter back!', kind: 'tap', time: 1 };
Game.DIGNITY = { id: 'dignity', name: 'Dignity Recovery', verb: 'Act natural', kind: 'tap', time: 1 };
Game.BED = { id: 'bed', name: 'Bedtime', verb: 'Flop on the human', kind: 'settle', time: 4 };

Object.assign(NK, { Game, ACT, readTime, lasting });
}
