/* ============ Pyjamas ============
   Made from your own sprites: the clothes are recoloured into pyjamas, everything else (hair, face, glasses) stays you.
   Rinea: soft blue striped pyjamas. Jeta: pink polka-dot pyjamas. Both in cosy slippers, no bag, no scarf. */
const PJ_MAP = {
  une: { from: 18, stripes: '#EEF3FD', pattern: (x, y) => y % 3 === 0,
    cols: { '3D58B0': '#B9CCF2', '2C4596': '#9DB4E8', '2B3C82': '#86A0DA', '213577': '#86A0DA', '1E2C66': '#6F88C6', '93582B': '#9DB4E8', 'C49559': '#9DB4E8', '6E401E': '#86A0DA', '8E6638': '#86A0DA', '2F4470': '#9DB4E8', '243657': '#86A0DA', '2A1E1A': '#D9CCEE' } },
  ajo: { from: 20, stripes: '#FFF2F6', pattern: (x, y) => (x + y * 2) % 5 === 0 && y % 2 === 0,
    cols: { 'EEE6D4': '#F4B6C9', 'F7F7F4': '#F9CBD8', 'D2C7AF': '#E29AB2', 'BDB29F': '#D58AA3', 'C51F2F': '#F4B6C9', '951523': '#E29AB2', '2F4470': '#F4B6C9', '243657': '#E29AB2', '2A1E1A': '#FFFFFF' } },
};
function makePyjamas() {
  for (const who of ['une', 'ajo']) {
    if (!IM[who]) continue; const M = PJ_MAP[who]; IM[who + '_pj'] = {};
    for (const fr in IM[who]) {
      const src = IM[who][fr], c = document.createElement('canvas'); c.width = 32; c.height = 50; const g = c.getContext('2d');
      const go = () => {
        g.clearRect(0, 0, 32, 50); g.drawImage(src, 0, 0); const d = g.getImageData(0, 0, 32, 50), p = d.data;
        for (let y = M.from; y < 50; y++) for (let x = 0; x < 32; x++) {
          const i = (y * 32 + x) * 4; if (!p[i + 3]) continue;
          const hex = ((1 << 24) | (p[i] << 16) | (p[i + 1] << 8) | p[i + 2]).toString(16).slice(1).toUpperCase(), to = M.cols[hex]; if (!to) continue;
          const isShoe = hex === '2A1E1A', col = !isShoe && M.pattern(x, y) ? M.stripes : to;
          p[i] = parseInt(col.slice(1, 3), 16); p[i + 1] = parseInt(col.slice(3, 5), 16); p[i + 2] = parseInt(col.slice(5, 7), 16);
        }
        g.putImageData(d, 0, 0); const im = new Image(); im.src = c.toDataURL(); IM[who + '_pj'][fr] = im;
      };
      if (src.complete) go(); else src.addEventListener('load', go, { once: true });
    }
  }
}
makePyjamas();

/* wearing them: your own choice, saved on this phone and shared with the other one */
me.pj = !!store.pj;
const skinOf = c => (c && c.pj && IM[c.who + '_pj'] ? c.who + '_pj' : c.who);
function togglePyjamas() {
  me.pj = !me.pj; if (botOn && !remote) bot.pj = me.pj; // the practice partner changes with you
  try { store.pj = me.pj; save(); } catch (e) {}
  pres(); uiDirty = true;
  toast(me.pj ? '🌙 Pyjamas on. Cosy.' : '👕 Dressed again.');
  if (drawer === 'do') RENDER.do();
}
PANEL_ACTS.pj = togglePyjamas;
