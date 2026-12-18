/* iSign Umfrage: hält die Seite auch ohne Internet offen. Gilt nur für diesen Ordner. */
const CACHE = 'isign-umfrage-v2';
const FILES = ['./', 'index.html', 'img/glass.webp', 'fonts/InterDisplay-Regular.woff', 'fonts/InterDisplay-SemiBold.woff', 'fonts/InterDisplay-Bold.woff'];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith('isign-umfrage-') && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return;
  if (req.mode === 'navigate') {
    /* Seite: erst das Netz fragen (höchstens 3 Sekunden), sonst die gespeicherte Kopie */
    const net = fetch(req).then((res) => {
      if (res.ok) { const copy = res.clone(); caches.open(CACHE).then((c) => c.put('index.html', copy)); }
      return res;
    });
    const wait = new Promise((_, no) => setTimeout(() => no(new Error('timeout')), 3000));
    e.respondWith(Promise.race([net, wait]).catch(() => caches.open(CACHE).then((c) => c.match('index.html'))));
    return;
  }
  e.respondWith(caches.open(CACHE).then((c) => c.match(req)).then((hit) => hit || fetch(req)));
});
