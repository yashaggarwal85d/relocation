// Device cache for the tracker: the site is static, so everything it loads is kept on the device.
// Built world files (hashed names, models) are served straight from the cache; the page, its data and
// scripts are served from the cache too and refreshed in the background, so a change shows on the next visit.
const VERSION = 'road-v4';
const CORE = ['./', 'index.html', 'data.js', 'paint.js', 'icon.svg', 'apple-touch-icon.png', 'manifest.webmanifest'];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(VERSION).then((c) => c.addAll(CORE)).catch(() => {}));
  self.skipWaiting();
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== VERSION).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  const fonts = url.hostname === 'fonts.gstatic.com' || url.hostname === 'fonts.googleapis.com';
  if (url.origin !== location.origin && !fonts) return;
  const immutable = fonts && url.hostname === 'fonts.gstatic.com' || /\/world\/(assets|figure)\//.test(url.pathname);
  e.respondWith(caches.open(VERSION).then(async (cache) => {
    const hit = await cache.match(req);
    const fetchAndPut = fetch(req).then((res) => { if (res && (res.ok || res.type === 'opaque')) cache.put(req, res.clone()); return res; });
    if (hit) { if (!immutable) e.waitUntil(fetchAndPut.catch(() => {})); return hit; }
    return fetchAndPut;
  }));
});
