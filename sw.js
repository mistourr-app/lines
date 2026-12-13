/* A Quiet Lines service worker template. The build replaces both placeholders.
 *
 * Network-first for everything same-origin; the cache is only an offline
 * fallback. This avoids pairing new HTML with old JS from a previous build.
 * When an update replaces a cache, controlled windows are navigated to the new
 * build so an installed PWA cannot stay on old code.
 */

const BUILD_ID = 'a574001a5e';
const CACHE = `quiet-lines-${BUILD_ID}`;
const PRECACHE = ["CREDITS.md","assets/balls/ball-0.png","assets/balls/ball-1.png","assets/balls/ball-2.png","assets/balls/ball-3.png","assets/balls/ball-4.png","assets/balls/ball-5.png","assets/balls/ball-6.png","assets/icons/apple-touch-icon.png","assets/icons/favicon.svg","assets/icons/icon-192.png","assets/icons/icon-512.png","assets/icons/icon-maskable-512.png","credits.html","credits.ru.html","index.html","manifest.webmanifest","privacy.html","privacy.ru.html","src/app.js","src/audio/feedback-kit.js","src/build.js","src/engine/board.js","src/engine/brand.js","src/engine/constants.js","src/engine/game.js","src/engine/random.js","src/i18n/en.js","src/i18n/index.js","src/i18n/ru.js","src/main.js","src/storage/save.js","src/storage/settings.js","src/storage/stats.js","src/styles/base.css","src/styles/board.css","src/styles/effects.css","src/styles/layout.css","src/styles/stats.css","src/styles/theme-lines.css","src/styles/vendor/quiet-grid/fonts/InterVariable-Cyrillic.woff2","src/styles/vendor/quiet-grid/fonts/InterVariable.woff2","src/styles/vendor/quiet-grid/fonts/JetBrainsMono-Bold-Cyrillic.woff2","src/styles/vendor/quiet-grid/fonts/JetBrainsMono-Bold.woff2","src/styles/vendor/quiet-grid/fonts/JetBrainsMono-Medium-Cyrillic.woff2","src/styles/vendor/quiet-grid/fonts/JetBrainsMono-Medium.woff2","src/styles/vendor/quiet-grid/fonts/JetBrainsMono-Regular-Cyrillic.woff2","src/styles/vendor/quiet-grid/fonts/JetBrainsMono-Regular.woff2","src/styles/vendor/quiet-grid/quiet-grid-feedback.js","src/styles/vendor/quiet-grid/quiet-grid.css","src/styles/vendor/quiet-grid/quiet-grid.js","src/styles/vendor/quiet-grid/theme-quiet-lines-dark.css","src/styles/vendor/quiet-grid/theme-quiet-lines.css","src/ui/board.js","src/ui/difficulty.js","src/ui/effects.js","src/ui/format.js","src/ui/home.js","src/ui/pause.js","src/ui/result.js","src/ui/stats.js"];
const PRECACHE_PATHS = new Set(
  PRECACHE.map((relative) => new URL(relative, self.location).pathname),
);

self.addEventListener('install', (event) => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(CACHE);
      await Promise.all(
        PRECACHE.map(async (url) => {
          try {
            await cache.add(
              new Request(`${url}?sw=${BUILD_ID}`, { cache: 'reload' }),
            );
          } catch (error) {
            /* A missing optional asset is not worth pinning the old worker. */
          }
        }),
      );
      await self.skipWaiting();
    })(),
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      const keys = await caches.keys();
      const stale = keys.filter(
        (key) => key.startsWith('quiet-lines-') && key !== CACHE,
      );
      await Promise.all(stale.map((key) => caches.delete(key)));
      await self.clients.claim();
      if (stale.length > 0) {
        const windows = await self.clients.matchAll({
          type: 'window',
          includeUncontrolled: true,
        });
        await Promise.all(
          windows.map(async (client) => {
            try {
              await client.navigate(client.url);
            } catch (error) {
              /* Safari can refuse while a dialog is open; next open recovers. */
            }
          }),
        );
      }
    })(),
  );
});

self.addEventListener('message', (event) => {
  if (event.data?.type === 'SKIP_WAITING') self.skipWaiting();
});

async function networkFirst(request, { fallbackUrl = null, cacheable = true } = {}) {
  try {
    const response = await fetch(request, { cache: 'no-cache' });
    if (cacheable && response && response.ok && response.type === 'basic') {
      const cache = await caches.open(CACHE);
      cache.put(request, response.clone()).catch(() => {});
    }
    return response;
  } catch (error) {
    const cached = await caches.match(request, { ignoreSearch: true });
    if (cached) return cached;
    if (fallbackUrl) {
      const fallback = await caches.match(fallbackUrl, { ignoreSearch: true });
      if (fallback) return fallback;
    }
    throw error;
  }
}

self.addEventListener('fetch', (event) => {
  const request = event.request;
  if (request.method !== 'GET') return;

  let url;
  try {
    url = new URL(request.url);
  } catch {
    return;
  }
  if (url.origin !== self.location.origin) return;

  if (request.mode === 'navigate') {
    event.respondWith(
      networkFirst(request, {
        fallbackUrl: new URL('./index.html', self.location).href,
        cacheable: false,
      }),
    );
    return;
  }

  const cacheable =
    PRECACHE_PATHS.has(url.pathname) || url.pathname.endsWith('/version.json');
  event.respondWith(networkFirst(request, { cacheable }));
});
