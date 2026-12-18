/* ============ games for the two of you (at the game table at home) ============ */
const GAMES = [
  ['c4', 'Four in a row', 'Drop discs, get four in a line. Quick and fun.'],
  ['dots', 'Dots and boxes', 'Draw lines, close boxes. Sneaky and fun.'],
  ['memory', 'Memory (together)', 'Find all the pairs as a team.'],
  ['checkers', 'Checkers', 'The classic, for a longer, more challenging game.'],
];
const MEM = ['☕', '♥', '✿', '☂', '★', '♪', '☾', '✉'];
let localGame = null;
const G = () => (db ? game : localGame);
function setGame(g) { g.at = Date.now(); g.n = ((G() || {}).n || 0) + 1; if (db) { game = g; db.doc('games/table').set(g).catch(() => toast('Could not save the move. Do you have edit access?')); } else localGame = g; RENDER.games(); botTurnSoon(); }
const vsBot = () => !remote;
function newGame(k) {
  const first = Math.random() < .5 ? 'une' : 'ajo';
  if (k === 'c4') setGame({ g: k, s: { b: Array(42).fill('') }, turn: first, win: '' });
  if (k === 'dots') setGame({ g: k, s: { h: Array(20).fill(''), v: Array(20).fill(''), box: Array(16).fill('') }, turn: first, win: '' });
  if (k === 'memory') { const cards = shuffle([...Array(8).keys(), ...Array(8).keys()]); setGame({ g: k, s: { cards, up: [], found: Array(16).fill(false), tries: 0 }, turn: first, win: '' }); }
  if (k === 'checkers') { const b = Array(64).fill(''); for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) if ((r + c) % 2) { if (r < 3) b[r * 8 + c] = 'ajo'; if (r > 4) b[r * 8 + c] = 'une'; } setGame({ g: k, s: { b, kings: [], sel: -1, chain: -1 }, turn: 'une', win: '' }); }
}
RENDER.games = () => {
  const g = G();
  head('Play together', vsBot() ? 'Playing with the practice ' + NAME[other(me.who || 'une')] + '. When you are both online you play each other.' : 'You and ' + otherName() + ' share the same board.');
  let h = `<div class="list-acts">${GAMES.map(([k, n, d]) => `<button class="act" data-game="${k}"><b>${n}</b><br><small>${d}</small></button>`).join('')}</div>`;
  if (g && g.g) {
    const turn = g.win ? '' : g.g === 'memory' ? 'Turn: ' + NAME[g.turn] : g.turn === me.who ? 'Your turn' : NAME[g.turn] + '\u2019s turn';
    h = `<div class="row"><b>${esc(GAMES.find(x => x[0] === g.g)[1])}</b><span class="muted">${esc(g.win ? (g.win === 'draw' ? 'A draw!' : g.win === 'both' ? 'You found them all together!' : NAME[g.win] + ' wins!') : turn)}</span></div><div class="board" id="board">${boardHTML(g)}</div><div class="row"><button class="btn" data-gx="again">New round</button><button class="btn" data-gx="menu">Other games</button></div>`;
    if (g.g === 'memory') h += `<p class="small">Tries: ${g.s.tries}. Pairs found: ${g.s.found.filter(Boolean).length / 2} of 8.</p>`;
    if (g.g === 'checkers') h += '<p class="small">Blue (Rinea) moves up, red (Jeta) moves down. Tap a piece, then a square. Jump to capture; keep jumping if you can.</p>';
  }
  body(h);
};
function boardHTML(g) {
  const s = g.s, col = w => (w === 'une' ? '#3D58B0' : w === 'ajo' ? '#C51F2F' : '');
  if (g.g === 'c4') { let h = '<div class="c4">'; for (let c = 0; c < 7; c++) h += `<button class="c4col" data-gm="${c}" aria-label="Column ${c + 1}">${[0, 1, 2, 3, 4, 5].map(r => `<i style="background:${col(s.b[r * 7 + c]) || 'var(--bg)'}"></i>`).join('')}</button>`; return h + '</div>'; }
  if (g.g === 'dots') {
    const S0 = 54, o = 14; let svg = `<svg viewBox="0 0 ${o * 2 + S0 * 4} ${o * 2 + S0 * 4}" class="dots">`;
    s.box.forEach((w, i) => { if (w) svg += `<rect x="${o + (i % 4) * S0 + 4}" y="${o + Math.floor(i / 4) * S0 + 4}" width="${S0 - 8}" height="${S0 - 8}" fill="${col(w)}" opacity=".35" rx="6"/>`; });
    s.h.forEach((w, i) => { const r = Math.floor(i / 4), c = i % 4; svg += `<rect data-gm="h${i}" x="${o + c * S0 + 6}" y="${o + r * S0 - 6}" width="${S0 - 12}" height="12" rx="6" fill="${col(w) || 'rgba(128,128,128,.18)'}" style="cursor:pointer"/>`; });
    s.v.forEach((w, i) => { const r = Math.floor(i / 5), c = i % 5; svg += `<rect data-gm="v${i}" x="${o + c * S0 - 6}" y="${o + r * S0 + 6}" width="12" height="${S0 - 12}" rx="6" fill="${col(w) || 'rgba(128,128,128,.18)'}" style="cursor:pointer"/>`; });
    for (let r = 0; r < 5; r++) for (let c = 0; c < 5; c++) svg += `<circle cx="${o + c * S0}" cy="${o + r * S0}" r="5" fill="currentColor"/>`;
    const sc = w => s.box.filter(b => b === w).length;
    return svg + `</svg><p class="small">${NAME.une} ${sc('une')} · ${NAME.ajo} ${sc('ajo')}</p>`;
  }
  if (g.g === 'memory') return '<div class="mem">' + s.cards.map((c, i) => { const open = s.found[i] || s.up.includes(i); return `<button class="card ${open ? 'open' : ''} ${s.found[i] ? 'found' : ''}" data-gm="${i}" aria-label="${open ? MEM[c] : 'Hidden card'}">${open ? MEM[c] : ''}</button>`; }).join('') + '</div>';
  if (g.g === 'checkers') return '<div class="chk">' + s.b.map((w, i) => { const dark = (Math.floor(i / 8) + i % 8) % 2; return `<button class="sq ${dark ? 'd' : 'l'} ${s.sel === i ? 'sel' : ''}" data-gm="${i}" aria-label="Square ${i}">${w ? `<i style="background:${col(w)}">${s.kings.includes(i) ? '★' : ''}</i>` : ''}</button>`; }).join('') + '</div>';
  return '';
}
function gameClick(d) {
  if (d.game) { newGame(d.game); return; }
  if (d.gx === 'again') { newGame(G().g); return; }
  if (d.gx === 'menu') { if (db) { game = null; db.doc('games/table').set({ g: '' }).catch(() => {}); } else localGame = null; RENDER.games(); return; }
  const g = G(); if (!g || g.win) return;
  if (g.g !== 'memory' && g.turn !== me.who) { toast('Wait for ' + NAME[g.turn] + '\u2019s move'); return; }
  const ng = applyMove(JSON.parse(JSON.stringify(g)), d.gm, g.g === 'memory' ? g.turn : me.who); if (ng) setGame(ng);
}
function c4win(b) { const at = (r, c) => (r >= 0 && r < 6 && c >= 0 && c < 7 ? b[r * 7 + c] : ''); for (let r = 0; r < 6; r++) for (let c = 0; c < 7; c++) { const w = at(r, c); if (!w) continue; for (const [dr, dc] of [[0, 1], [1, 0], [1, 1], [1, -1]]) if ([1, 2, 3].every(k => at(r + dr * k, c + dc * k) === w)) return w; } return b.every(Boolean) ? 'draw' : ''; }
function dotsBoxes(s) { const done = []; for (let i = 0; i < 16; i++) { const r = Math.floor(i / 4), c = i % 4; if (s.h[r * 4 + c] && s.h[(r + 1) * 4 + c] && s.v[r * 5 + c] && s.v[r * 5 + c + 1]) done.push(i); } return done; }
function chkMoves(s, i, who) {
  const out = [], b = s.b, king = s.kings.includes(i), r = Math.floor(i / 8), c = i % 8, dirs = king ? [-1, 1] : [who === 'une' ? -1 : 1];
  for (const dr of dirs) for (const dc of [-1, 1]) {
    const r1 = r + dr, c1 = c + dc, r2 = r + 2 * dr, c2 = c + 2 * dc;
    if (r1 >= 0 && r1 < 8 && c1 >= 0 && c1 < 8 && !b[r1 * 8 + c1] && s.chain < 0) out.push({ to: r1 * 8 + c1, cap: -1 });
    if (r2 >= 0 && r2 < 8 && c2 >= 0 && c2 < 8 && b[r1 * 8 + c1] && b[r1 * 8 + c1] !== who && !b[r2 * 8 + c2]) out.push({ to: r2 * 8 + c2, cap: r1 * 8 + c1 });
  }
  return out;
}
function applyMove(g, m, who) {
  const s = g.s, nxt = other(who);
  if (g.g === 'c4') { const c = +m; let r = 5; while (r >= 0 && s.b[r * 7 + c]) r--; if (r < 0) return null; s.b[r * 7 + c] = who; g.win = c4win(s.b); g.turn = nxt; return g; }
  if (g.g === 'dots') { const kind = m[0], i = +m.slice(1), arr = kind === 'h' ? s.h : s.v; if (arr[i]) return null; const before = dotsBoxes(s).length; arr[i] = who; const done = dotsBoxes(s); done.forEach(k => { if (!s.box[k]) s.box[k] = who; }); if (done.length === before) g.turn = nxt; if (s.box.every(Boolean)) { const a = s.box.filter(x => x === 'une').length; g.win = a > 8 ? 'une' : a < 8 ? 'ajo' : 'draw'; } return g; }
  if (g.g === 'memory') {
    const i = +m; if (s.found[i] || s.up.includes(i)) return null;
    if (s.up.length >= 2) s.up = [];
    s.up.push(i);
    if (s.up.length === 2) { s.tries++; const [a, b] = s.up; if (s.cards[a] === s.cards[b]) { s.found[a] = s.found[b] = true; s.up = []; } else g.turn = nxt; }
    if (s.found.every(Boolean)) g.win = 'both'; return g;
  }
  if (g.g === 'checkers') {
    const i = +m;
    if (s.b[i] === who && s.chain < 0) { s.sel = i; return g; }
    if (s.sel < 0) return null;
    const mv = chkMoves(s, s.sel, who).find(x => x.to === i); if (!mv) return null;
    s.b[i] = who; s.b[s.sel] = ''; if (s.kings.includes(s.sel)) { s.kings = s.kings.filter(k => k !== s.sel); s.kings.push(i); }
    if ((who === 'une' && i < 8) || (who === 'ajo' && i >= 56)) if (!s.kings.includes(i)) s.kings.push(i);
    if (mv.cap >= 0) { s.b[mv.cap] = ''; s.kings = s.kings.filter(k => k !== mv.cap); s.chain = i; if (chkMoves(s, i, who).some(x => x.cap >= 0)) { s.sel = i; return g; } }
    s.chain = -1; s.sel = -1; g.turn = nxt;
    const theirs = s.b.map((w, k) => (w === nxt ? k : -1)).filter(k => k >= 0);
    if (!theirs.length || !theirs.some(k => chkMoves(s, k, nxt).length)) g.win = who;
    return g;
  }
  return null;
}
/* the practice partner plays too */
let botTimer = null;
function botTurnSoon() {
  clearTimeout(botTimer); const g = G(); if (!g || !g.g || g.win || !vsBot() || !me.who || g.turn === me.who) return;
  botTimer = setTimeout(() => { const g2 = G(); if (!g2 || g2.win || g2.turn === me.who) return; const c = JSON.parse(JSON.stringify(g2)); const m = botMove(c); if (m == null) return; const ng = applyMove(c, m, c.turn); if (ng) setGame(ng); }, 750);
}
function botMove(g) {
  const s = g.s, w = g.turn, them = other(w), rand = a => a[Math.floor(Math.random() * a.length)];
  if (g.g === 'c4') { const cols = [0, 1, 2, 3, 4, 5, 6].filter(c => !s.b[c]); for (const who of [w, them]) for (const c of cols) { const t = applyMove(JSON.parse(JSON.stringify(g)), c, who); if (t && t.win === who) return c; } return rand(cols.sort((a, b) => Math.abs(3 - a) - Math.abs(3 - b)).slice(0, 4)); }
  if (g.g === 'dots') { const all = [...s.h.map((x, i) => (x ? null : 'h' + i)), ...s.v.map((x, i) => (x ? null : 'v' + i))].filter(Boolean); const gain = all.find(m => { const t = applyMove(JSON.parse(JSON.stringify(g)), m, w); return t && t.s.box.filter(Boolean).length > s.box.filter(Boolean).length; }); if (gain) return gain; const safe = all.filter(m => { const t = JSON.parse(JSON.stringify(g)); const arr = m[0] === 'h' ? t.s.h : t.s.v; arr[+m.slice(1)] = w; for (let i = 0; i < 16; i++) { const r = Math.floor(i / 4), c = i % 4; const n = [t.s.h[r * 4 + c], t.s.h[(r + 1) * 4 + c], t.s.v[r * 5 + c], t.s.v[r * 5 + c + 1]].filter(Boolean).length; if (n === 3) return false; } return true; }); return rand(safe.length ? safe : all); }
  if (g.g === 'memory') { const hidden = s.cards.map((c, i) => i).filter(i => !s.found[i] && !s.up.includes(i)); if (s.up.length === 2) return rand(hidden); return rand(hidden); }
  if (g.g === 'checkers') { if (s.chain >= 0) { const c = chkMoves(s, s.chain, w).find(x => x.cap >= 0); return c ? (s.sel = s.chain, c.to) : null; } const mine = s.b.map((x, i) => (x === w ? i : -1)).filter(i => i >= 0); const all = []; for (const i of mine) for (const m of chkMoves(s, i, w)) all.push({ from: i, ...m }); if (!all.length) return null; const caps = all.filter(m => m.cap >= 0); const pick = rand(caps.length ? caps : all); s.sel = pick.from; return pick.to; }
  return null;
}
