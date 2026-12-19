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

/* ============ Post-it notes on the bedroom table ============
   Every note is saved on its own (in its own little record), so nothing else in the game can overwrite it,
   and none are ever thrown away. New notes show on the table; read ones go into the "Saved notes" folder. */
const POSTIT_COLS = [['#FFE37A', 'Yellow'], ['#FFB3C7', 'Pink'], ['#A8D8FF', 'Blue'], ['#B9E6A5', 'Green']];
let postitList = lsGet('b4_postits', []), postitView = 'table', postitFilter = 'all';
const justRead = new Set();
const postitsHere = () => postitList;
const myNewPostits = () => postitList.filter(n => n.to === me.who && !n.read);
const postitSave = n => { if (db) return db.collection('postits').doc(n.id).set(n).catch(() => toast('Could not save the note. Check your internet.')); postitList = [...postitList.filter(x => x.id !== n.id), n]; lsSet('b4_postits', postitList); return Promise.resolve(); };
const postitPatch = (id, patch) => { const n = postitList.find(x => x.id === id); if (!n) return; postitSave({ ...n, ...patch }); };
const postitDelete = id => { if (db) return db.doc('postits/' + id).delete().catch(() => {}); postitList = postitList.filter(x => x.id !== id); lsSet('b4_postits', postitList); };
let postitSeen = null, postitMigrated = false;
function gotPostits(v) {
  postitList = v.filter(n => n && n.id && typeof n.text === 'string');
  // notes from before this change lived inside the shared home: move them over once, keeping every one
  if (!postitMigrated && Array.isArray(home.postits) && home.postits.length) { postitMigrated = true; const have = new Set(postitList.map(n => n.id)); home.postits.filter(n => n && n.id && !have.has(n.id)).forEach(postitSave); }
  postitNews(); uiDirty = true; if (drawer === 'postit') RENDER.postit();
}
function postitNews() {
  const ids = new Set(postitList.map(n => n.id));
  if (postitSeen) for (const n of postitList) if (!postitSeen.has(n.id) && n.to === me.who) toast('📝 ' + (NAME[n.from] || '') + ' left you a note on the bedroom table.');
  postitSeen = ids;
}
const noteFig = (n, i, extra = '') => `<figure class="postit ${n.to === me.who && !n.read ? 'fresh' : ''}" style="background:${esc(n.col || '#FFE37A')};--tilt:${[-3, 2, -1.5, 3, -2.5, 1][i % 6]}deg"><p>${esc(n.text)}</p><figcaption>${n.from === me.who ? 'You, for ' + esc(NAME[n.to] || '') : 'From ' + esc(NAME[n.from] || '')} · ${when(n.at)}</figcaption>${extra}</figure>`;
RENDER.postit = () => {
  const all = postitList.slice().sort((a, b) => b.at - a.at);
  if (postitView === 'folder') {
    const list = all.filter(n => postitFilter === 'all' || (postitFilter === 'mine' ? n.from === me.who : n.from !== me.who));
    head('📁 Saved notes', all.length + ' note' + (all.length === 1 ? '' : 's') + ', all kept safe.');
    body(`<div class="tabs">${[['all', 'All'], ['theirs', 'From ' + otherName()], ['mine', 'From me']].map(([k, l]) => `<button class="chip ${postitFilter === k ? 'on' : ''}" data-pfilter="${k}">${esc(l)}</button>`).join('')}</div>
      ${list.length ? '<div class="postits small-notes">' + list.map((n, i) => noteFig(n, i, n.from === me.who ? `<button class="mini" data-unstick="${esc(n.id)}">Throw away</button>` : '')).join('') + '</div>' : '<p class="muted">Nothing here yet.</p>'}
      <div class="row"><button class="btn" data-pview="table">← Back to the table</button></div>`);
    return;
  }
  // the table: only new notes for you (and the ones you just opened), plus what you left that she hasn't read yet
  const fresh = all.filter(n => (n.to === me.who && (!n.read || justRead.has(n.id))) || (n.from === me.who && !n.read));
  const unread = myNewPostits();
  head('Notes on the table', unread.length ? (unread.length === 1 ? 'A note for you.' : unread.length + ' notes for you.') : 'Leave a little note for ' + otherName() + ' to find in the morning.');
  body(`${fresh.length ? '<div class="postits">' + fresh.slice(0, 6).map((n, i) => noteFig(n, i, n.from === me.who ? '<small class="waiting">Waiting for ' + esc(NAME[n.to] || '') + ' to read it</small>' : '')).join('') + '</div>' : '<p class="muted">No new notes on the table.</p>'}
    <div class="row"><button class="btn folderbtn" data-pview="folder">📁 Saved notes <b>${all.length}</b></button></div>
    <h4>Write a note</h4><textarea id="postitIn" maxlength="160" rows="3" placeholder="Good morning, sleepyhead…" style="width:100%"></textarea>
    <div class="swatches" role="group" aria-label="Note colour">${POSTIT_COLS.map(([c, l]) => `<button class="sw ${postitCol === c ? 'on' : ''}" data-pcol="${c}" style="background:${c}" aria-label="${l}"></button>`).join('')}</div>
    <div class="row"><button class="btn love" data-x="stick">Leave it on the table</button></div>`);
  // reading a note files it away (it stays visible here until you close the table)
  for (const n of unread) { justRead.add(n.id); postitPatch(n.id, { read: true, readAt: Date.now() }); }
};
let postitCol = '#FFE37A';
$('dBody').addEventListener('click', e => {
  const b = e.target.closest('[data-pcol],[data-unstick],[data-x="stick"],[data-pview],[data-pfilter]'); if (!b || drawer !== 'postit') return;
  if (b.dataset.pview) { postitView = b.dataset.pview; RENDER.postit(); return; }
  if (b.dataset.pfilter) { postitFilter = b.dataset.pfilter; RENDER.postit(); return; }
  if (b.dataset.pcol) { postitCol = b.dataset.pcol; document.querySelectorAll('[data-pcol]').forEach(x => x.classList.toggle('on', x === b)); return; }
  if (b.dataset.unstick) { if (confirm('Throw this note away for good?')) { postitDelete(b.dataset.unstick); setTimeout(RENDER.postit, 150); } return; }
  const v = ($('postitIn').value || '').trim(); if (!v) { toast('Write something first'); return; }
  const n = { id: 'p' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5), from: me.who, to: other(me.who), text: v.slice(0, 160), col: postitCol, at: Date.now(), read: false };
  postitSave(n).then(() => { toast('📝 Left on the table for ' + otherName() + '. It\u2019s saved.'); if (!db) RENDER.postit(); });
  $('postitIn').value = '';
});

if (EARLY.postits) { gotPostits(EARLY.postits); delete EARLY.postits; }
