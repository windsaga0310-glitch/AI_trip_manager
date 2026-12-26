/* 自家檔案：網路優先，離線時用快取；函式庫：快取優先。API、日曆與地圖圖磚都不快取。 */
const C = 'tm-v10-19';
const CORE = ['./', 'airports.js', 'manifest.webmanifest', 'icon-192.png', 'logo.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(C).then(c => c.addAll(CORE))); self.skipWaiting(); });
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('tm-v10') && x !== C).map(x => caches.delete(x)))).then(() => self.clients.claim()));
});
const put = (q, r) => { if (r.ok || r.type === 'opaque') { const k = r.clone(); caches.open(C).then(c => c.put(q, k)); } return r; };
self.addEventListener('fetch', e => {
  const q = e.request, u = new URL(q.url);
  if (q.method !== 'GET') return;
  if (u.origin === location.origin) {
    e.respondWith(fetch(q).then(r => put(q, r)).catch(async () =>
      (await caches.match(q, { ignoreSearch: true })) || (q.mode === 'navigate' && await caches.match('./')) || Response.error()));
  } else if (u.hostname === 'cdn.jsdelivr.net' && ['script', 'style'].includes(q.destination)) {
    e.respondWith(caches.match(q).then(r => r || fetch(q).then(x => put(q, x))));
  }
});
