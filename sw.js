// Service worker: hálózat elsőként, offline a gyorsítótárból. Csak azonos eredetű GET kéréseket kezel.
const CACHE = 'gepkorhaz-v1';
const FILES = [
  'css/style.css',
  'manifest.webmanifest',
  'fonts/sofia-latin.woff2',
  'fonts/sofia-ext.woff2',
  'fonts/sofiaxc-latin.woff2',
  'fonts/sofiaxc-ext.woff2',
  'fonts/mono-latin.woff2',
  'fonts/mono-ext.woff2',
  'icons/icon-192.png',
  'icons/icon-512.png',
  'icons/icon-maskable-512.png',
  'js/app.js',
  'js/dom.js',
  'js/steps.js',
  'js/engine.js',
  'js/sandbox.js',
  'js/worker.js',
  'js/machines.js',
  'js/machine-kinds.js',
  'js/wards/index.js',
  'js/wards/01-felvetel.js',
  'js/wards/02-kartonozo.js',
  'js/wards/03-ortopedia.js',
  'js/wards/04-borgyogyaszat.js',
  'js/wards/05-memoriaklinika.js',
  'js/wards/06-triazs.js',
  'js/wards/07-kardiologia.js',
];

const scopeUrl = (p) => new URL(p, self.registration.scope).href;

self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    // Hiányzó fájl (pl. még nem létező ikon) nem akadályozza a telepítést.
    await Promise.all(['./', './index.html', ...FILES].map(async (p) => {
      try {
        const res = await fetch(scopeUrl(p), { cache: 'reload' });
        if (res.ok) await cache.put(scopeUrl(p), res);
      } catch {
        /* kihagyjuk, majd hálózatról töltjük */
      }
    }));
    self.skipWaiting();
  })());
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(
      keys.filter((k) => k.startsWith('gepkorhaz-') && k !== CACHE).map((k) => caches.delete(k)),
    );
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return;
  event.respondWith(networkFirst(req));
});

async function networkFirst(req) {
  try {
    const res = await fetch(req);
    if (res.ok) {
      const cache = await caches.open(CACHE);
      cache.put(req, res.clone());
    }
    return res;
  } catch {
    const cached = await caches.match(req);
    if (cached) return cached;
    if (req.mode === 'navigate') {
      const fallback = await caches.match(scopeUrl('./index.html'));
      if (fallback) return fallback;
    }
    return Response.error();
  }
}
