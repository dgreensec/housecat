// The panel under the room in the point-and-click chapters: choices, the bag, hints and close-ups.
{
const NK = globalThis.NK ||= {};
const { CLOSEUPS, audio } = NK;
const { make, button, svg, ink } = NK.kit;
const $ = id => document.getElementById(id);

// What the bag shows. Chapters add their own.
const ICONS = Object.assign(NK.ICONS ||= {}, {
  cushion: `<rect x="6" y="18" width="52" height="30" rx="12" fill="#e6a39c" ${ink}/><circle cx="21" cy="33" r="3" fill="#cf5a52"/><circle cx="32" cy="33" r="3" fill="#cf5a52"/><circle cx="43" cy="33" r="3" fill="#cf5a52"/>`,
  cracker: `<rect x="12" y="12" width="40" height="40" rx="6" fill="#e0b676" ${ink}/><g fill="#9a6238"><circle cx="24" cy="24" r="2.6"/><circle cx="40" cy="24" r="2.6"/><circle cx="24" cy="40" r="2.6"/><circle cx="40" cy="40" r="2.6"/><circle cx="32" cy="32" r="2.6"/></g>`,
  feather: `<path d="M12 52Q12 18 50 10 50 44 20 46" fill="#cf5a52" ${ink}/><path d="M8 58 40 22" fill="none" ${ink}/>`,
  remote: `<rect x="20" y="5" width="24" height="54" rx="7" fill="#4f4465" ${ink}/><circle cx="32" cy="15" r="4" fill="#e0604f"/><g fill="#fff"><circle cx="27" cy="27" r="2.6"/><circle cx="37" cy="27" r="2.6"/><circle cx="27" cy="36" r="2.6"/><circle cx="37" cy="36" r="2.6"/><circle cx="27" cy="45" r="2.6"/><circle cx="37" cy="45" r="2.6"/></g>`,
  thread: `<circle cx="30" cy="30" r="20" fill="#e5a892" ${ink}/><path d="M14 24Q30 14 46 26M12 34Q30 24 48 36M20 44Q32 36 44 42M44 44Q60 48 56 58" fill="none" ${ink}/>`,
  phone: `<rect x="17" y="5" width="30" height="54" rx="6" fill="#4f4465" ${ink}/><rect x="21" y="12" width="22" height="36" rx="2" fill="#8fc9d2"/>`,
});

// story: a function that returns the chapter being played. heard: which cupboard clues are known.
NK.storyUI = ({ story, heard, sound, menu, sniff }) => {
  let picked = null, holding = null, drawn = '', onClose = null, fresh = null;
  const box = $('closeup'), body = $('closeup-body');
  function open(title, node) {
    const s = story(), words = document.createTreeWalker(node, NodeFilter.SHOW_TEXT); title = s.named(title);
    while (words.nextNode()) words.currentNode.data = s.named(words.currentNode.data); // the notes know the cat's name too
    body.replaceChildren(make('header', {}, make('h2', { textContent: title }), button('Close', close)), node);
    if (!box.open) box.showModal();
    box.scrollTop = 0;
  }
  function close() { if (box.open) box.close(); }
  box.addEventListener('click', e => { if (e.target === box) close(); });
  box.addEventListener('close', () => { const f = onClose; onClose = null; f?.(); });
  const kit = { story, heard, open, close, whenClosed: f => { onClose = f; } };
  const show = what => CLOSEUPS[what](kit);

  function pick(id) { picked = id; drawn = ''; }
  function tapSpot(spot) {
    const s = story(); if (s.busy()) return;
    if (holding) { const item = holding; holding = null; pick(null); s.use(item, spot.id); return; }
    pick(spot.id); // walk over while the player reads the choices
    if (spot.at && !(spot.id === 'box' && s.cat.settled === 'box')) s.goTo(spot.at);
  }

  function refresh() {
    const s = story(), items = s.tables.ITEMS, aiming = s.leap && !s.leap.flying, busy = s.busy() && !aiming;
    if (picked && !s.spots().some(p => p.id === picked)) picked = null;
    if (holding && !s.has(holding)) holding = null;
    const key = JSON.stringify([picked, holding, busy, aiming, s.cat.on, s.bag, s.flags, s.goals().map(g => g.done)]);
    if (key === drawn) return;
    drawn = key;
    const buttons = [], say = t => { $('what').textContent = t; };
    const add = (label, run, cls = '') => buttons.push(button(label, () => { audio.wake(); run(); }, cls));
    if (aiming) { say('Pull back like a slingshot, then let go.'); add('Never mind', () => s.cancelAim()); }
    else if (busy) say('...');
    else if (holding) {
      say(`${items[holding].name}: tap what to use it on.`);
      add('Look closer', () => { const { look, opens } = items[holding]; holding = null; drawn = ''; if (opens) show(opens); else s.think(typeof look === 'function' ? look(s) : look); }, 'main');
      add('Put it away', () => { holding = null; });
    } else if (picked) {
      const id = picked; say(s.spots().find(p => p.id === id).name);
      for (const v of s.verbs(id)) add(v.label, () => s.act(id, v.id), v.id === 'look' ? '' : 'main');
    } else say(s.idleLine?.() || 'Tap anything. Drag to look around.');
    $('verbs').replaceChildren(...buttons);
    $('bag').replaceChildren(...s.bag.map(id => {
      const b = make('button', { type: 'button', className: `item${holding === id ? ' on' : ''}${fresh === id ? ' new' : ''}`, innerHTML: svg('0 0 64 64', ICONS[id]) + `<span>${items[id].name}</span>`,
        onclick: () => { if (s.busy()) return; audio.wake(); picked = null; if (holding && holding !== id) { s.mix(holding, id); holding = null; } else holding = holding ? null : id; } });
      b.setAttribute('aria-pressed', holding === id); return b;
    }), ...(s.bag.length ? [] : [make('p', { className: 'empty', textContent: 'Your paws are empty.' })]));
    $('goals').className = s.tables.STRIKE ? 'strike' : '';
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

  $('sniff').addEventListener('click', () => { audio.wake(); sniff(); });
  $('think').addEventListener('click', () => { audio.wake(); if (!story().busy()) showHints(); });
  $('story-sound').addEventListener('click', sound);
  $('story-menu').addEventListener('click', menu);

  return {
    refresh, tapSpot, show, close,
    gained(id) { fresh = id; drawn = ''; setTimeout(() => { fresh = null; }, 1200); },
    get open() { return box.open; }, get picked() { return picked; }, get holding() { return holding; },
    clear() { picked = holding = null; drawn = ''; },
  };
};
}
