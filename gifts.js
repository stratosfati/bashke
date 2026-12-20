/* gifts.js — every thing on your list gets a little pixel picture, so a letter
   with tea in it shows a cup of tea, and a photo shows the real moment. */
'use strict';
const ART_CACHE = {}, PHOTO_CACHE = {};

function hashCol(s, pal) { let h = 0; for (const c of String(s)) h = (h * 31 + c.charCodeAt(0)) | 0; return pal[Math.abs(h) % pal.length]; }

/* which picture a thing gets, from its name and kind */
function artKind(t) {
  const n = String(t.name || '').toLowerCase(), c = t.cat;
  const has = (...w) => w.some(x => n.includes(x));
  if (t.photo || has('photo of us')) return 'photo';
  if (has('photo of a duck')) return 'duckphoto';
  if (c === 'quote') return 'quote';
  if (c === 'book' || has('a book stamped')) return 'book';
  if (has('flash drawing', 'tattoo')) return 'flash';
  if (has('mint tea')) return 'tea_mint';
  if (has('mountain tea', 'çaj mali')) return 'tea_mountain';
  if (has('tea')) return 'tea';
  if (has('hot chocolate')) return 'cocoa';
  if (has('milky coffee', 'café crème', 'macchiato')) return 'latte';
  if (has('coffee')) return 'coffee';
  if (has('juice', 'citron')) return 'juice';
  if (has('croissant')) return 'croissant';
  if (has('pain au chocolat')) return 'painchoc';
  if (has('crêpe', 'crepe')) return 'crepe';
  if (has('brezel', 'pretzel')) return 'pretzel';
  if (has('baklava')) return 'baklava';
  if (has('fig')) return 'fig';
  if (has('apple')) return 'apples';
  if (has('plum')) return 'plums';
  if (has('honey')) return 'honey';
  if (has('tulip')) return 'tulips';
  if (has('byrek', 'flija', 'tarte', 'cake', 'pie')) return 'slice';
  if (has('chestnut')) return 'chestnuts';
  if (has('postcard')) return 'postcard';
  if (has('feather')) return 'feather';
  if (has('monstera', 'leaf')) return 'leaf';
  if (has('pine cone')) return 'pinecone';
  if (has('shell')) return 'shell';
  if (has('bookmark')) return 'bookmark';
  if (has('library card', 'ticket')) return 'card';
  if (has('key')) return 'key';
  if (has('autobiography', 'page')) return 'page';
  if (has('cooked together') || c === 'made') return 'dish';
  if (c === 'food') return 'dish';
  return 'parcel';
}

/* draws on a 32×32 grid */
function drawArt(kind, t) {
  const cv = document.createElement('canvas'); cv.width = 32; cv.height = 32; const g = cv.getContext('2d');
  const R = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
  const cupMatch = typeof CUPS !== 'undefined' && CUPS.find(c => String(t.name || '').toLowerCase().includes(c[1].toLowerCase()));
  const cup = (liq, mug = '#F4EEE4', rim = '#D9CFC0') => {
    if (cupMatch) { mug = cupMatch[2]; rim = cupMatch[3]; }
    R(8, 14, 14, 12, mug); R(9, 25, 12, 2, rim); R(22, 16, 4, 2, mug); R(24, 17, 2, 5, mug); R(22, 21, 4, 2, mug);
    R(9, 14, 12, 3, liq); R(9, 14, 12, 1, 'rgba(255,255,255,.25)'); if (cupMatch && cupMatch[0] === 'delft') { R(11, 19, 2, 2, rim); R(16, 20, 2, 2, rim); R(13, 23, 3, 1, rim); } if (cupMatch && cupMatch[0] === 'polka') { R(10, 19, 2, 2, rim); R(15, 21, 2, 2, rim); R(18, 18, 2, 2, rim); } if (cupMatch && cupMatch[0] === 'speckled') { for (const [x, y] of [[10, 19], [14, 22], [18, 20], [12, 24], [19, 24]]) R(x, y, 1, 1, rim); } R(5, 27, 20, 2, '#E3D8C8'); R(6, 29, 18, 1, '#CDBFAB');
  };
  const steam = () => { R(11, 6, 1, 3, '#C9C2BA'); R(12, 9, 1, 2, '#C9C2BA'); R(16, 4, 1, 3, '#C9C2BA'); R(17, 7, 1, 3, '#C9C2BA'); R(16, 10, 1, 2, '#C9C2BA'); };
  const plate = () => { R(3, 23, 26, 4, '#F1ECE4'); R(5, 27, 22, 1, '#D4CABB'); R(3, 23, 26, 1, '#FFFFFF'); };
  switch (kind) {
    case 'tea': cup('#8A4520'); steam(); R(20, 9, 1, 6, '#D8D0C4'); R(19, 7, 3, 3, '#E8C35A'); break;
    case 'tea_mint': cup('#8FAF5A'); steam(); R(13, 12, 3, 2, '#4E8A3A'); R(16, 11, 2, 2, '#62A048'); break;
    case 'tea_mountain': cup('#C99A2E', '#F7F2E8'); steam(); R(17, 11, 1, 4, '#6E8A3A'); R(16, 10, 3, 1, '#E8D36A'); break;
    case 'cocoa': cup('#5B3322', '#C24B4B', '#9C3838'); steam(); R(12, 13, 3, 2, '#FFFFFF'); R(16, 12, 3, 2, '#FFE8F0'); break;
    case 'latte': cup('#C8956A'); steam(); R(13, 15, 4, 1, '#F7E9D8'); R(14, 14, 2, 1, '#F7E9D8'); break;
    case 'coffee': cup('#3B2214'); steam(); break;
    case 'juice': R(10, 8, 12, 19, 'rgba(220,235,245,.9)'); R(11, 11, 10, 15, '#F5A623'); R(11, 11, 10, 2, '#FFC55A'); R(18, 4, 2, 9, '#E2574C'); R(8, 7, 7, 4, '#F7D84A'); R(9, 8, 5, 2, '#FBE98A'); R(8, 27, 16, 2, '#CDBFAB'); break;
    case 'croissant': plate(); R(6, 17, 20, 6, '#D9913A'); R(8, 15, 16, 3, '#E7A64C'); R(4, 19, 4, 4, '#C27B2C'); R(24, 19, 4, 4, '#C27B2C'); R(11, 15, 1, 7, '#B06A22'); R(16, 15, 1, 7, '#B06A22'); R(21, 15, 1, 7, '#B06A22'); R(9, 16, 14, 1, '#F2C27A'); break;
    case 'painchoc': plate(); R(7, 15, 18, 8, '#DDA04A'); R(7, 15, 18, 2, '#EDBB6C'); R(9, 18, 14, 2, '#4A2816'); R(7, 22, 18, 1, '#B97C30'); break;
    case 'crepe': plate(); R(5, 17, 22, 6, '#EFCB7A'); R(7, 16, 18, 2, '#F6DB98'); R(8, 19, 3, 2, '#D9A64F'); R(17, 18, 3, 2, '#D9A64F'); R(20, 14, 5, 3, '#F5E34A'); R(21, 15, 3, 1, '#FFF59A'); R(10, 16, 1, 1, '#FFF'); R(14, 17, 1, 1, '#FFF'); break;
    case 'pretzel': g.strokeStyle = '#9A5A22'; g.lineWidth = 3; g.beginPath(); g.arc(11, 15, 6, 0, 7); g.stroke(); g.beginPath(); g.arc(21, 15, 6, 0, 7); g.stroke(); g.beginPath(); g.moveTo(8, 26); g.lineTo(21, 15); g.moveTo(24, 26); g.lineTo(11, 15); g.stroke(); for (const [x, y] of [[8, 11], [14, 18], [21, 10], [24, 17], [16, 23]]) R(x, y, 1, 1, '#FFF'); break;
    case 'baklava': plate(); for (let i = 0; i < 3; i++) { const x = 5 + i * 8; R(x, 15, 7, 8, '#E3A94A'); R(x, 15, 7, 2, '#F1C46E'); R(x, 19, 7, 1, '#B7792A'); R(x + 3, 14, 2, 1, '#6E9A3A'); } break;
    case 'slice': plate(); g.fillStyle = '#E6B25A'; g.beginPath(); g.moveTo(5, 22); g.lineTo(27, 22); g.lineTo(27, 14); g.closePath(); g.fill(); R(5, 21, 22, 2, '#C98B36'); for (let x = 9; x < 27; x += 4) R(x, 18, 2, 1, '#F7D998'); break;
    case 'fig': R(9, 10, 14, 15, '#6B3A5A'); R(11, 8, 10, 4, '#7E4A6C'); R(14, 5, 4, 4, '#6B8A3A'); R(15, 3, 2, 3, '#4E6A2A'); R(12, 13, 3, 3, '#8A5A7A'); R(9, 24, 14, 1, '#4E2A42'); break;
    case 'apples': for (const [x, c] of [[4, '#D8402E'], [16, '#C9382A']]) { R(x, 14, 12, 11, c); R(x + 1, 13, 10, 2, c); R(x + 2, 15, 3, 3, 'rgba(255,255,255,.35)'); R(x + 5, 10, 2, 4, '#6A4A2A'); R(x + 7, 10, 3, 2, '#5E9A3A'); } R(3, 25, 26, 2, '#CDBFAB'); break;
    case 'plums': for (const [x, y] of [[5, 15], [15, 13], [11, 20]]) { R(x, y, 10, 9, '#5A3A7A'); R(x + 2, y + 2, 2, 2, '#8A6AAA'); R(x + 4, y - 2, 1, 3, '#5A4A2A'); } break;
    case 'honey': R(9, 10, 14, 17, '#E8A21C'); R(9, 10, 14, 2, '#F6C24A'); R(8, 6, 16, 5, '#C9A26A'); R(8, 6, 16, 1, '#E3C08A'); R(11, 15, 10, 6, '#F7EFD8'); R(13, 17, 6, 2, '#C98A14'); R(11, 12, 2, 12, 'rgba(255,255,255,.3)'); break;
    case 'tulips': for (const [x, c] of [[8, '#E2475A'], [14, '#F07A2E'], [20, '#E85B9A']]) { R(x + 1, 11, 1, 13, '#4E8A3A'); R(x - 1, 6, 5, 6, c); R(x - 1, 5, 1, 2, c); R(x + 1, 5, 1, 2, c); R(x + 3, 5, 1, 2, c); } R(4, 16, 4, 2, '#5E9A3A'); R(22, 18, 4, 2, '#5E9A3A'); R(9, 22, 14, 7, '#F2E6C8'); R(9, 22, 14, 1, '#FFF7E0'); R(14, 24, 4, 2, '#E2475A'); break;
    case 'chestnuts': g.fillStyle = '#E9DDC4'; g.beginPath(); g.moveTo(5, 8); g.lineTo(27, 8); g.lineTo(16, 30); g.closePath(); g.fill(); R(5, 8, 22, 2, '#CDBB98'); for (const [x, y] of [[9, 4], [14, 3], [19, 5], [12, 7], [17, 7]]) { R(x, y, 5, 4, '#7A3E1E'); R(x + 1, y, 2, 1, '#A95E32'); } R(13, 14, 6, 2, '#C94A3A'); break;
    case 'book': { const col = hashCol(t.name, ['#C2546A', '#3E6FA8', '#4E8A5A', '#E3A44A', '#6E4AA8', '#8A3A2A', '#2E7A7A']); R(7, 4, 18, 24, col); R(7, 4, 3, 24, 'rgba(0,0,0,.25)'); R(24, 5, 2, 23, '#F4EEE4'); R(12, 9, 10, 2, 'rgba(255,255,255,.75)'); R(12, 13, 8, 1, 'rgba(255,255,255,.5)'); R(13, 19, 6, 5, 'rgba(255,255,255,.2)'); R(7, 27, 19, 2, 'rgba(0,0,0,.2)'); break; }
    case 'quote': R(5, 6, 22, 21, '#FBF6EA'); R(5, 26, 22, 2, '#DCCFB8'); R(8, 8, 2, 3, '#C2546A'); R(11, 8, 2, 3, '#C2546A'); for (let y = 13; y < 24; y += 3) R(8, y, y === 22 ? 10 : 16, 1, '#8A8076'); break;
    case 'flash': R(5, 4, 22, 25, '#FBF6EA'); R(5, 28, 22, 1, '#DCCFB8'); g.strokeStyle = '#1E1E22'; g.lineWidth = 1; g.beginPath(); g.moveTo(16, 8); g.bezierCurveTo(25, 10, 25, 20, 16, 25); g.bezierCurveTo(7, 20, 7, 10, 16, 8); g.stroke(); R(14, 13, 4, 4, '#C2546A'); R(15, 18, 2, 4, '#1E1E22'); for (let i = 0; i < 6; i++) R(10 + i * 2, 24 + (i % 2), 1, 1, '#1E1E22'); break;
    case 'postcard': R(3, 8, 26, 17, '#FBF6EA'); R(5, 10, 12, 13, '#7FB2D8'); R(5, 18, 12, 5, '#4E7FA8'); R(9, 13, 4, 5, '#8A8076'); R(10, 11, 2, 2, '#8A8076'); R(22, 10, 5, 6, '#C2546A'); R(19, 18, 8, 1, '#8A8076'); R(19, 21, 8, 1, '#8A8076'); R(3, 25, 26, 1, '#DCCFB8'); break;
    case 'feather': g.strokeStyle = '#8A8F9A'; g.lineWidth = 1; g.beginPath(); g.moveTo(8, 27); g.lineTo(24, 5); g.stroke(); for (let i = 0; i < 9; i++) { R(10 + i * 1.7, 18 - i * 2.2, 4, 2, i % 2 ? '#B8BDC6' : '#A2A8B4'); R(16 + i * 1.7, 22 - i * 2.2, 3, 2, '#C9CDD4'); } break;
    case 'leaf': R(15, 20, 2, 9, '#3E6A2A'); g.fillStyle = '#3E8A3A'; g.beginPath(); g.ellipse(16, 13, 12, 9, 0, 0, 7); g.fill(); g.fillStyle = '#FBF6EA'; for (const [x, y] of [[8, 9], [8, 15], [22, 10], [23, 16], [13, 7]]) g.fillRect(x, y, 3, 2); R(15, 6, 2, 14, '#2E6A2A'); break;
    case 'pinecone': for (let r = 0; r < 6; r++) for (let i = 0; i < 4 - Math.abs(r - 2) / 2; i++) R(10 + i * 3 + Math.abs(r - 2), 7 + r * 3.5, 3, 3, (r + i) % 2 ? '#8A5A2E' : '#6E4422'); R(15, 3, 2, 4, '#5E4A2A'); break;
    case 'shell': g.fillStyle = '#F3C7B2'; g.beginPath(); g.moveTo(16, 26); g.lineTo(4, 12); g.quadraticCurveTo(16, 0, 28, 12); g.closePath(); g.fill(); g.strokeStyle = '#D9957A'; for (const x of [8, 12, 16, 20, 24]) { g.beginPath(); g.moveTo(16, 26); g.lineTo(x, 8); g.stroke(); } R(13, 25, 6, 3, '#E9A88E'); break;
    case 'bookmark': R(11, 3, 10, 26, '#F4EEE4'); R(11, 3, 10, 1, '#DCCFB8'); R(15, 10, 2, 12, '#6E9A3A'); R(13, 8, 6, 4, '#C996D8'); R(14, 7, 4, 1, '#E3B4EE'); R(12, 15, 3, 2, '#8FB25A'); R(17, 18, 3, 2, '#8FB25A'); R(15, 28, 2, 3, '#C2546A'); break;
    case 'card': R(4, 8, 24, 16, '#E8D8B4'); R(4, 8, 24, 4, '#8A3A2A'); R(7, 15, 6, 6, '#C9B48A'); R(15, 15, 10, 1, '#6E6458'); R(15, 18, 8, 1, '#6E6458'); R(15, 21, 9, 1, '#6E6458'); R(4, 24, 24, 1, '#B8A47A'); break;
    case 'key': R(6, 9, 9, 9, '#D9A62E'); R(8, 11, 5, 5, 'rgba(0,0,0,0)'); g.clearRect(8, 11, 5, 5); R(15, 12, 13, 3, '#D9A62E'); R(22, 15, 2, 4, '#D9A62E'); R(26, 15, 2, 3, '#D9A62E'); R(7, 9, 2, 1, '#F3CF6A'); g.fillStyle = '#E2475A'; g.fillRect(4, 22, 3, 3); g.fillRect(8, 22, 3, 3); g.fillRect(5, 25, 5, 2); g.fillRect(6, 27, 3, 1); break;
    case 'page': R(7, 3, 18, 26, '#FBF6EA'); R(7, 28, 18, 1, '#DCCFB8'); R(10, 6, 12, 2, '#3A3330'); for (let y = 11; y < 27; y += 3) R(10, y, y > 24 ? 7 : 12, 1, '#8A8076'); break;
    case 'duckphoto': R(4, 4, 24, 25, '#FFFFFF'); R(6, 6, 20, 16, '#9EC4D8'); R(6, 17, 20, 5, '#6E9AB8'); R(12, 12, 8, 6, 'rgba(200,190,140,.8)'); R(18, 10, 4, 4, 'rgba(70,110,70,.8)'); R(22, 12, 2, 1, 'rgba(230,150,40,.8)'); R(4, 28, 24, 1, '#DDD'); break;
    case 'photo': R(4, 3, 24, 27, '#FFFFFF'); R(6, 5, 20, 17, '#F0C8B8'); R(6, 16, 20, 6, '#C99A6A'); R(10, 10, 4, 4, '#4F2C1E'); R(10, 14, 4, 6, '#2C4A8A'); R(17, 9, 5, 5, '#71402B'); R(18, 14, 4, 6, '#EDE3CF'); R(18, 14, 4, 1, '#C9382A'); R(15, 9, 2, 2, '#E2475A'); R(4, 29, 24, 1, '#DDD'); break;
    case 'dish': plate(); R(7, 17, 18, 6, '#E0A040'); R(9, 16, 14, 2, '#ECB65A'); R(11, 18, 3, 2, '#5E9A3A'); R(17, 19, 3, 2, '#C94A3A'); R(14, 17, 2, 2, '#F6E08A'); steam(); break;
    default: R(6, 10, 20, 16, '#C9A26A'); R(6, 10, 20, 3, '#B08A52'); R(15, 10, 2, 16, '#C2546A'); R(6, 17, 20, 2, '#C2546A'); R(12, 6, 4, 4, '#E2475A'); R(16, 6, 4, 4, '#E2475A');
  }
  return cv.toDataURL();
}

function thingArt(t) {
  const kind = artKind(t), key = kind + '|' + (kind === 'book' || kind.startsWith('tea') || ['cocoa', 'latte', 'coffee'].includes(kind) ? t.name : '');
  return ART_CACHE[key] || (ART_CACHE[key] = drawArt(kind, t));
}
/* <img> for a thing; real photos load afterwards */
function thingImg(t, size = 'sm') {
  const ph = t.photo ? ` data-photo="${esc(t.photo)}"` : '';
  return `<img class="gpic ${size}${t.photo ? ' real' : ''}" src="${PHOTO_CACHE[t.photo] || thingArt(t)}" alt=""${ph}>`;
}
async function loadPhotos(root = document) {
  for (const im of root.querySelectorAll('img[data-photo]')) {
    const id = im.dataset.photo; if (PHOTO_CACHE[id]) { im.src = PHOTO_CACHE[id]; continue; }
    try { let v = null; if (db) { const s = await db.doc('photos/' + id).get(); v = s.exists ? s.data() : null; } else v = lsGet('b4_photo_' + id, null); if (v && v.data) { PHOTO_CACHE[id] = v.data; im.src = v.data; } } catch (e) {}
  }
}

/* take a real photo of the game screen at that moment */
async function takePhoto() {
  const src = $('cv'); if (!src) return null;
  try {
    /* frame the two of you, like a real photo */
    const p = typeof partner === 'function' ? partner() : null, a = iso(me.x, me.y), q = p && sameScene(p) ? iso(p.x, p.y) : a;
    const k = src.width / LW * cam.z, cx = (a[0] + q[0]) / 2 * k, cy = ((a[1] + q[1]) / 2 - 22) * k;
    let sw = Math.max(130, Math.abs(a[0] - q[0]) + 90) * k, sh = sw * .82;
    sw = Math.min(sw, src.width); sh = Math.min(sh, src.height);
    const sx = Math.max(0, Math.min(src.width - sw, cx - sw / 2)), sy = Math.max(0, Math.min(src.height - sh, cy - sh / 2));
    const w = 240, h = Math.round(w * sh / sw), c = document.createElement('canvas'); c.width = w; c.height = h;
    const g = c.getContext('2d'); g.imageSmoothingEnabled = false; g.drawImage(src, sx, sy, sw, sh, 0, 0, w, h);
    const data = c.toDataURL('image/jpeg', .82), id = 'p' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
    PHOTO_CACHE[id] = data;
    if (db) await db.doc('photos/' + id).set({ data, from: me.who, at: Date.now() }); else lsSet('b4_photo_' + id, { data });
    return id;
  } catch (e) { return null; }
}

/* the big view when you tap a thing */
function showGift(t) {
  let ov = $('giftView'); if (!ov) { ov = document.createElement('div'); ov.id = 'giftView'; document.body.appendChild(ov); ov.addEventListener('click', () => { ov.hidden = true; }); }
  ov.innerHTML = `<div class="giftcard">${thingImg(t, 'big')}<p class="gname">${esc(t.name)}</p>${t.where ? `<p class="small muted">${esc(t.where)}</p>` : ''}<p class="small muted">Tap anywhere to close</p></div>`;
  ov.hidden = false; loadPhotos(ov);
}
document.addEventListener('click', e => {
  const b = e.target.closest('[data-gift]'); if (!b) return;
  const [src, a, i] = b.dataset.gift.split('|');
  let t = null;
  if (src === 'thing') t = things.find(x => x.id === a);
  else if (src === 'mail') { const m = mail.find(x => x.id === a); t = m && m.items && m.items[+i]; if (t && m) t = { ...t, where: 'From ' + NAME[m.from] }; }
  if (t) { e.stopPropagation(); showGift(t); }
}, true);
