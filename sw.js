// Service worker: díky němu hra funguje i bez internetu.
// Když je internet, vždy se stáhne nejnovější verze. Bez internetu se použije uložená kopie.
// Při přidání nového souboru ho připiš do seznamu FILES a zvyš číslo v CACHE.

const CACHE = 'kocicka-v30';
const FILES = [
  './',
  'index.html',
  'style.css',
  'manifest.webmanifest',
  'js/main.js',
  'js/storage.js',
  'js/pet.js',
  'js/limit.js',
  'js/sound.js',
  'js/scene.js',
  'js/bath.js',
  'js/sun.js',
  'js/icons.js',
  'js/xmas.js',
  'js/seasons.js',
  'js/clothes.js',
  'js/tasks.js',
  'js/social.js',
  'js/px.js',
  'js/kinds.js',
  'js/animals.js',
  'js/math.js',
  'js/mathgen.js',
  'js/quiz.js',
  'fonts/PressStart2P-Regular.ttf',
  'icons/apple-touch-icon.png',
  'icons/icon-192.png',
  'icons/icon-512.png',
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  e.respondWith(
    fetch(e.request)
      .then((res) => {
        const copy = res.clone();
        caches.open(CACHE).then((c) => c.put(e.request, copy));
        return res;
      })
      .catch(() => caches.match(e.request, { ignoreSearch: true }))
  );
});
