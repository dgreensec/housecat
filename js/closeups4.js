// Puzzle close-ups for chapter 4: the star door, the soup and the table.
{
const NK = globalThis.NK ||= {};
const { audio } = NK, { make, button, svg, ink, coat } = NK.kit;
const { STARS, starsMeet, SOUP, TABLE, CLUES } = NK.CHAPTERS.find(c => c.id === 4).puzzle;
const DARK = '#2a1c3d', GOLD = '#e3b34f';
const GLASS = { red: '#cf5a52', blue: '#4f78ad', green: '#5f9460', gold: '#e9b551', purple: '#8264a0' };
const star = (x, y, r, fill, more = '') => `<path transform="translate(${x} ${y})" d="M${Array.from({ length: 16 }, (_, i) => { const a = i * Math.PI / 8, k = i % 2 ? r * .74 : r; return `${(Math.cos(a) * k).toFixed(1)} ${(Math.sin(a) * k).toFixed(1)}`; }).join('L')}z" fill="${fill}" ${more}/>`;
const teaGlass = (col, chip = false) => `<path d="M16 8q12 18 2 30-4 18 14 18t14-18q-10-12 2-30z" fill="${col}" ${ink}/><path d="M22 16q6 12 1 22" fill="none" stroke="#fff" stroke-opacity=".7" stroke-width="4" stroke-linecap="round"/>${chip ? `<path d="m38 6 5 8 7-8z" fill="#f8ecd6" stroke="${DARK}" stroke-width="3" stroke-linejoin="round"/>` : ''}`;

Object.assign(NK.ICONS ||= {}, {
  can: `<path d="M10 18v30q22 14 44 0V18z" fill="#cfd3dc" ${ink}/><path d="M10 26v15q22 13 44 0V26q-22 13-44 0z" fill="#3f8f8a" ${ink}/><ellipse cx="32" cy="18" rx="22" ry="9" fill="#ece6e0" ${ink}/><path d="m22 38 5-4q8-3 13 2l5-4v10l-5-4q-6 5-13 3z" fill="#fff"/><path d="M28 18h9" ${ink}/>`,
  woodspoon: `<path d="M28 34 10 58" stroke="${DARK}" stroke-width="13" stroke-linecap="round"/><path d="M28 34 10 58" stroke="#c08650" stroke-width="6" stroke-linecap="round"/><ellipse cx="40" cy="19" rx="13" ry="17" transform="rotate(34 40 19)" fill="#c08650" ${ink}/><ellipse cx="40" cy="19" rx="6" ry="9" transform="rotate(34 40 19)" fill="#9a6238"/>`,
  cumin: `<rect x="14" y="10" width="36" height="48" rx="5" fill="#d18a3c" ${ink}/><path d="M12 18h40" ${ink}/><rect x="17" y="28" width="30" height="18" fill="#f8ecd6" ${ink}/><path d="m24 40 4-5M31 40l4-5M38 40l4-5" ${ink}/>`,
  candle: `<rect x="17" y="30" width="30" height="28" rx="5" fill="#f8ecd6" ${ink}/><path d="M32 4q14 16 0 24-14-8 0-24z" fill="#ffb347" ${ink}/>`,
  glasses: `<g transform="translate(-6 10) scale(.7)">${teaGlass(GLASS.red)}</g><g transform="translate(26 10) scale(.7)">${teaGlass(GLASS.blue)}</g><g transform="translate(10 16) scale(.7)">${teaGlass(GLASS.gold)}</g>`,
});

Object.assign(NK.CLOSEUPS, {
  // ---------- the star door ----------
  stars({ story, open, closeAfter }) {
    const s = story(), n = STARS.size, z = 50, all = n * z, pic = make('div'), msg = make('p', { className: 'msg' });
    const turns = [...s.flags.stars], ends = { 1: [0, -25], 2: [25, 0], 4: [0, 25], 8: [-25, 0] };
    // Bands run from the middle of one side to the middle of another, and corners bend.
    const lines = m => { const on = [1, 2, 4, 8].filter(b => m & b); if (on.length === 2) { const [a, b] = on.map(k => ends[k]); return `M${a}Q0 0 ${b}`; } return on.map(k => `M0 0L${ends[k]}`).join(''); };
    const band = m => `<path d="${lines(m)}" stroke="${DARK}" stroke-width="19"/><path d="${lines(m)}" stroke="${GOLD}" stroke-width="12"/><path d="${lines(m)}" stroke="#fff3c4" stroke-width="3"/>`;
    const count = m => [1, 2, 4, 8].filter(b => m & b).length;
    const tiles = STARS.goal.map((m, i) => `<g class="turn" data-i="${i}" role="button" tabindex="0" transform="translate(${(i % n) * z + z / 2} ${Math.floor(i / n) * z + z / 2})"><rect x="-25" y="-25" width="50" height="50" fill="transparent"/><g class="spin" fill="none">${band(m)}${count(m) > 2 ? star(0, 0, count(m) > 3 ? 15 : 12, count(m) > 3 ? '#cf5a52' : GOLD, `stroke="${DARK}" stroke-width="3"`) : ''}</g></g>`).join('');
    const back = Array.from({ length: n * n }, (_, i) => { const x = (i % n) * z, y = Math.floor(i / n) * z; return `<rect x="${x + 1}" y="${y + 1}" width="${z - 2}" height="${z - 2}" fill="${(i + Math.floor(i / n)) % 2 ? '#2c6f72' : '#296468'}"/>`; }).join('') + Array.from({ length: (n + 1) ** 2 }, (_, i) => star((i % (n + 1)) * z, Math.floor(i / (n + 1)) * z, 13, '#3f8a88')).join('');
    pic.innerHTML = svg(`-14 -14 ${all + 28} ${all + 28}`, `<defs><clipPath id="door"><rect width="${all}" height="${all}"/></clipPath></defs><rect x="-10" y="-10" width="${all + 20}" height="${all + 20}" rx="10" fill="#6e4430" ${ink}/><rect width="${all}" height="${all}" fill="#1f5054"/><g clip-path="url(#door)">${back}</g><rect width="${all}" height="${all}" fill="none" stroke="${DARK}" stroke-width="3"/>${tiles}`).replace('aria-hidden="true"', '');
    const nodes = [...pic.querySelectorAll('.turn')], sides = ['up', 'right', 'down', 'left'];
    const show = i => {
      nodes[i].querySelector('.spin').style.transform = `rotate(${turns[i] * 90}deg)`;
      const m = [0, 1, 2, 3].filter(b => STARS.goal[i] >> ((b - turns[i] % 4 + 4) % 4) & 1).map(b => sides[b]).join(', ');
      nodes[i].setAttribute('aria-label', `Row ${Math.floor(i / n) + 1}, column ${i % n + 1}: lines ${m}`);
    };
    const turn = e => {
      const i = +(e.target.closest?.('.turn')?.dataset.i ?? -1); if (i < 0 || s.flags.panelOpen) return;
      turns[i]++; const done = s.turnStar(i); show(i); audio.play(done ? 'gleam' : 'bump'); if (!done) s.emit('save');
      if (done) { pic.classList.add('done'); msg.textContent = 'Every line has found another line.'; closeAfter(msg); }
    };
    pic.addEventListener('click', turn);
    pic.addEventListener('keydown', e => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); turn(e); return; }
      const by = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -n, ArrowDown: n }[e.key], i = nodes.indexOf(e.target.closest?.('.turn')); if (!by || i < 0) return;
      e.preventDefault(); nodes[i + by]?.focus({ preventScroll: true });
    });
    nodes.forEach((_, i) => show(i));
    open('The star cupboard', make('div', { className: 'stars' }, make('p', { textContent: 'Tap a piece to turn it. Every line has to meet another line, and none of them may run into the frame.' }), pic, msg,
      button('Shuffle it back', () => { if (s.flags.panelOpen) return; s.resetStars(); s.flags.stars.forEach((k, i) => { turns[i] = k; show(i); }); s.emit('save'); })));
  },

  // ---------- the soup ----------
  soup({ story, open, closeAfter }) {
    const s = story(), pic = make('div'), dials = make('div', { className: 'feelings' }), shelf = make('div', { className: 'tins' }), count = make('p'), msg = make('p', { className: 'msg' });
    const TINS = { salt: ['Salt', '#ece6e0'], lemon: ['Lemon', '#e9b551'], cumin: ['Cumin', '#d18a3c'], pepper: ['Pepper', '#6b5a78'] };
    const SAID = { ears: ['My ears have gone completely flat.', 'My ears are trying to leave.'], eyes: ['I can’t keep my eyes open.', 'I can see sounds.'], whiskers: ['My whiskers have given up.', 'My whiskers are picking up a radio station.'] };
    let over = false;
    // Each part runs from -3 to 3, and 0 is content.
    const face = ([ears, eyes, whiskers], bliss) => {
      const fur = coat(), tilt = ears < 0 ? -ears * 25 : -ears * 7, tall = 1 + Math.max(0, ears) * .13, wide = 17 + eyes * 4, w = -whiskers * 13;
      const ear = d => `<g transform="translate(${130 + d * 47} 62) rotate(${d * tilt}) scale(1 ${tall})"><path d="M-25 14-7-50 27 6z" transform="scale(${d} 1)" fill="${fur.base}" ${ink}/><path d="M-12 5-4-32 14 2z" transform="scale(${d} 1)" fill="${fur.ear}"/></g>`;
      const eye = d => { const x = 130 + d * 35; return bliss ? `<path d="M${x - 16} 106q16-17 32 0" fill="none" stroke="${fur.tabby ? DARK : fur.eyes}" stroke-width="5" stroke-linecap="round"/>` : `<ellipse cx="${x}" cy="104" rx="${eyes > 0 ? 18 + eyes * 2 : 18}" ry="${Math.max(3, wide)}" fill="${fur.eyes}" ${ink}/><ellipse cx="${x}" cy="104" rx="${Math.max(3, 8 - eyes * 1.6)}" ry="${Math.max(2, Math.min(13, wide - 5))}" fill="${DARK}"/>${wide > 9 ? `<circle cx="${x - 5}" cy="${104 - wide * .4}" r="3.500" fill="#fff"/>` : ''}`; };
      const hair = d => [-1, 0, 1].map(k => `M${130 + d * 34} ${136 + k * 7}q${d * 32} ${k * 4 + w * .4} ${d * 66} ${k * 9 + w}`).join('');
      const long = hair(-1) + hair(1);
      return `${ear(-1)}${ear(1)}<ellipse cx="130" cy="112" rx="84" ry="68" fill="${fur.base}" ${ink}/>${fur.tabby ? `<path d="M130 47v20M108 51l6 17M152 51l-6 17M50 100l20 5M49 120l19-1M210 100l-20 5M211 120l-19-1" stroke="${fur.mark}" stroke-width="7" stroke-linecap="round"/>` : ''}<ellipse cx="130" cy="149" rx="${fur.tabby ? 40 : 30}" ry="${fur.tabby ? 27 : 22}" fill="${fur.white}"/>${eye(-1)}${eye(1)}<path d="m121 128h18l-9 10z" fill="${fur.nose}" ${ink}/><path d="${long}" fill="none" stroke="${DARK}" stroke-width="6" stroke-linecap="round"/><path d="${long}" fill="none" stroke="#fffaf0" stroke-width="3" stroke-linecap="round"/>`
        + (bliss ? `<path d="M112 146q18 22 36 0-18 6-36 0z" fill="#8d2f3c" ${ink}/><path d="M122 153q8 12 16 0z" fill="#e6a39c" stroke="${DARK}" stroke-width="3"/>` : `<path d="M116 149q7 7 14-1 7 8 14 1" fill="none" ${ink}/>`);
    };
    const draw = (now = s.flags.face, bliss = false) => {
      NK.props.redraw(pic, svg('0 0 260 190', `${NK.props.prop('wall', -26, 0, 312, 229) || '<rect width="260" height="190" rx="10" fill="#5a5f96"/>'}${bliss ? [[30, 40], [228, 50], [42, 150], [220, 146]].map(([x, y]) => star(x, y, 11, '#ffe9a8')).join('') : ''}${face(now, bliss)}`, `My face. ${SOUP.parts.map((p, i) => `${p} ${now[i] === 0 ? 'just right' : `${Math.abs(now[i])} too ${now[i] < 0 ? 'low' : 'high'}`}`).join(', ')}`));
      dials.replaceChildren(...SOUP.parts.map((p, i) => make('div', { innerHTML: `<b>${p[0].toUpperCase()}${p.slice(1)}</b>${svg('0 0 154 22', `<path d="M11 11h132" stroke="#c4ad8c" stroke-width="4"/>${[-3, -2, -1, 0, 1, 2, 3].map(v => `<circle cx="${77 + v * 21}" cy="11" r="${v ? 4 : 8}" fill="${v ? '#c4ad8c' : '#fff'}" ${v ? '' : 'stroke="#2b716b" stroke-width="3"'}/>`).join('')}<circle cx="${77 + now[i] * 21}" cy="11" r="7" fill="${now[i] ? '#cf5a52' : '#2b716b'}" stroke="${DARK}" stroke-width="3"/>`)}` })));
      count.textContent = `${s.flags.pinches} of ${SOUP.most} pinches`;
    };
    shelf.append(...Object.keys(SOUP.tins).map(id => {
      const [name, col] = TINS[id], b = make('button', { type: 'button', innerHTML: `${NK.props.small(`tin-${id}`) ? svg('4 6 56 56', NK.props.small(`tin-${id}`)) : svg('0 0 48 52', `<rect x="6" y="10" width="36" height="38" rx="5" fill="${col}" ${ink}/><path d="M4 16h40" ${ink}/><rect x="11" y="24" width="26" height="14" fill="#f8ecd6" stroke="${DARK}" stroke-width="3"/>`)}<span>${name}</span>`, onclick: () => {
        if (over) return;
        const was = s.flags.face.map((v, i) => v + SOUP.tins[id][i]), r = s.pinch(id);
        if (r === 'right') { over = true; draw([0, 0, 0], true); msg.textContent = 'Mmmmm. That’s SOUP.'; audio.play('purr'); closeAfter(msg); return; }
        if (r === 'on') { audio.play('bump'); draw(); const i = s.flags.face.reduce((m, v, k, a) => (Math.abs(v) > Math.abs(a[m]) ? k : m), 0); msg.textContent = SAID[SOUP.parts[i]][s.flags.face[i] < 0 ? 0 : 1]; return; }
        over = true; audio.play('sneeze'); draw(was.map(v => Math.max(-3, Math.min(3, v)))); msg.textContent = r === 'ruined' ? 'PFFFT. Too much! Fresh bowl, please.' : 'More spice than soup. Fresh bowl, please.';
        setTimeout(() => { over = false; draw(); }, 1300);
      } }); return b;
    }));
    draw();
    open('The tasting', make('div', { className: 'soup' }, make('p', { textContent: 'Pat a tin and he adds a pinch. When my ears, eyes and whiskers are all back in the middle, the soup is right.' }), pic, dials, shelf, msg, make('div', { className: 'row' }, count, button('Fresh bowl', () => { if (over) return; s.freshBowl(); msg.textContent = ''; draw(); }))));
  },

  // ---------- the table ----------
  table({ story, open, closeAfter }) {
    const s = story(), grid = make('div', { className: 'places' }), tray = make('div', { className: 'tray' }), msg = make('p', { className: 'msg' });
    let held = null, done = false; // held: { row, id }
    const { him, her } = NK.COUPLE, rose = 'stroke="#a8574c" stroke-width="3" stroke-linecap="round" fill="none"';
    const face = (skin, more, under = '') => `${under}<ellipse cx="32" cy="34" rx="16" ry="18" fill="${skin}" stroke="${DARK}" stroke-width="2.500"/>${more}`;
    const eyes = (x = 6.8, y = 33.5) => [-x, x].map(d => `<ellipse cx="${32 + d}" cy="${y}" rx="5" ry="4.800" fill="#fffaf0"/><circle cx="${32 + d}" cy="${y}" r="3.700" fill="#4a2d1e"/><circle cx="${31 + d}" cy="${y - 1.4}" r="1.300" fill="#fff"/>`).join('');
    const brows = (col, y = 25.5) => `<path d="M21 ${y}q4-3 8-1M35 ${y - 1}q4-2 8 1" stroke="${col}" stroke-width="3" stroke-linecap="round" fill="none"/>`;
    const FACES = {
      him: face(him.skin, `<path d="M14 32Q11 10 32 9 53 10 50 32 48 22 44 19 32 23 20 19 16 22 14 32z" fill="${him.hair}" ${ink}/><path d="M15 34Q14 58 32 59 50 58 49 34 47 42 42 41 32 37 22 41 17 42 15 34z" fill="${him.hair}" ${ink}/><path d="M28 47q4 2 8 0" ${rose}/>${brows(him.brow)}${eyes()}`),
      her: face(her.skin, `${brows(her.brow)}${eyes()}<path d="M28 45q4 3 8 0" ${rose}/>`, `<path d="M34 3Q60 6 59 38 58 60 32 61 6 60 5 38 6 4 34 3z" fill="${her.top}" ${ink}/><path d="M32 11q21 2 20 25-1 20-20 21-19-1-20-21-1-23 20-25z" fill="${her.topD}"/>`),
      grandma: face('#c98a62', `<path d="M15 32Q15 14 32 14 49 14 49 32 42 21 32 21 22 21 15 32z" fill="#ece6e0"/>${eyes(7, 34)}<g fill="none" stroke="${DARK}" stroke-width="2.200"><circle cx="25" cy="34" r="6.500"/><circle cx="39" cy="34" r="6.500"/></g><path d="M27 46q5 4 10 0" ${rose}/>`, `<circle cx="32" cy="10" r="8" fill="#ece6e0" ${ink}/><circle cx="32" cy="30" r="21" fill="#ece6e0" ${ink}/>`),
      grandpa: face('#b9774f', `<path d="M15 33q1 26 17 26t17-26q-4 9-9 7-8-3-16 0-5 2-9-7z" fill="#ece6e0" stroke="${DARK}" stroke-width="3" stroke-linejoin="round"/><path d="M28 46q4 2 8 0" ${rose}/>${brows('#ece6e0')}${eyes()}`, `<path d="M15 25q0-18 17-18t17 18z" fill="#fffaf0" ${ink}/>`),
      auntie: face('#d9a07a', `<path d="M16 32q1-16 16-17-2 11-16 17z" fill="#43283a"/>${brows('#43283a')}${eyes()}<path d="M26 43q6 8 12 0z" fill="#b33c42"/>`, `<path d="M32 5q26 1 26 32 0 14-6 23H12Q6 51 6 37 6 6 32 5z" fill="#8264a0" ${ink}/><path d="M50 26q3 14-2 30" stroke="#a58abf" stroke-width="3" fill="none" stroke-linecap="round"/>`),
    };
    const art = (row, id) => (row === 'who' ? svg('0 0 64 64', { him: NK.props.prop('coffee', 2, 2, 60, 60), her: NK.props.prop('glitter', 2, 2, 60, 60) }[id] || NK.props.small(id) || FACES[id]) : row === 'glass' ? svg('0 0 64 64', NK.props.small(`glass-${id}`) || teaGlass(GLASS[id], id === 'gold')) : `<b>${id}</b>`);
    const name = (row, id) => (row === 'dates' ? `${id} date${id === '1' ? '' : 's'}` : row === 'glass' ? `${TABLE.glass[id]} glass` : TABLE.who[id]);
    const ROWS = { who: 'Who', glass: 'Glass', dates: 'Dates' };
    const set = (row, i, id) => { s.place(row, i, id); audio.play(id ? 'land' : 'bump'); msg.textContent = ''; };
    const draw = () => {
      const t = s.flags.table;
      grid.replaceChildren(...TABLE.rows.flatMap(row => [0, 1, 2, 3, 4].map(i => {
        const id = t[row][i], b = make('button', { type: 'button', className: `${row}${id ? ' full' : ''}${held?.row === row ? ' open' : ''}`, innerHTML: id ? `${art(row, id)}${row === 'who' ? `<span>${TABLE.who[id]}</span>` : ''}` : `<span>${ROWS[row]}?</span>`, onclick: () => {
          if (done) return;
          if (held?.row === row) { set(row, i, held.id); held = null; } else if (id) { set(row, i, null); held = { row, id }; } else msg.textContent = `Pick ${{ who: 'somebody', glass: 'a glass', dates: 'some dates' }[row]} first.`;
          draw(); grid.children[TABLE.rows.indexOf(row) * 5 + i].focus({ preventScroll: true });
        } });
        b.setAttribute('aria-label', `Place ${i + 1} from the window, ${ROWS[row].toLowerCase()}: ${id ? name(row, id) : 'empty'}`); return b;
      })));
      tray.replaceChildren(...TABLE.rows.map(row => make('div', { className: row }, ...Object.keys(TABLE[row]).filter(id => !t[row].includes(id)).map(id => {
        const on = held?.row === row && held.id === id, b = make('button', { type: 'button', className: on ? 'on' : '', innerHTML: `${art(row, id)}${row === 'who' ? `<span>${TABLE.who[id]}</span>` : ''}`, onclick: () => { if (done) return; held = on ? null : { row, id }; msg.textContent = ''; draw(); } });
        b.setAttribute('aria-label', name(row, id)); b.setAttribute('aria-pressed', on); return b;
      }))));
    };
    const heard = Object.keys(CLUES).filter(id => s.heard(id)), left = s.missing().length;
    const notes = make('div', { className: 'heard' }, make('strong', { textContent: heard.length ? 'What I know' : 'What I know: nothing yet' }), ...heard.map(id => make('p', { textContent: CLUES[id].text })), ...(left ? [make('p', { className: 'left', textContent: `${left === 1 ? 'There’s one thing' : `There are ${left} things`} I haven’t heard or noticed yet.` })] : []));
    draw();
    open('Laying the table', make('div', { className: 'table' }, make('div', { className: 'ends' }, make('span', { textContent: '← Window' }), make('span', { textContent: 'TV →' })), grid, tray, msg, make('div', { className: 'row' }, button('Clear it all', () => { if (done) return; s.clearTable(); held = null; msg.textContent = ''; draw(); }), button('That’s it', () => {
      if (done) return;
      const r = s.serve();
      if (r === 'right') { done = true; msg.textContent = 'Perfect. Nobody can complain. Not even Auntie.'; audio.play('done'); closeAfter(msg); return; }
      audio.play('wrong'); msg.textContent = r === 'unfinished' ? 'There are still gaps. Everyone needs a seat, a glass and some dates.' : 'Hmm. Somebody would mind.';
    }, 'main')), notes));
  },
});
}
