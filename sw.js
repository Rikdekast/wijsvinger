// Laadt altijd eerst de nieuwste versie; zonder internet komt de laatst bewaarde.
const CACHE = 'drinken-kut-1';
const FILES = ['./', 'manifest.webmanifest', 'pint-180.png', 'pint-192.png', 'pint-512.png'];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(ks => Promise.all(ks.filter(k => k.startsWith('drinken-kut-') && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
const keep = (key, res) => {
  if (res.ok || res.type === 'opaque') { const copy = res.clone(); caches.open(CACHE).then(c => c.put(key, copy)).catch(() => {}); }
  return res;
};
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET') return;
  if (u.hostname === 'fonts.googleapis.com' || u.hostname === 'fonts.gstatic.com') {
    e.respondWith(caches.match(r).then(hit => hit || fetch(r).then(res => keep(r, res))));
  } else if (u.origin === location.origin && u.href.startsWith(self.registration.scope)) {
    const page = r.mode === 'navigate' && (u.pathname.endsWith('/') || u.pathname.endsWith('/index.html'));
    const key = page ? self.registration.scope : r;
    e.respondWith(fetch(r.url, { cache: 'no-cache' }).then(res => keep(key, res))
      .catch(() => caches.match(key).then(hit => hit || Response.error())));
  }
});
