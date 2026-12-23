// Puzzle close-ups for chapter 2: the chart, the birds, the moonlight, the clock and the glasses.
{
const NK = globalThis.NK ||= {};
const { audio } = NK, { make, button, svg, ink } = NK.kit;
const { CHART, CLOCK, MIRRORS, SONG, SHOES, noteOf } = NK.CHAPTERS.find(c => c.id === 2).puzzle;
const DARK = '#2a1c3d', { him } = NK.COUPLE;

Object.assign(NK.ICONS ||= {}, {
  plug: `<path d="M12 40 34 12q10-6 16 2t0 14L26 52q-8 6-14 0t0-12z" fill="#df8a45" ${ink}/><path d="m26 24 14 13" ${ink}/>`,
  sock: `<path d="M24 6h18v28l12 10q4 12-8 13H30q-8 0-8-9z" fill="#cf5a52" ${ink}/><path d="M24 16h18M24 26h18" stroke="#f8ecd6" stroke-width="5"/>`,
  kibble: `<path d="M24 16h18v20l12 8q6 14-8 15H28q-10-1-8-13z" fill="#cf5a52" ${ink}/><g fill="#9a6238" ${ink}><circle cx="26" cy="12" r="6"/><circle cx="38" cy="9" r="6"/><circle cx="44" cy="16" r="5"/></g>`,
  jar: `<path d="m36 4 6 2-6 22-6-2z" fill="#d7dbe2" ${ink}/><rect x="14" y="22" width="36" height="37" rx="7" fill="#b98450" ${ink}/><rect x="14" y="32" width="36" height="15" fill="#f8ecd6" ${ink}/>`,
  spoon: `<path d="M34 28 14 58" fill="none" stroke="#2a1c3d" stroke-width="11" stroke-linecap="round"/><path d="M34 28 14 58" fill="none" stroke="#d7dbe2" stroke-width="4" stroke-linecap="round"/><ellipse cx="42" cy="18" rx="12" ry="15" transform="rotate(30 42 18)" fill="#d7dbe2" ${ink}/><path d="M38 12q4-5 9-4" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round"/>`,
});

// ---------- wires ----------
// Five wires, 1 at the bottom. Birds or notes sit on them from left to right.
const wireY = n => 150 - n * 24;
const wires = w => [1, 2, 3, 4, 5].map(n => `<path d="M0 ${wireY(n)}H${w}" stroke="${DARK}" stroke-width="3"/>`).join('');
const bird = (x, n, asleep) => `<g transform="translate(${x} ${wireY(n) - 11})"><path d="m9-2 11-5v9z" fill="#9f3d42" stroke="${DARK}" stroke-width="2.5" stroke-linejoin="round"/><ellipse rx="12" ry="10" fill="#cf5a52" stroke="${DARK}" stroke-width="2.5"/><path d="m-11-3-7 3 7 3z" fill="#e9b551" stroke="${DARK}" stroke-width="2" stroke-linejoin="round"/>${asleep ? `<path d="M-8-3q2 3 5 0" fill="none" stroke="${DARK}" stroke-width="2" stroke-linecap="round"/>` : `<circle cx="-6" cy="-3" r="2" fill="${DARK}"/>`}</g>`;
const shoes = (x, n) => `<g transform="translate(${x} ${wireY(n)})" fill="#7cbcd0" stroke="${DARK}" stroke-width="2.5" stroke-linejoin="round"><path d="M0 0-5 9M0 0 6 7" fill="none"/><path d="M-9 8h7v7l-1 5h-14q-1-5 8-6z"/><path d="M3 6h7v7l9 2q2 4 0 5H3z"/></g>`;

Object.assign(NK.CLOSEUPS, {
  chart({ open }) {
    const days = [...'MTWTFSS'];
    const rows = CHART.rows.map(([time, job, n]) => `<tr><th scope="row"><span>${time}</span> ${job}</th>${days.map((_, i) => `<td>${i < n ? '✓' : ''}</td>`).join('')}</tr>`).join('');
    open(CHART.title, make('div', { innerHTML: `<table class="chart"><thead><tr><td></td>${days.map(d => `<th>${d}</th>`).join('')}</tr></thead><tbody>${rows}</tbody></table><p class="note">${CHART.note}</p>` }));
  },

  wires({ open }) {
    const step = 40, things = [...SONG.map(n => ({ n }))]; things.splice(SHOES.after, 0, { n: SHOES.wire, shoes: true });
    const pic = things.map((k, i) => { const x = 32 + i * step; return k.shoes ? shoes(x, k.n) : bird(x, k.n, true); }).join('');
    open('Out of the window', make('div', { className: 'wires' }, make('div', { innerHTML: svg('0 0 340 165', `${NK.props.backdrop('night', 340, 165) || `<rect width="340" height="165" rx="8" fill="#232a5c"/><circle cx="300" cy="22" r="13" fill="#fdf0cc"/><path d="M0 142 44 112 78 134 120 104 168 140 214 118 262 142 304 108 340 132V165H0z" fill="#2d3569"/><path d="M0 156q90-12 180-2t160-4v7q0 8-8 8H8q-8 0-8-8z" fill="#3a3a66"/>`}${wires(340).replaceAll(DARK, '#b9bde0')}${pic}`, `Birds asleep on five wires. Left to right, counting wires from the bottom: ${things.map(k => (k.shoes ? 'a pair of shoes' : k.n)).join(', ')}`) }),
      make('p', { textContent: 'High ones and low ones, like notes in a song. If only I had something to play it on.' })));
  },

  mirrors({ story, open, closeAfter }) {
    const size = 46, colors = { a: '#cf5a52', b: '#4f78ad', c: '#e9b551', d: '#5f9460', e: '#8264a0', f: '#e6a39c' };
    const marks = { a: '<circle r="6"/>', b: '<path d="M-5.5-5.5h11v11h-11z"/>', c: '<path d="M0-7 7 5H-7z"/>', d: '<path d="M0-8 7 0 0 8-7 0z"/>', e: '<path d="M-2.5-7h5v4.500h4.500v5H2.500V7h-5V2.500H-7v-5h4.500z"/>', f: '<ellipse rx="4" ry="6"/>' };
    const names = { a: 'red', b: 'blue', c: 'yellow', d: 'green', e: 'purple', f: 'the spoon' };
    const { rows, to } = MIRRORS, w = rows[0].length, h = rows.length, mid = n => n * size + size / 2;
    const pic = make('div'), msg = make('p', { className: 'msg' }), root = make('div', { className: 'mirrors' });
    const draw = () => {
      const f = story().flags, beam = story().light();
      const cells = rows.flatMap((r, y) => r.map((cell, x) => {
        const X = x * size, Y = y * size;
        if (cell === '..') return `<rect x="${X + 1.5}" y="${Y + 1.5}" width="${size - 3}" height="${size - 3}" rx="5" fill="#3c3f72"/>`;
        if (cell === '##') return NK.props.prop('table-above', X - 9.3, Y - 9.3, 64.6, 64.6) || `<rect x="${X + 3}" y="${Y + 3}" width="${size - 6}" height="${size - 6}" rx="8" fill="#9a6238" ${ink}/>`;
        const id = cell[0];
        if (id === 'f' && !f.spoonPlaced) return `<rect x="${X + 3}" y="${Y + 3}" width="${size - 6}" height="${size - 6}" rx="8" fill="none" stroke="#fff" stroke-width="3" stroke-dasharray="6 6"/><text x="${mid(x)}" y="${mid(y) + 9}" text-anchor="middle" font-size="26" font-weight="800" fill="#fff">?</text>`;
        const back = (cell[1] === '\\') !== f.turned.includes(id), k = back ? 1 : -1, r = 15;
        return `<g class="mirror" data-id="${id}" role="button" tabindex="0" aria-label="Mirror, ${names[id]}, row ${y + 1} column ${x + 1}, leaning ${back ? 'left' : 'right'}"><rect x="${X + 1.5}" y="${Y + 1.5}" width="${size - 3}" height="${size - 3}" rx="7" fill="${colors[id]}" stroke="${DARK}" stroke-width="3"/><g transform="translate(${mid(x)} ${mid(y)})"><path d="M${-r * k} ${-r}L${r * k} ${r}" stroke="${DARK}" stroke-width="12" stroke-linecap="round"/><path d="M${-r * k} ${-r}L${r * k} ${r}" stroke="#e8f6ff" stroke-width="5" stroke-linecap="round"/><g fill="${DARK}"><g transform="translate(${11 * k} -11)">${marks[id]}</g></g></g></g>`;
      })).join('');
      const line = beam.points.map(([x, y]) => `${mid(x)},${mid(y)}`).join(' ');
      const face = `<g transform="translate(${mid(w)} ${mid(to)})">${NK.props.prop(beam.hit ? 'coffee' : 'coffee-asleep', -23, -23, 46, 46) || `<circle r="19" fill="${him.hair}" ${ink}/><circle r="14" cy="2" fill="${beam.hit ? '#ffe2b8' : him.skin}"/><path d="M-14 3Q-13 18 0 19 13 18 14 3 9 6 0 5-9 6-14 3z" fill="${him.hair}"/><path d="M-9 0q3 3 6 0M3 0q3 3 6 0" fill="none" stroke="${DARK}" stroke-width="2.5" stroke-linecap="round"/><path d="${beam.hit ? 'M-4 10q4 4 8 0' : 'M-3 11h6'}" fill="none" stroke="#e6a39c" stroke-width="2.5" stroke-linecap="round"/>`}</g>`;
      const held = document.activeElement?.closest?.('.mirror')?.getAttribute('aria-label')?.split(', leaning')[0];
      NK.props.redraw(pic, svg(`-4 -30 ${size * (w + 1) + 8} ${size * h + 34}`, `<rect x="-3" y="-3" width="${size * w + 6}" height="${size * h + 6}" rx="8" fill="${DARK}"/>${cells}<path d="M${mid(MIRRORS.from) - 16}-28h32v22h-32z" fill="#fdf0cc" ${ink}/>${face}<g style="pointer-events:none"><polyline points="${line}" fill="none" stroke="#fdf0cc" stroke-opacity=".35" stroke-width="15" stroke-linejoin="round" stroke-linecap="round"/><polyline points="${line}" fill="none" stroke="#fffbe6" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"/></g>`).replace('aria-hidden="true"', ''));
      if (held) [...pic.querySelectorAll('.mirror')].find(m => m.getAttribute('aria-label').startsWith(held))?.focus({ preventScroll: true });
      return beam;
    };
    const turn = e => {
      const id = e.target.closest?.('.mirror')?.dataset.id; if (!id || story().flags.lit) return;
      story().turnMirrors(id); const beam = draw(); audio.play('bump'); msg.textContent = beam.hit ? 'Good morning.' : '';
      if (beam.hit) { audio.play('gleam'); closeAfter(msg); }
    };
    pic.addEventListener('click', turn);
    pic.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); turn(e); } });
    draw();
    msg.textContent = story().flags.lit ? 'Good morning.' : story().flags.spoonPlaced ? '' : 'There’s a gap. Something shiny should go there.';
    root.append(make('p', { textContent: 'Every shiny thing in the room. Tap one to turn it. The ones with the same mark hang on the same string, so they turn together.' }), pic, msg, button('Put them back', () => { story().resetMirrors(); draw(); }));
    open('The moonbeam', root);
  },

  clock({ story, open, closeAfter }) {
    const show = n => `${Math.floor(n / 60)}:${String(n % 60).padStart(2, '0')}`;
    const label = n => `${n < 0 ? '−' : '+'}${show(Math.abs(n))}`;
    const screen = make('p', { className: 'digits' }), dots = make('p', { className: 'dots' }), msg = make('p', { className: 'msg' });
    let busy = false;
    const draw = (time = story().flags.time) => { screen.textContent = show(time); dots.textContent = '●'.repeat(story().presses) + '○'.repeat(CLOCK.presses - story().presses); dots.setAttribute('aria-label', `${story().presses} of ${CLOCK.presses} presses used`); };
    const paws = [0, 1, 2].map(i => {
      const b = make('button', { type: 'button', innerHTML: svg('0 0 64 64', NK.kit.THINGS.paw), onclick: () => {
        if (busy) return;
        const { time, result } = story().pressClock(i);
        audio.play('bump'); msg.textContent = ''; draw(time);
        if (result === 'set') { busy = true; msg.textContent = 'Half past four. That’s right.'; audio.play('done'); closeAfter(msg); }
        if (result === 'reset') { busy = true; dots.textContent = '●'.repeat(CLOCK.presses); setTimeout(() => { busy = false; audio.play('wrong'); draw(); msg.textContent = 'Blink, blink. Back to 1:30. Six presses is all it puts up with.'; }, 900); }
      } });
      b.setAttribute('aria-label', `Press ${label(CLOCK.buttons[i])} and ${label(CLOCK.buttons[i + 1])} together`); return b;
    });
    draw();
    open('The alarm clock', make('div', { className: 'clock' }, make('div', { className: 'face' }, screen, dots, make('div', { className: 'keys' }, ...CLOCK.buttons.map(n => make('span', { textContent: label(n) }))), make('div', { className: 'paws' }, ...paws)),
      make('p', { textContent: 'Four little buttons. One big paw. It always lands on two at once.' }), msg, button('Start again', () => { if (busy) return; story().resetClock(); msg.textContent = ''; draw(); })));
  },

  glasses({ story, open, closeAfter }) {
    let played = [], thirsty = false, done = false;
    const row = make('div', { className: 'glasses' }), sheet = make('div'), msg = make('p', { className: 'msg' });
    const tune = () => { sheet.innerHTML = svg('0 0 340 165', `<rect width="340" height="165" rx="8" fill="#fff"/>${wires(340)}${SONG.map((_, i) => `<path d="M${46 * i + 20} 157h22" stroke="${DARK}" stroke-width="4" stroke-linecap="round" opacity="${i < played.length ? 1 : .25}"/>`).join('')}${played.map((g, i) => bird(46 * i + 32, noteOf(story().flags.levels[g]))).join('')}`, `Played so far: ${played.map(g => noteOf(story().flags.levels[g])).join(', ') || 'nothing'}`); };
    const draw = () => {
      row.replaceChildren(...story().flags.levels.map((n, i) => {
        const top = 58 - n * 9.5, b = make('button', { type: 'button', innerHTML: svg('0 0 48 64', `<path d="M${6 + (top - 6) / 13} ${top}H${42 - (top - 6) / 13}L38 58H10z" fill="#7cbcd0"/><path d="M6 6h36l-4 52H10z" fill="none" ${ink}/>`), onclick: () => tap(i) });
        b.setAttribute('aria-label', `${thirsty ? 'Drink from' : 'Tap'} glass ${i + 1}, ${n} of 5 full`); return b;
      }));
      sip.textContent = thirsty ? 'Stop drinking' : 'Take a sip'; sip.setAttribute('aria-pressed', thirsty); row.classList.toggle('thirsty', thirsty);
    };
    const tap = i => {
      if (done) return;
      const focus = () => row.children[i].focus({ preventScroll: true });
      if (thirsty) { msg.textContent = story().drink(i) ? 'Slurp.' : 'Any less and it’s just a glass.'; audio.play('munch'); thirsty = false; played = []; draw(); tune(); focus(); return; }
      if (played.length === SONG.length) played = [];
      played.push(i); audio.note(noteOf(story().flags.levels[i])); msg.textContent = ''; tune();
      if (played.length < SONG.length) return;
      if (story().playSong(played)) { done = true; msg.textContent = 'That’s it. That’s the birds.'; closeAfter(msg); return; }
      setTimeout(() => { if (played.length === SONG.length) { audio.play('wrong'); msg.textContent = 'That’s a song, but it’s not the birds’ song.'; played = []; tune(); } }, 900);
    };
    const sip = button('', () => { thirsty = !thirsty; msg.textContent = thirsty ? 'Which one?' : ''; draw(); });
    draw(); tune();
    open('Five glasses', make('div', { className: 'glassware' }, sheet, row, msg, make('div', { className: 'row' }, sip, button('Clear', () => { played = []; msg.textContent = ''; tune(); }),
      button('Refill them', () => { story().refill(); played = []; thirsty = false; msg.textContent = 'All the water is back. Don’t ask how.'; draw(); tune(); }))));
  },
});
}
