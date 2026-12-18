/* ============ NEA Tattoo Studio: Rinea's workplace in Prishtina ============ */
const FLASH = [['moon', '🌙', 'a little paper moon'], ['sun', '☀️', 'a dotwork sun'], ['swallow', '🐦', 'a swallow'], ['peony', '🌸', 'a peony'], ['lemon', '🍋', 'a tiny lemon'],
  ['cat', '🐈', 'a sleeping cat'], ['heart', '❤️', 'a small heart'], ['key', '🗝️', 'a little key'], ['wave', '🌊', 'a wave'], ['star', '⭐', 'a star'], ['moth', '🦋', 'a moth'], ['olive', '🌿', 'a sprig of olive']];
const ARTIST = 'une';
SEATED_FX.add('tattoo'); SEATED_FX.add('wait');
SEAT_FOR.wait = ['armchair'];
Object.defineProperty(SEAT_FOR, 'tattoo', { get: () => (me.who === ARTIST ? ['stool'] : ['tattoobed']), configurable: true });
PANEL_ACTS.draw = () => openDrawer('flash');

/* the flash designs you've drawn are kept in the shared home, so they're there for both of you */
const flashDrawn = () => (home.flash || []);
RENDER.flash = () => {
  const drawn = new Set(flashDrawn());
  head('Draw new flash', 'Pick a design to draw. It goes up on the flash wall, and you can tattoo it later.');
  body(`<div class="items">${FLASH.map(([id, ic, nm]) => `<button class="item ${drawn.has(id) ? 'on' : ''}" data-flash="${id}"><i aria-hidden="true">${ic}</i><b>${esc(nm[0].toUpperCase() + nm.slice(1))}</b><small>${drawn.has(id) ? 'on the wall' : 'tap to draw'}</small></button>`).join('')}</div>
  <p class="small muted">${drawn.size ? drawn.size + ' design' + (drawn.size > 1 ? 's' : '') + ' on the wall.' : 'Nothing drawn yet.'} When you give a tattoo, it\u2019s one of these.</p>`);
};
$('dBody').addEventListener('click', e => {
  const b = e.target.closest('[data-flash]'); if (!b || drawer !== 'flash') return;
  const f = FLASH.find(x => x[0] === b.dataset.flash); if (!f) return;
  if (flashDrawn().includes(f[0])) { toast(f[1] + ' That one is already on the wall.'); return; }
  homeWrite({ flash: [...flashDrawn(), f[0]] });
  addThing('made', 'Flash drawing: ' + f[2], 'flash:' + f[0], 'NEA Tattoo Studio');
  toast(f[1] + ' You drew ' + f[2] + ' and pinned it to the wall.'); RENDER.flash();
});

/* giving a tattoo: the artist on the stool, the other one on the bed. After a little while, it's done. */
let tatt = { n: -1, t: 0, done: false };
function seatedOn(c, type) { if (c.pose !== 'sit') return false; const p = seatPropAt(S, c.x, c.y); return !!p && p.t === type; }
setInterval(() => {
  if (!me.who || me.scene !== 'nea') return;
  const fx = typeof effFx === 'function' ? effFx() : '', p = partner(), other = p && sameScene(p) ? (p.real ? { ...remote, x: remote.dx, y: remote.dy } : bot) : null;
  if (fx !== 'tattoo') { tatt.n = -1; return; }
  if (tatt.n !== me.fx.n) tatt = { n: me.fx.n, t: 0, done: false };
  if (tatt.done || !other) return;
  const artistC = me.who === ARTIST ? me : other, clientC = me.who === ARTIST ? other : me;
  if (!seatedOn(artistC, 'stool') || !seatedOn(clientC, 'tattoobed')) return;
  tatt.t += .5;
  const [sx, sy] = iso(clientC.x, clientC.y, 12); for (let i = 0; i < 2; i++) parts.push({ x: sx + Math.random() * 10 - 5, y: sy - 4 - Math.random() * 4, vy: -4, life: .8, ink: true });
  if (tatt.t === 1) toast('🖋️ Bzzzz… ' + (me.who === ARTIST ? 'you start the tattoo. Steady hands.' : NAME[ARTIST] + ' starts the tattoo. Breathe.'));
  if (tatt.t >= 9) {
    tatt.done = true;
    const pool = flashDrawn().length ? FLASH.filter(f => flashDrawn().includes(f[0])) : FLASH, f = pool[Math.floor(rnd(me.fx.n * 7 + (home.flash || []).length) * pool.length)];
    if (me.who !== ARTIST) { addThing('found', 'A tiny tattoo by ' + NAME[ARTIST] + ': ' + f[2], 'tattoo' + Date.now(), 'NEA Tattoo Studio'); toast(f[1] + ' All done! ' + NAME[ARTIST] + ' tattooed ' + f[2] + ' on you.'); }
    else toast(f[1] + ' Done! You tattooed ' + f[2] + ' on ' + (other === bot ? 'Jeta (practice)' : NAME[other.who] || 'her') + '.');
    for (let i = 0; i < 6; i++) parts.push({ x: sx + Math.random() * 20 - 10, y: sy - 20, vy: -10, life: 2, c: '#E2384D' });
  }
}, 500);
