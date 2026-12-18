/* ============ "riso comic" look: flat paper colours, ink outlines and grain ============ */
const RISO = ['#F4EEDF', '#231F1C', '#EE8F73', '#F2B9AC', '#E7C870', '#D8CC96', '#A8C08C', '#6E9E63', '#B9DCD6', '#79ACA6', '#A6C3D9', '#5C7DB3', '#3C4F7A', '#B4563F', '#7A4A33', '#C8413A', '#BDB6AC', '#8E877E', '#FFFDF6', '#F3C6A8', '#8F6BA8', '#4E6B4A', '#E2D5BC'];
const INK = 1;
let RLUT = null, RRGB = null, RLUM = null, GRAIN = null, RIDX = null;
function risoInit() {
  RRGB = RISO.map(hexrgb); RLUM = RRGB.map(([r, g, b]) => .3 * r + .59 * g + .11 * b);
  RLUT = new Uint8Array(32768);
  for (let r = 0; r < 32; r++) for (let g = 0; g < 32; g++) for (let b = 0; b < 32; b++) {
    const R0 = r * 8 + 4, G0 = g * 8 + 4, B0 = b * 8 + 4; let best = 0, bd = 1e9;
    for (let k = 0; k < RRGB.length; k++) { if (k === INK && (R0 + G0 + B0) > 160) continue; const [pr, pg, pb] = RRGB[k], dd = (pr - R0) ** 2 * 3 + (pg - G0) ** 2 * 4 + (pb - B0) ** 2 * 2; if (dd < bd) { bd = dd; best = k; } }
    RLUT[(r << 10) | (g << 5) | b] = best;
  }
  
}
function stylize() {
  if (!RLUT) risoInit();
  const W = cv.width, H = cv.height;
  if (!GRAIN || GRAIN.length !== W * H) { GRAIN = new Float32Array(W * H); for (let i = 0; i < GRAIN.length; i++) { const v = rnd(i * 1.37 + 11); GRAIN[i] = v < .02 ? .88 : v < .08 ? .96 : v > .99 ? 1.04 : 1; } RIDX = new Uint8Array(W * H); }
  const img = cx.getImageData(0, 0, W, H), d = img.data, n = W * H, idx = RIDX;
  for (let i = 0, p = 0; i < n; i++, p += 4) idx[i] = RLUT[((d[p] >> 3) << 10) | ((d[p + 1] >> 3) << 5) | (d[p + 2] >> 3)];
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const i = y * W + x; let k = idx[i];
    if (x < W - 1 && y < H - 1) { const a = idx[i + 1], b = idx[i + W], lk = RLUM[k]; if ((a !== k && Math.abs(RLUM[a] - lk) > 70) || (b !== k && Math.abs(RLUM[b] - lk) > 70)) k = INK; }
    const p = i * 4, g = GRAIN[i];
    if (k === INK) { d[p] = d[p] * .45 + 74 * .55; d[p + 1] = d[p + 1] * .45 + 63 * .55; d[p + 2] = d[p + 2] * .45 + 56 * .55; }
    else { const c = RRGB[k]; d[p] = (d[p] * .5 + c[0] * .5) * g; d[p + 1] = (d[p + 1] * .5 + c[1] * .5) * g; d[p + 2] = (d[p + 2] * .5 + c[2] * .5) * g; }
    d[p + 3] = 255;
  }
  cx.putImageData(img, 0, 0);
  cx.setTransform(RS, 0, 0, RS, 0, 0);
  // a hand-drawn panel frame
  cx.strokeStyle = '#5A4E46'; cx.lineWidth = 1.2; cx.beginPath(); cx.moveTo(4, 5); cx.lineTo(LW - 5, 4); cx.lineTo(LW - 4, LH - 5); cx.lineTo(5, LH - 4); cx.closePath(); cx.stroke();
}

let RS = 1;
function applyLook() { RS = look === 'riso' ? 2 : 1; if (cv.width !== LW * RS || cv.height !== LH * RS) { cv.width = LW * RS; cv.height = LH * RS; cx.imageSmoothingEnabled = false; } document.body.classList.toggle('riso', look === 'riso'); }

/* fit the game to the screen: on phones it fills everything between the top line and the menu buttons */
const phoneUI = matchMedia('(max-width: 979px)');
function fitScreen() {
  const scr = document.querySelector('.screen');
  const isPhone = document.documentElement.classList.contains('phone') || phoneUI.matches;
  if (isPhone && scr) {
    const w = scr.clientWidth || 360, h = scr.clientHeight || 480;
    LW = w > 620 ? 420 : 320; LH = Math.round(Math.min(Math.max(LW * h / w, 200), 900));
  } else { LW = 320; LH = 240; }
  document.body.classList.toggle('phone', isPhone);
  const tools = document.querySelector('.tools'); if (tools) document.documentElement.style.setProperty('--toolsH', tools.offsetHeight + 'px');
  applyLook(); if (typeof uiDirty !== 'undefined') uiDirty = true;
}
addEventListener('resize', () => requestAnimationFrame(fitScreen));
phoneUI.addEventListener && phoneUI.addEventListener('change', fitScreen);
addEventListener('load', fitScreen); setTimeout(fitScreen, 50);
