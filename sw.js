// Service worker: abre offline. Rede primeiro (pega atualizações), cache como reserva.
// Ao ativar, apaga o cache do app antigo (guarda-roupa) que estava neste mesmo endereço.

const CACHE = 'sorteio-v10';
const ASSETS = [
  './', 'index.html', 'styles.css', 'manifest.webmanifest',
  'js/app.js', 'js/bag.js', 'js/figure.js', 'js/positions.js', 'js/pose3d.js', 'js/rig.js', 'js/fit.js', 'js/viewer.js',
  'js/vendor/three.bundle.min.js', 'js/vendor/body.glb',
  'icons/icon.svg', 'icons/icon-192.png', 'icons/icon-512.png',
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(ASSETS)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  e.respondWith(
    fetch(req)
      .then((res) => {
        const copy = res.clone();
        caches.open(CACHE).then((c) => c.put(req, copy));
        return res;
      })
      .catch(() => caches.match(req)),
  );
});
