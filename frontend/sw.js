// Service Worker untuk offline support & caching

const CACHE_VERSION = 'terasice-v1';
const CACHE_ASSETS = [
  '/',
  './index.html',
  './styles.css',
  './app.js',
  './manifest.json',
  './assets/logo.png'
];

// Install event
self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_ASSETS)
      .then(cache => cache.addAll(CACHE_ASSETS))
      .then(() => self.skipWaiting())
  );
});

// Activate event
self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(cacheNames => {
      return Promise.all(
        cacheNames.map(cacheName => {
          if (cacheName !== CACHE_VERSION) {
            return caches.delete(cacheName);
          }
        })
      );
    }).then(() => self.clients.claim())
  );
});

// Fetch event - Network first, fallback to cache
self.addEventListener('fetch', event => {
  const { request } = event;
  const url = new URL(request.url);

  // API requests - Network first
  if (url.pathname.startsWith('/api/')) {
    event.respondWith(
      fetch(request)
        .catch(() => caches.match(request))
    );
    return;
  }

  // Assets - Cache first
  event.respondWith(
    caches.match(request)
      .then(response => response || fetch(request))
      .then(response => {
        if (!response) return response;
        
        const responseToCache = response.clone();
        caches.open(CACHE_VERSION)
          .then(cache => cache.put(request, responseToCache));
        
        return response;
      })
      .catch(() => new Response('Offline - konten tidak tersedia', {
        status: 503,
        statusText: 'Service Unavailable'
      }))
  );
});

// Background sync untuk submit order offline
self.addEventListener('sync', event => {
  if (event.tag === 'sync-orders') {
    event.waitUntil(syncOrders());
  }
});

async function syncOrders() {
  console.log('Syncing orders...');
}