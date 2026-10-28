const CACHE_NAME = 'ardoc-v7';
const TILE_CACHE = 'ardoc-tiles';
const OCR_CACHE = 'ardoc-ocr'; // Tesseract.js Worker/Core/Sprachdaten (offline nach Erstnutzung)

// App shell resources to pre-cache
const APP_SHELL = [
  '/',
  '/index.html',
  '/manifest.json',
];

// Install: cache app shell
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.addAll(APP_SHELL);
    })
  );
  // Activate immediately
  self.skipWaiting();
});

// Activate: clean old caches
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) => {
      return Promise.all(
        keys
          .filter((key) => key !== CACHE_NAME && key !== TILE_CACHE && key !== OCR_CACHE)
          .map((key) => caches.delete(key))
      );
    })
  );
  // Take control of all clients
  self.clients.claim();
});

// Fetch: network-first for navigation, cache-first for assets
self.addEventListener('fetch', (event) => {
  const { request } = event;

  // Skip non-GET requests
  if (request.method !== 'GET') return;

  // OpenStreetMap-Kacheln: cache-first (offline-fähige Karte).
  if (request.url.indexOf('tile.openstreetmap.org') !== -1) {
    event.respondWith(
      caches.open(TILE_CACHE).then((cache) =>
        cache.match(request).then((hit) =>
          hit ||
          fetch(request)
            .then((resp) => { try { cache.put(request, resp.clone()); } catch (e) {} return resp; })
            .catch(() => hit)
        )
      )
    );
    return;
  }

  // Tesseract.js (OCR): Worker, WASM-Core und Sprachdaten cache-first speichern,
  // damit die Texterkennung nach dem ersten Online-Einsatz offline funktioniert.
  if (request.url.indexOf('tessdata.projectnaptha.com') !== -1 || request.url.indexOf('tesseract') !== -1) {
    event.respondWith(
      caches.open(OCR_CACHE).then((cache) =>
        cache.match(request).then((hit) =>
          hit ||
          fetch(request)
            .then((resp) => { try { cache.put(request, resp.clone()); } catch (e) {} return resp; })
            .catch(() => hit)
        )
      )
    );
    return;
  }

  // Skip andere cross-origin requests
  if (!request.url.startsWith(self.location.origin)) return;

  // Fallback, der NIE undefined liefert (sonst: „Failed to convert value to 'Response'").
  const offlineResponse = () => new Response('', { status: 504, statusText: 'Offline' });

  // Navigation requests: network-first
  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request)
        .then((response) => {
          const clone = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(request, clone));
          return response;
        })
        .catch(() => caches.match('/index.html').then((c) => c || offlineResponse()))
    );
    return;
  }

  // Static assets: cache-first
  if (
    request.url.match(/\.(js|css|png|jpg|jpeg|svg|woff2?)$/)
  ) {
    event.respondWith(
      caches.match(request).then((cached) => {
        if (cached) return cached;
        return fetch(request).then((response) => {
          const clone = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(request, clone));
          return response;
        }).catch(() => offlineResponse());
      })
    );
    return;
  }

  // Everything else: network-first
  event.respondWith(
    fetch(request)
      .then((response) => {
        const clone = response.clone();
        caches.open(CACHE_NAME).then((cache) => cache.put(request, clone));
        return response;
      })
      .catch(() => caches.match(request).then((c) => c || offlineResponse()))
  );
});
