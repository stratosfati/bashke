/* ============ Being together online, through your own free Firebase database ============
   Everything shared lives under  bashke/<your private room key>/ ...
   The room key is part of your link (after the #), never in the code on GitHub. */
const NET = { ok: false, key: null, reason: '' };
(function () {
  const cfgOk = typeof FIREBASE_CONFIG === 'object' && FIREBASE_CONFIG && FIREBASE_CONFIG.apiKey && !/PASTE/i.test(FIREBASE_CONFIG.apiKey) && FIREBASE_CONFIG.databaseURL;
  const fromHash = (location.hash.match(/k=([A-Za-z0-9_-]{20,64})/) || [])[1];
  const asHash = ((location.hash.match(/as=(rinea|jeta)/i) || [])[1] || '').toLowerCase();
  if (asHash) try {
    const want = asHash === 'jeta' ? 'ajo' : 'une', had = localStorage.getItem('bashke_as');
    // a phone that already belongs to one of you only switches if you say so (e.g. you opened her link just to check it)
    if (!had || had === want || confirm('This phone is ' + (had === 'ajo' ? 'Jeta' : 'Rinea') + '\u2019s. This link is ' + (want === 'ajo' ? 'Jeta' : 'Rinea') + '\u2019s.\n\nSwitch this phone to ' + (want === 'ajo' ? 'Jeta' : 'Rinea') + '?')) localStorage.setItem('bashke_as', want);
  } catch (e) {}
  try { NET.as = localStorage.getItem('bashke_as') || null; } catch (e) { NET.as = asHash ? (asHash === 'jeta' ? 'ajo' : 'une') : null; }
  let saved = null; try { saved = localStorage.getItem('bashke_room'); } catch (e) {}
  NET.key = fromHash || saved || null;
  if (fromHash) try { localStorage.setItem('bashke_room', fromHash); } catch (e) {}
  if (NET.key && (!fromHash || !asHash)) { try { history.replaceState(null, '', '#k=' + NET.key + (NET.as ? '&as=' + (NET.as === 'ajo' ? 'jeta' : 'rinea') : '')); } catch (e) {} }
  if (!cfgOk) { NET.reason = 'config'; return; }
  if (typeof firebase === 'undefined') { NET.reason = 'offline'; return; }
  if (!NET.key) { NET.reason = 'nokey'; return; }
  try { firebase.initializeApp(FIREBASE_CONFIG); NET.rt = firebase.database(); NET.ok = true; } catch (e) { NET.reason = 'init'; console.error(e); }
})();
/* join a world from a pasted link or code (e.g. when a home-screen app opened without it) */
NET.join = function (text) {
  const t = String(text || '').trim(), m = t.match(/k=([A-Za-z0-9_-]{20,64})/) || t.match(/^([A-Za-z0-9_-]{20,64})$/); if (!m) return false;
  const as = ((t.match(/as=(rinea|jeta)/i) || [])[1] || '').toLowerCase();
  try { localStorage.setItem('bashke_room', m[1]); if (as) localStorage.setItem('bashke_as', as === 'jeta' ? 'ajo' : 'une'); } catch (e) {}
  location.hash = 'k=' + m[1] + (as ? '&as=' + as : ''); location.reload(); return true;
};
NET.newRoom = function () {
  const a = new Uint8Array(24); crypto.getRandomValues(a);
  const k = Array.from(a, b => 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789-_'[b % 64]).join('');
  try { localStorage.setItem('bashke_room', k); } catch (e) {}
  location.hash = 'k=' + k; location.reload();
};
NET.link = who => location.origin + location.pathname + '#k=' + NET.key + (who ? '&as=' + (who === 'ajo' ? 'jeta' : 'rinea') : '');

/* -- the shared store, shaped like the little API the game already uses -- */
function makeDb() {
  const base = 'bashke/' + NET.key + '/', rt = NET.rt;
  const P = path => base + path.replace(/^data\/users\//, 'private/');
  const pack = v => ({ j: JSON.stringify(v) }), unpack = v => { try { return v && typeof v.j === 'string' ? JSON.parse(v.j) : v; } catch (e) { return null; } };
  const docRef = path => ({
    get: () => rt.ref(P(path)).get().then(s => ({ exists: s.exists(), data: () => unpack(s.val()) })),
    set: v => rt.ref(P(path)).set(pack(v)),
    update: patch => rt.ref(P(path)).get().then(s => rt.ref(P(path)).set(pack({ ...(unpack(s.val()) || {}), ...patch }))),
    delete: () => rt.ref(P(path)).remove(),
    onSnapshot(fn, err) { const r = rt.ref(P(path)); const h = s => fn({ exists: s.exists(), data: () => unpack(s.val()), metadata: { fromCache: false } }); r.on('value', h, e => err && err(e)); return () => r.off('value', h); },
  });
  return {
    doc: docRef,
    collection: path => ({
      add: v => { const r = rt.ref(P(path)).push(); return r.set(pack(v)).then(() => r); },
      doc: id => docRef(path + '/' + id),
      onSnapshot(fn, err) { const r = rt.ref(P(path)); const h = s => { const docs = []; s.forEach(c => { const v = unpack(c.val()); if (v) docs.push({ id: c.key, data: () => v }); }); fn({ docs, size: docs.length, empty: !docs.length, metadata: { fromCache: false } }); }; r.on('value', h, e => err && err(e)); return () => r.off('value', h); },
    }),
  };
}
/* -- live presence: where each of you is, right now -- */
function makeRoom() {
  const rt = NET.rt, base = 'bashke/' + NET.key + '/presence/';
  const tab = 't' + Math.random().toString(36).slice(2, 10);
  const mine = rt.ref(base + tab);
  let peers = [], connected = false, lastG = null;
  const peerH = [], connH = [];
  rt.ref('.info/connected').on('value', s => { connected = !!s.val(); if (connected) { mine.onDisconnect().remove(); if (lastG) mine.set({ g: JSON.stringify(lastG), at: firebase.database.ServerValue.TIMESTAMP }); } connH.forEach(f => f(connected)); });
  rt.ref(base).on('value', s => {
    const now = Date.now(), list = [];
    s.forEach(c => { const v = c.val() || {}; let g = null; try { g = JSON.parse(v.g); } catch (e) {} if (!g) return; if (c.key !== tab && v.at && now - v.at > 120000 + 60000) return; list.push({ peer: c.key, sameTab: c.key === tab, isMe: c.key === tab, kind: 'viewer', guest: false, by: null, presence: { g }, updatedAt: v.at || now }); });
    peers = list; peerH.forEach(f => f({ peers }));
  });
  let pending = null, timer = null;
  const flush = () => { timer = null; if (!pending) return; lastG = pending; pending = null; mine.set({ g: JSON.stringify(lastG), at: firebase.database.ServerValue.TIMESTAMP }).catch(() => {}); };
  setInterval(() => { if (lastG && connected) mine.update({ at: firebase.database.ServerValue.TIMESTAMP }).catch(() => {}); }, 60000);
  return {
    presence(patch) { pending = { ...(pending || lastG || {}), ...(patch.g || patch) }; if (patch.g) pending = patch.g; if (!timer) timer = setTimeout(flush, 180); return Promise.resolve(); },
    onPeers(fn) { peerH.push(fn); setTimeout(() => fn({ peers }), 0); return () => {}; },
    onConnection(fn) { connH.push(fn); setTimeout(() => fn(connected), 0); return () => {}; },
    peers: () => peers, connected: () => connected,
  };
}
/* the game asks for its "capabilities" here; only "room", "db" and "user" exist here */
window.claude = { use: async n => (!NET.ok ? null : n === 'db' ? (NET._db = NET._db || makeDb()) : n === 'room' ? (NET._room = NET._room || makeRoom()) : n === 'user' ? { id: async () => (me && me.who ? 'p_' + me.who : null) } : null) };
