// Keeps the app working offline. Pages come fresh from the network first; built files never change, so the saved copy is used.
const STORE = 'ghar-kharcha-v1';
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin || url.pathname.startsWith('/api/')) return;
  const save = (res) => {
    if (res.ok) { const copy = res.clone(); caches.open(STORE).then((c) => c.put(e.request, copy)); }
    return res;
  };
  if (url.pathname.startsWith('/assets/')) e.respondWith(caches.match(e.request).then((hit) => hit || fetch(e.request).then(save)));
  else e.respondWith(fetch(e.request).then(save).catch(() => caches.match(e.request).then((hit) => hit || caches.match('/'))));
});
