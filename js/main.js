// Input, camera, sound and the screens around the room.
{
const { Game, ACTS, ACT, W, H, clockText, drawRoom, drawScene, drawShot, focus, audio } = globalThis.NK;
const $ = id => document.getElementById(id);
const KEY = 'no-kitty-save-1';
const canvas = $('view'), c = canvas.getContext('2d'), room = document.createElement('canvas');
const motion = matchMedia('(prefers-reduced-motion: reduce)');

const load = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; } };
const store = () => { try { localStorage.setItem(KEY, JSON.stringify(game.save())); } catch { /* private window: play on without saving */ } };
const saved = load();
// Close-ups are camera work, so they are off for anyone who asked for less motion.
const newGame = data => { const g = new Game(data); g.closeups = !motion.matches; return g; };
let game = newGame(saved);
motion.addEventListener('change', () => { game.closeups = !motion.matches; story.calm(motion.matches); });
let playing = false, camera = 700, scale = 1, dpr = 1, shake = 0, fade = 0, particles = [], hint = '', hintT = 0;

// ---------- input ----------
const held = new Set(), pressed = new Set();
const KEYS = { ArrowLeft: 'left', a: 'left', ArrowRight: 'right', d: 'right', ArrowUp: 'jump', w: 'jump', ' ': 'jump', ArrowDown: 'down', s: 'down', e: 'act', Enter: 'act' };
const press = k => { if (!held.has(k)) pressed.add(k); held.add(k); };
const keyOf = e => KEYS[e.key.length === 1 ? e.key.toLowerCase() : e.key];
addEventListener('keydown', e => {
  if (e.metaKey || e.ctrlKey || e.altKey) return;
  if (story.on) { story.key(e); return; }
  if (!playing) return;
  // Leave Space and Enter to a button that has keyboard focus.
  if (e.target.closest?.('button') && (e.key === ' ' || e.key === 'Enter')) return;
  const k = keyOf(e);
  if (k) { e.preventDefault(); press(k); return; }
  if (e.repeat) return;
  if (e.key.toLowerCase() === 'm') game.meow();
  if (e.key.toLowerCase() === 'f') game.innocent();
  if (e.key.toLowerCase() === 'l') showList();
});
addEventListener('keyup', e => { const k = keyOf(e); if (k) held.delete(k); });
const letGo = () => { held.clear(); document.querySelectorAll('.on').forEach(b => b.classList.remove('on')); };
addEventListener('blur', letGo);
document.addEventListener('visibilitychange', () => { if (document.hidden) { letGo(); if (story.on) story.save(); else if (playing) store(); } });
for (const b of document.querySelectorAll('[data-hold]')) {
  const k = b.dataset.hold;
  b.addEventListener('pointerdown', e => { e.preventDefault(); audio.wake(); try { b.setPointerCapture(e.pointerId); } catch { /* pointer already gone */ } press(k); b.classList.add('on'); });
  for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) b.addEventListener(type, () => { held.delete(k); b.classList.remove('on'); });
  b.addEventListener('keydown', e => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); press(k); } });
  b.addEventListener('keyup', e => { if (e.key === ' ' || e.key === 'Enter') held.delete(k); });
  b.addEventListener('contextmenu', e => e.preventDefault());
}
// Fire on touch-down, since the escape window is short. Keyboard activation arrives as a click with detail 0.
for (const [id, run] of [['meow', () => game.meow()], ['innocent', () => game.innocent()]]) {
  $(id).addEventListener('pointerdown', e => { e.preventDefault(); audio.wake(); if (playing) run(); });
  $(id).addEventListener('click', e => { if (e.detail === 0 && playing) run(); });
}
$('list').addEventListener('click', () => showList());
function toggleSound() {
  audio.muted = !audio.muted;
  $('sound').textContent = audio.muted ? 'Sound off' : 'Sound on'; $('sound').setAttribute('aria-pressed', audio.muted);
}
$('sound').addEventListener('click', toggleSound);

// ---------- screens ----------
const panel = $('panel');
let onClose = null;
function show(html, actions, close = null) {
  playing = false; letGo(); onClose = close;
  $('content').innerHTML = html + '<div class="row"></div>';
  const row = $('content').lastElementChild;
  actions.forEach(([label, run], i) => {
    const b = document.createElement('button'); b.type = 'button'; b.textContent = label; if (!i) b.className = 'main';
    b.addEventListener('click', () => { audio.wake(); onClose = null; panel.close(); run(); }); row.append(b);
  });
  if (!panel.open) panel.showModal();
  panel.scrollTop = 0; row.firstElementChild.focus({ preventScroll: true });
}
panel.addEventListener('cancel', e => { if (!onClose) e.preventDefault(); });
panel.addEventListener('close', () => { if (onClose) { const f = onClose; onClose = null; f(); } });
const play = () => { playing = true; pressed.clear(); last = performance.now(); };

const crimes = () => `<ul class="crimes">${ACTS.map(a => `<li class="${game.done.has(a.id) ? 'done' : ''}"><b class="tag">${game.done.has(a.id) ? 'Done' : 'To do'}</b><strong>${a.name}</strong><span>${a.hint}</span></li>`).join('')}</ul>`;
const diary = () => game.diary.length
  ? `<dl class="diary">${game.diary.map(d => `<dt>${clockText(d.clock)}</dt><dd>${d.text}</dd>`).join('')}</dl>`
  : '<p>The diary is empty. Suspiciously well-behaved.</p>';
const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;
const totals = () => `<p>${plural(game.treats, 'treat')}. Caught ${plural(game.caughtCount, 'time')} today. ${plural(game.cleanCount, 'perfect crime')}.</p>`;

function showFreePlay() {
  const back = game.done.size > 0 || game.day > 1 || saved.clock > NK.DAY_START;
  show(`<h2>Free play</h2>
    <p>Finish ${ACTS.length} cat crimes, and do the naughty ones while the human isn’t looking.</p>
    <dl class="how">
      <dt class="key-only">Arrows or WASD</dt><dd class="key-only">Walk, jump and drop down</dd>
      <dt class="key-only">Hold E</dt><dd class="key-only">Do the crime you’re standing next to</dd>
      <dt class="touch-only">Yellow button</dt><dd class="touch-only">Hold it to do the crime you’re next to</dd>
      <dt>Innocent face</dt><dd>Press it when you’re caught and all is forgiven. If they’re only looking, it’s a slow blink</dd>
      <dt>Freeze</dt><dd>Let go when they look over, then don’t move</dd>
      <dt>Break something</dt><dd>Then run. Far from the scene, you’re not a suspect</dd>
      <dt>Sneezes</dt><dd>When the human sneezes, chatter back. They love it</dd>
      <dt>Patience</dt><dd>At zero, you go in the hallway. Laps and naps win it back</dd>
    </dl>`,
  back ? [[`Continue day ${game.day}`, play], ['Start over', () => { game = newGame(); store(); play(); }], ['Back', story.title]] : [['Be a cat', play], ['Back', story.title]]);
}
function showList() {
  if (!playing) return;
  show(`<h2>Crimes: ${game.done.size} of ${ACTS.length}</h2>${crimes()}`, [['Back to it', play], ['Leave free play', () => { store(); story.title(); }]], play);
}
const showHallway = () => show(`<h2>You are in the hallway</h2><p>The human ran out of patience. The door is closed, and this is the worst thing that has ever happened to anyone.</p>`,
  [['Scream until they open it', () => { game.leaveHallway(); audio.play('meow'); store(); play(); }]]);
const showDayEnd = () => show(`<h2>Day ${game.day}: Dear diary</h2>${diary()}${totals()}<p>${ACTS.length - game.done.size ? `${plural(ACTS.length - game.done.size, 'crime')} left for tomorrow.` : 'Every crime is done. Tomorrow, encores.'}</p>`,
  [['Do it all again', () => { game.nextDay(); store(); play(); }]]);
function showWon() {
  const rank = game.affection >= 70 ? ['The Beloved Baby', 'They know what you did. They took a photo of it.']
    : game.affection >= 40 ? ['The Household Dictator', 'The human now asks before using the sofa.'] : ['The Agent of Chaos', 'Little remains of the living room. You are still fed.'];
  show(`<h2>All ${ACTS.length} crimes, day ${game.day}</h2><p><strong>${rank[0]}.</strong> ${rank[1]}</p>${diary()}${totals()}`,
    [['Keep ruling', () => { game.nextDay(); store(); play(); }], ['Start over', () => { game = newGame(); store(); play(); }]]);
}

// ---------- frame ----------
function resize() {
  const r = $('stage').getBoundingClientRect(); if (!r.width || !r.height) return;
  dpr = Math.min(devicePixelRatio || 1, 2);
  canvas.width = Math.round(r.width * dpr); canvas.height = Math.round(r.height * dpr);
  scale = Math.max(canvas.height / H, canvas.width / W);
  room.width = Math.ceil(W * scale); room.height = Math.ceil(H * scale);
  const rc = room.getContext('2d'); rc.scale(scale, scale); drawRoom(rc);
}
const float = (text, x, y, color = '#fff') => particles.push({ text, x, y, color, life: 1.6 });
const tell = (text, t = 5) => { hint = text; hintT = t; };

function react(e) {
  const { x, y } = game.cat;
  const sound = { grabbed: 'meow', escaped: 'clean', forgiven: 'cute', blink: 'purr', froze: 'clean', dignity: 'cute', thud: 'flump' }[e.type] || e.type;
  audio.play(sound);
  if (e.type === 'done') { float(`+${e.treats} treat${e.treats > 1 ? 's' : ''}`, x, y - 215, '#ffd35c'); if (e.first) tell(`${e.act.name}: done. ${game.done.size} of ${ACTS.length}.`); store(); }
  if (e.type === 'freeze') tell('FREEZE! Don’t move a whisker.', 1.4);
  if (e.type === 'froze' || e.type === 'dignity') float('+1 treat', x, y - 215, '#ffd35c');
  if (e.type === 'blink') float('+6 affection', x, y - 215, '#ff9aa8');
  if (e.type === 'chatter') { float('+10 affection', x, y - 215, '#ff9aa8'); tell('', 0); }
  if (e.type === 'sneeze') tell('The human sneezed. Chatter back!', 3.5);
  if (e.type === 'crash') { float('SMASH!', e.x, 560); if (!motion.matches) shake = .35; tell('Run! Get away from the mess.', 1.8); }
  if (e.type === 'caught') tell('Caught! Make the innocent face, or run.', 4);
  if (e.type === 'clean') float('+2 treats', x, y - 215, '#ffd35c');
  if (e.type === 'night') { fade = 1.4; tell('3:58 AM. Get close and meow until they wake, or hop up and flop on them.', 9); }
  if (e.type === 'woken') tell('', 0);
  if (e.type === 'thud' && !motion.matches) shake = .12;
  if (e.type === 'photo') float('+6 affection', x, y - 215, '#ff9aa8');
  if (e.type === 'hallway') { store(); showHallway(); }
  if (e.type === 'dayend') { store(); showDayEnd(); }
  if (e.type === 'won') { store(); showWon(); }
}

const set = (el, text) => { if (el.textContent !== text) el.textContent = text; };
const meters = ['affection', 'patience'].map(id => [id, $(id).querySelector('b'), $(id).querySelector('i')]);
function updateHud(dt) {
  for (const [id, n, bar] of meters) { set(n, String(Math.round(game[id]))); bar.style.transform = `scaleX(${game[id] / 100})`; }
  $('patience').classList.toggle('low', game.patience < 25);
  const s = game.scold ? 'watching' : game.attention.state;
  $('watch').dataset.state = s;
  set($('watch'), game.night ? (game.night.awake ? 'Human: barely awake' : 'Human: asleep') : game.cat.carried ? 'You’ve been grabbed' : game.scold ? 'NO, KITTY!' : { away: 'Human: not looking', suspicious: 'Human: suspicious', watching: 'Human: watching!' }[s]);
  set($('clock'), `Day ${game.day}, ${clockText(game.clock)}`);
  set($('treats'), plural(game.treats, 'treat'));
  set($('list'), `Crimes ${game.done.size}/${ACTS.length}`);
  const act = game.available(), settled = game.cat.settled;
  set($('act').firstElementChild, act?.kind === 'tap' ? act.verb : settled ? 'Get up' : act ? (act.kind === 'hold' ? `Hold: ${act.verb}` : act.verb) : 'Nothing here');
  $('act').setAttribute('aria-disabled', !act);
  $('innocent').querySelector('i').style.transform = `scaleX(${game.faceWait / 12})`;
  $('innocent').classList.toggle('urgent', !!game.scold && !game.faceWait);
  hintT -= dt;
  set($('hint'), hintT > 0 ? hint : act && !settled && !game.done.has(act.id) && ACT[act.id] && !game.active ? act.name : '');
}

function step(dt) {
  const input = { x: (held.has('right') ? 1 : 0) - (held.has('left') ? 1 : 0), jump: pressed.has('jump'), down: pressed.has('down'), act: held.has('act') || pressed.has('act'), actPressed: pressed.has('act') };
  pressed.clear();
  if (game.active === 'bird' && Math.floor(game.time) !== Math.floor(game.time + dt)) audio.play('chatter');
  if (game.active === 'scratch' && Math.floor(game.time * 6) !== Math.floor((game.time + dt) * 6)) audio.play('scratch');
  game.update(dt, input);
}

const cam = { k: 0, x: 0, y: 0, size: 300 }; // k: 0 is the normal view, 1 is right up in someone's face
let last = performance.now(), clock = 0, pending = 0, sinceSave = 0;
function frame(now) {
  const dt = Math.min(.1, Math.max(0, (now - last) / 1000)); last = now; clock += dt;
  if (story.on) { story.frame(dt); requestAnimationFrame(frame); return; }
  if (playing) {
    pending += dt;
    while (pending >= 1 / 60 && playing) { pending -= 1 / 60; step(1 / 60); game.drain().forEach(react); }
    if ((sinceSave += dt) > 10) { sinceSave = 0; store(); }
  }
  updateHud(dt);
  particles = particles.filter(p => { p.life -= dt; p.y -= dt * 45; return p.life > 0; });
  shake = Math.max(0, shake - dt);
  const vw = canvas.width / scale, aim = Math.max(0, Math.min(W - vw, game.cat.x + game.cat.dir * vw * .1 - vw / 2));
  camera += (aim - camera) * (1 - Math.exp(-dt * 5)); camera = Math.max(0, Math.min(W - vw, camera));
  const lift = Math.max(0, H - canvas.height / scale), jolt = shake ? Math.sin(clock * 70) * shake * 16 : 0;
  // Close-ups: snap in, ease out. Naps get a slow, gentle version.
  const shot = playing && game.shot, vh = canvas.height / scale, cozy = playing && !motion.matches && ['sun', 'lap', 'bed'].includes(game.cat.settled);
  if (shot || cozy) {
    const f = focus(game, shot ? shot.who : 'cat'), fresh = cam.k < .02, ease = fresh ? 1 : 1 - Math.exp(-dt * (shot ? 20 : 5));
    for (const p of ['x', 'y', 'size']) cam[p] += (f[p] - cam[p]) * ease;
  }
  const near = shot ? 1 : cozy ? .22 : 0;
  cam.k += (near - cam.k) * (1 - Math.exp(-dt * (shot ? 20 : near ? 1.5 : 9)));
  const full = Math.min(vw, vh), zoom = 1 + (Math.max(1, full / cam.size) - 1) * cam.k, w = vw / zoom, h = vh / zoom;
  const mix = (a, b, z) => a + (b - a) * Math.min(1, z * (cozy && !shot ? 2.5 : 1)), clamp = (v, hi) => Math.max(0, Math.min(hi, v));
  const x = clamp(mix(camera + vw / 2, cam.x, cam.k) - w / 2, W - w), y = clamp(mix(lift + vh / 2, cam.y + h * .05, cam.k) - h / 2, H - h), s = scale * zoom;
  c.setTransform(1, 0, 0, 1, 0, 0);
  c.drawImage(room, (-x + jolt) * s, -y * s, W * s, H * s);
  c.setTransform(s, 0, 0, s, (-x + jolt) * s, -y * s);
  fade = Math.max(0, fade - dt);
  drawScene(c, game, { x, y, w, h }, clock, { calm: motion.matches, particles: shot ? [] : particles, playing: playing && !shot, shot: !!shot });
  if (shot) {
    c.setTransform(dpr, 0, 0, dpr, 0, 0); drawShot(c, shot, game.shotLine(), canvas.width / dpr, canvas.height / dpr, clock, motion.matches);
  }
  if (fade) { c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = Math.min(1, fade); c.fillStyle = '#1b1450'; c.fillRect(0, 0, canvas.width, canvas.height); c.globalAlpha = 1; }
  requestAnimationFrame(frame);
}

const watcher = new ResizeObserver(resize); watcher.observe($('stage'));
NK.debug = { get game() { return game; } };
const story = NK.storyView({ canvas, c, room, motion, show, resize, toggleSound, freePlay: showFreePlay, panelOpen: () => panel.open, get scale() { return scale; }, get dpr() { return dpr; } });
// Keep the room covered until its pictures are in, so nothing changes in front of anyone. On a slow line, drawn pieces stand in.
canvas.style.visibility = 'hidden';
Promise.race([NK.picturesReady, new Promise(r => setTimeout(r, 2500))]).then(() => { canvas.style.visibility = ''; });
// The room is kept on a canvas of its own, and the title screen may already be showing the drawn cat.
NK.picturesReady.then(() => { resize(); document.querySelectorAll('[data-cat]').forEach(b => { b.querySelector('img').src = NK.catPicture(b.dataset.cat); }); });
resize(); story.title();
requestAnimationFrame(frame);
}
