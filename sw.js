const CACHE_NAME = 'impostor-0.1.1';
const APP_BASE_URL = self.registration.scope;
const INDEX_URL = new URL('index.html', APP_BASE_URL).href;
const PRECACHE_URLS = [
  APP_BASE_URL,
  INDEX_URL,
  new URL('manifest.json', APP_BASE_URL).href
];

const RUNTIME = 'impostor-runtime';

// Install event - cache files
self.addEventListener('install', event => {
  // Pre-cache important app shell files
  event.waitUntil(
    caches.open(CACHE_NAME).then(cache => cache.addAll(PRECACHE_URLS))
  );
  self.skipWaiting();
});

// Activate event - clean old caches
self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(cacheNames => {
      return Promise.all(
        cacheNames.map(cacheName => {
          if (
            cacheName.startsWith('impostor-') &&
            cacheName !== CACHE_NAME &&
            cacheName !== RUNTIME
          ) {
            return caches.delete(cacheName);
          }
        })
      );
    })
  );
  self.clients.claim();
});

// Fetch event - serve from cache, fall back to network
self.addEventListener('fetch', event => {
  // Only handle GET requests
  if (event.request.method !== 'GET') return;

  const url = new URL(event.request.url);

  // Prefer the current app version; use cached content when offline.
  if (url.origin === location.origin) {
    event.respondWith(
      caches.open(RUNTIME).then(async cache => {
        try {
          const networkResponse = await fetch(event.request);
          if (networkResponse && networkResponse.status === 200) {
            cache.put(event.request, networkResponse.clone()).catch(error => {
              console.warn('No se pudo guardar la respuesta en caché:', error);
            });
          }
          return networkResponse;
        } catch (error) {
          const cachedResponse = await caches.match(event.request);
          if (cachedResponse) return cachedResponse;

          const appShell = await caches.match(INDEX_URL);
          if (appShell) return appShell;

          throw error;
        }
      })
    );
  } else {
    // For cross-origin resources, just try network then cache fallback
    event.respondWith(
      fetch(event.request).catch(() => caches.match(event.request))
    );
  }
});
