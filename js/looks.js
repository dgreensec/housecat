// Who is being played and who is at home. Two cats to choose from; the couple take turns.
{
const NK = globalThis.NK;
const KEY = 'no-kitty-looks-1';
const saved = (() => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; } })();
const look = { cat: NK.COATS[saved.cat] ? saved.cat : 'snax' };

const pictures = {};

Object.assign(NK, {
  look,
  // A small picture of a cat's face, for a button.
  catPicture: id => (NK.hasPictures?.(id) ? `art/${id}-button.webp` : pictures[id] ||= (() => {
    const v = Object.assign(document.createElement('canvas'), { width: 192, height: 192 }), c = v.getContext('2d');
    c.translate(96, 112); c.scale(1.28, 1.28); NK.catHead(c, id, 'calm'); return v.toDataURL();
  })()),
  // The cat you aren't playing.
  friend: () => (look.cat === 'snax' ? 'cuddlez' : 'snax'),
  dress(id) { look.cat = id; try { localStorage.setItem(KEY, JSON.stringify(look)); } catch { /* private window: keep it for this visit */ } },
  // Which of the couple somebody is. Chapters say so. In free play it is her one day and him the next, and always him at 4 AM.
  whoIs: (g, o) => o.who || (g.id ? (g.id === 1 ? 'her' : 'him') : g.night || g.groggy || g.day % 2 === 0 ? 'him' : 'her'),
});
}
