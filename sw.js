/* 인터넷이 되면 항상 새 버전을 받고, 안 될 때만 저장해 둔 화면을 연다.
   작품과 사진은 여기가 아니라 휴대폰의 IndexedDB(knit-album)에 있다. */
const CACHE = 'knit-album-v1';
const FILES = ['./', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png', 'icon-maskable-512.png', 'apple-touch-icon.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys()
  .then(ks => Promise.all(ks.filter(k => k.startsWith('knit-album-') && k !== CACHE).map(k => caches.delete(k))))
  .then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  const page = e.request.mode === 'navigate', k = page ? './' : e.request;
  e.respondWith(fetch(e.request.url, { cache: 'no-cache' }).then(r => {
    if (r.ok) { const copy = r.clone(); e.waitUntil(caches.open(CACHE).then(c => c.put(k, copy))); }
    return r;
  }).catch(() => caches.open(CACHE).then(c => c.match(k)).then(r => r || Response.error())));
});
