/* ============ isometric engine ============ */
let LW = 320, LH = 240; const TW = 32, TH = 16;
const cv = document.getElementById('cv'), cx = cv.getContext('2d');
cx.imageSmoothingEnabled = false;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const rnd = s => { const x = Math.sin(s * 999.13) * 43758.5453; return x - Math.floor(x); };
const hexrgb = h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
const shade = (h, k) => { const [r, g, b] = hexrgb(h); const f = v => clamp(Math.round(k < 0 ? v * (1 + k) : v + (255 - v) * k), 0, 255); return `rgb(${f(r)},${f(g)},${f(b)})`; };
const mix = (a, b, t) => { const A = hexrgb(a), B = hexrgb(b); return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, '0')).join(''); };
const R = (x, y, w, h, c) => { cx.fillStyle = c; cx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
const HEART = ['0110110', '1111111', '1111111', '0111110', '0011100', '0001000'];
const heart = (x, y, c = '#E2384D') => { for (let j = 0; j < 6; j++) for (let i = 0; i < 7; i++) if (HEART[j][i] === '1') R(x + i, y + j, 1, 1, c); };
const NOTE = ['0011', '0010', '0010', '1110', '1110'];
const note = (x, y, c) => { for (let j = 0; j < 5; j++) for (let i = 0; i < 4; i++) if (NOTE[j][i] === '1') R(x + i, y + j, 1, 1, c); };
const glow = (x, y, r, rgba) => { const g = cx.createRadialGradient(x, y, 1, x, y, r); g.addColorStop(0, rgba); g.addColorStop(1, 'rgba(0,0,0,0)'); cx.fillStyle = g; cx.fillRect(x - r, y - r, r * 2, r * 2); };

/* camera for the current scene */
const cam = { ox: 160, oy: 60, z: 1, VW: LW, VH: LH };
/* camera: on a tall phone screen it comes closer. It stays completely still while you walk,
   and only glides (slowly, once) when you get near the edge of the screen. */
const camF = { x: 0, y: 0, id: '', from: null, to: null, t0: 0 };
const easeIO = k => k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
function setCam(sc, focus) {
  const dh = (sc.w + sc.h) * TH / 2, dw = (sc.w + sc.h) * TW / 2, bottom = 14;
  // while rearranging on a phone, crop most of the wall height so the floor and furniture get big
  const building = typeof buildMode !== 'undefined' && buildMode && typeof camInset === 'number' && camInset > 0, top = sc.kind === 'room' ? (building ? 30 : 84) : sc.kind === 'map' ? 64 : 58;
  const inset = typeof camInset === 'number' ? camInset : 0, LHe = LH * (1 - inset);
  const fit = Math.min(LW * (building ? 1.02 : .97) / dw, LHe * .97 / (dh + top + bottom), building ? 3.2 : 2.4);
  const tall = LH > LW * 1.05, follow = tall && sc.kind !== 'map' && focus && typeof camMode !== 'undefined' && camMode === 'close';
  cam.z = follow ? Math.min(Math.max(fit * 1.45, fit), 2.7) : fit;
  cam.VW = LW / cam.z; cam.VH = LH / cam.z;
  const fitOx = cam.VW / 2 - (sc.w - sc.h) * TW / 4, fitOy = (LHe / cam.z - (dh + top + bottom)) / 2 + top;
  if (!follow) { cam.ox = Math.round(fitOx * cam.z) / cam.z; cam.oy = Math.round(fitOy * cam.z) / cam.z; camF.id = ''; return; }
  const minX = -sc.h * TW / 2 - 6, maxX = sc.w * TW / 2 + 6, minY = -top, maxY = dh + bottom;
  const wide = maxX - minX > cam.VW, high = maxY - minY > cam.VH;
  // keep a wanted centre inside the place, so the camera never shows empty space
  const clampC = (x, y) => [wide ? Math.min(maxX - cam.VW / 2, Math.max(minX + cam.VW / 2, x)) : cam.VW / 2 - fitOx, high ? Math.min(maxY - cam.VH / 2, Math.max(minY + cam.VH / 2, y)) : cam.VH / 2 - fitOy];
  const fx = (focus[0] - focus[1]) * TW / 2, fy = (focus[0] + focus[1]) * TH / 2 - 22;
  const key = sc.name + '|' + LW + 'x' + LH, now = performance.now() / 1000;
  if (camF.id !== key) { [camF.x, camF.y] = clampC(fx, fy); camF.id = key; camF.to = null; }
  if (camF.to) { const k = Math.min(1, (now - camF.t0) / 1.1), e2 = easeIO(k); camF.x = camF.from[0] + (camF.to[0] - camF.from[0]) * e2; camF.y = camF.from[1] + (camF.to[1] - camF.from[1]) * e2; if (k >= 1) camF.to = null; }
  else if (Math.abs(fx - camF.x) > cam.VW * .3 || Math.abs(fy - camF.y) > cam.VH * .27) {
    const to = clampC(fx, fy); if (Math.hypot(to[0] - camF.x, to[1] - camF.y) > 6) { camF.from = [camF.x, camF.y]; camF.to = to; camF.t0 = now; }
  }
  const z = cam.z; cam.ox = Math.round((cam.VW / 2 - camF.x) * z) / z; cam.oy = Math.round((cam.VH / 2 - camF.y) * z) / z;
}
const iso = (gx, gy, z = 0) => [cam.ox + (gx - gy) * TW / 2, cam.oy + (gx + gy) * TH / 2 - z];
function screenToGrid(sx, sy) { const a = (sx - cam.ox) / (TW / 2), b = (sy - cam.oy) / (TH / 2); return [(a + b) / 2, (b - a) / 2]; }
function poly(pts, fill, stroke) { cx.beginPath(); pts.forEach(([x, y], i) => (i ? cx.lineTo(x, y) : cx.moveTo(x, y))); cx.closePath(); if (fill) { cx.fillStyle = fill; cx.fill(); } if (stroke) { cx.strokeStyle = stroke; cx.lineWidth = 1; cx.stroke(); } }
function tile(i, j, col, z = 0) { poly([iso(i, j, z), iso(i + 1, j, z), iso(i + 1, j + 1, z), iso(i, j + 1, z)], col); }
/* a box: grid x,y, size w (along x), d (along y), height h, base z */
function box(x, y, w, d, h, col, z = 0, opt = {}) {
  const top = opt.top || shade(col, .12), left = opt.left || shade(col, -.08), right = opt.right || shade(col, -.26);
  poly([iso(x, y + d, z), iso(x + w, y + d, z), iso(x + w, y + d, z + h), iso(x, y + d, z + h)], left);
  poly([iso(x + w, y, z), iso(x + w, y + d, z), iso(x + w, y + d, z + h), iso(x + w, y, z + h)], right);
  poly([iso(x, y, z + h), iso(x + w, y, z + h), iso(x + w, y + d, z + h), iso(x, y + d, z + h)], top);
  if (opt.line) poly([iso(x, y + d, z), iso(x + w, y + d, z), iso(x + w, y, z), iso(x + w, y, z + h), iso(x, y, z + h), iso(x, y + d, z + h)], null, opt.line);
}
const flat = (x, y, w, d, col, z = 0) => poly([iso(x, y, z), iso(x + w, y, z), iso(x + w, y + d, z), iso(x, y + d, z)], col);
function cyl(x, y, r, h, col, z = 0) { const [sx, sy] = iso(x, y, z); cx.fillStyle = shade(col, -.15); cx.fillRect(sx - r, sy - h, r * 2, h); cx.beginPath(); cx.ellipse(sx, sy, r, r / 2, 0, 0, Math.PI); cx.fill(); cx.fillStyle = shade(col, .1); cx.beginPath(); cx.ellipse(sx, sy - h, r, r / 2, 0, 0, Math.PI * 2); cx.fill(); }
function ball(x, y, r, col, z = 0) { const [sx, sy] = iso(x, y, z); cx.fillStyle = 'rgba(0,0,0,.15)'; cx.beginPath(); cx.ellipse(sx, sy, r, r / 2.2, 0, 0, 7); cx.fill(); const g = cx.createRadialGradient(sx - r / 3, sy - r - r / 3, 1, sx, sy - r, r); g.addColorStop(0, shade(col, .35)); g.addColorStop(1, shade(col, -.2)); cx.fillStyle = g; cx.beginPath(); cx.arc(sx, sy - r, r, 0, 7); cx.fill(); }
/* wall decoration painted onto the back walls. wall 'R' runs along x at y=0, wall 'L' runs along y at x=0 */
function wallQuad(wall, a, b, z0, z1, col) { if (wall === 'R') poly([iso(a, 0, z0), iso(b, 0, z0), iso(b, 0, z1), iso(a, 0, z1)], col); else poly([iso(0, a, z0), iso(0, b, z0), iso(0, b, z1), iso(0, a, z1)], col); }

/* ---------- floors ---------- */
const FLOORS = {
  wood: (i, j) => ((i + j) % 2 ? '#B07A47' : '#A86F3C'),
  darkwood: (i, j) => ((i + j) % 2 ? '#6E4127' : '#633A22'),
  herring: (i, j) => ((i * 3 + j) % 4 < 2 ? '#C08A55' : '#B07A47'),
  tiles: (i, j) => ((i + j) % 2 ? '#E9E1D3' : '#D5CBB7'),
  mint: (i, j) => ((i + j) % 2 ? '#DCE7DE' : '#C9DACD'),
  terracotta: (i, j) => ((i + j) % 2 ? '#C4683F' : '#B55E38'),
  carpet: (i, j) => (rnd(i * 7 + j) < .5 ? '#8C3A3A' : '#843535'),
  shop: (i, j) => ((i + j) % 2 ? '#ECE8E0' : '#DEDAD2'),
  cobble: (i, j) => ['#B9A587', '#B1A07F', '#C2AF90'][Math.floor(rnd(i * 13 + j * 7) * 3)],
  stone: (i, j) => ['#BDB7AC', '#B3ADA2', '#C6C0B5'][Math.floor(rnd(i * 11 + j * 5) * 3)],
  grass: (i, j) => ['#7DB45E', '#74AB56', '#86BC66'][Math.floor(rnd(i * 17 + j * 3) * 3)],
  path: (i, j) => ['#D9C9A3', '#D1C09A', '#E0D1AE'][Math.floor(rnd(i * 5 + j * 9) * 3)],
  sand: (i, j) => ((i + j) % 2 ? '#E8D9B0' : '#E0CFA3'),
  terrazzo: (i, j) => ((i + j) % 2 ? '#D3D0C9' : '#CBC8C0'),
  map: (i, j) => ['#9CC07A', '#95BA72', '#A4C783'][Math.floor(rnd(i * 3 + j * 11) * 3)],
};
const WALLS = { cream: '#E9D9BF', sage: '#B9C9AE', blush: '#E8C4B8', sky: '#BFD3E2', ochre: '#E2B96B', plum: '#7A5A78', night: '#2E2540', wood: '#B07A47', green: '#2F4A3E', white: '#F2EFE8', tile: '#DCE7DE', studio: '#ECE8E0' };
const WATER = ['#5C7FA6', '#5679A0', '#6386AD'];

/* ---------- weather & time ---------- */
function cityHour() { try { return +new Intl.DateTimeFormat('en-GB', { hour: 'numeric', hour12: false, timeZone: 'Europe/Berlin' }).format(new Date()) % 24; } catch (e) { return new Date().getHours(); } }
function nightLevel() { const h = cityHour() + new Date().getMinutes() / 60; if (h >= 7.5 && h <= 17) return 0; if (h > 17 && h < 20) return (h - 17) / 3; if (h >= 20 || h < 5.5) return 1; return 1 - (h - 5.5) / 2; }
const drops = Array.from({ length: 90 }, (_, i) => ({ x: rnd(i) * LW, y: rnd(i + 50) * LH, s: .6 + rnd(i + 9) * .8 }));
function drawWeather(t, w, outdoor) {
  if (!w || !outdoor) return;
  const c = w.cond;
  if (c === 'clouds' || c === 'fog' || c === 'rain' || c === 'storm' || c === 'snow') { cx.fillStyle = c === 'fog' ? 'rgba(220,225,230,.35)' : 'rgba(120,130,150,.12)'; cx.fillRect(0, 0, LW, LH); }
  if (c === 'rain' || c === 'storm') { cx.fillStyle = 'rgba(200,215,240,.55)'; for (const d of drops) { const y = (d.y + t * 160 * d.s) % LH, x = (d.x - t * 30 * d.s) % LW; cx.fillRect((x + LW) % LW, y, 1, 4); } }
  if (c === 'storm' && Math.sin(t * 1.7) > .995) { cx.fillStyle = 'rgba(255,255,255,.35)'; cx.fillRect(0, 0, LW, LH); }
  if (c === 'snow') { cx.fillStyle = 'rgba(255,255,255,.9)'; for (const d of drops) { const y = (d.y + t * 22 * d.s) % LH, x = d.x + Math.sin(t + d.y) * 6; cx.fillRect(x, y, 2, 2); } }
}
function drawNight(outdoor) { const n = nightLevel(); if (n <= 0) return; cx.fillStyle = `rgba(16,20,56,${(outdoor ? .3 : .14) * n})`; cx.fillRect(0, 0, LW, LH); }
