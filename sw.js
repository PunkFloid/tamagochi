// Service worker: díky němu hra funguje i bez internetu.
// Když je internet, vždy se stáhne nejnovější verze. Bez internetu se použije uložená kopie.
// Při přidání nového souboru ho připiš do seznamu FILES a zvyš číslo v CACHE.

const CACHE = 'kocicka-v65';
const FILES = [
  './',
  'index.html',
  'style.css',
  'manifest.webmanifest',
  'js/animals.js',
  'js/bath.js',
  'js/care.js',
  'js/catalog.js',
  'js/clothes.js',
  'js/daily.js',
  'js/diary.js',
  'js/emca.js', 'js/emca-read.js',
  'js/girl.js',
  'js/goals.js', 'js/goals-tab.js', 'js/stickers.js', 'js/icons-album.js',
  'js/games.js', 'js/game-maze.js', 'js/game-catch.js', 'js/game-clouds.js', 'js/game-pairs.js', 'js/game-end.js', 'js/game-detective.js', 'js/clues.js', 'js/game-sudoku.js', 'js/sudoku.js', 'js/question.js',
  'js/icons.js',
  'js/job.js', 'js/stand.js', 'js/people.js',
  'js/kinds.js',
  'js/lessons.js',
  'js/limit.js',
  'js/main.js',
  'js/mathgen.js',
  'js/maze.js',
  'js/overlay.js',
  'js/panels.js',
  'js/parent.js',
  'js/pace.js',
  'js/complete.js',
  'js/pet.js',
  'js/progress.js',
  'js/px.js',
  'js/quiz.js', 'js/words.js', 'js/world.js', 'js/shop.js', 'js/wares.js',
  'js/rewards.js',
  'js/room.js',
  'js/scene.js',
  'js/seasons.js',
  'js/setup.js',
  'js/sound.js',
  'js/state.js',
  'js/storage.js',
  'js/sun.js',
  'js/tasks.js',
  'js/ticker.js',
  'js/trip.js',
  'js/ui.js',
  'js/view.js',
  'js/xmas.js', 'js/gifts.js', 'js/unwrap.js',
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
        if (res.ok) { // chybová stránka nesmí přepsat uloženou kopii
          const copy = res.clone();
          caches.open(CACHE).then((c) => c.put(e.request, copy));
        }
        return res;
      })
      .catch(() => caches.match(e.request, { ignoreSearch: true }))
  );
});
