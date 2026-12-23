// Painted pictures for the bag and the puzzle close-ups, from art/props/. If one doesn't load, the drawn version stays.
// Lines, birds, water levels, star tiles and anything else a puzzle has to be read from are still drawn in closeups*.js.
{
const NK = globalThis.NK;
const { THINGS } = NK.kit, { ICONS } = NK;
// Cut from sheets with a little room round each one: SMALL ones were drawn in the 64 by 64 square, LONG ones lie along the x axis, 42 deep.
const SMALL = ['vase', 'plant', 'sock', 'mug', 'fish', 'bird', 'sun', 'moon', 'heart', 'cushion', 'cracker', 'feather', 'thread', 'string', 'phone', 'remote', 'book', 'lemon', 'teapot', 'shoe', 'apple', 'plug', 'bell', 'jar',
  'striped-sock', 'biscuits', 'can', 'wooden-spoon', 'candle', 'tin-salt', 'tin-lemon', 'tin-cumin', 'tin-pepper', 'glass-red', 'glass-blue', 'glass-green', 'glass-gold', 'glass-purple', 'grandma', 'grandpa', 'auntie', 'paw-snax', 'paw-cuddlez'];
const LONG = ['mouse', 'pen', 'ruler', 'long-sock', 'comb', 'spoon', 'crayon', 'key', 'long-candle', 'battery', 'clip'];
const REST = ['man-above', 'robot', 'box-above', 'table-above', 'lid', 'chicken', 'basket', 'chicken-above', 'glitter', 'coffee', 'coffee-asleep', 'night', 'wall', 'floor'];
const kept = {}; // holding on to them keeps the browser from fetching them again

// Each gives SVG for a picture, or nothing if it isn't there. more: extra attributes.
const prop = (id, x, y, w, h, more = '') => (kept[id] ? `<image href="${kept[id].getAttribute('src')}" x="${x}" y="${y}" width="${w}" height="${h}" ${more}/>` : '');
const small = id => prop(id, -10, -10, 84, 84);
const long = (id, w) => (id === 'long-sock' ? prop(id, -7, -7, w + 11, 56) : prop(id, -10, -10, w + 20, 62)); // the sock was painted a little too long for its place
const backdrop = (id, w, h, more = '') => prop(id, 0, 0, w, h, `preserveAspectRatio="xMidYMax slice" ${more}`);
const button = cat => prop(`${cat}-button`, -22, -22, 44, 44);

const set = (list, id, body) => { if (body) Object.defineProperty(list, id, { value: body, enumerable: true, configurable: true, writable: true }); };
function hang() {
  for (const id of ['vase', 'plant', 'sock', 'mug', 'fish', 'bird', 'sun', 'moon', 'heart']) set(THINGS, id, small(id));
  for (const id of ['cushion', 'cracker', 'feather', 'thread', 'string', 'phone', 'remote', 'plug', 'bell', 'jar', 'can', 'candle']) set(ICONS, id, small(id));
  set(ICONS, 'sock', small('striped-sock')); set(ICONS, 'woodspoon', small('wooden-spoon')); set(ICONS, 'cumin', small('tin-cumin'));
  if (kept.biscuits && kept['striped-sock']) set(ICONS, 'kibble', `<g transform="translate(10 -6) scale(.6)">${small('biscuits')}</g><g transform="translate(4 12) scale(.84)">${small('striped-sock')}</g>`);
  if (kept.mouse) set(ICONS, 'mouse', `<g transform="translate(32 32) scale(.6) translate(-50 -21)">${long('mouse', 100)}</g>`);
  if (kept.spoon) set(ICONS, 'spoon', `<g transform="translate(32 32) rotate(120) scale(.42) translate(-75 -21)">${long('spoon', 150)}</g>`);
  if (['red', 'blue', 'gold'].every(k => kept[`glass-${k}`])) set(ICONS, 'glasses', [['red', -6, 10], ['blue', 26, 10], ['gold', 10, 16]].map(([k, x, y]) => `<g transform="translate(${x} ${y}) scale(.7)">${small(`glass-${k}`)}</g>`).join(''));
  if (kept['paw-snax'] && kept['paw-cuddlez']) Object.defineProperty(THINGS, 'paw', { get: () => small(`paw-${NK.look.cat}`), enumerable: true, configurable: true });
}

// Swaps in new SVG but keeps the pictures that are already showing, so nothing blinks while a puzzle is played.
const redraw = (el, html) => {
  const had = [...el.querySelectorAll('image')], next = document.createElement('div'); next.innerHTML = html;
  for (const n of next.querySelectorAll('image')) {
    const i = had.findIndex(o => o.getAttribute('href') === n.getAttribute('href')); if (i < 0) continue;
    const [o] = had.splice(i, 1); for (const a of [...o.attributes]) o.removeAttribute(a.name); for (const a of n.attributes) o.setAttribute(a.name, a.value);
    n.replaceWith(o);
  }
  el.replaceChildren(...next.childNodes);
};

const load = async (id, src) => { const i = new Image(); i.src = src; await i.decode(); kept[id] = i; };
Object.assign(NK, { props: { prop, small, long, backdrop, button, redraw, ready: false } });
// The room comes first. These follow, before anyone has had time to open a puzzle.
NK.propsReady = NK.picturesReady.then(() => Promise.allSettled([...[...SMALL, ...LONG, ...REST].map(id => load(id, `art/props/${id}.webp`)), ...['snax', 'cuddlez'].map(cat => load(`${cat}-button`, `art/${cat}-button.webp`))])).then(() => { hang(); NK.props.ready = true; });
}
