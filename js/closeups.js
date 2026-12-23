// Puzzle close-ups for chapter 1, plus the cupboard that every chapter shares.
// Each entry gets a kit (see story-ui.js) and shows itself with kit.open(title, node).
{
const NK = globalThis.NK ||= {};
const { CUPBOARD, audio } = NK;
const make = (tag, props = {}, ...kids) => { const e = document.createElement(tag); Object.assign(e, props); e.append(...kids); return e; };
const button = (text, onclick, className = '') => make('button', { type: 'button', textContent: text, className, onclick });
// Small drawn pictures get wobbly edges and a little shade, so they look painted too. Real paintings (closeup-pictures.js) don't need it. The filters are at the end of index.html.
const svg = (box, body, label = '') => `<svg viewBox="${box}" ${box === '0 0 64 64' && !body.includes('<image') ? 'class="painted"' : ''} ${label ? `role="img" aria-label="${label}"` : 'aria-hidden="true"'}>${body}</svg>`;
const ink = 'stroke="#2a1c3d" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"';
const chapter = id => NK.CHAPTERS.find(c => c.id === id).puzzle;
const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;

const coat = () => NK.COATS[NK.look.cat]; // the colours of whoever is playing

// Drawn in a 64 by 64 square.
const THINGS = {
  vase: `<path d="M25 8h14v10q12 8 10 24-2 14-9 14H24q-7 0-9-14-2-16 10-24z" fill="#a9ccd6" ${ink}/><path d="m38 14-8 12 8 8-7 12" fill="none" ${ink}/>`,
  plant: `<path d="M32 36Q8 34 10 14 30 14 32 36 34 10 54 12 56 32 32 36" fill="#4f8a55" ${ink}/><path d="M16 38h32l-5 20H21z" fill="#c46a45" ${ink}/><path d="m30 38 5 9-6 11" fill="none" ${ink}/>`,
  sock: `<path d="M24 6h18v28l12 10q4 12-8 13H30q-8 0-8-9z" fill="#e9b551" ${ink}/><path d="M24 15h18" ${ink}/><circle cx="32" cy="38" r="5" fill="#2a1c3d"/>`,
  mug: `<path d="M10 16h32v40H10z" fill="#fff" ${ink}/><path d="M42 24q14 0 14 11T42 46M20 16l7 14-8 10 6 16" fill="none" ${ink}/>`,
  fish: `<path d="M8 32q18-22 36 0 6-8 14-10-4 10 0 20-8-2-14-10-18 22-36 0z" fill="#7cbcd0" ${ink}/><circle cx="20" cy="29" r="3" fill="#2a1c3d"/>`,
  bird: `<path d="m44 34 14-8v16z" fill="#9f3d42" ${ink}/><ellipse cx="32" cy="38" rx="17" ry="14" fill="#cf5a52" ${ink}/><circle cx="20" cy="22" r="11" fill="#cf5a52" ${ink}/><path d="M10 20 2 25l9 3" fill="#e9b551" ${ink}/><circle cx="19" cy="20" r="2.6" fill="#2a1c3d"/>`,
  sun: `<path d="M32 4v10M32 50v10M4 32h10M50 32h10M12 12l7 7M45 45l7 7M52 12l-7 7M19 45l-7 7" ${ink}/><circle cx="32" cy="32" r="14" fill="#e9b551" ${ink}/>`,
  heart: `<path d="M32 54Q4 34 10 18 20 6 32 20 44 6 54 18 60 34 32 54z" fill="#d95a62" ${ink}/>`,
  get paw() { const { tabby, base, paw, nose } = coat(); return `<path d="M32 60Q6 60 8 34 10 14 32 12 54 14 56 34 58 60 32 60z" fill="${tabby ? base : paw}" ${ink}/><g fill="${nose}" stroke="#2a1c3d" stroke-width="2.500"><path d="M32 53q-15 1-12-8 4-10 12-10t12 10q3 9-12 8z"/><ellipse cx="17" cy="31" rx="4.500" ry="5.500"/><ellipse cx="27" cy="23" rx="4.500" ry="6"/><ellipse cx="38" cy="23" rx="4.500" ry="6"/><ellipse cx="47" cy="31" rx="4.500" ry="5.500"/></g>`; },
  moon: `<path d="M42 8A26 26 0 1 0 56 44 22 22 0 0 1 42 8z" fill="#fdf0cc" ${ink}/>`,
};
const tile = (id, label = id) => svg('0 0 64 64', THINGS[id], label);

const CLOSEUPS = {
  // ---------- every chapter: the cat cupboard ----------
  cabinet({ story, open, close, heard }) {
    const at = [0, 0, 0], msg = make('p', { className: 'msg' }), dials = make('div', { className: 'dials' });
    const { lock } = story(), known = lock.note ? [] : heard();
    const draw = () => dials.replaceChildren(...at.map((n, i) => {
      const turn = by => { at[i] = (n + by + CUPBOARD.symbols.length) % CUPBOARD.symbols.length; audio.play('bump'); msg.textContent = ''; draw(); dials.children[i].querySelectorAll('button')[by < 0 ? 0 : 1].focus({ preventScroll: true }); };
      const up = button('▲', () => turn(-1)), down = button('▼', () => turn(1));
      up.setAttribute('aria-label', `Dial ${i + 1}, previous picture`); down.setAttribute('aria-label', `Dial ${i + 1}, next picture`);
      return make('div', {}, up, make('div', { className: 'face', innerHTML: tile(CUPBOARD.symbols[n]) }), down);
    }));
    draw();
    const notes = lock.note ? make('div', { className: 'note' }, make('p', { textContent: 'Stuck to the lock:' }), make('p', { textContent: lock.note })) : known.length ? make('div', { className: 'note' }, make('p', { textContent: 'Overheard:' }), ...known.map(i => make('p', { textContent: CUPBOARD.clues[i] })))
      : make('p', { textContent: 'Three pictures in the right order. The human knows them. The human also talks too much.' });
    open('The cat cupboard', make('div', { className: 'cupboard' }, dials, notes, msg, button('Pull the door', () => {
      if (story().tryCupboard(at.map(n => CUPBOARD.symbols[n]))) { close(); return; }
      msg.textContent = 'Clunk. Still locked.';
    }, 'main')));
  },

  // ---------- chapter 1 ----------
  album({ open }) {
    const { ALBUM } = chapter(1); let page = 0; const pages = Math.ceil(ALBUM.length / 2);
    const wrap = make('div', { className: 'album' }), where = make('p');
    const draw = () => {
      wrap.replaceChildren(...ALBUM.slice(page * 2, page * 2 + 2).map((p, i) => {
        const all = Object.entries(p.things).flatMap(([k, n]) => Array(n).fill(k)), gap = all.length > 3 ? 46 : 56;
        const label = Object.entries(p.things).map(([k, n]) => `${n} broken ${k}${n > 1 ? 's' : ''}`).join(', ');
        const pics = all.map((k, j) => `<g transform="translate(${100 + (j - (all.length - 1) / 2) * gap - 28} ${34 + (j % 2) * 16}) rotate(${(j * 37 % 24) - 12} 32 32) scale(.88)">${THINGS[k]}</g>`).join('');
        return make('figure', { className: i ? 'tilt' : '', innerHTML: svg('0 0 200 120', `${NK.props.backdrop('wall', 200, 120) || '<rect width="200" height="120" fill="#7f86b8"/><rect y="92" width="200" height="28" fill="#cf9a64"/>'}${pics}`, label) + `<figcaption>${p.words}</figcaption>` });
      }));
      where.textContent = `Page ${page + 1} of ${pages}`; back.disabled = !page; next.disabled = page === pages - 1;
    };
    const back = button('Back', () => { page--; draw(); }), next = button('Next page', () => { page++; draw(); }, 'main');
    draw(); open('Things Kitty Has Destroyed', make('div', {}, wrap, make('div', { className: 'row' }, back, where, next)));
  },

  remote({ story, open, close }) {
    const { PIN_NOTE, PIN_ORDER } = chapter(1); let code = '';
    const screen = make('p', { className: 'screen' }), pad = make('div', { className: 'pad9' }), msg = make('p', { className: 'msg' });
    const draw = () => { screen.textContent = [0, 1, 2].map(i => code[i] ?? '–').join(' '); };
    for (const n of '123456789') pad.append(button(n, () => {
      if (code.length >= 3) return;
      code += n; draw(); audio.play('bump'); msg.textContent = '';
      if (code.length < 3) return;
      setTimeout(() => {
        const r = story().enterPin(code);
        if (r === 'open') { close(); return; }
        audio.play('wrong'); msg.textContent = r === 'close' ? 'Wrong, but so close. Two of those photos weren’t my work.' : 'Wrong PIN.'; code = ''; draw();
      }, 350);
    }));
    draw();
    const note = make('div', { className: 'note', innerHTML: `<p>${PIN_NOTE}</p><div class="icons">${PIN_ORDER.map(k => tile(k)).join('')}</div>` });
    open('Child lock', make('div', { className: 'remote' }, make('div', {}, screen, pad), make('div', {}, make('p', { textContent: 'Stuck to the back, in the human’s writing:' }), note, msg)));
  },

  phone(kit) {
    const { story, open } = kit;
    if (story().flags.phoneOpen) { CLOSEUPS.contacts(kit); return; }
    const at = i => ({ x: 50 + (i % 3) * 75, y: 50 + Math.floor(i / 3) * 75 });
    const root = make('div', { className: 'phone', innerHTML: `<p>${chapter(1).PATTERN_NOTE}</p>` + svg('0 0 250 250', `<polyline fill="none" stroke="#e9b551" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/>${[...Array(9)].map((_, i) => `<circle cx="${at(i).x}" cy="${at(i).y}" r="13" fill="#fff"/>`).join('')}`, 'Nine dots in a square') + '<p class="msg">Draw a shape through the dots.</p>' });
    const pic = root.querySelector('svg'), wire = root.querySelector('polyline'), dots = root.querySelectorAll('circle'), msg = root.querySelector('.msg');
    let path = [], drawing = false;
    const show = tip => { wire.setAttribute('points', [...path.map(at), ...(tip ? [tip] : [])].map(p => `${p.x},${p.y}`).join(' ')); dots.forEach((d, i) => d.setAttribute('fill', path.includes(i) ? '#e9b551' : '#fff')); };
    const reach = i => { // passing over a dot picks it up, like a real phone
      if (path.includes(i)) return;
      const last = path.at(-1), mid = (last + i) / 2;
      if (last !== undefined && (last % 3 + i % 3) % 2 === 0 && (Math.floor(last / 3) + Math.floor(i / 3)) % 2 === 0 && !path.includes(mid)) path.push(mid);
      path.push(i); audio.play('bump');
    };
    const move = e => {
      const r = pic.getBoundingClientRect(), k = Math.min(r.width, r.height) / 250, p = { x: (e.clientX - r.left - (r.width - 250 * k) / 2) / k, y: (e.clientY - r.top - (r.height - 250 * k) / 2) / k };
      for (let i = 0; i < 9; i++) if (Math.hypot(at(i).x - p.x, at(i).y - p.y) < 27) reach(i);
      show(p);
    };
    const done = () => {
      if (!drawing) return; drawing = false; show();
      if (path.length < 2) { path = []; show(); return; }
      if (story().drawPattern(path.map(i => i + 1).join(''))) { audio.play('done'); CLOSEUPS.contacts(kit); return; }
      audio.play('wrong'); msg.textContent = 'Wrong shape. What do they say to me all day?'; setTimeout(() => { if (!drawing) { path = []; show(); } }, 500);
    };
    pic.addEventListener('pointerdown', e => { e.preventDefault(); drawing = true; path = []; pic.setPointerCapture(e.pointerId); move(e); });
    pic.addEventListener('pointermove', e => { if (drawing) move(e); });
    pic.addEventListener('pointerup', done); pic.addEventListener('pointercancel', done);
    open('Locked phone', root);
  },

  contacts({ story, open, close }) {
    const msg = make('p', { className: 'msg', textContent: 'Who will keep the human busy?' });
    open('Call someone', make('div', { className: 'phone' }, msg, ...chapter(1).CONTACTS.map(k => make('button', { type: 'button', className: 'contact', innerHTML: `<strong>${k.name}</strong><span>${k.detail}</span>`, onclick: () => {
      audio.play('ring'); if (story().call(k.id)) { close(); return; }
      msg.textContent = story().cat.thought;
    } }))));
  },

  vacuum({ story, open, closeAfter }) {
    const s = story(), map = chapter(1).VACUUM_MAP, size = 40, floor = NK.props.backdrop('floor', size * 7, size * map.length, `style="transform: translate(${size}px, 2px)"`);
    const cells = map.flatMap((r, y) => [...r].map((k, x) => k === '#' ? NK.props.prop('table-above', x * size - 7.5, y * size - 7.5, 55, 55) || `<rect x="${x * size + 3}" y="${y * size + 3}" width="${size - 6}" height="${size - 6}" rx="8" fill="${['#2f7a74', '#9a6238', '#cf5a52'][(x + y) % 3]}" ${ink}/>`
      : k === '>' ? `<rect x="2" y="${y * size + 2}" width="${size}" height="${size - 4}" fill="#e9b551"/><text x="21" y="${y * size + 25}" text-anchor="middle" font-size="13" font-weight="800" fill="#2a1c3d">OUT</text>`
      : k !== ' ' ? `<rect x="${x * size + 1.5}" y="${y * size + 1.5}" width="${size - 3}" height="${size - 3}" rx="4" fill="#f0dcb8" ${floor ? 'fill-opacity=".72"' : ''}/>` : '')).join('');
    const root = make('div', { className: 'vacuum', tabIndex: -1, innerHTML: `<p>It drives until it bumps into something. Get it out of the door.</p>${svg(`0 0 ${size * 8 + 4} ${size * map.length + 4}`, `<path d="M${size} 2H${size * 8 + 2}V${size * map.length + 2}H${size}z" fill="#cf9a64" ${ink}/>${floor}${cells}<g class="bot">${NK.props.prop('robot', -24, -24, 48, 48) || `<circle r="15" fill="#fff" ${ink}/><circle cx="-5" cy="-2" r="2.6" fill="#b33c42"/><circle cx="5" cy="-2" r="2.6" fill="#b33c42"/>`}</g>`, 'Map of the room from above')}<div class="arrows"></div><p class="msg"></p>` });
    const bot = root.querySelector('.bot'), msg = root.querySelector('.msg'), arrows = root.querySelector('.arrows');
    const place = () => { bot.style.transform = `translate(${(s.vacuum.x + .5) * size}px, ${(s.vacuum.y + .5) * size}px)`; msg.textContent = plural(s.vacuum.moves, 'move'); };
    let gone = false;
    const go = dir => { if (gone) return; const to = s.driveVacuum(dir); if (!to) return; audio.play(to.out ? 'done' : 'bump'); place(); if (to.out) { gone = true; closeAfter(msg); } };
    const signs = { left: 'M16 4 6 12l10 8z', up: 'm4 16 8-10 8 10z', down: 'm4 8 8 10 8-10z', right: 'm8 4 10 8-10 8z' };
    for (const [dir, d] of Object.entries(signs)) { const b = make('button', { type: 'button', innerHTML: svg('0 0 24 24', `<path d="${d}"/>`), onclick: () => go(dir) }); b.setAttribute('aria-label', `Drive ${dir}`); arrows.append(b); }
    arrows.append(button('Start again', () => { if (!gone) { s.resetVacuum(); place(); } }));
    const pic = root.querySelector('svg'); let from = null;
    pic.addEventListener('pointerdown', e => { from = e; pic.setPointerCapture(e.pointerId); });
    pic.addEventListener('pointerup', e => { if (!from) return; const dx = e.clientX - from.clientX, dy = e.clientY - from.clientY; from = null; if (Math.max(Math.abs(dx), Math.abs(dy)) > 18) go(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : dy > 0 ? 'down' : 'up'); });
    root.addEventListener('keydown', e => { const k = { ArrowLeft: 'left', ArrowRight: 'right', ArrowUp: 'up', ArrowDown: 'down' }[e.key]; if (k) { e.preventDefault(); go(k); } });
    place(); open('Vacuum route', root); root.focus({ preventScroll: true });
  },
};

Object.assign(NK, { CLOSEUPS, kit: { make, button, svg, ink, tile, coat, THINGS, plural } });
}
