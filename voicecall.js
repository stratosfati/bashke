/* ============ Voice notes and calls between the two of you ============
   Voice notes: recorded on the phone, saved privately in your world, played in the chat.
   Calls: go straight from one phone to the other (WebRTC). The database is only used to "ring" and to say hello
   between the two phones; the sound itself never goes through it, and it is encrypted on the way. */

/* ---------- voice notes ---------- */
const VOICE_MAX = 90; // seconds
let rec = null;
function pickMime() { for (const m of ['audio/webm;codecs=opus', 'audio/mp4', 'audio/webm', 'audio/ogg;codecs=opus']) if (window.MediaRecorder && MediaRecorder.isTypeSupported && MediaRecorder.isTypeSupported(m)) return m; return ''; }
const mmss = s => Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0');
async function startVoiceNote() {
  if (rec) return;
  if (!navigator.mediaDevices || !window.MediaRecorder) { toast('This phone can\u2019t record here. Try updating the browser.'); return; }
  let stream; try { stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } }); } catch (e) { toast('🎙️ The game needs your microphone for voice notes. Allow it when the phone asks.'); return; }
  const mime = pickMime(), chunks = [];
  const mr = new MediaRecorder(stream, mime ? { mimeType: mime, audioBitsPerSecond: 32000 } : undefined);
  rec = { mr, stream, chunks, t0: Date.now(), cancelled: false, timer: null };
  mr.ondataavailable = e => { if (e.data && e.data.size) chunks.push(e.data); };
  mr.onstop = () => finishVoiceNote();
  mr.start(250);
  rec.timer = setInterval(() => { const s = (Date.now() - rec.t0) / 1000; const el = $('recTime'); if (el) el.textContent = mmss(s) + ' / ' + mmss(VOICE_MAX); if (s >= VOICE_MAX) stopVoiceNote(false); }, 250);
  showRecBar();
}
function stopVoiceNote(cancel) { if (!rec) return; rec.cancelled = !!cancel; clearInterval(rec.timer); try { rec.mr.state !== 'inactive' && rec.mr.stop(); } catch (e) { finishVoiceNote(); } }
async function finishVoiceNote() {
  const r = rec; rec = null; if (!r) return; r.stream.getTracks().forEach(t => t.stop()); hideRecBar();
  const dur = Math.max(1, Math.round((Date.now() - r.t0) / 1000));
  if (r.cancelled) { toast('Voice note thrown away.'); return; }
  if (dur < 1 || !r.chunks.length) { toast('That was too short to send.'); return; }
  const blob = new Blob(r.chunks, { type: r.mr.mimeType || 'audio/webm' });
  const data = await new Promise(res => { const fr = new FileReader(); fr.onload = () => res(fr.result); fr.readAsDataURL(blob); });
  const id = 'v' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5);
  try {
    if (db) await db.doc('voice/' + id).set({ data, mime: blob.type, dur, from: me.who, at: Date.now() });
    else lsSet('b4_voice_' + id, { data, mime: blob.type, dur });
  } catch (e) { toast('The voice note didn\u2019t send. Check your internet and try again.'); return; }
  await sendMsg('🎙️ Voice note · ' + mmss(dur), { voice: id, dur });
  toast('🎙️ Voice note sent to ' + otherName() + '.');
}
function showRecBar() {
  let b = $('recBar'); if (!b) { b = document.createElement('div'); b.id = 'recBar'; b.className = 'recbar'; document.body.append(b); }
  b.innerHTML = `<span class="recdot" aria-hidden="true"></span><b>Recording</b><span id="recTime">0:00 / ${mmss(VOICE_MAX)}</span><button class="btn" id="recCancel">Throw away</button><button class="btn love" id="recSend">Send</button>`;
  b.hidden = false; $('recCancel').onclick = () => stopVoiceNote(true); $('recSend').onclick = () => stopVoiceNote(false);
}
function hideRecBar() { const b = $('recBar'); if (b) b.hidden = true; }

/* playing a voice note in the chat */
const voiceCache = {}; let voicePlaying = null;
async function playVoice(id, btn) {
  if (voicePlaying && voicePlaying.id === id) { voicePlaying.a.pause(); voicePlaying = null; btn.classList.remove('on'); btn.firstChild.textContent = '▶'; return; }
  if (voicePlaying) { voicePlaying.a.pause(); const ob = document.querySelector(`[data-voice="${voicePlaying.id}"]`); if (ob) { ob.classList.remove('on'); ob.firstChild.textContent = '▶'; } voicePlaying = null; }
  btn.firstChild.textContent = '…';
  let v = voiceCache[id];
  if (!v) { try { if (db) { const s = await db.doc('voice/' + id).get(); v = s.exists ? s.data() : null; } else v = lsGet('b4_voice_' + id, null); } catch (e) { v = null; } }
  if (!v || !v.data) { btn.firstChild.textContent = '▶'; toast('This voice note couldn\u2019t be loaded.'); return; }
  voiceCache[id] = v;
  const a = new Audio(v.data); voicePlaying = { id, a }; btn.classList.add('on'); btn.firstChild.textContent = '❚❚';
  a.onended = () => { btn.classList.remove('on'); btn.firstChild.textContent = '▶'; if (voicePlaying && voicePlaying.id === id) voicePlaying = null; };
  a.play().catch(() => { btn.firstChild.textContent = '▶'; toast('This phone couldn\u2019t play the voice note. Try updating the browser.'); voicePlaying = null; });
}
$('dBody').addEventListener('click', e => {
  const v = e.target.closest('[data-voice]'); if (v) { playVoice(v.dataset.voice, v); return; }
  if (e.target.closest('#recStart')) startVoiceNote();
  if (e.target.closest('#callStart')) startCall();
});

/* ---------- calls ---------- */
const RTC_CFG = { iceServers: [{ urls: ['stun:stun.l.google.com:19302', 'stun:stun1.l.google.com:19302'] }, { urls: ['turn:openrelay.metered.ca:80', 'turn:openrelay.metered.ca:443', 'turn:openrelay.metered.ca:443?transport=tcp'], username: 'openrelayproject', credential: 'openrelayproject' }] };
let call = null; // { id, role: 'caller'|'callee', pc, stream, state, t0 }
let callDoc = null, callRingTimer = null, ringAudio = null;
const callRef = () => db && db.doc('call/now');
const gather = pc => new Promise(res => { if (pc.iceGatheringState === 'complete') return res(); const t = setTimeout(res, 3500); pc.addEventListener('icegatheringstatechange', () => { if (pc.iceGatheringState === 'complete') { clearTimeout(t); res(); } }); });
function newPC() {
  const pc = new RTCPeerConnection(RTC_CFG);
  pc.ontrack = e => { let a = $('callAudio'); if (!a) { a = document.createElement('audio'); a.id = 'callAudio'; a.autoplay = true; a.playsInline = true; document.body.append(a); } a.srcObject = e.streams[0]; a.play().catch(() => {}); };
  pc.onconnectionstatechange = () => { if (!call) return; if (pc.connectionState === 'connected') { if (call.state !== 'live') { call.state = 'live'; call.t0 = Date.now(); stopRing(); showCallBar(); } } else if (pc.connectionState === 'failed') { toast('📞 The call couldn\u2019t connect on this network. Try Wi-Fi, or leave a voice note.'); endCall(true); } };
  return pc;
}
async function getMic() { try { return await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } }); } catch (e) { toast('📞 The game needs your microphone for calls. Allow it when the phone asks.'); return null; } }
async function startCall() {
  if (!db) { toast('Calls need your shared world (your private link).'); return; }
  if (call) { toast('You\u2019re already in a call.'); return; }
  if (!window.RTCPeerConnection) { toast('This phone can\u2019t make calls here. Try updating the browser.'); return; }
  if (!remote) { toast('📞 ' + otherName() + ' isn\u2019t in the game right now. Leave her a voice note instead 🎙️'); return; }
  const stream = await getMic(); if (!stream) return;
  const id = 'c' + Date.now().toString(36), pc = newPC(); stream.getTracks().forEach(t => pc.addTrack(t, stream));
  call = { id, role: 'caller', pc, stream, state: 'ringing', t0: 0 };
  showCallBar();
  try {
    await pc.setLocalDescription(await pc.createOffer()); await gather(pc);
    await callRef().set({ id, from: me.who, to: other(me.who), state: 'ringing', offer: pc.localDescription.sdp, at: Date.now() });
  } catch (e) { toast('📞 The call couldn\u2019t start. Check your internet.'); cleanupCall(); return; }
  startRing(false);
  clearTimeout(callRingTimer); callRingTimer = setTimeout(() => { if (call && call.id === id && call.state === 'ringing') { callRef().update({ state: 'missed' }).catch(() => {}); sendMsg('📞 Missed call', { call: 'missed' }); toast('📞 ' + otherName() + ' didn\u2019t answer. Leave a voice note?'); cleanupCall(); } }, 45000);
}
async function answerCall() {
  const d = callDoc; if (!d || d.state !== 'ringing' || d.to !== me.who) return;
  hideIncoming(); stopRing();
  const stream = await getMic(); if (!stream) { callRef().update({ state: 'declined' }).catch(() => {}); return; }
  const pc = newPC(); stream.getTracks().forEach(t => pc.addTrack(t, stream));
  call = { id: d.id, role: 'callee', pc, stream, state: 'connecting', t0: 0 }; showCallBar();
  try {
    await pc.setRemoteDescription({ type: 'offer', sdp: d.offer }); await pc.setLocalDescription(await pc.createAnswer()); await gather(pc);
    await callRef().update({ state: 'active', answer: pc.localDescription.sdp, answeredAt: Date.now() });
  } catch (e) { toast('📞 The call couldn\u2019t connect.'); endCall(true); }
}
function declineCall() { hideIncoming(); stopRing(); if (callDoc && callDoc.state === 'ringing') callRef().update({ state: 'declined' }).catch(() => {}); }
function endCall(silent) {
  if (!call) return; const secs = call.t0 ? Math.round((Date.now() - call.t0) / 1000) : 0, wasCaller = call.role === 'caller';
  callRef() && callRef().update({ state: 'ended', endedAt: Date.now() }).catch(() => {});
  if (secs && wasCaller) sendMsg('📞 Call · ' + mmss(secs), { call: 'done', dur: secs });
  cleanupCall(); if (!silent) toast('📞 Call ended' + (secs ? ' · ' + mmss(secs) : '') + '.');
}
function cleanupCall() {
  clearTimeout(callRingTimer); stopRing();
  if (call) { try { call.stream.getTracks().forEach(t => t.stop()); } catch (e) {} try { call.pc.close(); } catch (e) {} }
  call = null; const a = $('callAudio'); if (a) a.srcObject = null; hideCallBar();
}
/* the shared "phone line": rings, answers and hang-ups arrive here */
function gotCallDoc(d) {
  callDoc = d;
  if (!d || !me.who) return;
  const fresh = Date.now() - (d.at || 0) < 60000;
  if (d.state === 'ringing' && d.to === me.who && fresh && !call) { showIncoming(d); startRing(true); return; }
  if (d.state !== 'ringing') { hideIncoming(); if (!call) stopRing(); }
  if (!call || d.id !== call.id) return;
  if (call.role === 'caller' && d.state === 'active' && d.answer && call.state === 'ringing') { call.state = 'connecting'; stopRing(); clearTimeout(callRingTimer); call.pc.setRemoteDescription({ type: 'answer', sdp: d.answer }).catch(() => { toast('📞 The call couldn\u2019t connect.'); endCall(true); }); showCallBar(); }
  if (d.state === 'declined' && call.role === 'caller') { toast('📞 ' + otherName() + ' can\u2019t talk right now.'); cleanupCall(); }
  if (d.state === 'ended' || d.state === 'missed') { const secs = call.t0 ? Math.round((Date.now() - call.t0) / 1000) : 0; cleanupCall(); toast('📞 Call ended' + (secs ? ' · ' + mmss(secs) : '') + '.'); }
}
/* ringing sound (made in the phone, no file needed) */
function startRing(incoming) {
  stopRing(); try { const ac = new (window.AudioContext || window.webkitAudioContext)(); const g = ac.createGain(); g.gain.value = 0; g.connect(ac.destination);
    const o1 = ac.createOscillator(), o2 = ac.createOscillator(); o1.frequency.value = incoming ? 660 : 440; o2.frequency.value = incoming ? 880 : 480; o1.connect(g); o2.connect(g); o1.start(); o2.start();
    let k = 0; const iv = setInterval(() => { const now = ac.currentTime, on = k % 2 === 0; g.gain.setTargetAtTime(on ? (incoming ? .08 : .04) : 0, now, .02); k++; }, incoming ? 700 : 1500);
    ringAudio = { ac, iv }; if (incoming && navigator.vibrate) navigator.vibrate([400, 300, 400, 300, 400]);
  } catch (e) {}
}
function stopRing() { if (!ringAudio) return; clearInterval(ringAudio.iv); try { ringAudio.ac.close(); } catch (e) {} ringAudio = null; if (navigator.vibrate) navigator.vibrate(0); }
function showIncoming(d) {
  let o = $('incoming'); if (!o) { o = document.createElement('div'); o.id = 'incoming'; o.className = 'incoming'; o.setAttribute('role', 'alertdialog'); document.body.append(o); }
  o.innerHTML = `<p class="who">📞 ${esc(NAME[d.from] || '')} is calling</p><div class="row"><button class="btn" id="callDecline">Not now</button><button class="btn go" id="callAnswer">Answer</button></div>`;
  o.hidden = false; $('callAnswer').onclick = answerCall; $('callDecline').onclick = declineCall;
}
function hideIncoming() { const o = $('incoming'); if (o) o.hidden = true; }
let callBarTimer = null;
function showCallBar() {
  let b = $('callBar'); if (!b) { b = document.createElement('div'); b.id = 'callBar'; b.className = 'callbar'; document.body.append(b); }
  const lbl = () => !call ? '' : call.state === 'live' ? 'On a call with ' + esc(otherName()) + ' · ' + mmss((Date.now() - call.t0) / 1000) : call.state === 'ringing' ? 'Calling ' + esc(otherName()) + '…' : 'Connecting…';
  b.innerHTML = `<span class="calldot" aria-hidden="true"></span><span id="callLbl">${lbl()}</span><button class="btn" id="callMute" aria-pressed="false">Mute</button><button class="btn love" id="callEnd">Hang up</button>`;
  b.hidden = false; $('callEnd').onclick = () => { if (call && call.state === 'ringing') { callRef().update({ state: 'ended' }).catch(() => {}); cleanupCall(); toast('📞 Call cancelled.'); } else endCall(); };
  $('callMute').onclick = () => { if (!call) return; const tr = call.stream.getAudioTracks()[0]; if (!tr) return; tr.enabled = !tr.enabled; $('callMute').textContent = tr.enabled ? 'Mute' : 'Unmute'; $('callMute').setAttribute('aria-pressed', String(!tr.enabled)); };
  clearInterval(callBarTimer); callBarTimer = setInterval(() => { const l = $('callLbl'); if (l) l.innerHTML = lbl(); }, 1000);
}
function hideCallBar() { clearInterval(callBarTimer); const b = $('callBar'); if (b) b.hidden = true; }
addEventListener('pagehide', () => { if (call) endCall(true); });
if (typeof EARLY !== 'undefined' && EARLY.call !== undefined) { gotCallDoc(EARLY.call); delete EARLY.call; }
