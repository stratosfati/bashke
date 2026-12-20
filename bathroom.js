/* bathroom.js — the romantic bathroom: soft pink tiles, fairy lights, posters, rose petals,
   a bath where only your heads peek out of the bubbles (one in each end),
   your own toothbrushes by the basin, and a hair dryer. */
'use strict';
WALLS.rose = '#EFD3D2';
FLOORS.rosetile = (i, j) => ((i + j) % 2 ? '#F6E6E1' : '#EBCFCB');
const TB_COL = { une: '#3D63C9', ajo: '#9A5BC9' };   // Rinea's toothbrush is blue, Jeta's is purple

/* ---------- the room ---------- */
Object.assign(SC.home_bath, {
  wallc: 'rose', floor: 'rosetile',
  deco: [
    { kind: 'window', wall: 'R', at: 4, view: 'garden' }, { kind: 'door', wall: 'L', at: 2, to: 'home_bed', label: 'Bedroom' },
    { kind: 'lights', wall: 'R' }, { kind: 'lights', wall: 'L' },
    { kind: 'mirror', wall: 'R', at: .2 },
    { kind: 'poster', wall: 'R', at: 2.15, design: 'heart' }, { kind: 'poster', wall: 'R', at: 3.15, design: 'moon' },
    { kind: 'poster', wall: 'L', at: 3.35, design: 'flowers' }, { kind: 'poster', wall: 'L', at: 4.3, design: 'us' },
    { kind: 'sconce', wall: 'R', at: 1.6 }, { kind: 'sconce', wall: 'R', at: 5.4 }, { kind: 'sconce', wall: 'L', at: 1.2 },
    { kind: 'dryer', wall: 'L', at: .45 },
  ],
  props: [P('bathtub', 2, 0), P('basin', 0, 0), P('candles', 4, 0), P('candles', 1, 0), P('roses', 5, 3), P('towel', 5, 2), P('bathmat', 1, 2), P('plant', 5, 4)],
  acts: [['brush', 'Brush teeth together'], ['bath', 'Bubble bath'], ['dry', 'Dry our hair'], ['build', 'Rearrange the room']],
});
const BATH_NEW = [P('candles', 1, 0), P('roses', 5, 3), P('bathmat', 1, 2)];

/* ---------- furniture ---------- */
Object.assign(PROPS.bathtub, {
  name: 'Bathtub', sit: [[.3, .5], [1.7, .5]], seatZ: 6, soak: true,
  draw(p, t) { bathTub(p, t, false); },
});
function bathTub(p, t, frontOnly) {
  const [w, d] = dims(p), x = p.x, y = p.y;
  if (!frontOnly) for (const [fx, fy] of [[.15, .2], [w - .25, .2], [.15, d - .25], [w - .25, d - .25]]) box(x + fx, y + fy, .1, .1, 4, '#C9A24A');
  box(x + .05, y + .1, w - .1, d - .2, 11, '#FBFAF6', 4);
  flat(x + .17, y + .22, w - .34, d - .44, '#C9E2EC', 14);
  const busy = S.props.includes(p) && [me, partner()].some(c => c && sameScene(c) && soakIn(c) === p);
  if (busy || fxActive === 'bath') {
    flat(x + .17, y + .22, w - .34, d - .44, '#F4E4F0', 14.2);
    for (let i = 0; i < 16; i++) { const bx = x + .25 + (i % 8) * ((w - .5) / 7), by = y + .3 + Math.floor(i / 8) * (d - .6); ball(bx, by, 2 + (i % 3), i % 4 ? '#FFFFFF' : '#FFE6F0', 14.5 + Math.sin(t * 2 + i) * .6); }
  }
  box(x + .05, y + .1, w - .1, .06, 1, '#E8E6E0', 15);
}
PROPS.petals = { name: 'Rose petals', cat: 'Bath', w: 2, d: 1, draw(p, t) {
  const [w, d] = dims(p);
  for (let i = 0; i < 22; i++) { const u = (i * 37 % 100) / 100, v = (i * 61 % 100) / 100, [sx, sy] = iso(p.x + .1 + u * (w - .2), p.y + .1 + v * (d - .2)); R(sx, sy, 2, 1, i % 3 ? '#D7354A' : '#F07A90'); if (i % 4 === 0) R(sx + 1, sy - 1, 1, 1, '#B8213A'); }
} };
PROPS.bathmat = { name: 'Fluffy bath mat', cat: 'Bath', w: 1, d: 1, draw(p) { flat(p.x + .1, p.y + .15, .8, .7, colOf(p, '#F2B6C6'), .5); for (let i = 0; i < 6; i++) { const [sx, sy] = iso(p.x + .2 + (i % 3) * .3, p.y + .3 + Math.floor(i / 3) * .35, 1); R(sx, sy, 1, 1, '#FBD9E3'); } } };
PROPS.roses = { name: 'Vase of roses', cat: 'Bath', w: 1, d: 1, solid: true, draw(p, t) {
  box(p.x + .3, p.y + .3, .4, .4, 8, '#F4EEE4'); box(p.x + .38, p.y + .38, .24, .24, 6, '#E7DFF0', 8);
  const [sx, sy] = iso(p.x + .5, p.y + .5, 14);
  for (const [dx, dy] of [[0, -6], [-4, -3], [4, -3], [-2, 1], [3, 1]]) { R(sx + dx, sy + dy + 2, 1, 5, '#3E7A3A'); R(sx + dx - 1, sy + dy, 3, 3, '#C51F3A'); R(sx + dx, sy + dy, 1, 1, '#F07A90'); }
} };
/* the washbasin, with your two toothbrushes in a pink cup (a brush leaves the cup while you use it) */
Object.assign(PROPS.basin, { draw(p, t) {
  box(p.x + .4, p.y + .4, .2, .2, 14, '#F7F7F4'); box(p.x + .1, p.y + .2, .8, .6, 4, '#F7F7F4', 14); flat(p.x + .2, p.y + .3, .6, .4, '#BFD8E2', 17.5);
  box(p.x + .1, p.y + .1, .8, .06, 24, '#C9A24A', 26); box(p.x + .14, p.y + .1, .72, .07, 20, '#BFD8E2', 28);
  const [cx0, cy0] = iso(p.x + .75, p.y + .3, 18); R(cx0 - 2, cy0 - 4, 5, 5, '#F2A7BB'); R(cx0 - 2, cy0 - 4, 5, 1, '#F8C9D6');
  const using = new Set([me, partner()].filter(c => c && sameScene(c) && c.pose === 'stand' && fxActive === 'brush').map(c => c.who));
  if (!using.has('une')) { R(cx0 - 1, cy0 - 10, 1, 7, TB_COL.une); R(cx0 - 2, cy0 - 11, 2, 2, '#FFFFFF'); }
  if (!using.has('ajo')) { R(cx0 + 2, cy0 - 9, 1, 6, TB_COL.ajo); R(cx0 + 2, cy0 - 10, 2, 2, '#FFFFFF'); }
  const [tx, ty] = iso(p.x + .25, p.y + .3, 18); R(tx - 1, ty - 5, 3, 5, '#F7F2E6'); R(tx - 1, ty - 5, 3, 1, '#7FB2D8');   // toothpaste
} });
for (const k of ['bathmat', 'roses']) if (!CATALOG.includes(k)) CATALOG.splice(CATALOG.indexOf('towel') + 1, 0, k);

/* ---------- wall decorations ---------- */
const DECO_X = {
  poster(sc, d, t, W, a) {
    const q = (s0, s1, z0, z1, c) => wallQuad(W, a + s0, a + s1, z0, z1, c);
    q(0, .62, 30, 54, '#2A1B18'); q(.04, .58, 31.5, 52.5, '#FBF3EC');
    if (d.design === 'heart') { q(.08, .54, 33, 51, '#F7C9D4'); q(.17, .29, 42, 47, '#D7354A'); q(.33, .45, 42, 47, '#D7354A'); q(.17, .45, 38, 43, '#D7354A'); q(.23, .39, 35.5, 39, '#D7354A'); q(.28, .34, 33.5, 36, '#D7354A'); }
    else if (d.design === 'moon') { q(.08, .54, 33, 51, '#3A2E5E'); q(.22, .42, 37, 48, '#F6E7A8'); q(.29, .45, 38.5, 49, '#3A2E5E'); for (const [s, z] of [[.12, 48], [.48, 45], [.15, 36], [.46, 35]]) q(s, s + .03, z, z + 1.2, '#FFFFFF'); }
    else if (d.design === 'flowers') { q(.08, .54, 33, 51, '#E9F1E4'); for (const [s, z, c] of [[.16, 44, '#E2475A'], [.3, 47, '#F07A2E'], [.42, 43, '#E85B9A']]) { q(s + .04, s + .06, 35, z, '#4E8A3A'); q(s, s + .1, z, z + 4, c); } }
    else { q(.08, .54, 33, 51, '#F2D6C4'); q(.14, .26, 35, 46, '#2C4A8A'); q(.16, .24, 46, 50, '#4F2C1E'); q(.32, .44, 35, 46, '#EDE3CF'); q(.33, .43, 46, 50, '#71402B'); q(.27, .31, 47, 49, '#E2384D'); }
  },
  sconce(sc, d, t, W, a) {
    wallQuad(W, a, a + .14, 44, 50, '#C9A24A'); wallQuad(W, a - .05, a + .19, 50, 56, '#F7C6D2');
    const [gx, gy] = W === 'R' ? iso(a + .07, 0, 53) : iso(0, a + .07, 53);
    glow(gx, gy, 26 + Math.sin(t * 1.5) * 1.5, 'rgba(255,170,190,.32)'); glow(gx, gy, 8, 'rgba(255,236,210,.7)');
  },
  dryer(sc, d, t, W, a) {
    if (fxActive === 'dry') { wallQuad(W, a + .02, a + .05, 34, 46, '#C9A24A'); return; }
    wallQuad(W, a, a + .08, 34, 46, '#C9A24A'); wallQuad(W, a - .06, a + .3, 42, 47, '#F08AA8'); wallQuad(W, a - .12, a - .02, 41, 48, '#E26F90'); wallQuad(W, a + .12, a + .2, 35, 42, '#F08AA8');
  },
};

/* ---------- in the bath: only your heads above the bubbles, one at each end ---------- */
function soakIn(c, sc = S) {
  if (!c || c.pose !== 'sit') return null;
  const p = typeof seatPropAt === 'function' ? seatPropAt(sc, c.x, c.y) : null;
  return p && PROPS[p.t].soak ? p : null;
}
function drawSoak(skin, e, t, p, frame) {
  const img = IM[skin] && IM[skin][frame === 'sithappy' ? 'happy' : 'idle']; if (!img || !img.complete) return;
  const base = skin.split('_')[0], crop = base === 'ajo' ? 24 : 21;
  const waterY = e.sy - (14.5 - (e.c.sz || 6)), top = waterY + 2 - crop;
  cx.drawImage(img, 0, 0, 32, crop, Math.round(e.sx - 16), Math.round(top), 32, crop);
  cx.save(); cx.beginPath(); cx.rect(e.sx - 18, waterY + 1, 36, 40); cx.clip();
  try { bathTub(p, t, true); } catch (err) {}
  cx.restore();
  for (let i = 0; i < 5; i++) { const bx = e.sx - 9 + i * 4.5, by = waterY + 2 + (i % 2); R(bx, by, 3, 2, '#FFFFFF'); R(bx + 1, by - 1, 1, 1, '#FFF1F6'); }
  for (let i = 0; i < 2; i++) { const k = (t * .6 + i * .5 + e.sx * .01) % 1; const bx = e.sx + (i ? 8 : -10) + Math.sin(t * 2 + i) * 2, by = waterY - 4 - k * 26; cx.globalAlpha = 1 - k; R(bx, by, 2, 2, '#FFFFFF'); R(bx, by, 1, 1, '#D9F0FF'); cx.globalAlpha = 1; }
  if (Math.floor(t * 3 + e.sx) % 11 === 0) { cx.globalAlpha = .5; R(e.sx - 3 + Math.sin(t) * 3, top - 4, 1, 3, '#FFFFFF'); cx.globalAlpha = 1; }
  if (e.isMe) { const ay = top - 5 + Math.round(Math.sin(t * 4)), cw = COL[base]; R(e.sx - 2, ay, 5, 1, cw); R(e.sx - 1, ay + 1, 3, 1, cw); R(e.sx, ay + 2, 1, 1, cw); }
}

/* ---------- brushing teeth and drying hair, standing at the basin ---------- */
function bathroomHands(e, t, fx) {
  if (e.c.pose !== 'stand') return;
  const who = e.c.who, s = e.sx, y = e.sy, low = who === 'ajo' ? 4 : 0;
  if (fx === 'brush') {
    const bob = Math.round(Math.sin(t * 14) * 1);
    R(s + 1, y - 31 + low + bob, 7, 1, TB_COL[who] || '#3D63C9'); R(s, y - 32 + low + bob, 2, 2, '#FFFFFF');
    if (Math.floor(t * 3) % 2) { R(s - 2, y - 30 + low, 2, 1, '#FFFFFF'); R(s - 3, y - 29 + low, 1, 1, '#E9F6FF'); }
  }
  if (fx === 'dry') {
    const side = who === 'une' ? -1 : 1, hx = s + side * (who === 'ajo' ? 15 : 12), hy = y - 38 + low;
    R(hx - 3, hy - 2, 7, 4, '#F08AA8'); R(hx + (side < 0 ? 4 : -5), hy - 1, 2, 3, '#E26F90'); R(hx - 1, hy + 2, 2, 6, '#F08AA8'); R(hx - 3, hy - 2, 7, 1, '#F8B9CC');
    for (let i = 0; i < 3; i++) { const k = (t * 3 + i / 3) % 1, ax = hx - side * (6 + k * 8); cx.globalAlpha = 1 - k; R(ax, hy - 2 + i * 2, 3, 1, '#FFFFFF'); cx.globalAlpha = 1; }
    const hc = who === 'une' ? '#4F2C1E' : '#71402B';
    for (let i = 0; i < 3; i++) { const k = (t * 1.7 + i * .33) % 1; R(s - side * (4 + k * 9), y - 44 + Math.sin(t * 9 + i) * 2 - k * 3, 1, 2, hc); }
  }
}

/* walk to the basin when you brush or dry your hair, side by side */
const setFxBase = setFx;
setFx = function (k) {
  setFxBase(k);
  if ((k === 'brush' || k === 'dry') && me.scene === 'home_bath' && effFx() === k) {
    const b = S.props.find(p => p.t === 'basin'); if (!b) return;
    const [i, j] = nearestFree(Math.floor(b.x) + (me.who === 'une' ? 0 : 1), Math.floor(b.y) + 1); walkTo(me, i + .5, j + .5);
  }
};

/* the room you already arranged gets the new things once, without moving what you placed */
let bathMigrated = false; const bathT0 = Date.now();
setInterval(() => {
  if (bathMigrated || Date.now() - bathT0 < 5000) return;
  const L = layouts.home_bath; if (!L) { bathMigrated = true; return; }
  if (L.rom === 1 && Array.isArray(L.props)) { bathMigrated = true; if (L.props.some(p => p.t === 'petals')) { layouts.home_bath = { ...L, rom: 2, props: L.props.filter(p => p.t !== 'petals') }; saveLayout('home_bath'); } return; }
  if (L.rom) { bathMigrated = true; return; }
  bathMigrated = true;
  const props = (Array.isArray(L.props) ? L.props : SC.home_bath.props).map(p => ({ ...p }));
  const taken = (x, y, w, d) => props.some(q => { const [qw, qd] = dims(q); return x < q.x + qw && q.x < x + w && y < q.y + qd && q.y < y + d && !!PROPS[q.t]; });
  for (const np of BATH_NEW) { if (props.some(q => q.t === np.t && np.t !== 'candles')) continue; const [w, d] = dims(np); if (!taken(np.x, np.y, w, d)) props.push({ ...np }); }
  layouts.home_bath = { ...L, v: 2, rom: 2, props, wallc: 'rose', floor: 'rosetile' }; saveLayout('home_bath');
}, 1000);
