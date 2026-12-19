/* ============ Bedtime: lying in bed, the light switch, and post-it notes by the bed ============ */

/* lights: shared per room, on unless someone switched them off */
const lightOn = (id = me.scene) => !((home.lightsOff || {})[id]);
function toggleLight() {
  const id = me.scene, off = { ...(home.lightsOff || {}) }; off[id] = lightOn(id); homeWrite({ lightsOff: off });
  toast(off[id] ? '🌙 Lights off. Goodnight.' : '💡 Lights on.');
}

/* lying down: sitting on a bed means lying in it */
const lyingOn = (c, sc = S) => c.pose === 'sit' && (() => { const p = typeof seatPropAt === 'function' ? seatPropAt(sc, c.x, c.y) : null; return p && PROPS[p.t].lie ? p : null; })();
/* draw only the head on the pillow, then the duvet edge over the chin */
function drawLying(who, sx, sy, isMe, t, bedP, frame) {
  const img = IM[who] && IM[who][frame === 'sithappy' ? 'happy' : 'idle']; if (!img || !img.complete) return;
  const base = who.replace('_pj', ''), crop = base === 'ajo' ? 23 : 21, hy = sy - crop - (base === 'ajo' ? 2 : 0); cx.drawImage(img, 0, 0, 32, crop, Math.round(sx - 16), Math.round(hy), 32, crop);
  const P = bedP && PROPS[bedP.t]; if (P) { cx.save(); cx.beginPath(); cx.rect(sx - 24, sy - 2, 48, 30); cx.clip(); try { (P.front || P.draw)(bedP, t); } catch (e) {} cx.restore(); }
  if (isMe) { const ay = hy - 5 + Math.round(Math.sin(t * 4)), cw = COL[base]; R(sx - 2, ay, 5, 1, cw); R(sx - 1, ay + 1, 3, 1, cw); R(sx, ay + 2, 1, 1, cw); }
  if (!lightOn() && Math.floor(t * .7) % 3 === 0) { cx.fillStyle = 'rgba(255,255,255,.75)'; cx.font = '6px sans-serif'; cx.fillText('z', sx + 9, hy + 2 - (t * 4 % 4)); }
}

/* post-it notes on the bedside table (kept in the shared home, last 12) */
const POSTIT_COLS = [['#FFE37A', 'Yellow'], ['#FFB3C7', 'Pink'], ['#A8D8FF', 'Blue'], ['#B9E6A5', 'Green']];
const postitsHere = () => home.postits || [];
const myNewPostits = () => postitsHere().filter(n => n.to === me.who && !n.read);
let postitSeen = null;
function postitNews() {
  const ids = new Set(postitsHere().map(n => n.id));
  if (postitSeen) for (const n of postitsHere()) if (!postitSeen.has(n.id) && n.to === me.who) toast('📝 ' + (NAME[n.from] || '') + ' left you a note on the bedroom table.');
  postitSeen = ids;
}
let postitCol = '#FFE37A';
RENDER.postit = () => {
  const mine = postitsHere().slice().reverse(), unread = myNewPostits();
  head('Notes on the table', unread.length ? 'A note for you.' : 'Leave a little note for ' + otherName() + ' to find in the morning.');
  let h = '';
  if (mine.length) h += '<div class="postits">' + mine.slice(0, 6).map((n, i) => `<figure class="postit ${n.to === me.who && !n.read ? 'fresh' : ''}" style="background:${esc(n.col || '#FFE37A')};--tilt:${[-3, 2, -1.5, 3, -2.5, 1][i % 6]}deg"><p>${esc(n.text)}</p><figcaption>${n.from === me.who ? 'You, for ' + esc(NAME[n.to] || '') : 'From ' + esc(NAME[n.from] || '')} · ${when(n.at)}</figcaption>${n.from === me.who ? `<button class="mini" data-unstick="${esc(n.id)}">Take it off</button>` : ''}</figure>`).join('') + '</div>';
  else h += '<p class="muted">No notes yet.</p>';
  h += `<h4>Write a note</h4><textarea id="postitIn" maxlength="160" rows="3" placeholder="Good morning, sleepyhead…" style="width:100%"></textarea>
  <div class="swatches" role="group" aria-label="Note colour">${POSTIT_COLS.map(([c, l]) => `<button class="sw ${postitCol === c ? 'on' : ''}" data-pcol="${c}" style="background:${c}" aria-label="${l}"></button>`).join('')}</div>
  <div class="row"><button class="btn love" data-x="stick">Leave it on the table</button></div>`;
  body(h);
  if (unread.length) { homeWrite({ postits: postitsHere().map(n => (n.to === me.who ? { ...n, read: true } : n)) }); }
};
$('dBody').addEventListener('click', e => {
  const b = e.target.closest('[data-pcol],[data-unstick],[data-x="stick"]'); if (!b || drawer !== 'postit') return;
  if (b.dataset.pcol) { postitCol = b.dataset.pcol; document.querySelectorAll('[data-pcol]').forEach(x => x.classList.toggle('on', x === b)); return; }
  if (b.dataset.unstick) { homeWrite({ postits: postitsHere().filter(n => n.id !== b.dataset.unstick) }); RENDER.postit(); return; }
  const v = ($('postitIn').value || '').trim(); if (!v) { toast('Write something first'); return; }
  const n = { id: 'p' + Date.now().toString(36), from: me.who, to: other(me.who), text: v.slice(0, 160), col: postitCol, at: Date.now(), read: false };
  homeWrite({ postits: [...postitsHere(), n].slice(-12) });
  toast('📝 Left on the table for ' + otherName() + '.'); RENDER.postit();
});
