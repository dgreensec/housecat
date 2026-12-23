// The controls in the point-and-click chapters: five verbs, the bag, the note of goals, hints and close-ups.
{
const NK = globalThis.NK ||= {};
const { CLOSEUPS, VERBS, tryVerb, the, phrase, audio } = NK;
const { make, button, svg, ink } = NK.kit;
const $ = id => document.getElementById(id);
const SLOTS = 10;

// What the bag shows. Chapters add their own.
const ICONS = Object.assign(NK.ICONS ||= {}, {
  cushion: `<rect x="6" y="18" width="52" height="30" rx="12" fill="#e6a39c" ${ink}/><circle cx="21" cy="33" r="3" fill="#cf5a52"/><circle cx="32" cy="33" r="3" fill="#cf5a52"/><circle cx="43" cy="33" r="3" fill="#cf5a52"/>`,
  cracker: `<rect x="12" y="12" width="40" height="40" rx="6" fill="#e0b676" ${ink}/><g fill="#9a6238"><circle cx="24" cy="24" r="2.6"/><circle cx="40" cy="24" r="2.6"/><circle cx="24" cy="40" r="2.6"/><circle cx="40" cy="40" r="2.6"/><circle cx="32" cy="32" r="2.6"/></g>`,
  feather: `<path d="M12 52Q12 18 50 10 50 44 20 46" fill="#cf5a52" ${ink}/><path d="M8 58 40 22" fill="none" ${ink}/>`,
  remote: `<rect x="20" y="5" width="24" height="54" rx="7" fill="#4f4465" ${ink}/><circle cx="32" cy="15" r="4" fill="#e0604f"/><g fill="#fff"><circle cx="27" cy="27" r="2.6"/><circle cx="37" cy="27" r="2.6"/><circle cx="27" cy="36" r="2.6"/><circle cx="37" cy="36" r="2.6"/><circle cx="27" cy="45" r="2.6"/><circle cx="37" cy="45" r="2.6"/></g>`,
  thread: `<circle cx="30" cy="30" r="20" fill="#e5a892" ${ink}/><path d="M14 24Q30 14 46 26M12 34Q30 24 48 36M20 44Q32 36 44 42M44 44Q60 48 56 58" fill="none" ${ink}/>`,
  phone: `<rect x="17" y="5" width="30" height="54" rx="6" fill="#4f4465" ${ink}/><rect x="21" y="12" width="22" height="36" rx="2" fill="#8fc9d2"/>`,
});
const line = `fill="none" ${ink}`;
// The verbs, and the three buttons over the room.
const PICTURES = {
  sniff: `<ellipse cx="22" cy="42" rx="15" ry="13" fill="#fff" ${ink}/><ellipse cx="42" cy="42" rx="15" ry="13" fill="#fff" ${ink}/><path d="M21 22q11-6 22 0 1 10-11 16-12-6-11-16z" fill="#e98b80" ${ink}/><path d="M32 38v8M3 34l9 3M2 46l10-1M61 34l-9 3M62 46l-10-1M18 14q-5-5 0-10M46 14q5-5 0-10" ${line}/>`,
  meow: `<path d="M6 10h52v36H34L20 58V46H6z" fill="#fff" ${ink}/><path d="M18 21q14-7 28 0-1 18-14 18T18 21z" fill="#b33c42" ${ink}/><path d="M23 21l3 6 3-7M35 20l3 7 3-6" fill="#fff" stroke="#2a1c3d" stroke-width="2" stroke-linejoin="round"/>`,
  paw: `<path d="M18 62V34Q12 14 32 12 52 14 46 34v28" fill="#b08d6b" ${ink}/><path d="M19 50h14M19 58h10" stroke="#6b4c39" stroke-width="5"/><path d="M26 14v12M38 14v12" ${line}/><path d="M20 12 17 3M32 9V1M44 12l3-9" ${line}/>`,
  shove: `<path d="M2 58h34v-6H2z" fill="#a86a42" ${ink}/><g transform="rotate(28 44 34)"><path d="M32 20h22v26H32z" fill="#fff" ${ink}/><path d="M54 26q9 0 9 7t-9 7" ${line}/><path d="M34 30h18v6H34z" fill="#2f7a74"/></g><path d="M2 26h16M2 38h12M8 14h12" ${line}/>`,
  pounce: `<path d="M6 40Q12 10 38 22" ${line} stroke-dasharray="1 9"/><path d="M4 48h56v10H4z" fill="#3f7fa6" ${ink}/><path d="M30 20l2-13 9 6h8l9-6 1 14q3 21-14 21T30 20z" fill="#b08d6b" ${ink}/><path d="M38 25v3M51 25v3M42 34l3 2 3-2" ${line}/>`,
  find: `<path d="M4 32Q32 4 60 32 32 60 4 32z" fill="#e9d36c" ${ink}/><ellipse cx="32" cy="32" rx="5" ry="13" fill="#2a1c3d"/>`,
  hint: `<path d="M16 42Q2 38 8 26 10 10 26 14 40 2 50 16 64 22 56 36 48 48 34 42 26 50 16 42z" fill="#fff" ${ink}/><circle cx="18" cy="54" r="4" fill="#fff" ${ink}/><path d="M28 22q8-6 8 2-1 4-5 6" ${line}/><circle cx="31" cy="36" r="2" fill="#2a1c3d"/>`,
  menu: `<path d="M12 18h40M12 32h40M12 46h40" fill="none" stroke="#2a1c3d" stroke-width="7" stroke-linecap="round"/>`,
};
const picture = body => svg('0 0 64 64', body);

// NK.storyUI is given: story, a function that returns the chapter being played. heard: which cupboard
// clues are known. sound and sniff: what those buttons do. leave: back to the title screen.
NK.storyUI = ({ story, heard, sound, sniff, leave }) => {
  let verb = VERBS[0], holding = null, target = null, doing = '', acted = false, misses = 0, drawn = '', onClose = null, fresh = null, opened = 0;
  const box = $('closeup'), body = $('closeup-body');
  function open(title, node) {
    opened++;
    const s = story(), words = document.createTreeWalker(node, NodeFilter.SHOW_TEXT); title = s.named(title);
    while (words.nextNode()) words.currentNode.data = s.named(words.currentNode.data); // the notes know the cat's name too
    body.replaceChildren(make('header', {}, make('h2', { textContent: title }), button('Close', close)), node);
    if (!box.open) box.showModal();
    box.scrollTop = 0;
  }
  function close() { if (box.open) box.close(); }
  // Solved: close once the last words have been read, unless the player got there first.
  function closeAfter(msg) { const mine = opened; setTimeout(() => { if (opened === mine) close(); }, NK.readTime(msg.textContent) * 1000); }
  box.addEventListener('click', e => { if (e.target === box) close(); });
  box.addEventListener('close', () => { const f = onClose; onClose = null; f?.(); });
  const kit = { story, heard, open, close, closeAfter, whenClosed: f => { onClose = f; } };
  const show = what => CLOSEUPS[what](kit);

  // ---------- doing things ----------
  const nameOf = id => the(story().spots().find(p => p.id === id).name);
  const itemName = id => the(story().tables.ITEMS[id].name);
  function pickVerb(v) { audio.wake(); verb = v; holding = null; if (!story().walk.length) doing = ''; }
  function tapSpot(spot) {
    const s = story(); if (s.busy()) return;
    target = spot.id; acted = true;
    if (holding) { const item = holding; holding = null; doing = phrase(`Use ${itemName(item)} on`, nameOf(spot.id)); s.use(item, spot.id); return; }
    const v = verb; verb = VERBS[0]; // back to sniffing, so nothing gets shoved by surprise
    doing = phrase(v.say, nameOf(spot.id));
    if (!tryVerb(s, spot.id, v, misses)) misses++;
  }
  function tapItem(id) {
    const s = story(); if (s.busy()) return;
    audio.wake(); doing = ''; target = null;
    if (holding && holding !== id) { s.mix(holding, id); holding = null; } else holding = holding ? null : id;
  }
  function lookCloser() {
    const { look, opens } = story().tables.ITEMS[holding]; holding = null;
    if (opens) show(opens); else story().think(typeof look === 'function' ? look(story()) : look);
  }

  // ---------- what is on screen ----------
  $('verbs').append(...VERBS.map(v => { const b = make('button', { type: 'button', innerHTML: `<i>${picture(PICTURES[v.id])}</i><span>${v.name}</span>`, onclick: () => pickVerb(v) }); b.dataset.verb = v.id; return b; }));

  // The line that says what is about to happen, and any buttons that go with it.
  function sentence(s, busy, aiming) {
    const on = target ? nameOf(target) : '...';
    if (aiming) return ['Pull back like a slingshot, then let go', button('Never mind', () => s.cancelAim())];
    if (busy && !doing && s.queue.length) return ['Tap the room to read on'];
    if (doing || busy) return [doing];
    if (holding) return [phrase(`Use ${itemName(holding)} on`, on), button('Look closer', lookCloser), button('Put it back', () => { holding = null; })];
    if (target || verb !== VERBS[0]) return [phrase(verb.say, on)];
    return [s.idleLine?.() || (acted || s.played > 60 ? `${verb.say} ...` : 'Pick a move, then tap something')];
  }
  function refresh() {
    const s = story(), items = s.tables.ITEMS, aiming = !!s.leap && !s.leap.flying, busy = s.busy() && !aiming;
    if (target && !s.spots().some(p => p.id === target)) target = null;
    if (holding && !s.has(holding)) holding = null;
    if (doing && !s.walk.length && !s.arrived && !s.pending && !busy) { doing = ''; target = null; }
    const key = JSON.stringify([verb.id, holding, target, doing, busy, busy && s.queue.length > 0, aiming, acted, fresh, s.idleLine?.(), s.bag, s.goals().map(g => g.done)]);
    if (key === drawn) return;
    drawn = key;
    const [say, ...extra] = sentence(s, busy, aiming);
    $('what').textContent = say; $('extra').replaceChildren(...extra);
    $('story').classList.toggle('waiting', busy || aiming);
    for (const b of $('verbs').children) b.setAttribute('aria-pressed', !holding && b.dataset.verb === verb.id);
    $('bag').replaceChildren(...s.bag.map(id => {
      const b = make('button', { type: 'button', className: `item${holding === id ? ' on' : ''}${fresh === id ? ' new' : ''}`, innerHTML: `${picture(ICONS[id])}<span>${items[id].name}</span>`, onclick: () => tapItem(id) });
      b.setAttribute('aria-pressed', holding === id); return b;
    }), ...Array.from({ length: Math.max(0, SLOTS - s.bag.length) }, () => make('div', { className: 'slot' })));
    $('goals').className = s.tables.STRIKE ? 'strike' : ''; $('note-title').textContent = s.tables.STRIKE ? 'Has to go:' : 'Still to do:';
    $('goals').replaceChildren(...s.goals().map(g => { const li = make('li', { className: g.done ? 'done' : '', textContent: g.name }); li.setAttribute('aria-label', `${g.name}: ${g.done ? 'done' : 'not yet'}`); return li; }));
  }

  // Hints are only ever asked for: first which problem, then one line at a time.
  function showHints(goal = null) {
    const s = story(), root = make('div', { className: 'hints' }), open_ = s.goals().filter(g => !g.done);
    if (!goal && open_.length > 1) {
      root.append(make('p', { textContent: 'I shall sleep on it. What are we stuck on?' }), ...open_.map(g => button(g.name, () => showHints(g.id), 'main')));
      open('Think about it', root); return;
    }
    goal ||= open_[0]?.id;
    const { shown, more } = s.hints(goal), names = ['A nudge', 'A bigger nudge', 'The answer'];
    root.append(...(shown.length ? shown.map((t, i) => make('div', { className: 'hint' }, make('strong', { textContent: names[i] }), make('p', { textContent: t }))) : [make('p', { textContent: 'There are three dreams about this. The first is only a nudge, and the last is the answer.' })]));
    if (more) root.append(button(['Give me a nudge', 'A bigger nudge', 'Just tell me the answer'][shown.length], () => { s.askHint(goal); showHints(goal); }, shown.length === 2 ? '' : 'main'));
    root.append(button('I’ll work it out', close));
    open('Think about it', root);
  }

  function showMenu() {
    const label = () => (audio.muted ? 'Turn sound on' : 'Turn sound off'), b = button(label(), () => { sound(); b.textContent = label(); });
    open('Menu', make('div', { className: 'menu' }, button('Keep playing', close, 'main'), b, button('Back to the title screen', leave)));
  }
  const tool = (id, name, run) => make('button', { type: 'button', id: `tool-${id}`, innerHTML: `${picture(PICTURES[id])}<span>${name}</span>`, onclick: () => { audio.wake(); run(); } });
  $('tools').append(tool('find', 'Find', sniff), tool('hint', 'Hint', () => { if (!story().busy()) showHints(); }), tool('menu', 'Menu', showMenu));

  return {
    refresh, tapSpot, show, close,
    // The mouse is over something, or the arrow keys have reached it.
    aimAt(id) { if (!doing) target = id; },
    go() { const spot = story().spots().find(p => p.id === target); if (spot) tapSpot(spot); },
    pickVerb(n) { if (VERBS[n] && !story().busy()) pickVerb(VERBS[n]); },
    gained(id) { fresh = id; setTimeout(() => { fresh = null; }, 1200); },
    get open() { return box.open; }, get picked() { return target; }, get holding() { return holding; },
    clear() { holding = target = null; verb = VERBS[0]; doing = drawn = ''; acted = false; },
    drop() { holding = target = null; doing = ''; },
  };
};
}
