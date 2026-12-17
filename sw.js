/* Life Unlocked service worker – offline-first. Alle paden zijn relatief aan de scope (werkt onder /life-unlocked/). */
const CACHE_VERSION = '0.1.0';
const CACHE = `life-unlocked-v${CACHE_VERSION}`;
// <ASSETS> (automatisch bijgewerkt door tools/update-sw.mjs)
const ASSETS = [
  './',
  './index.html',
  './manifest.webmanifest',
  './css/styles.css',
  './js/core/i18n.js',
  './js/core/migrations.js',
  './js/core/rng.js',
  './js/core/storage.js',
  './js/core/util.js',
  './js/data/changelog.js',
  './js/data/countries.js',
  './js/data/events.js',
  './js/data/jobs.js',
  './js/data/names.js',
  './js/data/traits.js',
  './js/game/session.js',
  './js/i18n/index.js',
  './js/i18n/nl.events.js',
  './js/i18n/nl.js',
  './js/main.js',
  './js/sim/actions.js',
  './js/sim/difficulty.js',
  './js/sim/education.js',
  './js/sim/engine.js',
  './js/sim/events.js',
  './js/sim/finance.js',
  './js/sim/log.js',
  './js/sim/mortality.js',
  './js/sim/people.js',
  './js/sim/state.js',
  './js/sim/work.js',
  './js/ui/app.js',
  './js/ui/dom.js',
  './js/ui/icons.js',
  './js/ui/parts.js',
  './js/ui/pwa.js',
  './js/ui/screens/changelog.js',
  './js/ui/screens/game.js',
  './js/ui/screens/gamemenu.js',
  './js/ui/screens/menu.js',
  './js/ui/screens/newgame.js',
  './js/ui/screens/saves.js',
  './js/ui/screens/settings.js',
  './js/ui/screens/stats.js',
  './js/ui/screens/summary.js',
  './js/ui/screens/tab-activities.js',
  './js/ui/screens/tab-career.js',
  './js/ui/screens/tab-life.js',
  './js/ui/screens/tab-money.js',
  './js/ui/screens/tab-people.js',
  './js/version.js',
  './icons/apple-touch-icon.png',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/icon-maskable-512.png',
  './icons/icon-maskable.svg',
  './icons/icon.svg',
];
// </ASSETS>

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE)
      .then((cache) => cache.addAll(ASSETS.map((a) => new Request(a, { cache: 'reload' }))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith('life-unlocked-') && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  event.respondWith(
    caches.match(req, { ignoreSearch: true }).then((cached) => {
      if (cached) return cached;
      return fetch(req)
        .then((res) => {
          if (res && res.ok && res.type === 'basic') {
            const copy = res.clone();
            caches.open(CACHE).then((c) => c.put(req, copy));
          }
          return res;
        })
        .catch(() => (req.mode === 'navigate' ? caches.match('./index.html') : Response.error()));
    })
  );
});
