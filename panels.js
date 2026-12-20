/* ============ the panels next to (or under) the screen ============ */
const head = (title, sub) => { $('dTitle').textContent = title; $('dSub').textContent = sub || ''; };
const body = h => { $('dBody').innerHTML = h; };
const RENDER = {};
function openDrawer(kind, arg) {
  drawer = kind; drawerArg = arg; $('drawer').hidden = false; document.body.classList.toggle('building', kind === 'build');
  try { RENDER[kind](arg); } catch (e) { console.error(e); body('<p class="muted">This panel had a problem. Close it and try again.</p>'); }
  if (innerWidth < 980 && !document.documentElement.classList.contains('phone')) setTimeout(() => $('drawer').scrollIntoView({ behavior: 'smooth', block: 'nearest' }), 30);
  setTimeout(fitBuildCam, 40);
  uiDirty = true;
}
function closeDrawer() { if (drawer === 'msgs' && typeof markMsgsRead === 'function') markMsgsRead(); drawer = null; $('drawer').hidden = true; chatWith = null; if (me.bk >= 0) { me.bk = -1; pres(); } buildMode = null; buildView = 'main'; if (typeof justRead !== 'undefined') { justRead.clear(); postitView = 'table'; } document.body.classList.remove('building'); camInset = 0; uiDirty = true; }
$('drawerClose').onclick = closeDrawer;
const when = ts => { const d = new Date(ts || Date.now()); return d.toLocaleDateString(undefined, { day: 'numeric', month: 'short' }) + ', ' + d.toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' }); };
const qText = i => (i >= 100 ? SILLY[i - 100] : QUESTIONS[i]) || '';

/* ---------- main bar ---------- */
function renderUI() {
  const p = partner(), close = p && near(p), sc = SC[viewScene];
  $('placeName').textContent = (sc.kind === 'map' ? '' : CITY_NAME[sc.city] + ' · ') + sc.name;
  const Q = [];
  if (viewScene !== me.scene) Q.push(['back', 'Back to ' + S.name, 'go']);
  else {
    if (close) Q.push(['hug', 'Hug', 'love'], ['kiss', 'Kiss', 'love'], ['hold', me.hold ? 'Let go' : 'Hold hands', me.hold ? 'on' : '']);
    else if (p && !sameScene(p) && p.real) Q.push(['join', 'Go to ' + pName(p), 'go']);
    if (me.pose === 'sit') Q.push(['stand', typeof lyingOn === 'function' && lyingOn(me) ? 'Get up' : typeof soakIn === 'function' && soakIn(me) ? '🛁 Get out of the bath' : 'Stand up', '']);
    if (typeof lyingOn === 'function' && lyingOn(me)) Q.push(['light', lightOn() ? '🌙 Lights off' : '💡 Lights on', '']);
    if (me.scene === 'home_bed' && typeof togglePyjamas === 'function') Q.push(['pj', me.pj ? '👕 Get dressed' : '🌙 Pyjamas', '']);
    if (me.scene === 'home_bed' && me.who === 'ajo' && typeof toggleGlasses === 'function') Q.push(['glasses', me.ng ? '👓 Glasses on' : '👓 Glasses off', '']);
  }
  let mq = '';
  if (typeof music !== 'undefined' && music && music.kind && me.who) {
    if (music.kind === 'tune' && !playing) Q.push(['listen', 'Listen: ' + (TUNES.find(t => t.id === music.id) || {}).name, 'go']);
    if (music.kind === 'yt' && music.by !== me.who && Date.now() - music.at < 3 * 3600e3) { if (!(ytJoined && ytCur === music.at)) Q.push(['ytlisten', 'Listen with ' + NAME[music.by], 'go']); }
  }
  $('quick').innerHTML = Q.map(([k, l, c]) => `<button class="btn ${c}" data-q="${k}">${esc(l)}</button>`).join('') + mq;
  const n = me.who ? mail.filter(m => m.to === me.who && !m.read).length : 0;
  $('mailBadge').textContent = n ? n : ''; $('mailBadge').hidden = !n;
  for (const b of document.querySelectorAll('.tool')) b.classList.toggle('on', b.dataset.p === drawer || (b.dataset.p === 'map' && sc.kind === 'map'));
}
$('quick').addEventListener('click', e => { const b = e.target.closest('button'); if (b) quickAct(b.dataset.q); });
function quickAct(k) {
  const p = partner();
  if (k === 'hug' || k === 'kiss' || k === 'wave') doAct(k);
  else if (k === 'hold') { me.hold = !me.hold; if (p && !p.real) bot.hold = me.hold; pres(); uiDirty = true; }
  else if (k === 'light') { toggleLight(); uiDirty = true; }
  else if (k === 'pj') { togglePyjamas(); }
  else if (k === 'glasses') { toggleGlasses(); }
  else if (k === 'stand') { standUp(); me.leftSeat = true; if (me.fx.on && SEATED_FX.has(me.fx.k)) me.fx = { ...me.fx, n: me.fx.n + 1, on: false }; pres(); uiDirty = true; }
  else if (k === 'join' && p) { goScene(p.scene); }
  else if (k === 'back') { viewScene = me.scene; uiDirty = true; }
  else if (k === 'come' && p) { standUp(); walkTo(me, p.x + 1, p.y); }
  else if (k === 'sit') sitDown();
  else if (k === 'music') openDrawer('music');
  else if (k === 'ytlisten') { if (music && music.kind === 'yt') ytPlay(music); uiDirty = true; }
  else if (k === 'listen') { if (music && music.kind === 'tune') { const T = TUNES.find(t => t.id === music.id); if (T) startTune(T, ((Date.now() - music.at) / 1000) % tuneLen(T)); } }
  else if (k === 'heart') sendHeart();
  else if (k === 'ask') { if (qIndex < 0) qIndex = Math.floor(Math.random() * QUESTIONS.length); me.q = { i: qIndex, n: me.q.n + 1 }; pres(); toast('You asked ' + otherName() + ': ' + qText(qIndex)); }
}
document.querySelector('.tools').addEventListener('click', e => {
  const b = e.target.closest('.tool'); if (!b) return; const k = b.dataset.p;
  if (k === 'map') { if (SC[viewScene].kind === 'map') viewScene = viewScene === 'world' ? me.scene : 'world'; else viewScene = CITY_MAP[cityOf(me.scene)] || 'world'; uiDirty = true; return; }
  if (drawer === k) closeDrawer(); else openDrawer(k);
});

/* ---------- together ---------- */
RENDER.together = () => {
  const p = partner(), close = p && near(p);
  head('Together', p ? (sameScene(p) ? (close ? 'You\u2019re right next to each other.' : 'You\u2019re in the same place.') : pName(p) + ' is in ' + CITY_NAME[cityOf(p.scene)] + ', ' + SC[p.scene].name + '.') : 'The other one isn\u2019t here yet.');
  const B = (k, l, c = '', dis = false) => `<button class="btn ${c}" data-q="${k}" ${dis ? 'disabled' : ''}>${esc(l)}</button>`;
  body(`<div class="row">${B('hug', 'Hug', 'love', !close)}${B('kiss', 'Kiss', 'love', !close)}${B('hold', me.hold ? 'Let go of hands' : 'Hold hands', me.hold ? 'on' : '', !close)}</div>${close ? '' : '<p class="small muted">Stand close to each other for these.</p>'}
  <div class="row">${p && sameScene(p) && !close ? B('come', 'Walk over to ' + (p.real ? pName(p) : NAME[p.who])) : ''}${p && !sameScene(p) ? B('join', 'Go to where ' + (p.real ? pName(p) : NAME[p.who]) + ' is', 'go') : ''}${me.pose === 'sit' ? B('stand', 'Stand up') : B('sit', 'Sit down here')}</div>
  <div class="row">${B('heart', 'Send a heart')}${B('wave', 'Wave')}${B('ask', 'Ask a question')}${B('music', 'Music together')}</div>`);
};
$('dBody').addEventListener('click', e => { const b = e.target.closest('[data-q]'); if (b && drawer === 'together') { quickAct(b.dataset.q); setTimeout(() => drawer === 'together' && RENDER.together(), 50); } });

/* ---------- things to do here ---------- */
const PANEL_ACTS = { postit: () => openDrawer('postit'), light: () => { if (typeof toggleLight === 'function') toggleLight(); if (drawer === 'do') RENDER.do(); }, browse: () => openBooks(S.room), coffee: () => openDrawer('coffee'), cook: () => openDrawer(cooking() ? 'cook' : 'cookpick'), fridge: () => openDrawer('fridge'), table: () => openDrawer('cupboard'), games: () => openDrawer('games'), build: () => openDrawer('build'), shop: () => openMarket('fruitveg'), notes: () => openDrawer('notes'), order: () => openDrawer('order'), market: () => openDrawer('order') };
RENDER.do = () => {
  const fx = effFx(), finds = FINDS.filter(f => f[3] === me.scene && !hasThing('find:' + f[0])).length;
  head('Things to do here', S.name + (finds ? ' · ' + finds + ' little thing' + (finds > 1 ? 's' : '') + ' to find (look for the sparkles)' : ''));
  const choresTop = typeof choresHTML === 'function' && atHome() && choresDue().length;
  body(`${choresTop ? choresHTML() : ''}<div class="list-acts">${(S.acts || []).map(([k, l]) => `<button class="act ${fx === k ? 'on' : ''}" data-act="${k}">${fx === k ? 'Stop: ' + esc(l.toLowerCase()) : esc(l)}</button>`).join('')}</div>
  <p class="small muted">Tip: tap people to talk to them. Tap chairs, couches and benches to sit.</p>${typeof choresHTML === 'function' && !choresTop ? choresHTML() : ''}`);
};
function actClick(k) {
  if (PANEL_ACTS[k]) { PANEL_ACTS[k](); return; }
  if (k === 'selfie' || k === 'lock' || k === 'piano') { doAct(k); return; }
  if (k === 'music' && me.scene !== 'sacre') { openDrawer('music'); return; }
  if (k === 'music') { toast('Mateo starts a slow song just for you two.'); if (me.scene === 'sacre') for (let i = 0; i < 8; i++) { const [sx, sy] = iso(7.5, 6.5); parts.push({ x: sx + Math.random() * 30 - 15, y: sy - 50, vy: -10, life: 2.5, c: '#FFD58A', note: true }); } return; }
  setFx(k); if (drawer === 'do') RENDER.do();
}
$('dBody').addEventListener('click', e => { const b = e.target.closest('[data-act]'); if (b) actClick(b.dataset.act); });

/* ---------- lists ---------- */
let listTab = 'mine';
const CATS = [['book', 'Books'], ['quote', 'Quotes'], ['food', 'Food and drinks'], ['made', 'Made at home'], ['found', 'Found in the city']];
RENDER.lists = () => {
  head('Our lists', 'What each of you has collected, wherever you are.');
  const q = qIndex >= 0 ? qText(qIndex) : '';
  const who = listTab === 'mine' ? me.who : other(me.who || 'une'), items = owned(who).slice().reverse();
  let h = `<div class="qcard"><p class="small">${qIndex >= 100 ? 'Something silly' : 'A question for the two of you'}</p><p class="q">${q ? esc(q) : 'Sit down anywhere and a question appears.'}</p><div class="row"><button class="btn" data-x="newq">Another question</button><button class="btn" data-x="silly">Something silly</button><button class="btn love" data-x="askq">Ask ${esc(otherName())}</button></div></div>
  <div class="tabs"><button class="chip ${listTab === 'mine' ? 'on' : ''}" data-tab="mine">My list</button><button class="chip ${listTab === 'theirs' ? 'on' : ''}" data-tab="theirs">${esc(NAME[other(me.who || 'une')])}\u2019s list</button></div>`;
  if (!items.length) h += `<p class="muted">${listTab === 'mine' ? 'Nothing yet. Keep books in the bookshop, pick up little things in the city, order something in a café, cook at home, or receive things in letters.' : 'Nothing here yet.'}</p>`;
  for (const [c, l] of CATS) {
    const L = items.filter(t => t.cat === c); if (!L.length) continue;
    h += `<h4>${CAT_ICON[c] || ''} ${l} <span class="muted">(${L.length})</span></h4><ul class="things">` + L.map(t => `<li><button class="ic gbtn" data-gift="thing|${esc(t.id)}" aria-label="Look at ${esc(t.name)}">${thingImg(t)}</button><span>${esc(t.name)}</span><small>${esc(t.where || '')}${t.from ? ' · from ' + esc(NAME[t.from] || '') : ''}</small>${listTab === 'mine' ? `<span class="ia"><button class="mini" data-mailit="${esc(t.id)}">Send</button><button class="x" data-rm="${esc(t.id)}" aria-label="Remove">×</button></span>` : ''}</li>`).join('') + '</ul>';
  }
  if (!db) h += '<p class="small muted">Saved on this device only in the preview. In the shared link your lists live online.</p>';
  body(h); loadPhotos($('dBody'));
};
/* ---------- mail ---------- */
RENDER.mail = () => {
  const mine = mail.filter(m => m.to === me.who).slice().reverse(), unread = mine.filter(m => !m.read).length, atHome = me.scene === 'home_living';
  head('Letters', unread ? unread + ' new letter' + (unread > 1 ? 's' : '') + ' waiting for you' : 'No new letters');
  let h = `<div class="row"><button class="btn love" data-x="write">Write a letter</button>${!atHome && unread ? '<button class="btn go" data-x="gomail">Go home to the mailbox</button>' : ''}</div>`;
  if (!atHome) h += `<p class="small muted">${unread ? 'New letters wait in the mailbox at home. Go and pick them up.' : 'Letters arrive in the red mailbox in the living room.'}</p>`;
  h += '<h4>Mailbox</h4>' + (mine.length ? '<ul class="letters">' + mine.map(m => `<li class="${m.read ? '' : 'new'}"><button data-letter="${esc(m.id)}" ${!atHome && !m.read ? 'disabled' : ''}><b>From ${esc(NAME[m.from] || '')}</b><span>${when(m.at)}${(m.items || []).length ? ' · ' + m.items.length + ' thing' + (m.items.length > 1 ? 's' : '') + ' inside' : ''}${!m.read ? ' · new' : ''}</span></button></li>`).join('') + '</ul>' : '<p class="muted">Empty for now.</p>');
  const sent = mail.filter(m => m.from === me.who).slice(-5).reverse();
  if (sent.length) h += '<h4>Sent</h4><ul class="letters">' + sent.map(m => `<li><button data-letter="${esc(m.id)}"><b>To ${esc(NAME[m.to] || '')}</b><span>${when(m.at)}${m.read ? ' · read' : ' · not opened yet'}</span></button></li>`).join('') + '</ul>';
  body(h);
};
RENDER.letter = id => {
  const m = mail.find(x => x.id === id); if (!m) { RENDER.mail(); return; }
  if (m.to === me.who && !m.read) dbUpd('mail', m.id, { read: true }, 'mail');
  head(m.to === me.who ? 'A letter from ' + NAME[m.from] : 'Your letter to ' + NAME[m.to], when(m.at));
  const got = new Set(m.picked || []);
  body(`<div class="paper ${esc(m.paper || 'cream')}">${esc(m.text || '').replace(/\n/g, '<br>')}<p class="sig">— ${esc(NAME[m.from] || '')}</p></div>
  ${(m.items || []).length ? `<h4>${m.to === me.who ? 'Inside the envelope' : 'You put this in the envelope'}</h4><div class="giftgrid">` + m.items.map((it, i) => `<div class="gift" style="animation-delay:${.15 + i * .18}s"><button class="gbtn" data-gift="mail|${esc(m.id)}|${i}" aria-label="Look at ${esc(it.name)}">${thingImg(it, 'md')}</button><span class="gname">${esc(it.name)}</span>${m.to === me.who ? `<button class="mini" data-pick="${i}" ${got.has(i) ? 'disabled' : ''}>${got.has(i) ? 'On my list' : 'Keep'}</button>` : ''}</div>`).join('') + '</div>' : ''}
  <div class="row"><button class="btn" data-x="mailback">Back to letters</button>${m.to === me.who ? '<button class="btn love" data-x="write">Write back</button>' : ''}</div>`); loadPhotos($('dBody'));
};
let attach = new Set(), paper = 'cream';
RENDER.write = pre => {
  if (pre) attach = new Set([pre]);
  head('A letter to ' + otherName(), 'It goes to the mailbox at your shared home.');
  const mine = owned(me.who).slice().reverse();
  body(`<div class="tabs">${['cream', 'blue', 'rose', 'sage'].map(p => `<button class="chip ${paper === p ? 'on' : ''}" data-paper="${p}">${p} paper</button>`).join('')}</div>
  <textarea id="letterText" rows="7" placeholder="Dear ${esc(otherName())}…" aria-label="Your letter">${esc(draftLetter)}</textarea>
  <h4>Put something from your list in the envelope</h4>${mine.length ? '<ul class="pick">' + mine.map(t => `<li><label><input type="checkbox" data-att="${esc(t.id)}" ${attach.has(t.id) ? 'checked' : ''}> ${thingImg(t)} <span>${esc(t.name)}</span></label></li>`).join('') + '</ul>' : '<p class="muted small">Your list is empty for now.</p>'}
  <div class="row"><button class="btn love" data-x="send">Send the letter</button><button class="btn" data-x="mailback">Cancel</button></div>`);
  $('letterText').addEventListener('input', e => { draftLetter = e.target.value; });
  loadPhotos($('dBody'));
  for (const cb of document.querySelectorAll('[data-att]')) cb.addEventListener('change', () => { cb.checked ? attach.add(cb.dataset.att) : attach.delete(cb.dataset.att); });
};
let draftLetter = '';
async function sendLetter() {
  const text = draftLetter.trim(); if (!text && !attach.size) { toast('Write something first'); return; }
  const items = owned(me.who).filter(t => attach.has(t.id)).map(t => ({ cat: t.cat, name: t.name, ...(t.photo ? { photo: t.photo } : {}) }));
  const ok = await dbAdd('mail', { to: other(me.who), from: me.who, text: text.slice(0, 4000), items, paper, at: Date.now(), read: false, picked: [] }, 'mail');
  if (ok) { draftLetter = ''; attach = new Set(); toast('Your letter is on its way to ' + otherName()); openDrawer('mail'); }
}
/* ---------- notebook ---------- */
let noteKind = 'thought', noteShare = false, noteDraft = '';
RENDER.notes = () => {
  head('Notebook', 'Jot down thoughts, quotes and ideas.');
  const mineShared = notesShared.filter(n => n.by === me.who), theirs = notesShared.filter(n => n.by && n.by !== me.who), priv = db && myId ? notesMine : !db ? notesMine : [];
  const all = [...priv.map(n => ({ ...n, priv: true })), ...mineShared].sort((a, b) => (b.at || 0) - (a.at || 0));
  const item = (n, mineFlag) => `<li class="note ${esc(n.kind || 'thought')}"><p>${esc(n.text).replace(/\n/g, '<br>')}</p><small>${esc(n.kind || 'thought')}${n.src ? ' · ' + esc(n.src) : ''} · ${when(n.at)}${n.priv ? ' · only me' : ''}</small>${mineFlag ? `<button class="x" data-rmnote="${esc(n.id)}" data-priv="${n.priv ? 1 : ''}" aria-label="Delete">×</button>` : ''}</li>`;
  body(`<div class="tabs">${['thought', 'quote', 'idea'].map(k => `<button class="chip ${noteKind === k ? 'on' : ''}" data-nk="${k}">${k}</button>`).join('')}</div>
  <textarea id="noteText" rows="4" placeholder="${noteKind === 'quote' ? 'A sentence you want to keep (and where it\u2019s from)' : 'What\u2019s on your mind?'}" aria-label="New note">${esc(noteDraft)}</textarea>
  <div class="row"><label class="tick"><input type="checkbox" id="noteShare" ${noteShare ? 'checked' : ''}> Let ${esc(otherName())} see it</label><button class="btn love" data-x="savenote">Save</button></div>
  ${db && !myId ? '<p class="small muted">Private notes need you to be signed in; shared notes work.</p>' : ''}
  <h4>My notes</h4>${all.length ? '<ul class="notes">' + all.map(n => item(n, true)).join('') + '</ul>' : '<p class="muted">Nothing yet.</p>'}
  ${theirs.length ? `<h4>${esc(NAME[other(me.who || 'une')])} shared</h4><ul class="notes">` + theirs.slice().reverse().map(n => item(n, false)).join('') + '</ul>' : ''}`);
  $('noteText').addEventListener('input', e => { noteDraft = e.target.value; });
  $('noteShare').onchange = e => { noteShare = e.target.checked; };
};
async function saveNote() {
  const text = noteDraft.trim(); if (!text) return;
  const n = { by: me.who, text: text.slice(0, 3000), kind: noteKind, at: Date.now() };
  let ok;
  if (db && !noteShare && myId) { try { await db.collection('data/users/' + myId).add(n); ok = true; } catch (e) { ok = false; toast('Could not save the note'); } }
  else ok = await dbAdd('notes', n, 'notes');
  if (ok) { noteDraft = ''; if (noteKind === 'quote') addThing('quote', text.slice(0, 140), 'q' + Date.now(), 'Notebook'); RENDER.notes(); }
}
/* ---------- me / settings ---------- */
RENDER.me = () => {
  head('Me', me.who ? 'You are playing as ' + NAME[me.who] + '.' : '');
  body(`<div id="installBox"></div><div class="row"><button class="btn" data-x="switch">${NET.as ? 'Change nickname' : 'Change character or nickname'}</button><button class="btn" data-x="bot">Practice partner: ${botOn ? 'on' : 'off'}</button></div>
  <p class="small">The practice partner keeps you company when the other one isn\u2019t online, so you can try everything alone.</p>
  <h4>Camera</h4><div class="tabs"><button class="chip ${camMode !== 'close' ? 'on' : ''}" data-cam="still">Still (the place stays put)</button><button class="chip ${camMode === 'close' ? 'on' : ''}" data-cam="close">Close-up (moves gently)</button></div>
  <h4>Text size</h4><div class="textsize">${[['m', 'Normal'], ['l', 'Big'], ['xl', 'Bigger']].map(([k, l]) => `<button class="chip ${(document.body.classList.contains('ts-' + k) || (k === 'm' && !/ts-l|ts-xl/.test(document.body.className))) ? 'on' : ''}" data-ts="${k}">${l}</button>`).join('')}</div>
  <h4>Look</h4><div class="tabs"><button class="chip ${look === 'riso' ? 'on' : ''}" data-look="riso">Drawn comic</button><button class="chip ${look === 'pixel' ? 'on' : ''}" data-look="pixel">Pixel</button></div>
  <h4>Weather</h4><p class="small">${weather ? 'Real weather from ' + when(weather.at) + '. It updates while you play.' : 'The game shows the real weather in Paris, Münster and Prishtina.'}</p><div class="row"><button class="btn" data-x="wx">Check the weather now</button></div>
  <h4>Playing together</h4><p class="small">${NET.ok ? 'You each have your own private link: yours always opens as ' + esc(NAME[me.who] || 'you') + ', and ' + esc(otherName()) + '\u2019s always opens as ' + esc(otherName()) + '. Same world for both. Send hers only to her, privately.' : 'Right now you are playing on this device only.'}</p>${NET.ok ? '<div class="row"><button class="btn love" data-x="copylink">Copy ' + esc(otherName()) + '\u2019s link</button><button class="btn" data-x="copymine">Copy my link</button></div>' : ''}
  <h4>Version</h4><p class="small">Bashkë version ${typeof BASHKE_VERSION !== 'undefined' ? BASHKE_VERSION : ''}. Updates arrive on their own when you open the app. If something looks old, tap the button.</p><p class="small muted">Screen: ${innerWidth}×${innerHeight} · ${document.documentElement.classList.contains('phone') ? 'phone layout' : 'computer layout'}</p><div class="row"><button class="btn" data-x="update">Get the newest version</button></div>
  <h4>House rules</h4><p class="small">This is a kind place. The people in the city are written to be warm and respectful to everyone, and never hateful.</p>`);
  fillInstall();
};
function fillInstall() {
  const box = $('installBox'); if (!box) return;
  const standalone = matchMedia('(display-mode: standalone)').matches || navigator.standalone;
  if (standalone) { box.innerHTML = '<h4>App</h4><p class="small">Bashkë is on your home screen.</p>'; return; }
  box.innerHTML = '<h4>App</h4><p class="small">Put Bashkë on your home screen: on iPhone, tap Share then "Add to Home Screen". On Android or a computer, use the browser menu, "Install app" or "Add to Home screen".</p>' + (window.installPrompt ? '<div class="row"><button class="btn love" data-x="install">Install as an app</button></div>' : '');
}
window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); window.installPrompt = e; if (drawer === 'me') fillInstall(); });

/* ---------- books ---------- */
let bookFocus = { room: 0, shelf: -1, fresh: false }, bookOrder = [], bookQuery = '', bookOpenIdx = -1, jColor = 'yellow';
const visibleBooks = () => BOOKS.map((b, i) => i).filter(i => (BOOKS[i][6] || 0) <= libWeek());
const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
function openBooks(room = 0, shelf = -1) { bookFocus = { room, shelf, fresh: false }; bookOrder = shuffle(visibleBooks()); bookQuery = ''; bookOpenIdx = -1; openDrawer('books'); }
RENDER.books = () => {
  const { room, shelf, fresh } = bookFocus, R0 = ROOMS[room], wk = libWeek(), nNew = visibleBooks().filter(i => BOOKS[i][6] === wk && wk > 0).length;
  head('Shakespeare and Company · ' + R0.name, 'Scroll, open a book, keep it, write in it. New books arrive every week.');
  body(`<div class="tabs">${ROOMS.map((r, i) => `<button class="chip ${i === room ? 'on' : ''}" data-room="${i}">${esc(r.name)}</button>`).join('')}</div>
  <div class="tabs scrolltabs"><button class="chip ${shelf < 0 && !fresh ? 'on' : ''}" data-shelf="-1">All</button><button class="chip ${fresh ? 'on' : ''}" data-fresh="1">New this week${nNew ? ' (' + nNew + ')' : ''}</button>${R0.shelves.map((s, i) => `<button class="chip ${i === shelf ? 'on' : ''}" data-shelf="${i}">${esc(s)}</button>`).join('')}</div>
  <div class="row"><input id="bkSearch" type="search" placeholder="Search a title or author" value="${esc(bookQuery)}" aria-label="Search books"><button class="btn" data-x="shuffle">Shuffle</button></div><ul class="booklist" id="bookList"></ul>`);
  fillBooks(); $('bkSearch').addEventListener('input', e => { bookQuery = e.target.value; fillBooks(); });
};
function fillBooks() {
  const { room, shelf, fresh } = bookFocus, q = bookQuery.trim().toLowerCase(), wk = libWeek();
  let list = bookOrder.filter(i => (q ? true : BOOKS[i][0] === room) && (fresh ? BOOKS[i][6] === wk && wk > 0 || (!wk && i % 37 === wk) : shelf < 0 || BOOKS[i][1] === shelf) && (!q || (BOOKS[i][2] + ' ' + BOOKS[i][3]).toLowerCase().includes(q)));
  if (fresh && !list.length) list = bookOrder.filter(i => BOOKS[i][0] === room).slice(0, 6);
  const el = $('bookList'); if (!el) return;
  el.innerHTML = list.map(i => { const b = BOOKS[i], kept = hasThing('book' + i), isNew = b[6] === wk && wk > 0; return `<li class="bk ${i === bookOpenIdx ? 'open' : ''}"><button class="bkt" data-open="${i}"><b>${esc(b[2])}${isNew ? ' <em class="new">new</em>' : ''}</b><span>${esc(b[3])}${b[4] > 0 ? ', ' + b[4] : ''} · ${esc(ROOMS[b[0]].shelves[b[1]])}</span></button><button class="keep ${kept ? 'on' : ''}" data-keep="${i}">${kept ? 'Kept' : '+ Keep'}</button>${i === bookOpenIdx ? '<div class="bkd" id="bkd"></div>' : ''}</li>`; }).join('') || '<li class="muted">No books match.</li>';
  if (bookOpenIdx >= 0 && $('bkd')) fillBookDetail(bookOpenIdx);
}
function openBook(i, from) {
  if (!BOOKS[i]) return;
  if (drawer !== 'books' || bookFocus.room !== BOOKS[i][0]) { bookFocus = { room: BOOKS[i][0], shelf: BOOKS[i][1], fresh: false }; bookOrder = shuffle(visibleBooks()); if (!bookOrder.includes(i)) bookOrder.unshift(i); bookQuery = ''; }
  bookOpenIdx = i; bookFrom = from || ''; me.bk = i; pres();
  if (drawer !== 'books') openDrawer('books'); else fillBooks();
  setTimeout(() => { const d = $('bkd'); if (d) d.closest('li').scrollIntoView({ block: 'nearest' }); }, 20);
}
let bookFrom = '';
function fillBookDetail(i) {
  const b = BOOKS[i], el = $('bkd'), old = b[4] < 1929;
  const gut = 'https://www.gutenberg.org/ebooks/search/?query=' + encodeURIComponent(b[2] + ' ' + b[3].split(' ').slice(-1)[0]), ol = 'https://openlibrary.org/search?q=' + encodeURIComponent(b[2] + ' ' + b[3]);
  const J = journal.filter(j => j.book === i).sort((a, c) => (a.at || 0) - (c.at || 0));
  const bm = w => { const l = J.filter(j => j.kind === 'bookmark' && j.by === w).pop(); return l ? 'page ' + esc(l.page) : '—'; };
  el.innerHTML = `${bookFrom ? `<p class="from">${esc(bookFrom)}</p>` : ''}<p>${esc(b[5])}</p>
  <p class="small">${old ? `<a href="${gut}" target="_blank" rel="noopener">Read it free on Project Gutenberg</a> · ` : ''}<a href="${ol}" target="_blank" rel="noopener">${old ? 'Other editions' : 'Find a copy to borrow or buy'} (Open Library)</a></p>
  <div class="row"><button class="btn love" data-showbk="${i}">Show ${esc(otherName())}</button><button class="btn" data-readbk="${i}">Read it together</button></div>
  <div class="journal"><h4>Reading journal</h4>
  <p class="small">Bookmarks: ${esc(NAME.une)} ${bm('une')} · ${esc(NAME.ajo)} ${bm('ajo')}</p>
  <div class="row"><input id="jPage" type="number" min="1" inputmode="numeric" placeholder="Page" aria-label="Page number"><button class="btn" data-j="bookmark">Bookmark this page</button></div>
  <textarea id="jText" rows="3" placeholder="Copy a line you love, or write a note" aria-label="Quote or note"></textarea>
  <div class="row">${['yellow', 'pink', 'green', 'blue'].map(c => `<button class="hl ${c} ${jColor === c ? 'on' : ''}" data-hl="${c}" aria-label="${c} highlighter"></button>`).join('')}<button class="btn" data-j="quote">Highlight as a quote</button><button class="btn" data-j="note">Add as a note</button></div>
  ${J.filter(j => j.kind !== 'bookmark').length ? '<ul class="jl">' + J.filter(j => j.kind !== 'bookmark').map(j => `<li class="${j.kind === 'quote' ? 'q hl-' + esc(j.color || 'yellow') : 'n'}"><span>${esc(j.text)}</span><small>${esc(NAME[j.by] || '')}${j.page ? ' · p. ' + esc(j.page) : ''}</small>${j.by === me.who ? `<button class="x" data-rmj="${esc(j.id)}" aria-label="Delete">×</button>` : ''}</li>`).join('') + '</ul>' : ''}</div>`;
}
async function journalAdd(kind) {
  const i = bookOpenIdx, page = ($('jPage') || {}).value || '', text = (($('jText') || {}).value || '').trim();
  if (kind === 'bookmark' && !page) { toast('Type a page number first'); return; }
  if (kind !== 'bookmark' && !text) { toast('Write something first'); return; }
  const ok = await dbAdd('journal', { by: me.who, book: i, kind, page: String(page).slice(0, 6), text: text.slice(0, 1200), color: jColor, at: Date.now() }, 'journal');
  if (ok) { if (kind === 'quote') addThing('quote', '“' + text.slice(0, 110) + '” — ' + BOOKS[i][2], 'jq' + Date.now(), BOOKS[i][3]); toast(kind === 'bookmark' ? 'Bookmarked page ' + page : kind === 'quote' ? 'Highlighted' : 'Note saved'); fillBooks(); }
}

/* ---------- people (chat) ---------- */
let chatWith = null; const chats = {};
function talkTo(n) { n.say = ''; chatWith = n.id; if (!chats[n.id]) chats[n.id] = [{ who: 'npc', text: n.lines[0] }]; openDrawer('chat'); }
RENDER.chat = () => {
  const n = NPCS.find(x => x.id === chatWith); if (!n) return;
  head(n.name + ', ' + n.role, 'Say anything. ' + n.name + ' answers in their own voice.');
  body(`<div class="chatlog" id="chatLog"></div><form class="row chatf" id="chatForm"><input id="chatIn" autocomplete="off" placeholder="Say something to ${esc(n.name)}…" aria-label="Your message"><button class="btn love">Say it</button></form>`);
  fillChat(); $('chatForm').addEventListener('submit', e => { e.preventDefault(); const v = $('chatIn').value.trim(); if (v) { $('chatIn').value = ''; askNpc(n, v); } });
};
function fillChat() {
  const log = $('chatLog'); const n = NPCS.find(x => x.id === chatWith); if (!log || !n || !chats[chatWith]) return; log.innerHTML = '';
  for (const m of chats[chatWith]) { const d = document.createElement('p'); d.className = 'msg ' + m.who; const b = document.createElement('b'); b.textContent = m.who === 'npc' ? n.name : (me.name || NAME[me.who] || 'You'); d.append(b, document.createTextNode(' ' + m.text)); log.append(d); }
  log.scrollTop = log.scrollHeight;
}
async function askNpc(n, text) {
  const log = chats[n.id]; log.push({ who: 'me', text: text.slice(0, 600) }); const reply = { who: 'npc', text: '…' }; log.push(reply); fillChat();
  setTimeout(() => { reply.text = npcReply(n, text); fillChat(); }, 500 + Math.random() * 700);
}

/* ---------- cafés and markets ---------- */
const MENUS = { paris_cafe: ['Café crème', 'Croissant', 'Pain au chocolat', 'Hot chocolate', 'Citron pressé', 'Tarte aux pommes'], boulevard: ['Macchiato', 'Mountain tea (çaj mali)', 'Byrek with spinach', 'Baklava', 'Fresh orange juice'], prinzipal: ['Apples from the farmers market', 'A jar of honey', 'A bunch of tulips', 'A warm Brezel', 'Plums for a cake'] };
RENDER.order = () => {
  const m = MENUS[me.scene] || MENUS.paris_cafe;
  head(me.scene === 'prinzipal' ? 'Farmers market' : 'Order something', 'It goes on your list.');
  body(`<div class="list-acts">${m.map((x, i) => `<button class="act" data-order="${i}">${esc(x)}</button>`).join('')}</div>`);
};

/* ---------- supermarket and kitchen ---------- */
let basket = new Set(), useHome = true, marketSec = 'fruitveg';
function openMarket(sec) { marketSec = sec; openDrawer('market'); }
const itemName = id => (ITEMS.find(i => i[0] === id) || [, id])[1];
function suggestions(have, limit = 8) {
  const out = [];
  for (const r of RECIPES) { const need = r[4], got = need.filter(i => have.has(i)); if (!got.length) continue; const miss = need.filter(i => !have.has(i)), extra = r[5].filter(i => have.has(i)).length; out.push({ r, miss, score: got.length / need.length + extra * .05 }); }
  return out.sort((a, b) => b.score - a.score || a.miss.length - b.miss.length).slice(0, limit);
}
const sugHTML = list => (list.length ? '<ul class="sugs">' + list.map(s => `<li><button data-recipe="${s.r[0]}"><b>${esc(s.r[1])}</b><span>${esc(s.r[2])} · ${s.r[3]} min · ${s.miss.length ? 'still need ' + esc(s.miss.map(itemName).join(', ')) : 'you have everything'}</span></button></li>`).join('') + '</ul>' : '<p class="muted">Pick a few things and dishes will show up here.</p>');
RENDER.market = () => {
  const S0 = SECTIONS.find(s => s[0] === marketSec) || SECTIONS[0], have = new Set([...basket, ...(useHome ? home.pantry : [])]);
  head('Supermarket, Münster', 'Everything here is vegetarian. Pick what looks good and see what you could cook.');
  body(`<h4>1. Choose an aisle</h4><div class="aisles">${SECTIONS.map(s => `<button class="aisle ${s[0] === marketSec ? 'on' : ''}" data-sec="${s[0]}"><i aria-hidden="true">${SEC_ICON[s[0]] || '🛒'}</i>${esc(s[1])}</button>`).join('')}</div>
  <h4>2. Tap what you want · ${SEC_ICON[S0[0]] || ''} ${esc(S0[1])} <span class="muted small">${esc(S0[2])}</span></h4>
  <div class="items">${ITEMS.filter(i => i[2] === marketSec).map(i => `<button class="item ${basket.has(i[0]) ? 'on' : ''} ${home.pantry.includes(i[0]) ? 'home' : ''}" data-item="${i[0]}" aria-pressed="${basket.has(i[0])}"><i aria-hidden="true">${itemIcon(i[0])}</i><b>${esc(i[1])}</b><small>${esc(i[3])}${home.pantry.includes(i[0]) ? ' · at home' : ''}</small></button>`).join('')}</div>
  <h4>🧺 Your basket (${basket.size})</h4>${basket.size ? '<ul class="basket">' + [...basket].map(id => `<li><button data-item="${id}" aria-label="Take ${esc(itemName(id))} out of the basket">${itemIcon(id)} ${esc(itemName(id))} <span>×</span></button></li>`).join('') + '</ul>' : '<p class="muted">Empty. Tap things above to put them in.</p>'}
  <div class="row"><label class="tick"><input type="checkbox" id="useHome" ${useHome ? 'checked' : ''}> Also count what we have at home</label>${basket.size ? '<button class="btn" data-x="tofridge">Bring it home</button><button class="btn" data-x="clearbasket">Empty basket</button>' : ''}</div>
  <h4 id="dishes">🍳 You could cook</h4>${sugHTML(suggestions(have))}
  <div class="basketbar"><b>🧺 ${basket.size ? basket.size + ' in basket' : 'Basket is empty'}</b>${basket.size ? '<button class="btn" data-x="todishes">Dishes</button><button class="btn love" data-x="tofridge">Take home</button>' : ''}</div>`);
  { const on = document.querySelector('.aisle.on'); if (on) on.scrollIntoView({ block: 'nearest', inline: 'center' }); }
  $('useHome').onchange = e => { useHome = e.target.checked; RENDER.market(); };
};
RENDER.recipe = id => {
  const r = RECIPES.find(x => x[0] === id); if (!r) return; const have = new Set([...basket, ...home.pantry]);
  head(r[1], r[2] + ' · about ' + r[3] + ' minutes · vegetarian');
  body(`<h4>You need</h4><ul class="ing">${r[4].map(i => `<li class="${have.has(i) ? 'got' : ''}">${have.has(i) ? '✓ ' : ''}${esc(itemName(i))}</li>`).join('')}</ul>${r[5].length ? `<p class="small">Nice if you have: ${esc(r[5].map(itemName).join(', '))}. Plus salt, pepper and water.</p>` : ''}
  <h4>How</h4><ol class="steps">${r[6].map(s => `<li>${esc(s)}</li>`).join('')}</ol>
  <div class="row"><button class="btn love" data-cookit="${r[0]}">Cook it together at home</button><button class="btn" data-addmiss="${r[0]}">Missing things into the basket</button><button class="btn" data-x="backfood">Back</button></div>`);
};
RENDER.fridge = () => {
  head('What we have at home', 'Tap what\u2019s really in your kitchen. Dishes you could make show up first.');
  const have = new Set(home.pantry);
  body(`<h4>🍳 You could make</h4>${sugHTML(suggestions(have, 6))}` + SECTIONS.map(s => `<h4>${SEC_ICON[s[0]] || ''} ${esc(s[1])}</h4><div class="items">${ITEMS.filter(i => i[2] === s[0]).map(i => `<button class="item ${have.has(i[0]) ? 'on' : ''}" data-pantry="${i[0]}" aria-pressed="${have.has(i[0])}"><i aria-hidden="true">${itemIcon(i[0])}</i><b>${esc(i[1])}</b></button>`).join('')}</div>`).join('') + '<div class="row"><button class="btn" data-x="clearpantry">Clear everything</button></div>');
};
RENDER.cupboard = () => {
  head('Cups and plates', 'Choose a set. You both see the same table.');
  body(`<h4>Cups</h4><div class="sets">${CUPS.map(c => `<button class="set ${home.cups === c[0] ? 'on' : ''}" data-cup="${c[0]}"><i style="background:${c[2]};border-color:${c[3]}"></i>${esc(c[1])}</button>`).join('')}</div>
  <h4>Plates</h4><div class="sets">${PLATES.map(c => `<button class="set ${home.plates === c[0] ? 'on' : ''}" data-plate="${c[0]}"><i class="pl" style="background:${c[2]};border-color:${c[3]}"></i>${esc(c[1])}</button>`).join('')}</div>
  <div class="row"><button class="btn" data-x="cleartable">Clear the table</button></div>`);
};
const DRINKS = [['Coffee', '#4A2C1A'], ['Milky coffee', '#A9784E'], ['Black tea', '#7A3A1A'], ['Mountain tea', '#C99A2E'], ['Mint tea', '#8FAF5A'], ['Hot chocolate', '#5B3322']];
RENDER.coffee = () => { const cup = CUPS.find(c => c[0] === home.cups) || CUPS[0]; head('Coffee corner', 'Something warm in the ' + cup[1].toLowerCase() + '.'); body(`<div class="list-acts">${DRINKS.map((d, i) => `<button class="act" data-drink="${i}">${esc(d[0])}</button>`).join('')}</div>`); };
RENDER.cookpick = () => {
  head('Cook together', 'Pick a dish. The ones you can make with what\u2019s at home come first.');
  const sug = suggestions(new Set(home.pantry), 6), ids = new Set(sug.map(s => s.r[0]));
  body(`<h4>From what we have</h4>${sugHTML(sug)}<h4>All dishes</h4><ul class="sugs">${RECIPES.filter(r => !ids.has(r[0])).map(r => `<li><button data-recipe="${r[0]}"><b>${esc(r[1])}</b><span>${esc(r[2])} · ${r[3]} min</span></button></li>`).join('')}</ul>`);
};
RENDER.cook = () => {
  const c = home.cook, r = c && RECIPES.find(x => x[0] === c.rid); if (!r || !c.on) { RENDER.cookpick(); return; }
  head('Cooking: ' + r[1], 'Either of you can press "Next step". You both see the same step.');
  const done = c.step >= r[6].length;
  body(`<ol class="steps cooking">${r[6].map((s, i) => `<li class="${i < c.step ? 'done' : i === c.step ? 'now' : ''}">${esc(s)}</li>`).join('')}</ol>
  <div class="row">${done ? '<button class="btn love" data-x="plate">Plate it and put it on the table</button>' : '<button class="btn love" data-x="nextstep">Next step</button>'}<button class="btn" data-x="stopcook">Stop cooking</button></div>`);
};
const DISH_COL = { Italian: '#C9452E', Chinese: '#D98A2B', Japanese: '#E9D9B8', Korean: '#C51F2F', Albanian: '#E2B93B', Turkish: '#C9561C', Indian: '#E2A23B', Mexican: '#7A4A24', German: '#E8C27A', French: '#D9A25E', Breakfast: '#F3E3BF', Everyday: '#8FAF5A' };

/* ---------- rearranging your home ---------- */
let buildCat = 'Sit';
/* on a phone the rearrange panel sits at the bottom, so the room moves up into the space above it */
function fitBuildCam() {
  const ph = document.documentElement.classList.contains('phone');
  if (drawer !== 'build' || !ph) { camInset = 0; uiDirty = true; return; }
  const r = cv.getBoundingClientRect(), d = $('drawer').getBoundingClientRect();
  camInset = r.height ? Math.max(0, Math.min(.7, (r.bottom - d.top) / r.height)) : 0; uiDirty = true;
}
addEventListener('resize', () => setTimeout(fitBuildCam, 60));
const PROP_ICON = { couch: '🛋️', armchair: '💺', chair: '🪑', table: '🍽️', coffeetable: '☕', desk: '🖥️', bed: '🛏️', bookshelf: '📚', lowshelf: '📚', lamp: '💡', plant: '🪴', monstera: '🌿', piano: '🎹', recordplayer: '🎶', gametable: '♟️', tv: '🎬', candles: '🕯️', cat: '🐈', rug: '🟠', kilim: '🟥', fridge: '🧊', counter: '🟫', stove: '🍳', coffeemaker: '☕', sink: '🚰', cupboard: '🍵', bathtub: '🛁', basin: '🚿', towel: '🧺', mailbox: '📮', window: '🪟', tree: '🌳' };
const propIcon = t => PROP_ICON[t] || '📦';
let buildView = 'main';
RENDER.build = () => {
  if (!S.editable) { head('Rearrange', 'You can rearrange the rooms of your home, the tattoo studio and the PhD corner.'); body('<div class="row"><button class="btn go" data-x="gohome">Go home</button></div>'); return; }
  buildMode = buildMode || { sel: -1, placing: null, moving: false };
  const L = S, cats = [...new Set(CATALOG.map(t => PROPS[t].cat))];
  const sel = buildMode.sel >= 0 ? L.props[buildMode.sel] : null;
  let h = '';
  if (sel) {
    head(propIcon(sel.t) + ' ' + PROPS[sel.t].name, 'Arrows move it. Or tap the floor where it should go.');
    h = `<div class="pad4" role="group" aria-label="Move it"><button class="btn" data-mv="-1,0" aria-label="Move up and left">↖</button><button class="btn" data-mv="0,-1" aria-label="Move up and right">↗</button><button class="btn" data-mv="0,1" aria-label="Move down and left">↙</button><button class="btn" data-mv="1,0" aria-label="Move down and right">↘</button></div>
    <div class="grid4"><button class="btn" data-b="turn">↻ Turn</button><button class="btn" data-b="color">🎨 Colour</button><button class="btn" data-b="remove">Put away</button><button class="btn love" data-b="done">Done</button></div>`;
  } else if (buildView === 'add') {
    head('Add something', 'Tap a piece to put it in the room.');
    h = `<div class="tabs scrolltabs">${cats.map(c => `<button class="chip ${buildCat === c ? 'on' : ''}" data-bcat="${esc(c)}">${esc(c)}</button>`).join('')}</div>
    <div class="strip">${CATALOG.filter(t => PROPS[t].cat === buildCat).map(t => `<button class="item" data-place="${t}"><i aria-hidden="true">${propIcon(t)}</i><b>${esc(PROPS[t].name)}</b></button>`).join('')}</div>
    <div class="row tight"><button class="btn" data-bv="main">← Back</button></div>`;
  } else if (buildView === 'look') {
    head('Walls and floor', S.name);
    h = `${S.studio ? '' : `<div class="swatches">${Object.keys(WALLS).filter(k => k !== 'glass').map(k => `<button class="sw ${S.wallc === k ? 'on' : ''}" data-wall="${k}" style="background:${WALLS[k]}" aria-label="${k} walls"></button>`).join('')}</div>`}
    <div class="tabs scrolltabs" style="margin-top:8px">${['wood', 'darkwood', 'herring', 'tiles', 'terrazzo', 'mint', 'terracotta', 'carpet'].map(k => `<button class="chip ${S.floor === k ? 'on' : ''}" data-floor="${k}">${k}</button>`).join('')}</div>
    <div class="row tight"><button class="btn" data-bv="main">← Back</button><button class="btn" data-b="reset">Back to how it was</button></div>`;
  } else {
    head('Rearrange: ' + S.name, 'Tap a piece in the room, or pick it here.');
    h = `<div class="pieces strip">${L.props.map((p, i) => `<button class="chip" data-piece="${i}">${propIcon(p.t)} ${esc(PROPS[p.t] ? PROPS[p.t].name : p.t)}</button>`).join('')}</div>
    <div class="row tight"><button class="btn" data-bv="add">＋ Add</button><button class="btn" data-bv="look">Walls & floor</button><button class="btn love" data-b="close">Finished</button></div>`;
  }
  body(h);
  setTimeout(fitBuildCam, 30);
};
/* put a new piece on the first free spot near the middle of the room */
function placeNew(t) {
  const cx0 = Math.floor(S.w / 2), cy0 = Math.floor(S.h / 2); let best = null;
  for (let r = 0; r < Math.max(S.w, S.h) && !best; r++) for (let i = cx0 - r; i <= cx0 + r && !best; i++) for (let j = cy0 - r; j <= cy0 + r && !best; j++) if (fits(S.props, t, i, j, 0, -1)) best = [i, j];
  if (!best) { toast('There\u2019s no free space for that. Put something away first.'); return; }
  editLayout(L => { L.props.push({ t, x: best[0], y: best[1], r: 0 }); buildMode.sel = L.props.length - 1; });
  toast(propIcon(t) + ' Added. Use the arrows to move it where you like.');
}
function nudge(dx, dy) {
  const p = S.props[buildMode.sel]; if (!p) return;
  if (!fits(S.props, p.t, p.x + dx, p.y + dy, p.r, buildMode.sel)) { toast('It can\u2019t go further that way'); return; }
  editLayout(L => { L.props[buildMode.sel].x += dx; L.props[buildMode.sel].y += dy; });
}
function editLayout(fn) { const id = me.scene; const cur = scene(id); const L = { v: 2, props: cur.props.map(p => ({ ...p })), wallc: cur.wallc, floor: cur.floor }; fn(L); layouts[id] = L; saveLayout(id); rebuild(); RENDER.build(); }
function reserved(i, j) { for (const d of S.deco || []) if (d.to) { const di = d.wall === 'L' ? 0 : Math.floor(d.at), dj = d.wall === 'L' ? Math.floor(d.at) : 0; if (i === di && j === dj) return true; } return false; }
function fits(props, t, x, y, r, ignore) {
  const P = PROPS[t], [w, d] = r ? [P.d, P.w] : [P.w, P.d];
  if (x < 0 || y < 0 || x + w > S.w || y + d > S.h) return false;
  for (let i = x; i < x + w; i++) for (let j = y; j < y + d; j++) if (reserved(i, j) && P.solid) return false;
  if (!P.solid) return true;
  for (let k = 0; k < props.length; k++) { if (k === ignore) continue; const q = props[k], Q = PROPS[q.t]; if (!Q || !Q.solid) continue; const [qw, qd] = dims(q); if (x < q.x + qw && x + w > q.x && y < q.y + qd && y + d > q.y) return false; }
  return true;
}
function buildClick(x, y) {
  const [gx, gy] = screenToGrid(x, y + 4), i = Math.floor(gx), j = Math.floor(gy);
  const hs = (hitAt(x, y) || []).filter(h => h.kind === 'prop'), solidHit = hs.find(h => PROPS[h.p.t].solid), anyHit = solidHit || hs[0];
  if (buildMode.sel >= 0 && S.props[buildMode.sel]) {
    const p = S.props[buildMode.sel];
    if (solidHit && S.props.indexOf(solidHit.p) !== buildMode.sel) { buildMode.sel = S.props.indexOf(solidHit.p); RENDER.build(); return; }
    if (anyHit && anyHit.p === p) return;
    if (i === p.x && j === p.y) return;
    if (!fits(S.props, p.t, i, j, p.r, buildMode.sel)) { toast('It doesn\u2019t fit there. Try the arrows.'); return; }
    editLayout(L => { L.props[buildMode.sel].x = i; L.props[buildMode.sel].y = j; }); return;
  }
  if (anyHit) { buildMode.sel = S.props.indexOf(anyHit.p); RENDER.build(); return; }
  const k = S.props.findIndex(q => { const [w, d] = dims(q); return i >= q.x && i < q.x + w && j >= q.y && j < q.y + d; });
  if (k >= 0) { buildMode.sel = k; RENDER.build(); }
}
function drawBuildOverlay(t) {
  for (let i = 0; i < S.w; i++) for (let j = 0; j < S.h; j++) poly([iso(i, j), iso(i + 1, j), iso(i + 1, j + 1), iso(i, j + 1)], null, 'rgba(255,255,255,.18)');
  if (buildMode.sel >= 0 && S.props[buildMode.sel]) { const p = S.props[buildMode.sel], [w, d] = dims(p); poly([iso(p.x, p.y), iso(p.x + w, p.y), iso(p.x + w, p.y + d), iso(p.x, p.y + d)], `rgba(242,180,60,${.35 + .2 * Math.sin(t * 5)})`, '#F2B43C'); }
}

/* ---------- one click handler for every panel ---------- */
$('dBody').addEventListener('click', async e => {
  if (e.target.closest('a')) return;
  const t = e.target.closest('button'); if (!t || t.disabled) return; const d = t.dataset;
  if (d.q || d.act) return; // handled above
  // lists & questions
  if (d.x === 'newq') { qIndex = Math.floor(Math.random() * QUESTIONS.length); RENDER.lists(); }
  else if (d.x === 'silly') { qIndex = 100 + Math.floor(Math.random() * SILLY.length); RENDER.lists(); }
  else if (d.x === 'askq') { if (qIndex < 0) qIndex = 0; me.q = { i: qIndex, n: me.q.n + 1 }; pres(); toast('You asked ' + otherName() + ': ' + qText(qIndex)); }
  else if (d.tab) { listTab = d.tab; RENDER.lists(); }
  else if (d.ts) { document.body.classList.remove('ts-l', 'ts-xl'); if (d.ts !== 'm') document.body.classList.add('ts-' + d.ts); try { localStorage.setItem('bashke_ts', d.ts); } catch (err) {} RENDER.me(); }
  else if (d.rm) dbDel('things', d.rm, 'things');
  else if (d.mailit) openDrawer('write', d.mailit);
  // mail
  else if (d.x === 'write') openDrawer('write');
  else if (d.x === 'gomail') { goScene('home_living'); walkTo(me, 1, 6); openDrawer('mail'); }
  else if (d.letter) openDrawer('letter', d.letter);
  else if (d.x === 'mailback') openDrawer('mail');
  else if (d.paper) { paper = d.paper; draftLetter = ($('letterText') || {}).value || draftLetter; RENDER.write(); }
  else if (d.x === 'send') sendLetter();
  else if (d.pick !== undefined) { const m = mail.find(x => x.id === drawerArg); const it = m && m.items[+d.pick]; if (it) { await addThing(it.cat, it.name, 'mail' + m.id + d.pick, 'A letter from ' + NAME[m.from], { from: m.from, ...(it.photo ? { photo: it.photo } : {}) }); dbUpd('mail', m.id, { picked: [...(m.picked || []), +d.pick] }, 'mail'); } }
  // notes
  else if (d.nk) { noteKind = d.nk; RENDER.notes(); }
  else if (d.x === 'savenote') saveNote();
  else if (d.rmnote) { if (d.priv && db && myId) { try { await db.doc('data/users/' + myId + '/' + d.rmnote).delete(); } catch (err) {} } else dbDel('notes', d.rmnote, 'notes'); }
  // me
  else if (d.x === 'switch') showPick();
  else if (d.cam) { camMode = d.cam; save(); uiDirty = true; RENDER.me(); }
  else if (d.look) { look = d.look; applyLook(); save(); RENDER.me(); }
  else if (d.x === 'install') { if (window.installPrompt) { window.installPrompt.prompt(); window.installPrompt = null; } fillInstall(); }
  else if (d.x === 'copylink' || d.x === 'copymine') { const w = d.x === 'copylink' ? other(me.who) : me.who, l = NET.link(w); try { await navigator.clipboard.writeText(l); toast(d.x === 'copylink' ? NAME[w] + '\u2019s link copied. Send it only to her.' : 'Your own link copied.'); } catch (err) { prompt('Copy this link:', l); } }
  else if (d.x === 'bot') { botOn = !botOn; save(); RENDER.me(); }
  else if (d.x === 'wx') { toast('Checking the weather…'); await refreshWeather(true); RENDER.me(); }
  // books
  else if (d.room) { bookFocus = { room: +d.room, shelf: -1, fresh: false }; bookOpenIdx = -1; RENDER.books(); }
  else if (d.shelf) { bookFocus.shelf = +d.shelf; bookFocus.fresh = false; bookOpenIdx = -1; RENDER.books(); }
  else if (d.fresh) { bookFocus.fresh = true; bookFocus.shelf = -1; RENDER.books(); }
  else if (d.x === 'shuffle') { shuffle(bookOrder); fillBooks(); }
  else if (d.keep) { const i = +d.keep, b = BOOKS[i]; await addThing('book', b[2] + ', ' + b[3], 'book' + i, 'Shakespeare and Company'); fillBooks(); }
  else if (d.open) { const i = +d.open; if (bookOpenIdx === i) { bookOpenIdx = -1; me.bk = -1; pres(); fillBooks(); } else { bookFrom = ''; openBook(i); } }
  else if (d.showbk) { me.show = { i: +d.showbk, n: me.show.n + 1 }; pres(); toast(remote ? 'Shown to ' + otherName() : NAME[other(me.who)] + ' (practice): ooh, let\u2019s read this one'); }
  else if (d.readbk) { me.bk = +d.readbk; if (!(S.acts || []).some(a => a[0] === 'readbook')) goScene('shop_up'); if (effFx() !== 'readbook') setFx('readbook'); }
  else if (d.hl) { jColor = d.hl; for (const b of document.querySelectorAll('.hl')) b.classList.toggle('on', b.dataset.hl === jColor); }
  else if (d.j) journalAdd(d.j);
  else if (d.rmj) dbDel('journal', d.rmj, 'journal');
  // cafés
  else if (d.order !== undefined) { const m = MENUS[me.scene] || MENUS.paris_cafe; addThing('food', m[+d.order], 'order' + Date.now(), S.name); if (me.scene !== 'prinzipal') doAct('coffee'); }
  // market & kitchen
  else if (d.sec) { marketSec = d.sec; RENDER.market(); }
  else if (d.item) { basket.has(d.item) ? basket.delete(d.item) : basket.add(d.item); RENDER.market(); }
  else if (d.x === 'tofridge') { homeWrite({ pantry: [...new Set([...home.pantry, ...basket])] }); toast('Unpacked at home: ' + [...basket].map(itemName).join(', ')); basket.clear(); RENDER.market(); }
  else if (d.x === 'update') { toast('Getting the newest version…'); try { const rs = await navigator.serviceWorker.getRegistrations(); await Promise.all(rs.map(r => r.unregister())); const ks = await caches.keys(); await Promise.all(ks.map(k => caches.delete(k))); } catch (err) {} location.replace(location.pathname + '?fresh=' + Date.now() + location.hash); }
  else if (d.x === 'todishes') { const t2 = $('dishes'); if (t2) t2.scrollIntoView({ behavior: 'smooth', block: 'start' }); }
  else if (d.x === 'clearbasket') { basket.clear(); RENDER.market(); }
  else if (d.recipe) openDrawer('recipe', d.recipe);
  else if (d.x === 'backfood') openDrawer(me.scene === 'market' ? 'market' : 'cookpick');
  else if (d.addmiss) { const r = RECIPES.find(x => x[0] === d.addmiss); r[4].forEach(i => { if (!home.pantry.includes(i)) basket.add(i); }); toast('Added to the basket'); if (me.scene !== 'market') goScene('market'); openMarket(ITEMS.find(i => i[0] === r[4][0])[2]); }
  else if (d.cookit) { homeWrite({ cook: { rid: d.cookit, step: 0, on: true } }); if (me.scene !== 'home_kitchen') goScene('home_kitchen'); walkTo(me, 2, 1); openDrawer('cook'); }
  else if (d.pantry) { const s = new Set(home.pantry); s.has(d.pantry) ? s.delete(d.pantry) : s.add(d.pantry); homeWrite({ pantry: [...s] }); }
  else if (d.x === 'clearpantry') homeWrite({ pantry: [] });
  else if (d.cup) homeWrite({ cups: d.cup });
  else if (d.plate) homeWrite({ plates: d.plate });
  else if (d.x === 'cleartable') { homeWrite({ table: [] }); toast('Table cleared'); }
  else if (d.drink) { const dr = DRINKS[+d.drink]; doAct('coffee'); homeWrite({ table: [...(home.table || []).slice(-3), { kind: 'drink', name: dr[0], col: dr[1] }] }); addThing('made', dr[0] + ' in our ' + ((CUPS.find(c => c[0] === home.cups) || CUPS[0])[1]).toLowerCase(), 'drink' + Date.now(), 'Kitchen'); }
  else if (d.x === 'nextstep') homeWrite({ cook: { ...home.cook, step: home.cook.step + 1 } });
  else if (d.x === 'stopcook') homeWrite({ cook: null });
  else if (d.x === 'plate') { const r = RECIPES.find(x => x[0] === home.cook.rid); homeWrite({ cook: null, dishes: (home.dishes || 0) + 1, table: [...(home.table || []).slice(-3), { kind: 'dish', name: r[1], col: DISH_COL[r[2]] || '#C99A2E' }] }); addThing('made', r[1] + ', cooked together', 'dish' + Date.now(), 'Kitchen'); toast(r[1] + ' is on the table. Sit down and eat?'); }
  // build
  else if (d.x === 'gohome') goScene('home_living');
  else if (d.bv) { buildView = d.bv; RENDER.build(); }
  else if (d.bcat) { buildCat = d.bcat; RENDER.build(); }
  else if (d.place) { buildMode.placing = null; buildView = 'main'; placeNew(d.place); }
  else if (d.piece !== undefined) { buildMode.sel = +d.piece; buildMode.moving = true; RENDER.build(); }
  else if (d.mv) { const [dx, dy] = d.mv.split(',').map(Number); nudge(dx, dy); }
  else if (d.wall) editLayout(L => { L.wallc = d.wall; });
  else if (d.floor) editLayout(L => { L.floor = d.floor; });
  else if (d.b === 'move') { buildMode.moving = true; RENDER.build(); }
  else if (d.b === 'turn') { const p = S.props[buildMode.sel]; if (p && fits(S.props, p.t, p.x, p.y, p.r ? 0 : 1, buildMode.sel)) editLayout(L => { L.props[buildMode.sel].r = p.r ? 0 : 1; }); else toast('No room to turn it here'); }
  else if (d.b === 'color') editLayout(L => { const p = L.props[buildMode.sel]; const i = PAL.indexOf(p.c); p.c = PAL[(i + 1) % PAL.length]; });
  else if (d.b === 'remove') { editLayout(L => { L.props.splice(buildMode.sel, 1); }); buildMode.sel = -1; RENDER.build(); }
  else if (d.b === 'done') { buildMode.sel = -1; buildMode.moving = false; RENDER.build(); setTimeout(fitBuildCam, 40); }
  else if (d.b === 'reset') { editLayout(L => { L.props = SC[me.scene].props.map(p => ({ ...p })); L.wallc = SC[me.scene].wallc; L.floor = SC[me.scene].floor; }); }
  else if (d.b === 'close') closeDrawer();
  else if (d.game || d.gm !== undefined || d.gx) gameClick(d);
});

/* ---------- picker ---------- */
let pickWho = me.who;
function showPick() { $('pick').hidden = false; $('nameIn').value = me.name; selPick(me.who); const locked = !!NET.as; $('pickUne').hidden = locked && NET.as !== 'une'; $('pickAjo').hidden = locked && NET.as !== 'ajo'; document.querySelector('#pick h2').textContent = locked ? 'Hi, ' + NAME[NET.as] + '!' : 'Who are you?'; }
function selPick(w) { pickWho = w; $('pickUne').classList.toggle('sel', w === 'une'); $('pickAjo').classList.toggle('sel', w === 'ajo'); }
$('pickUne').onclick = () => selPick('une'); $('pickAjo').onclick = () => selPick('ajo');
$('startBtn').onclick = () => { if (NET.as) pickWho = NET.as; if (!pickWho) { selPick('une'); return; } me.who = pickWho; me.name = $('nameIn').value.trim().slice(0, 16); $('pick').hidden = true; save(); pres(true); onPeers(room ? room.peers() : []); uiDirty = true; updStatus(); };

/* ---------- start ---------- */
function start(d) {
  applyLook();
  if (NET.as) me.who = NET.as; else if (d && d.who && !me.who) me.who = d.who; if (d && SC[d.scene] && SC[d.scene].kind !== 'map') me.scene = d.scene;
  viewScene = me.scene; rebuild(); const sp = S.spawn || [3, 4]; const [i, j] = nearestFree(sp[0], sp[1]); me.x = i + .5; me.y = j + .5;
  const [bi, bj] = nearestFree(i + 2, j - 1); bot.x = bi + .5; bot.y = bj + .5;
  if (!me.who) showPick(); uiDirty = true; updStatus(); requestAnimationFrame(loop);
}
const hot = window.claude && window.claude.hot;
if (hot && hot.snapshot) hot.snapshot(() => ({ who: me.who, scene: me.scene }));
if (hot && hot.ready) hot.ready(start); else start(hot && hot.data ? hot.data : {});
