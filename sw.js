/* Keeps the game files on the phone, so it opens fast and also works offline (alone). */
const C = 'bashke-v43';
const FILES = ['./', 'index.html', 'config.js', 'net.js', 'sprites.js', 'iso.js', 'books.js', 'food.js', 'icons.js', 'people.js', 'talk.js', 'world.js', 'props.js', 'app.js', 'riso.js', 'engine.js', 'panels.js', 'games.js', 'talkus.js', 'chores.js', 'bedside.js', 'studio.js', 'pyjamas.js', 'voicecall.js', 'gifts.js', 'bathroom.js', 'music.js', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(C).then(c => c.addAll(FILES)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== C).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url); if (u.origin !== location.origin || e.request.method !== 'GET' || u.pathname.endsWith('version.json')) return;
  e.respondWith(fetch(e.request, { cache: 'no-cache' }).then(r => { const copy = r.clone(); caches.open(C).then(c => c.put(e.request, copy)); return r; }).catch(() => caches.match(e.request, { ignoreSearch: true })));
});
