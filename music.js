/* ============ music together ============ */
// Original little tunes played inside the game, or a YouTube video, in sync for both of you.
const TUNES = [
  { id: 'seine', name: 'Evening on the Seine', bpm: 96, wave: 'triangle',
    mel: [[67, 1], [72, 1], [76, 1], [74, 2], [72, 1], [71, 1], [72, 1], [74, 2], [0, 1], [67, 1], [69, 1], [71, 1], [72, 2], [76, 1], [74, 3], [0, 1], [67, 1], [72, 1], [76, 1], [79, 2], [77, 1], [76, 1], [74, 1], [72, 2], [0, 1], [69, 1], [71, 1], [74, 1], [72, 4]],
    bass: [[48, 3], [55, 3], [53, 3], [55, 3], [48, 3], [52, 3], [53, 3], [55, 3], [48, 3], [57, 3], [53, 3], [55, 3]] },
  { id: 'attic', name: 'Rain in the attic', bpm: 72, wave: 'sine',
    mel: [[64, 2], [67, 1], [69, 1], [67, 2], [64, 2], [62, 2], [64, 1], [67, 1], [64, 4], [60, 2], [62, 1], [64, 1], [67, 2], [69, 2], [67, 2], [64, 2], [62, 4]],
    bass: [[48, 4], [45, 4], [41, 4], [43, 4], [48, 4], [45, 4], [41, 4], [43, 4]] },
  { id: 'boulevard', name: 'Morning on the boulevard', bpm: 118, wave: 'square',
    mel: [[72, 1], [74, 1], [76, 1], [72, 1], [79, 2], [76, 1], [74, 1], [72, 1], [74, 1], [76, 2], [72, 2], [77, 1], [76, 1], [74, 1], [72, 1], [74, 2], [71, 2], [72, 4]],
    bass: [[48, 2], [55, 2], [48, 2], [55, 2], [53, 2], [60, 2], [55, 2], [55, 2], [48, 4]] },
  { id: 'lullaby', name: 'Goodnight, Münster', bpm: 64, wave: 'sine',
    mel: [[60, 1], [64, 1], [67, 2], [64, 1], [60, 1], [62, 2], [65, 1], [69, 1], [67, 2], [64, 2], [60, 1], [64, 1], [67, 2], [72, 2], [71, 1], [67, 1], [65, 1], [62, 1], [60, 4]],
    bass: [[36, 4], [41, 4], [43, 4], [36, 4], [36, 4], [41, 4], [43, 4], [36, 4]] },
];
let music = null;            // shared state: {kind:'tune'|'yt'|'', id, url, title, at, by}
let audioCtx = null, playing = null, ytOpenedAt = 0;
const tuneLen = T => T.mel.reduce((a, n) => a + n[1], 0) * 60 / T.bpm;
const ytOk = u => /^https:\/\/(www\.|m\.|music\.)?(youtube\.com\/(watch\?|shorts\/|live\/)|youtu\.be\/)/.test(u || '');
function ytAt(url, secs) { try { const u = new URL(url); u.searchParams.set('t', Math.max(0, Math.floor(secs)) + 's'); return u.toString(); } catch (e) { return url; } }
/* -- YouTube, playing right inside the game -- */
const ytId = url => { try { const u = new URL(url); if (u.hostname === 'youtu.be') return u.pathname.slice(1, 12); if (u.searchParams.get('v')) return u.searchParams.get('v').slice(0, 11); const p = u.pathname.match(/\/(shorts|live|embed)\/([\w-]{11})/); return p ? p[2] : null; } catch (e) { return null; } };
let ytPlayer = null, ytReady = null, ytJoined = false, ytCur = null;
function ytLoadApi() {
  if (ytReady) return ytReady;
  ytReady = new Promise(res => { window.onYouTubeIframeAPIReady = res; const s = document.createElement('script'); s.src = 'https://www.youtube.com/iframe_api'; s.onerror = () => toast('YouTube could not load. Check your internet.'); document.head.append(s); });
  return ytReady;
}
async function ytPlay(m) {
  const id = ytId(m.url); if (!id) return;
  const start = Math.max(0, (Date.now() - m.at) / 1000);
  $('ytBox').hidden = false; $('ytTitleBar').textContent = m.title || 'From YouTube'; setTimeout(keepYtOnScreen, 50); ytJoined = true; ytCur = m.at;
  await ytLoadApi();
  if (!ytPlayer) {
    ytPlayer = new YT.Player('ytFrame', { width: '100%', height: '100%', videoId: id, playerVars: { start: Math.floor(start), autoplay: 1, playsinline: 1, rel: 0 },
      events: { onReady: e => { e.target.seekTo((Date.now() - music.at) / 1000, true); e.target.playVideo(); }, onError: () => toast('This video can\u2019t be played inside other sites. Try another link.') } });
  } else ytPlayer.loadVideoById({ videoId: id, startSeconds: start });
}
function ytStop() { ytJoined = false; ytCur = null; try { ytPlayer && ytPlayer.stopVideo(); } catch (e) {} $('ytBox').hidden = true; }
function setMusic(m) { music = m; if (db) db.doc('music/now').set(m).catch(() => toast('Could not share the music. Do you have edit access?')); else syncMusic(); RENDER.music && drawer === 'music' && RENDER.music(); uiDirty = true; }
function stopTune() { if (playing) { try { playing.gain.gain.setTargetAtTime(0, audioCtx.currentTime, .1); setTimeout(() => { try { playing.gain.disconnect(); } catch (e) {} }, 400); } catch (e) {} playing = null; } musicOn = false; }
function startTune(T, offset) {
  stopTune();
  try { audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)(); if (audioCtx.state === 'suspended') audioCtx.resume(); } catch (e) { toast('This browser can\u2019t play sound here.'); return; }
  const gain = audioCtx.createGain(); gain.gain.value = .14; gain.connect(audioCtx.destination);
  playing = { T, gain, t0: audioCtx.currentTime - offset, next: 0 }; musicOn = true; uiDirty = true; scheduleTune();
}
function scheduleTune() {
  if (!playing) return;
  const { T, gain } = playing, len = tuneLen(T), beat = 60 / T.bpm, now = audioCtx.currentTime;
  if (playing.loop === undefined) playing.loop = playing.t0;
  while (playing.loop - now < 3) {
    const L = playing.loop;
    for (const [part, vol, wave] of [[T.mel, 1, T.wave], [T.bass, .55, 'triangle']]) {
      let t = L;
      for (const [mm, b] of part) {
        const dur = b * beat;
        if (mm && t + dur > now + .02) {
          const st = Math.max(now + .01, t), o = audioCtx.createOscillator(), g = audioCtx.createGain();
          o.type = wave; o.frequency.value = 440 * Math.pow(2, (mm - 69) / 12);
          g.gain.setValueAtTime(0, st); g.gain.linearRampToValueAtTime(.5 * vol, st + .02); g.gain.exponentialRampToValueAtTime(.001, t + dur * .95);
          o.connect(g); g.connect(gain); o.start(st); o.stop(t + dur);
        }
        t += dur;
      }
    }
    playing.loop += len;
  }
  setTimeout(scheduleTune, 1000);
}
let musicSeen = 0;
function syncMusic() {
  const m = music;
  if (!m || !m.kind) { if (playing) stopTune(); if (ytJoined) ytStop(); return; }
  if (m.kind !== 'yt' && ytJoined) ytStop();
  if (m.kind === 'tune') { const T = TUNES.find(x => x.id === m.id); if (!T) return; if (playing && playing.T.id === T.id) return; if (audioCtx && audioCtx.state === 'running') startTune(T, ((Date.now() - m.at) / 1000) % tuneLen(T)); else if (m.by !== me.who && m.at !== musicSeen) { musicSeen = m.at; toast(NAME[m.by] + ' put on a record: ' + T.name + '. Tap "Listen" to hear it.'); } }
  if (m.kind === 'yt') { if (playing) stopTune(); if (ytCur === m.at) return; if (ytJoined) { ytPlay(m); } else if (m.by !== me.who && m.at !== musicSeen) { musicSeen = m.at; toast(NAME[m.by] + ' put on a song. Tap "Listen" to hear it together.'); } }
  uiDirty = true;
}
RENDER.music = () => {
  const m = music && music.kind ? music : null, T = m && m.kind === 'tune' ? TUNES.find(x => x.id === m.id) : null, el = m ? (Date.now() - m.at) / 1000 : 0;
  head('Music together', 'Whatever one of you puts on, the other one hears too.');
  let h = '';
  if (m) h += `<div class="qcard"><p class="small">Now playing, put on by ${esc(NAME[m.by] || '')}</p><p class="q">${esc(T ? T.name : m.title || 'A song from YouTube')}</p><div class="row">${m.kind === 'yt' ? (ytJoined && ytCur === m.at ? '' : '<button class="btn love" data-mu="ytlisten">Listen together</button>') : playing ? '' : '<button class="btn love" data-mu="listen">Listen</button>'}<button class="btn" data-mu="stop">Stop for both</button></div></div>`;
  h += `<h4>Records (they play right here in the game)</h4><div class="list-acts">${TUNES.map(t => `<button class="act ${T && T.id === t.id ? 'on' : ''}" data-tune="${t.id}">${esc(t.name)}</button>`).join('')}</div>
  <h4>A song from YouTube</h4><p class="small">Paste a link. It plays in a little window in the game, for both of you, at the same moment.</p>
  <input id="ytUrl" type="url" placeholder="Paste a YouTube link" aria-label="YouTube link" style="width:100%"><input id="ytTitle" type="text" placeholder="What is it? (optional)" aria-label="Song name" style="width:100%;margin-top:6px;font:16px Pixelify Sans,sans-serif;padding:10px 12px;border-radius:12px;border:2px solid var(--line);background:var(--bg);color:var(--ink)">
  <div class="row"><button class="btn love" data-mu="yt">Play it for both of us</button></div>`;
  body(h);
};
$('dBody').addEventListener('click', e => {
  const b = e.target.closest('[data-tune],[data-mu]'); if (!b) return;
  if (b.dataset.tune) { const T = TUNES.find(x => x.id === b.dataset.tune); setMusic({ kind: 'tune', id: T.id, at: Date.now(), by: me.who }); startTune(T, 0); toast('Playing ' + T.name + ' for both of you'); RENDER.music(); }
  else if (b.dataset.mu === 'listen') { const T = TUNES.find(x => x.id === music.id); if (T) startTune(T, ((Date.now() - music.at) / 1000) % tuneLen(T)); RENDER.music(); }
  else if (b.dataset.mu === 'ytlisten') { ytPlay(music); RENDER.music(); }
  else if (b.dataset.mu === 'stop') { stopTune(); ytStop(); setMusic({ kind: '', at: Date.now(), by: me.who }); }
  else if (b.dataset.mu === 'yt') {
    const url = ($('ytUrl').value || '').trim(), title = ($('ytTitle').value || '').trim().slice(0, 80);
    if (!ytOk(url) || !ytId(url)) { toast('That doesn\u2019t look like a YouTube link'); return; }
    stopTune(); const nm = { kind: 'yt', url, title, at: Date.now(), by: me.who }; setMusic(nm); ytPlay(nm);
    RENDER.music();
  }
});

$('ytClose').addEventListener('click', () => { ytStop(); uiDirty = true; });
$('ytMin').addEventListener('click', () => { const b = $('ytBox'); b.classList.toggle('mini'); $('ytMin').textContent = b.classList.contains('mini') ? '▢' : '▁'; try { localStorage.setItem('bashke_ytmini', b.classList.contains('mini') ? '1' : ''); } catch (e) {} keepYtOnScreen(); });
/* the music window can be dragged anywhere by its top bar, and remembers where you left it */
function keepYtOnScreen() {
  const b = $('ytBox'); if (b.hidden || !b.style.left) return; const r = b.getBoundingClientRect();
  b.style.left = Math.max(4, Math.min(innerWidth - r.width - 4, r.left)) + 'px'; b.style.top = Math.max(4, Math.min(innerHeight - r.height - 4, r.top)) + 'px';
}
(function () {
  const b = $('ytBox'), bar = $('ytBar'); let drag = null;
  try { const s = JSON.parse(localStorage.getItem('bashke_ytpos') || 'null'); if (s) { b.style.left = s[0] + 'px'; b.style.top = s[1] + 'px'; b.style.right = 'auto'; b.style.bottom = 'auto'; } if (localStorage.getItem('bashke_ytmini')) { b.classList.add('mini'); $('ytMin').textContent = '▢'; } } catch (e) {}
  bar.addEventListener('pointerdown', e => { if (e.target.closest('button')) return; const r = b.getBoundingClientRect(); drag = { dx: e.clientX - r.left, dy: e.clientY - r.top, id: e.pointerId }; bar.setPointerCapture(e.pointerId); b.classList.add('dragging'); e.preventDefault(); e.stopPropagation(); });
  bar.addEventListener('pointermove', e => { if (!drag || e.pointerId !== drag.id) return; const r = b.getBoundingClientRect(); b.style.right = 'auto'; b.style.bottom = 'auto'; b.style.left = Math.max(4, Math.min(innerWidth - r.width - 4, e.clientX - drag.dx)) + 'px'; b.style.top = Math.max(4, Math.min(innerHeight - r.height - 4, e.clientY - drag.dy)) + 'px'; e.preventDefault(); });
  const end = e => { if (!drag) return; drag = null; b.classList.remove('dragging'); try { localStorage.setItem('bashke_ytpos', JSON.stringify([parseFloat(b.style.left) || 0, parseFloat(b.style.top) || 0])); } catch (err) {} };
  bar.addEventListener('pointerup', end); bar.addEventListener('pointercancel', end);
  addEventListener('resize', keepYtOnScreen);
})();
