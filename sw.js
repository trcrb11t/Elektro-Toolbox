// Elektro Toolbox – Service Worker (offline-fähig)
// Bei jeder neuen Version die Nummer erhöhen, damit Geräte das Update laden.
const CACHE = 'etoolbox-v10';
const ASSETS = [
  './',
  './index.html',
  './manifest.json',
  './icon-192.png',
  './icon-512.png',
  './icon-maskable-512.png',
  './apple-touch-icon.png',
  './jszip.min.js',
  './Kabelzugliste_Vorlage.xlsx',
  './raumnotizen.html'
];
// Gesichtserkennung: im Ordner „face“ oder direkt im Hauptordner – was fehlt, wird übersprungen
const OPTIONAL = [
  './face/face-api.js', './face/ssd_mobilenetv1_model-weights_manifest.json', './face/ssd_mobilenetv1_model.bin',
  './face-api.js', './ssd_mobilenetv1_model-weights_manifest.json', './ssd_mobilenetv1_model.bin'
];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(async c => {
    await c.addAll(ASSETS);
    await Promise.allSettled(OPTIONAL.map(u => c.add(u)));
  }).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

// Stale-while-revalidate: sofort aus dem Cache, im Hintergrund aktualisieren
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  e.respondWith(
    caches.open(CACHE).then(async cache => {
      const cached = await cache.match(req, { ignoreSearch: true });
      const network = fetch(req).then(res => {
        if (res && res.ok) cache.put(req, res.clone());
        return res;
      }).catch(() => cached || Response.error());
      return cached || network;
    })
  );
});
