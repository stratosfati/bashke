/* ============ drawing, input and the game loop ============ */
let hits = [], hover = null;
const WH = 76;
const SEATED_FX = new Set(['movie', 'read', 'couch', 'readbook', 'sunset', 'bench', 'eat', 'bath', 'sleep', 'cafe', 'study', 'picnic', 'steps']);

function drawBackground(sc, t) {
  const n = nightLevel(), w = sc.kind === 'out' || sc.kind === 'map' ? currentWeather() : null;
  if (sc.kind === 'room') { R(0, 0, LW, LH, look === 'riso' ? (sc.moody ? '#3C4F7A' : '#F4EEDF') : sc.moody ? '#120C18' : '#2A1E1A'); return; }
  const g = cx.createLinearGradient(0, 0, 0, LH);
  let top = mix('#8FB3D9', '#0B1030', n), bot = mix('#F2D6B3', '#2A2550', n);
  if (w && (w.cond === 'rain' || w.cond === 'storm' || w.cond === 'clouds')) { top = mix(top, '#7A8596', .5); bot = mix(bot, '#A9AFB8', .5); }
  if (sc.kind === 'map') { top = '#BFD8E8'; bot = '#E9F1F4'; }
  g.addColorStop(0, top); g.addColorStop(1, bot); cx.fillStyle = g; cx.fillRect(0, 0, LW, LH);
  if (sc.kind === 'out' && n > .5) for (let i = 0; i < 30; i++) R(rnd(i) * LW, rnd(i + 3) * 70, 1, 1, `rgba(255,255,230,${.4 + .4 * Math.sin(t * 2 + i)})`);
}
function drawFloor(sc, t) {
  const f = FLOORS[sc.floor] || FLOORS.wood, wet = {};
  for (const [x, y, w, h] of sc.water || []) for (let i = x; i < x + w; i++) for (let j = y; j < y + h; j++) wet[i + ',' + j] = 1;
  for (let i = 0; i < sc.w; i++) for (let j = 0; j < sc.h; j++) {
    if (wet[i + ',' + j]) { tile(i, j, WATER[(i + j + Math.floor(t * 1.5)) % 3]); const [sx, sy] = iso(i + .5, j + .5); if ((i * 3 + j + Math.floor(t * 2)) % 5 === 0) R(sx - 4, sy, 7, 1, 'rgba(255,255,255,.35)'); }
    else tile(i, j, f(i, j));
  }
  if (sc.kind === 'out') { poly([iso(0, sc.h), iso(sc.w, sc.h), iso(sc.w, sc.h, -8), iso(0, sc.h, -8)], '#8C7A60'); poly([iso(sc.w, 0), iso(sc.w, sc.h), iso(sc.w, sc.h, -8), iso(sc.w, 0, -8)], '#6E5E48'); }
  if (sc.kind === 'map') { poly([iso(0, sc.h), iso(sc.w, sc.h), iso(sc.w, sc.h, -10), iso(0, sc.h, -10)], '#7A9A5E'); poly([iso(sc.w, 0), iso(sc.w, sc.h), iso(sc.w, sc.h, -10), iso(sc.w, 0, -10)], '#5E7E48'); }
}
function drawWalls(sc, t) {
  if (sc.kind !== 'room') return;
  const c = WALLS[sc.wallc] || WALLS.cream;
  if (sc.glass) {
    wallQuad('R', 0, sc.w, 0, WH, 'rgba(207,227,212,.55)'); wallQuad('L', 0, sc.h, 0, WH, 'rgba(190,215,200,.6)');
    for (let k = 0; k <= sc.w; k++) wallQuad('R', k - .03, k + .03, 0, WH, '#6E8F7B'); for (let k = 0; k <= sc.h; k++) wallQuad('L', k - .03, k + .03, 0, WH, '#6E8F7B');
    for (const z of [26, 52]) { wallQuad('R', 0, sc.w, z, z + 1.5, '#6E8F7B'); wallQuad('L', 0, sc.h, z, z + 1.5, '#6E8F7B'); }
  } else if (sc.studio) {
    // whitewashed brick above, sage-green panelling below, a wooden ledge on top
    wallQuad('R', 0, sc.w, 0, WH, '#ECE8E0'); wallQuad('L', 0, sc.h, 0, WH, '#DEDAD1');
    for (let z = 30; z < WH - 2; z += 4) { wallQuad('R', 0, sc.w, z, z + .6, '#D8D2C6'); wallQuad('L', 0, sc.h, z, z + .6, '#CBC5B8'); const off = (z / 4) % 2 ? .25 : 0; for (let s = off; s < Math.max(sc.w, sc.h); s += .5) { if (s < sc.w) wallQuad('R', s, s + .03, z, z + 4, '#D8D2C6'); if (s < sc.h) wallQuad('L', s, s + .03, z, z + 4, '#CBC5B8'); } }
    wallQuad('R', 0, sc.w, 0, 28, '#A8B590'); wallQuad('L', 0, sc.h, 0, 28, '#9AA683');
    for (let s = .12; s < sc.w; s += .18) wallQuad('R', s, s + .03, 2, 27, '#95A37D'); for (let s = .12; s < sc.h; s += .18) wallQuad('L', s, s + .03, 2, 27, '#88956F');
    wallQuad('R', 0, sc.w, 27, 29, '#C9C1AF'); wallQuad('L', 0, sc.h, 27, 29, '#BDB5A3');
    wallQuad('R', 0, sc.w, WH - 9, WH - 7, '#8A6A48'); wallQuad('L', 0, sc.h, WH - 9, WH - 7, '#7E6040');
  } else {
    wallQuad('R', 0, sc.w, 0, WH, c); wallQuad('L', 0, sc.h, 0, WH, shade(c, -.1));
    wallQuad('R', 0, sc.w, 0, 4, shade(c, -.3)); wallQuad('L', 0, sc.h, 0, 4, shade(c, -.35));
  }
  poly([iso(0, 0, WH), iso(sc.w, 0, WH), iso(sc.w, 0, WH + 3), iso(0, 0, WH + 3)], shade(c, -.4)); poly([iso(0, 0, WH), iso(0, sc.h, WH), iso(0, sc.h, WH + 3), iso(0, 0, WH + 3)], shade(c, -.45));
  const stars = sc.starry && viewScene === me.scene && typeof lightOn === 'function' && !lightOn();
  if (stars) starrySky(sc);
  for (const d of sc.deco || []) drawDeco(sc, d, t);
  if (stars) starryWalls(sc, t);
}
function starrySky(sc) {
  wallQuad('R', 0, sc.w, 0, WH, '#2E1654'); wallQuad('L', 0, sc.h, 0, WH, '#241046');
  const neb = [['R', .25, 46, 'rgba(255,120,200,.28)'], ['R', .62, 30, 'rgba(170,110,255,.3)'], ['L', .45, 40, 'rgba(210,120,255,.26)'], ['L', .8, 52, 'rgba(255,140,210,.24)']];
  for (const [W, f, z, c] of neb) { const n = W === 'R' ? sc.w : sc.h; const [x, y] = W === 'R' ? iso(f * n, 0, z) : iso(0, f * n, z); glow(x, y, 52, c); }
}
/* lights off in the bedroom: the walls turn into a soft pink and purple night sky */
function starryWalls(sc, t) {
  const cols = ['#FF9AD5', '#D9B8FF', '#F4E6FF', '#FFC1E3', '#B58CFF'];
  for (let k = 0; k < 120; k++) {
    const W = k % 2 ? 'R' : 'L', n = W === 'R' ? sc.w : sc.h, a = .05 + rnd(k * 3.7 + 1) * (n - .1), z = 6 + rnd(k * 5.3 + 2) * (WH - 12);
    if (sc.deco && sc.deco.some(d => d.wall === W && (d.kind === 'window' || d.kind === 'door') && a > d.at - .05 && a < d.at + (d.span || 1) + .05)) continue;
    const tw = .45 + .55 * Math.sin(t * (1 + rnd(k) * 2.2) + k * 1.7), [x, y] = W === 'R' ? iso(a, 0, z) : iso(0, a, z), c = cols[k % cols.length];
    cx.globalAlpha = Math.max(.25, tw); R(x, y, k % 4 ? 1 : 2, k % 4 ? 1 : 2, c);
    if (k % 7 === 0) { R(x - 1, y, 3, 1, c); R(x, y - 1, 1, 3, c); glow(x + .5, y + .5, 5, 'rgba(255,190,240,.35)'); }
    cx.globalAlpha = 1;
  }
  // now and then a shooting star
  const ph = (t % 11) / 1.2; if (ph < 1) { const [x0, y0] = iso(sc.w * (.2 + ph * .6), 0, WH - 8 - ph * 14); for (let i = 0; i < 6; i++) R(x0 - i * 2, y0 - i, 1, 1, `rgba(255,220,250,${1 - i / 6})`); }
}
const SHELF_SIGNS = ['DEU', 'ITA', '中国', '日本', '한국', 'ALB', 'TÜR', 'IND', 'MEX'];
const SHELF_SECS = ['german', 'italian', 'chinese', 'japanese', 'korean', 'albanian', 'turkish', 'indian', 'mexican'];
const SHELF2 = [['pantry', 'VORRAT'], ['dairy', 'MILCH'], ['veggie', 'VEGGIE'], ['frozen', 'TK'], ['bakery', 'BROT'], ['fruitveg', 'OBST']];
function wallBox(wall, a, b, z0, z1) { const pts = wall === 'R' ? [iso(a, 0, z0), iso(b, 0, z0), iso(b, 0, z1), iso(a, 0, z1)] : [iso(0, a, z0), iso(0, b, z0), iso(0, b, z1), iso(0, a, z1)]; const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]); return [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)]; }
function drawDeco(sc, d, t) {
  const W = d.wall, a = d.at || 0, b = a + (d.span || 1);
  if (typeof DECO_X !== 'undefined' && DECO_X[d.kind]) { DECO_X[d.kind](sc, d, t, W, a); return; }
  if (d.kind === 'window') { wallWindow(d, t); if (fxActive === 'sleep' && W === 'R') {} return; }
  if (d.kind === 'flash') { const cols = ['#F4EFE4', '#F4EFE4', '#E9D6B0', '#F4EFE4']; for (let k = 0; k < (d.n || 6); k++) { const s = a + (k % 3) * .42, z = 33 + Math.floor(k / 3) * 13 - (k % 2) * 2; wallQuad(W, s, s + .34, z, z + 10, '#1E1E22'); wallQuad(W, s + .04, s + .3, z + 1.2, z + 8.8, cols[k % 4]); wallQuad(W, s + .1, s + .22, z + 3, z + 7, ['#2A2A2E', '#C8282E', '#2F5E46', '#3D58B0'][k % 4]); } return; }
  if (d.kind === 'mirror') { wallQuad(W, a, a + .55, 4, 52, '#F4F1EA'); wallQuad(W, a + .06, a + .49, 7, 49, '#BCC9CF'); wallQuad(W, a + .12, a + .2, 10, 46, 'rgba(255,255,255,.45)'); return; }
  if (d.kind === 'ledge') { const pots = d.items || []; for (const [s, kind] of pots) { if (kind === 'plant') { wallQuad(W, s, s + .18, WH - 7, WH - 3, '#B9774A'); for (let k = 0; k < 5; k++) wallQuad(W, s - .05 + k * .07, s + .02 + k * .07, WH - 3, WH + 1 + (k % 2) * 2, '#3E7A3A'); } else if (kind === 'guitar') { wallQuad(W, s, s + .55, WH - 7, WH - 2, '#B8662A'); wallQuad(W, s + .1, s + .25, WH - 6, WH - 3, '#2A1B18'); wallQuad(W, s + .55, s + 1, WH - 5, WH - 4, '#5A3826'); } } return; }
  if (d.kind === 'painting') { wallQuad(W, a, a + .9, 30, 52, '#C9A24A'); wallQuad(W, a + .08, a + .82, 33, 49, d.c || '#3D58B0'); wallQuad(W, a + .3, a + .6, 36, 44, '#F2B43C'); return; }
  if (d.kind === 'board') { wallQuad(W, a, a + 1.6, 26, 54, '#B5885A'); for (let k = 0; k < 6; k++) wallQuad(W, a + .1 + (k % 3) * .5, a + .4 + (k % 3) * .5, 30 + Math.floor(k / 3) * 12, 39 + Math.floor(k / 3) * 12, ['#F7F2E6', '#F2D15A', '#E8A0B0'][k % 3]); return; }
  if (d.kind === 'notes') { wallQuad(W, a, a + 1, 22, 60, '#C9BFA8'); wallQuad(W, a + .08, a + .92, 25, 57, '#8FA7B5'); for (let k = 0; k < 9; k++) wallQuad(W, a + .1 + rnd(k) * .7, a + .2 + rnd(k) * .7, 28 + rnd(k + 3) * 24, 31 + rnd(k + 3) * 24, ['#F2D15A', '#F7F2E6', '#E8A0B0'][k % 3]); return; }
  if (d.kind === 'lights') { const n = W === 'R' ? sc.w : sc.h; for (let k = 0; k < n * 3; k++) { const s = k / 3 + .15, z = WH - 6 + Math.sin(k * 1.3) * 2; wallQuad(W, s, s + .07, z, z + 2, (Math.floor(t * 2) + k) % 3 ? '#FFD36B' : '#FFF1B8'); } return; }
  if (d.kind === 'screen') { if (fxActive === 'movie') { wallQuad(W, a - 1.2, a + 1.2, 22, 56, '#F4F1E8'); const pal = ['#3D58B0', '#E2384D', '#F2B43C', '#5FA04A', '#B05FC4']; for (let k = 0; k < 4; k++) wallQuad(W, a - 1.1 + k * .55, a - .6 + k * .55, 25, 53, pal[(Math.floor(t * 1.3) + k) % 5]); } return; }
  if (d.kind === 'door' || d.kind === 'arch') {
    const col = d.kind === 'arch' ? '#1A100B' : '#8F5A2E';
    wallQuad(W, a + .1, a + .9, 0, 50, shade(col, -.3)); wallQuad(W, a + .16, a + .84, 0, 46, col); if (d.kind === 'door') wallQuad(W, a + .7, a + .76, 22, 25, '#F2D15A'); else glow(...iso(W === 'L' ? 0 : a + .5, W === 'L' ? a + .5 : 0, 20), 18, 'rgba(255,190,110,.2)');
    hits.push({ box: wallBox(W, a + .1, a + .9, 0, 50), kind: 'go', to: d.to, label: d.label, z: -1, stand: W === 'L' ? [.5, a + .5] : [a + .5, .5] });
    return;
  }
  if (d.kind === 'stairs') {
    for (let k = 0; k < 9; k++) wallQuad(W, a + .1, a + .9, k * 8, k * 8 + 4, k % 2 ? '#B7283A' : '#7E1A27');
    hits.push({ box: wallBox(W, a, a + 1, 0, WH), kind: 'go', to: d.to, label: d.label, z: -1, stand: W === 'L' ? [.5, a + .5] : [a + .5, .5] });
    return;
  }
  if (d.kind === 'shelves') {
    wallQuad(W, a, b, 0, WH - 4, '#6B3F22');
    for (let r = 0; r < 6; r++) { const z = 6 + r * 11; wallQuad(W, a, b, z - 1.5, z, '#8A5530'); let s = a + .05, k = 0; while (s < b - .08) { k++; const ww = .06 + rnd(k + r * 31 + a * 7) * .07, hh = 6 + rnd(k * 3 + r) * 4; wallQuad(W, s, s + ww, z, z + hh, SPINE_C[Math.floor(rnd(k + r * 5 + a) * SPINE_C.length)]); s += ww + .01; } }
    hits.push({ box: wallBox(W, a, b, 0, WH - 4), kind: 'shelves', room: d.room, z: -2 });
    return;
  }
  if (d.kind === 'aisles' || d.kind === 'aisles2') {
    const list = d.kind === 'aisles' ? SHELF_SECS.map((s, i) => [s, SHELF_SIGNS[i]]) : SHELF2;
    list.forEach(([sec, sign], i) => {
      const s = a + i * (d.span / list.length), e = s + d.span / list.length - .06;
      wallQuad(W, s, e, 0, 50, '#D9D5CE'); for (let r = 0; r < 4; r++) { const z = 6 + r * 11; wallQuad(W, s, e, z - 1, z, '#9C978E'); for (let k = 0; k < 5; k++) wallQuad(W, s + .05 + k * .18, s + .18 + k * .18, z, z + 6 + (k % 2) * 2, ['#C51F2F', '#F2D15A', '#3E8048', '#F7F2E6', '#E86F2C', '#3D58B0'][(k + r + i) % 6]); }
      wallQuad(W, s + .05, e - .05, 54, 63, '#2B2B2E');
      const [sx, sy] = iso(W === 'R' ? (s + e) / 2 : 0, W === 'R' ? 0 : (s + e) / 2, 56); cx.font = '6px Silkscreen, "Noto Sans CJK SC", sans-serif'; cx.textAlign = 'center'; cx.fillStyle = '#fff'; cx.fillText(sign, sx, sy);
      hits.push({ box: wallBox(W, s, e, 0, 63), kind: 'aisle', sec, z: -2 });
    });
  }
}
const SPINE_C = ['#7E1A27', '#2C4596', '#2F5E46', '#E8DCC0', '#C99A2E', '#5B2C1C', '#1E2024', '#9A3F3A', '#6E2F8F', '#F2EAD6', '#3B6F68', '#B5653A'];

/* characters */
function frameOf(c, t, fx, close, holding) {
  if (fx === 'dance' && c.pose === 'stand' && !c.moving) return Math.floor(t * 2.5) % 2 ? 'hug' : 'happy';
  if (c.pose === 'sit') return holding || ['movie', 'sunset', 'couch', 'eat', 'bath', 'cafe', 'picnic', 'sleep'].includes(fx) ? 'sithappy' : 'sit';
  if (c.moving) return ['walk1', 'idle', 'walk2', 'idle'][Math.floor(t * 6) % 4];
  if (close && Math.floor(t / 2.6) % 3 === 0) return 'happy';
  return 'idle';
}
/* someone sitting is drawn right after the seat they sit on, so the seat never covers them */
function propKey(p) { const P = PROPS[p.t], [w, d] = dims(p); return P.flatProp ? -100 + p.x + p.y : p.x + w / 2 + p.y + d / 2 + (w + d) / 6; }
function seatPropAt(sc, gx, gy) {
  let best = null, bk = -1e9;
  for (const p of sc.props) { const P = PROPS[p.t]; if (!P || !P.sit) continue; const [w, d] = dims(p); if (gx >= p.x - .05 && gx <= p.x + w + .05 && gy >= p.y - .05 && gy <= p.y + d + .05) { const k = propKey(p); if (k > bk) { bk = k; best = p; } } }
  return best;
}
function seatDepth(sc, gx, gy) { const p = seatPropAt(sc, gx, gy); return p ? propKey(p) + .02 : gx + gy + .2; }
/* draw the front of the seat again over the legs, so a sitting person looks like they sit IN the seat */
function seatFront(sc, e, t) { const p = seatPropAt(sc, e.gx, e.gy); if (!p) return; cx.save(); cx.beginPath(); cx.rect(e.sx - 20, e.sy + 1, 40, 26); cx.clip(); try { PROPS[p.t].draw(p, t); } catch (err) {} cx.restore(); }
function drawSprite(who, frame, sx, sy, isMe, t) {
  const img = IM[who] && IM[who][frame]; if (!img || !img.complete) return;
  const sit = frame === 'sit' || frame === 'sithappy', top = sit ? sy - 39 : sy - 47;
  if (!sit) { cx.fillStyle = 'rgba(0,0,0,.18)'; cx.beginPath(); cx.ellipse(sx, sy, 8, 3, 0, 0, 7); cx.fill(); }
  cx.drawImage(img, Math.round(sx - 16), Math.round(top));
  const cw = COL[who.split('_')[0]]; if (isMe) { const ay = top - 4 + Math.round(Math.sin(t * 4)); R(sx - 2, ay, 5, 1, cw); R(sx - 1, ay + 1, 3, 1, cw); R(sx, ay + 2, 1, 1, cw); }
}
let LABELS = [];
function nameTag(text, sx, sy, bg = 'rgba(13,18,48,.6)', fg = '#fff', screen = false, go = '') { const k = screen ? 1 : cam.z; LABELS.push({ text, x: sx * k, y: sy * k, bg, fg, go }); }
/* name tags are real text on top of the game, so they stay sharp and readable at any size */
const labelPool = [];
function flushLabels() {
  const host = $('labels'); if (!host) { LABELS = []; return; }
  const riso = look === 'riso';
  LABELS.forEach((L, i) => {
    let el = labelPool[i]; if (!el) { el = document.createElement('span'); el.className = 'lab'; host.append(el); labelPool[i] = el; }
    if (el.textContent !== L.text) el.textContent = L.text;
    const place = L.bg === 'say' ? 'say' : L.bg.includes('197,31,47') ? 'go' : L.bg === 'rgba(0,0,0,0)' ? 'clear' : L.bg.includes('90,50,20') ? 'npc' : 'tag';
    if (el.dataset.k !== place) { el.dataset.k = place; }
    if ((el.dataset.go || '') !== (L.go || '')) { el.dataset.go = L.go || ''; el.style.pointerEvents = L.go ? 'auto' : 'none'; el.setAttribute('role', L.go ? 'button' : 'presentation'); }
    el.hidden = false;
  });
  for (let i = LABELS.length; i < labelPool.length; i++) labelPool[i].hidden = true;
  // keep labels from covering each other: nudge overlapping ones up or down
  const W = host.clientWidth, H = host.clientHeight, placed = [], qb = $('quick'), maxY = H - (qb && qb.offsetHeight ? qb.offsetHeight + 14 : 8);
  const order = LABELS.map((L, i) => i).sort((a, b) => LABELS[a].y - LABELS[b].y);
  for (const i of order) {
    const el = labelPool[i], w = el.offsetWidth, h = el.offsetHeight;
    let x = clamp(LABELS[i].x / LW * W, w / 2 + 4, W - w / 2 - 4), y = Math.min(LABELS[i].y / LH * H - h * .3, maxY - h);
    const hit = yy => placed.find(r => Math.abs(r.x - x) < (r.w + w) / 2 + 3 && Math.abs(r.y - yy) < (r.h + h) / 2 + 2);
    for (let k = 1; k < 8 && hit(y); k++) { const up = y - k * (h + 3) * .5 * (k % 2 ? 1 : -1); if (!hit(up)) { y = up; break; } }
    let guard = 0; while (hit(y) && guard++ < 6) y = y + h + 3 > maxY - h ? y - (h + 3) : y + h + 3;
    placed.push({ x, y, w, h }); el.style.left = x + 'px'; el.style.top = y + 'px';
  }
  LABELS = [];
}

function draw(t) {
  hits = [];
  const sc = viewScene === me.scene ? S : SC[viewScene];
  setCam(sc, viewScene === me.scene && me.who ? [me.x, me.y] : null);
  LABELS = [];
  cx.setTransform(RS, 0, 0, RS, 0, 0); drawBackground(sc, t);
  cx.setTransform(cam.z * RS, 0, 0, cam.z * RS, 0, 0);
  drawFloor(sc, t); drawWalls(sc, t);
  const fx = viewScene === me.scene ? effFx() : null; fxActive = fx;
  const list = [];
  for (const p of sc.props) {
    const P = PROPS[p.t]; if (!P) continue; const [w, d] = dims(p);
    if (p.t === 'boat' && !eventOn('boat')) continue;
    const key = P.overhead ? 900 + p.x + p.y : P.flatProp ? -100 + p.x + p.y : p.x + w / 2 + p.y + d / 2 + (w + d) / 6;
    list.push({ key, f: () => { try { P.draw(p, t); } catch (e) {} } });
    if (P.overhead) continue;
    const top = iso(p.x + w / 2, p.y + d / 2, P.flatProp ? 2 : (p.t === 'building' ? (p.h || 50) : p.t === 'dome' || p.t === 'library' ? 50 : 30));
    const a = iso(p.x, p.y + d), b = iso(p.x + w, p.y), c2 = iso(p.x + w, p.y + d);
    const box2 = [Math.min(a[0], c2[0], top[0] - 6), Math.min(top[1], b[1]) - 6, Math.max(b[0], c2[0], top[0] + 6), Math.max(a[1], c2[1])];
    hits.push({ box: P.light || (P.act && w * d === 1) ? [Math.min(a[0], c2[0], top[0] - 9), box2[1] - 6, Math.max(b[0], c2[0], top[0] + 9), box2[3]] : box2, kind: 'prop', p, key, z: P.light || (P.act && w * d === 1) ? 1 : 0 });
  }
  if (sc.kind !== 'map') {
    for (const f of FINDS) {
      if (f[3] !== me.scene || viewScene !== me.scene || hasThing('find:' + f[0])) continue;
      const [sx, sy] = iso(f[4] + .5, f[5] + .5);
      list.push({ key: f[4] + f[5] + 1, f: () => { R(sx - 3, sy - 5, 6, 4, f[2] === 'food' ? '#E8A12A' : '#F7F2E6'); R(sx - 3, sy - 5, 6, 1, '#C99A2E'); const s = Math.floor(t * 3 + f[4]) % 4; R(sx + (s < 2 ? 3 : -5), sy - 10 + (s % 2) * 2, 1, 3, '#FFE07A'); R(sx + (s < 2 ? 2 : -6), sy - 9 + (s % 2) * 2, 3, 1, '#FFE07A'); } });
      hits.push({ box: [sx - 8, sy - 14, sx + 8, sy + 3], kind: 'find', f, z: 5 });
    }
    for (const e of sc.exits || []) {
      const [sx, sy] = iso(e.x + .5, e.y + .5);
      list.push({ key: -50, f: () => { tile(e.x, e.y, 'rgba(255,213,138,.35)'); const b = Math.round(Math.sin(t * 4)); R(sx - 3, sy - 3 + b, 7, 2, '#FFD58A'); R(sx - 1, sy - 1 + b, 3, 2, '#FFD58A'); } });
      hits.push({ box: [sx - 16, sy - 9, sx + 16, sy + 9], kind: 'go', to: e.to, label: e.label, z: 1, stand: [e.x + .5, e.y + .5] });
    }
    // people of the city
    for (const n of npcs) {
      if (n.scene !== me.scene || viewScene !== me.scene) continue;
      const [sx, sy] = iso(n.x, n.y); const fr = n.moving ? (Math.floor(t * 5) % 2 ? 'walk1' : 'walk2') : 'idle';
      list.push({ key: n.x + n.y, f: () => drawSprite(n.id, fr, sx, sy, false, t), late: () => { if (gdist(n, me) < 2.6 || hover === n.id) nameTag(n.name, sx, sy - 58, 'rgba(90,50,20,.6)', '#FFE9C2'); } });
      hits.push({ box: [sx - 11, sy - 50, sx + 11, sy + 2], kind: 'npc', n, z: 3 });
    }
  }
  // the two of you
  let ents = [], fr = [], couple = null;
  if (viewScene === me.scene && me.who) {
    const p = partner(), ps = p && sameScene(p);
    const P = ps ? { ...p, x: p.real ? remote.dx : p.x, y: p.real ? remote.dy : p.y } : null;
    const close = ps && gdist(P, me) < 1.6;
    ents = [{ c: me, gx: me.x, gy: me.y, isMe: true }]; if (P) ents.push({ c: P, gx: P.x, gy: P.y, isMe: false });
    ents.forEach(e => { const [sx, sy] = iso(e.gx, e.gy, e.c.pose === 'sit' ? (e.c.sz || 0) : 0); e.sx = sx; e.sy = sy; });
    const holding = ps && (me.hold || p.hold) && close && me.pose === 'stand' && P.pose === 'stand';
    const both = ps && close && me.pose === 'stand' && P.pose === 'stand';
    fr = ents.map(e => frameOf(e.c, t, fx, close, holding));
    if (both && anim && (anim.k === 'hug' || anim.k === 'kiss')) couple = anim.k; else if (holding) couple = 'hold';
    if (couple) {
      const mid = (ents[0].sx + ents[1].sx) / 2, my = (ents[0].sy + ents[1].sy) / 2, L = ents[0].sx <= ents[1].sx ? 0 : 1, gap = couple === 'hug' ? 8 : couple === 'kiss' ? 7 : 13;
      ents[L].sx = mid - gap; ents[1 - L].sx = mid + gap; ents[0].sy = ents[1].sy = my;
      if (couple === 'hold') { fr[L] = ents[L].c.moving ? fr[L] : 'holdR'; fr[1 - L] = ents[1 - L].c.moving ? fr[1 - L] : 'holdL'; if (ents[L].c.moving || ents[1 - L].c.moving) { fr[L] = 'holdR'; fr[1 - L] = 'holdL'; } }
      else fr = [couple, couple];
    }
    if (anim && anim.k === 'wave') { const i = anim.by === 'me' ? 0 : 1; if (ents[i] && ents[i].c.pose === 'stand') fr[i] = Math.floor((t - anim.t0) * 5) % 2 ? 'hug' : 'happy'; }
    if (fx === 'dance' && both) { const s = Math.sin(t * 2.5) * 3; ents.forEach((e, i) => { e.sx += i ? -s : s; }); }
    ents.forEach((e, i) => {
      list.push({ key: e.c.pose === 'sit' ? seatDepth(sc, e.gx, e.gy) : e.gx + e.gy + .05, f: () => {
        const bedP = typeof lyingOn === 'function' ? lyingOn(e.c, sc) : null;
        const skin = typeof skinOf === 'function' ? skinOf(e.c) : e.c.who;
        if (bedP) { drawLying(skin, e.sx, e.sy, e.isMe, t, bedP, fr[i]); return; }
        const soakP = typeof soakIn === 'function' ? soakIn(e.c, sc) : null;
        if (soakP) { drawSoak(skin, e, t, soakP, fr[i]); return; }
        drawSprite(skin, fr[i], e.sx, e.sy, e.isMe, t);
        if (e.c.pose === 'sit' && (fr[i] === 'sit' || fr[i] === 'sithappy')) seatFront(sc, e, t);
        if ((fx === 'read' || fx === 'readbook' || fx === 'couch' || fx === 'study') && e.c.pose === 'sit') { R(e.sx - 5, e.sy - 10, 10, 6, '#F7F2E6'); R(e.sx - 1, e.sy - 10, 1, 6, '#C9BFA8'); R(e.sx - 6, e.sy - 5, 12, 1, e.c.who === 'une' ? '#3D58B0' : '#B7283A'); }
        if ((fx === 'brush' || fx === 'dry') && typeof bathroomHands === 'function') bathroomHands(e, t, fx);
        if ((fx === 'cafe' || anim && anim.k === 'coffee') && e.c.pose === 'sit') { R(e.sx + 7, e.sy - 14, 5, 5, '#F7F2E6'); R(e.sx + 7, e.sy - 14, 5, 1, '#8A5A34'); }
      } });
      hits.push({ box: [e.sx - 10, e.sy - 48, e.sx + 10, e.sy], kind: e.isMe ? 'me' : 'partner', z: 2 });
    });
  }
  list.sort((a, b) => a.key - b.key).forEach(d => d.f());
  // couple extras
  if (couple === 'kiss') { const mid = (ents[0].sx + ents[1].sx) / 2, top = Math.min(ents[0].sy, ents[1].sy) - 52; heart(mid - 3, top - Math.round(((t - anim.t0) * 6) % 8)); }
  list.forEach(d => d.late && d.late());
  if (typeof lightOn === 'function' && viewScene === me.scene && sc.city === 'home' && !lightOn()) { cx.save(); cx.setTransform(RS, 0, 0, RS, 0, 0); cx.fillStyle = sc.starry ? 'rgba(16,8,40,.38)' : 'rgba(8,10,36,.55)'; cx.fillRect(0, 0, LW, LH); cx.restore(); }
  if (typeof myNewPostits === 'function' && viewScene === me.scene && me.who && myNewPostits().length) for (const p of sc.props) if (p.t === 'desk' && sc.city === 'home') { const [sx, sy] = iso(p.x + 1, p.y + .5, 30); nameTag('📝 a note for you', sx, sy - 6, 'rgba(47,94,70,.92)', '#fff'); }
  if (typeof choreSigns === 'function') choreSigns();
  // name tags for the two of you
  if (ents.length) {
    const labs = ents.map((e, i) => { const sit = fr[i] === 'sit' || fr[i] === 'sithappy'; return { text: e.isMe ? (me.name || NAME[me.who]) : pName(e.c), x: e.sx, y: (sit ? e.sy - 39 : e.sy - 47 + (e.c.who === 'ajo' ? 4 : 0)) - 13 }; });
    cx.font = '7px Silkscreen, monospace'; labs.forEach(l => (l.w = cx.measureText(l.text).width + 6));
    if (labs.length > 1) { const [A, B] = labs[0].x <= labs[1].x ? labs : [labs[1], labs[0]], need = (A.w + B.w) / 2 + 2; if (B.x - A.x < need && Math.abs(A.y - B.y) < 10) { const push = (need - (B.x - A.x)) / 2; A.x -= push; B.x += push; } }
    // (no name tags above the two of you: you can tell each other apart, and they took space)
    if (typeof sayNow !== 'undefined') ents.forEach((en, i) => { const s = sayNow[en.c.who]; if (s && s.until > t) nameTag(s.text, labs[i].x, labs[i].y - 17, 'say'); });
  }
  // maps: labels and where the other one is
  if (sc.kind === 'map') {
    for (const h of hits) if (h.kind === 'prop' && h.p.label) nameTag(h.p.label, (h.box[0] + h.box[2]) / 2, h.box[1] - 12 / cam.z, h.p.go ? 'rgba(197,31,47,.9)' : 'rgba(13,18,48,.6)', '#fff', false, h.p.go || '');
    const p = partner();
    if (p && p.real) { const target = sc.props.find(q => q.go && (q.go === p.scene || CITY_MAP[cityOf(p.scene)] === q.go || (cityOf(p.scene) === 'home' && q.go === 'home_living') || (q.go === 'shop_front' && ['shop_back', 'shop_up'].includes(p.scene)))); if (target) { const [sx, sy] = iso(target.x + 1, target.y + 1, 70); heart(sx - 3, sy + Math.sin(t * 3) * 2); nameTag(pName(p), sx, sy - 12); } }
  }
  // build mode outlines
  if (buildMode && viewScene === me.scene && S.editable) drawBuildOverlay(t);
  // particles
  for (const q of parts) { if (q.fly) { if (q.t < 0) continue; const k = clamp(q.t / 1.1, 0, 1); heart(q.x + (q.tx - q.x) * k, q.y + (q.ty - q.y) * k - Math.sin(k * Math.PI) * 18, q.c); } else if (q.note) note(q.x, q.y, q.c); else if (q.bub) { cx.strokeStyle = `rgba(255,255,255,${q.life / 3})`; cx.beginPath(); cx.arc(q.x, q.y, q.r, 0, 7); cx.stroke(); } else if (q.drop) R(q.x, q.y, 1, 3, '#6FB7FF'); else if (q.ink) R(q.x, q.y, 1, 1, '#1E1E22'); else if (q.dust) R(q.x, q.y, 2, 2, `rgba(220,205,180,${Math.min(1, q.life)})`); else heart(q.x, q.y, q.c); }
  // light, weather, mood (drawn over the whole screen)
  cx.setTransform(RS, 0, 0, RS, 0, 0);
  const outdoor = sc.kind === 'out';
  if (sc.kind !== 'map' && look !== 'riso') drawNight(outdoor);
  if (fx === 'movie' || fx === 'sleep') { cx.fillStyle = 'rgba(10,12,30,.45)'; cx.fillRect(0, 0, LW, LH); }
  if (sc.warm && viewScene === me.scene) { cx.fillStyle = (typeof lightOn !== 'function' || lightOn()) ? 'rgba(255,186,110,.07)' : 'rgba(8,10,36,.5)'; cx.fillRect(0, 0, LW, LH); }
  if (eventOn('mist')) { cx.fillStyle = 'rgba(255,255,255,.18)'; cx.fillRect(0, 0, LW, LH); }
  drawWeather(t, currentWeather(), outdoor || sc.kind === 'map');
  if (sc.moody && look !== 'riso') { const g = cx.createRadialGradient(LW / 2, LH / 2, 60, LW / 2, LH / 2, 220); g.addColorStop(0, 'rgba(10,6,20,0)'); g.addColorStop(1, 'rgba(10,6,20,.55)'); cx.fillStyle = g; cx.fillRect(0, 0, LW, LH); }
  if (anim && anim.k === 'selfie') {
    const e = t - anim.t0; if (!anim.snap) { anim.snap = document.createElement('canvas'); anim.snap.width = cv.width; anim.snap.height = cv.height; anim.snap.getContext('2d').drawImage(cv, 0, 0); }
    if (e < .25) { cx.fillStyle = `rgba(255,255,255,${1 - e * 4})`; cx.fillRect(0, 0, LW, LH); }
    else { const k = clamp((e - .25) / .4, 0, 1), y0 = 250 - k * 220; R(100, y0, 120, 126, '#FBF8F1'); const cxm = ents.length ? (ents[0].sx + (ents[1] || ents[0]).sx) / 2 * cam.z : LW / 2, cym = ents.length ? ents[0].sy * cam.z : LH / 2; cx.drawImage(anim.snap, clamp(cxm - 60, 0, LW - 120) * RS, clamp(cym - 80, 0, LH - 100) * RS, 120 * RS, 100 * RS, 106, y0 + 6, 108, 92); heart(156, y0 + 104); }
  }
  if (anim && anim.k === 'lock') { cx.fillStyle = '#fff'; cx.font = '7px Silkscreen, monospace'; cx.fillText('click!', LW / 2, 80 - (t - anim.t0) * 10); }
  if (fx === 'readbook') { const p = partner(); const bi = me.bk >= 0 ? me.bk : p ? p.bk : -1; if (bi >= 0) nameTag('reading: ' + BOOKS[bi][2].toLowerCase(), LW / 2, LH - 16, 'rgba(13,18,48,.75)', '#FFD58A', true); }
  if (travelT > 0) { cx.fillStyle = `rgba(20,24,60,${Math.min(1, travelT)})`; cx.fillRect(0, 0, LW, LH); cx.globalAlpha = Math.min(1, travelT); nameTag(travelMsg, LW / 2, LH / 2 - 5, 'rgba(0,0,0,0)', '#FFD58A', true); cx.globalAlpha = 1; }
  if (look === 'riso') stylize();
  flushLabels();
  placeBubble();
}
function placeBubble() {
  const b = $('bubble'); let who = null;
  for (const n of npcs) if (n.say && n.scene === me.scene && viewScene === me.scene) who = n;
  if (!who) { b.hidden = true; return; }
  b.hidden = false; if (b.textContent !== who.say) b.textContent = who.say;
  const [sx, sy] = iso(who.x, who.y), W = cv.clientWidth, H = cv.clientHeight, bw = b.offsetWidth, bh = b.offsetHeight;
  b.style.left = clamp(sx * cam.z / LW * W - bw / 2, 4, W - bw - 4) + 'px'; b.style.top = Math.max(bh + 4, (sy - 62) * cam.z / LH * H) + 'px';
}

/* ---------- input ---------- */
function canvasPoint(e) { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * LW / cam.z, (e.clientY - r.top) / r.height * LH / cam.z]; }
function hitAt(x, y) { const inside = hits.filter(h => x >= h.box[0] && x <= h.box[2] && y >= h.box[1] && y <= h.box[3]); if (!inside.length) return null; const [gx, gy] = screenToGrid(x, y + 6), on = h => { if (h.kind !== 'prop') return 0; const [w, d] = dims(h.p); return gx >= h.p.x && gx < h.p.x + w && gy >= h.p.y && gy < h.p.y + d ? 1 : 0; }, area = h => (h.box[2] - h.box[0]) * (h.box[3] - h.box[1]);
  inside.sort((a, b) => (b.z || 0) - (a.z || 0) || (a.kind === 'prop' && b.kind === 'prop' ? (on(b) - on(a)) || (area(a) - area(b)) : 0) || (b.key || 0) - (a.key || 0)); return inside; }
cv.addEventListener('pointermove', e => { const [x, y] = canvasPoint(e); const h = hitAt(x, y); hover = h && h[0].kind === 'npc' ? h[0].n.id : null; cv.style.cursor = h && h.some(q => q.kind !== 'me' && q.kind !== 'partner' && !(q.kind === 'prop' && !PROPS[q.p.t].act && !q.p.go)) ? 'pointer' : 'default'; });
cv.addEventListener('pointerdown', e => {
  if (!me.who) return;
  const [x, y] = canvasPoint(e);
  const sc = viewScene === me.scene ? S : SC[viewScene];
  if (buildMode && viewScene === me.scene && S.editable) { buildClick(x, y); return; }
  const hs = hitAt(x, y) || [];
  if (sc.kind === 'map') { const h = hs.find(q => q.kind === 'prop' && q.p.go); if (h) { const g = h.p.go; if (SC[g].kind === 'map') { viewScene = g; uiDirty = true; } else goScene(g); } return; }
  for (const h of hs) {
    if (h.kind === 'npc') { standUp(); me.leftSeat = true; walkTo(me, h.n.x + 1, h.n.y); talkTo(h.n); return; }
    if (h.kind === 'find') { addThing(h.f[2], h.f[1], 'find:' + h.f[0]); return; }
    if (h.kind === 'go') { goScene(h.to); return; }
    if (h.kind === 'shelves') { standUp(); openBooks(h.room); return; }
    if (h.kind === 'aisle') { openMarket(h.sec); return; }
    if (h.kind === 'prop') {
      const P = PROPS[h.p.t];
      if (h.p.t === 'stall' && me.scene === 'market') { openMarket(h.p.bakery ? 'bakery' : 'fruitveg'); return; }
      if (h.p.t === 'fridge' && me.scene === 'market') { openMarket('dairy'); return; }
      if (h.p.t === 'desk' && S.city === 'home' && viewScene === me.scene && typeof postitsHere === 'function') { openDrawer('postit'); return; }
      { const ch = typeof choreForProp === 'function' && viewScene === me.scene ? choreForProp(h.p.t) : null; if (ch) { doChore(ch.id); return; } }
      if (P.act) { propAct(P.act, h.p); return; }
      if (P.sit) { standUp(); me.leftSeat = false; const [w, d] = dims(h.p); const spots = P.sit.map(([a, b]) => ({ x: h.p.x + (h.p.r ? b : a), y: h.p.y + (h.p.r ? a : b), z: P.seatZ })); const [gx, gy] = screenToGrid(x, y); spots.sort((a, b) => Math.hypot(a.x - gx, a.y - gy) - Math.hypot(b.x - gx, b.y - gy)); const spot = spots.find(s => !seatTaken(s, me)) || spots[0]; me.pendingSeat = spot; walkTo(me, ...seatApproach(spot)); return; }
    }
  }
  const [gx, gy] = screenToGrid(x, y + 6);
  standUp(); me.leftSeat = true; walkTo(me, clamp(gx, 0, S.w - .01), clamp(gy, 0, S.h - .01));
});
function propAct(a, p) {
  if (a === 'fridge') openDrawer('fridge'); else if (a === 'stove') openDrawer(cooking() ? 'cook' : 'cookpick'); else if (a === 'coffee') openDrawer('coffee');
  else if (a === 'cupboard') openDrawer('cupboard'); else if (a === 'mail') openDrawer('mail'); else if (a === 'games') openDrawer('games');
  else if (a === 'piano') doAct('piano'); else if (a === 'music') openDrawer('music');
  else if (a === 'light') toggleLight(); else if (a === 'draw') openDrawer('flash'); else if (a === 'postit') openDrawer('postit');
  else if (a === 'bath') setFx('bath'); else if (a === 'brush') setFx('brush');
}
const KEYDIR = { arrowup: [-1, -1], w: [-1, -1], arrowdown: [1, 1], s: [1, 1], arrowleft: [-1, 1], a: [-1, 1], arrowright: [1, -1], d: [1, -1] };
const keys = new Set();
addEventListener('keydown', e => { const k = e.key.toLowerCase(); if (KEYDIR[k] && !/INPUT|TEXTAREA|SELECT/.test(e.target.tagName) && $('pick').hidden) { keys.add(k); e.preventDefault(); } });
addEventListener('keyup', e => keys.delete(e.key.toLowerCase()));

/* ---------- simulation ---------- */
function stepPath(c, dt, speed) {
  if (!c.path || !c.path.length) { c.moving = false; return true; }
  const [tx, ty] = c.path[0], dx = tx - c.x, dy = ty - c.y, d = Math.hypot(dx, dy), s = speed * dt;
  if (d <= s) { c.x = tx; c.y = ty; c.path.shift(); } else { c.x += dx / d * s; c.y += dy / d * s; }
  c.moving = true; if (!c.path.length) c.moving = false; return !c.path.length;
}
function arriveSeat(c) { if (c.pendingSeat && (!c.path || !c.path.length)) { const s = c.pendingSeat; c.pendingSeat = null; c.pose = 'sit'; c.sz = s.z || 6; c.x = s.x; c.y = s.y; } }
let lastT = 0;
function update(dt, t) {
  if (travelT > 0) travelT -= dt;
  for (const k of keys) { if (me.path.length) break; const [dx, dy] = KEYDIR[k]; standUp(); me.leftSeat = true; const i = Math.floor(me.x) + dx, j = Math.floor(me.y) + dy; if (walkable(i, j)) me.path = [[i + .5, j + .5]]; break; }
  const fx = effFx();
  if (fx !== fxNow) { if (bot.pose === 'sit' && fxNow && SEATED_FX.has(fxNow)) standUp(bot); fxNow = fx; fxT0 = t; me.leftSeat = false; if (fx && SEATED_FX.has(fx) && me.pose !== 'sit' && !me.pendingSeat) { takeSeat(me, (SEAT_FOR[fx] || []).length ? SEAT_FOR[fx] : null, me.who === 'une' ? 0 : 1); if (!(SEAT_FOR[fx] || []).length) { me.pose = 'sit'; me.sz = 0; } } if (!fx && me.fx.k && SEATED_FX.has(me.fx.k)) standUp(); }
  stepPath(me, dt, 2.4); arriveSeat(me);
  // practice partner
  if (!remote && botOn && me.who && viewScene === me.scene) {
    if (fx && SEATED_FX.has(fx)) { if (bot.pose !== 'sit' && !bot.pendingSeat) { const types = fx === 'tattoo' ? (me.who === 'une' ? ['tattoobed'] : ['stool']) : (SEAT_FOR[fx] || []).length ? SEAT_FOR[fx] : null; if (types) takeSeat(bot, types, fx === 'tattoo' ? 0 : me.who === 'une' ? 1 : 0); else { bot.pose = 'sit'; bot.sz = 0; } } }
    else if (me.pose === 'sit' && !fx) { if (bot.pose !== 'sit' && !bot.pendingSeat && gdist(bot, me) < 4) { const seats = seatsOf(null).filter(s => gdist(s, me) > .3).sort((a, b) => gdist(a, me) - gdist(b, me)); if (seats[0] && gdist(seats[0], me) < 2.5) { bot.pendingSeat = seats[0]; walkTo(bot, ...seatApproach(seats[0])); } } }
    else {
      if (bot.pose === 'sit') standUp(bot);
      if (bot.hold) { if (!bot.path.length && gdist(bot, me) > 1.1) walkTo(bot, me.x + 1, me.y); if (gdist(bot, me) > 4) bot.hold = me.hold = false; }
      else if (!anim && !bot.path.length) { bot.wait -= dt; if (bot.wait <= 0) { bot.wait = 2 + Math.random() * 4; if (Math.random() < .6) walkTo(bot, me.x + (Math.random() < .5 ? -1 : 1), me.y + (Math.random() < .5 ? 0 : 1)); else walkTo(bot, Math.random() * S.w, Math.random() * S.h); } }
    }
    stepPath(bot, dt, bot.hold ? 2.4 : 1.6); arriveSeat(bot);
    if (S.room !== undefined) { bot.nextBk -= dt; if (bot.nextBk <= 0) { bot.nextBk = 30 + Math.random() * 30; const pool = visibleBooks().filter(i => BOOKS[i][0] === S.room); bot.bk = pool[Math.floor(Math.random() * pool.length)]; uiDirty = true; } } else bot.bk = -1;
  }
  if (remote) { remote.dx += (remote.x - remote.dx) * Math.min(1, dt * 8); remote.dy += (remote.y - remote.dy) * Math.min(1, dt * 8); }
  const p = partner(); if (me.hold && p && (!sameScene(p) || gdist(p, me) > 4)) { me.hold = false; bot.hold = false; pres(); uiDirty = true; }
  if (anim && t - anim.t0 > anim.dur) anim = null;
  if (anim && anim.k === 'piano' && Math.random() < dt * 4) { const pp = S.props.find(q => q.t === 'piano'); if (pp) { const [sx, sy] = iso(pp.x + .5, pp.y + .5, 34); parts.push({ x: sx + Math.random() * 16 - 8, y: sy, vy: -12, life: 2, c: '#FFD58A', note: true }); } }
  if (fx === 'dance' && Math.random() < dt * 2) { const [sx, sy] = iso(me.x, me.y); parts.push({ x: sx + Math.random() * 40 - 20, y: sy - 50, vy: -10, life: 2, c: '#B05FC4', note: true }); }
  if (eventOn('bubbles') && Math.random() < dt * 3) parts.push({ x: Math.random() * LW, y: LH - 30, vy: -14, life: 3, r: 2 + Math.random() * 4, bub: true });
  // people wander, and only very rarely say something on their own
  for (const n of npcs) {
    if (n.scene !== me.scene) continue;
    if (!n.moving) { n.wait -= dt; if (n.wait <= 0) { n.wait = 5 + Math.random() * 8; n.tx = clamp(n.x0 + Math.round(Math.random() * 2 - 1), .5, S.w - .5); n.ty = clamp(n.y0 + Math.round(Math.random() * 2 - 1), .5, S.h - .5); if (!walkable(Math.floor(n.tx), Math.floor(n.ty))) { n.tx = n.x0; n.ty = n.y0; } } }
    const dx = n.tx - n.x, dy = n.ty - n.y, d = Math.hypot(dx, dy); if (d > .02) { const s = Math.min(d, .5 * dt); n.x += dx / d * s; n.y += dy / d * s; n.moving = true; } else n.moving = false;
    if (n.say) { n.sayLeft -= dt; if (n.sayLeft <= 0) n.say = ''; }
    else { n.sayT -= dt; if (n.sayT <= 0) { n.sayT = 240 + Math.random() * 240; if (gdist(n, me) < 3 && !drawer) { n.say = n.lines[Math.floor(Math.random() * n.lines.length)]; n.sayLeft = 5; } } }
  }
  const ev = eventNow(me.scene); const evk = ev ? me.scene + ev[0] + Math.floor(Date.now() / 240000) : '';
  if (ev && evk !== lastEvent && viewScene === me.scene) { lastEvent = evk; toast(ev[1]); }
  for (const q of parts) { q.life -= dt; if (q.fly) q.t += dt; else { q.y += q.vy * dt; q.x += Math.sin(q.life * 6) * .3; } }
  parts = parts.filter(q => q.life > 0);
  if (toastT > 0) { toastT -= dt; if (toastT <= 0) $('toast').textContent = ''; }
  sendT -= dt; if (sendT <= 0) { sendT = .1; pres(); }
  const k = [me.scene, viewScene, me.pose, fx, p && near(p), p && sameScene(p), p && p.scene, p && p.bk, me.bk, me.hold, !!remote, unreadMail(), drawer].join('|');
  if (k !== uiKey) { uiKey = k; uiDirty = true; }
  if (uiDirty) { uiDirty = false; renderUI(); }
}
let fxNow = null, uiKey = '';

/* ---------- loop (never lets one error stop the game) ---------- */
let lastFrame = performance.now(), errShown = false;
function loop(now) {
  const dt = Math.min(.05, (now - lastFrame) / 1000); lastFrame = now; const t = now / 1000;
  try { update(dt, t); draw(t); } catch (e) { if (!errShown) { errShown = true; console.error(e); toast('Something hiccupped, but the game keeps going.'); } }
  requestAnimationFrame(loop);
}

/* the red place names on the maps can be tapped too, not only the buildings */
$('labels').addEventListener('click', ev => {
  const el = ev.target.closest('.lab'); if (!el || !el.dataset.go || !me.who) return; ev.stopPropagation();
  const g = el.dataset.go; if (!SC[g]) return; if (SC[g].kind === 'map') { viewScene = g; uiDirty = true; } else goScene(g);
});
