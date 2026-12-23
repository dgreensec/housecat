// Plays the point-and-click chapters on the shared canvas: taps, camera, saving and the title screen.
{
const NK = globalThis.NK ||= {};
const { W, H, PLATFORMS, CHAPTERS, CATS, drawScene, drawShot, focus, audio } = NK;
const { plural } = NK.kit;
const KEY = 'no-kitty-story-1';
const $ = id => document.getElementById(id);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const between = (v, lo, hi) => (lo > hi ? (lo + hi) / 2 : clamp(v, lo, hi)); // centred when it can't fit

// stage: the canvas, its size, and the full-screen panel, shared with free play. See main.js.
NK.storyView = stage => {
  const { canvas, c, motion } = stage;
  let tale = null, current = 0, clock = 0, pending = 0, sinceSave = 0;
  let sniff = 0, pan = 0, drag = null, camera = 0, shake = 0, fade = 0, particles = [];
  const lens = { x: 0, y: 0, s: 1, on: null }; // what part of the room is on screen

  // ---------- saving ----------
  // done: chapters finished. heard: cupboard clues, kept for good. tales: progress in each chapter.
  // cat: which cat was chosen.
  const blank = { done: [], heard: [], tales: {}, cat: null };
  let book = (() => { try { return { ...blank, ...JSON.parse(localStorage.getItem(KEY)) }; } catch { return blank; } })();
  if (NK.COATS[book.cat]) NK.dress(book.cat); else book.cat = NK.look.cat;
  function save() {
    if (tale) book.tales[current] = tale.save();
    try { localStorage.setItem(KEY, JSON.stringify(book)); } catch { /* private window: play on without saving */ }
  }

  // ---------- screens ----------
  const chapterOf = id => CHAPTERS.find(k => k.id === id);
  const begun = id => book.tales[id]?.played > 0 && !book.tales[id].flags.won;
  const unlocked = k => k.id === 1 || book.done.includes(k.id - 1);
  function start(id, fresh = false) {
    if (fresh) delete book.tales[id];
    current = id; tale = new (chapterOf(id).Chapter)({ ...book.tales[id], cat: book.cat }); tale.closeups = !motion.matches;
    Object.assign(NK.debug, { tale, ui, lens });
    pan = sniff = shake = fade = pending = 0; particles = []; drag = null;
    document.body.classList.remove('title'); document.body.classList.add('story'); ui.clear(); stage.resize();
    camera = tale.cat.x - canvas.width / stage.scale / 2; save();
  }
  function leave() { save(); tale = null; ui.close(); document.body.classList.remove('story'); stage.resize(); title(); }

  function title() {
    document.body.classList.add('title');
    const next = CHAPTERS.find(k => unlocked(k) && !book.done.includes(k.id)), fresh = !book.done.length && !begun(1);
    const list = CHAPTERS.map(k => {
      const state = book.done.includes(k.id) ? 'Done' : begun(k.id) ? 'In progress' : unlocked(k) ? 'Next' : 'Locked';
      return `<li class="${state === 'Done' ? 'done' : ''}"><b class="tag">${state}</b><strong>Chapter ${k.id}: ${k.name}</strong>${state === 'Done' ? '' : `<span>${unlocked(k) ? k.about : 'Finish the chapter before it first.'}</span>`}</li>`;
    }).join('');
    stage.show(`<h1>No Kitty!</h1><p>You live here. So do two humans. Every puzzle has to be solved to move on, and nobody will help you unless you ask.</p>${picker()}<ul class="crimes">${list}</ul>`, [
      ...(next ? [[begun(next.id) ? `Continue chapter ${next.id}` : fresh ? 'Start chapter 1' : `Start chapter ${next.id}`, () => start(next.id)]] : []),
      ...(next && !fresh ? [['Replay or restart a chapter', chapters]] : next ? [] : [['Play a chapter again', chapters]]),
      ['Free play: just be a cat', () => { document.body.classList.remove('title'); stage.freePlay(); }],
    ]);
  }
  // Who to be. The chapters and free play both follow it.
  const picker = () => `<div class="cats" role="group" aria-label="Play as">${CATS.map(({ id, name }) => `<button type="button" data-cat="${id}" aria-pressed="${NK.look.cat === id}"><img src="${NK.catPicture(id)}" alt=""><span><b>${name}</b><span class="about">${NK.COATS[id].about}</span><em>${NK.look.cat === id ? 'Your cat' : 'Choose'}</em></span></button>`).join('')}</div>`;
  $('content').addEventListener('click', e => {
    const id = e.target.closest?.('[data-cat]')?.dataset.cat; if (!id) return;
    NK.dress(id); book.cat = id; save(); NK.repaint(); stage.resize(); title(); audio.play('cute');
    $('content').querySelector(`[data-cat="${id}"]`).focus({ preventScroll: true });
  });
  function chapters() {
    stage.show('<h2>Which chapter?</h2><p>It starts again from the beginning. Chapters you have finished stay finished.</p>',
      [...CHAPTERS.filter(unlocked).map(k => [`${k.id}. ${k.name}`, () => start(k.id, true)]), ['Back', title]]);
  }
  function chapterEnd() {
    const k = chapterOf(current), n = tale.hintsUsed(), next = chapterOf(current + 1);
    if (!book.done.includes(current)) book.done.push(current);
    save();
    stage.show(`<h2>${k.ending || `Chapter ${k.id}: done`}</h2><p>Dear diary,</p><p>${k.diary}</p><p>${plural(Math.max(1, Math.round(tale.played / 60)), 'minute')}. ${n ? `${plural(n, 'hint')} used.` : 'No hints. Not one.'}</p>`,
      [...(next ? [[`On to chapter ${next.id}: ${next.name}`, () => start(next.id, true)]] : []), ['Back to the start', leave]]);
  }

  // ---------- events ----------
  const float = (text, x, y) => particles.push({ text, x, y, color: '#ffd35c', life: 1.6 });
  function react(e) {
    audio.play({ gain: 'cute', goal: 'clean', thud: 'flump', overheard: 'purr', clue: 'cute' }[e.type] || e.type);
    if (e.type === 'gain') ui.gained(e.id);
    if (e.type === 'overheard' && !book.heard.includes(e.clue)) { book.heard.push(e.clue); book.heard.sort(); float('+ a clue', tale.owner.x, 170); }
    if (e.type === 'clue') float('+ noted', tale.cat.x, tale.cat.y - 20);
    if (['gain', 'save', 'goal', 'overheard'].includes(e.type)) save();
    if (['crash', 'thud'].includes(e.type) && !motion.matches) shake = .16;
    if (e.type === 'fade') fade = 1.4;
    if (e.type === 'open') ui.show(e.what);
    if (e.type === 'chapterend') chapterEnd();
  }

  const ui = NK.storyUI({ story: () => tale, heard: () => book.heard, sound: stage.toggleSound, sniff: () => { sniff = 2.6; }, leave });

  // ---------- taps ----------
  const toRoom = e => { const r = canvas.getBoundingClientRect(); return { x: lens.x + (e.clientX - r.left) * stage.dpr / lens.s, y: lens.y + (e.clientY - r.top) * stage.dpr / lens.s }; };
  const live = () => tale && !stage.panelOpen() && !ui.open;
  canvas.addEventListener('pointerdown', e => {
    if (!live() || !e.isPrimary) return;
    e.preventDefault(); audio.wake(); canvas.setPointerCapture(e.pointerId);
    drag = { x: e.clientX, y: e.clientY, pan, far: false, s: lens.s / stage.dpr };
  });
  canvas.addEventListener('pointermove', e => {
    if (!tale) { canvas.style.cursor = ''; return; }
    if (!drag) { if (e.pointerType === 'mouse') { const p = toRoom(e), on = !tale.busy() && live() && tale.spotAt(p.x, p.y); canvas.style.cursor = on ? 'pointer' : 'default'; ui.aimAt(on ? on.id : null); } return; }
    const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
    if (Math.hypot(dx, dy) > 9) drag.far = true;
    if (tale.leap) tale.setAim(-dx * 5.2, -dy * 5.2); // pull back to aim, like a slingshot
    else if (drag.far) pan = drag.pan - dx / drag.s;
  });
  function release(e, lifted) {
    const d = drag; drag = null;
    if (!tale || !d) return;
    if (tale.leap) { if (!tale.leap.flying && !(lifted && tale.launch())) tale.setAim(0, 0); return; }
    if (!lifted || d.far) return;
    const p = toRoom(e), onWords = NK.bubbles().some(b => p.x > b.x && p.x < b.x + b.w && p.y > b.y && p.y < b.y + b.h);
    if ((onWords || tale.busy()) && tale.hush() || onWords) return; // read it: on to the next
    const spot = tale.spotAt(p.x, p.y, 16 / d.s);
    pan = 0;
    if (spot) { ui.tapSpot(spot); return; }
    ui.drop();
    if (tale.busy()) return;
    // Nothing there to use, so stroll over.
    const near = PLATFORMS.filter(q => q.y >= p.y - 45 && p.x >= q.x1 && p.x <= q.x2 && q.id !== 'shelfB').sort((a, b) => a.y - b.y)[0] || PLATFORMS[0];
    tale.goTo({ on: near.id, x: clamp(p.x, near.x1 + 30, near.x2 - 30) });
  }
  canvas.addEventListener('pointerup', e => release(e, true));
  canvas.addEventListener('pointercancel', e => release(e, false));

  // Arrows step through the things in the room, 1 to 5 pick a verb and Enter does it.
  function key(e) {
    if (!live()) return;
    if (tale.leap && !tale.leap.flying) {
      const l = tale.leap, n = 20, by = { ArrowLeft: [-n, 0], ArrowRight: [n, 0], ArrowUp: [0, -n], ArrowDown: [0, n] }[e.key];
      if (by) { e.preventDefault(); tale.setAim(l.vx + by[0], l.vy + by[1]); }
      if (e.key === ' ' && e.target.tagName !== 'BUTTON') { e.preventDefault(); tale.launch(); }
      if (e.key === 'Escape') tale.cancelAim();
      return;
    }
    if (e.key >= '1' && e.key <= '9') ui.pickVerb(e.key - 1);
    if (['Enter', ' '].includes(e.key) && e.target.tagName !== 'BUTTON' && tale.busy()) { e.preventDefault(); tale.hush(); return; }
    if (e.key === 'Enter' && e.target.tagName !== 'BUTTON') ui.go();
    const by = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
    if (!by || tale.busy()) return;
    e.preventDefault();
    const all = [...tale.spots()].sort((a, b) => a.hit[0] - b.hit[0]), i = all.findIndex(s => s.id === ui.picked);
    const spot = all[i < 0 ? (by > 0 ? 0 : all.length - 1) : (i + by + all.length) % all.length], [x, , w] = spot.hit;
    document.activeElement?.blur(); // so that Enter is for the room
    ui.aimAt(spot.id); pan = x + w / 2 - (tale.follow ?? tale.cat.x);
  }

  // ---------- camera ----------
  // The part of the room to show: { x, y } of its corner in room units, and s pixels per unit.
  function view(dt) {
    const cw = canvas.width, ch = canvas.height, { scale } = stage, vw = cw / scale, { cat, shot, leap } = tale;
    const frame = (x, y, s) => ({ x: between(x - cw / s / 2, 0, W - cw / s), y: between(y - ch / s / 2, 0, H - ch / s), s });
    const subject = tale.follow ?? cat.x;
    if (tale.walk.length && !drag) pan *= Math.exp(-dt * 6);
    const aim = between(subject - vw / 2 + pan, 0, W - vw);
    pan = aim - (subject - vw / 2); // never further than the walls
    camera += (aim - camera) * (1 - Math.exp(-dt * (drag ? 30 : 5)));
    if (leap) return frame(1100, 385, Math.min(cw / 800, ch / 600)); // the whole jump has to fit
    if (shot) { const f = focus(tale, shot.who), s = Math.max(scale, Math.min(cw, ch) / f.size); return frame(f.x, f.y + ch / s * .05, s); }
    return { x: between(camera, 0, W - vw), y: Math.max(0, H - ch / scale), s: scale };
  }

  // The buttons and goals lie over the wall: boxes, in room units, for words to keep clear of. k: how badly.
  const cover = (el, seen, k) => { const r = el.getBoundingClientRect(), o = canvas.getBoundingClientRect(); return { x: seen.x + (r.left - o.left) / seen.px, y: seen.y + (r.top - o.top) / seen.px, w: r.width / seen.px, h: r.height / seen.px, k }; };
  // They make way for a close-up, and the goals for the cat, or any words that had nowhere else to go.
  function tidy(shot, note) {
    $('note').classList.toggle('away', [NK.pen.inTheWay(tale)[0], ...NK.bubbles()].some(b => b.x < note.x + note.w && b.x + b.w > note.x && b.y < note.y + note.h && b.y + b.h > note.y));
    $('stage').classList.toggle('shot', shot);
  }

  function frame(dt) {
    clock += dt;
    if (live()) {
      pending += dt;
      while (pending >= 1 / 60 && live()) { pending -= 1 / 60; tale.update(1 / 60); tale.drain().forEach(react); }
      if ((sinceSave += dt) > 10) { sinceSave = 0; save(); }
    } else pending = 0;
    if (!tale) return;
    ui.refresh();
    [sniff, fade, shake] = [sniff, fade, shake].map(v => Math.max(0, v - dt));
    particles = particles.filter(p => { p.life -= dt; p.y -= dt * 45; return p.life > 0; });
    const { shot, leap } = tale, want = view(dt), ease = lens.on === tale ? 1 - Math.exp(-dt * (shot ? 16 : 9)) : 1;
    lens.on = tale;
    for (const k of ['x', 'y', 's']) lens[k] += (want[k] - lens[k]) * ease;
    const { x, y, s } = lens, cw = canvas.width, ch = canvas.height, jolt = shake ? Math.sin(clock * 70) * shake * 16 : 0, calm = motion.matches;
    c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = '#2a1c3d'; c.fillRect(0, 0, cw, ch);
    c.setTransform(s, 0, 0, s, (-x + jolt) * s, -y * s);
    c.save(); c.beginPath(); c.rect(0, 0, W, H); c.clip();
    c.drawImage(stage.room, 0, 0, W, H);
    const seen = { x, y, w: cw / s, h: ch / s, px: s / stage.dpr };
    const note = cover($('note'), seen, .15);
    seen.avoid = [note, cover($('tools'), seen, 1), cover($('line'), seen, 1)];
    drawScene(c, tale, seen, clock, { calm, particles: shot ? [] : particles, playing: false, shot: !!shot, layers: NK.storyLayers(c, tale, seen, clock, { calm, picked: ui.picked, sniff, shot: !!shot }) });
    c.restore(); tidy(!!shot, note);
    if (shot && !leap) {
      c.setTransform(stage.dpr, 0, 0, stage.dpr, 0, 0); drawShot(c, shot, tale.shotLine(), cw / stage.dpr, ch / stage.dpr, clock, calm);
    }
    if (fade) { c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = Math.min(1, fade); c.fillStyle = '#1b1450'; c.fillRect(0, 0, cw, ch); c.globalAlpha = 1; }
    if ($('said').textContent !== tale.cat.thought) $('said').textContent = tale.cat.thought;
  }

  return { get on() { return !!tale; }, title, frame, key, save, calm(v) { if (tale) tale.closeups = !v; } };
};
}
