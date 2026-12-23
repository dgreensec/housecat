// Puzzle close-ups for chapter 3: under the sofa, the human's code, the lid and the way past the human.
{
const NK = globalThis.NK ||= {};
const { audio } = NK, { make, button, svg, ink, coat } = NK.kit;
const { STASH, PIECES, reach, CHARMS, WEIGHTS, SNEAK, isSpotted } = NK.CHAPTERS.find(c => c.id === 3).puzzle;
const DARK = '#2a1c3d', { him } = NK.COUPLE;
const ARROWS = { l: ['Left', 'M16 4 6 12l10 8z'], u: ['Up', 'm4 16 8-10 8 10z'], d: ['Down', 'm4 8 8 10 8-10z'], r: ['Right', 'm8 4 10 8-10 8z'] };

Object.assign(NK.ICONS ||= {}, {
  bell: `<path d="M8 14q24-14 48 0" fill="none" stroke="#b33c42" stroke-width="7" stroke-linecap="round"/><circle cx="32" cy="36" r="20" fill="#e9b551" ${ink}/><path d="M14 36h36" ${ink}/><circle cx="32" cy="45" r="4" fill="${DARK}"/><path d="M32 46v9" ${ink}/>`,
  mouse: `<path d="M50 42q12 0 8-14" fill="none" ${ink}/><path d="M6 44q2-22 26-22 20 0 20 22z" fill="#b3a9b8" ${ink}/><circle cx="26" cy="20" r="9" fill="#e6a39c" ${ink}/><circle cx="17" cy="35" r="3" fill="${DARK}"/><path d="M42 24v18" stroke="#fff" stroke-width="4" stroke-dasharray="4 4"/>`,
  string: `<ellipse cx="30" cy="30" rx="22" ry="20" fill="#dfc594" ${ink}/><path d="M12 22q18-10 38 4M10 32q20-12 42 2M14 42q16-8 32 0M44 46q16 2 14 12" fill="none" ${ink}/>`,
});

// ---------- under the sofa ----------
const SIZE = 50;
const PAINTED = { M: 'mouse', A: 'pen', B: 'ruler', C: 'long-sock', D: 'comb', E: 'spoon', F: 'crayon', G: 'key', H: 'long-candle', I: 'battery', J: 'clip' };
const LOOKS = { // drawn lying along the x axis, w long and 42 deep
  M: w => `<path d="M8 21q-10 0-8 12" fill="none" ${ink}/><path d="M${w - 4} 21Q${w - 24} 0 34 6 10 8 10 34q30 6 50 2 20-2 ${w - 64}-15z" fill="#b3a9b8" ${ink}/><circle cx="${w - 36}" cy="10" r="8" fill="#e6a39c" ${ink}/><circle cx="${w - 20}" cy="20" r="3" fill="${DARK}"/>`,
  A: w => `<path d="M4 14h${w - 26}l18 7-18 7H4z" fill="#4f78ad" ${ink}/><path d="M18 14v14" ${ink}/>`,
  B: w => `<rect x="3" y="7" width="${w - 6}" height="28" rx="3" fill="#e9b551" ${ink}/><path d="${Array.from({ length: Math.floor(w / 14) - 1 }, (_, i) => `M${14 + i * 14} 8v${i % 2 ? 8 : 14}`).join('')}" stroke="${DARK}" stroke-width="3"/>`,
  C: w => `<path d="M4 8h${w * .5}q8 0 10 8l${w * .3} 2q12 4 4 18H${w * .4}Q${w * .3} 32 ${w * .3} 30H4z" fill="#cf5a52" ${ink}/><path d="M16 9v20" stroke="#f8ecd6" stroke-width="5"/>`,
  D: w => `<path d="M3 8h${w - 6}v12H3z" fill="#8264a0" ${ink}/><path d="${Array.from({ length: Math.floor((w - 12) / 10) }, (_, i) => `M${9 + i * 10} 20v14`).join('')}" ${ink}/>`,
  E: w => `<path d="M34 21H${w - 6}" stroke="${DARK}" stroke-width="11" stroke-linecap="round"/><path d="M34 21H${w - 6}" stroke="#d7dbe2" stroke-width="4" stroke-linecap="round"/><ellipse cx="22" cy="21" rx="18" ry="13" fill="#d7dbe2" ${ink}/>`,
  F: w => `<path d="M4 10h${w - 26}l18 11-18 11H4z" fill="#4f8a55" ${ink}/><path d="M14 10v22M${w - 32} 10v22" ${ink}/>`,
  G: w => `<circle cx="18" cy="21" r="13" fill="#e9b551" ${ink}/><circle cx="18" cy="21" r="4" fill="${DARK}"/><path d="M31 21H${w - 6}M${w - 12} 21v11M${w - 24} 21v9" fill="none" ${ink}/>`,
  H: w => `<rect x="4" y="9" width="${w - 28}" height="24" rx="5" fill="#f8ecd6" ${ink}/><path d="M${w - 24} 21h10" ${ink}/><path d="M16 9q8 12 0 24M34 9q8 12 0 24" fill="none" stroke="#e6a39c" stroke-width="4"/>`,
  I: w => `<rect x="4" y="8" width="${w - 16}" height="26" rx="4" fill="#4f4465" ${ink}/><rect x="${w - 12}" y="15" width="7" height="12" fill="#b98450" ${ink}/><path d="M${w * .42} 9v24" stroke="#e9b551" stroke-width="12"/>`,
  J: w => `<path d="M6 14 ${w - 6} 10v8L6 20zM6 24l${w - 12}-2v8L6 32z" fill="#df8a45" ${ink}/>`,
};

Object.assign(NK.CLOSEUPS, {
  stash({ story, open, closeAfter }) {
    const s = story(), row = PIECES.find(p => p.id === 'M').line, all = SIZE * STASH.size, root = make('div', { className: 'stash' }), pic = make('div'), msg = make('p', { className: 'msg' });
    pic.innerHTML = svg(`-6 -6 ${all + 40} ${all + 12}`, `<rect x="-3" y="-3" width="${all + 6}" height="${all + 6}" rx="8" fill="#6e4430" ${ink}/><rect width="${all}" height="${all}" fill="#b98450"/>${NK.props.backdrop('floor', all, all)}<rect width="${all}" height="${all}" fill="#4a2536" fill-opacity=".34"/><rect x="${all - 1}" y="${row * SIZE + 3}" width="36" height="${SIZE - 6}" fill="#f0dcb8"/><path d="m${all + 10} ${row * SIZE + 16} 14 9-14 9z" fill="${DARK}"/>${PIECES.map(p => {
      const w = p.n * SIZE; return `<g class="thing" data-id="${p.id}" role="button" tabindex="0" aria-label="${STASH.names[p.id]}, slides ${p.flat ? 'left and right' : 'up and down'}"><rect width="${p.flat ? w : SIZE}" height="${p.flat ? SIZE : w}" fill="transparent"/><rect x="2" y="2" width="${(p.flat ? w : SIZE) - 4}" height="${(p.flat ? SIZE : w) - 4}" rx="9" fill="${p.id === 'M' ? '#f8ecd6' : '#cf9a64'}" stroke="${DARK}" stroke-width="2.5"/><g transform="${p.flat ? 'translate(0 4)' : `translate(${SIZE - 4} 0) rotate(90)`}">${NK.props.long(PAINTED[p.id], w) || LOOKS[p.id](w)}</g></g>`; }).join('')}`, '').replace('aria-hidden="true"', '');
    const node = id => pic.querySelector(`[data-id="${id}"]`), piece = id => PIECES.find(p => p.id === id);
    const place = (id, at) => { const p = piece(id); node(id).style.transform = p.flat ? `translate(${at * SIZE}px, ${p.line * SIZE}px)` : `translate(${p.line * SIZE}px, ${at * SIZE}px)`; };
    const settle = () => PIECES.forEach(p => place(p.id, s.flags.stash[p.id]));
    const slid = (id, to) => {
      const was = s.flags.stash[id], at = s.slideStash(id, to); settle();
      if (at !== was) { audio.play('bump'); s.emit('save'); }
      if (s.flags.mouseOut) { msg.textContent = 'Got it!'; audio.play('done'); closeAfter(msg); }
    };
    let held = null;
    pic.addEventListener('pointerdown', e => {
      const id = e.target.closest?.('.thing')?.dataset.id; if (!id || s.flags.mouseOut) return;
      e.preventDefault(); node(id).focus({ preventScroll: true }); pic.setPointerCapture(e.pointerId);
      const k = pic.firstElementChild.getScreenCTM().a; held = { id, x: e.clientX, y: e.clientY, k, from: s.flags.stash[id], range: reach(s.flags.stash, id), at: s.flags.stash[id] };
    });
    pic.addEventListener('pointermove', e => { if (!held) return; const by = (piece(held.id).flat ? e.clientX - held.x : e.clientY - held.y) / held.k / SIZE; held.at = Math.max(held.range[0], Math.min(held.range[1], held.from + by)); place(held.id, held.at); });
    pic.addEventListener('pointerup', () => { if (!held) return; const h = held; held = null; slid(h.id, Math.round(h.at)); });
    pic.addEventListener('pointercancel', () => { held = null; settle(); });
    pic.addEventListener('keydown', e => {
      const id = e.target.closest?.('.thing')?.dataset.id; if (!id || s.flags.mouseOut) return;
      const by = (piece(id).flat ? { ArrowLeft: -1, ArrowRight: 1 } : { ArrowUp: -1, ArrowDown: 1 })[e.key]; if (!by) return;
      e.preventDefault(); slid(id, s.flags.stash[id] + by);
    });
    settle();
    root.append(make('p', { textContent: 'Drag things along to clear a way out for the mouse. They only slide lengthways.' }), pic, msg, button('Start again', () => { s.resetStash(); settle(); s.emit('save'); }));
    open('Under the sofa', root);
  },

  // ---------- the human's code ----------
  charm({ story, open, close, closeAfter, whenClosed }) {
    const s = story(), list = make('div', { className: 'tries' }), slots = make('div', { className: 'slots' }), moves = make('div', { className: 'moves' }), msg = make('p', { className: 'msg' });
    let four = [], done = false;
    const heart = kind => `<path d="M12 21Q1 13 4 7q4-5 8 0 4-5 8 0 3 6-8 14z" fill="${{ right: '#d95a62', close: '#fff', none: '#dccbae' }[kind]}" stroke="${kind === 'none' ? '#dccbae' : DARK}" stroke-width="2.500"/>`;
    const history = () => {
      list.replaceChildren(...s.flags.tries.map(t => { const kinds = [...Array(t.right).fill('right'), ...Array(t.close).fill('close')]; return make('div', { innerHTML: `<span>${t.four.map(c => CHARMS[c]).join(', ')}</span><b>${svg('0 0 100 24', [0, 1, 2, 3].map(i => `<g transform="translate(${i * 25} 0)">${heart(kinds[i] || 'none')}</g>`).join(''), `${t.right} right, ${t.close} at the wrong time`)}</b>` }); }));
      list.scrollTop = list.scrollHeight;
    };
    const draw = () => {
      slots.replaceChildren(...[0, 1, 2, 3].map(i => { const b = button(four[i] ? CHARMS[four[i]] : `${i + 1}`, () => { if (done || !four[i]) return; four.splice(i, 1); draw(); }, four[i] ? 'full' : ''); b.setAttribute('aria-label', four[i] ? `${CHARMS[four[i]]}, take it out` : `Place ${i + 1}, empty`); return b; }));
      moves.replaceChildren(...Object.entries(CHARMS).map(([id, name]) => { const b = button(name, () => { if (done || four.length > 3) return; four.push(id); audio.play('bump'); draw(); }); b.disabled = four.includes(id); return b; }));
      go.disabled = four.length < 4;
    };
    const go = button('Do it', () => {
      if (done || four.length < 4) return;
      const { right, close: near } = s.charm(four); history();
      if (right === 4) { done = true; msg.textContent = 'They’re gone. Completely gone.'; audio.play('purr'); closeAfter(msg); return; }
      audio.play(right + near ? 'cute' : 'wrong');
      msg.textContent = ['Nothing. They’re checking their watch.', 'One eyebrow went soft.', 'That’s nearly a smile.', 'So close. They said “aw”.', 'All the right moves, in the wrong order.'][right + near];
      four = []; draw();
    }, 'main');
    draw(); history();
    open('The human’s code', make('div', { className: 'charm' }, make('p', { innerHTML: `Four moves, in the right order. ${svg('0 0 24 24', heart('right'))} right move, right time. ${svg('0 0 24 24', heart('close'))} right move, wrong time.` }), list, slots, moves, msg, go));
    whenClosed(() => { if (!done && !s.busy()) s.stand(); });
  },

  // ---------- the lid ----------
  pulley({ story, open, closeAfter }) {
    const s = story(), pic = make('div'), things = make('div', { className: 'things' }), msg = make('p', { className: 'msg' }), names = { book: 'Book', lemon: 'Lemon', teapot: 'Teapot', remote: 'Remote', shoe: 'Shoe', apple: 'Apple' };
    const art = {
      book: `<rect x="8" y="14" width="48" height="38" rx="4" fill="#4f78ad" ${ink}/><path d="M18 14v38M26 26h20" ${ink}/>`,
      lemon: `<ellipse cx="32" cy="34" rx="20" ry="15" fill="#e9b551" ${ink}/><path d="m51 33 7 1-7 3" fill="#e9b551" ${ink}/>`,
      teapot: `<path d="M48 30q14-6 10 10-4 10-14 8" fill="none" ${ink}/><path d="M16 38 4 24" ${ink} stroke-width="7"/><ellipse cx="32" cy="38" rx="19" ry="17" fill="#3f8f8a" ${ink}/><path d="M20 24h24" ${ink}/><circle cx="32" cy="17" r="4" fill="#e9b551" ${ink}/>`,
      remote: `<rect x="22" y="6" width="20" height="52" rx="6" fill="#4f4465" ${ink}/><circle cx="32" cy="16" r="3.500" fill="#e0604f"/><path d="M32 28v1M32 38v1M32 47v1" stroke="#fff" stroke-width="5" stroke-linecap="round"/>`,
      shoe: `<path d="M8 18h16l10 14 18 4q8 4 6 14H8z" fill="#cf5a52" ${ink}/><path d="M8 50h50" stroke="#fff" stroke-width="6"/><path d="M8 54h50" ${ink}/>`,
      apple: `<path d="M32 22q-20-10-22 12 2 22 16 22 6-3 12 0 14 0 16-22-2-22-22-12z" fill="#b33c42" ${ink}/><path d="M32 22q0-10 6-14" fill="none" ${ink}/>`,
    };
    for (const id of Object.keys(art)) art[id] = NK.props.small(id) || art[id];
    const draw = () => {
      const { load, floating } = s.flags, by = s.balance(), tip = floating ? 0 : Math.sign(by), up = [0, 34, 78][tip + 1] - 0, lidY = 196 - up, tubY = 96 + up;
      const on = side => Object.keys(load).filter(id => load[id] === side), heap = (ids, x, y) => ids.map((id, i) => `<g transform="translate(${x - 17 * Math.min(ids.length, 3) / 2 * 1 + (i % 3) * 17 - 8} ${y - 30 - Math.floor(i / 3) * 22}) scale(.52)">${art[id]}</g>`).join('');
      NK.props.redraw(pic, svg('0 0 320 235', `${NK.props.backdrop('wall', 320, 235) || '<rect width="320" height="235" rx="8" fill="#5a5f96"/><rect y="200" width="320" height="35" fill="#9a6238"/>'}<path d="M90 24h140" stroke="#6e4430" stroke-width="16" stroke-linecap="round"/><path d="M90 ${lidY - 46}V22H230V${tubY}" fill="none" stroke="${DARK}" stroke-width="8"/><path d="M90 ${lidY - 46}V22H230V${tubY}" fill="none" stroke="#dfc594" stroke-width="3.500"/>`
        + (NK.props.prop('chicken', 24, 167, 132, 52) || `<ellipse cx="90" cy="203" rx="62" ry="9" fill="#fff" ${ink}/><path d="M56 200q0-26 34-26t34 26z" fill="#c67c3a" ${ink}/>`)
        + (NK.props.prop('lid', 24, lidY - 59, 132, 70) || `<path d="M36 ${lidY + 4}q0-46 54-46t54 46z" fill="#cfd3dc" ${ink}/><path d="M52 ${lidY - 6}q4-22 26-26" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"/><circle cx="90" cy="${lidY - 46}" r="7" fill="#e9b551" ${ink}/>`) + heap(on('lid'), 90, lidY - 38)
        + `<path d="M196 ${tubY + 34} 230 ${tubY} 264 ${tubY + 34}" fill="none" ${ink}/>${heap(on('basket'), 230, tubY + 38)}${NK.props.prop('basket', 184, tubY + 28, 92, 42) || `<path d="M190 ${tubY + 34}h80l-10 30h-60z" fill="#b98450" ${ink}/><path d="M196 ${tubY + 48}h68" ${ink}/>`}`, floating ? 'The lid is floating' : tip < 0 ? 'The lid is heavier' : tip > 0 ? 'The basket is heavier' : 'Level'));
      things.replaceChildren(...Object.keys(WEIGHTS).map(id => {
        const at = load[id] || null, b = make('button', { type: 'button', className: at || '', innerHTML: `${svg('0 0 64 64', art[id])}<span>${names[id]}</span><small>${{ basket: 'In the basket', lid: 'On the lid' }[at] || 'On the floor'}</small>`, onclick: () => {
          if (s.flags.floating) return;
          s.hang(id, at === null ? 'basket' : at === 'basket' ? 'lid' : null); draw(); [...things.children].at(Object.keys(WEIGHTS).indexOf(id)).focus({ preventScroll: true });
          const now = s.balance(); audio.play(s.flags.floating ? 'gleam' : now > 0 ? 'wrong' : 'bump');
          msg.textContent = s.flags.floating ? 'It floats.' : now === 0 ? 'Level! But not with things sitting on the lid.' : now > 0 ? 'The basket is heavier. That would clang.' : 'The lid is heavier. It isn’t going anywhere.';
          if (s.flags.floating) closeAfter(msg);
        } }); return b;
      }));
    };
    draw();
    open('The lid', make('div', { className: 'pulley' }, make('p', { textContent: 'Make both sides weigh the same. Tap a thing to put it in the basket, tap again to put it on the lid, and again to take it off.' }), pic, things, msg));
  },

  // ---------- past the human ----------
  sneak({ story, open, closeAfter }) {
    const s = story(), size = 44, { rows, human, chicken, start, glances } = SNEAK, w = rows[0].length, h = rows.length, mid = n => n * size + size / 2;
    const root = make('div', { className: 'sneak', tabIndex: -1 }), pic = make('div'), strip = make('div', { className: 'glances' }), pad = make('div', { className: 'steps' }), msg = make('p', { className: 'msg' });
    const floor = NK.props.backdrop('floor', w * size, h * size);
    let frozen = false;
    const turn = { r: 0, d: 90, l: 180, u: 270 };
    const draw = (caught = false) => {
      const fur = coat(), { x, y, chicken: got, t } = s.sneak, next = s.nextGlance(caught ? 0 : 1);
      const cells = rows.flatMap((r, Y) => [...r].map((k, X) => {
        const a = X * size, b = Y * size, red = isSpotted(next, X, Y) && !(X === human[0] && Y === human[1]);
        return `<rect x="${a + 1.5}" y="${b + 1.5}" width="${size - 3}" height="${size - 3}" rx="5" fill="${red && k !== '#' ? '#e98b80' : '#f0dcb8'}" ${floor && !red ? 'fill-opacity=".72"' : ''}/>`
          + (k === '#' ? NK.props.prop('table-above', a - 7.5, b - 7.5, 59, 59) || `<rect x="${a + 4}" y="${b + 4}" width="${size - 8}" height="${size - 8}" rx="8" fill="#9a6238" ${ink}/>` : k === 'o' ? `<rect x="${a + 5}" y="${b + 5}" width="${size - 10}" height="${size - 10}" rx="5" fill="#7f86b8" fill-opacity=".5" ${ink} stroke-dasharray="7 6"/>` : red ? `<path d="M${a + 12} ${b + 22}q10-9 20 0-10 9-20 0z" fill="none" stroke="#b33c42" stroke-width="2.500"/><circle cx="${a + 22}" cy="${b + 22}" r="2.500" fill="#b33c42"/>` : '');
      })).join('');
      const cat = NK.props.button(NK.look.cat) ? `<g transform="translate(${mid(x)} ${mid(y)})">${NK.props.button(NK.look.cat)}${got ? NK.props.prop('chicken-above', -13, -1, 26, 26) : ''}</g>` : `<g transform="translate(${mid(x)} ${mid(y)})"><path d="M-15-3-14-20-4-12H4l10-8 1 17z" fill="${fur.base}" ${ink}/><ellipse rx="17" ry="13" fill="${fur.base}" ${ink}/><path d="M0-12v6M-5-11l1 5M5-11l-1 5" stroke="${fur.mark}" stroke-width="2.500" stroke-linecap="round"/><ellipse cy="6" rx="8" ry="5.500" fill="${fur.white}"/><g fill="${fur.eyes}" stroke="${DARK}" stroke-width="1.500"><circle cx="-7" cy="-2" r="4"/><circle cx="7" cy="-2" r="4"/></g><circle cx="-7" cy="-2" r="2" fill="${DARK}"/><circle cx="7" cy="-2" r="2" fill="${DARK}"/>${got ? `<ellipse cx="0" cy="9" rx="10" ry="6" fill="#c67c3a" stroke="${DARK}" stroke-width="3"/>` : `<path d="M-4 5q4 3 8 0" fill="none" stroke="${DARK}" stroke-width="2.500"/>`}</g>`;
      NK.props.redraw(pic, svg(`-4 -4 ${w * size + 8} ${h * size + 8}`, `<rect x="-3" y="-3" width="${w * size + 6}" height="${h * size + 6}" rx="8" fill="#b98450" ${ink}/>${floor}${cells}<g transform="translate(${start[0] * size} ${start[1] * size})">${NK.props.prop('box-above', -7.9, -9.3, 60, 60) || `<path d="M5 9h34v28H5z" fill="#c08e5a" ${ink}/><path d="M5 9 1 18M39 9l4 9" ${ink}/>`}</g>`
        + (got ? '' : `<g transform="translate(${mid(chicken[0])} ${mid(chicken[1])})">${NK.props.prop('chicken-above', -21, -21, 42, 42) || `<ellipse rx="17" ry="14" fill="#fff" ${ink}/><ellipse rx="10" ry="8" fill="#c67c3a" stroke="${DARK}" stroke-width="3"/>`}</g>`)
        + `<g transform="translate(${mid(human[0])} ${mid(human[1])}) rotate(${turn[glances[t % glances.length]]})">${NK.props.prop('man-above', -30, -30, 60, 60, 'transform="rotate(-90)"') || `<rect x="-14" y="-20" width="20" height="40" rx="9" fill="${him.top}" ${ink}/><circle cx="2" r="15" fill="${him.hair}" ${ink}/><ellipse cx="8" rx="9" ry="12" fill="${him.skin}"/><path d="M8-13Q22-12 22 0 22 12 8 13 17 0 8-13z" fill="${him.hair}" stroke="${DARK}" stroke-width="2" stroke-linejoin="round"/><circle cx="6.500" cy="-5" r="2.200" fill="${DARK}"/><circle cx="6.500" cy="5" r="2.200" fill="${DARK}"/>`}</g>${cat}`, `Room from above. You are at column ${x + 1}, row ${y + 1}. The human is at column ${human[0] + 1}, row ${human[1] + 1}, and looks ${ARROWS[next][0].toLowerCase()} next.`));
      strip.replaceChildren(make('span', { textContent: 'Looks:' }), ...[...glances].map((k, i) => { const b = make('i', { className: i === t % glances.length ? 'now' : i === (t + 1) % glances.length ? 'next' : '', innerHTML: svg('0 0 24 24', `<path d="${ARROWS[k][1]}"/>`, ARROWS[k][0]) }); return b; }));
    };
    const go = way => {
      if (frozen) return;
      const r = s.step(way); msg.textContent = '';
      if (r === 'blocked') { msg.textContent = s.sneak.chicken ? 'Can’t fit there. Not with a chicken.' : 'Something’s in the way.'; audio.play('bump'); return; }
      if (r === 'seen') { frozen = true; draw(true); msg.textContent = 'NO, KITTY!'; audio.play('caught'); setTimeout(() => { s.unstep(); frozen = false; msg.textContent = 'They looked right at me. One step back.'; draw(); }, 800); return; }
      draw(); audio.play(r === 'chicken' ? 'done' : 'land');
      if (r === 'chicken') msg.textContent = 'Got it! Now home. I’m too wide to hide.';
      if (r === 'home') { frozen = true; msg.textContent = 'Home. With a chicken.'; audio.play('clean'); closeAfter(msg); }
    };
    for (const k of ['l', 'u', 'd', 'r']) { const b = make('button', { type: 'button', innerHTML: svg('0 0 24 24', `<path d="${ARROWS[k][1]}"/>`), onclick: () => go(k) }); b.setAttribute('aria-label', ARROWS[k][0]); pad.append(b); }
    pad.append(button('Wait', () => go('w')), button('One step back', () => { if (!frozen) { s.unstep(); msg.textContent = ''; draw(); } }), button('Start again', () => { if (!frozen) { s.resetSneak(); msg.textContent = ''; draw(); } }));
    root.addEventListener('keydown', e => { const k = { ArrowLeft: 'l', ArrowRight: 'r', ArrowUp: 'u', ArrowDown: 'd', w: 'w' }[e.key]; if (k) { e.preventDefault(); go(k); } });
    draw();
    root.append(make('p', { textContent: 'Get the chicken and bring it back to the box. Red squares are where the human looks next, each time you move. Dashed squares hide you.' }), strip, pic, msg, pad);
    open('The theft', root); root.focus({ preventScroll: true });
  },
});
}
