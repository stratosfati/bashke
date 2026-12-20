/* ============ Bashkë: core ============ */
const $ = id => document.getElementById(id);
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
if (matchMedia('(max-width: 979px)').matches) document.querySelector('.case').after($('drawer'));
const IM = {};
for (const w in SPRITES) { IM[w] = {}; for (const k in SPRITES[w]) { const i = new Image(); i.src = SPRITES[w][k]; IM[w][k] = i; } }
$('imgUne').src = SPRITES.une.idle; $('imgAjo').src = SPRITES.ajo.idle;
const NAME = { une: 'Rinea', ajo: 'Jeta' };
const ABOUT = { une: 'Rinea studies design, industrial design and public space architecture, and lives in Prishtina.', ajo: 'Jeta studies anthropology, activism and love, and is doing a PhD in Münster on activism in Kosovo in the 1990s and after.' };
const COL = { une: '#3D58B0', ajo: '#C51F2F' };
const HOME_CITY = { une: 'prishtina', ajo: 'munster' };
const other = w => (w === 'une' ? 'ajo' : 'une');
const LAUNCH = Date.UTC(2026, 11, 14), WEEK = 7 * 864e5;
const libWeek = () => Math.max(0, Math.floor((Date.now() - LAUNCH) / WEEK));

/* ---------- state ---------- */
let camInset = 0;
let uiDirty = true, drawer = null, drawerArg = null, qIndex = -1, buildMode = null;
let store = {}; try { store = JSON.parse(localStorage.getItem('bashke4') || '{}'); } catch (e) {}
const me = { who: (typeof NET !== 'undefined' && NET.as) || store.who || null, name: store.name || '', scene: SC[store.scene] && SC[store.scene].kind !== 'map' ? store.scene : 'home_living', x: 3.5, y: 5.5, path: [], pose: 'stand', sz: 0, hold: false, moving: false,
  act: { k: '', n: 0 }, fx: { k: '', n: 0, on: false }, heart: 0, bk: -1, show: { i: -1, n: 0 }, q: { i: -1, n: 0 }, leftSeat: false };
let viewScene = me.scene;            // what the screen shows (can be a map while you stay at your place)
let camMode = store.cam || 'still';
let botOn = store.bot !== false, musicOn = false, look = store.lk || 'pixel';
const save = () => { try { localStorage.setItem('bashke4', JSON.stringify({ who: me.who, name: me.name, scene: me.scene, bot: botOn, lk: look, cam: camMode, pj: !!me.pj, ng: !!me.ng })); } catch (e) {} };
let remote = null, dupe = false, conn = false, room = null, db = null, userCap = null, myId = null;
const seen = { act: -1, heart: -1, fx: -1, show: -1, q: -1 };
const bot = { x: 5.5, y: 5.5, path: [], pose: 'stand', sz: 0, moving: false, wait: 1, hold: false, bk: -1, nextBk: 25 };
let anim = null, parts = [], toastT = 0, fxActive = null, fxT0 = 0, travelT = 0, travelMsg = '';
let home = { pantry: [], cups: 'speckled', plates: 'enamel', table: [], cook: null };
let layouts = {};                      // editable rooms: sceneId -> {props, wallc, floor}
let things = [], notesShared = [], notesMine = [], journal = [], mail = [], weather = null, game = null;
const npcs = NPCS.map(n => ({ ...n, x0: n.x, y0: n.y, tx: n.x, ty: n.y, moving: false, wait: 3 + Math.random() * 5, sayT: 120 + Math.random() * 200, say: '' }));

/* ---------- scenes with saved layouts ---------- */
/* rooms saved before the bedside table existed get one next to the bed */
function withNightstand(id, props) {
  if (id !== 'home_bed' || props.some(p => p.t === 'nightstand')) return props;
  const bed = props.find(p => p.t === 'bed'), s = SC[id]; if (!bed) return props;
  const [bw, bd] = dims(bed), taken = (i, j) => i < 0 || j < 0 || i >= s.w || j >= s.h || props.some(q => { const Q = PROPS[q.t]; if (!Q || !Q.solid) return false; const [w, d] = dims(q); return i >= q.x && i < q.x + w && j >= q.y && j < q.y + d; });
  const spots = [[bed.x - 1, bed.y], [bed.x + bw, bed.y], [bed.x - 1, bed.y + 1], [bed.x + bw, bed.y + 1], [bed.x, bed.y + bd], [bed.x - 1, bed.y + bd]];
  const sp = spots.find(([i, j]) => !taken(i, j)); return sp ? [...props, { t: 'nightstand', x: sp[0], y: sp[1], r: 0 }] : props;
}
function scene(id) { const s = SC[id]; if (!s) return SC.home_living; if (!s.editable || !layouts[id]) return s; const L = layouts[id]; return { ...s, props: (Array.isArray(L.props) ? L.props : s.props).filter(p => PROPS[p.t] && p.t !== 'nightstand'), wallc: WALLS[L.wallc] ? L.wallc : s.wallc, floor: FLOORS[L.floor] ? L.floor : s.floor }; }
let S = scene(me.scene), blocked = [];
function rebuild() {
  S = scene(me.scene); blocked = Array.from({ length: S.w }, () => Array(S.h).fill(false));
  for (const [x, y, w, h] of S.water || []) for (let i = x; i < x + w; i++) for (let j = y; j < y + h; j++) if (blocked[i] && j < S.h) blocked[i][j] = true;
  for (const p of S.props) { if (!PROPS[p.t].solid) continue; const [w, d] = dims(p); for (let i = Math.floor(p.x); i < p.x + w; i++) for (let j = Math.floor(p.y); j < p.y + d; j++) if (blocked[i] && j < S.h) blocked[i][j] = true; }
}
const walkable = (i, j) => i >= 0 && j >= 0 && i < S.w && j < S.h && !blocked[i][j];
function nearestFree(i, j) { if (walkable(i, j)) return [i, j]; for (let r = 1; r < 8; r++) for (let a = -r; a <= r; a++) for (const [x, y] of [[i + a, j - r], [i + a, j + r], [i - r, j + a], [i + r, j + a]]) if (walkable(x, y)) return [x, y]; return [Math.floor(S.w / 2), S.h - 1]; }
function findPath(fx, fy, tx, ty) {
  [tx, ty] = nearestFree(tx, ty); [fx, fy] = nearestFree(fx, fy);
  const prev = {}, key = (x, y) => x + ',' + y, q = [[fx, fy]]; prev[key(fx, fy)] = null;
  while (q.length) { const [x, y] = q.shift(); if (x === tx && y === ty) break; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, -1], [1, -1], [-1, 1]]) { const nx = x + dx, ny = y + dy, k = key(nx, ny); if (k in prev || !walkable(nx, ny)) continue; if (dx && dy && (!walkable(x + dx, y) || !walkable(x, y + dy))) continue; prev[k] = [x, y]; q.push([nx, ny]); } }
  const out = []; let c = [tx, ty]; if (!(key(tx, ty) in prev)) return [[tx + .5, ty + .5]];
  while (c) { out.unshift([c[0] + .5, c[1] + .5]); c = prev[key(c[0], c[1])]; }
  return out;
}
/* the free floor tile next to a seat, preferring the side people sit facing */
function seatApproach(s) { const i = Math.floor(s.x), j = Math.floor(s.y); for (const [dx, dy] of [[0, 1], [1, 0], [-1, 0], [1, 1], [-1, 1], [0, -1], [1, -1], [-1, -1]]) if (walkable(i + dx, j + dy)) return [i + dx + .5, j + dy + .5]; return [s.x, s.y + 1]; }
function walkTo(c, gx, gy) { c.path = findPath(Math.floor(c.x), Math.floor(c.y), Math.floor(gx), Math.floor(gy)); }

/* ---------- seats ---------- */
const SEAT_FOR = { movie: ['couch'], read: ['couch', 'bed', 'armchair'], couch: ['couch'], readbook: ['bench', 'couch', 'armchair'], sunset: ['bench'], bench: ['bench'], eat: ['chair'], bath: ['bathtub'], sleep: ['bed'], cafe: ['chair'], study: ['chair'], picnic: [], steps: [] };
function seatsOf(types) {
  const out = [];
  S.props.forEach((p, pi) => { const P = PROPS[p.t]; if (!P.sit || (types && !types.includes(p.t))) return; P.sit.forEach(([a, b], si) => out.push({ x: p.x + (p.r ? b : a), y: p.y + (p.r ? a : b), z: P.seatZ || 6, key: pi + ':' + si })); });
  return out;
}
/* where the other one is sitting (or about to sit), so two people never share one seat */
function othersSeats(c) {
  const out = [], add = o => { if (!o || o === c) return; if (o.pendingSeat) out.push(o.pendingSeat); else if (o.pose === 'sit') out.push({ x: o.x, y: o.y }); };
  add(c === me ? null : me);
  const p = typeof partner === 'function' ? partner() : null;
  if (p && sameScene(p)) { if (p.real && remote) { if (remote.pose === 'sit') out.push({ x: remote.x, y: remote.y }); } else add(bot); }
  return out;
}
const seatTaken = (s, c) => othersSeats(c).some(o => Math.hypot(o.x - s.x, o.y - s.y) < .35);
function takeSeat(c, types, idx) {
  let seats = seatsOf(types); if (!seats.length && types) seats = seatsOf(null); let s;
  if (seats.length) { s = seats[Math.min(idx, seats.length - 1)]; if (seats.length > 1 && idx >= seats.length) s = seats[idx % seats.length]; }
  if (s && seatTaken(s, c)) { const free = seats.filter(q => !seatTaken(q, c)).sort((a, b) => Math.hypot(a.x - s.x, a.y - s.y) - Math.hypot(b.x - s.x, b.y - s.y))[0]; if (free) s = free; }
  if (!s) { c.pose = 'sit'; c.sz = 0; c.path = []; return; }
  c.pendingSeat = s; walkTo(c, ...seatApproach(s));
}
function standUp(c = me) { if (c.pose === 'sit') { c.pose = 'stand'; c.sz = 0; const [i, j] = nearestFree(Math.floor(c.x), Math.floor(c.y) + 1); c.x = i + .5; c.y = j + .5; } c.pendingSeat = null; }

/* ---------- partner ---------- */
const partner = () => {
  if (remote) return { ...remote, real: true };
  if (botOn && me.who) return { who: other(me.who), scene: me.scene, x: bot.x, y: bot.y, pose: bot.pose, sz: bot.sz, hold: bot.hold, moving: bot.moving, fx: { k: '', on: false }, bk: bot.bk, pj: !!bot.pj, ng: !!bot.ng, real: false };
  return null;
};
const pName = p => (p.real ? (p.name || NAME[p.who]) : NAME[p.who] + ' (practice)');
const otherName = () => (me.who ? (remote ? pName({ ...remote, real: true }) : NAME[other(me.who)]) : 'them');
const sameScene = p => p && p.scene === me.scene;
const gdist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const near = p => sameScene(p) && gdist(p, me) < 1.6 && me.pose === 'stand' && p.pose === 'stand';
function effFx() {
  const ok = k => (S.acts || []).some(a => a[0] === k);
  if (me.fx.on && ok(me.fx.k)) return me.fx.k;
  const p = partner(); if (p && p.real && sameScene(p) && p.fx && p.fx.on && ok(p.fx.k)) return p.fx.k;
  return null;
}
function toast(msg) { $('toast').textContent = msg; toastT = 5; }
const cityOf = id => (SC[id] || {}).city;
function currentWeather() { if (!weather) return null; const c = cityOf(me.scene); const key = c === 'home' ? HOME_CITY[me.who || 'une'] : c; return weather[key] || null; }

/* ---------- live presence ---------- */
let lastSent = '', sendT = 0;
function pres(force) {
  if (!room || !me.who) return;
  const g = { who: me.who, name: me.name.slice(0, 16), scene: me.scene, x: +me.x.toFixed(2), y: +me.y.toFixed(2), pose: me.pose, sz: me.sz, hold: me.hold, mv: me.moving, act: me.act, fx: me.fx, heart: me.heart, bk: me.bk, show: me.show, q: me.q, pj: !!me.pj, ng: !!me.ng };
  const s = JSON.stringify(g); if (!force && s === lastSent) return; lastSent = s;
  room.presence({ g }).catch(() => {});
}
function readRemote(p) {
  const g = p.presence && p.presence.g; if (!g || typeof g !== 'object' || (g.who !== 'une' && g.who !== 'ajo')) return null;
  const num = (v, a, b, d) => (typeof v === 'number' && isFinite(v) ? clamp(v, a, b) : d), o = v => (v && typeof v === 'object' ? v : {});
  const act = o(g.act), fx = o(g.fx), show = o(g.show), q = o(g.q);
  return { who: g.who, name: typeof g.name === 'string' ? g.name.replace(/[\u0000-\u001f]/g, '').slice(0, 16) : '', scene: SC[g.scene] && SC[g.scene].kind !== 'map' ? g.scene : 'home_living',
    x: num(g.x, 0, 20, 3), y: num(g.y, 0, 20, 3), pose: g.pose === 'sit' ? 'sit' : 'stand', sz: num(g.sz, 0, 20, 0), hold: g.hold === true, moving: g.mv === true,
    act: { k: typeof act.k === 'string' ? act.k.slice(0, 20) : '', n: num(act.n, 0, 1e9, 0) }, fx: { k: typeof fx.k === 'string' ? fx.k.slice(0, 20) : '', n: num(fx.n, 0, 1e9, 0), on: fx.on === true },
    pj: g.pj === true, ng: g.ng === true, heart: num(g.heart, 0, 1e9, 0), bk: Number.isInteger(g.bk) && BOOKS[g.bk] ? g.bk : -1,
    show: { i: Number.isInteger(show.i) && BOOKS[show.i] ? show.i : -1, n: num(show.n, 0, 1e9, 0) }, q: { i: Number.isInteger(q.i) && (QUESTIONS[q.i] || SILLY[q.i - 100]) ? q.i : -1, n: num(q.n, 0, 1e9, 0) } };
}
function onPeers(list) {
  let best = null; dupe = false;
  for (const p of list) { if (p.sameTab || p.kind !== 'viewer') continue; const r = readRemote(p); if (!r) continue; if (r.who === me.who) { dupe = true; continue; } if (!best || p.updatedAt > best.p.updatedAt) best = { p, r }; }
  const before = remote;
  if (!best) { if (remote) toast(pName({ ...remote, real: true }) + ' left. See you soon.'); remote = null; updStatus(); uiDirty = true; return; }
  const r = best.r, nm = pName({ ...r, real: true });
  if (!before) { Object.assign(seen, { act: r.act.n, heart: r.heart, fx: r.fx.n, show: r.show.n, q: r.q.n }); toast(nm + ' is here!'); r.dx = r.x; r.dy = r.y; }
  else { r.dx = before.dx; r.dy = before.dy; }
  remote = r;
  if (r.act.n !== seen.act) { seen.act = r.act.n; startAnim(r.act.k, 'them'); }
  if (r.heart !== seen.heart) { seen.heart = r.heart; gotHeart(); }
  if (r.show.n !== seen.show) { seen.show = r.show.n; if (r.show.i >= 0) openBook(r.show.i, nm + ' wants to show you this one'); }
  if (r.q.n !== seen.q) { seen.q = r.q.n; if (r.q.i >= 0) { qIndex = r.q.i; toast(nm + ' asks: ' + qText(r.q.i)); if (drawer === 'lists') renderLists(); } }
  if (r.fx.n !== seen.fx) { seen.fx = r.fx.n; if (!r.fx.on && me.fx.on && me.fx.k === r.fx.k) me.fx.on = false; else if (r.fx.on && sameScene(r)) toast(nm + ': ' + actLabel(r.fx.k)); }
  updStatus(); uiDirty = true;
}
function updStatus() {
  const st = $('status'); $('dot').classList.toggle('on', !!remote);
  let s;
  if (remote) { const n = pName({ ...remote, real: true }); s = sameScene(remote) ? n + ' is here with you' : n + ' is in ' + CITY_NAME[cityOf(remote.scene)] + ': ' + SC[remote.scene].name; }
  else if (!room) s = NET.reason === 'nokey' ? 'Just you here. Make your world (Me → Change character) to play together.' : 'Playing on this device only';
  else if (dupe) s = NAME[me.who] + ' is open on two phones at once. Close one of them.';
  else s = conn ? 'Waiting for ' + (me.who ? NAME[other(me.who)] : 'the other one') + '…' : 'Connecting…';
  st.textContent = s;
  const w = weather; $('wx').textContent = w ? ['paris', 'munster', 'prishtina'].filter(c => w[c]).map(c => CITY_NAME[c] + ' ' + Math.round(w[c].t) + '° ' + w[c].cond).join(' · ') : '';
}

/* ---------- shared data (db) ---------- */
function lsGet(k, d) { try { return JSON.parse(localStorage.getItem(k) || 'null') ?? d; } catch (e) { return d; } }
function lsSet(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
/* data that arrives before the part of the game that shows it has loaded waits here */
const EARLY = {};
const local = { things: lsGet('b4_things', []), notes: lsGet('b4_notes', []), journal: lsGet('b4_journal', []), mail: lsGet('b4_mail', []) };
things = local.things; notesMine = local.notes; journal = local.journal; mail = local.mail;
async function dbAdd(col, item, localKey) {
  if (db) { try { await db.collection(col).add(item); return true; } catch (e) { toast(e && e.code === 'invalid_argument' ? 'Saving together needs edit access to the game.' : 'Could not save just now. Try again?'); return false; } }
  const arr = local[localKey]; arr.push({ ...item, id: 'l' + Date.now() + Math.random().toString(36).slice(2, 6) }); lsSet('b4_' + localKey, arr); refreshLocal(localKey); return true;
}
async function dbDel(col, id, localKey) {
  if (db) { try { await db.doc(col + '/' + id).delete(); } catch (e) {} return; }
  local[localKey] = local[localKey].filter(t => t.id !== id); lsSet('b4_' + localKey, local[localKey]); refreshLocal(localKey);
}
async function dbUpd(col, id, patch, localKey) {
  if (db) { try { await db.doc(col + '/' + id).update(patch); } catch (e) {} return; }
  const t = local[localKey].find(x => x.id === id); if (t) Object.assign(t, patch); lsSet('b4_' + localKey, local[localKey]); refreshLocal(localKey);
}
function refreshLocal(k) { if (k === 'things') things = local.things; if (k === 'notes') notesMine = local.notes; if (k === 'journal') journal = local.journal; if (k === 'mail') mail = local.mail; rerender(); }
function rerender() { if (drawer && RENDER[drawer]) try { RENDER[drawer](drawerArg); } catch (e) {} uiDirty = true; }
const owned = w => things.filter(t => t.owner === w);
function hasThing(key, w = me.who) { return things.some(t => t.key === key && t.owner === w); }
async function addThing(cat, name, key, where, extra = {}) {
  if (!me.who) return;
  if (key && hasThing(key)) { toast('That is already on your list'); return; }
  const ok = await dbAdd('things', { owner: me.who, cat, name: String(name).slice(0, 140), key: key || '', where: where || S.name, at: Date.now(), ...extra }, 'things');
  if (ok) toast('On your list: ' + name);
}
let homeQ = Promise.resolve();
function homeWrite(patch) { home = { ...home, ...patch }; if (db) homeQ = homeQ.then(() => db.doc('home/state').set(home)).catch(() => {}); else lsSet('b4_home', home); rerender(); if (typeof updChoreBadge === 'function') updChoreBadge(); }
const h0 = lsGet('b4_home', null); if (h0) home = { ...home, ...h0 };
layouts = lsGet('b4_layouts', {});
function saveLayout(id) { const L = layouts[id]; if (db) db.doc('layout/' + id).set(L).catch(() => toast('Could not save the room. Do you have edit access?')); else lsSet('b4_layouts', layouts); if (id === me.scene) rebuild(); }

(async () => {
  const use = n => (window.claude && window.claude.use ? window.claude.use(n).catch(() => null) : Promise.resolve(null));
  [room, db, userCap] = await Promise.all([use('room'), use('db'), use('user')]);
  if (userCap) { try { myId = await userCap.id(); } catch (e) { myId = null; } }
  if (db) {
    const watch = (col, fn) => db.collection(col).onSnapshot(s => { fn(s.docs.map(d => ({ id: d.id, ...d.data() })).sort((a, b) => (a.at || 0) - (b.at || 0))); rerender(); }, () => {});
    watch('things', v => (things = v));
    watch('chat', v => { if (typeof gotMsgs === 'function') gotMsgs(v); else EARLY.chat = v; });
    watch('notes', v => (notesShared = v));
    watch('postits', v => { if (typeof gotPostits === 'function') gotPostits(v); else EARLY.postits = v; });
    watch('journal', v => (journal = v));
    watch('mail', v => { const before = mail.filter(m => m.to === me.who && !m.read).length; mail = v; const now = mail.filter(m => m.to === me.who && !m.read).length; if (now > before && me.who) toast('You have a new letter. Pick it up from the mailbox at home.'); });
    if (myId) watch('data/users/' + myId, v => (notesMine = v));
    db.doc('home/state').onSnapshot(s => { if (s.exists) { home = { ...home, ...s.data() }; rerender(); if (typeof choreNews === 'function') choreNews(); if (typeof postitNews === 'function') postitNews(); } }, () => {});
    db.doc('call/now').onSnapshot(s => { const d = s.exists ? s.data() : null; if (typeof gotCallDoc === 'function') gotCallDoc(d); else EARLY.call = d; }, () => {});
    db.doc('games/table').onSnapshot(s => { game = s.exists ? s.data() : null; if (drawer === 'games') rerender(); }, () => {});
    db.doc('music/now').onSnapshot(s => { if (s.exists) { music = s.data(); syncMusic(); if (drawer === 'music') RENDER.music(); } }, () => {});
    db.doc('weather/now').onSnapshot(s => { if (s.exists) { weather = s.data(); updStatus(); } }, () => {});
    for (const id of Object.keys(SC).filter(k => SC[k].editable)) db.doc('layout/' + id).onSnapshot(s => { if (s.exists) { layouts[id] = s.data(); if (id === me.scene) rebuild(); } }, () => {});
  }
  if (room) {
    room.onConnection(c => { conn = c; updStatus(); if (c) pres(true); }, () => { room = null; conn = false; updStatus(); });
    room.onPeers(ch => onPeers(ch.peers), () => { room = null; remote = null; updStatus(); });
    pres(true);
  }
  updStatus(); uiDirty = true;
})();

/* ---------- real weather, from Open-Meteo (free, no account) ---------- */
let wxBusy = false;
const WX_CITIES = { paris: [48.8566, 2.3522], munster: [51.9607, 7.6261], prishtina: [42.6629, 21.1655] };
const wmo = c => c === 0 || c === 1 ? 'clear' : c <= 3 ? 'clouds' : c === 45 || c === 48 ? 'fog' : (c >= 71 && c <= 77) || c === 85 || c === 86 ? 'snow' : c >= 95 ? 'storm' : c >= 51 ? 'rain' : 'clouds';
async function refreshWeather(force) {
  if (wxBusy) return;
  if (!force && weather && Date.now() - (weather.at || 0) < 3600e3) return;
  wxBusy = true;
  try {
    const ks = Object.keys(WX_CITIES);
    const url = 'https://api.open-meteo.com/v1/forecast?latitude=' + ks.map(k => WX_CITIES[k][0]).join(',') + '&longitude=' + ks.map(k => WX_CITIES[k][1]).join(',') + '&current=temperature_2m,weather_code&timezone=auto';
    const r = await fetch(url); const j = await r.json(); const arr = Array.isArray(j) ? j : [j];
    const w = { at: Date.now() };
    ks.forEach((k, i) => { const c = arr[i] && arr[i].current; if (c) w[k] = { cond: wmo(c.weather_code), t: Math.round(c.temperature_2m) }; });
    if (w.paris && w.munster && w.prishtina) { weather = w; if (db) db.doc('weather/now').set(weather).catch(() => {}); updStatus(); }
  } catch (e) { /* offline: keep the last weather */ }
  wxBusy = false;
}
refreshWeather(false); setInterval(() => refreshWeather(false), 20 * 60e3);

/* ---------- little things that happen ---------- */
const EVENTS = {
  seine: [['boat', 'A little boat drifts by with music on board.'], ['pigeons', 'A crowd of pigeons is holding a meeting.']],
  shop_front: [['delivery', 'A box of donated books just arrived. Sylvie is shelving new titles.']], shop_up: [['poetry', 'Oskar is reading a poem out loud, very quietly.'], ['rainwin', 'Rain starts tapping on the windows.']],
  sacre: [['bubbles', 'Someone is blowing huge soap bubbles on the steps.']], greenhouse: [['lily', 'The giant water lily is opening!'], ['mist', 'The misters come on. Everything smells green.']],
  paris_cafe: [['accordion', 'An accordion is playing somewhere down the street.']], aasee: [['ducks', 'A family of ducks parades past.']], prinzipal: [['bikes', 'A wave of bikes rings past under the arcades.'], ['market', 'The farmers market is setting up.']],
  boulevard: [['chess', 'Two old men start a very serious chess game on a bench.']], germia: [['squirrel', 'A squirrel is watching you very closely.']], prlib: [['pigeons', 'Pigeons sit on every single dome.']],
  home_living: [['neighbourcat', 'The neighbour\u2019s cat walked in through the window.'], ['bread', 'Somebody downstairs is baking bread.']], home_kitchen: [['bread', 'It smells like fresh bread.']], home_bed: [['rainbow', 'There\u2019s a rainbow outside the window.']],
};
function eventNow(id) { const list = EVENTS[id]; if (!list) return null; const slot = Math.floor(Date.now() / 240000), h = [...id].reduce((a, c) => a + c.charCodeAt(0), 0); if (rnd(slot * 7.3 + h) > .5) return null; if ((Date.now() % 240000) > 110000) return null; return list[Math.floor(rnd(slot + h * 3) * list.length)]; }
const eventOn = k => { const e = eventNow(me.scene); return !!e && e[0] === k; };
let lastEvent = '';

/* ---------- moments ---------- */
const actLabel = k => { for (const id in SC) for (const a of SC[id].acts || []) if (a[0] === k) return a[1]; return k; };
function doAct(k) { me.act = { k, n: me.act.n + 1 }; startAnim(k, 'me'); pres(); }
function startAnim(k, by) {
  if (!['hug', 'kiss', 'wave', 'selfie', 'lock', 'piano', 'coffee'].includes(k)) return;
  const p = partner();
  if (by === 'them' && p && !sameScene(p)) { if (k === 'wave') toast(pName(p) + ' waves at you from ' + SC[p.scene].name); return; }
  anim = { k, t0: performance.now() / 1000, by, dur: { hug: 2.8, kiss: 2.2, wave: 1.4, selfie: 3.6, lock: 1.6, piano: 6, coffee: 3 }[k] };
  if (k === 'hug' || k === 'kiss') { const a = iso(me.x, me.y), b = p ? iso(p.x, p.y) : a; for (let i = 0; i < (k === 'hug' ? 8 : 5); i++) parts.push({ x: (a[0] + b[0]) / 2 + Math.random() * 24 - 12, y: Math.min(a[1], b[1]) - 50 - Math.random() * 8, vy: -8 - Math.random() * 10, life: 2 + Math.random(), c: '#E2384D' }); }
  if (k === 'lock' && by === 'me') addThing('found', 'The key to our love lock on the Seine', 'lock' + Date.now(), 'Along the Seine');
  if (k === 'selfie' && by === 'me') setTimeout(async () => { const where = S.name, ph = typeof takePhoto === 'function' ? await takePhoto() : null; addThing('found', 'A photo of us at ' + where, 'photo' + Date.now(), where, ph ? { photo: ph } : {}); }, 1300);
}
function sendHeart() {
  me.heart++; pres(); const p = partner(); const a = iso(me.x, me.y);
  if (p && sameScene(p)) { const b = iso(p.x, p.y); for (let i = 0; i < 3; i++) parts.push({ x: a[0] - 3, y: a[1] - 52 - i * 6, tx: b[0] - 3, ty: b[1] - 56, t: -i * .15, life: 1.6, c: '#E2384D', fly: true }); }
  else { for (let i = 0; i < 4; i++) parts.push({ x: a[0] - 3 + Math.random() * 16 - 8, y: a[1] - 54, vy: -14, life: 1.6, c: '#E2384D' }); if (p && p.real) toast('Heart sent all the way to ' + CITY_NAME[cityOf(p.scene)]); }
}
function gotHeart() { const p = partner(); if (!p) return; const a = iso(me.x, me.y); for (let i = 0; i < 5; i++) parts.push({ x: a[0] - 3 + Math.random() * 20 - 10, y: a[1] - 62 - Math.random() * 10, vy: -10, life: 2, c: '#E2384D' }); toast(pName(p) + ' sent you a heart'); }
function setFx(k) {
  if (effFx() === k) { me.fx = { k, n: me.fx.n + 1, on: false }; standUp(); }
  else { me.fx = { k, n: me.fx.n + 1, on: true }; me.leftSeat = false; if (SEAT_FOR[k]) { standUp(); takeSeat(me, SEAT_FOR[k].length ? SEAT_FOR[k] : null, me.who === 'une' ? 0 : 1); if (!SEAT_FOR[k].length) { me.pose = 'sit'; me.sz = 0; } } }
  pres(); uiDirty = true;
}
function sitDown() {
  const seats = seatsOf(null);
  if (seats.length) { seats.sort((a, b) => gdist(a, me) - gdist(b, me)); const free = seats.find(s => !(partner() && partner().pose === 'sit' && gdist(s, partner()) < .3)) || seats[0]; me.pendingSeat = free; walkTo(me, ...seatApproach(free)); }
  else { me.pose = 'sit'; me.sz = 0; me.path = []; }
  if (qIndex < 0) qIndex = Math.floor(Math.random() * QUESTIONS.length);
  openDrawer('lists'); pres(); uiDirty = true;
}
function goScene(id, fromMap) {
  if (!SC[id] || id === me.scene && viewScene === me.scene) { viewScene = me.scene; return; }
  if (SC[id].kind === 'map') { viewScene = id; uiDirty = true; return; }
  const oldCity = cityOf(me.scene);
  me.fx = { k: me.fx.k, n: me.fx.n + 1, on: false }; standUp(); me.hold = false; me.path = [];
  me.scene = id; viewScene = id; rebuild();
  const sp = S.spawn || [Math.floor(S.w / 2), S.h - 1]; const [i, j] = nearestFree(sp[0], sp[1]); me.x = i + .5; me.y = j + .5;
  const [bi, bj] = nearestFree(i + 2, j - 1); bot.x = bi + .5; bot.y = bj + .5; bot.path = []; bot.pose = 'stand'; bot.hold = false;
  for (const n of npcs) { n.x = n.x0; n.y = n.y0; }
  anim = null; parts = [];
  if (cityOf(id) !== oldCity) { travelMsg = TRAVEL[cityOf(id)] || ''; travelT = travelMsg ? 1.3 : 0; }
  lastEvent = ''; save(); pres(); uiDirty = true; updStatus();
  if (drawer && !['lists', 'mail', 'notes', 'me', 'together', 'do'].includes(drawer)) closeDrawer();
  else if (drawer === 'do' && RENDER.do) RENDER.do();
}
const cooking = () => !!(home.cook && home.cook.on);
const unreadMail = () => me.who && mail.some(m => m.to === me.who && !m.read);
function drawTableItems(p) {
  if (me.scene !== 'home_kitchen') return;
  const items = (home.table || []).slice(-4), pl = PLATES.find(c => c[0] === home.plates) || PLATES[0], cup = CUPS.find(c => c[0] === home.cups) || CUPS[0];
  items.forEach((it, i) => { const gx = p.x + .35 + i * .45, gy = p.y + .5; const [sx, sy] = iso(gx, gy, 14); if (it.kind === 'drink') { R(sx - 3, sy - 7, 6, 7, cup[2]); R(sx - 3, sy - 7, 6, 1, cup[3]); R(sx - 2, sy - 6, 4, 1, it.col || '#5B3A22'); } else { cx.fillStyle = pl[3]; cx.beginPath(); cx.ellipse(sx, sy - 1, 8, 4, 0, 0, 7); cx.fill(); cx.fillStyle = pl[2]; cx.beginPath(); cx.ellipse(sx, sy - 1, 6, 3, 0, 0, 7); cx.fill(); cx.fillStyle = it.col || '#C99A2E'; cx.beginPath(); cx.ellipse(sx, sy - 2, 4, 2, 0, 0, 7); cx.fill(); } });
}
