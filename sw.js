// Potting Shed offline support.
// Same-site files: show the saved copy straight away, fetch a fresh one in the background for next time.
// Plant service, weather and fonts are never cached here.
const CACHE = 'potting-shed-v3';
const CORE = ['./', 'index.html', 'care-data.js', 'manifest.webmanifest', 'icon.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(CORE)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return;
  e.respondWith(
    caches.open(CACHE).then(async cache => {
      const key = req.mode === 'navigate' ? 'index.html' : req;
      const saved = await cache.match(key, { ignoreSearch: true });
      const fresh = fetch(req)
        .then(res => {
          if (res && res.ok) cache.put(key, res.clone());
          return res;
        })
        .catch(() => saved);
      return saved || fresh;
    })
  );
});
