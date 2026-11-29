// Offline app shell: everything the app needs is cached on first load.
// Records never pass through here — they live in IndexedDB on the device.
const VERSION = 'dairy-herd-v8';
const SHELL = [
  './', './index.html', './join.html', './manifest.webmanifest', './css/app.css',
  './icons/icon.svg', './icons/icon-192.png', './icons/icon-512.png', './icons/icon-maskable-512.png',
  './fonts/inter-latin.woff2', './fonts/inter-latin-ext.woff2', './fonts/barlow-condensed-600-latin.woff2', './fonts/barlow-condensed-600-latin-ext.woff2',
  './fonts/barlow-condensed-800-latin.woff2', './fonts/barlow-condensed-800-latin-ext.woff2', './icons/logo.svg',
  './js/app.js', './js/actions.js', './js/art.js', './js/auth.js', './js/calls.js', './js/chat.js', './js/components.js',
  './js/config.js', './js/db.js', './js/i18n.js', './js/icons.js', './js/logic.js', './js/photos.js', './js/pl.js',
  './js/sample.js', './js/store.js', './js/sync.js', './js/time.js', './js/ui.js', './js/updates.js', './js/vendor/qrcode.js',
  './js/views/animal.js', './js/views/breeding.js', './js/views/chatview.js', './js/views/herd.js', './js/views/milk.js',
  './js/views/more.js', './js/views/syncview.js', './js/views/today.js', './js/views/updateview.js', './js/views/users.js',
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(VERSION).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys()
    .then((keys) => Promise.all(keys.filter((k) => k !== VERSION).map((k) => caches.delete(k))))
    .then(() => self.clients.claim()));
});

// Cache first (fast and works with no signal); refresh the cache in the background when online.
self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return; // sync server calls go straight to the network
  e.respondWith((async () => {
    const cache = await caches.open(VERSION);
    const hit = await cache.match(req, { ignoreSearch: true }) || (req.mode === 'navigate' ? await cache.match('./index.html') : null);
    const net = fetch(req).then((res) => {
      if (res.ok && res.type === 'basic') cache.put(req, res.clone());
      return res;
    }).catch(() => null);
    if (hit) { e.waitUntil(net); return hit; }
    return (await net) || new Response('Offline', { status: 503, statusText: 'Offline' });
  })());
});
