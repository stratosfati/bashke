/* ============ Chat between the two of you ============
   Messages live privately in your world (Firebase, under your secret key).
   A new message also appears as a speech bubble over the one who wrote it. */
let msgs = [], msgSeenAt = 0, sayNow = {}; // sayNow: { une|ajo: {text, until} }
try { msgSeenAt = +localStorage.getItem('bashke_msgseen') || 0; } catch (e) {}
const msgUnread = () => me.who ? msgs.filter(m => m.from !== me.who && m.at > msgSeenAt).length : 0;
function markMsgsRead() { const last = msgs.length ? msgs[msgs.length - 1].at : 0; if (last > msgSeenAt) { msgSeenAt = last; try { localStorage.setItem('bashke_msgseen', String(last)); } catch (e) {} } updMsgBadge(); }
function updMsgBadge() { const b = $('msgBadge'); if (!b) return; const n = msgUnread(); b.textContent = n > 9 ? '9+' : n ? String(n) : ''; b.hidden = !n; }
function showSay(m) { sayNow[m.from] = { text: m.text.length > 60 ? m.text.slice(0, 58) + '…' : m.text, until: performance.now() / 1000 + Math.min(9, 3.5 + m.text.length / 12) }; }
let msgFirst = true;
function gotMsgs(list) {
  const before = new Set(msgs.map(m => m.id)); msgs = list.slice(-400);
  if (!msgFirst) for (const m of msgs) if (!before.has(m.id)) {
    showSay(m);
    if (m.from !== me.who && drawer !== 'msgs') toast((NAME[m.from] || '') + ': ' + (m.text.length > 70 ? m.text.slice(0, 68) + '…' : m.text));
  }
  msgFirst = false;
  if (drawer === 'msgs') { fillMsgs(); markMsgsRead(); } else updMsgBadge();
}
async function sendMsg(text, extra) {
  text = String(text || '').trim().slice(0, 600); if (!text || !me.who) return;
  const m = { ...(extra || {}), from: me.who, text, at: Date.now() };
  if (db) { try { await db.collection('chat').add(m); } catch (e) { toast('The message didn\u2019t send. Check your internet and try again.'); return false; } }
  else { const arr = lsGet('b4_chat', []); arr.push({ ...m, id: 'l' + m.at }); lsSet('b4_chat', arr); gotMsgs(arr); }
  return true;
}
const dayLabel = t => { const d = new Date(t), now = new Date(); const y = new Date(now); y.setDate(now.getDate() - 1); if (d.toDateString() === now.toDateString()) return 'Today'; if (d.toDateString() === y.toDateString()) return 'Yesterday'; return d.toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'long' }); };
const hhmm = t => new Date(t).toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' });
RENDER.msgs = () => {
  head('Chat', 'Only the two of you can read this.');
  body(`<div class="msglog" id="msgLog" aria-live="polite"></div>
  <div class="row talkrow"><button class="btn go" id="callStart" type="button">📞 Call ${esc(otherName())}</button><button class="btn" id="recStart" type="button">🎙️ Voice note</button></div>
  <form class="msgform" id="msgForm"><textarea id="msgIn" rows="1" maxlength="600" placeholder="Write to ${esc(otherName())}…" aria-label="Your message" enterkeyhint="send"></textarea><button class="btn love" aria-label="Send">Send</button></form>`);
  fillMsgs(); markMsgsRead();
  const f = $('msgForm'), inp = $('msgIn');
  const grow = () => { inp.style.height = 'auto'; inp.style.height = Math.min(inp.scrollHeight, 140) + 'px'; };
  inp.addEventListener('input', grow);
  inp.addEventListener('keydown', e => { if (e.key === 'Enter' && !e.shiftKey && !('ontouchstart' in window)) { e.preventDefault(); f.requestSubmit(); } });
  f.addEventListener('submit', async e => { e.preventDefault(); const v = inp.value; if (!v.trim()) return; inp.value = ''; grow(); const ok = await sendMsg(v); if (ok === false) inp.value = v; inp.focus(); });
};
function fillMsgs() {
  const log = $('msgLog'); if (!log) return;
  if (!msgs.length) { log.innerHTML = `<p class="muted msgempty">No messages yet. Say hi to ${esc(otherName())} 💌</p>`; return; }
  let h = '', lastDay = '';
  for (const m of msgs.slice(-200)) {
    const d = dayLabel(m.at); if (d !== lastDay) { h += `<p class="msgday">${esc(d)}</p>`; lastDay = d; }
    const inner = m.voice ? `<button class="voicebtn" data-voice="${esc(m.voice)}" aria-label="Play voice note"><span>▶</span><i aria-hidden="true">∿∿∿∿∿∿∿∿</i><b>${typeof mmss === 'function' ? mmss(m.dur || 0) : ''}</b></button>` : `<p>${esc(m.text)}</p>`;
    h += `<div class="msg2 ${m.from === me.who ? 'mine' : 'theirs'} ${m.call ? 'callnote' : ''}">${inner}<small>${m.from === me.who ? '' : esc(NAME[m.from] || '') + ' · '}${hhmm(m.at)}</small></div>`;
  }
  log.innerHTML = h;
  requestAnimationFrame(() => { const s = $('drawer'); log.lastElementChild && log.lastElementChild.scrollIntoView({ block: 'end' }); if (s) s.scrollTop = s.scrollHeight; });
}

/* without a shared world, messages stay on this phone */
setTimeout(() => { if (!db) { const arr = lsGet('b4_chat', []); msgFirst = true; gotMsgs(arr); } updMsgBadge(); }, 300);

if (typeof EARLY !== 'undefined' && EARLY.chat) { gotMsgs(EARLY.chat); delete EARLY.chat; }
